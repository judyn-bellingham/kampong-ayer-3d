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
            .map((q) => ({ id: q.id, n: Math.floor(Math.min(LIFE.bag.MAX, q.n)), d: num(q.d, 0, 1e6, 1), ...(q.s >= 1 && q.s <= 3 ? { s: q.s | 0 } : null) })),
        flags = (o, l) => Object.fromEntries(Object.keys(obj(o)).filter((k) => !l || l.includes(k)).slice(0, 80).map((k) => [k, o[k] ? 1 : 0])),
        nums = (o, ok, max) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => ok(k) && Number.isFinite(v) && v > 0).map(([k, v]) => [k, Math.min(max, v)])),
        parcel = (l) =>
          list(l)
            .filter((q) => q && I[q.id] && q.n >= 1)
            .slice(0, 40)
            .map((q) => ({ id: q.id, n: Math.floor(Math.min(99, q.n)) }));
      const d = {
        v: 1,
        id: num(s.id, 1, 1e9, fresh()),
        day: num(s.day, 1, 1e6, 1) | 0,
        h: s.h == 24 ? 0 : num(s.h, 0, 24, null), // null until the first day has begun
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
        sav: num(Math.min(s.sav, 1e9), 0, 1e9, 0) | 0,
        log: list(s.log)
          .filter((q) => q && Number.isFinite(q.c))
          .slice(-40)
          .map((q) => ({ c: q.c | 0, w: text(q.w, 60), d: num(q.d, 0, 1e6, 1), h: num(q.h, 0, 24, 0), s: q.s ? 1 : 0 })),
        orders: list(s.orders)
          .filter((q) => q && q.at > 0)
          .slice(0, 6)
          .map((q) => ({ at: +q.at, l: parcel(q.l), c: num(q.c, 0, 1e7, 0) })),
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
        wrote: nums(s.wrote, (k) => LIFE.people.WHO[k] || k == 'call', 1e6), // the last day each person got a message, or a call
        fix: s.fix ? 1 : 0, // a repair that is paid for and not done yet
        bath: num(s.bath, 0, 1e9, 0),
        fed: num(s.fed, 0, 1e9, 0), // until then a good meal keeps the player going
        fish: {}, // caught so far: { id: [how many, the heaviest] }
        know: flags(s.know, Object.keys(LIFE.dishes.DISH)), // recipes learned
        pots: [0, 1, 2, 3].map((i) => ({ g: num(list(s.pots)[i]?.g, 0, 3, i % 2 ? 3 : 1) | 0, w: num(list(s.pots)[i]?.w, 0, 1e6, 0) })), // the plants outside: how grown, and the day of the last water
        trap: num(s.trap, 0, 1e9, 0), // when the crab pot went down
        rack: s.rack && I[s.rack.id]?.fish ? { id: s.rack.id, n: num(s.rack.n, 1, 9, 1) | 0, sun: num(s.rack.sun, 0, 99, 0), wet: num(s.rack.wet, 0, 99, 0) } : null,
        cats: list(s.cats)
          .filter((q) => q && LIFE.cats.COATS[q.k])
          .filter((q, i, a) => a.findIndex((e) => e.k == q.k) == i)
          .slice(0, LIFE.cats.MOST)
          .map((q) => ({ k: q.k, n: text(q.n, 14) || 'Comot', love: num(q.love, 0, 100, 45), food: num(q.food, 0, 100, 70), water: num(q.water, 0, 100, 60), fun: num(q.fun, 0, 100, 50), sleep: num(q.sleep, 0, 1, 0.2), away: num(q.away, 0, 1e9, 0), pet: num(q.pet, 0, 1e6, 0), pets: num(q.pets, 0, 1e6, 0) })),
        bowl: { food: num(obj(s.bowl).food, 0, 4, 0) | 0, water: num(obj(s.bowl).water, 0, 4, 0) | 0 },
        catset: flags(s.catset, ['tilam', 'bola', 'bulu']), // things for cats that stand in the house
        trust: nums(s.trust, (k) => LIFE.cats.COATS[k], 9), // strays: how often each was fed
        fedday: nums(s.fedday, (k) => LIFE.cats.COATS[k], 1e6),
        pals: {}, // people met: { p: how friendly, d: last talk, g: last gift }
        quiz: num(s.quiz, 0, 1e6, 0),
        tea: num(s.tea, 0, 1e6, 0),
        mis: {}, // jobs: { s: step, p: how far, x: what is done, t: seconds left, done }
        stall: stacks(s.stall, LIFE.bag.CAP.stall),
        till: num(Math.min(s.till, 1e7), 0, 1e7, 0) | 0,
        sold: nums(s.sold, (k) => I[k], 999),
        furn: list(s.furn)
          .filter((q) => q && LIFE.decor.F[q.id] && ['u', 'v', 'y', 'r'].every((k) => Number.isFinite(q[k])))
          .slice(0, LIFE.decor.MOST)
          .map((q) => ({ id: q.id, on: q.on ? 1 : 0, p: num(q.p, 0, 1e9, 0), u: num(q.u, -12, 12, 0), v: num(q.v, 8, 28, 17), y: num(q.y, 3, 5, LIFE.house.Y || 3.53), r: num(q.r, -20, 20, 0) })),
        paint: Object.fromEntries(Object.keys(LIFE.decor.PAINT).map((k) => [k, num(obj(s.paint)[k], 0, LIFE.decor.PAINT[k].c.length - 1, 0) | 0])),
        read: { d: num(obj(s.read).d, 0, 1e6, 0), n: num(obj(s.read).n, 0, 1e6, 0) | 0 }, // books
        jobday: { d: num(obj(s.jobday).d, 0, 1e6, 0), shop: num(obj(s.jobday).shop, 0, 9, 0), cook: num(obj(s.jobday).cook, 0, 9, 0), loom: num(obj(s.jobday).loom, 0, 9, 0) },
        guest: s.guest && s.guest.k != 2 && LIFE.villagers.F[s.guest.w] ? { w: s.guest.w, at: num(s.guest.at, 0, 1e9, 0), k: s.guest.k ? 1 : 0 } : null,
        gday: num(s.gday, 0, 1e6, 0),
        likes: Object.fromEntries(Object.keys(obj(s.likes)).filter((k) => LIFE.villagers.F[k]).map((k) => [k, list(s.likes[k]).filter((v) => LIFE.villagers.F[k].like.includes(v))])), // favourites that the player has found out
        due: num(s.due, 0, 1e7, 0) | 0, // the bill for electricity and water that was not paid
        set: {
          run: obj(s.set).run === 0 ? 0 : 1,
          rain: obj(s.set).rain === 0 ? 0 : 1,
          mouse: num(obj(s.set).mouse, 0, 2, 1) | 0,
          flip: obj(s.set).flip ? 1 : 0, // looking up and down turned round
          jog: obj(s.set).jog ? 1 : 0, // running without holding a key
          wall: num(obj(s.set).wall, 0, 4, 0) | 0,
        },
        pin: s.pin && Number.isFinite(s.pin.x) && Number.isFinite(s.pin.z) ? { x: s.pin.x, z: s.pin.z, n: text(s.pin.n, 60), foot: s.pin.foot ? 1 : 0 } : null,
      };
      for (const k in obj(s.tasks)) if (LIFE.tasks.LIST[k]) d.tasks[k] = { p: num(s.tasks[k]?.p, 0, 1e6, 0), done: s.tasks[k]?.done ? 1 : 0 };
      for (const k in obj(s.fish)) if (LIFE.fish.FISH[k]) d.fish[k] = [num(s.fish[k]?.[0], 1, 1e6, 1) | 0, num(s.fish[k]?.[1], 0, 99, 0)];
      for (const k in obj(s.pals)) if (LIFE.villagers.F[k]) d.pals[k] = { p: num(s.pals[k]?.p, 0, 100, 0), d: num(s.pals[k]?.d, -1, 1e6, 0), g: num(s.pals[k]?.g, 0, 1e6, 0) };
      for (const k in obj(s.mis)) {
        const M = LIFE.missions.M[k],
          m = obj(s.mis[k]);
        if (M && s.mis[k] && typeof s.mis[k] == 'object') d.mis[k] = { s: num(m.s, 0, M.steps.length - 1, 0) | 0, p: num(m.p, 0, 99, 0) | 0, x: list(m.x).filter((v) => typeof v == 'string').slice(0, 20), t: num(m.t, 0, 3600, 0), ...(m.done ? { done: 1 } : null) };
      }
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
