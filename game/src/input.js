// Raw DOM input for the canvas: pointer position mapped into the 1440x810 stage, left clicks,
// and the handful of keys the garden uses. No game rules and no painting: each event is handed
// to control.js in stage coordinates.
export function createInput(canvas, handlers) {
  const map = handlers.toStage;

  function point(event) {
    return map(event.clientX, event.clientY);
  }

  function onMove(event) {
    const p = point(event);
    handlers.onPointer(p.x, p.y);
  }

  function onLeave() {
    handlers.onPointer(-200, -200);
  }

  function onDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    const p = point(event);
    handlers.onPointer(p.x, p.y);
    handlers.onClick(p.x, p.y);
  }

  function onKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (handlers.onKey(key)) event.preventDefault();
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onLeave);
  window.addEventListener('keydown', onKey);
  window.addEventListener('blur', onLeave);

  return {
    dispose() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onLeave);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', onLeave);
    },
  };
}
