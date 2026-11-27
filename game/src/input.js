// Gobble Run — keyboard, mouse and touch input.
// The game reads this one object every frame. Keys are edge-triggered
// (pressedThisFrame) so a jump never fires twice from one keypress, and
// buttons on the screens set the same flags a key would.
export function createInput(canvas) {
  const input = {
    jumpQueued: false,
    slideHeld: false,
    dashQueued: false,
    startQueued: false,
    pauseQueued: false,
    muteQueued: false,
    pointerX: 0,
    pointerY: 0,
    pointerDown: false,
    consumeJump() {
      const v = this.jumpQueued;
      this.jumpQueued = false;
      return v;
    },
    consumeDash() {
      const v = this.dashQueued;
      this.dashQueued = false;
      return v;
    },
    consumeStart() {
      const v = this.startQueued;
      this.startQueued = false;
      return v;
    },
    consumePause() {
      const v = this.pauseQueued;
      this.pauseQueued = false;
      return v;
    },
    consumeMute() {
      const v = this.muteQueued;
      this.muteQueued = false;
      return v;
    },
  };

  function onKey(e) {
    if (e.repeat) return;
    const k = e.code;
    if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') {
      input.jumpQueued = true;
      input.startQueued = true;
      e.preventDefault();
    } else if (k === 'ArrowDown' || k === 'KeyS') {
      input.slideHeld = true;
      e.preventDefault();
    } else if (k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyD') {
      input.dashQueued = true;
    } else if (k === 'Enter') {
      input.startQueued = true;
    } else if (k === 'KeyP' || k === 'Escape') {
      input.pauseQueued = true;
    } else if (k === 'KeyM') {
      input.muteQueued = true;
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') input.slideHeld = false;
  }

  function pointFromEvent(e) {
    const r = canvas.getBoundingClientRect();
    input.pointerX = (e.clientX - r.left) * (canvas.width / r.width);
    input.pointerY = (e.clientY - r.top) * (canvas.height / r.height);
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointFromEvent(e);
    input.pointerDown = true;
    input.startQueued = true;
    // A click mid-run jumps, so the mouse alone can play.
    input.jumpQueued = true;
  });
  canvas.addEventListener('pointerup', () => {
    input.pointerDown = false;
  });
  canvas.addEventListener('pointermove', pointFromEvent);

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  return input;
}
