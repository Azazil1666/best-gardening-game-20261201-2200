// Short-lived garden effects: water droplets, soil puffs, leaf confetti, gold sparkles and the
// words that rise off a harvest. Purely visual; the rules never read anything from here.
import { PALETTE, FONT } from './config.js';

const MAX_PARTICLES = 320;
const MAX_FLOATERS = 40;

function makeRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLOURS = {
  water: ['#8fd4e2', '#b8ecf4', '#5fa8c4'],
  soil: ['#6b4a35', '#4b3326', '#8a6244'],
  leaf: ['#8fc86a', '#5f9e5a', '#3d7444'],
  gold: ['#ffd68f', '#f0b45a', '#fff0c2'],
  snail: ['#c9a86b', '#8a6a3f', '#d8c294'],
  compost: ['#6f5133', '#8a6244', '#a88352'],
  seed: ['#e3d3a2', '#c3ae7d', '#d9c089'],
};

export function createFx(seed = 9) {
  return { particles: [], floaters: [], rng: makeRandom(seed) };
}

export function clearFx(fx) {
  fx.particles.length = 0;
  fx.floaters.length = 0;
}

/** A handful of something at a point: water, soil, leaves, gold, snail slime or compost. */
export function burst(fx, x, y, kind = 'leaf', count = 10, options = {}) {
  const palette = COLOURS[kind] ?? COLOURS.leaf;
  const spread = options.spread ?? 42;
  const speed = options.speed ?? 90;
  const gravity = options.gravity ?? 320;
  const rise = options.rise ?? 0;
  for (let index = 0; index < count; index += 1) {
    const angle = kind === 'water' ? -Math.PI * (0.25 + fx.rng() * 0.5) : -Math.PI * fx.rng();
    const force = speed * (0.35 + fx.rng() * 0.9);
    const life = (options.life ?? 0.7) * (0.6 + fx.rng() * 0.7);
    fx.particles.push({
      x: x + (fx.rng() - 0.5) * spread,
      y: y + (fx.rng() - 0.5) * spread * 0.4,
      vx: Math.cos(angle) * force * (kind === 'water' ? 0.45 : 1),
      vy: Math.sin(angle) * force - rise,
      gravity,
      life,
      max: life,
      size: (options.size ?? 3) * (0.6 + fx.rng() * 0.9),
      colour: palette[Math.floor(fx.rng() * palette.length)],
      kind,
      rot: fx.rng() * Math.PI * 2,
      spin: (fx.rng() - 0.5) * 8,
      drag: options.drag ?? 1,
    });
  }
  trim(fx);
}

/** A ring that grows out of a point, for water soaking in or compost turning the soil. */
export function ripple(fx, x, y, colour = PALETTE.water, size = 8) {
  fx.particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    gravity: 0,
    life: 0.55,
    max: 0.55,
    size,
    colour,
    kind: 'ripple',
    rot: 0,
    spin: 0,
    drag: 1,
  });
}

/** Words that lift off an action: "+1 Tomat", "BONUS MUSIM", "+34 koin". */
export function floatText(fx, x, y, text, colour = PALETTE.cream, size = 18) {
  fx.floaters.push({ x, y, text, colour, size, life: 1.25, max: 1.25 });
  if (fx.floaters.length > MAX_FLOATERS) fx.floaters.shift();
}

function trim(fx) {
  if (fx.particles.length > MAX_PARTICLES) fx.particles.splice(0, fx.particles.length - MAX_PARTICLES);
}

export function updateFx(fx, dt) {
  for (let index = fx.particles.length - 1; index >= 0; index -= 1) {
    const p = fx.particles[index];
    p.life -= dt;
    if (p.life <= 0) {
      fx.particles.splice(index, 1);
      continue;
    }
    if (p.kind === 'ripple') continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.vx *= p.drag;
    p.rot += p.spin * dt;
  }
  for (let index = fx.floaters.length - 1; index >= 0; index -= 1) {
    const f = fx.floaters[index];
    f.life -= dt;
    f.y -= 26 * dt;
    if (f.life <= 0) fx.floaters.splice(index, 1);
  }
}

export function drawFx(ctx, fx) {
  for (const p of fx.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.max));
    ctx.save();
    ctx.globalAlpha = p.kind === 'ripple' ? alpha * 0.7 : alpha;
    if (p.kind === 'ripple') {
      const grow = 1 + (1 - alpha) * 3.2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * grow, p.size * grow * 0.45, 0, 0, Math.PI * 2);
      ctx.strokeStyle = p.colour;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (p.kind === 'water') {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 0.7, p.size * 1.1, p.rot, 0, Math.PI * 2);
      ctx.fillStyle = p.colour;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x - p.size * 0.2, p.y - p.size * 0.2, p.size * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 255, 255, 0.7)';
      ctx.fill();
    } else {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      if (p.kind === 'leaf') {
        ctx.ellipse(0, 0, p.size * 1.1, p.size * 0.55, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      }
      ctx.fillStyle = p.colour;
      ctx.fill();
    }
    ctx.restore();
  }

  for (const f of fx.floaters) {
    const t = f.life / f.max;
    const alpha = t > 0.75 ? (1 - t) * 4 : Math.min(1, t * 2.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `700 ${f.size}px ${FONT.body}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20, 13, 24, 0.55)';
    ctx.fillText(f.text, f.x + 1, f.y + 2);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}
