// Pointer and keyboard input, translated into game coordinates (1280×720).
import { VIEW_W, VIEW_H } from './config.js';

export function attachInput(canvas, handlers) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * VIEW_W,
      y: (event.clientY - rect.top) / rect.height * VIEW_H,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = toGame(event);
    handlers.onClick(p.x, p.y, { button: event.button, shift: event.shiftKey });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code))
      event.preventDefault();
    handlers.onKey(event.code, event.key);
  });
}
