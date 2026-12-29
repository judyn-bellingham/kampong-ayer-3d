'use strict';
// What the phone, the bag and the other panels share: opening one at a time, keys, arrows between buttons, game controllers.
// The game goes on behind them. With the phone open you can keep walking; the other panels hold you still.
{
  LIFE.add('ui', {
    open: null, // 'phone', 'finder', 'panel'
    // el('button.row', { onclick }, child, 'text', ...)
    el(tag, o, ...kids) {
      const [t, ...c] = tag.split('.'),
        e = document.createElement(t);
      if (c.length) e.className = c.join(' ');
      if (t == 'button') e.type = 'button';
      for (const k in o || {}) {
        const v = o[k];
        if (v == null) continue;
        if (k == 'html') e.innerHTML = v;
        else if (k in e && k != 'style' && k != 'list') e[k] = v;
        else e.setAttribute(k, v);
      }
      for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k);
      return e;
    },
    get root() {
      return this.open ? LIFE.k.$(this.open == 'panel' ? 'pan' : this.open) : null;
    },
    // walking stops while a panel is open or the camera is up at the helm
    get still() {
      return this.open == 'panel' || (this.open == 'finder' && LIFE.mode == 'boat');
    },
    // open one of them, closing what was there
    swap(name) {
      const { $ } = LIFE.k,
        I = LIFE.input;
      if (this.open == name) return;
      if (name && !this.open) {
        this.held = !!document.pointerLockElement;
        I.free();
      }
      const was = this.open;
      this.open = name;
      for (const [n, id] of [
        ['phone', 'phone'],
        ['finder', 'finder'],
        ['panel', 'pan'],
      ])
        $(id).hidden = n != name;
      document.body.classList.toggle('phoning', name == 'phone');
      document.body.classList.toggle('finding', name == 'finder');
      document.body.classList.toggle('panel', name == 'panel');
      $('side').inert = name == 'phone'; // the buttons under the phone cannot be reached with Tab either
      if (this.still) I.keys = {};
      if (was == 'finder' && name != 'finder') LIFE.photos.stop();
      if (was == 'panel') LIFE.panel.closed();
      if (was == 'phone' && !name) LIFE.phone.closed();
      if (!name) {
        LIFE.k.cv.focus({ preventScroll: true });
        // hold the mouse again if it was held before
        if (this.held && LIFE.mode == 'foot' && !LIFE.k.G.paused) I.hold();
        this.held = 0;
      }
    },
    close() {
      this.swap(null);
    },
    // one step back: out of an app, then out of the phone
    back() {
      if (this.open == 'finder') LIFE.photos.stop(1);
      else if (this.open == 'phone') LIFE.phone.back();
      else this.close();
    },

    // every key while playing comes here first. True: dealt with
    key(e, down) {
      const { G } = LIFE.k;
      if (G.cine || e.ctrlKey || e.metaKey || e.altKey) return false;
      if (LIFE.knack.key(e, down)) return true;
      // writing a name: the keys are letters, not controls
      if (this.open && document.activeElement?.tagName == 'INPUT' && this.root.contains(document.activeElement)) {
        if (e.code == 'Escape' && down && !e.repeat) this.back();
        else if (down && (e.code == 'ArrowUp' || e.code == 'ArrowDown')) this.nav(0, e.code == 'ArrowUp' ? -1 : 1);
        return true;
      }
      const once = down && !e.repeat;
      // answers have numbers
      if (this.open == 'phone' && once && /^(Digit|Numpad)\d$/.test(e.code) && LIFE.phone.digit((+e.code.slice(-1) + 9) % 10)) return true;
      if (this.open == 'panel' && /^(Digit|Numpad)[1-9]$/.test(e.code)) {
        if (down && !e.repeat) this.root.querySelectorAll('.rows > button.row')[e.code.slice(-1) - 1]?.click();
        return true;
      }
      if (e.code == 'KeyT') {
        if (once) LIFE.phone.toggle();
        return true;
      }
      if (e.code == 'KeyB') {
        if (once) LIFE.panel.show('bag');
        return true;
      }
      if (!this.open) return false;
      if (e.code == 'Escape') {
        if (once) this.back();
        return true;
      }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
      if (d) {
        e.preventDefault();
        if (this.open == 'finder') {
          if (down) LIFE.input.look(d[0] * 26, d[1] * 22);
        } else if (down) this.nav(...d);
        return true;
      }
      if (e.code == 'Enter' || e.code == 'NumpadEnter' || e.code == 'Space') {
        if (this.open == 'finder') {
          e.preventDefault();
          if (once) LIFE.photos.snap();
          return true;
        }
        // the button that is chosen
        return e.code != 'Space' || !!this.root.contains(document.activeElement) || this.still;
      }
      if (e.code == 'KeyE' && this.open == 'panel') {
        if (once) this.close();
        return true;
      }
      return this.still && !['KeyP', 'KeyM'].includes(e.code);
    },
    // to the closest button that way
    nav(dx, dy) {
      const l = [...this.root.querySelectorAll('button:not(:disabled),a[href],input')].filter((b) => b.offsetParent),
        a = document.activeElement,
        at = (b) => {
          const r = b.getBoundingClientRect();
          return [r.left, r.right, r.top, r.bottom];
        };
      if (!l.includes(a)) return (l.find((b) => b.classList.contains('sel')) || l[0])?.focus();
      const p = at(a);
      let best = null,
        m = 1e9;
      for (const b of l) {
        if (b === a) continue;
        const q = at(b),
          go = dx ? (dx > 0 ? q[0] - p[1] : p[0] - q[1]) : dy > 0 ? q[2] - p[3] : p[2] - q[3];
        if (go < -6) continue;
        const side = dx ? Math.max(0, q[2] - p[3], p[2] - q[3]) + Math.abs(q[2] + q[3] - p[2] - p[3]) * 0.2 : Math.max(0, q[0] - p[1], p[0] - q[1]) + Math.abs(q[0] + q[1] - p[0] - p[1]) * 0.2,
          w = Math.max(0, go) + side * (dx ? 5 : 2);
        if (w < m) {
          m = w;
          best = b;
        }
      }
      if (!best) return;
      best.focus({ preventScroll: true });
      best.scrollIntoView({ block: 'nearest' });
    },
    // a game controller: up on the cross opens the phone, down opens the bag; then the cross moves, A chooses, B goes back
    pad(p) {
      const b = (i) => p.buttons[i]?.value > 0.3,
        was = (this.pb ??= {}),
        once = (i, f) => {
          const v = b(i);
          if (v && !was[i]) f();
          was[i] = v;
        };
      if (!this.open) {
        once(12, () => LIFE.phone.toggle());
        once(13, () => LIFE.panel.show('bag'));
        for (const i of [0, 1, 14, 15]) was[i] = b(i);
        return false;
      }
      if (this.open == 'finder') {
        const ax = (i) => (Math.abs(p.axes[i] || 0) > 0.14 ? p.axes[i] : 0);
        LIFE.input.look(ax(2) * 9 || ax(0) * 9, ax(3) * 7 || ax(1) * 7);
        once(0, () => LIFE.photos.snap());
        once(3, () => LIFE.photos.turn());
      } else {
        once(0, () => this.root.contains(document.activeElement) && document.activeElement.click());
        // the cross, or the left stick
        const X = p.axes[0] || 0,
          Y = p.axes[1] || 0,
          go = [b(12) || Y < -0.6, b(13) || Y > 0.6, b(14) || X < -0.6, b(15) || X > 0.6],
          old = (this.dir ??= []);
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach((d, i) => go[i] && !old[i] && this.nav(...d));
        this.dir = go;
        for (const i of [12, 13, 14, 15]) was[i] = b(i);
      }
      once(1, () => this.back());
      return true;
    },

    ready() {
      const { $, cv } = LIFE.k;
      $('phb').onclick = () => LIFE.phone.toggle();
      $('bagb').onclick = () => LIFE.panel.show('bag');
      $('panx').onclick = () => this.close();
      // the camera
      $('fsnap').onclick = () => LIFE.photos.snap();
      $('fturn').onclick = () => LIFE.photos.turn();
      $('fback').onclick = () => LIFE.photos.stop(1);
      $('fin').onclick = () => LIFE.photos.zoom(0.75);
      $('fout').onclick = () => LIFE.photos.zoom(1.33);
      $('flast').onclick = () => LIFE.photos.stop(1);
      cv.addEventListener('pointerdown', (e) => {
        // a tap beside a panel puts it away
        if (this.open == 'panel') {
          e.stopPropagation();
          this.close();
        }
      });
    },
    // leaving the boat, a chase, a tour: nothing stays open
    mode(m) {
      if (this.open && m != 'foot' && m != 'deck') this.close();
    },
    reset() {
      if (LIFE.k.$ && this.open) this.close();
    },
    step() {
      const { G } = LIFE.k;
      if (this.open && (G.wk || G.race || G.tour || G.cop.k == 'stop')) this.close();
    },
  });

  // ---------- weather signs, for the phone and for the television
  const cloud = (g, x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    for (const [a, b, q] of [
      [-0.7, 0.15, 0.5],
      [0, -0.2, 0.7],
      [0.7, 0.1, 0.55],
    ])
      g.moveTo(x + (a + q) * r, y + b * r), g.arc(x + a * r, y + b * r, q * r, 0, 7);
    g.rect(x - 0.95 * r, y + 0.1 * r, 1.95 * r, 0.52 * r);
    g.fill();
  };
  LIFE.weather = {
    svg(k, dark) {
      const c = (f, y = 0) => `<path d="M9 ${27 + y}a7 7 0 0 1 1-14 10 10 0 0 1 19-1 8 8 0 0 1 2 15z" fill="${f}"/>`,
        sun = dark
          ? '<path d="M25 7a13 13 0 1 0 9 19A11 11 0 0 1 25 7z" fill="#dfe8ff"/>'
          : '<circle cx="20" cy="20" r="8" fill="#ffc72e"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M9 9l3 3M28 28l3 3M31 9l-3 3M12 28l-3 3" stroke="#ffc72e" stroke-width="3" stroke-linecap="round"/>';
      return `<svg viewBox="0 0 40 40" aria-hidden="true">${
        k == 'sun'
          ? sun
          : k == 'cloud'
            ? (dark ? '<path d="M28 4a9 9 0 1 0 7 13A8 8 0 0 1 28 4z" fill="#dfe8ff"/>' : '<circle cx="28" cy="13" r="8" fill="#ffc72e"/>') + c('#e9f0f4', 4)
            : c(k == 'storm' ? '#8fa0ad' : '#cfdbe2', -3) + (k == 'storm' ? '<path d="M21 22l-6 9h5l-2 7 8-10h-5l3-6z" fill="#ffc72e"/>' : '<path d="M12 28l-2 6M20 28l-2 6M28 28l-2 6" stroke="#7fc4f0" stroke-width="3" stroke-linecap="round"/>')
      }</svg>`;
    },
    paint(g, k, x, y, r, dark) {
      if (k == 'sun' || k == 'cloud') {
        const o = k == 'cloud' ? r * 0.45 : 0;
        g.fillStyle = dark ? '#dfe8ff' : '#ffc72e';
        g.beginPath();
        g.arc(x + o, y - o, r * (o ? 0.6 : 0.8), 0, 7);
        g.fill();
        if (dark) {
          g.fillStyle = '#2f5f94';
          g.beginPath();
          g.arc(x + o + r * 0.3, y - o - r * 0.18, r * (o ? 0.5 : 0.66), 0, 7);
          g.fill();
        }
      }
      if (k == 'sun') return;
      cloud(g, x, y, r, k == 'storm' ? '#8fa0ad' : '#e9f0f4');
      g.strokeStyle = k == 'storm' ? '#ffc72e' : '#7fc4f0';
      g.lineWidth = r * 0.16;
      g.lineCap = 'round';
      g.beginPath();
      if (k != 'cloud')
        for (const i of [-0.6, 0, 0.6]) {
          g.moveTo(x + i * r, y + r * 0.85);
          g.lineTo(x + (i - 0.15) * r, y + r * 1.25);
        }
      g.stroke();
    },
  };
}
