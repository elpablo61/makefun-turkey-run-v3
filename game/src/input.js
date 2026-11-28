// Gobble Dash — keyboard, mouse and touch input in one place.
// The game reads held keys every frame and edge-triggered "pressed" keys
// once per frame; main.js clears the pressed set after each update.

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let click = null; // {x, y} in canvas coordinates, consumed once
  let anyKey = false;

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    ArrowDown: 'hide', KeyS: 'hide',
    ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'dash',
    Enter: 'confirm', NumpadEnter: 'confirm',
    KeyP: 'pause', Escape: 'pause',
    KeyM: 'mute',
    KeyR: 'restart',
  };

  function canvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function onKeyDown(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) {
      held.add(action);
      pressed.add(action);
      anyKey = true;
    }
  }

  function onKeyUp(event) {
    const action = KEYMAP[event.code];
    if (action) held.delete(action);
  }

  function onPointerDown(event) {
    click = canvasPoint(event.clientX, event.clientY);
    anyKey = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    isHeld(action) { return held.has(action); },
    wasPressed(action) { return pressed.has(action); },
    consumeClick() {
      const point = click;
      click = null;
      return point;
    },
    consumeAnyKey() {
      const value = anyKey;
      anyKey = false;
      return value;
    },
    endFrame() { pressed.clear(); },
  };
}
