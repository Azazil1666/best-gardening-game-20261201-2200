// Every mark Kebun Senja draws: the seven crops at five stages, a snail, a scarecrow, the
// watering can and other tools, market produce and the little header icons. Code-drawn from
// paths only, in the garden's own dusk palette. Text is never drawn here.
import { PALETTE } from './config.js';
import { CROP_BY_ID } from './crops.js';

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function leafShape(ctx, x, y, length, width, angle, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(width, -length * 0.55, 0, -length);
  ctx.quadraticCurveTo(-width, -length * 0.55, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge !== undefined) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  ctx.restore();
}

function roundLeaf(ctx, x, y, rx, ry, angle, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge !== undefined) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  ctx.restore();
}

function stem(ctx, x1, y1, x2, y2, curve, colour, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(x1 + curve, (y1 + y2) / 2, x2, y2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function flower(ctx, x, y, r, petal, centre) {
  ctx.fillStyle = petal;
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * r, y + Math.sin(angle) * r, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = centre;
  ctx.fill();
}

function sparkle(ctx, x, y, size, alpha, colour = PALETTE.goldBright) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.18, y - size * 0.18, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.18, y + size * 0.18, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.18, y + size * 0.18, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.18, y - size * 0.18, x, y - size);
  ctx.fill();
  ctx.restore();
}

/** A ripe-plant glint, so a plant that is ready reads at a glance. */
function readyGlint(ctx, x, y, time) {
  const pulse = 0.45 + 0.35 * Math.sin(time * 2.2 + x * 0.1);
  sparkle(ctx, x + 18, y - 34, 4.2, pulse);
  sparkle(ctx, x - 18, y - 22, 2.8, pulse * 0.8);
}

// ---------------------------------------------------------------- the crops

