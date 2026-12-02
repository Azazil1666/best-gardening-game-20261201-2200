// Kebun Senja's whole soundtrack, synthesised in the browser with WebAudio: a soft bleep for
// planting, a splash for water, a small arpeggio for a harvest, a coin for a sale. No files, no
// network. The context is only made on the first real gesture, as browsers require.

const PRESETS = {
  select: [{ f: 520, d: 0.06, type: 'triangle', g: 0.09 }],
  plant: [
    { f: 190, d: 0.1, type: 'sine', g: 0.16, to: 130 },
    { f: 330, d: 0.12, type: 'triangle', g: 0.1, delay: 0.05, to: 392 },
  ],
  water: [
    { f: 760, d: 0.11, type: 'sine', g: 0.06, to: 460 },
    { f: 920, d: 0.12, type: 'sine', g: 0.045, delay: 0.05, to: 540 },
    { f: 640, d: 0.1, type: 'sine', g: 0.035, delay: 0.11, to: 420 },
  ],
  harvest: [
    { f: 523, d: 0.09, type: 'triangle', g: 0.1 },
    { f: 659, d: 0.09, type: 'triangle', g: 0.1, delay: 0.07 },
    { f: 784, d: 0.16, type: 'triangle', g: 0.09, delay: 0.14 },
  ],
  bonus: [
    { f: 784, d: 0.1, type: 'triangle', g: 0.09 },
    { f: 988, d: 0.1, type: 'triangle', g: 0.08, delay: 0.08 },
    { f: 1175, d: 0.22, type: 'sine', g: 0.07, delay: 0.16 },
  ],
  coin: [
    { f: 880, d: 0.07, type: 'square', g: 0.045 },
    { f: 1320, d: 0.13, type: 'square', g: 0.035, delay: 0.06 },
  ],
  snail: [
    { f: 160, d: 0.16, type: 'sawtooth', g: 0.07, to: 72 },
    { f: 420, d: 0.08, type: 'sine', g: 0.05, delay: 0.1, to: 240 },
  ],
  compost: [
    { f: 130, d: 0.12, type: 'sine', g: 0.12, to: 92 },
    { f: 220, d: 0.12, type: 'triangle', g: 0.06, delay: 0.06, to: 280 },
  ],
  error: [{ f: 190, d: 0.16, type: 'triangle', g: 0.08, to: 135 }],
  scarecrow: [
    { f: 240, d: 0.12, type: 'triangle', g: 0.1, to: 200 },
    { f: 360, d: 0.18, type: 'sine', g: 0.08, delay: 0.1, to: 300 },
    { f: 300, d: 0.1, type: 'sine', g: 0.05, delay: 0.2 },
  ],
  market: [
    { f: 600, d: 0.08, type: 'triangle', g: 0.07 },
    { f: 500, d: 0.14, type: 'triangle', g: 0.06, delay: 0.08, to: 560 },
  ],
  day: [
    { f: 392, d: 0.16, type: 'sine', g: 0.08 },
    { f: 330, d: 0.18, type: 'sine', g: 0.07, delay: 0.14 },
    { f: 262, d: 0.3, type: 'sine', g: 0.06, delay: 0.3 },
  ],
  morning: [
    { f: 523, d: 0.12, type: 'sine', g: 0.06 },
    { f: 659, d: 0.12, type: 'sine', g: 0.055, delay: 0.1 },
    { f: 784, d: 0.26, type: 'sine', g: 0.05, delay: 0.2 },
  ],
  sleep: [
    { f: 330, d: 0.18, type: 'triangle', g: 0.07, to: 262 },
    { f: 262, d: 0.24, type: 'triangle', g: 0.06, delay: 0.14, to: 196 },
    { f: 196, d: 0.4, type: 'sine', g: 0.05, delay: 0.3, to: 147 },
  ],
  close: [{ f: 420, d: 0.08, type: 'triangle', g: 0.06, to: 340 }],
};

export function createAudio() {
  let context = null;
  let master = null;

  function ensure() {
    if (context !== null) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return context;
    }
    const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
    if (AudioCtor === undefined) return null;
    try {
      context = new AudioCtor();
      master = context.createGain();
      master.gain.value = 0.55;
      master.connect(context.destination);
    } catch {
      context = null;
    }
    return context;
  }

  function tone(spec, start) {
    const audio = context;
    if (audio === null || master === null) return;
    const at = start + (spec.delay ?? 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = spec.type ?? 'sine';
    osc.frequency.setValueAtTime(spec.f, at);
    if (spec.to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, spec.to), at + spec.d);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, spec.g), at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + spec.d);
    osc.connect(gain);
    gain.connect(master);
    osc.start(at);
    osc.stop(at + spec.d + 0.03);
  }

  return {
    unlock() {
      ensure();
    },
    play(name) {
      const audio = ensure();
      if (audio === null) return;
      const preset = PRESETS[name];
      if (preset === undefined) return;
      const now = audio.currentTime + 0.005;
      for (const spec of preset) tone(spec, now);
    },
  };
}
