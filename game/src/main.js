// Boot and the one render loop. ?seed=N fixes the season's weather and the snails; ?shot=cover
// (or play, harvest, dusk, market) stages a deterministic frame, paints it twice and sets
// window.__shotReady for the screenshot tool. Normal play wires pointer and keys through control.js.
import { createState } from './state.js';
import { createFx, updateFx } from './fx.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { createControl } from './control.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 4;

const canvas = document.getElementById('game');
const status = document.getElementById('status');

const renderer = createRenderer(canvas);
const state = createState(seed);
const fx = createFx(seed + 3);
const audio = createAudio();

function announce(message) {
  if (typeof message === 'string' && message.length > 0) status.textContent = message;
}

const control = createControl({ state, fx, audio, announce });
window.__kebun = { state, fx };

function updateCursor() {
  canvas.style.cursor = state.phase === 'play' ? 'none' : 'default';
}

let time = 0;
let last = performance.now();

if (shot) {
  // A screenshot scene: staged from the real rules, painted at a fixed instant, no loop and no sound.
  const scene = stageShot(shot, state, fx, seed);
  const time = typeof scene?.time === 'number' ? scene.time : 9.5;
  let painted = 0;
  function paint() {
    renderer.draw(state, fx, time);
    updateCursor();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  canvas.addEventListener('pointerdown', () => audio.unlock());

  createInput(canvas, {
    toStage: renderer.toStage,
    onPointer: (x, y) => control.updatePointer(x, y),
    onClick: (x, y) => control.click(x, y),
    onKey: (key) => control.key(key),
  });

  window.addEventListener('resize', () => {
    renderer.resize();
    renderer.draw(state, fx, time);
  });

  announce('Kebun Senja. Hari pertama musim kemarau. Pilih bibit lalu tanam.');
  const started = last;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time = (now - started) / 1000;
    updateFx(fx, dt);
    updateCursor();
    renderer.draw(state, fx, time);
  }
  requestAnimationFrame(frame);
}

// Keep the spoken status useful after the first click, and expose a tiny debug hook for play
// tests (never read by the game itself).
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) last = performance.now();
});
