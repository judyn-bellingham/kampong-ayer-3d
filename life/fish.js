'use strict';
// What lives in the river, and what it looks like in the bag and in the hand.
// Sizes, seasons and prices are for the game; the fish are ones that people really catch in the rivers and the bay of Brunei.
{
  const { P, L, O } = LIFE.bag.draw;
  // c: back, b: belly, w: kilograms from small to large, v: price for one portion in cents, p: how hard it pulls
  // odds: how common, by part of the day [night, morning, day, evening]. at: near the stilts (1), open water (-1), or both (0). boat: only from a boat
  const FISH = {
    belanak: { n: 'Mullet', m: 'Belanak', c: '#7d93a0', b: '#dfe7ea', w: [0.2, 0.9], v: 110, p: 0.25, odds: [5, 10, 10, 8], at: 0, tip: 'Everywhere, by day' },
    gelama: { n: 'Croaker', m: 'Gelama', c: '#b39a62', b: '#efe3c0', w: [0.15, 0.7], v: 90, p: 0.2, odds: [7, 9, 8, 9], at: -1, tip: 'Open water, all day' },
    tilapia: { n: 'Tilapia', m: 'Tilapia', c: '#6f6a78', b: '#d3b7b4', w: [0.2, 1.1], v: 100, p: 0.3, odds: [2, 8, 9, 5], at: 1, tip: 'Among the stilts, by day', fat: 1.25 },
    kitang: { n: 'Spotted scat', m: 'Kitang', c: '#8d8a5a', b: '#e2dcae', w: [0.2, 0.8], v: 160, p: 0.4, odds: [1, 5, 6, 3], at: 1, tip: 'Among the stilts, by day', fat: 1.6, spots: '#3d3a2a' },
    baung: { n: 'River catfish', m: 'Baung', c: '#6b5a48', b: '#d8c9ae', w: [0.4, 2.5], v: 210, p: 0.45, odds: [8, 2, 1, 6], at: 0, tip: 'After sunset', whisk: 1, long: 1.15 },
    sembilang: { n: 'Eel catfish', m: 'Sembilang', c: '#38323a', b: '#a89f9a', w: [0.4, 2], v: 230, p: 0.5, odds: [7, 1, 0.5, 4], at: -1, tip: 'Open water, at night', whisk: 1, long: 1.4, thin: 1 },
    siakap: { n: 'Barramundi', m: 'Siakap', c: '#7f8a72', b: '#e6e6d6', w: [1, 6], v: 260, p: 0.7, odds: [1.5, 3, 1, 4], at: 0, rain: 2.2, tip: 'Early, late, and in the rain', long: 1.1 },
    kerapu: { n: 'Grouper', m: 'Kerapu', c: '#7a5232', b: '#c9a27a', w: [1, 5], v: 270, p: 0.75, odds: [2, 3, 3, 3], at: -1, boat: 1, tip: 'From a boat, in open water', fat: 1.2, spots: '#e9c9a0' },
    merah: { n: 'Red snapper', m: 'Ikan merah', c: '#c8452f', b: '#f0c0a8', w: [1, 4], v: 300, p: 0.7, odds: [1, 4, 4, 2], at: -1, boat: 1, tip: 'From a boat, by day', fat: 1.1 },
    udang: { n: 'Giant river prawn', m: 'Udang galah', c: '#2f6f9a', b: '#7fb0c8', w: [0.08, 0.3], v: 180, p: 0.3, odds: [6, 1, 0.3, 4], at: 1, bait: 1, tip: 'Among the stilts, at night, with bait', prawn: 1 },
    buntal: { n: 'Puffer fish', m: 'Buntal', c: '#c9a52f', b: '#f4efd8', w: [0.1, 0.4], v: 0, p: 0.12, odds: [1, 3, 3, 2], at: 0, tip: 'Anywhere. Poisonous, so it goes back', ball: 1, spots: '#5f4a1a' },
  };

  const pic = (f) => {
    if (f.prawn)
      return (
        L('M12 13C6 8 5 5 3 3M13 12C10 7 11 4 10 2M20 27l-3 7M24 27l-1 7M28 25l2 7', f.c, 1.6) +
        P('M11 12c10-4 21 0 24 9 1 5-1 9-4 12 0-5-3-6-8-6-8 0-14-7-12-15z', f.c) +
        P('M14 15c7-1 14 2 17 8-6-2-14-2-17-8z', f.b) +
        P('M31 33l6 1-2-6z', '#c96a3a') +
        O(14.5, 14.5, 1.3, '#111')
      );
    const y = f.ball ? 11 : 7.2 * (f.fat || 1) * (f.thin ? 0.72 : 1),
      e = f.ball ? 12 : 14;
    let s = P(`M${20 + e - 3} 20l9-${f.ball ? 4 : 7}v${f.ball ? 8 : 14}z`, f.c) + P(`M14 ${20 - y + 1.5}q7-6 13 0z`, f.c) + O(19, 20, e, f.c, y) + P(`M${19 - e + 1} 21q${e} ${y * 1.7} ${e * 1.8} 0q-${e} 3-${e * 1.8} 0z`, f.b);
    if (f.spots) for (const [a, b] of [[16, 16], [21, 15.5], [25, 18], [19, 19], [23, 21]]) s += O(a, b, 1.3, f.spots);
    if (f.whisk) s += L('M7 21c-3 1-4 3-4 5M8 22c-1 2-1 4 0 6', f.c, 1.3);
    if (f.ball) s += L('M12 11l-2-3M19 9V5M26 11l2-3M12 29l-2 3M19 31v4M26 29l2 3', f.c, 1.6);
    return s + P('M14 20q3 2 1 5', 'none', ` stroke="${f.b}" stroke-width="1.200"`) + O(10.5, 18.5, 2, '#fff') + O(10.2, 18.6, 1, '#111');
  };
  for (const id in FISH) {
    const f = FISH[id];
    f.id = id;
    if (f.v) LIFE.bag.ITEMS[id] = { id, n: f.n, m: f.m, k: 'cook', c: 0, v: f.v, fish: f.prawn ? 0 : 1, keep: 1, i: pic(f) };
  }

  LIFE.add('fish', {
    FISH,
    pic: (id) => `<svg viewBox="0 0 40 40" aria-hidden="true">${pic(FISH[id])}</svg>`,
    // a figure of it, head up when it hangs from the line. Made once for each kind
    made: {},
    model(id) {
      if (this.made[id]) return this.made[id];
      const { T, fuse, ball, box } = LIFE.k,
        f = FISH[id],
        H = LIFE.house,
        cone = (r, l) => new T.ConeGeometry(r, l, 4).rotateZ(-Math.PI / 2),
        q = [];
      if (f.prawn) {
        for (let i = 0; i < 6; i++) q.push([ball, i % 2 ? f.b : f.c, 0.14 - i * 0.055, -i * i * 0.004, 0, 0.045 - i * 0.003, 0.04 - i * 0.003, 0.032]);
        for (const s of [1, -1]) q.push([box, f.c, 0.26, 0.03, s * 0.03, 0.2, 0.008, 0.008, 0, s * 0.2, 0.2], [ball, '#111', 0.18, 0.03, s * 0.025, 0.01, 0.01, 0.01]);
        q.push([cone(0.05, 0.08), '#c96a3a', -0.2, -0.1, 0, 1, 1, 0.4]);
      } else {
        const l = 0.3 * (f.ball ? 0.55 : f.long || 1),
          y = f.ball ? 0.14 : 0.11 * (f.fat || 1) * (f.thin ? 0.7 : 1),
          z = f.ball ? 0.13 : 0.065;
        q.push([ball, f.c, 0, 0, 0, l, y, z], [ball, f.b, 0.02, -y * 0.3, 0, l * 0.9, y * 0.72, z * 0.95], [cone(y * 1.05, 0.18), f.c, -l - 0.05, 0, 0, 1, 1, 0.22], [cone(0.07, 0.16), f.c, -0.03, y * 0.95, 0, 1, 0.9, 0.2]);
        for (const s of [1, -1]) {
          q.push([ball, '#fff', l * 0.7, y * 0.25, s * z * 0.7, 0.022, 0.022, 0.014], [ball, '#111', l * 0.74, y * 0.25, s * z * 0.84, 0.011, 0.011, 0.008], [ball, f.c, 0.08, -y * 0.35, s * z, 0.06, 0.025, 0.012, 0, s * 0.5, -0.4]);
          if (f.spots) for (let i = 0; i < 5; i++) q.push([ball, f.spots, l * (0.35 - i * 0.2), y * (0.3 - (i % 2) * 0.3), s * z * 0.93, 0.018, 0.018, 0.01]);
          if (f.whisk) q.push([box, f.c, l + 0.03, -y * 0.3, s * 0.03, 0.12, 0.006, 0.006, 0, s * -0.5, -0.4]);
        }
      }
      const m = new T.Mesh(fuse(q), H.shiny);
      m.castShadow = false;
      return (this.made[id] = m);
    },

    // which fish takes the bait: by the hour, the weather, the place and what is on the hook
    roll({ near, boat, bait, shoal }) {
      const C = LIFE.clock,
        h = C.s.h,
        part = h < 5 || h >= 20 ? 0 : h < 9 ? 1 : h < 17 ? 2 : 3,
        wet = C.wet > 0.2;
      const l = [];
      for (const id in FISH) {
        const f = FISH[id];
        if ((f.boat && !boat) || (f.bait && !bait)) continue;
        let o = f.odds[part] * (wet ? f.rain || 1.1 : 1);
        if (f.at) o *= (f.at > 0) == near ? 1.25 : 0.3;
        if (!bait && f.w[1] > 1.5) o *= 0.35;
        if (shoal && f.w[1] > 1) o *= 1.7;
        l.push([o, id]);
      }
      if (!shoal) l.push([3.2, 'botol']);
      let r = LIFE.rnd() * l.reduce((n, e) => n + e[0], 0);
      for (const [o, id] of l) if ((r -= o) < 0) return id;
      return 'belanak';
    },
    weigh(id, shoal) {
      const w = FISH[id].w;
      return w[0] + (w[1] - w[0]) * Math.pow(LIFE.rnd(), shoal ? 1.5 : 2.4);
    },
    // a big one feeds more people
    portions(id, kg) {
      return FISH[id].prawn ? Math.max(1, Math.round(kg / 0.1)) : Math.max(1, Math.min(4, Math.round(kg / 0.9)));
    },
    book: () => LIFE.save.s.fish,
    kinds() {
      return Object.keys(LIFE.save.s.fish).length;
    },
  });
}
