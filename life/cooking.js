'use strict';
// Cooking a real dish: a few steps, each a small game of timing, rhythm or memory. How well they go decides the stars,
// and the stars decide how much energy the dish gives and what people pay for it.
{
  const to1 = (v) => Math.max(0, Math.min(1, v)),
    wait = 0.75; // a breath between the steps

  LIFE.add('cooking', {
    on: null, // the id of the dish
    begin(id) {
      const D = LIFE.dishes.DISH[id],
        { G } = LIFE.k,
        H = LIFE.house,
        P = LIFE.player,
        n = D.makes || 1;
      if (this.on || P.job || !LIFE.dishes.knows(id) || !LIFE.dishes.can(D.use)) return;
      if (LIFE.bag.room('bag', id) < n) return G.say('Your bag is full. Put something away first', 3);
      const out = D.at == 'grill',
        p = out ? H.at(6.3, 24.5) : H.at(-0.75, 12.15);
      P.walkTo(p[0], p[1], () => {
        P.a = H.a + (out ? -Math.PI / 2 : Math.PI / 2);
        LIFE.camera.aim(P.a + (out ? 0.75 : 0.95), 0.3);
        this.on = id;
        this.i = -1;
        this.got = [];
        this.all = LIFE.dishes.DISH[id].steps;
        LIFE.home.fl = out ? 0 : 1;
        LIFE.home.coals = out ? 1 : 0;
        P.do('cook', 1e9);
        LIFE.knack.take({ down: () => this.press(), quit: () => this.stop() });
        this.go();
      });
    },
    // the next step, or the end
    go() {
      this.i++;
      this.t = 0;
      this.rest = wait;
      this.s = this.all[this.i];
      if (!this.s) return this.serve();
      Object.assign(this, { c: 0, sum: 0, good: 0, x: this.s.k == 'hold' ? 0.1 : 0, miss: 0, seen: 0, jit: LIFE.rnd() * 0.1 });
      LIFE.player.job.sub = this.s.k;
      LIFE.knack.on.pick = null;
      LIFE.knack.choose(null);
    },
    score(v) {
      this.got.push(to1(v));
      const { G } = LIFE.k;
      G.ding(v > 0.78 ? [784, 988, 1175] : v > 0.45 ? [660, 784] : [330, 262], 0.05);
      this.word = v > 0.78 ? 'Perfect!' : v > 0.45 ? 'Not bad' : 'Oh dear';
      this.after = 0.9;
    },
    press() {
      const s = this.s,
        { G } = LIFE.k;
      if (!s || this.rest > 0 || this.after > 0) return;
      if (s.k == 'tap') {
        this.c++;
        G.noise(0.07, 260 + LIFE.rnd() * 90, 0.14);
        if (this.c >= s.n) this.score(1 - Math.max(0, this.t - s.n * 0.19) / (s.n * 0.24));
      } else if (s.k == 'flip') {
        const lo = 0.64 + this.jit,
          hi = lo + 0.17,
          m = (lo + hi) / 2,
          d = Math.abs(this.x - m),
          v = d < 0.085 ? 1 - (d / 0.085) * 0.25 : d < 0.17 ? 0.45 : 0.1;
        this.turned(v);
      } else if (s.k == 'stir') {
        this.x = Math.min(1, this.x + 0.15);
        G.noise(0.09, 700, 0.04);
      }
    },
    // one side is done
    turned(v) {
      const { G } = LIFE.k;
      this.sum += v;
      this.c++;
      this.say = v > 0.7 ? 'Golden!' : v > 0.3 ? 'Nearly' : this.x > 0.9 ? 'Burnt' : 'Still raw';
      this.sayT = 0.6;
      G.noise(0.25, v > 0.3 ? 2800 : 1200, 0.07);
      this.x = 0;
      this.jit = LIFE.rnd() * 0.12 - 0.04;
      if (this.c >= this.s.n) this.score(this.sum / this.s.n);
    },
    // things to put in, in the right order
    order() {
      const s = this.s,
        l = [...s.l, ...(s.more || [])];
      for (let i = l.length - 1; i > 0; i--) {
        const j = (LIFE.rnd() * (i + 1)) | 0;
        [l[i], l[j]] = [l[j], l[i]];
      }
      this.pile = l;
      this.used = [];
      const draw = () => LIFE.knack.choose(l.map((id, i) => ({ html: LIFE.bag.pic(id), n: LIFE.dishes.name(id), off: this.used.includes(i) })));
      LIFE.knack.on.pick = (i) => {
        const { G } = LIFE.k;
        if (this.after > 0 || !l[i] || this.used.includes(i)) return;
        if (l[i] == s.l[this.c]) {
          this.used.push(i);
          this.c++;
          G.noise(0.1, 900, 0.07);
          if (this.c >= s.l.length) this.score(1 - this.miss * 0.36);
          draw();
        } else {
          this.miss++;
          this.say = 'Not that one yet';
          this.sayT = 0.9;
          G.noise(0.12, 220, 0.09);
        }
      };
      draw();
    },
    step(dt) {
      if (!this.on) return;
      const s = this.s,
        K = LIFE.knack,
        { G, touchy } = LIFE.k,
        key = touchy() ? 'the button' : 'E',
        head = `${LIFE.bag.ITEMS[this.on].m}, ${this.i + 1} of ${this.all.length}`;
      if (LIFE.mode != 'foot') return this.stop();
      if (this.done) return;
      this.sayT = Math.max(0, (this.sayT || 0) - dt);
      if (this.after > 0) {
        K.show({ title: this.word, text: s.t, b: '…', done: 1 });
        if ((this.after -= dt) <= 0) this.go();
        return;
      }
      if (this.rest > 0) {
        this.rest -= dt;
        return K.show({ title: head, text: s.t, b: 'Ready', done: 0 });
      }
      this.t += dt;
      const say = this.sayT > 0 ? this.say : null;
      if (s.k == 'tap') {
        K.show({ title: head, text: `${s.t}: press ${key} quickly`, b: 'Pound', done: this.c / s.n });
        if (this.t > s.n * 0.6) this.score((this.c / s.n) * 0.4);
      } else if (s.k == 'flip') {
        this.x += dt * (s.v + this.c * 0.05);
        const lo = 0.64 + this.jit;
        K.show({ title: say || head, text: `${s.t}: press ${key} in the green`, b: 'Turn', bar: { at: to1(this.x), lo, hi: lo + 0.17, red: lo + 0.27 }, count: `${this.c + 1} of ${s.n}` });
        if (this.x > 1.04) this.turned(0);
      } else if (s.k == 'hold' || s.k == 'stir') {
        const lo = 0.5,
          hi = 0.77;
        if (s.k == 'hold') this.x = to1(this.x + dt * (K.held ? 0.5 : -0.42));
        else this.x = to1(this.x - dt * (0.18 + this.x * 0.55));
        const ok = this.x > lo && this.x < hi;
        // the first moments, while it warms up, do not count
        if (ok) this.warm = 1;
        if (this.warm || this.t > 2.2) {
          this.c += dt;
          if (ok) this.good += dt;
        }
        if (s.k == 'hold' && K.held && (this.puff = (this.puff || 0) - dt) < 0) {
          this.puff = 0.3;
          G.noise(0.25, 500, 0.03);
        }
        K.show({ title: this.x >= hi ? (s.k == 'hold' ? 'Too hot' : 'Too fast') : this.x <= lo && this.warm ? (s.k == 'hold' ? 'Too cool' : 'Too slow') : head, text: s.k == 'hold' ? `${s.t}: hold ${key}, and let go in time` : `${s.t}: press ${key} again and again`, b: s.k == 'hold' ? 'Heat' : 'Stir', bar: { at: this.x, lo, hi, red: 0.93 }, done: this.c / s.s });
        if (this.c >= s.s) {
          this.warm = 0;
          this.score((this.good / s.s) * 1.12);
        }
      } else if (s.k == 'order') {
        // first show it, then ask for it
        const show = 1.4 + s.l.length * 0.75;
        if (this.t < show) {
          const i = Math.min(s.l.length - 1, Math.floor((this.t / show) * s.l.length));
          if (this.seen !== i + 1) {
            this.seen = i + 1;
            G.ding([520 + i * 90], 0.04);
          }
          K.show({ title: `${i + 1}. ${LIFE.dishes.name(s.l[i])}`, text: 'Remember the order', b: '…', done: this.t / show });
          LIFE.knack.card(LIFE.ui.el('span.pic', { html: LIFE.bag.pic(s.l[i]) }));
        } else {
          if (this.seen != -1) {
            this.seen = -1;
            LIFE.knack.card();
            this.order();
          }
          K.show({ title: say || head, text: `${s.t}: what goes in ${['first', 'second', 'third', 'fourth', 'fifth'][this.c] || 'next'}?`, b: '', done: this.c / s.l.length });
        }
      }
    },
    serve() {
      const id = this.on,
        D = LIFE.dishes.DISH[id],
        I = LIFE.bag.ITEMS[id],
        { G } = LIFE.k,
        K = LIFE.knack,
        h = LIFE.ui.el,
        v = this.got.reduce((a, b) => a + b, 0) / this.got.length,
        st = v > 0.78 ? 3 : v > 0.48 ? 2 : 1,
        n = D.makes || 1;
      this.done = 1;
      LIFE.dishes.spend(D.use);
      LIFE.bag.add('bag', id, n, LIFE.save.s.day, st);
      G.ding(st == 3 ? [523, 659, 784, 1046, 1318] : [523, 659, 784], 0.07);
      K.show({ title: ['', 'It is food', 'Well done', 'Sedap!'][st], text: st == 3 ? 'As good as Nini’s. Energy lasts longer after eating this' : 'In your bag', b: 'Go on' });
      K.card(h('span.pic', { html: LIFE.bag.pic(id) }), h('b', null, I.n.replace(/,.*/, ''), n > 1 ? ` × ${n}` : null), h('span', { html: K.stars(st) }), h('small', null, `+${LIFE.bag.gives({ id, s: st })} energy each, sells for ${LIFE.k.money(LIFE.market.worth(id, st))}`));
      const end = () => this.stop(1);
      K.on.down = end;
      K.on.quit = end;
      K.on.move = end;
      LIFE.home.fl = LIFE.home.coals = 0;
      LIFE.emit('cooked', id);
      LIFE.emit('dish', id);
      if (st == 3) LIFE.emit('stars');
      LIFE.save.soon();
      this.fin = 6;
    },
    stop(ok) {
      if (!this.on) return;
      const id = this.on;
      this.on = this.done = this.after = null;
      LIFE.home.fl = LIFE.home.coals = 0;
      LIFE.player.job = null;
      LIFE.knack.choose(null);
      LIFE.knack.leave();
      if (ok) {
        if (!LIFE.bag.ITEMS[id].kuih) LIFE.home.fresh = { id, t: 8 };
      } else LIFE.k.G.say('You left it. Nothing was used up', 2.5);
    },
    tick(dt) {
      if (this.done && !LIFE.k.G.paused && (this.fin -= dt) < 0) this.stop(1);
    },
    reset() {
      this.on = this.done = this.after = null;
    },
  });
}
