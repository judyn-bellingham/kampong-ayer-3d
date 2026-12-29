'use strict';
// The Marketplace: order on the phone, and the shop's boat leaves a parcel on the landing.
{
  const FEE = 50,
    FREE = 500, // no delivery fee from here
    TIME = 0.7, // hours
    OPEN = [7, 21];
  LIFE.add('market', {
    FEE,
    FREE,
    get goods() {
      return Object.values(LIFE.bag.ITEMS).filter((q) => q.c);
    },
    // things that one buys only once: in the house, in the bag, or on the way already?
    owned(id) {
      const s = LIFE.save.s,
        it = LIFE.bag.ITEMS[id],
        way = [s.parcel, ...s.orders.map((o) => o.l)].some((l) => l.some((q) => q.id == id));
      if (it.w) return !!s.own[it.w] || way || LIFE.bag.count('bag', id) > 0;
      if (it.set) return !!s.catset[id] || way || LIFE.bag.count('bag', id) > 0;
      return id == 'payung' && (way || LIFE.bag.have(id) > 0);
    },
    // one thing is cheaper each day
    deal(day = LIFE.save.s.day) {
      const l = this.goods.filter((q) => !['wear', 'furn'].includes(q.k) || day % 3 == 0);
      return l[Math.floor(LIFE.clock.hash(day, 31) * l.length)].id;
    },
    price(id) {
      const c = LIFE.bag.ITEMS[id].c * (LIFE.villagers.good('kedai') ? 0.9 : 1);
      return id == this.deal() ? Math.max(10, Math.round((c * 0.6) / 5) * 5) : Math.max(5, Math.round(c / 5) * 5);
    },
    sum(l) {
      return l.reduce((n, q) => n + this.price(q.id) * q.n, 0);
    },
    fee(l) {
      const s = this.sum(l);
      return !s || s >= FREE ? 0 : FEE;
    },
    total(l) {
      return this.sum(l) + this.fee(l);
    },
    words(l) {
      return l.map((q) => `${q.n > 1 ? q.n + ' × ' : ''}${LIFE.bag.ITEMS[q.id].n.toLowerCase()}`).join(', ');
    },
    // when an order placed now arrives, in hours since the first midnight
    due() {
      const n = LIFE.clock.now + TIME,
        h = n % 24;
      return h < OPEN[0] + 0.3 ? n - h + OPEN[0] + 0.3 : h > OPEN[1] ? n - h + 24 + OPEN[0] + 0.3 : n;
    },
    when(at) {
      return LIFE.clock.text(at % 24) + (Math.floor(at / 24) > LIFE.save.s.day ? ' tomorrow' : '');
    },
    // the last order comes back into the shop. The trip of the boat is not paid back. Returns the money, in cents
    cancel() {
      const s = LIFE.save.s,
        o = s.orders.pop();
      if (!o) return 0;
      const c = o.c || this.sum(o.l);
      LIFE.bank.get(c, 'Marketplace, order called off');
      LIFE.k.save();
      return c;
    },
    order(l) {
      const s = LIFE.save.s;
      if (!l.length || s.orders.length > 4 || !LIFE.bank.pay(this.total(l), 'Marketplace')) return false;
      s.orders.push({ at: this.due(), l, c: this.sum(l) });
      s.last = l.map((q) => ({ ...q }));
      LIFE.emit('ordered');
      LIFE.k.save();
      return true;
    },
    // fish and dishes have their own price: it moves from day to day, and stars and friends count.
    // For anything else it is half of what the shop asks
    worth(id, st = 0) {
      const it = LIFE.bag.ITEMS[id],
        V = LIFE.villagers;
      return it.v ? Math.max(5, Math.round((it.v * [1, 0.75, 1, 1.35][st] * LIFE.trade.swing(id) * ((it.dish ? V.good('limah') : V.good('daud')) ? 1.1 : 1)) / 5) * 5) : Math.floor((it.c || 0) / 10) * 5;
    },
    sell(q) {
      const c = this.worth(q.id, q.s),
        it = LIFE.bag.ITEMS[q.id];
      if (!c || !LIFE.bag.take('bag', q, 1)) return;
      LIFE.bank.get(c, `Sold: ${it.n.replace(/,.*/, '')}`);
      LIFE.trade.sold(q.id);
      LIFE.k.G.ding([660, 880], 0.05);
      if (it.hot || it.dish) LIFE.emit('soldfood', 1);
      if (it.fish || q.id == 'udang' || q.id == 'ketam' || q.id == 'masin') LIFE.emit('soldfish', 1);
    },

    sellAll(q) {
      // each one lowers the price a little, as if they were sold one after the other
      for (let i = q.n; i > 0; i--) this.sell(q);
    },

    build() {
      const { T, kit, box } = LIFE.k,
        H = LIFE.house,
        g = (this.g = new T.Group()),
        k = kit(g),
        p = H.at(H.CX - 1.95, 32.3);
      k.b(H.paint, '#c99a62', 0, 0, 0, 0.62, 0.42, 0.46);
      k.b(H.paint, '#a87a45', 0, 0.42, 0, 0.64, 0.02, 0.48);
      k.b(H.paint, '#ffc72e', 0, 0.2, 0, 0.635, 0.06, 0.475);
      k.a(H.paint, box, '#d2402a', 0, 0.445, 0, 0.09, 0.01, 0.49);
      k.b(H.paint, '#f4f1ea', 0.18, 0.44, 0.05, 0.18, 0.008, 0.24);
      k.end();
      g.position.set(p[0], H.LD.y, p[1]);
      g.rotation.y = H.a + 0.3;
      g.visible = false;
      this.p = p;
    },
    ready() {
      const H = LIFE.house;
      LIFE.group.add(this.g);
      LIFE.interact.thing({ x: this.p[0], y: H.LD.y, z: this.p[1], r: 1.7, any: 1, label: () => (LIFE.save.s.parcel.length ? 'Pick up your parcel' : null), use: () => LIFE.player.do('lift', 0.9, () => this.pick()) });
      LIFE.on('time', (now) => this.arrive(now));
    },
    // something is put into the box on the landing
    leave(id, n) {
      const l = LIFE.save.s.parcel,
        o = l.find((e) => e.id == id);
      o ? (o.n = Math.min(99, o.n + n)) : l.push({ id, n });
    },
    arrive(now) {
      const s = LIFE.save.s;
      while (s.orders.length && s.orders[0].at <= now) {
        for (const q of s.orders.shift().l) this.leave(q.id, q.n);
        LIFE.people.msg('kedai', 'Your order is on your landing. Terima kasih!');
        LIFE.save.soon();
      }
    },
    pick() {
      const s = LIFE.save.s,
        { G } = LIFE.k,
        left = [];
      let got = 0;
      for (const q of s.parcel) {
        const n = LIFE.bag.add('bag', q.id, q.n);
        got += q.n - n;
        if (n) left.push({ id: q.id, n });
      }
      s.parcel = left;
      if (got) {
        G.ding([440, 554, 659], 0.06);
        LIFE.emit('parcel');
      }
      G.say(left.length ? (got ? 'Your bag is full. The rest stays in the box' : 'Your bag is full. Put something away first') : 'In your bag. Put fresh food in the refrigerator', 4);
      LIFE.save.soon();
    },
    tick() {
      if (this.g) this.g.visible = !!LIFE.save.s.parcel.length && LIFE.k.G.on;
    },
  });
}
