// Keyboard and mouse input. The game is played with Space / Up / click to
// jump, Down to slide or hide, P to pause, R to restart and M to mute.
// The handler reports edges (pressed this frame) so the loop can act once.
export function createInput(canvas, onFirstGesture) {
  const keys = new Set();
  const pressed = new Set();
  let mouseX = 0;
  let mouseY = 0;
  let clicked = false;
  let gestured = false;

  function gesture() {
    if (!gestured) {
      gestured = true;
      onFirstGesture();
    }
  }

  function onKeyDown(event) {
    gesture();
    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onPointerDown(event) {
    gesture();
    const rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
    clicked = true;
  }

  function onPointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);

  return {
    held(code) {
      return keys.has(code);
    },
    get jumpPressed() {
      return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW') || clicked;
    },
    get slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    get pausePressed() {
      return pressed.has('KeyP') || pressed.has('Escape');
    },
    get restartPressed() {
      return pressed.has('KeyR');
    },
    get mutePressed() {
      return pressed.has('KeyM');
    },
    get confirmPressed() {
      return pressed.has('Enter') || pressed.has('Space') || clicked;
    },
    get mouse() {
      return { x: mouseX, y: mouseY, clicked };
    },
    // Buttons on the menus report clicks in canvas pixels; the caller
    // converts them to logical units with the current scale.
    endFrame() {
      pressed.clear();
      clicked = false;
    },
  };
}
