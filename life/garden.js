'use strict';
// Food from around the house: four plants to water and pick, a crab pot on a rope, a rack to dry fish in the sun,
// a charcoal grill, and coconuts that float down the river.
{
  const PLANTS = [
      { id: 'cili', n: 'chillies', z: 11.9, get: 3 },
      { id: 'serai', n: 'lemongrass', z: 13.4, get: 2 },
      { id: 'sayur', n: 'kangkong', z: 14.9, get: 2 },
      { id: 'daun', n: 'banana leaves', z: 16.4, get: 3 },
    ],
    X = -10.25,
    hours = (h) => ((h = Math.max(1, Math.ceil(h))), h == 1 ? '1 hour' : `${h} hours`),
    TRAP = 8, // hours until there is something in the crab pot
    SUN = 7; // hours of sun to dry a fish

  LIFE.add('garden', {
    PLANTS,
    TRAP,
    SUN,
    plan() {
      const H = LIFE.house,
        f = H.f;
      for (const p of PLANTS) f.wall(X, p.z, 0.32, 0.55, H.F - 0.1, H.F + 0.6, { thin: 1 });
      f.wall(6.3, 25.35, 0.42, 0.3, H.F - 0.1, H.F + 0.85, { thin: 1 });
    },
    build() {
      const { T, kit, cyl, ball, box } = LIFE.k,
        H = LIFE.house,
        F = H.F,
        k = kit(H.g),
        bar = cyl(0.5, 0.5, 1, 8),
        leaf = new T.SphereGeometry(1, 7, 5),
        group = (x, y, z, f) => {
          const g = new T.Group(),
            q = kit(g);
          f(q);
          q.end();
          g.position.set(x, y, z);
          H.g.add(g);
          H.moving.push(g);
          return g;
        };
      // boxes with earth
      for (const p of PLANTS) {
        k.b(H.wood, '#8d6540', X, F, p.z, 0.6, 0.42, 1.06);
        k.b(H.wood, '#4a3322', X, F + 0.4, p.z, 0.52, 0.04, 0.98);
      }
      // plants, drawn full grown and made smaller while they grow
      const R = (n) => ((Math.sin(n * 127.1) * 43758.5) % 1 + 1) % 1;
      this.grown = [
        (q) => {
          for (let i = 0; i < 3; i++) {
            const z = -0.32 + i * 0.32;
            q.a(H.wood, bar, '#5f7a3a', 0, 0.2, z, 0.03, 0.42, 0.03);
            for (let j = 0; j < 7; j++) q.a(H.cloth, leaf, j % 2 ? '#4f8a3c' : '#5f9a44', Math.cos(j * 2.4) * 0.13, 0.26 + R(i * 9 + j) * 0.24, z + Math.sin(j * 2.4) * 0.12, 0.09, 0.025, 0.045, 0, j, 0.4);
          }
        },
        (q) => {
          for (let i = 0; i < 16; i++) q.a(H.cloth, box, i % 2 ? '#9ab85a' : '#b4cc74', Math.cos(i * 2.4) * 0.1, 0.36, -0.36 + (i / 15) * 0.72, 0.018, 0.75, 0.03, Math.sin(i * 1.7) * 0.28, i, Math.cos(i * 1.3) * 0.28);
        },
        (q) => {
          for (let i = 0; i < 22; i++) q.a(H.cloth, leaf, i % 3 ? '#57a548' : '#3f8f3c', -0.16 + R(i) * 0.32, 0.08 + R(i + 40) * 0.2, -0.42 + R(i + 80) * 0.84, 0.07, 0.02, 0.035, R(i) * 0.6, i, 0.3);
        },
        (q) => {
          q.a(H.wood, bar, '#8fae5a', 0, 0.42, 0, 0.13, 0.9, 0.13);
          for (let i = 0; i < 7; i++) q.a(H.cloth, leaf, i % 2 ? '#4f9a3c' : '#6bb04a', Math.cos(i * 0.9) * 0.34, 0.98 + (i % 2) * 0.12, Math.sin(i * 0.9) * 0.34, 0.42, 0.02, 0.14, 0, -i * 0.9, i % 2 ? -0.35 : 0.15);
        },
      ].map((f, i) => group(X, F + 0.42, PLANTS[i].z, f));
      // chillies show when they are ripe
      this.ripe = group(X, F + 0.42, PLANTS[0].z, (q) => {
        for (let i = 0; i < 9; i++) q.a(H.shiny, ball, '#d2402a', Math.cos(i * 2.1) * 0.15, 0.22 + R(i + 3) * 0.18, -0.38 + (i / 8) * 0.76, 0.014, 0.05, 0.014, 0.2);
      });
      // watering can
      k.a(H.shiny, cyl(0.12, 0.14, 0.26, 12), '#2a78b8', X + 0.55, F + 0.13, 10.95);
      k.a(H.shiny, bar, '#2a78b8', X + 0.76, F + 0.2, 10.95, 0.03, 0.34, 0.03, 0, 0, -0.9);
      k.a(H.shiny, new T.TorusGeometry(0.1, 0.012, 6, 14), '#2a78b8', X + 0.42, F + 0.24, 10.95);
      // the grill: half a drum on legs
      k.a(H.shiny, new T.CylinderGeometry(0.28, 0.28, 0.8, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2), '#2b2f31', 6.3, F + 0.78, 25.35);
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.a(H.shiny, bar, '#4b4f52', 6.3 + a * 0.32, F + 0.3, 25.35 + b * 0.15, 0.03, 0.62, 0.03);
      for (let i = 0; i < 12; i++) k.b(H.shiny, '#8b8f90', 6.3 - 0.36 + i * 0.0655, F + 0.79, 25.35, 0.012, 0.012, 0.52);
      const cm = (this.coal = new T.MeshBasicMaterial({ color: 0x2a1410 }));
      this.coals = new T.Mesh(new T.BoxGeometry(0.72, 0.03, 0.46), cm);
      this.coals.position.set(6.3, F + 0.74, 25.35);
      H.g.add(this.coals);
      H.moving.push(this.coals);
      // the crab pot: a cage on the landing, or only its rope while it is down
      const L = H.LD;
      this.cage = group(L.x0 + 0.42, L.y, 35.3, (q) => {
        for (const y of [0.02, 0.3]) for (const s of [-1, 1]) {
          q.b(H.wood, '#8d6540', s * 0.24, y, 0, 0.025, 0.025, 0.62);
          q.b(H.wood, '#8d6540', 0, y, s * 0.3, 0.5, 0.025, 0.025);
        }
        for (let i = 0; i < 9; i++) for (const s of [-1, 1]) q.b(H.wood, '#a87a4c', s * 0.24, 0.02, -0.3 + i * 0.075, 0.012, 0.3, 0.012);
        for (let i = 0; i < 7; i++) for (const s of [-1, 1]) q.b(H.wood, '#a87a4c', -0.24 + i * 0.08, 0.02, s * 0.3, 0.012, 0.3, 0.012);
        for (let i = 0; i < 7; i++) q.b(H.wood, '#a87a4c', -0.24 + i * 0.08, 0.31, 0, 0.012, 0.012, 0.6);
      });
      k.a(H.wood, bar, '#5b3d27', L.x0 + 0.1, L.y + 0.3, 35.72, 0.1, 0.7, 0.1);
      this.rope = group(L.x0 - 0.02, L.y - 0.7, 35.72, (q) => q.a(H.cloth, bar, '#e6d6a8', 0, 0, 0.12, 0.03, 2.4, 0.03, 0.08));
      // fish on the drying rack
      this.dry = group(-9.6, F + 0.8, 20.5, (q) => {
        for (let i = 0; i < 4; i++) {
          const x = -0.24 + (i % 2) * 0.48,
            z = -0.5 + (i >> 1) * 1;
          q.a(H.shiny, ball, '#c9a26a', x, 0.03, z, 0.09, 0.022, 0.24);
          q.a(H.shiny, new T.ConeGeometry(0.07, 0.14, 4).rotateX(Math.PI / 2), '#b08a5a', x, 0.03, z - 0.27, 1, 0.25, 1);
        }
      });
      k.end();
      // coconuts on the river
      this.nuts = [0, 1, 2].map(() => {
        const g = new T.Group(),
          q = kit(g);
        q.a(H.shiny, ball, '#6aa544', 0, 0, 0, 0.17, 0.16, 0.2);
        q.a(H.shiny, ball, '#8a5a34', 0, 0.02, 0.17, 0.06, 0.06, 0.05);
        q.end();
        g.visible = false;
        return { g, t: 2, on: 0 };
      });
    },
    ready() {
      const H = LIFE.house,
        A = LIFE.interact,
        P = LIFE.player,
        B = LIFE.bag,
        s = () => LIFE.save.s,
        { G } = LIFE.k,
        put = (u, v, y, r, label, use) => {
          const p = H.at(u, v);
          A.thing({ x: p[0], y, z: p[1], r, label, use });
        };
      for (const n of this.nuts) LIFE.group.add(n.g);
      PLANTS.forEach((p, i) =>
        put(X, p.z, H.F, 1.35, () => (s().pots[i].g == 3 ? `Pick ${p.n}` : s().pots[i].w == s().day ? `Look at the ${p.n}` : `Water the ${p.n}`), () => {
          const q = s().pots[i];
          if (q.g < 3 && q.w == s().day) return G.say(q.g == 2 ? 'Watered. Ready to pick tomorrow' : `Watered. Ready in ${3 - q.g} days, with water every day`, 3);
          if (q.g == 3) {
            if (!B.room('bag', p.id)) return G.say('Your bag is full', 2);
            return P.do('pick', 1.1, () => {
              const left = B.add('bag', p.id, p.get);
              q.g = 0;
              q.w = 0;
              G.ding([600, 800], 0.05);
              G.say(`${p.get - left} × ${LIFE.dishes.name(p.id).toLowerCase()}`, 2);
              LIFE.emit('picked', p.id);
              LIFE.save.soon();
            });
          }
          P.do('water', 1.7, () => {
            q.w = s().day;
            G.say(q.g == 2 ? 'Ready to pick tomorrow' : 'It will grow overnight', 2);
            LIFE.save.soon();
          });
          LIFE.noise(1.3, 1700, 0.045);
        }),
      );
      put(6.3, 25.2, H.F, 1.35, () => 'Cook on the grill', () => LIFE.panel.show('grill'));
      const L = H.LD;
      put(L.x0 + 0.35, 35.45, L.y, 1.3, () => (s().trap ? (this.full() ? 'Pull up the crab pot' : `Crab pot: ${hours(TRAP - (LIFE.clock.now - s().trap))} to go`) : 'Lower the crab pot'), () => this.crab());
      put(-9.6, 20.5, H.F, 1.75, () => (s().rack ? (s().rack.wet > 0.6 ? 'Take the wet fish off the rack' : s().rack.sun >= SUN ? 'Take the dried fish' : `Fish on the rack: ${hours(SUN - s().rack.sun)} of sun to go`) : LIFE.dishes.find('@fish') ? 'Lay fish out to dry' : null), () => this.lay());

      LIFE.on('day', (day) => {
        // what was watered yesterday, by you or by the rain, has grown
        const rain = LIFE.clock.forecast(day - 1).some((k, i) => i && LIFE.clock.KIND[k].wet);
        for (const q of s().pots) if (q.g < 3 && (rain || q.w == day - 1)) q.g++;
      });
      LIFE.on('time', () => {
        const r = s().rack,
          h = s().h;
        if (!r) return;
        const K = LIFE.clock.KIND[LIFE.clock.kind()],
          dt = Math.max(0, Math.min(0.5, LIFE.clock.now - (this.last ?? LIFE.clock.now)));
        if (K.wet && s().set.rain) r.wet += dt;
        else if (h > 7 && h < 18.5) r.sun += dt * (K.grey > 0.3 ? 0.7 : 1);
      });
      LIFE.on('time', () => (this.last = LIFE.clock.now));
    },
    full: () => LIFE.clock.now - LIFE.save.s.trap >= TRAP,
    crab() {
      const s = LIFE.save.s,
        { G } = LIFE.k,
        P = LIFE.player,
        B = LIFE.bag;
      if (!s.trap) {
        if (!B.have('umpan')) return G.say('It needs bait. The Marketplace sells shrimp bait', 3);
        return P.do('lift', 1, () => {
          B.use('umpan');
          s.trap = LIFE.clock.now;
          G.splash(...LIFE.house.at(LIFE.house.LD.x0 - 0.3, 35.9), 0.6);
          G.say('Come back in the evening, or tomorrow', 3);
          LIFE.save.soon();
        });
      }
      if (!this.full()) {
        const n = Math.max(1, Math.ceil(TRAP - (LIFE.clock.now - s.trap)));
        return G.say(`Nothing yet. Give it another ${n == 1 ? 'hour' : n + ' hours'}`, 3);
      }
      if (B.room('bag', 'ketam') < 3 || B.list('bag').length > B.CAP.bag - 2) return G.say('Make room for two things in your bag first', 3);
      P.do('lift', 1.2, () => {
        const r = LIFE.clock.hash(Math.floor(s.trap * 10), s.id % 997),
          n = r < 0.45 ? 1 : r < 0.85 ? 2 : 3,
          u = r > 0.3 && r < 0.6 ? 2 : 0;
        s.trap = 0;
        B.add('bag', 'ketam', n);
        if (u) B.add('bag', 'udang', u);
        G.splash(...LIFE.house.at(LIFE.house.LD.x0 - 0.3, 35.9), 0.4);
        G.ding([523, 659, 784], 0.06);
        G.say(`${n} mud crab${n > 1 ? 's' : ''}${u ? `, and ${u} river prawns` : ''}!`, 3.5);
        LIFE.dishes.learn('ketamcili');
        if (u) LIFE.dishes.learn('sambaludang');
        LIFE.emit('crab', n);
        LIFE.save.soon();
      });
    },
    lay() {
      const s = LIFE.save.s,
        { G } = LIFE.k,
        B = LIFE.bag,
        r = s.rack;
      if (!r) {
        const id = LIFE.dishes.find('@fish');
        return LIFE.player.do('pick', 1.2, () => {
          const n = Math.min(4, B.have(id));
          B.use(id, n);
          s.rack = { id, n, sun: 0, wet: 0 };
          const f = LIFE.clock.forecast(s.day)
            .slice(Math.floor(s.h / 6))
            .some((k) => LIFE.clock.KIND[k].wet);
          G.say(f ? 'Rain is coming today. Take it in before that' : `${n} ${LIFE.dishes.name(id).toLowerCase()} in the sun. ${SUN} hours will do`, 4);
          LIFE.save.soon();
        });
      }
      const out = r.wet > 0.6 ? 'basi' : r.sun >= SUN ? 'masin' : r.id;
      if (!B.room('bag', out)) return G.say('Your bag is full', 2);
      LIFE.player.do('pick', 1.1, () => {
        const left = B.add('bag', out, r.n, out == r.id ? s.day - 1 : s.day);
        s.rack = left ? { ...r, n: left } : null;
        G.say(out == 'masin' ? `Salted fish, dry and golden: ${r.n - left}` : out == 'basi' ? 'The rain has spoiled it' : 'Not dry yet, but still good to cook', 3);
        if (out == 'masin') {
          G.ding([600, 800, 1000], 0.05);
          LIFE.emit('dried', r.n - left);
        }
        LIFE.save.soon();
      });
    },
    step(dt, t) {
      // coconuts drift near the boat, or a swimmer
      const { G, room, waveH } = LIFE.k,
        p = LIFE.at || G,
        wet = LIFE.mode == 'boat' || LIFE.player.st == 'swim';
      for (const n of this.nuts) {
        n.t -= dt;
        const d = Math.hypot(n.x - p.x, n.z - p.z);
        if (n.on && d > 170) n.on = 0;
        if (!n.on && n.t < 0) {
          n.t = 4;
          if (!LIFE.clock.live || LIFE.mode != 'boat') continue;
          const a = G.a + (LIFE.rnd() - 0.5) * 1.6,
            r = 55 + LIFE.rnd() * 70,
            x = G.x + Math.cos(a) * r,
            z = G.z - Math.sin(a) * r;
          if (room(x, z) > 3.5 && LIFE.fishing.wet(x, z)) Object.assign(n, { on: 1, x, z, w: LIFE.rnd() * 6 });
        }
        n.g.visible = !!n.on;
        if (!n.on) continue;
        n.x += Math.sin(t * 0.2 + n.w) * 0.06 * dt;
        n.g.position.set(n.x, waveH(n.x, n.z) + 0.03, n.z);
        n.g.rotation.set(Math.sin(t * 1.3 + n.w) * 0.3, n.w + t * 0.1, Math.cos(t * 1.1 + n.w) * 0.3);
        if (wet && d < (LIFE.mode == 'boat' ? 3.6 : 1)) {
          n.on = 0;
          n.t = 25 + LIFE.rnd() * 40;
          if (LIFE.bag.add('bag', 'kelapa', 1)) G.say('A coconut! But your bag is full', 2);
          else {
            G.say('A young coconut, straight from the river', 2.4);
            G.ding([700, 940], 0.06);
            LIFE.emit('picked', 'kelapa');
          }
          LIFE.noise(0.15, 700, 0.09);
        }
      }
    },
    tick(dt, t) {
      if (!this.grown || !LIFE.k.SV.life) return;
      const s = LIFE.save.s;
      s.pots.forEach((q, i) => {
        const g = this.grown[i],
          to = [0.28, 0.5, 0.76, 1][q.g];
        g.scale.setScalar(g.scale.x + (to - g.scale.x) * Math.min(1, dt * 3));
      });
      this.ripe.visible = s.pots[0].g == 3;
      this.cage.visible = !s.trap;
      this.rope.visible = !!s.trap;
      this.dry.visible = !!s.rack;
      const c = LIFE.home.coals ? 0.75 + Math.sin(t * 9) * 0.12 : 0;
      this.glow = (this.glow || 0) + (c - (this.glow || 0)) * Math.min(1, dt * 3);
      this.coal.color.setRGB(0.05 + this.glow * 1.6, 0.03 + this.glow * 0.42, 0.02 + this.glow * 0.06);
    },
    reset() {
      this.last = null;
      for (const n of this.nuts || []) {
        n.on = 0;
        n.g.visible = false;
      }
    },
  });
}
