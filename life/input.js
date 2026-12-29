'use strict';
// Controls on foot. Keyboard and mouse, a game controller, or a stick and buttons on a touch screen.
// At the helm the boat's own controls in app.js are used, and only the action key (E) is listened to here.
{
  const MOVE = {
    KeyW: 'up',
    KeyS: 'down',
    KeyA: 'left',
    KeyD: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ShiftLeft: 'run',
    ShiftRight: 'run',
  };
  LIFE.add('input', {
    keys: {},
    stick: [0, 0], // right, forward; length up to 1
    looked: 9, // seconds since the player last moved the camera
    lx: 0,
    ly: 0,
    want: 0, // the mouse was held for looking when the game was paused

    ready() {
      const { cv, $ } = LIFE.k,
        I = this;
      // a click on the picture holds the mouse, so that moving it looks around; Esc lets go
      cv.addEventListener('pointerdown', (e) => {
        if (LIFE.mode == 'foot' && !LIFE.ui.open && !LIFE.knack.on?.pick && e.pointerType == 'mouse' && e.button == 0) I.hold();
      });
      document.addEventListener('mousemove', (e) => {
        if (document.pointerLockElement === cv) I.look(e.movementX, e.movementY);
      });
      document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement === cv) I.held = 1;
        else if (I.held) {
          I.held = 0;
          // Esc was pressed: the browser keeps that key for itself, so pause here
          if (LIFE.mode == 'foot' && !LIFE.k.G.paused && !I.freed) {
            I.want = 1;
            LIFE.k.G.pause(true);
          }
          I.freed = 0;
        }
      });
      cv.addEventListener(
        'wheel',
        (e) => {
          if ((LIFE.out || LIFE.photos.on) && !LIFE.k.G.paused) LIFE.camera.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.003));
        },
        { passive: true },
      );
      addEventListener('blur', () => (I.keys = {}));
      // touch: a stick for walking, further out is running
      const s = $('stick'),
        knob = s.querySelector('b');
      let id = null;
      const put = (e) => {
          const r = s.getBoundingClientRect(),
            R = r.width / 2;
          let x = (e.clientX - r.left - R) / (R * 0.72),
            y = (e.clientY - r.top - R) / (R * 0.72);
          const l = Math.hypot(x, y);
          if (l > 1) {
            x /= l;
            y /= l;
          }
          I.stick = [x, -y];
          knob.style.transform = `translate(${x * R * 0.55}px,${y * R * 0.55}px)`;
        },
        end = (e) => {
          if (e.pointerId !== id) return;
          id = null;
          I.stick = [0, 0];
          knob.style.transform = '';
          s.classList.remove('on');
        };
      s.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        id = e.pointerId;
        try {
          s.setPointerCapture(id);
        } catch (_) {}
        s.classList.add('on');
        put(e);
      });
      s.addEventListener('pointermove', (e) => {
        if (e.pointerId === id) put(e);
      });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) s.addEventListener(n, end);
      const j = $('jump');
      j.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        LIFE.player.jump();
      });
      j.addEventListener('click', (e) => {
        if (!e.detail) LIFE.player.jump(); // pressed with a key
      });
      for (const b of [s, j]) b.oncontextmenu = (e) => e.preventDefault();
    },
    hold() {
      const { cv } = LIFE.k;
      if (document.pointerLockElement === cv || !cv.requestPointerLock || window.HOLD) return;
      try {
        cv.requestPointerLock()?.catch?.(() => {});
      } catch (_) {}
    },
    free() {
      if (document.pointerLockElement === LIFE.k.cv) {
        this.freed = 1;
        document.exitPointerLock();
      }
    },
    mode(m) {
      this.keys = {};
      if (m == 'boat') this.free();
    },
    reset() {
      this.keys = {};
      this.want = 0;
      this.free();
    },
    // app.js calls this when the pause menu opens or closes
    paused(v) {
      this.keys = {};
      if (v) {
        if (this.held) this.want = 1;
        this.free();
      } else if (this.want && LIFE.mode == 'foot') {
        this.want = 0;
        this.hold();
      }
    },
    look(dx, dy) {
      if ((!LIFE.out && !LIFE.photos.on) || LIFE.k.G.paused) return;
      // a jump in the numbers when the mouse is first held is not the player
      if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return;
      this.lx += dx;
      this.ly += dy;
      this.looked = 0;
    },
    // called first for every key while playing. True: dealt with
    key(e, down) {
      if (LIFE.k.G.paused) {
        if (!down) this.keys = {};
        return false;
      }
      const t = e.target;
      // while something is being written, the keys are letters: they neither walk nor steer, pause or mute
      if (t?.closest?.('input,textarea')) return LIFE.ui.key(e, down) || LIFE.ui.open != null;
      if (LIFE.ui.key(e, down)) return true;
      // with Ctrl, Alt or Cmd it is a shortcut of the browser, not a step to the side
      if (down && (e.ctrlKey || e.metaKey || e.altKey)) return LIFE.out;
      if (e.code == 'KeyE') {
        if (down && !e.repeat) LIFE.interact.use();
        return true;
      }
      if (!LIFE.out) return false;
      const m = MOVE[e.code] || (e.key == 'Shift' && 'run');
      if (m) {
        this.keys[m] = down;
        e.preventDefault();
        return true;
      }
      if (e.code == 'Space') {
        if (t?.closest?.('button') && t !== document.body) {
          if (LIFE.ui.open) return true;
          t.blur();
        }
        e.preventDefault();
        if (down && !e.repeat) LIFE.player.jump();
        return true;
      }
      // the way home, or no pin any more
      if (e.code == 'KeyH') {
        if (down && !e.repeat) {
          const H = LIFE.house.at(LIFE.house.CX, 22.3),
            R = LIFE.route;
          R.pin?.n == 'Home' ? R.clear() : R.set({ x: H[0], z: H[1], n: 'Home', foot: 1 });
          LIFE.k.G.say(R.pin ? 'The way home is on your small map' : 'Pin removed', 2);
        }
        return true;
      }
      // G: go to the pin by itself
      if (e.code == 'KeyG') {
        const R = LIFE.route;
        if (down && !e.repeat) {
          R.auto = R.pin && !R.auto ? 1 : 0;
          LIFE.k.G.say(R.auto ? 'Off you go. Move yourself to stop' : R.pin ? 'You walk on yourself' : 'Set a pin in Maps first', 2.5);
        }
        return true;
      }
      if (['Equal', 'NumpadAdd', 'Minus', 'NumpadSubtract'].includes(e.code)) {
        if (down) LIFE.camera.zoom(/Equal|Add/.test(e.code) ? 0.88 : 1.14);
        return true;
      }
      if (e.code == 'KeyC') {
        if (down && !e.repeat) LIFE.camera.next();
        return true;
      }
      // the horn and the life jackets stay with the boat
      return e.code == 'KeyJ';
    },
    // left stick: walk. Right stick: look. A: jump. X: use. Right trigger or left stick pressed: run. Start: pause
    pad() {
      if (this.noPad) return null;
      let p;
      try {
        p = [...navigator.getGamepads()].find((q) => q?.connected);
      } catch (_) {
        this.noPad = 1;
      }
      if (p && (p.buttons.some((q) => q.pressed) || p.axes.some((v) => Math.abs(v) > 0.4))) LIFE.k.G.padT = performance.now();
      if (!p || LIFE.knack.pad(p) || LIFE.ui.pad(p)) return null;
      const b = (i) => p.buttons[i]?.value > 0.3,
        was = (this.pb ??= {}),
        once = (i, f) => {
          const v = b(i);
          if (v && !was[i]) f();
          was[i] = v;
        },
        ax = (i) => (Math.abs(p.axes[i] || 0) > 0.14 ? p.axes[i] : 0);
      once(0, () => LIFE.player.jump());
      once(2, () => LIFE.interact.use());
      once(3, () => LIFE.camera.next());
      once(9, () => LIFE.k.G.pause(true));
      return { x: ax(0), y: -ax(1), lx: ax(2), ly: ax(3), run: b(7) || b(10) };
    },
    // what the player asks for now: right and forward from -1 to 1, and whether to run
    read(dt) {
      const p = this.pad();
      if (LIFE.ui.still) return { x: 0, y: 0, run: false };
      const K = this.keys;
      let x = (K.right ? 1 : 0) - (K.left ? 1 : 0),
        y = (K.up ? 1 : 0) - (K.down ? 1 : 0),
        run = !!K.run !== !!LIFE.save.s.set.jog; // “always run”: the key slows down instead
      const s = Math.hypot(...this.stick);
      if (s > 0.12) {
        [x, y] = this.stick;
        run = LIFE.save.s.set.jog ? s > 0.45 : run || s > 0.93;
      }
      if (p) {
        if (p.x || p.y) [x, y] = [p.x, p.y];
        run ||= p.run;
        if (p.lx || p.ly) this.look(p.lx * dt * 620, p.ly * dt * 420);
      }
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      this.looked += dt;
      return { x, y, run };
    },
  });
}
