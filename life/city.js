'use strict';
// Something to do on the city side: the ground floor of the Yayasan complex with its supermarket, clothes shop and food court,
// and outside, on the promenade that looks at the golden dome, benches and a cendol cart.
{
  const OPEN = [10, 22],
    // the promenade between the four blocks, in its own metres: u along it towards the mosque, v across
    WAY = { x: -249.6, z: -763.5, a: 2.19 },
    BENCH = [
      [-26, -5.4, 1],
      [-26, 5.4, -1],
      [-6, -5.4, 1],
      [-6, 5.4, -1],
      [14, -5.4, 1],
      [14, 5.4, -1],
    ],
    CART = [-14, 5];

  LIFE.places.add(
    'yayasan',
    {
      n: 'Kompleks Yayasan',
      w: 24,
      d: 17,
      ht: 4.4,
      who: null,
      h: OPEN,
      door: '#2f6f66',
      win: [-9, -5, 5, 9],
      back: [],
      wall: '#efe8da',
      low: '#d9cdb4',
      floor: '#d8d0c0',
      plank: 1.2,
      lamps: [
        [-6, 8],
        [6, 8],
      ],
      // the south-western side of the block nearest the river
      site() {
        const { X, Z } = LIFE.k,
          a = (-53 * Math.PI) / 180,
          x = X(1058.7) + Math.sin(a) * 22,
          z = Z(787.2) + Math.cos(a) * 22,
          q = [x + Math.sin(a) * 1.6, z + Math.cos(a) * 1.6];
        return { x, z, a: a + Math.PI, D: LIFE.town.land(...q) ?? 2.5 };
      },
    },
    {
      plan(P) {
        for (const v of [4.5, 7, 9.5]) P.solids(-8, v, 2.6, 0.42, 1.9);
        P.solids(-4, 14.6, 1.7, 0.4, 1.05);
        P.solids(0, 8, 1.5, 1.5, 0.6);
        P.solids(8.6, 4.4, 1.9, 0.35, 1.6);
        P.solids(8.6, 7.2, 1.9, 0.35, 1.6);
        P.solids(11.3, 5.8, 0.5, 2.8, 1.9);
        P.solids(6, 16.2, 5.2, 0.5, 1.1);
        for (const [u, v] of FOOD) P.solids(u, v, 0.6, 0.45, 0.75);
        for (const u of [-6, 6]) for (const v of [3, 12.6]) P.solids(u, v, 0.28, 0.28, 4.4);
      },
      build(P, k, M, { T, bar, ball, cyl, tex }) {
        const sign = (t, c, u, v, w, y = 2.7) => {
          const m = tex(512, 96, (g, W, H) => {
              g.fillStyle = c;
              g.fillRect(0, 0, W, H);
              g.fillStyle = '#fff6df';
              g.font = '58px Shrikhand, Georgia, serif';
              g.textAlign = 'center';
              g.textBaseline = 'middle';
              g.fillText(t, W / 2, H / 2 + 3, W - 30);
            }),
            q = LIFE.k.add(new T.PlaneGeometry(w, w * 0.1875), LIFE.places.lit(new T.MeshStandardMaterial({ map: m, roughness: 0.8, side: T.DoubleSide })), u, y, v, P.g);
          q.rotation.y = Math.PI;
          k.b(M.wood, '#5b3d27', u, y - w * 0.1, v + 0.05, w + 0.12, w * 0.2, 0.05);
          for (const e of [-1, 1]) k.b(M.shiny, '#8b8f90', u + e * w * 0.42, y + w * 0.1, v + 0.05, 0.03, 4.4 - y - w * 0.1, 0.03);
        };
        // four white columns, and a round flower bed in the middle
        for (const u of [-6, 6]) for (const v of [3, 12.6]) k.a(M.shiny, bar, '#f4f1ea', u, 2.2, v, 0.5, 4.4, 0.5);
        k.a(M.shiny, cyl(1.5, 1.6, 0.5, 26), '#c9b48c', 0, 0.25, 8);
        k.a(M.cloth, cyl(1.35, 1.35, 0.06, 26), '#4a3322', 0, 0.5, 8);
        k.a(M.wood, bar, '#8a6a42', 0, 1.4, 8, 0.16, 1.9, 0.16);
        const leaf = new T.SphereGeometry(1, 7, 5);
        for (let i = 0; i < 13; i++) k.a(M.cloth, leaf, i % 2 ? '#4f8a3c' : '#6bb04a', Math.cos(i * 2.4) * 0.7, 2.35 + (i % 4) * 0.16, 8 + Math.sin(i * 2.4) * 0.7, 0.85, 0.03, 0.15, 0, -i * 2.4, 0.3 - (i % 3) * 0.25);
        for (let i = 0; i < 18; i++) k.a(M.cloth, ball, ['#d2402a', '#ffc72e', '#e08aa6'][i % 3], Math.cos(i * 1.7) * (0.5 + (i % 3) * 0.3), 0.6, 8 + Math.sin(i * 1.7) * (0.5 + (i % 3) * 0.3), 0.09);
        // the supermarket: three rows of shelves with goods on both sides, and the till
        for (const v of [4.5, 7, 9.5]) {
          LIFE.places.shelf(k, M, -8, v - 0.2, 5, 0, v * 7);
          LIFE.places.shelf(k, M, -8, v + 0.2, 5, 0, v * 11);
        }
        k.b(M.wood, '#d2402a', -4, 0, 14.6, 3.4, 0.95, 0.7);
        k.b(M.shiny, '#2b2f31', -4.4, 0.95, 14.6, 2.1, 0.04, 0.5);
        k.b(M.shiny, '#d8dede', -2.9, 0.95, 14.6, 0.5, 0.35, 0.4);
        sign('Pasar raya', '#d2402a', -8, 2.6, 4);
        // clothes on rails, and folded on a shelf
        const cl = ['#1f7a5a', '#a63d6a', '#f2c21c', '#2a78b8', '#b4532a', '#8a55a8', '#f4f1ea', '#d2402a'];
        for (const v of [4.4, 7.2]) {
          k.a(M.shiny, bar, '#8b8f90', 8.6, 1.62, v, 0.04, 3.8, 0.04, 0, 0, Math.PI / 2);
          for (const e of [-1, 1]) k.a(M.shiny, bar, '#8b8f90', 8.6 + e * 1.85, 0.82, v, 0.05, 1.64, 0.05);
          for (let i = 0; i < 16; i++) {
            k.b(M.cloth, cl[(i + (v | 0)) % 8], 6.95 + i * 0.22, 0.78, v, 0.05, 0.78, 0.46);
            k.b(M.cloth, cl[(i + (v | 0)) % 8], 6.95 + i * 0.22, 1.32, v, 0.055, 0.16, 0.7);
          }
        }
        for (let r = 0; r < 4; r++) {
          k.b(M.wood, '#a87a4c', 11.3, 0.3 + r * 0.45, 5.8, 0.8, 0.04, 5.4);
          for (let i = 0; i < 9; i++) k.b(M.cloth, cl[(i * 3 + r) % 8], 11.3, 0.34 + r * 0.45, 3.4 + i * 0.6, 0.5, 0.1 + ((i + r) % 3) * 0.05, 0.42);
        }
        sign('Pakaian', '#2f7f7a', 8.6, 2.6, 4);
        // the food court
        k.b(M.wood, '#2f7f7a', 6, 0, 16.2, 10.4, 0.98, 0.7);
        k.b(M.shiny, '#d8dede', 6, 0.98, 16.2, 10.4, 0.05, 0.8);
        for (let i = 0; i < 10; i++) {
          k.b(M.shiny, '#b9bfc0', 1.5 + i, 1.03, 16.2, 0.7, 0.07, 0.44);
          k.a(M.shiny, ball, ['#d2542a', '#e9c46a', '#4f8a3c', '#8a4f25', '#f1dcc4'][i % 5], 1.5 + i, 1.09, 16.2, 0.3, 0.08, 0.18);
        }
        sign('Soto', '#c2552f', 2.8, 15.7, 2.6);
        sign('Nasi katok', '#2a4d8c', 6, 15.7, 2.6);
        sign('Minuman', '#4f8a3c', 9.2, 15.7, 2.6);
        FOOD.forEach(([u, v], i) => {
          k.a(M.shiny, bar, '#f4f1ea', u, 0.73, v, 1.1, 0.05, 0.86);
          k.a(M.shiny, bar, '#8b8f90', u, 0.36, v, 0.09, 0.72, 0.09);
          for (const e of [-1, 1]) {
            k.a(M.shiny, bar, ['#d2402a', '#2f7f7a', '#e58a2b', '#2a78b8'][i % 4], u + e * 0.95, 0.44, v, 0.4, 0.05, 0.4);
            k.a(M.shiny, bar, '#8b8f90', u + e * 0.95, 0.22, v, 0.05, 0.44, 0.05);
          }
        });
        // paper lanterns under the ceiling
        for (let i = 0; i < 10; i++) k.a(M.cloth, ball, ['#ffc72e', '#d2402a', '#2f7f7a'][i % 3], -9 + i * 2, 3.7, 5.5 + (i % 2) * 5.5, 0.24, 0.2, 0.24);
      },
      ready(P) {
        P.thing(-4, 13.9, 1.7, 'Pay for something at the till', () => LIFE.panel.show('counter', 'city'), { any: 1 });
        P.thing(8.6, 5.8, 1.6, 'Look at the clothes', () => LIFE.panel.show('counter', 'wear'), { any: 1 });
        P.thing(6, 15.4, 2, 'Order at the food court', () => LIFE.panel.show('menu', 'city'), { any: 1 });
        for (const [u, v] of FOOD) for (const e of [-1, 1]) P.seat(u + e * 0.95, v, 0.47, e > 0 ? Math.PI : 0, u + e * 0.95, v - 0.8, 'stool');
        // people who shop: they walk a round between the shelves and the tables, and stop here and there
        const { mkP, FOLK } = LIFE.k;
        Object.assign(FOLK, {
          'c:1': { sh: '#cfe0ee', tr: '#2d3340', hair: '#17120f', sk: '#b07c54', p: 170 },
          'c:2': { sh: '#2f8f7a', tr: '#236b5c', scarf: '#f3d9a4', sk: '#a87850', p: 300, skirt: 1 },
          'c:3': { sh: '#e58a2b', tr: '#384254', hair: '#1c1512', sk: '#8a5a3c', p: 220 },
          'c:4': { sh: '#7a6bb0', tr: '#5b4f8a', scarf: '#efe4cc', sk: '#c08d6a', p: 290, skirt: 1, specs: 1 },
        });
        P.folk = [
          ['c:1', [[-4.6, 3], [-4.6, 11.4], [-10.9, 11.4], [-10.9, 3]]],
          ['c:2', [[4, 3.2], [4, 9.4], [6.2, 9.6], [6.2, 5.8], [4, 5.6]]],
          ['c:3', [[-2.2, 12], [2.4, 11.4], [2.6, 5], [-2.4, 5]]],
          ['c:4', [[-10.8, 5.75], [-5, 5.75], [-5, 8.25], [-10.8, 8.25]]],
        ].map(([n, way], i) => {
          const p = mkP(n);
          p.root.visible = false;
          LIFE.group.add(p.root);
          return { p, way, i: 0, u: way[0][0], v: way[0][1], a: 0, t: 2 + i * 1.7, w: 0 };
        });
      },
      leave(P) {
        for (const f of P.folk) f.p.root.visible = false;
      },
      tick(P, dt, t) {
        const { pose, G } = LIFE.k;
        if (G.paused) dt = 0;
        for (const f of P.folk) {
          let v = 0;
          if ((f.t -= dt) < 0) {
            const g = f.way[f.i],
              dx = g[0] - f.u,
              dz = g[1] - f.v,
              d = Math.hypot(dx, dz),
              me = P.f.at(f.u, f.v),
              ahead = Math.hypot(LIFE.player.x - me[0], LIFE.player.z - me[1]) < 0.9;
            v = ahead ? 0 : 0.95;
            if (d < 0.1) {
              f.i = (f.i + 1) % f.way.length;
              if (LIFE.rnd() < 0.55) f.t = 2 + LIFE.rnd() * 5;
            } else {
              const a = -Math.atan2(dz, dx);
              f.a += Math.atan2(Math.sin(a - f.a), Math.cos(a - f.a)) * Math.min(1, dt * 6);
              f.u += (dx / d) * Math.min(d, v * dt);
              f.v += (dz / d) * Math.min(d, v * dt);
            }
          }
          f.w += v * dt * 3.7;
          const q = P.f.at(f.u, f.v),
            s = Math.sin(f.w),
            c = Math.cos(f.w),
            r = f.p.root;
          r.visible = true;
          r.position.set(q[0], P.D + 0.89, q[1]);
          r.rotation.set(0, P.a + f.a, 0);
          pose(f.p, v ? { l0: s * 0.45, l1: -s * 0.45, s0: -0.05 - Math.max(0, c) * 0.7, s1: -0.05 - Math.max(0, -c) * 0.7, a0: -s * 0.3, a1: s * 0.3, o0: 0.1, o1: 0.1 } : { l0: 0.04, l1: -0.04, s0: 0, s1: 0, a0: 0.7 + Math.sin(t * 1.3 + f.w) * 0.2, a1: 0.1, o0: 0, o1: 0.1, ht: Math.sin(t * 0.6 + f.w) * 0.5 }, Math.min(1, dt * 9));
        }
      },
    },
  );
  const FOOD = [
    [2.6, 13.3],
    [5.6, 13.3],
    [8.6, 13.3],
    [4.1, 11.2],
    [8.6, 10.6],
  ];

  LIFE.add('city', {
    WAY,
    at(u, v) {
      const c = Math.cos(WAY.a),
        s = Math.sin(WAY.a);
      return [WAY.x + u * c + v * s, WAY.z - u * s + v * c];
    },
    plan() {
      const W = LIFE.town;
      for (const [u, v] of BENCH) W.block(...this.at(u, v), 1, 0.3, WAY.a);
      W.block(...this.at(...CART), 0.95, 0.5, WAY.a);
    },
    build() {
      const { T, kit, sc, cyl, ball, box } = LIFE.k,
        H = LIFE.house,
        g = new T.Group(),
        k = kit(g),
        bar = cyl(0.5, 0.5, 1, 8),
        o = this.at(0, 0),
        y0 = LIFE.town.land(...o) ?? 2.4;
      g.position.set(o[0], 0, o[1]);
      g.rotation.y = WAY.a;
      this.y = (u, v) => LIFE.town.land(...this.at(u, v)) ?? y0;
      for (const [u, v, s] of BENCH) {
        const y = this.y(u, v + s);
        for (const e of [-0.12, 0.06, 0.24]) k.b(H.wood, H.tint('#a87a4c', 0.15), u, y + 0.42, v + s * (e - 0.06), 2, 0.05, 0.15);
        k.a(H.wood, box, '#a87a4c', u, y + 0.75, v - s * 0.3, 2, 0.28, 0.05, -s * 0.2);
        for (const e of [-1, 1]) k.b(H.shiny, '#4b4f52', u + e * 0.8, y, v, 0.06, 0.42, 0.46);
      }
      // the cart: ice, green jelly and palm sugar under a striped roof
      const [u, v] = CART,
        y = this.y(u, v - 1);
      k.b(H.paint, '#4f8a3c', u, y + 0.35, v, 1.8, 0.65, 0.9);
      k.b(H.wood, '#d8b07a', u, y + 1, v, 1.95, 0.05, 1.02);
      for (const e of [-1, 1]) {
        k.a(H.shiny, new T.TorusGeometry(0.3, 0.035, 6, 18), '#2b2f31', u + e * 0.6, y + 0.34, v - 0.5);
        for (const f of [-1, 1]) k.a(H.shiny, bar, '#8b8f90', u + e * 0.85, y + 1.55, v + f * 0.4, 0.04, 1.1, 0.04);
      }
      for (let i = 0; i < 9; i++) k.b(H.cloth, i % 2 ? '#f4f1ea' : '#4f8a3c', u - 1.04 + i * 0.26, y + 2.1, v, 0.26, 0.05, 1.5);
      for (const [e, c] of [[-0.55, '#6bb04a'], [-0.15, '#5a3420'], [0.25, '#f4f1ea']]) k.a(H.shiny, cyl(0.15, 0.13, 0.3, 14), c, u + e, y + 1.2, v);
      k.a(H.shiny, ball, '#eaf6fa', u + 0.65, y + 1.18, v, 0.2, 0.18, 0.2);
      k.end();
      sc.add(g);
      H.moving.push(g);
      this.g = g;
    },
    ready() {
      const A = LIFE.interact,
        P = LIFE.player;
      for (const [u, v, s] of BENCH) {
        const p = this.at(u, v),
          e = this.at(u, v + s * 0.85),
          y = this.y(u, v + s);
        A.thing({ x: p[0], y, z: p[1], r: 1.6, any: 1, label: () => (P.st == 'ground' && !LIFE.places.now ? 'Sit down' : null), use: () => P.sit(p[0], y + 0.47, p[1], WAY.a - (s * Math.PI) / 2, [e[0], y, e[1]], 'bench') });
      }
      const c = this.at(CART[0], CART[1] - 1.1),
        f = this.at(CART[0], CART[1] + 0.95);
      A.thing({ x: c[0], y: this.y(CART[0], CART[1] - 1), z: c[1], r: 1.7, any: 1, label: () => (LIFE.places.now ? null : this.open ? `Buy cendol, ${LIFE.k.money(LIFE.bag.ITEMS.cendol.c1)}` : 'The cendol cart opens at 9:00 am'), use: () => this.cendol() });
      LIFE.k.FOLK['c:cart'] = { sh: '#e9e2d2', tr: '#39424d', cap: '#4f8a3c', sk: '#a06c48', p: 180 };
      this.man = LIFE.k.mkP('c:cart');
      this.man.root.visible = false;
      this.man.root.position.set(f[0], this.y(CART[0], CART[1] + 1) + 0.87, f[1]);
      this.man.root.rotation.y = WAY.a + Math.PI / 2;
      LIFE.group.add(this.man.root);
    },
    get open() {
      const h = LIFE.save.s.h ?? 12;
      return h >= 9 && h < 19;
    },
    cendol() {
      const { G } = LIFE.k,
        I = LIFE.bag.ITEMS.cendol;
      if (!this.open) return G.say('Nobody is here yet', 2);
      if (LIFE.player.job) return;
      if (!LIFE.bank.pay(I.c1, 'Cendol')) return G.say('You don’t have enough money with you', 2.5);
      LIFE.player.do(
        'eat',
        2.4,
        () => {
          const n = LIFE.energy.add(I.en);
          G.ding([660, 880], 0.05);
          G.say(`Ice cold cendol: +${n} energy`, 2.5);
          LIFE.emit('dined', 'cendol');
        },
        'cendol',
      );
    },
    tick(dt, t) {
      if (!this.g) return;
      const { G, V, pose } = LIFE.k,
        p = LIFE.at || (G.on ? G : V),
        d = Math.hypot(p.x - WAY.x, p.z - WAY.z),
        r = this.man.root;
      this.g.visible = d < 260;
      r.visible = d < 110 && this.open && G.on && !LIFE.places.now;
      if (r.visible) pose(this.man, { l0: 0.04, l1: -0.04, a0: 1.05 + Math.sin(t * 5) * 0.12, a1: 0.8, o0: 0, o1: 0, ln: -0.08, ht: Math.sin(t * 0.5) * 0.5, hd: -0.1 }, Math.min(1, dt * 8));
    },
  });

  const { P, O } = LIFE.bag.draw;
  LIFE.bag.ITEMS.cendol = { id: 'cendol', n: 'Cendol', m: 'Cendol', k: 'food', en: 22, keep: 1, c1: 150, i: P('M9 12h22l-4 24H13z', '#e9f3f6') + P('M11 22h18l-2 13H13z', '#e9dcc0') + O(16, 26, 1.6, '#4f8a3c') + O(22, 28, 1.6, '#4f8a3c') + O(24, 24, 1.6, '#4f8a3c') + O(18, 31, 1.6, '#4f8a3c') + P('M11 14h18l-1 5H12z', '#6b3b1c') + O(20, 11, 8, '#ffffff', 5) };
}
