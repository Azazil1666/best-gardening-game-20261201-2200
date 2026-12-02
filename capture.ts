// Capture the four screenshots in shots.json from the game served by `node serve.ts`, using a
// headless Chrome over the DevTools protocol (Node 22 standard library only, no npm install).
// Each page is a deterministic ?shot= scene; the tool waits for window.__shotReady, then saves a
// JPEG under screenshots/. Run: node serve.ts in one terminal, then `node capture.ts`.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('.', import.meta.url).pathname;
const PORT = Number(process.env.CHROME_PORT ?? 9333);
const BASE = process.env.GAME_URL ?? 'http://127.0.0.1:8080';
const CHROME = process.env.CHROME ?? 'google-chrome';
const PROFILE = join(ROOT, '.chrome-shot-profile');
const shots = JSON.parse(readFileSync(join(ROOT, 'shots.json'), 'utf8'));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function json(path, options) {
  const response = await fetch(`http://127.0.0.1:${PORT}${path}`, options);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

async function waitForChrome() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const version = await json('/json/version');
      if (version.webSocketDebuggerUrl) return version;
    } catch {
      // Chrome is still starting.
    }
    await sleep(100);
  }
  throw new Error('headless Chrome did not open its DevTools port');
}

function connect(url) {
  const socket = new WebSocket(url);
  let nextId = 1;
  const pending = new Map();
  const events = [];
  const ready = new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', () => reject(new Error('DevTools socket failed')), { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data));
    if (message.id !== undefined && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }
    events.push(message);
  });
  return {
    ready,
    events,
    send(method, params = {}, sessionId) {
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
      });
    },
    close() {
      socket.close();
    },
  };
}

async function captureOne(client, sessionId, shot) {
  await client.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 810, deviceScaleFactor: 1, mobile: false }, sessionId);
  await client.send('Page.navigate', { url: `${BASE}/${shot.query}` }, sessionId);

  const deadline = Date.now() + 15000;
  let ready = false;
  while (Date.now() < deadline) {
    const result = await client.send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true }, sessionId);
    if (result.result?.value === true) {
      ready = true;
      break;
    }
    await sleep(120);
  }
  if (!ready) throw new Error(`${shot.name}: window.__shotReady never became true`);

  const errors = await client.send('Runtime.evaluate', { expression: 'window.__errors ?? []', returnByValue: true }, sessionId);
  if (Array.isArray(errors.result?.value) && errors.result.value.length > 0) {
    throw new Error(`${shot.name}: page errors: ${errors.result.value.join(' | ')}`);
  }

  let quality = 90;
  let bytes = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const image = await client.send('Page.captureScreenshot', { format: 'jpeg', quality, fromSurface: true, captureBeyondViewport: false }, sessionId);
    bytes = Buffer.from(image.data, 'base64');
    if (bytes.length <= 262144) break;
    quality -= 7;
  }
  if (bytes === null) throw new Error(`${shot.name}: no screenshot bytes`);
  if (bytes.length > 262144) throw new Error(`${shot.name}: ${bytes.length} bytes is over the 262144 cap`);
  const target = join(ROOT, 'screenshots', shot.name);
  writeFileSync(target, bytes);
  console.log(`${shot.name}: ${bytes.length} bytes, JPEG q${quality}`);
}

async function main() {
  try {
    const ping = await fetch(`${BASE}/`);
    if (!ping.ok) throw new Error(String(ping.status));
  } catch {
    console.error(`capture.ts: ${BASE} is not answering. Start it with \`node serve.ts\` first.`);
    process.exitCode = 1;
    return;
  }
  if (!existsSync(join(ROOT, 'screenshots'))) mkdirSync(join(ROOT, 'screenshots'));
  rmSync(PROFILE, { recursive: true, force: true });

  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${PROFILE}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore'] },
  );
  let client = null;
  try {
    const version = await waitForChrome();
    client = connect(version.webSocketDebuggerUrl);
    await client.ready;
    const target = await client.send('Target.createTarget', { url: 'about:blank' });
    const attached = await client.send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
    await client.send('Page.enable', {}, attached.sessionId);
    await client.send(
      'Page.addScriptToEvaluateOnNewDocument',
      {
        source: "window.__errors=[];window.addEventListener('error',(e)=>window.__errors.push(String(e.message)));window.addEventListener('unhandledrejection',(e)=>window.__errors.push(String(e.reason)));",
      },
      attached.sessionId,
    );
    for (const shot of shots) {
      await captureOne(client, attached.sessionId, shot);
    }
    await client.send('Target.closeTarget', { targetId: target.targetId });
    console.log(`captured ${shots.length} screenshots into screenshots/`);
  } finally {
    if (client !== null) client.close();
    chrome.kill('SIGTERM');
    await sleep(600);
    rmSync(PROFILE, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`capture.ts: ${error.message}`);
  process.exitCode = 1;
});
