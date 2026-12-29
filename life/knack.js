'use strict';
// Games of skill with one button: fishing and cooking. E, the space bar, the left mouse button, the big round button on a phone,
// or A on a game controller. This file is the button and the picture at the bottom of the screen; the rules are elsewhere.
{
  const h = (...a) => LIFE.ui.el(...a);
  LIFE.add('knack', {
    on: null, // who plays: { down(), up(), quit(), pick(i) }
    held: false,

    take(o) {
      this.on = o;
      this.held = false;
      this.cur = '';
      LIFE.input.keys = {};
      document.body.classList.add('playing');
      LIFE.k.$('knack').hidden = false;
      LIFE.k.$('knb').hidden = false;
    },
    leave() {
      if (!this.on) return;
      this.on = null;
      this.held = false;
      document.body.classList.remove('playing');
      for (const i of ['knack', 'knb', 'kncard']) LIFE.k.$(i).hidden = true;
    },
    down() {
      if (this.held || !this.on || LIFE.k.G.paused) return;
      this.held = true;
      this.on.down?.();
    },
    up() {
      if (!this.held) return;
      this.held = false;
      this.on?.up?.();
    },
    // keys while playing. True: dealt with
    key(e, down) {
      if (!this.on) return false;
      const c = e.code;
      if (c == 'KeyP' || c == 'KeyM') return false;
      if (['KeyE', 'Space', 'Enter', 'NumpadEnter'].includes(c)) {
        e.preventDefault();
        if (this.on.pick && document.activeElement?.closest?.('#knl') && c != 'KeyE') return true; // the chosen button is pressed by the browser
        if (!e.repeat) down ? this.down() : this.up();
        return true;
      }
      if (!down) return true;
      if (c == 'Escape' || c == 'KeyQ') {
        if (!e.repeat) this.on.quit?.();
        return true;
      }
      if (this.on.pick) {
        const n = /^(?:Digit|Numpad)([1-6])$/.exec(c);
        if (n) this.on.pick(n[1] - 1);
        const l = [...LIFE.k.$('knl').querySelectorAll('button')],
          i = l.indexOf(document.activeElement);
        if (c == 'ArrowRight' || c == 'KeyD') l[(i + 1) % l.length]?.focus();
        if (c == 'ArrowLeft' || c == 'KeyA') l[(i - 1 + l.length) % l.length]?.focus();
        e.preventDefault();
        return true;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c) && !e.repeat) this.on.move?.();
      return true;
    },
    // a game controller. True: dealt with
    pad(p) {
      if (!this.on) return false;
      const b = (i) => p.buttons[i]?.value > 0.3,
        was = (this.pb ??= {});
      if (b(0) != !!was[0]) b(0) ? (this.on.pick ? document.activeElement?.click?.() : this.down()) : this.up();
      if (b(1) && !was[1]) this.on.quit?.();
      for (const [i, d] of [
        [14, -1],
        [15, 1],
      ])
        if (b(i) && !was[i] && this.on.pick) {
          const l = [...LIFE.k.$('knl').querySelectorAll('button')];
          l[(l.indexOf(document.activeElement) + d + l.length) % l.length]?.focus();
        }
      for (const i of [0, 1, 14, 15]) was[i] = b(i);
      const ax = (i) => (Math.abs(p.axes[i] || 0) > 0.14 ? p.axes[i] : 0);
      if (ax(2) || ax(3)) LIFE.input.look(ax(2) * 10, ax(3) * 7);
      if (Math.hypot(ax(0), ax(1)) > 0.6) this.on.move?.();
      return true;
    },

    // ---- the picture. title and text; b: the word on the button; bar: { at, lo, hi, red } from 0 to 1; done: 0 to 1; hot: something is happening
    show({ title, text, b = 'Press', bar, done, hot, count }) {
      const { $, txt, cls } = LIFE.k;
      txt('knt', title);
      txt('knx', text);
      txt('knb', b);
      cls('knack', 'hot', !!hot);
      cls('knb', 'hot', !!hot);
      $('knbar').hidden = !bar;
      $('kndone').hidden = done == null;
      if (bar) {
        const s = $('knbar').style;
        s.setProperty('--at', bar.at.toFixed(3));
        s.setProperty('--lo', (bar.lo ?? 0).toFixed(3));
        s.setProperty('--hi', (bar.hi ?? 0).toFixed(3));
        s.setProperty('--rz', (bar.red ?? 1).toFixed(3));
      }
      if (done != null) $('kndone').style.setProperty('--p', Math.max(0, Math.min(1, done)).toFixed(3));
      txt('kncount', count || '');
    },
    // buttons to choose from: [{ html, n, off }]
    choose(l) {
      const e = LIFE.k.$('knl');
      e.replaceChildren(...(l || []).map((c, i) => h('button', { html: c.html + `<b>${i + 1}</b>`, 'aria-label': `${i + 1}, ${c.n}`, disabled: !!c.off, onclick: () => this.on?.pick?.(i) })));
      e.hidden = !l;
      cls0('knb', !!l);
      if (l) e.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
      else LIFE.k.cv.focus({ preventScroll: true });
    },
    // a card in the middle: what was caught, how the dish came out
    card(...kids) {
      const e = LIFE.k.$('kncard');
      e.replaceChildren(...kids);
      e.hidden = !kids.length;
    },
    stars: (n) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.500l2.600 5.700 6.200.700-4.600 4.200 1.300 6.100L10 15.100l-5.500 3.100 1.300-6.100L1.200 7.900l6.200-.700z" fill="${i <= n ? '#ffc72e' : '#0b305066'}"/></svg>`).join('')}</span>`,

    ready() {
      const { $, cv } = LIFE.k,
        b = $('knb');
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try {
          b.setPointerCapture(e.pointerId);
        } catch (_) {}
        this.down();
      });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => this.up());
      b.oncontextmenu = (e) => e.preventDefault();
      $('knq').onclick = () => this.on?.quit?.();
      // the left mouse button works too, held for looking or not
      document.addEventListener('mousedown', (e) => {
        if (e.button == 0 && this.on && !this.on.pick && (document.pointerLockElement === cv || e.target === cv) && !matchMedia('(pointer:coarse)').matches) this.down();
      });
      document.addEventListener('mouseup', (e) => {
        if (e.button == 0 && this.on && !matchMedia('(pointer:coarse)').matches) this.up();
      });
      addEventListener('blur', () => this.up());
    },
    reset() {
      if (LIFE.k?.$) this.leave();
    },
  });
  const cls0 = (i, v) => LIFE.k.$(i).classList.toggle('away', v);
}
