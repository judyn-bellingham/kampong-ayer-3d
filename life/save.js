'use strict';
// What a saved game remembers about life ashore. It is one extra part, "life", in the save that app.js already writes,
// so games saved before it existed still open, and get a fresh start at home.
{
  const num = (v, a, b, d) => (typeof v == 'number' && v >= a && v <= b ? v : d),
    text = (v, n) => (typeof v == 'string' ? v.slice(0, n) : ''),
    obj = (v) => (v && typeof v == 'object' && !Array.isArray(v) ? v : {}),
    list = (v) => (Array.isArray(v) ? v : []);

  // a number that tells saved games apart: for their weather, and for their photos
  const fresh = () => 1 + (((self.crypto?.getRandomValues?.(new Uint32Array(1))[0] ?? Date.now()) >>> 0) % 999999999);

  LIFE.add('save', {
    // a clean copy of what was saved, or a new start. Nothing in a damaged save can stop the game
    read(s) {
      s = obj(s);
      const I = LIFE.bag.ITEMS,
        old = s.v >= 1,
        stacks = (l, cap) =>
          list(l)
            .filter((q) => q && I[q.id] && q.n >= 1)
            .slice(0, cap)
            .map((q) => ({ id: q.id, n: Math.min(LIFE.bag.MAX, q.n | 0), d: num(q.d, 0, 1e6, 1), ...(q.s >= 1 && q.s <= 3 ? { s: q.s | 0 } : null) })),
        flags = (o, l) => Object.fromEntries(Object.keys(obj(o)).filter((k) => !l || l.includes(k)).slice(0, 80).map((k) => [k, o[k] ? 1 : 0])),
        parcel = (l) =>
          list(l)
            .filter((q) => q && I[q.id] && q.n >= 1)
            .slice(0, 40)
            .map((q) => ({ id: q.id, n: Math.min(99, q.n | 0) }));
      const d = {
        v: 1,
        id: num(s.id, 1, 1e9, fresh()),
        day: num(s.day, 1, 1e6, 1) | 0,
        h: num(s.h, 0, 24, null), // null until the first day has begun
        en: num(s.en, 0, 100, 90),
        bag: stacks(s.bag, LIFE.bag.CAP.bag),
        fridge: old ? stacks(s.fridge, LIFE.bag.CAP.fridge) : [
          { id: 'telur', n: 3, d: 1 },
          { id: 'air', n: 2, d: 1 },
          { id: 'susu', n: 2, d: 1 },
        ],
        shelf: old ? stacks(s.shelf, LIFE.bag.CAP.shelf) : [
          { id: 'beras', n: 2, d: 1 },
          { id: 'mi', n: 2, d: 1 },
          { id: 'teh', n: 3, d: 1 },
        ],
        wear: LIFE.wardrobe.OUTFITS[s.wear] ? s.wear : 'harian',
        skin: num(s.skin, 0, 4, 2) | 0,
        own: { harian: 1, bola: 1, ...flags(s.own, Object.keys(LIFE.wardrobe.OUTFITS)) },
        off: flags(s.off, ['living', 'bedroom', 'hall', 'bathroom', 'storage', 'kitchen', 'outside']), // lamps that are switched off
        sav: num(s.sav, 0, 1e9, 0) | 0,
        log: list(s.log)
          .filter((q) => q && Number.isFinite(q.c))
          .slice(-40)
          .map((q) => ({ c: q.c | 0, w: text(q.w, 60), d: num(q.d, 0, 1e6, 1), h: num(q.h, 0, 24, 0), s: q.s ? 1 : 0 })),
        orders: list(s.orders)
          .filter((q) => q && q.at > 0)
          .slice(0, 6)
          .map((q) => ({ at: +q.at, l: parcel(q.l) })),
        parcel: parcel(s.parcel),
        last: parcel(s.last), // the basket of the last order, for "the usual"
        msgs: list(s.msgs)
          .filter((q) => q && LIFE.people.WHO[q.w] && typeof q.t == 'string')
          .slice(-80)
          .map((q) => ({ w: q.w, t: text(q.t, 400), d: num(q.d, 0, 1e6, 1), h: num(q.h, 0, 24, 0), me: q.me ? 1 : 0, u: q.u ? 1 : 0, q: text(q.q, 20) })),
        tasks: {},
        daily: null,
        sent: flags(s.sent), // sights already sent to the gallery
        did: flags(s.did), // things that happen once
        bath: num(s.bath, 0, 1e9, 0),
        fed: num(s.fed, 0, 1e9, 0), // until then a good meal keeps the player going
        fish: {}, // caught so far: { id: [how many, the heaviest] }
        know: flags(s.know, Object.keys(LIFE.dishes.DISH)), // recipes learned
        pots: [0, 1, 2, 3].map((i) => ({ g: num(list(s.pots)[i]?.g, 0, 3, i % 2 ? 3 : 1) | 0, w: num(list(s.pots)[i]?.w, 0, 1e6, 0) })), // the plants outside: how grown, and the day of the last water
        trap: num(s.trap, 0, 1e9, 0), // when the crab pot went down
        rack: s.rack && I[s.rack.id]?.fish ? { id: s.rack.id, n: num(s.rack.n, 1, 9, 1) | 0, sun: num(s.rack.sun, 0, 99, 0), wet: num(s.rack.wet, 0, 99, 0) } : null,
        set: {
          run: obj(s.set).run === 0 ? 0 : 1,
          rain: obj(s.set).rain === 0 ? 0 : 1,
          mouse: num(obj(s.set).mouse, 0, 2, 1) | 0,
          wall: num(obj(s.set).wall, 0, 4, 0) | 0,
        },
        pin: s.pin && Number.isFinite(s.pin.x) && Number.isFinite(s.pin.z) ? { x: s.pin.x, z: s.pin.z, n: text(s.pin.n, 60) } : null,
      };
      for (const k in obj(s.tasks)) if (LIFE.tasks.LIST[k]) d.tasks[k] = { p: num(s.tasks[k]?.p, 0, 1e6, 0), done: s.tasks[k]?.done ? 1 : 0 };
      for (const k in obj(s.fish)) if (LIFE.fish.FISH[k]) d.fish[k] = [num(s.fish[k]?.[0], 1, 1e6, 1) | 0, num(s.fish[k]?.[1], 0, 99, 0)];
      const q = s.daily;
      if (q && LIFE.tasks.DAILY[q.k]) d.daily = { k: q.k, day: num(q.day, 0, 1e6, 0), p: num(q.p, 0, 1e6, 0), done: q.done ? 1 : 0, x: text(q.x, 60) };
      return d;
    },
    get s() {
      return LIFE.k.SV.life;
    },
    // write it down soon; many small changes become one write
    soon() {
      this.want ??= 1.5;
    },
    step(dt) {
      this.t = (this.t || 0) + dt;
      if (this.want != null) this.want -= dt;
      if (this.want < 0 || this.t > 30) {
        this.t = 0;
        this.want = null;
        LIFE.k.save();
      }
    },
    reset() {
      this.want = null;
    },
  });
}
