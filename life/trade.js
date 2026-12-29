'use strict';
// Prices that move, a stall on the platform where boats stop to buy, and the bill at the end of the week.
{
  const WEEK = 7;
  LIFE.add('trade', {
    WEEK,
    // today's price against the usual one: every day is different, and selling a lot of the same makes it cheaper
    swing(id) {
      const s = LIFE.save.s,
        r = LIFE.clock.hash(s.day, id.charCodeAt(0) * 7 + id.charCodeAt(1) * 13 + id.length);
      return (0.82 + r * 0.42) / (1 + (s.sold[id] || 0) * 0.045);
    },
    sold(id, n = 1) {
      const s = LIFE.save.s;
      s.sold[id] = (s.sold[id] || 0) + n;
    },
    fits: (id) => !!LIFE.bag.ITEMS[id].v,
    // what a passing boat pays
    asks: (q) => (LIFE.trade.fits(q.id) ? Math.round((LIFE.market.worth(q.id, q.s) * 1.25) / 5) * 5 : 0),

    // ---- the stall
    plan() {
      const H = LIFE.house;
      H.f.wall(-4.9, 26.55, 0.8, 0.28, H.F - 0.1, H.F + 0.85, { thin: 1 });
    },
    build() {
      const { T, kit, cyl } = LIFE.k,
        H = LIFE.house,
        F = H.F,
        k = kit(H.g),
        bar = cyl(0.5, 0.5, 1, 8),
        x = -4.9,
        z = 26.5;
      k.b(H.wood, '#b88a55', x, F + 0.78, z, 1.6, 0.05, 0.56);
      k.b(H.paint, '#2f7f7a', x, F + 0.18, z + 0.24, 1.5, 0.56, 0.03);
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.a(H.wood, bar, '#5b3d27', x + a * 0.75, F + (b > 0 ? 1.02 : 1.1), z + b * 0.24, 0.05, b > 0 ? 2.04 : 2.2, 0.05);
      for (let i = 0; i < 8; i++) k.a(H.cloth, LIFE.k.box, i % 2 ? '#ffc72e' : '#f4f1ea', x - 0.77 + i * 0.22, F + 2.12, z + 0.05, 0.22, 0.025, 0.86, 0.19);
      for (let i = 0; i < 8; i++) k.b(H.cloth, i % 2 ? '#ffc72e' : '#f4f1ea', x - 0.77 + i * 0.22, F + 1.9, z + 0.47, 0.22, 0.14, 0.02);
      k.b(H.wood, '#8d6540', x + 0.62, F + 0.83, z - 0.1, 0.2, 0.12, 0.16);
      k.end();
      this.goods = [];
      for (let i = 0; i < 6; i++) {
        const g = new T.Group(),
          q = kit(g);
        q.a(H.shiny, cyl(0.1, 0.07, 0.025, 14), '#f4f1ea', 0, 0.012, 0);
        q.a(H.shiny, LIFE.k.ball, ['#c98a45', '#e9c46a', '#8a4f25', '#d2542a', '#4f8a3c', '#e6cfa0'][i], 0, 0.04, 0, 0.075, 0.035, 0.075);
        q.end();
        g.position.set(x - 0.6 + (i % 3) * 0.36, F + 0.83, z + (i > 2 ? 0.12 : -0.14));
        H.g.add(g);
        H.moving.push(g);
        this.goods.push(g);
      }
    },
    ready() {
      const H = LIFE.house,
        p = H.at(-4.9, 26.3),
        s = () => LIFE.save.s,
        { money } = LIFE.k;
      LIFE.interact.thing({
        x: p[0], y: H.F, z: p[1], r: 1.6, any: 1,
        label: () => (s().till ? `Take the money: ${money(s().till)}` : 'Your stall'),
        use: () => {
          if (!s().till) return LIFE.panel.show('stall');
          const c = s().till;
          s().till = 0;
          LIFE.bank.get(c, 'Your stall');
          LIFE.k.G.ding([784, 988, 1175], 0.06);
          LIFE.emit('till', c);
        },
      });
      LIFE.on('time', () => this.sell());
      LIFE.on('day', (d) => {
        for (const id in s().sold) if ((s().sold[id] = Math.floor(s().sold[id] * 0.45)) < 1) delete s().sold[id];
        if (d % WEEK == 0) this.bill();
      });
    },
    // boats that pass in the daytime. Good food goes first, and in the rain few people stop
    sell() {
      const s = LIFE.save.s,
        q = s.stall,
        h = s.h,
        now = LIFE.clock.now;
      if (now - (this.was ?? now) < 0.24) return void (this.was ??= now);
      this.was = now;
      if (!q.length || h < 7 || h > 20.5) return;
      const busy = (h > 7 && h < 9) || (h > 11.5 && h < 13.5) || (h > 17 && h < 19.5) ? 0.42 : 0.2;
      if (LIFE.rnd() > busy * (LIFE.clock.KIND[LIFE.clock.kind()].wet ? 0.35 : 1)) return;
      const e = q.filter((o) => this.fits(o.id)).sort((a, b) => (b.s || 0) - (a.s || 0) + LIFE.rnd() - 0.5)[0];
      if (!e) return;
      const c = this.asks(e),
        it = LIFE.bag.ITEMS[e.id];
      LIFE.bag.take('stall', e, 1);
      this.sold(e.id, 0.5);
      s.till += c;
      LIFE.emit(it.dish || it.hot ? 'soldfood' : 'soldfish', 1);
      LIFE.emit('stall', c);
      const P = LIFE.at;
      if (P && Math.hypot(P.x - LIFE.house.SITE.x, P.z - LIFE.house.SITE.z) < 60) {
        LIFE.k.G.ding([988, 1319], 0.04);
        LIFE.k.G.say(`A boat stopped: ${it.n.replace(/,.*/, '').toLowerCase()} sold, ${LIFE.k.money(c)}`, 2.5);
      } else if (!q.length) LIFE.phone.note(null, `Your stall is sold out. ${LIFE.k.money(s.till)} is in the box`);
    },
    // ---- electricity and water
    cost: () => 300 + LIFE.save.s.cats.length * 50,
    next: () => WEEK - (LIFE.save.s.day % WEEK),
    bill() {
      LIFE.save.s.due += this.cost();
      if (this.pay(1)) return;
      LIFE.people.later(5, () => LIFE.people.msg('bank', `Your bill for electricity and water is ${LIFE.k.money(LIFE.save.s.due)}, and there was not enough in your account. The lights stay off until it is paid. You can pay it here, in the Bank app.`));
    },
    pay(quiet) {
      const s = LIFE.save.s,
        { SV } = LIFE.k;
      if (!s.due || SV.cash + s.sav < s.due) return false;
      const w = Math.min(SV.cash, s.due),
        c = s.due;
      if (c > w) {
        s.sav -= c - w;
        s.log.push({ c: w - c, w: 'Electricity and water, from savings', d: s.day, h: s.h ?? 0, s: 1 });
        if (s.log.length > 40) s.log.shift();
      }
      s.due = 0;
      if (w) LIFE.bank.pay(w, 'Electricity and water');
      if (quiet) LIFE.people.later(4, () => LIFE.people.msg('bank', `Electricity and water for the week: ${LIFE.k.money(c)}, paid. Thank you.`));
      LIFE.save.soon();
      return true;
    },
    get dark() {
      return !!LIFE.save.s.due;
    },
    tick() {
      if (this.goods && LIFE.k.SV.life) this.goods.forEach((g, i) => (g.visible = i < LIFE.save.s.stall.length));
    },
    reset() {
      this.was = null;
    },
  });
}
