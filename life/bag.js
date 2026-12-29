'use strict';
// What the player owns: the bag they carry, the refrigerator and the shelf in the store room.
// Things lie in small stacks of the same kind and the same day, because fresh food goes off.
{
  // pictures, drawn on a 40 by 40 grid
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`,
    L = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    O = (x, y, r, f, q = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${q}" fill="${f}"/>`,
    bowl = (c) => P('M5 20h30c0 8-6 14-15 14S5 28 5 20z', '#f4f1ea') + P('M5 20h30l-.5 3h-29z', '#d9d3c4') + O(20, 20, 14, c, 4.5),
    rice = O(20, 17, 11, '#fbfaf4', 6) + O(13, 19, 5, '#fbfaf4', 3) + O(27, 19, 5, '#fbfaf4', 3);
  // en: energy when eaten. keep: days before it goes off outside the refrigerator. c: price in cents. m: its Malay name
  const ITEMS = {
    air: { n: 'Bottled water', m: 'Air botol', k: 'food', c: 40, en: 6, i: P('M16 5h8v4c0 2 3 3 3 7v17a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V16c0-4 3-5 3-7z', '#9fd4ee') + P('M13 19h14v8H13z', '#2a78b8') + P('M15.500 3h9v4h-9z', '#d2402a') },
    pisang: { n: 'Banana', m: 'Pisang', k: 'food', c: 30, en: 10, keep: 3, i: P('M9 7c1 14 9 22 24 22 2 3 0 5-3 6C15 36 4 24 6 8z', '#f4c22b') + P('M6 5l4 1-1 5-3-2z', '#7a5a22') + L('M9 10c2 11 9 18 21 20', '#c99512', 1.6) },
    roti: { n: 'Bread', m: 'Roti', k: 'food', c: 90, en: 14, keep: 3, i: P('M5 16c0-6 5-8 15-8s15 2 15 8c0 2-1 3-2 4v12H7V20c-1-1-2-2-2-4z', '#c98a45') + P('M9 17c0-4 4-5 11-5s11 1 11 5c0 2-2 2-2 3v9H11v-9c0-1-2-1-2-3z', '#f3dcae') },
    biskut: { n: 'Biscuits', m: 'Biskut', k: 'food', c: 110, en: 12, i: O(14, 24, 10, '#d9a35a') + O(25, 17, 11, '#e6b66c') + [[21, 13], [28, 14], [25, 19], [20, 20], [30, 20]].map((q) => O(q[0], q[1], 1.3, '#a8713a')).join('') },
    kelapa: { n: 'Young coconut', m: 'Kelapa muda', k: 'food', c: 150, en: 18, keep: 2, i: P('M8 17c0-4 5-7 12-7s12 3 12 7c0 10-5 18-12 18S8 27 8 17z', '#6aa544') + O(20, 15, 9, '#f7f3e4', 3.6) + L('M23 15l5-11 5 1', '#d2402a', 2.4) },
    telur: { n: 'Egg', m: 'Telur', k: 'cook', c: 30, keep: 4, i: P('M20 6c6 0 11 10 11 17a11 11 0 0 1-22 0C9 16 14 6 20 6z', '#f1d9bb') + P('M15 14c2-3 4-4 6-4', '#fff', ' opacity=".7"') },
    beras: { n: 'Rice', m: 'Beras', k: 'cook', c: 35, i: P('M9 11c4 3 18 3 22 0 4 8 4 18 0 24H9c-4-6-4-16 0-24z', '#e9dcc0') + P('M11 6h18l2 5c-5 3-17 3-22 0z', '#d2402a') + P('M14 19h12v9H14z', '#1f7a4d') },
    mi: { n: 'Instant noodles', m: 'Mi segera', k: 'cook', c: 45, i: P('M6 9l28-3v26L6 35z', '#e8532f') + P('M10 19c4-4 6 4 10 0s6 4 10 0v5c-4 4-6-4-10 0s-6-4-10 0z', '#ffd34d') + P('M6 9l28-3v4L6 13z', '#fff3d0') },
    teh: { n: 'Tea bag', m: 'Teh', k: 'cook', c: 20, i: L('M20 5c0 6 9 4 8 9', '#c9bfa8', 1.6) + P('M11 16l9-6 9 6v18H11z', '#f4f1ea') + P('M14 20h12v11H14z', '#8a4f25') + P('M24 3h9v7h-9z', '#1f7a4d') },
    susu: { n: 'Condensed milk', m: 'Susu pekat', k: 'cook', c: 40, i: P('M10 9h20v24a10 3 0 0 1-20 0z', '#2a78b8') + O(20, 9, 10, '#dfe6e8', 3) + P('M10 15h20v11H10z', '#f7f3e4') + O(20, 20.5, 4, '#d2402a') },
    sayur: { n: 'Kangkong', m: 'Kangkung', k: 'cook', c: 50, keep: 2, i: L('M20 36V18M16 36l2-14M24 36l-2-14', '#8fbf5a', 2.4) + P('M20 3c5 6 4 11 0 16-4-5-5-10 0-16z', '#3f8f3c') + P('M7 10c7 1 9 5 9 12-6-1-9-5-9-12z', '#57a548') + P('M33 10c-7 1-9 5-9 12 6-1 9-5 9-12z', '#57a548') + P('M13 26h14v3H13z', '#d2402a') },
    sardin: { n: 'Tin of sardines', m: 'Sardin', k: 'cook', c: 120, i: P('M4 17h32v11c0 3-7 5-16 5S4 31 4 28z', '#c0392b') + O(20, 17, 16, '#dfe6e8', 5) + O(20, 17, 12, '#b9c2c6', 3.4) + P('M9 24h22v5H9z', '#ffd34d') },
    cili: { n: 'Chillies', m: 'Cili', k: 'cook', c: 25, keep: 3, i: P('M12 9c10 3 17 12 20 25C19 32 10 22 9 11z', '#d2402a') + P('M23 7c6 5 8 12 6 20-6-5-9-12-9-19z', '#e4633a') + L('M10 10L7 5M22 8l1-4', '#3f8f3c', 2.6) },
    tehsusu: { n: 'Milk tea', m: 'Teh susu', k: 'food', c: 0, en: 18, keep: 1, hot: 1, i: P('M9 13h20l-2 21H11z', '#dfeef2') + P('M10 17h18l-1.600 15H11.600z', '#c98a55') + L('M28 18c6-1 6 9-1 9', '#dfeef2', 2.6) + L('M15 9c0-3 3-3 3-6M22 9c0-3 3-3 3-6', '#ffffff99', 1.8) },
    nasitelur: { n: 'Rice with fried egg', m: 'Nasi telur', k: 'food', c: 0, en: 38, keep: 1, hot: 1, i: bowl('#e9dfc8') + rice + O(20, 14, 8, '#fff', 4) + O(20.5, 13, 3.4, '#f7a823', 2.6) },
    migoreng: { n: 'Noodles with egg', m: 'Mi telur', k: 'food', c: 0, en: 34, keep: 1, hot: 1, i: bowl('#e3b04a') + L('M9 19c3-7 6 2 9-3s6 3 9-2 4 2 5 4M11 16c3-5 6 1 9-2s6 1 8 1', '#f2cd6a', 2.2) + O(25, 14, 5, '#fff', 2.8) + O(25, 13.4, 2.3, '#f7a823', 1.7) },
    nasisardin: { n: 'Sardine sambal and rice', m: 'Nasi sardin', k: 'food', c: 0, en: 54, keep: 1, hot: 1, i: bowl('#c0492b') + rice + P('M16 18c4-5 12-5 17-1-4 5-12 6-17 1z', '#9c3a22') + O(29, 16.4, 0.9, '#fff') + L('M19 20l3 2M24 21l3 1', '#e4633a', 1.8) },
    kangkung: { n: 'Fried kangkong and rice', m: 'Nasi kangkung', k: 'food', c: 0, en: 46, keep: 1, hot: 1, i: bowl('#5c8f3c') + rice + P('M19 20c1-5 7-7 14-4-2 5-8 7-14 4z', '#3f8f3c') + L('M22 19c3-1 6-2 9-2', '#8fbf5a', 1.6) + O(24, 20.500, 1.2, '#d2402a') },
    payung: { n: 'Umbrella', m: 'Payung', k: 'home', c: 450, one: 1, i: P('M4 20C5 10 12 5 20 5s15 5 16 15c-3-2-5-2-8 0-3-2-5-2-8 0-3-2-5-2-8 0-3-2-5-2-8 0z', '#ffc72e') + P('M20 5c5 4 8 9 8 15-3-2-5-2-8 0z', '#d2402a') + L('M20 19v13c0 4 6 4 6 0', '#5b3d27', 2.4) },
    batik: { n: 'Batik shirt', m: 'Baju batik', k: 'wear', c: 1200, w: 'batik', one: 1 },
    nelayan: { n: 'Fishing clothes and straw hat', m: 'Baju nelayan', k: 'wear', c: 900, w: 'nelayan', one: 1 },
    hujan: { n: 'Yellow raincoat', m: 'Baju hujan', k: 'wear', c: 800, w: 'hujan', one: 1 },
    melayu: { n: 'Baju Melayu, sampin and songkok', m: 'Baju Melayu', k: 'wear', c: 1800, w: 'melayu', one: 1 },
    kurung: { n: 'Baju kurung and tudung', m: 'Baju kurung', k: 'wear', c: 1800, w: 'kurung', one: 1 },
    basi: { n: 'Spoiled food', m: 'Sudah basi', k: 'bin', c: 0, i: O(20, 27, 14, '#7d7a5c', 7) + O(16, 23, 6, '#8f9a62', 4) + O(25, 24, 5, '#6d6748', 3.4) + L('M12 14c0-3 3-3 3-7M20 13c0-3 3-3 3-7M28 14c0-3 3-3 3-7', '#a9b27a', 2) },
  };
  const shirt = (c, x) => P('M13 7l7 3 7-3 9 6-4 7-4-2v16H12V18l-4 2-4-7z', c) + x;
  Object.assign(ITEMS.batik, { i: shirt('#b4532a', O(17, 17, 2.4, '#f3d9a4') + O(24, 21, 2.8, '#2f6f7a') + O(17, 26, 2.6, '#f3d9a4') + O(24, 30, 1.8, '#f3d9a4')) });
  Object.assign(ITEMS.nelayan, { i: shirt('#5b7f8f', P('M6 9l14-7 14 7z', '#d8c48c')) });
  Object.assign(ITEMS.hujan, { i: shirt('#f5c21b', L('M20 11v23', '#b98a10', 1.8) + O(22.500, 17, 1.1, '#fff') + O(22.500, 23, 1.1, '#fff') + O(22.500, 29, 1.1, '#fff')) });
  Object.assign(ITEMS.melayu, { i: shirt('#1f7a5a', P('M12 25h16v6H12z', '#7a2230') + L('M13 28l3-2 3 2 3-2 3 2 2-1', '#e0a92e', 1.6) + P('M14 2h12v5H14z', '#17151a')) });
  Object.assign(ITEMS.kurung, { i: shirt('#a63d6a', P('M12 30h16l3 7H9z', '#8c2f58') + O(17, 19, 1.6, '#f3d9a4') + O(24, 24, 1.6, '#f3d9a4') + O(17, 28, 1.6, '#f3d9a4')) });
  for (const id in ITEMS) ITEMS[id].id = id;

  LIFE.add('bag', {
    draw: { P, L, O, bowl, rice }, // for the pictures of things that other files add
    ITEMS,
    MAX: 9, // most in one stack
    CAP: { bag: 18, fridge: 18, shelf: 24, stall: 6 },
    NAME: { bag: 'Your bag', fridge: 'Refrigerator', shelf: 'Store room shelf', stall: 'Your stall' },

    pic: (id) => `<svg viewBox="0 0 40 40" aria-hidden="true">${ITEMS[id].i}</svg>`,
    list: (where) => LIFE.save.s[where],
    count(where, id) {
      let n = 0;
      for (const q of this.list(where)) if (q.id == id) n += q.n;
      return n;
    },
    // is the player at home, where the refrigerator and the shelf are?
    get home() {
      const p = LIFE.at,
        H = LIFE.house.SITE;
      return !!p && !LIFE.places.now && Math.hypot(p.x - H.x, p.z - H.z) < 40;
    },
    // how many the player owns. here: only what is within reach now
    have(id, here) {
      return this.count('bag', id) + (here && !this.home ? 0 : this.count('fridge', id) + this.count('shelf', id));
    },
    // st: how well a dish came out, 1 to 3 stars, or 0
    room(where, id, d = LIFE.save.s.day, st = 0) {
      const l = this.list(where),
        max = ITEMS[id].one ? 1 : this.MAX;
      let n = (this.CAP[where] - l.length) * max;
      for (const q of l) if (q.id == id && q.d == d && (q.s || 0) == st) n += max - q.n;
      return n;
    },
    // put things in; returns how many did not fit
    add(where, id, n = 1, d = LIFE.save.s.day, st = 0) {
      const l = this.list(where),
        max = ITEMS[id].one ? 1 : this.MAX;
      for (const q of l)
        if (n && q.id == id && q.d == d && (q.s || 0) == st && q.n < max) {
          const k = Math.min(n, max - q.n);
          q.n += k;
          n -= k;
        }
      while (n > 0 && l.length < this.CAP[where]) {
        const k = Math.min(n, max);
        l.push(st ? { id, n: k, d, s: st } : { id, n: k, d });
        n -= k;
      }
      LIFE.save.soon();
      return n;
    },
    // take from one stack
    take(where, q, n = 1) {
      const l = this.list(where),
        i = l.indexOf(q);
      if (i < 0) return 0;
      n = Math.min(n, q.n);
      q.n -= n;
      if (!q.n) l.splice(i, 1);
      LIFE.save.soon();
      return n;
    },
    // use up ingredients within reach, the oldest first
    use(id, n = 1) {
      const l = (this.home ? ['bag', 'shelf', 'fridge'] : ['bag']).flatMap((w) => this.list(w).map((q) => [w, q])).filter((e) => e[1].id == id);
      l.sort((a, b) => a[1].d - b[1].d);
      for (const [w, q] of l) if (n > 0) n -= this.take(w, q, n);
      return !n;
    },
    move(from, to, q, n = q.n) {
      const k = Math.min(n, q.n),
        left = this.add(to, q.id, k, q.d, q.s || 0),
        went = k - left;
      if (went) this.take(from, q, went);
      if (went && to == 'fridge') LIFE.emit('chilled', q.id);
      return went;
    },
    // days until a stack goes off, or null when it keeps
    fresh(q, where) {
      const k = ITEMS[q.id].keep;
      return k ? (where == 'fridge' ? Infinity : q.d + k - LIFE.save.s.day) : null;
    },
    // tidy: the same kinds together, food first, and half stacks of the same day joined
    sort(where) {
      const l = this.list(where),
        K = ['food', 'cook', 'gear', 'home', 'cat', 'wear', 'craft', 'furn', 'bin'],
        all = l.splice(0);
      for (const q of all) this.add(where, q.id, q.n, q.d, q.s || 0);
      l.sort((a, b) => K.indexOf(ITEMS[a.id].k) - K.indexOf(ITEMS[b.id].k) || ITEMS[a.id].n.localeCompare(ITEMS[b.id].n) || a.d - b.d);
      LIFE.save.soon();
    },
    // everything that goes off, from the bag into the refrigerator. Returns how many went
    chill() {
      let n = 0;
      for (const q of [...this.list('bag')]) if (ITEMS[q.id].keep) n += this.move('bag', 'fridge', q);
      return n;
    },
    // the dishes that need this
    dishes(id) {
      const D = LIFE.dishes.DISH,
        f = (u) => u == id || (u == '@fish' && ITEMS[id].fish);
      return [...Object.keys(D).filter((d) => D[d].use.some(f) && LIFE.dishes.knows(d)), ...LIFE.home.RECIPES.filter((r) => r.use.some(f)).map((r) => r.id)].map((d) => ITEMS[d].m);
    },

    ready() {
      // overnight: fresh food ages, except in the refrigerator
      LIFE.on('day', (day) => {
        let off = 0;
        for (const w of ['bag', 'shelf', 'stall']) {
          const l = this.list(w);
          for (const q of [...l]) {
            const k = ITEMS[q.id].keep;
            if (!k || day - q.d < k) continue;
            off += q.n;
            l.splice(l.indexOf(q), 1);
            this.add(w, 'basi', q.n, 0);
          }
        }
        for (const q of this.list('fridge')) q.d = Math.min(day, q.d + 1);
        this.off = off;
      });
    },

    wet: (id) => ['air', 'tehsusu', 'kelapa', 'cendol'].includes(id), // to drink
    // energy in one of these: a dish that came out well gives more
    gives: (q) => Math.round((ITEMS[q.id].en || 0) * [1, 0.8, 1, 1.25][q.s || 0]),
    eat(where, q) {
      const I = ITEMS[q.id],
        P = LIFE.player,
        { G } = LIFE.k;
      if (I.k != 'food' || P.job) return;
      this.take(where, q, 1);
      const go = () => {
        const n = LIFE.energy.add(this.gives(q));
        if (q.s == 3) LIFE.energy.feed(5);
        G.ding([520, 660], 0.05);
        G.say(n > 0 ? `${I.n}: +${n} energy` : `${I.n}. You were not even hungry`, 2.4);
        LIFE.emit('ate', q.id);
        if (I.hot && I.en > 30) LIFE.emit('meal');
        LIFE.save.soon();
      };
      if (LIFE.mode == 'foot' && P.st != 'swim') P.do('eat', I.hot ? 2.2 : 1.6, go, q.id);
      else go();
    },
    bin(where, q, n = q.n) {
      this.take(where, q, n);
      LIFE.noise(0.16, 500, 0.06);
    },
  });
}