function drawKangkung(ctx, crop, stage, x, y, time) {
  const sway = Math.sin(time * 1.5 + x * 0.06) * 1.1;
  if (stage === 0) {
    ellipse(ctx, x, y - 1, 9, 3.4, PALETTE.soilDark);
    ellipse(ctx, x - 2.5, y - 3, 2.2, 1.4, '#d9c089');
    ellipse(ctx, x + 2.6, y - 2.4, 2, 1.2, '#b79b68');
    return;
  }
  if (stage === 1) {
    stem(ctx, x, y, x + sway, y - 13, 0, crop.leafDeep, 1.8);
    leafShape(ctx, x + sway, y - 11, 10, 3.4, -0.85, crop.leaf, crop.leafDeep);
    leafShape(ctx, x + sway, y - 11, 9, 3.2, 0.9, crop.leaf, crop.leafDeep);
    return;
  }
  const height = stage === 2 ? 26 : stage === 3 ? 34 : 40;
  const count = stage === 2 ? 3 : stage === 3 ? 4 : 5;
  for (let index = 0; index < count; index += 1) {
    const spread = (index - (count - 1) / 2) * 5;
    const topX = x + spread + sway * (0.4 + index * 0.1);
    const topY = y - height + Math.abs(index - 1) * 2;
    stem(ctx, x + spread * 0.4, y, topX, topY, spread * 0.3, crop.leafDeep, 1.9);
    leafShape(ctx, topX, topY + 2, height * 0.62, height * 0.19, -0.92 + index * 0.06, crop.leaf, crop.leafDeep);
    leafShape(ctx, topX, topY + 2, height * 0.55, height * 0.16, 0.9 - index * 0.05, crop.leaf, crop.leafDeep);
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(topX + 2, topY - 2, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 4) {
    ctx.fillStyle = 'rgba(200, 232, 160, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x - 1, y - height + 2, 8, 3.4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    readyGlint(ctx, x, y, time);
  }
}

function drawSelada(ctx, crop, stage, x, y, time) {
  const sway = Math.sin(time * 1.2 + x * 0.05) * 0.8;
  if (stage === 0) {
    ellipse(ctx, x, y - 1, 9, 3.2, PALETTE.soilDark);
    ellipse(ctx, x - 2, y - 2.6, 2, 1.2, '#e3d3a2');
    ellipse(ctx, x + 2.5, y - 2.2, 1.8, 1.1, '#c3ae7d');
    return;
  }
  if (stage === 1) {
    roundLeaf(ctx, x - 4, y - 9, 6, 4.2, -0.6, crop.leaf, crop.leafDeep);
    roundLeaf(ctx, x + 4, y - 9, 6, 4.2, 0.6, crop.leaf, crop.leafDeep);
    roundLeaf(ctx, x, y - 13, 5, 4, 0, crop.accent, crop.leafDeep);
    return;
  }
  const size = stage === 2 ? 8 : stage === 3 ? 11 : 15;
  const petals = stage === 2 ? 5 : stage === 3 ? 7 : 9;
  for (let index = 0; index < petals; index += 1) {
    const angle = (index / petals) * Math.PI * 2;
    roundLeaf(
      ctx,
      x + Math.cos(angle) * size * 0.78 + sway * 0.5,
      y - 9 + Math.sin(angle) * size * 0.45,
      size * 0.62,
      size * 0.42,
      angle * 0.4,
      index % 2 === 0 ? crop.leaf : crop.accent,
      crop.leafDeep,
    );
  }
  for (let index = 0; index < 3; index += 1) {
    const angle = (index / 3) * Math.PI * 2 + 0.5;
    roundLeaf(ctx, x + Math.cos(angle) * size * 0.32, y - 12, size * 0.42, size * 0.3, 0, '#d7e9a8', crop.leafDeep);
  }
  if (stage === 3) {
    roundLeaf(ctx, x + sway, y - 15, size * 0.3, size * 0.22, 0, '#f2f0c2', crop.leafDeep);
  }
  if (stage === 4) {
    roundLeaf(ctx, x, y - 15, size * 0.4, size * 0.28, 0, '#e8f0b6', crop.leafDeep);
    readyGlint(ctx, x, y, time);
  }
}

function drawCabai(ctx, crop, stage, x, y, time) {
  const sway = Math.sin(time * 1.4 + x * 0.05) * 1;
  if (stage === 0) {
    ellipse(ctx, x, y - 1, 9, 3.2, PALETTE.soilDark);
    ellipse(ctx, x - 2, y - 3, 2.1, 1.3, '#e2cd96');
    ellipse(ctx, x + 2.6, y - 2.4, 1.9, 1.2, '#baa16d');
    return;
  }
  if (stage === 1) {
    stem(ctx, x, y, x + sway, y - 15, 0, crop.leafDeep, 1.8);
    leafShape(ctx, x + sway, y - 12, 10, 3.6, -1.0, crop.leaf, crop.leafDeep);
    leafShape(ctx, x + sway, y - 13, 9, 3.2, 0.95, crop.leaf, crop.leafDeep);
    return;
  }
  const height = stage === 2 ? 26 : stage === 3 ? 34 : 38;
  stem(ctx, x, y, x + sway, y - height, sway * 0.4, crop.leafDeep, 2.2);
  for (let index = 0; index < 3; index += 1) {
    const side = index === 0 ? 0 : index === 1 ? -1 : 1;
    const by = y - height * (0.45 + index * 0.14);
    const bx = x + side * 7 + sway * 0.5;
    stem(ctx, x, by + 8, bx, by, side * 3, crop.leafDeep, 1.5);
    leafShape(ctx, bx, by, 12, 4.4, side * 0.95, crop.leaf, crop.leafDeep);
    leafShape(ctx, bx, by, 10, 3.6, -side * 0.55, crop.leaf, crop.leafDeep);
  }
  if (stage === 3) {
    flower(ctx, x - 7 + sway, y - height * 0.8, 2.8, '#fff2d4', '#e6c465');
    flower(ctx, x + 8 + sway, y - height * 0.62, 2.6, '#fff2d4', '#e6c465');
    flower(ctx, x + sway, y - height * 0.96, 2.4, '#fff2d4', '#e6c465');
  }
  if (stage === 4) {
    const chilis = [
      [-9, -height * 0.8, -0.35],
      [6, -height * 0.68, 0.3],
      [12, -height * 0.88, 0.5],
    ];
    for (const [dx, dy, tilt] of chilis) {
      ctx.save();
      ctx.translate(x + dx + sway, y + dy);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(5.5, 5, 2.5, 13);
      ctx.quadraticCurveTo(-3.5, 6, 0, 0);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
      ctx.strokeStyle = '#9c2f26';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-1.5, -3.5);
      ctx.strokeStyle = crop.leafDeep;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
    readyGlint(ctx, x, y, time);
  }
}

function drawTomat(ctx, crop, stage, x, y, time) {
  const sway = Math.sin(time * 1.3 + x * 0.045) * 1;
  if (stage === 0) {
    ellipse(ctx, x, y - 1, 9, 3.2, PALETTE.soilDark);
    ellipse(ctx, x - 2, y - 2.8, 2, 1.2, '#e8d6a8');
    ellipse(ctx, x + 2.4, y - 2.2, 1.8, 1.1, '#c3aa77');
    return;
  }
  // A thin bamboo stake gives the tomato its shape from the second stage on.
  if (stage >= 2) {
    ctx.beginPath();
    ctx.moveTo(x + 13, y);
    ctx.lineTo(x + 15, y - 48);
    ctx.strokeStyle = '#a88352';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  if (stage === 1) {
    stem(ctx, x, y, x + sway, y - 14, 0, crop.leafDeep, 1.8);
    leafShape(ctx, x + sway - 2, y - 10, 9, 4, -1.0, crop.leaf, crop.leafDeep);
    leafShape(ctx, x + sway + 2, y - 12, 9, 4, 0.95, crop.leaf, crop.leafDeep);
    return;
  }
  const height = stage === 2 ? 30 : stage === 3 ? 38 : 42;
  stem(ctx, x, y, x + 6 + sway, y - height, sway * 0.3, crop.leafDeep, 2.2);
  for (let index = 0; index < 4; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const by = y - 10 - index * (height / 6);
    stem(ctx, x + 3, by + 5, x + side * 9, by, side * 4, crop.leafDeep, 1.5);
    leafShape(ctx, x + side * 9, by, 12, 4.2, side * 1.0, crop.leaf, crop.leafDeep);
    leafShape(ctx, x + side * 12, by, 9, 3.4, side * 0.5, crop.leaf, crop.leafDeep);
  }
  if (stage === 3) {
    flower(ctx, x - 6 + sway, y - height * 0.7, 2.8, '#f6d96b', '#b9862f');
    flower(ctx, x + 10 + sway, y - height * 0.9, 2.6, '#f6d96b', '#b9862f');
    flower(ctx, x + 1 + sway, y - height * 0.5, 2.4, '#f6d96b', '#b9862f');
  }
  if (stage === 4) {
    const fruits = [
      [-8, -height * 0.62, 6.4],
      [8, -height * 0.78, 7],
      [-3, -height * 0.42, 5.4],
    ];
    for (const [dx, dy, r] of fruits) {
      ellipse(ctx, x + dx + sway, y + dy, r, r * 0.95, crop.fruit);
      ctx.beginPath();
      ctx.arc(x + dx + sway - r * 0.3, y + dy - r * 0.35, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 220, 190, 0.6)';
      ctx.fill();
      leafShape(ctx, x + dx + sway, y + dy - r * 0.7, 4, 1.8, -0.4, crop.leafDeep, undefined);
      leafShape(ctx, x + dx + sway, y + dy - r * 0.7, 4, 1.8, 0.5, crop.leafDeep, undefined);
    }
    readyGlint(ctx, x, y, time);
  }
}

function drawTerong(ctx, crop, stage, x, y, time) {
  const sway = Math.sin(time * 1.25 + x * 0.05) * 1;
  if (stage === 0) {
    ellipse(ctx, x, y - 1, 9, 3.2, PALETTE.soilDark);
    ellipse(ctx, x - 2.2, y - 2.6, 2.1, 1.3, '#d9c492');
    ellipse(ctx, x + 2.4, y - 2, 1.9, 1.2, '#b9a06c');
    return;
  }
  if (stage === 1) {
    stem(ctx, x, y, x + sway, y - 13, 0, crop.leafDeep, 2);
    roundLeaf(ctx, x + sway - 4, y - 11, 6, 4, -0.8, crop.leaf, crop.leafDeep);
    roundLeaf(ctx, x + sway + 4, y - 12, 5.5, 3.8, 0.8, crop.leaf, crop.leafDeep);
    return;
  }
  const height = stage === 2 ? 28 : stage === 3 ? 36 : 40;
  stem(ctx, x, y, x + sway, y - height, sway * 0.3, crop.leafDeep, 2.4);
  for (let index = 0; index < 4; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const by = y - 10 - index * (height / 6);
    stem(ctx, x, by + 6, x + side * 10, by, side * 4, crop.leafDeep, 1.6);
    roundLeaf(ctx, x + side * 12, by, 9, 5.6, side * 0.55, index === 0 ? crop.accent : crop.leaf, crop.leafDeep);
  }
  if (stage === 3) {
    flower(ctx, x - 8 + sway, y - height * 0.85, 3, crop.fruit, '#e2c777');
    flower(ctx, x + 7 + sway, y - height * 0.65, 2.8, crop.fruit, '#e2c777');
    flower(ctx, x + sway, y - height * 0.95, 2.4, crop.fruit, '#e2c777');
  }
  if (stage === 4) {
    for (const [dx, dy, tilt] of [
      [-9, -height * 0.62, -0.3],
      [8, -height * 0.78, 0.25],
    ]) {
      ctx.save();
      ctx.translate(x + dx + sway, y + dy);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.ellipse(0, 6, 5.2, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
      ctx.strokeStyle = '#6b407c';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-1.6, 2, 1.6, 4.4, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(228, 196, 240, 0.55)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-5, -3.6);
      ctx.quadraticCurveTo(0, -8, 5, -3.6);
      ctx.quadraticCurveTo(3.4, 0, 0, -1);
      ctx.quadraticCurveTo(-3.4, 0, -5, -3.6);
      ctx.fillStyle = crop.leafDeep;
      ctx.fill();
      ctx.restore();
    }
    readyGlint(ctx, x, y, time);
  }
}

function drawMelon(ctx, crop, stage, x, y, time) {
  const sway = Math.sin(time * 1.1 + x * 0.04) * 0.8;
  if (stage === 0) {
    ellipse(ctx, x, y - 1, 9, 3.2, PALETTE.soilDark);
    ellipse(ctx, x - 2, y - 2.8, 2.2, 1.4, '#e5d09c');
    ellipse(ctx, x + 2.4, y - 2.2, 2, 1.2, '#bfa771');
    return;
  }
  if (stage === 1) {
    stem(ctx, x, y, x + sway, y - 10, 0, crop.leafDeep, 1.8);
    roundLeaf(ctx, x + sway - 5, y - 9, 6.4, 4.4, -0.75, crop.leaf, crop.leafDeep);
    roundLeaf(ctx, x + sway + 5, y - 10, 6, 4, 0.8, crop.leaf, crop.leafDeep);
    return;
  }
  // A low vine: a tendril curling right, broad lobed leaves along it.
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 2);
  ctx.quadraticCurveTo(x, y - 8, x + 16, y - 4);
  ctx.strokeStyle = crop.leafDeep;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (let index = 0; index < 3; index += 1) {
    const lx = x - 13 + index * 13;
    const ly = y - 7 - (index === 1 ? 3 : 0);
    roundLeaf(ctx, lx, ly, 9, 6, -0.4 + index * 0.35 + sway * 0.02, index === 1 ? crop.accent : crop.leaf, crop.leafDeep);
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.quadraticCurveTo(lx + 4, ly - 5, lx + 1, ly - 8);
    ctx.strokeStyle = crop.leafDeep;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  if (stage === 3) {
    flower(ctx, x - 10, y - 16, 3.2, '#f4d96e', '#c59a37');
    flower(ctx, x + 11, y - 13, 2.8, '#f4d96e', '#c59a37');
    flower(ctx, x + 1, y - 19, 2.4, '#f4d96e', '#c59a37');
  }
  if (stage === 4) {
    const r = 15;
    ellipse(ctx, x + 2, y - 12, r, r * 0.86, crop.fruit);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 12, r, r * 0.86, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(244, 238, 190, 0.7)';
    ctx.lineWidth = 2;
    for (let index = -1; index <= 1; index += 1) {
      ctx.beginPath();
      ctx.ellipse(x + 2 + index * 7, y - 12, 3.2, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(x - 4, y - 19, 4, 2.4, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 250, 210, 0.65)';
    ctx.fill();
    leafShape(ctx, x + 2, y - 26, 4, 1.6, -0.4, crop.leafDeep, undefined);
    readyGlint(ctx, x, y, time);
  }
}

function drawTelang(ctx, crop, stage, x, y, time) {
  const sway = Math.sin(time * 1.45 + x * 0.05) * 1.2;
  if (stage === 0) {
    ellipse(ctx, x, y - 1, 9, 3.2, PALETTE.soilDark);
    ellipse(ctx, x - 2, y - 2.6, 2, 1.2, '#dcc797');
    ellipse(ctx, x + 2.4, y - 2.2, 1.8, 1.1, '#bca473');
    return;
  }
  if (stage >= 2) {
    // A thin bamboo tripod the butterfly pea climbs.
    ctx.strokeStyle = '#a88352';
    ctx.lineWidth = 1.8;
    for (const [dx, top] of [
      [-9, 44],
      [8, 46],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y);
      ctx.lineTo(x + dx * 0.35, y - top);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 28);
    ctx.lineTo(x + 7, y - 30);
    ctx.stroke();
  }
  if (stage === 1) {
    stem(ctx, x, y, x + sway, y - 14, 0, crop.leafDeep, 1.6);
    roundLeaf(ctx, x + sway - 3, y - 11, 4.4, 3, -0.8, crop.leaf, crop.leafDeep);
    roundLeaf(ctx, x + sway + 3, y - 14, 4, 2.8, 0.9, crop.leaf, crop.leafDeep);
    return;
  }
  const height = stage === 2 ? 28 : 40;
  stem(ctx, x + 2, y - 2, x + 5 + sway, y - height, -4, crop.leafDeep, 1.7);
  const leaves = stage === 2 ? 5 : 7;
  for (let index = 0; index < leaves; index += 1) {
    const t = index / (leaves - 1);
    const lx = x + 2 + Math.sin(t * 2.2) * 7 + sway * t;
    const ly = y - 8 - t * (height - 10);
    roundLeaf(ctx, lx, ly, 5, 3.2, -0.6 + index, index % 2 === 0 ? crop.leaf : crop.accent, crop.leafDeep);
  }
  if (stage === 3) {
    flower(ctx, x + 6 + sway, y - height - 2, 4, crop.fruit, '#e8e2b0');
    flower(ctx, x - 3 + sway, y - height + 8, 3.4, crop.fruit, '#e8e2b0');
    flower(ctx, x + 10 + sway, y - height + 14, 3, crop.fruit, '#e8e2b0');
  }
  if (stage === 4) {
    for (const [dx, dy, r] of [
      [6, -height - 4, 4.6],
      [-4, -height + 6, 4],
      [11, -height + 12, 3.8],
      [0, -height + 20, 3.4],
    ]) {
      flower(ctx, x + dx + sway, y + dy, r, crop.fruit, '#e9e4ba');
      ctx.beginPath();
      ctx.arc(x + dx + sway, y + dy, r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#f8f0b0';
      ctx.fill();
    }
    // A few green seed pods hang below the flowers.
    for (const dx of [-8, 3]) {
      ctx.beginPath();
      ctx.moveTo(x + dx + sway, y - height + 24);
      ctx.quadraticCurveTo(x + dx + 3 + sway, y - height + 32, x + dx + sway, y - height + 38);
      ctx.strokeStyle = '#7ea35c';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    readyGlint(ctx, x, y, time);
  }
}

const CROP_PAINTERS = {
  kangkung: drawKangkung,
  selada: drawSelada,
  cabai: drawCabai,
  tomat: drawTomat,
  terong: drawTerong,
  melon: drawMelon,
  telang: drawTelang,
};

/** Paint one crop at one stage, standing at (x, y): y is the soil line. */
export function drawCrop(ctx, crop, stage, x, y, time, scale = 1) {
  const painter = typeof crop === 'string' ? CROP_PAINTERS[crop] : CROP_PAINTERS[crop.id];
  const data = typeof crop === 'string' ? CROP_BY_ID[crop] : crop;
  if (painter === undefined || data === undefined) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.ellipse(0, 0, 19, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18, 12, 22, 0.22)';
  ctx.fill();
  painter(ctx, data, stage, 0, 0, time);
  ctx.restore();
}

/** The crescent is cut on its own small canvas, so it reads the same on any background. */
const moonSprites = new Map();
function moonSprite(colour) {
  const cached = moonSprites.get(colour);
  if (cached !== undefined) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const sprite = canvas.getContext('2d');
  sprite.fillStyle = colour;
  sprite.beginPath();
  sprite.arc(32, 32, 26, 0, Math.PI * 2);
  sprite.fill();
  sprite.globalCompositeOperation = 'destination-out';
  sprite.beginPath();
  sprite.arc(45, 23, 22.5, 0, Math.PI * 2);
  sprite.fill();
  moonSprites.set(colour, canvas);
  return canvas;
}

// ---------------------------------------------------------------- pests and helpers

/** A snail on the soil, shell first, antennae tasting the air. */
export function drawSnail(ctx, x, y, time) {
  const bob = Math.sin(time * 2.4 + x * 0.1) * 0.6;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 4.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 14, 24, 0.25)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11, 1);
  ctx.quadraticCurveTo(-14, -4, -8, -5);
  ctx.quadraticCurveTo(-2, -6, 1, -3);
  ctx.quadraticCurveTo(7, 0, 6, 3);
  ctx.quadraticCurveTo(-1, 5, -11, 1);
  ctx.fillStyle = '#d8c294';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2, -8, 7, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.snailShell;
  ctx.fill();
  ctx.strokeStyle = '#5f4526';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-2, -8, 5, 0.2, Math.PI * 1.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-2, -8, 2.6, Math.PI * 0.4, Math.PI * 2.2);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(3, -10);
  ctx.lineTo(6, -18);
  ctx.moveTo(0, -10);
  ctx.lineTo(1, -19);
  ctx.stroke();
  ctx.fillStyle = '#3d2a1a';
  ctx.beginPath();
  ctx.arc(6, -18, 1.1, 0, Math.PI * 2);
  ctx.arc(1, -19, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The garden's scarecrow: bamboo, straw hat, patched shirt, a small grin. */
export function drawScarecrow(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 14, 24, 0.28)';
  ctx.fill();
  // Post and crossbar.
  ctx.strokeStyle = '#8e6a40';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -86);
  ctx.moveTo(-26, -60);
  ctx.lineTo(26, -60);
  ctx.stroke();
  // Straw sticking out of the sleeves.
  ctx.strokeStyle = '#d9bd70';
  ctx.lineWidth = 1.4;
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-26, -60);
    ctx.lineTo(-38 - index * 2, -56 - index * 4);
    ctx.moveTo(26, -60);
    ctx.lineTo(38 + index * 2, -56 - index * 4);
    ctx.stroke();
  }
  // Shirt: a sack with patches.
  ctx.beginPath();
  ctx.moveTo(-18, -62);
  ctx.quadraticCurveTo(0, -70, 18, -62);
  ctx.lineTo(14, -28);
  ctx.quadraticCurveTo(0, -22, -14, -28);
  ctx.closePath();
  ctx.fillStyle = '#9d5b4c';
  ctx.fill();
  ctx.strokeStyle = '#6d3a30';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#e0b56a';
  ctx.fillRect(-10, -52, 7, 7);
  ctx.fillStyle = '#6f9a73';
  ctx.fillRect(4, -44, 8, 8);
  // Head: a burlap sack with stitched eyes and a grin.
  ellipse(ctx, 0, -80, 12, 13, '#d8b87e');
  ctx.strokeStyle = '#8f6a3d';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-8, -84);
  ctx.lineTo(-3, -84);
  ctx.moveTo(3, -84);
  ctx.lineTo(8, -84);
  ctx.moveTo(-5, -74);
  ctx.quadraticCurveTo(0, -70, 5, -74);
  ctx.stroke();
  // Straw hat, tipped.
  ctx.save();
  ctx.translate(0, -89);
  ctx.rotate(-0.12);
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c99a54';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-8, -12, 0, -13);
  ctx.quadraticCurveTo(8, -12, 12, 0);
  ctx.closePath();
  ctx.fillStyle = '#dcb06a';
  ctx.fill();
  ctx.strokeStyle = '#a97c3c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-11, -5);
  ctx.quadraticCurveTo(0, -8, 11, -5);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/** A rain barrel with brass hoops and a dark water surface. */
export function drawBarrel(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 14, 24, 0.28)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, -58);
  ctx.quadraticCurveTo(-28, -28, -22, 0);
  ctx.quadraticCurveTo(0, 6, 22, 0);
  ctx.quadraticCurveTo(28, -28, 22, -58);
  ctx.closePath();
  ctx.fillStyle = '#6f4b31';
  ctx.fill();
  ctx.strokeStyle = '#4a2f1e';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (const by of [-46, -22]) {
    ctx.beginPath();
    ctx.moveTo(-24, by);
    ctx.quadraticCurveTo(0, by + 4, 24, by);
    ctx.strokeStyle = '#b08a54';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, -58, 22, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#26404a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-5, -58.5, 12, 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(127, 201, 216, 0.35)';
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- produce and seed icons

/** A clean little badge of the harvest, for the basket, the market and the headers. */
export function drawProduce(ctx, crop, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  if (crop.id === 'kangkung') {
    leafShape(ctx, 0, r * 0.6, r * 1.4, r * 0.36, -0.7, crop.leaf, crop.leafDeep);
    leafShape(ctx, 0, r * 0.6, r * 1.3, r * 0.32, 0.7, crop.accent, crop.leafDeep);
    leafShape(ctx, 0, r * 0.8, r * 1.1, r * 0.28, 0, crop.leaf, crop.leafDeep);
  } else if (crop.id === 'selada') {
    for (let index = 0; index < 6; index += 1) {
      const angle = (index / 6) * Math.PI * 2;
      roundLeaf(ctx, Math.cos(angle) * r * 0.45, Math.sin(angle) * r * 0.35, r * 0.62, r * 0.42, angle, index % 2 ? crop.leaf : crop.accent, crop.leafDeep);
    }
    ellipse(ctx, 0, 0, r * 0.35, r * 0.3, '#e5efb8');
  } else if (crop.id === 'cabai') {
    ctx.save();
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.6);
    ctx.quadraticCurveTo(r * 0.7, -r * 0.1, r * 0.25, r * 0.9);
    ctx.quadraticCurveTo(-r * 0.45, r * 0.15, 0, -r * 0.6);
    ctx.fillStyle = crop.fruit;
    ctx.fill();
    ctx.strokeStyle = '#9c2f26';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    leafShape(ctx, 0, -r * 0.55, r * 0.5, r * 0.2, 0.2, crop.leafDeep, undefined);
  } else if (crop.id === 'tomat') {
    ellipse(ctx, 0, r * 0.15, r * 0.72, r * 0.68, crop.fruit);
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.1, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 225, 200, 0.65)';
    ctx.fill();
    leafShape(ctx, 0, -r * 0.42, r * 0.4, r * 0.16, -0.4, crop.leafDeep, undefined);
    leafShape(ctx, 0, -r * 0.42, r * 0.4, r * 0.16, 0.5, crop.leafDeep, undefined);
  } else if (crop.id === 'terong') {
    ctx.save();
    ctx.rotate(0.3);
    ellipse(ctx, 0, r * 0.2, r * 0.5, r * 0.9, crop.fruit);
    ctx.beginPath();
    ctx.ellipse(-r * 0.15, r * 0.05, r * 0.14, r * 0.42, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(232, 205, 244, 0.5)';
    ctx.fill();
    ctx.restore();
    leafShape(ctx, 0, -r * 0.5, r * 0.45, r * 0.22, -0.6, crop.leafDeep, undefined);
    leafShape(ctx, 0, -r * 0.5, r * 0.45, r * 0.22, 0.6, crop.leafDeep, undefined);
  } else if (crop.id === 'melon') {
    ellipse(ctx, 0, 0, r * 0.85, r * 0.72, crop.fruit);
    ctx.strokeStyle = 'rgba(246, 240, 196, 0.75)';
    ctx.lineWidth = 1.4;
    for (let index = -1; index <= 1; index += 1) {
      ctx.beginPath();
      ctx.ellipse(index * r * 0.32, 0, r * 0.13, r * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    leafShape(ctx, 0, -r * 0.55, r * 0.36, r * 0.15, -0.4, crop.leafDeep, undefined);
  } else {
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * r * 0.45, Math.sin(angle) * r * 0.45, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = index % 2 ? crop.fruit : crop.accent;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#f3edb8';
    ctx.fill();
  }
  ctx.restore();
}

/** A paper seed packet in the crop's colours, with a seedling peeking out. */
export function drawSeedPacket(ctx, crop, x, y) {
  ctx.save();
  ctx.translate(x, y);
  roundRect(ctx, -11, -14, 22, 28, 3);
  ctx.fillStyle = '#e9d6b2';
  ctx.fill();
  ctx.strokeStyle = '#b79a6d';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.lineTo(0, -8);
  ctx.lineTo(11, -14);
  ctx.strokeStyle = '#b79a6d';
  ctx.stroke();
  ellipse(ctx, 0, 2, 7, 5, crop.leafDeep);
  ctx.beginPath();
  ctx.arc(-2, 3, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = crop.fruit === '#e8f0d0' ? crop.leaf : crop.fruit;
  ctx.fill();
  leafShape(ctx, 0, 2, 6, 2.4, -0.7, crop.leaf, undefined);
  leafShape(ctx, 0, 3, 5, 2, 0.8, crop.accent, undefined);
  ctx.restore();
}

// ---------------------------------------------------------------- tools

/** The watering can carried at the pointer: teal body, brass band, a rose of holes. */
export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.22);
  ctx.scale(scale, scale);
  // Shadow under the can.
  ctx.beginPath();
  ctx.ellipse(2, 20, 24, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12, 8, 16, 0.28)';
  ctx.fill();
  // Spout, pointing up-left, and its rose.
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.lineTo(-40, -18);
  ctx.lineTo(-44, -12);
  ctx.lineTo(-20, 4);
  ctx.closePath();
  ctx.fillStyle = '#6f9b95';
  ctx.fill();
  ctx.strokeStyle = '#3f6a67';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.save();
  ctx.translate(-45, -17);
  ctx.rotate(-0.4);
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#8fb8af';
  ctx.fill();
  ctx.strokeStyle = '#3f6a67';
  ctx.stroke();
  ctx.fillStyle = '#345c59';
  for (let index = -1; index <= 1; index += 1) {
    ctx.beginPath();
    ctx.arc(index * 3, 0.5, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Handle.
  ctx.beginPath();
  ctx.arc(2, -12, 15, Math.PI * 1.05, Math.PI * 1.95);
  ctx.strokeStyle = '#4f7f7a';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Body.
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.quadraticCurveTo(-24, 8, -16, 18);
  ctx.quadraticCurveTo(4, 23, 22, 16);
  ctx.quadraticCurveTo(28, -2, 18, -12);
  ctx.quadraticCurveTo(0, -18, -18, -10);
  ctx.closePath();
  ctx.fillStyle = '#7aa8a0';
  ctx.fill();
  ctx.strokeStyle = '#3f6a67';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-19, 2);
  ctx.quadraticCurveTo(0, 8, 23, 0);
  ctx.strokeStyle = '#e0b56a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-6, -4, 7, 3, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(225, 250, 240, 0.5)';
  ctx.fill();
  ctx.restore();
}

/** The trowel for planting and harvesting: wooden handle, worn steel blade. */
export function drawTrowel(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.ellipse(2, 18, 16, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12, 8, 16, 0.25)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-5, -22);
  ctx.lineTo(5, -22);
  ctx.lineTo(7, 0);
  ctx.quadraticCurveTo(0, 22, -7, 0);
  ctx.closePath();
  ctx.fillStyle = '#b9b3a4';
  ctx.fill();
  ctx.strokeStyle = '#6f6a5c';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 12);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.stroke();
  roundRect(ctx, -6, -38, 12, 18, 5);
  ctx.fillStyle = '#8a5a35';
  ctx.fill();
  ctx.strokeStyle = '#5e3a20';
  ctx.stroke();
  ctx.restore();
}

