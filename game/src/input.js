// Keyboard, mouse and touch input. The game polls `held` each frame and
// consumes edge-triggered `pressed` actions through `takeJump()` / `takeDash()`.

export class Input {
  constructor(canvas) {
    this.held = { jump: false, duck: false };
    this.jumpQueued = false;
    this.dashQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.anyQueued = false;
    this.canvas = canvas;
    this.onTap = null; // called on a click/tap (menu buttons use it)

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      switch (event.code) {
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
          this.held.jump = true;
          this.jumpQueued = true;
          this.anyQueued = true;
          event.preventDefault();
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.held.duck = true;
          event.preventDefault();
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyX':
          this.dashQueued = true;
          this.anyQueued = true;
          break;
        case 'KeyP':
          this.pauseQueued = true;
          this.anyQueued = true;
          break;
        case 'KeyM':
          this.muteQueued = true;
          break;
        case 'Enter':
        case 'KeyR':
          this.anyQueued = true;
          break;
        default:
          break;
      }
    });
    window.addEventListener('keyup', (event) => {
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') this.held.jump = false;
      if (event.code === 'ArrowDown' || event.code === 'KeyS') this.held.duck = false;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 960;
      const y = ((event.clientY - rect.top) / rect.height) * 540;
      this.jumpQueued = true;
      this.anyQueued = true;
      if (this.onTap) this.onTap(x, y);
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  takeJump() {
    const queued = this.jumpQueued;
    this.jumpQueued = false;
    return queued;
  }

  takeDash() {
    const queued = this.dashQueued;
    this.dashQueued = false;
    return queued;
  }

  takePause() {
    const queued = this.pauseQueued;
    this.pauseQueued = false;
    return queued;
  }

  takeMute() {
    const queued = this.muteQueued;
    this.muteQueued = false;
    return queued;
  }

  takeAny() {
    const queued = this.anyQueued;
    this.anyQueued = false;
    return queued;
  }

  clear() {
    this.jumpQueued = false;
    this.dashQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.anyQueued = false;
  }
}
