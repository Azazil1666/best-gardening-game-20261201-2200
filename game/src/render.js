// The canvas and its one compositor: fit the 1440x810 stage to the window, paint the garden,
// then its effects, then the interface, then the tool at the pointer. It owns the mapping from
// browser pixels back to stage coordinates, which input.js uses.
import { PALETTE, VIEW } from './config.js';
import { drawScene } from './scene.js';
import { drawFx } from './fx.js';
import { drawCursor, drawHud } from './hud.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const view = { scale: 1, x: 0, y: 0, dpr: 1, cssWidth: 0, cssHeight: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(320, window.innerWidth);
    const height = Math.max(240, window.innerHeight);
    view.dpr = ratio;
    view.cssWidth = width;
    view.cssHeight = height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    view.scale = Math.min(width / VIEW.width, height / VIEW.height);
    view.x = (width - VIEW.width * view.scale) / 2;
    view.y = (height - VIEW.height * view.scale) / 2;
  }

  /** Browser client coordinates to stage coordinates; outside the stage gives coordinates off it. */
  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.x) / view.scale,
      y: (clientY - rect.top - view.y) / view.scale,
    };
  }

  function draw(state, fx, time) {
    const dpr = view.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.x, dpr * view.y);
    const stage = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    stage.addColorStop(0, '#1b1227');
    stage.addColorStop(1, '#120d19');
    ctx.fillStyle = stage;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    drawScene(ctx, state, time);
    drawFx(ctx, fx);
    drawHud(ctx, state, time);
    drawCursor(ctx, state, time);

    // A thin warm edge around the whole stage, like a lantern-lit window.
    ctx.strokeStyle = 'rgba(255, 216, 154, 0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, VIEW.width - 2, VIEW.height - 2);
  }

  resize();
  return { draw, resize, toStage, view };
}