/** The compost scoop for feeding the soil. */
export function drawCompostScoop(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.3);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.ellipse(2, 18, 16, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12, 8, 16, 0.25)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, 16, 0, 20);
  ctx.quadraticCurveTo(20, 16, 16, 0);
  ctx.closePath();
  ctx.fillStyle = '#8a6a45';
  ctx.fill();
  ctx.strokeStyle = '#5c4228';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ellipse(ctx, 0, 4, 13, 6, '#3a2a1f');
  ctx.fillStyle = '#6f9a5a';
  ctx.beginPath();
  ctx.arc(-4, 3, 2, 0, Math.PI * 2);
  ctx.arc(5, 5, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(8, -14);
  ctx.strokeStyle = '#8a5a35';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- header icons

export function drawIcon(ctx, name, x, y, size, colour = PALETTE.cream) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 2;
  ctx.lineCap = 'round';
  if (name === 'sun') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
    ctx.fillStyle = '#f3c25d';
    ctx.fill();
    ctx.strokeStyle = '#f3c25d';
    ctx.lineWidth = 1.4;
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * s * 0.78, Math.sin(angle) * s * 0.78);
      ctx.lineTo(Math.cos(angle) * s, Math.sin(angle) * s);
      ctx.stroke();
    }
  } else if (name === 'rain') {
    ctx.fillStyle = '#8fb7d4';
    ctx.beginPath();
    ctx.arc(-s * 0.35, -s * 0.15, s * 0.4, 0, Math.PI * 2);
    ctx.arc(s * 0.05, -s * 0.38, s * 0.48, 0, Math.PI * 2);
    ctx.arc(s * 0.5, -s * 0.1, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-s * 0.7, -s * 0.15, s * 1.5, s * 0.4);
    ctx.strokeStyle = '#7fc9d8';
    ctx.lineWidth = 1.4;
    for (const dx of [-0.35, 0.05, 0.4]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, s * 0.45);
      ctx.lineTo(dx * s - 1, s * 0.85);
      ctx.stroke();
    }
  } else if (name === 'moon') {
    ctx.drawImage(moonSprite(colour), -s, -s, size, size);
  } else if (name === 'coin') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.8, 0, Math.PI * 2);
    ctx.fillStyle = '#f0b45a';
    ctx.fill();
    ctx.strokeStyle = '#a86f2e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.3);
    ctx.lineTo(s * 0.14, 0);
    ctx.lineTo(0, s * 0.3);
    ctx.lineTo(-s * 0.14, 0);
    ctx.closePath();
    ctx.fillStyle = '#ffe6a6';
    ctx.fill();
  } else if (name === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.75, s * 0.1, 0, s * 0.8);
    ctx.quadraticCurveTo(-s * 0.75, s * 0.1, 0, -s);
    ctx.fillStyle = '#7fc9d8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-s * 0.18, s * 0.15, s * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(235, 255, 255, 0.7)';
    ctx.fill();
  } else if (name === 'basket') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, -s * 0.15);
    ctx.lineTo(s * 0.85, -s * 0.15);
    ctx.lineTo(s * 0.62, s * 0.8);
    ctx.lineTo(-s * 0.62, s * 0.8);
    ctx.closePath();
    ctx.fillStyle = '#b3874f';
    ctx.fill();
    ctx.strokeStyle = '#75522c';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -s * 0.15, s * 0.52, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 232, 194, 0.35)';
    ctx.lineWidth = 1;
    for (const dy of [0.15, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, s * dy);
      ctx.lineTo(s * 0.7, s * dy);
      ctx.stroke();
    }
  } else if (name === 'sprout') {
    ctx.strokeStyle = '#7fb56a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.lineTo(0, -s * 0.25);
    ctx.stroke();
    leafShape(ctx, 0, 0, s * 0.75, s * 0.28, -0.85, '#8fc86a', '#4f8c4e');
    leafShape(ctx, 0, -s * 0.1, s * 0.68, s * 0.25, 0.9, '#a8cf74', '#4f8c4e');
  } else if (name === 'leaf') {
    leafShape(ctx, 0, s * 0.7, s * 1.3, s * 0.45, -0.5, '#8fc86a', '#4f8c4e');
  } else if (name === 'snail') {
    drawSnail(ctx, 0, 0, 0);
  } else if (name === 'gold') {
    drawIcon(ctx, 'coin', 0, 0, size, colour);
    sparkle(ctx, s * 0.8, -s * 0.8, s * 0.3, 0.9);
  } else if (name === 'season') {
    ctx.beginPath();
    ctx.arc(-s * 0.1, -s * 0.1, s * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f3c25d';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.35, s * 0.15, s * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#8fb7d4';
    ctx.fill();
  } else if (name === 'clock') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.78, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 232, 194, 0.15)';
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -s * 0.45);
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.35, s * 0.12);
    ctx.stroke();
  } else if (name === 'close') {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 0.55);
    ctx.lineTo(s * 0.55, s * 0.55);
    ctx.moveTo(s * 0.55, -s * 0.55);
    ctx.lineTo(-s * 0.55, s * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

/** A paper lantern on a bamboo pole, warm at dusk; the glow is painted by the scene. */
export function drawLantern(ctx, x, y, time) {
  const flicker = 0.86 + 0.1 * Math.sin(time * 3.1) + 0.04 * Math.sin(time * 7.7);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#6f5133';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(14, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.lineTo(14, 6);
  ctx.stroke();
  ctx.strokeStyle = '#4a3320';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(14, 8);
  ctx.stroke();
  const alpha = 0.55 + flicker * 0.35;
  const glow = ctx.createRadialGradient(14, 22, 2, 14, 22, 44);
  glow.addColorStop(0, `rgba(255, 196, 108, ${0.32 * flicker})`);
  glow.addColorStop(0.55, 'rgba(255, 160, 80, 0.12)');
  glow.addColorStop(1, 'rgba(255, 150, 70, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(14, 22, 44, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, 6, 9, 16, 24, 5);
  ctx.fillStyle = `rgba(255, 176, 92, ${alpha})`;
  ctx.fill();
  ctx.strokeStyle = '#a86f2e';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, 21);
  ctx.lineTo(20, 21);
  ctx.strokeStyle = 'rgba(120, 70, 30, 0.6)';
  ctx.stroke();
  ctx.fillStyle = '#f0b45a';
  ctx.beginPath();
  ctx.arc(14, 21, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A wooden crate used around the market. */
export function drawCrate(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 5);
  ctx.fillStyle = '#7a5433';
  ctx.fill();
  ctx.strokeStyle = '#4f351f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#a87c4b';
  ctx.lineWidth = 1.4;
  for (let index = 1; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 3, y + (h / 3) * index);
    ctx.lineTo(x + w - 3, y + (h / 3) * index);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 4);
  ctx.lineTo(x + w - 4, y + h - 4);
  ctx.stroke();
}

export { sparkle, flower, leafShape, roundLeaf, stem };
