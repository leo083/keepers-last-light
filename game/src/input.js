// Mouse and keyboard input. Pointer position is converted into FIELD
// coordinates by the renderer (the canvas is scaled to the window); this module
// only decides what a press or a key means.
import { FIELD, HOTSPOTS } from './config.js';

export const KEY_RESTART = 'restart';
export const KEY_MUTE = 'mute';
export const KEY_INVENTORY = 'inventory';

export function createInput(canvas, hooks) {
  let mouse = { x: -1, y: -1 };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    mouse = toField(event);
    hooks.onHover(mouse.x, mouse.y);
  });
  canvas.addEventListener('pointerleave', () => {
    mouse = { x: -1, y: -1 };
    hooks.onHover(-1, -1);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const at = toField(event);
    hooks.onClick(at.x, at.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Tab') {
      event.preventDefault();
      hooks.onTab(event.shiftKey ? -1 : 1);
      return;
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      hooks.onConfirm();
      return;
    }
    if (event.code === 'KeyR') {
      hooks.onKey(KEY_RESTART);
      return;
    }
    if (event.code === 'KeyM') {
      hooks.onKey(KEY_MUTE);
      return;
    }
    if (event.code === 'KeyI') {
      hooks.onKey(KEY_INVENTORY);
    }
  });

  return {
    mouse() {
      return mouse;
    },
    hotspotCount() {
      return HOTSPOTS.length;
    },
  };
}
