'use strict';
// Cats. Strays sit at some of the jetties and have to learn to trust you; a cat that is yours lives in the house by itself:
// it eats, drinks, plays, sleeps, watches the river, and comes when you are home.
{
  const COATS = {
      oren: { n: 'Ginger', a: '#d98a3d', b: '#f3d9b0', s: '#b5682a' },
      hitam: { n: 'Black', a: '#2a2628', b: '#3a3436', s: '#1a1718' },
      kelabu: { n: 'Grey tabby', a: '#8a8f92', b: '#d9dcd8', s: '#5a5f63' },
      putih: { n: 'White with patches', a: '#f0ece2', b: '#ffffff', s: '#c98a45' },
      belang: { n: 'Tortoiseshell', a: '#5a4030', b: '#e9dcc4', s: '#d98a3d' },
    },
    // where strays are, by the name of the jetty; the first one comes to the house by itself
    STRAYS = [
      { id: 'oren', at: null },
      { id: 'hitam', at: 'Tamoi' },
      { id: 'kelabu', at: 'Setia' },
      { id: 'putih', at: 'Saba' },
      { id: 'belang', at: 'Police station' },
    ],
    NAMES = ['Comot', 'Oren', 'Tompok', 'Manja', 'Belang', 'Si Hitam', 'Kuning', 'Bulan', 'Santan', 'Keropok', 'Gula', 'Tahai'],
    MOST = 3,
    // places in the house's own metres, and which of them join. The two outside doors have a cat flap
    AT = {
      a: [1.2, 23.6], b: [-2.8, 23.4], c: [-6.4, 23.3], d: [3.4, 23.1], e: [4.6, 21.9], f: [5.7, 21.7], g: [1.2, 24.9],
      fo: [0.85, 21.8], fi: [0.85, 20.1], l1: [0.1, 19.9], l2: [-1.55, 19.8], l3: [-1.55, 17], l4: [1.4, 16.6],
      k1: [1.7, 15], k2: [3.4, 14.6], k3: [0.1, 13.6], k4: [4.05, 14.4], bi: [4.05, 11.8], bo: [4.05, 10.2],
      p1: [4.05, 9.3], p2: [0, 9.3], p3: [-8.9, 9.6], p4: [-8.9, 14], p5: [-8.4, 18], p6: [-8.7, 23.2], p7: [-8.2, 25.9], p8: [-3, 25.9], p9: [1.2, 26], p10: [5, 26.1], p11: [7.3, 26.3], p12: [6.7, 20.5], p13: [6.9, 14], p14: [7.6, 9.4],
      s1: [1.2, 27.2], s2: [1.2, 31.2], s3: [1.2, 33.4], s4: [-1, 34.6], s5: [3, 35.2],
    },
    WAY = 'a-b b-c a-d d-e e-f f-p12 a-g g-p9 a-fo fo-fi fi-l1 l1-l2 l2-l3 l3-l4 fi-l4 l4-k1 k1-k2 k1-k3 k2-k4 k2-bi bi-bo bo-p1 p1-p2 p2-p3 p3-p4 p4-p5 p5-p6 p6-p7 p7-p8 p8-p9 p9-p10 p10-p11 p11-p12 p12-p13 p13-p14 p14-p1 p9-s1 s1-s2 s2-s3 s3-s4 s3-s5',
    REST = { sofa: ['l2', -2.38, 19, 0.44, 0], bed: ['l3', -2.45, 16.25, 0.1, 0.8], rug: ['l1', 0.6, 18.9, 0.02, 1.2], sun: ['p7', -7.6, 26.2, 0, 2.4], river: ['s5', 3.3, 35.5, 0, -1.57], porch: ['b', -3.3, 22.4, 0, -1.57] },
    BOWL = { food: [4.55, 14.75], water: [4.55, 14.2] };
  const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)),
    join = {};
  for (const e of WAY.split(' ')) {
    const [a, b] = e.split('-');
    (join[a] ??= []).push(b);
    (join[b] ??= []).push(a);
  }

  LIFE.add('cats', {
    COATS,
    NAMES,
    MOST,
    BOWL,
    here: [], // figures at home, one for each cat that is yours
    get list() {
      return LIFE.save.s.cats;
    },

    // ---- the figure: body, head, tail in two parts, four legs
    make(id) {
      const { T, fuse, ball, cyl, box } = LIFE.k,
        c = COATS[id],
        M = LIFE.player.skin,
        root = new T.Group(),
        m = (par, x, y, z, l) => {
          const o = new T.Mesh(fuse(l), M);
          o.position.set(x, y, z);
          o.castShadow = false;
          par.add(o);
          return o;
        },
        body = new T.Group();
      root.add(body);
      body.position.y = 0.19;
      const spots = [];
      if (id == 'putih' || id == 'belang') spots.push([ball, c.s, -0.06, 0.035, 0.03, 0.07, 0.045, 0.05], [ball, id == 'belang' ? '#2a2628' : c.s, 0.05, 0.045, -0.025, 0.05, 0.035, 0.04]);
      else for (let i = 0; i < 4; i++) spots.push([ball, c.s, -0.1 + i * 0.06, 0.028, 0, 0.012, 0.055, 0.06]);
      m(body, 0, 0, 0, [[ball, c.a, 0, 0, 0, 0.18, 0.078, 0.072], [ball, c.a, 0.09, 0.005, 0, 0.09, 0.08, 0.07], [ball, c.a, -0.1, 0.005, 0, 0.085, 0.082, 0.074], [ball, c.b, 0.1, -0.03, 0, 0.085, 0.055, 0.055], ...spots]);
      const ears = [];
      for (const s of [1, -1]) {
        ears.push([new T.ConeGeometry(0.028, 0.055, 4), c.a, 0.005, 0.075, s * 0.036, 1, 1, 0.6, 0, 0, s * 0], [ball, '#fff', 0.05, 0.022, s * 0.026, 0.016, 0.018, 0.014], [ball, id == 'hitam' ? '#d9a92f' : '#5f8a3c', 0.058, 0.022, s * 0.027, 0.011, 0.014, 0.01], [ball, '#111', 0.066, 0.022, s * 0.027, 0.005, 0.011, 0.005]);
        for (const y of [-0.012, -0.022]) ears.push([box, '#f4f1ea', 0.062, y, s * 0.05, 0.004, 0.002, 0.06, s * 0.1, 0, 0]);
      }
      const head = m(body, 0.185, 0.075, 0, [[ball, c.a, 0, 0, 0, 0.062, 0.058, 0.06], [ball, c.b, 0.045, -0.018, 0, 0.028, 0.022, 0.032], [ball, '#d98a8a', 0.071, -0.008, 0, 0.007, 0.006, 0.008], ...ears]),
        tail = new T.Group(),
        tip = new T.Group();
      tail.position.set(-0.17, 0.03, 0);
      body.add(tail);
      m(tail, 0, 0, 0, [[cyl(0.017, 0.021, 0.17, 7), c.a, 0, 0.085, 0]]);
      tip.position.y = 0.165;
      tail.add(tip);
      m(tip, 0, 0, 0, [[cyl(0.012, 0.017, 0.14, 7), id == 'putih' ? c.s : c.a, 0, 0.07, 0], [ball, id == 'oren' ? c.b : c.s, 0, 0.14, 0, 0.013, 0.016, 0.013]]);
      const legs = [
        [0.11, 1],
        [0.11, -1],
        [-0.11, 1],
        [-0.11, -1],
      ].map(([x, s]) => m(body, x, -0.03, s * 0.042, [[cyl(0.018, 0.016, 0.15, 7), c.a, 0, -0.075, 0], [ball, id == 'hitam' ? c.a : c.b, 0.01, -0.15, 0, 0.024, 0.014, 0.019]]));
      root.visible = false;
      LIFE.group.add(root);
      return { root, body, head, tail, tip, legs, w: LIFE.rnd() * 9, q: {} };
    },
    // how it holds itself: sit, lie, sleep, eat, walk, leap, stand. v: speed
    pose(f, how, v, dt, t) {
      const k = Math.min(1, dt * 9),
        q = f.q,
        to = { p: 0, y: 0.19, hp: 0, hy: Math.sin(t * 0.4 + f.w) * 0.35, tz: 0.9, fl: 0, bl: 0, r: 0 };
      if (how == 'sit') Object.assign(to, { p: 0.62, y: 0.17, hp: -0.55, tz: 1.75, fl: -0.62, bl: 0.85 });
      else if (how == 'lie') Object.assign(to, { y: 0.085, tz: 1.5, fl: 1.35, bl: -1.3 });
      else if (how == 'sleep') Object.assign(to, { y: 0.08, hp: -0.75, hy: 0.9, tz: 1.5, fl: 1.35, bl: -1.3 });
      else if (how == 'eat') Object.assign(to, { p: -0.2, y: 0.18, hp: -0.95 + Math.sin(t * 9) * 0.1, hy: 0, tz: 0.7 });
      else if (how == 'rub') Object.assign(to, { hp: 0.2, hy: Math.sin(t * 3) * 0.7, tz: 0.05, r: Math.sin(t * 3) * 0.12 });
      else if (how == 'leap') Object.assign(to, { p: 0.5, y: 0.2, fl: 1.1, bl: -0.7, tz: 1.2 });
      else if (v > 0.1) Object.assign(to, { tz: 0.35, hy: 0 });
      for (const n in to) q[n] = q[n] == null ? to[n] : q[n] + (to[n] - q[n]) * k;
      f.w += dt * (v > 0.1 ? v * 11 : 0);
      const s = v > 0.1 && how != 'leap' ? 0.55 : 0;
      f.body.position.y = q.y + (s ? Math.abs(Math.sin(f.w)) * 0.006 : 0);
      f.body.rotation.set(q.r, 0, q.p);
      f.head.rotation.set(0, q.hy, q.hp);
      f.tail.rotation.set(Math.sin(t * (how == 'rub' ? 3 : 1.4) + f.w * 0.1) * 0.3, 0, q.tz);
      f.tip.rotation.set(Math.sin(t * 1.9 + 1) * 0.5, 0, how == 'sleep' || how == 'lie' ? 0.9 : -0.35);
      if (how == 'sleep' || how == 'lie') f.tail.rotation.y = 0.9;
      f.legs.forEach((l, i) => {
        l.rotation.z = (i < 2 ? q.fl : q.bl) + Math.sin(f.w + (i == 0 || i == 3 ? 0 : Math.PI)) * s;
      });
      f.root.scale.setScalar(how == 'sleep' ? 1 + Math.sin(t * 1.6 + f.w) * 0.012 : 1);
    },

    build() {
      const { T, kit, cyl } = LIFE.k,
        H = LIFE.house,
        k = kit(H.inn),
        Y = H.Y,
        thing = (f) => {
          const g = new T.Group(),
            q = kit(g);
          f(q);
          q.end();
          H.inn.add(g);
          H.moving.push(g);
          return g;
        };
      for (const [n, c] of [
        ['food', '#d2402a'],
        ['water', '#2a78b8'],
      ])
        k.a(H.shiny, cyl(0.11, 0.13, 0.05, 16), c, BOWL[n][0], Y + 0.03, BOWL[n][1]);
      k.end();
      this.fill = [
        thing((q) => q.a(H.wood, cyl(0.09, 0.09, 0.03, 14), '#8a5a34', BOWL.food[0], Y + 0.055, BOWL.food[1])),
        thing((q) => q.a(H.shiny, cyl(0.09, 0.09, 0.012, 14), '#7fc4e8', BOWL.water[0], Y + 0.055, BOWL.water[1])),
      ];
      // a bed, a ball and a feather on a stick, when they have been bought
      this.set = {
        tilam: thing((q) => {
          q.a(H.cloth, new T.TorusGeometry(0.24, 0.075, 8, 20).rotateX(Math.PI / 2), '#2a78b8', -2.45, Y + 0.08, 16.25);
          q.a(H.cloth, cyl(0.22, 0.22, 0.05, 18), '#f3d9a4', -2.45, Y + 0.05, 16.25);
        }),
        bola: thing((q) => q.a(H.shiny, LIFE.k.ball, '#d2402a', 0, 0, 0, 0.06)),
        bulu: thing((q) => {
          q.a(H.wood, cyl(0.007, 0.007, 0.7, 6), '#c79a5e', -1.75, Y + 0.02, 16.2, 1, 1, 1, Math.PI / 2, 0.5);
          for (let i = 0; i < 3; i++) q.a(H.cloth, LIFE.k.ball, ['#d2402a', '#ffc72e', '#2a78b8'][i], -1.56 + i * 0.03, Y + 0.03, 16.52 + i * 0.03, 0.03, 0.012, 0.07);
        }),
      };
      this.ball = { x: -1.3, z: 16.4, y: Y + 0.06, vx: 0, vz: 0 };
    },
    ready() {
      const P = LIFE.player,
        A = LIFE.interact,
        H = LIFE.house,
        s = () => LIFE.save.s,
        put = (n, label, use) => {
          const p = H.at(...BOWL[n]);
          A.thing({ x: p[0], y: H.Y, z: p[1], r: 1.05, label, use });
        };
      put('food', () => (this.list.length ? (s().bowl.food > 1 ? 'Call the cats' : 'Fill the food bowl') : null), () => {
        if (s().bowl.food > 1) {
          this.meow(0.8);
          for (const f of this.here) if (!f.busy && !(f.c.away > 0)) this.go(f, 'k4', () => ((f.how = 'sit'), (f.t = 9)));
          return LIFE.k.G.say(this.here.length > 1 ? 'Psst, psst! They come running' : `Psst, psst! ${this.here[0]?.c.n || 'Nobody'} comes running`, 2.5);
        }
        const id = LIFE.bag.have('makanan') ? 'makanan' : LIFE.dishes.find('@fish');
        if (!id) return LIFE.k.G.say('You need cat food or a fish', 2.5);
        P.do('pick', 1, () => {
          LIFE.bag.use(id);
          s().bowl.food = Math.min(4, s().bowl.food + (id == 'makanan' ? 2 : 3));
          LIFE.noise(0.3, 2600, 0.06);
          LIFE.emit('fed');
          LIFE.emit('bowls', 0);
          LIFE.save.soon();
        });
      });
      put('water', () => (this.list.length ? (s().bowl.water > 1 ? null : 'Fill the water bowl') : null), () =>
        P.do('pick', 1, () => {
          s().bowl.water = 4;
          LIFE.noise(0.5, 1800, 0.05);
          LIFE.emit('watered');
          LIFE.emit('bowls', 0);
          LIFE.save.soon();
        }),
      );
      // strays at the jetties
      this.wild = STRAYS.map((q) => ({ ...q, f: this.make(q.id), p: null }));
      LIFE.on('time', () => this.live());
      LIFE.on('day', (d) => {
        if (d == 2 && !this.list.length && LIFE.save.s.did.hello) LIFE.people.later(20, () => LIFE.people.msg('nini', 'There is a ginger cat on your landing every morning now. It must smell your cooking. Be kind to it, and it will stay.', 'cat'));
      });
    },
    // the needs go down with the hours; bowls are used when nobody looks
    live() {
      const s = LIFE.save.s,
        now = LIFE.clock.now,
        dt = Math.min(2, Math.max(0, now - (this.last ?? now)));
      this.last = now;
      for (const c of s.cats) {
        if (c.away && now >= c.away) {
          c.away = 0;
          LIFE.phone.note(null, `${c.n} found the way to your house`);
        }
        c.food = Math.max(0, c.food - dt * 4.5);
        c.water = Math.max(0, c.water - dt * 5.5);
        c.fun = Math.max(0, c.fun - dt * (s.furn.some((d) => d.id == 'menara') ? 1.1 : 3.2));
        if (c.food < 45 && s.bowl.food > 0 && !this.near) this.sup(c, 'food');
        if (c.water < 45 && s.bowl.water > 0 && !this.near) this.sup(c, 'water');
        const low = Math.min(c.food, c.water);
        c.love = Math.max(5, Math.min(100, c.love + dt * (low < 15 ? -1.2 : c.fun < 15 ? -0.6 : low > 45 ? 0.25 : 0)));
      }
    },
    sup(c, what) {
      const s = LIFE.save.s;
      s.bowl[what] = Math.max(0, s.bowl[what] - 1);
      c[what] = Math.min(100, c[what] + 60);
    },

    // ---- sounds
    meow(k = 1) {
      const { G } = LIFE.k,
        a = G.ac;
      if (!a || G.mute) return;
      const o = a.createOscillator(),
        f = a.createBiquadFilter(),
        g = a.createGain(),
        t = a.currentTime,
        p = 520 * k * (0.92 + LIFE.rnd() * 0.16);
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(p * 0.8, t);
      o.frequency.linearRampToValueAtTime(p * 1.35, t + 0.14);
      o.frequency.linearRampToValueAtTime(p * 0.72, t + 0.48);
      f.type = 'bandpass';
      f.Q.value = 3;
      f.frequency.setValueAtTime(900, t);
      f.frequency.linearRampToValueAtTime(1900, t + 0.16);
      f.frequency.linearRampToValueAtTime(700, t + 0.48);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.5);
      o.connect(f).connect(g).connect(a.destination);
      o.start(t);
      o.stop(t + 0.52);
    },
    purr() {
      for (let i = 0; i < 7; i++) LIFE.people.later(i * 0.11, () => LIFE.noise(0.09, i % 2 ? 95 : 75, 0.16));
    },

    // ---- what you can do with a cat. c: one of yours, w: a stray
    menu(o) {
      LIFE.panel.show('cat', o);
    },
    mood(c) {
      const s = LIFE.save.s;
      if (c.food < 22) return s.bowl.food ? 'Hungry, and on its way to the bowl.' : 'Hungry. The bowl in the kitchen is empty!';
      if (c.water < 22) return s.bowl.water ? 'Thirsty, and on its way to the bowl.' : 'Thirsty. The water bowl is empty!';
      if (c.fun < 25) return 'Bored. It looks at everything that could fall off a table.';
      if (c.sleep > 0.7) return 'Sleepy.';
      return c.love > 80 ? 'It follows you with its eyes, and purrs before you touch it.' : c.love > 45 ? 'Content.' : 'It is still getting used to the house, and to you.';
    },
    name(c, n) {
      c.n = n.trim().slice(0, 14) || c.n;
      LIFE.save.soon();
    },
    // from your hand
    hand(c, f, id) {
      LIFE.player.do('pick', 1.1, () => {
        LIFE.bag.use(id);
        c.food = Math.min(100, c.food + 50);
        c.love = Math.min(100, c.love + 3);
        f.busy = { how: 'eat', t: 4 };
        LIFE.k.G.say(`${c.n} eats out of your hand`, 2.2);
        LIFE.emit('fed');
        LIFE.save.soon();
      });
    },
    pet(c, f) {
      LIFE.player.do('pet', 2.2, () => {
        const day = LIFE.save.s.day,
          n = c.pet == day ? (c.pets = (c.pets || 0) + 1) : ((c.pet = day), (c.pets = 1));
        c.love = Math.min(100, c.love + (n < 4 ? 4 : 0.5));
        c.fun = Math.min(100, c.fun + 6);
        const e = n == 1 ? LIFE.energy.add(4) : 0;
        LIFE.k.G.say(n == 1 ? `${c.n} purrs${e ? `. +${e} energy` : ''}` : n < 5 ? `${c.n} leans against your hand` : `${c.n} has had enough for today`, 2.5);
        LIFE.emit('petted');
        LIFE.save.soon();
      });
      f.busy = { how: 'rub', t: 2.4 };
      this.purr();
    },
    play(c, f, toy) {
      const P = LIFE.player;
      if (c.sleep > 0.5 && c.love < 30) return LIFE.k.G.say(`${c.n} opens one eye, and closes it again`, 2.5);
      if (toy == 'bola') {
        const a = P.a + (LIFE.rnd() - 0.5) * 0.6;
        Object.assign(this.ball, { x: P.x, z: P.z, y: P.y + 0.5, vx: Math.cos(a) * 3.2, vz: -Math.sin(a) * 3.2, vy: 1.6, on: 1, t: 0 });
        f.busy = { how: 'chase', t: 6 };
        P.do('throw', 0.7);
      } else {
        f.busy = { how: 'feather', t: 4.5 };
        P.do('feather', 4.2);
      }
      LIFE.people.later(toy == 'bola' ? 5 : 4.4, () => {
        c.fun = Math.min(100, c.fun + 34);
        c.love = Math.min(100, c.love + 3);
        c.sleep = Math.min(1, (c.sleep || 0) + 0.2);
        LIFE.k.G.say(`${c.n} had a wonderful time`, 2.2);
        this.meow(1.2);
        LIFE.emit('played');
        LIFE.save.soon();
      });
    },
    // win the trust of a stray, then give it a home
    feed(w, id) {
      const s = LIFE.save.s,
        t = (s.trust[w.id] = (s.trust[w.id] || 0) + 1);
      LIFE.player.do('pick', 1.1, () => {
        LIFE.bag.use(id);
        w.busy = { how: 'eat', t: 5 };
        LIFE.k.G.say(t < 2 ? 'It eats, and watches you closely. Come back with more tomorrow' : 'It rubs against your leg. It wants to come with you', 3.5);
        s.fedday[w.id] = s.day;
        LIFE.emit('stray');
        LIFE.save.soon();
      });
    },
    adopt(w, name) {
      const s = LIFE.save.s,
        c = { k: w.id, n: name.trim().slice(0, 14) || NAMES[0], love: 45, food: 70, water: 60, fun: 50, sleep: 0.2, away: w.at ? LIFE.clock.now + 3 : 0 };
      s.cats.push(c);
      this.sync();
      this.meow(1.1);
      LIFE.k.G.ding([523, 659, 784, 1046], 0.06);
      LIFE.k.G.say(w.at ? `${c.n} runs ahead. In a few hours there is a cat in your house` : `Welcome home, ${c.n}!`, 4);
      LIFE.emit('adopted', w.id);
      LIFE.save.soon();
    },
    // one figure for each cat of this saved game
    sync() {
      for (const f of this.here) f.f.root.removeFromParent();
      this.here = this.list.map((c, i) => {
        const w = this.wild.find((q) => q.id == c.k),
          f = { c, f: this.make(c.k), at: ['a', 'l1', 'p8'][i], how: 'sit', t: 1 + i * 2, path: [], y: 0, a: 0 },
          p = w && !w.at && w.p ? [w.p[0], w.p[2]] : LIFE.house.at(...AT[f.at]);
        if (w && !w.at && w.p) f.at = 's4'; // still on the landing
        f.x = p[0];
        f.z = p[1];
        return f;
      });
      LIFE.interact.things = LIFE.interact.things.filter((o) => !o.cat);
      for (const f of this.here) {
        const o = LIFE.interact.thing({ cat: 1, x: 0, y: 0, z: 0, r: 1.2, any: 1, label: () => (f.shown && !f.busy ? `${f.c.n}` : null), use: () => this.menu(f) });
        f.o = o;
      }
      for (const w of this.wild) w.o = LIFE.interact.thing({ cat: 1, x: 0, y: 0, z: 0, r: 1.5, any: 1, label: () => (w.shown && !w.busy ? `The ${COATS[w.id].n.toLowerCase().replace(' with patches', '')} cat` : null), use: () => this.menu(w) });
    },

    // how far a place is from the ways that cats and people use
    lane(u, v) {
      let m = 1e9;
      for (const e of WAY.split(' ')) {
        const [a, b] = e.split('-').map((n) => AT[n]),
          x = b[0] - a[0],
          z = b[1] - a[1],
          k = Math.max(0, Math.min(1, ((u - a[0]) * x + (v - a[1]) * z) / (x * x + z * z)));
        m = Math.min(m, Math.hypot(u - a[0] - x * k, v - a[1] - z * k));
      }
      return m;
    },
    // the way point closest to a place
    closest(u, v) {
      return Object.keys(AT).sort((a, b) => Math.hypot(AT[a][0] - u, AT[a][1] - v) - Math.hypot(AT[b][0] - u, AT[b][1] - v))[0];
    },
    // ---- the way through the house
    route(from, to) {
      const was = { [from]: null },
        q = [from];
      while (q.length) {
        const n = q.shift();
        if (n == to) {
          const l = [];
          for (let e = to; e; e = was[e]) l.push(e);
          return l.reverse().slice(1);
        }
        for (const m of join[n]) if (!(m in was)) ((was[m] = n), q.push(m));
      }
      return [];
    },
    go(f, to, then) {
      f.path = this.route(f.at, to);
      f.then = then;
      f.how = 'walk';
      if (!f.path.length) then?.(); // it is there already
    },
    // what does it feel like doing?
    think(f) {
      const c = f.c,
        s = LIFE.save.s,
        P = LIFE.player,
        H = LIFE.house,
        h = s.h,
        night = h < 6 || h > 21.5;
      f.spot = null;
      const home = LIFE.mode == 'foot' && (H.inside(P.x, P.z) || H.room(P.x, P.z));
      if (c.food < 50 && s.bowl.food > 0) return this.go(f, 'k4', () => this.dine(f, 'food'));
      if (c.water < 50 && s.bowl.water > 0) return this.go(f, 'k4', () => this.dine(f, 'water'));
      if ((c.food < 28 || c.water < 28) && home && LIFE.rnd() < 0.5) return this.beg(f);
      // with you on the sofa, when it likes you
      if (P.st == 'sit' && P.seat == 'sofa' && c.love > 40 && LIFE.rnd() < 0.75) return this.rest(f, 'sofa', 26);
      if (night || (c.sleep || 0) > 0.75) return this.rest(f, s.catset.tilam ? 'bed' : 'sofa', 40, 'sleep');
      // up onto the cat tree, if there is one
      const tree = s.furn.find((d) => d.id == 'menara');
      if (tree && LIFE.rnd() < 0.3 && !this.here.some((g) => g !== f && g.spot == 'tree')) {
        const c2 = Math.cos(tree.r),
          s2 = Math.sin(tree.r);
        REST.tree = [this.closest(tree.u, tree.v), tree.u - 0.08 * c2 - 0.08 * s2, tree.v + 0.08 * s2 - 0.08 * c2, tree.y - H.Y + 1.5, 0.8];
        return this.rest(f, 'tree', 30, LIFE.rnd() < 0.5 ? 'sleep' : 'lie');
      }
      const r = LIFE.rnd();
      if (home && r < 0.3 && c.love > 25) return this.beg(f);
      if (r < 0.5) return this.rest(f, ['rug', 'sun', 'porch', 'river'][(LIFE.rnd() * 4) | 0], 14 + LIFE.rnd() * 16, LIFE.rnd() < 0.5 ? 'lie' : 'sit');
      const l = Object.keys(AT);
      this.go(f, l[(LIFE.rnd() * l.length) | 0], () => ((f.how = LIFE.rnd() < 0.6 ? 'sit' : 'stand'), (f.t = 3 + LIFE.rnd() * 8)));
    },
    // to where you are, and ask
    beg(f) {
      const P = LIFE.player,
        [u, v] = LIFE.house.local(P.x, P.z);
      let best = f.at,
        m = 1e9;
      for (const n in AT) {
        const d = Math.hypot(AT[n][0] - u, AT[n][1] - v);
        if (d < m) {
          m = d;
          best = n;
        }
      }
      if (m > 6) return ((f.how = 'sit'), (f.t = 4));
      this.go(f, best, () => {
        f.how = 'sit';
        f.look = 1;
        f.t = 6;
        this.meow(0.95 + LIFE.rnd() * 0.2);
      });
    },
    rest(f, spot, t, how = 'lie') {
      if (this.here.some((g) => g !== f && g.spot == spot)) spot = 'porch'; // somebody lies there
      const R = REST[spot];
      this.go(f, R[0], () => {
        f.spot = spot;
        const p = LIFE.house.at(R[1], R[2]);
        f.hop = { x0: f.x, z0: f.z, y0: f.y, x: p[0], z: p[1], y: (spot == 'river' ? LIFE.house.LD.y : spot == 'sun' ? LIFE.house.F : LIFE.house.Y) + R[3], t: 0 };
        f.aim = LIFE.house.a + R[4];
        f.how = how;
        f.t = t;
        if (how == 'sleep') f.c.sleep = Math.max(0, (f.c.sleep || 0) - 0.6);
      });
    },
    dine(f, what) {
      const p = LIFE.house.at(BOWL[what][0] - 0.28, BOWL[what][1]);
      f.hop = { x0: f.x, z0: f.z, y0: f.y, x: p[0], z: p[1], y: f.y, t: 0 };
      f.aim = LIFE.house.a;
      f.how = 'eat';
      f.t = 5;
      this.sup(f.c, what);
    },
    // one cat at home, one frame
    move(f, dt, t) {
      const H = LIFE.house,
        P = LIFE.player,
        g = LIFE.ground;
      let v = 0,
        how = f.how;
      f.t -= dt;
      if (f.busy) {
        const B = f.busy;
        B.t -= dt;
        how = B.how;
        if (B.how == 'rub') f.a += turn(f.a, -Math.atan2(P.z - f.z, P.x - f.x)) * Math.min(1, dt * 4);
        if (B.how == 'feather') {
          const x = P.x + Math.cos(P.a) * 0.85,
            z = P.z - Math.sin(P.a) * 0.85,
            u = (t * 1.1) % 1;
          f.x += (x - f.x) * Math.min(1, dt * 3);
          f.z += (z - f.z) * Math.min(1, dt * 3);
          f.a += turn(f.a, P.a + Math.PI) * Math.min(1, dt * 6);
          f.y = (g.floor(f.x, f.z, P.y + 0.3)?.y ?? P.y) + Math.max(0, Math.sin(u * Math.PI * 2)) * 0.32;
          how = u < 0.5 ? 'leap' : 'sit';
        }
        if (B.how == 'chase') {
          const b = this.ball,
            d = Math.hypot(b.x - f.x, b.z - f.z);
          f.a += turn(f.a, -Math.atan2(b.z - f.z, b.x - f.x)) * Math.min(1, dt * 9);
          if (d > 0.22) {
            v = 2.6;
            const q = { x: f.x + Math.cos(f.a) * v * dt, z: f.z - Math.sin(f.a) * v * dt };
            g.clear(q, 0.13, f.y, 0.3);
            const o = g.floor(q.x, q.z, f.y, 0.4);
            if (o && o.y > f.y - 0.5) ((f.x = q.x), (f.z = q.z), (f.y = o.y));
          } else if (Math.hypot(b.vx, b.vz) < 0.4) {
            const a = LIFE.rnd() * 6.28;
            b.vx = Math.cos(a) * 1.6;
            b.vz = Math.sin(a) * 1.6;
          }
          how = 'walk';
        }
        if (B.t <= 0) {
          f.busy = null;
          // back to the closest place it knows
          const [u, w] = H.local(f.x, f.z);
          let m = 1e9;
          for (const n in AT) {
            const d = Math.hypot(AT[n][0] - u, AT[n][1] - w);
            if (d < m) ((m = d), (f.at = n));
          }
          f.path = [f.at];
          f.then = null;
          f.how = 'walk';
        }
      } else if (f.hop) {
        if (f.spot == 'tree' && !LIFE.save.s.furn.some((d) => d.id == 'menara')) f.spot = null;
        const o = f.hop,
          d = Math.hypot(o.x - o.x0, o.z - o.z0),
          k = Math.min(1, (o.t += dt / Math.max(0.35, d * 0.8)));
        f.x = o.x0 + (o.x - o.x0) * k;
        f.z = o.z0 + (o.z - o.z0) * k;
        f.y = o.y0 + (o.y - o.y0) * k + (Math.abs(o.y - o.y0) > 0.2 ? Math.sin(k * Math.PI) * 0.3 : 0);
        f.a += turn(f.a, k < 0.8 ? -Math.atan2(o.z - o.z0, o.x - o.x0) : f.aim) * Math.min(1, dt * 9);
        how = Math.abs(o.y - o.y0) > 0.2 ? 'leap' : 'walk';
        v = 1;
        if (k >= 1) {
          f.up = o.y;
          f.hop = null;
        }
      } else if (f.path.length) {
        const n = f.path[0],
          p = H.at(...AT[n]),
          dx = p[0] - f.x,
          dz = p[1] - f.z,
          d = Math.hypot(dx, dz);
        v = f.c.fun > 70 ? 1.5 : 1;
        // it waits when you stand in its way
        if (LIFE.mode == 'foot' && Math.hypot(P.x - f.x, P.z - f.z) < 0.42 && Math.cos(f.a) * (P.x - f.x) - Math.sin(f.a) * (P.z - f.z) > 0 && (f.held = (f.held || 0) + dt) < 1.5) {
          v = 0;
          how = 'sit';
        } else if (d < 0.08) {
          f.at = n;
          f.path.shift();
          f.held = 0;
          if (!f.path.length) (f.then || (() => ((f.how = 'sit'), (f.t = 3))))();
        } else {
          f.a += turn(f.a, -Math.atan2(dz, dx)) * Math.min(1, dt * 7);
          f.x += (dx / d) * Math.min(d, v * dt);
          f.z += (dz / d) * Math.min(d, v * dt);
          const q = g.floor(f.x, f.z, f.y, 0.5) || g.floor(f.x, f.z, 5, 0);
          if (q) f.y += (q.y - f.y) * Math.min(1, dt * 14);
          how = 'walk';
        }
      } else {
        if (f.spot && f.aim != null) f.a += turn(f.a, f.aim) * Math.min(1, dt * 4);
        if (f.look && Math.hypot(P.x - f.x, P.z - f.z) < 4) f.a += turn(f.a, -Math.atan2(P.z - f.z, P.x - f.x)) * Math.min(1, dt * 5);
        if (f.t <= 0) {
          f.look = 0;
          if (f.up != null && f.spot && REST[f.spot][3] > 0.2) {
            // down again from the sofa
            const p = H.at(...AT[REST[f.spot][0]]);
            f.hop = { x0: f.x, z0: f.z, y0: f.y, x: p[0], z: p[1], y: H.Y, t: 0 };
            f.up = null;
            f.spot = null;
            f.aim = f.a;
            f.t = 0.4;
          } else this.think(f);
        }
      }
      f.f.root.position.set(f.x, f.y, f.z);
      f.f.root.rotation.y = f.a;
      this.pose(f.f, how, v, dt, t);
    },
    roll(dt) {
      const b = this.ball,
        g = LIFE.ground;
      if (!b.on) return;
      b.vy = (b.vy || 0) - 9 * dt;
      const q = { x: b.x + b.vx * dt, z: b.z + b.vz * dt };
      if (g.clear(q, 0.07, b.y - 0.06, 0.2)) ((b.vx *= -0.5), (b.vz *= -0.5));
      const f = g.floor(q.x, q.z, b.y, 0.3);
      if (!f) ((b.vx *= -0.6), (b.vz *= -0.6));
      else ((b.x = q.x), (b.z = q.z));
      b.y += b.vy * dt;
      const y = (f?.y ?? LIFE.house.Y) + 0.06;
      if (b.y < y) {
        b.y = y;
        b.vy = Math.abs(b.vy) > 0.8 ? Math.abs(b.vy) * 0.45 : 0;
      }
      b.vx *= 1 - dt * 0.7;
      b.vz *= 1 - dt * 0.7;
      if ((b.t += dt) > 14) b.on = 0;
    },
    step(dt) {
      this.roll(dt);
    },
    tick(dt, t) {
      if (!this.wild || !LIFE.k.SV.life) return;
      const s = LIFE.save.s,
        { G, V } = LIFE.k,
        H = LIFE.house,
        p = LIFE.at || (G.on ? G : V),
        d = Math.hypot(p.x - H.SITE.x, p.z - H.SITE.z),
        on = G.on && !G.race && !G.tour;
      if (this.of !== s) {
        this.of = s;
        this.last = null;
        this.sync();
      }
      dt = G.paused ? 0 : dt;
      this.near = on && d < 70;
      for (const f of this.here) {
        f.shown = this.near && !f.c.away;
        f.f.root.visible = f.shown;
        if (f.shown) {
          if (!f.y) f.y = LIFE.ground.floor(f.x, f.z, 9, 0)?.y ?? H.Y;
          this.move(f, dt, t);
        }
        Object.assign(f.o, { x: f.x, y: f.shown ? f.y : -99, z: f.z });
      }
      this.fill[0].visible = s.bowl.food > 0;
      this.fill[1].visible = s.bowl.water > 0;
      for (const n in this.set) this.set[n].visible = !!s.catset[n];
      const b = this.ball,
        l = H.local(b.x, b.z);
      if (b.on) this.set.bola.position.set(l[0], b.y, l[1]);
      else this.set.bola.position.set(-1.5, H.Y + 0.06, 16.6);
      // strays
      for (const w of this.wild) {
        const mine = s.cats.some((c) => c.k == w.id);
        if (!w.p) this.settle(w);
        const q = w.p,
          e = q ? Math.hypot(p.x - q[0], p.z - q[2]) : 999,
          here = on && !!q && !mine && e < 90 && (w.at || (s.day > 1 && s.h > 5.5 && s.h < 20));
        w.shown = here;
        w.f.root.visible = here;
        Object.assign(w.o, { x: q?.[0] ?? 0, y: here ? q[1] : -99, z: q?.[2] ?? 0 });
        if (!here) continue;
        if (w.busy && (w.busy.t -= dt) <= 0) w.busy = null;
        const to = LIFE.mode == 'foot' && e < 6 ? -Math.atan2(p.z - q[2], p.x - q[0]) : q[3];
        w.a = (w.a ?? q[3]) + turn(w.a ?? q[3], to) * Math.min(1, dt * 3);
        w.f.root.position.set(q[0], q[1], q[2]);
        w.f.root.rotation.y = w.a;
        this.pose(w.f, w.busy?.how || (e < 9 || s.h > 7 ? 'sit' : 'sleep'), 0, dt, t);
        if (LIFE.mode == 'foot' && e < 5 && (w.cry = (w.cry ?? 1) - dt) < 0) {
          w.cry = 9 + LIFE.rnd() * 10;
          this.meow(1.05);
        }
      }
    },
    // where a stray sits: beside the walkway behind its jetty
    settle(w) {
      const H = LIFE.house,
        g = LIFE.ground;
      if (!w.at) {
        const p = H.at(-0.9, 32);
        w.p = [p[0], H.LD.y, p[1], H.a - Math.PI / 2];
        return;
      }
      const s = LIFE.k.G.stops?.find((q) => q.n == w.at);
      if (!s) return;
      const q = LIFE.villagers.stand(s, 9, 0.8);
      if (q) w.p = [q[0], g.floor(q[0], q[2], 9, 0)?.y ?? q[1], q[2], q[3]];
    },
    face(id) {
      const c = COATS[id];
      return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="#cfe3ea"/><path d="M10 20 9 6l11 7h8l11-7-1 14c3 12-4 22-14 22S7 32 10 20z" fill="${c.a}"/>${id == 'putih' ? `<path d="M28 13l11-7-1 14c-4 2-9-1-10-7z" fill="${c.s}"/>` : id == 'belang' ? `<path d="M10 20 9 6l11 7c0 6-5 9-10 7z" fill="${c.s}"/>` : `<path d="M22 13h4l-2 7zM15 15l2 5M33 15l-2 5" fill="${c.s}" stroke="${c.s}" stroke-width="2"/>`}<ellipse cx="24" cy="33" rx="8" ry="6" fill="${c.b}"/><ellipse cx="17" cy="25" rx="3.600" ry="4" fill="#fff"/><ellipse cx="31" cy="25" rx="3.600" ry="4" fill="#fff"/><ellipse cx="17" cy="25" rx="1.500" ry="3.200" fill="#111"/><ellipse cx="31" cy="25" rx="1.500" ry="3.200" fill="#111"/><path d="M22 30h4l-2 2.500z" fill="#d98a8a"/><path d="M24 32.500c-1 2-3 2-4 1M24 32.500c1 2 3 2 4 1" fill="none" stroke="#5a3a34" stroke-width="1.200"/></svg>`;
    },
  });

  // things from the shop
  const { P, O, L } = LIFE.bag.draw;
  Object.assign(LIFE.bag.ITEMS, {
    makanan: { id: 'makanan', n: 'Cat food', m: 'Makanan kucing', k: 'cat', c: 80, i: P('M9 12h22l2 22H7z', '#ffc72e') + P('M9 12h22l1 6H8z', '#d2402a') + P('M14 23l-1-5 4 2h6l4-2-1 5c1 5-2 8-6 8s-7-3-6-8z', '#5a4030') + O(17, 24, 1, '#fff') + O(23, 24, 1, '#fff') },
    bola: { id: 'bola', n: 'Ball for cats', m: 'Bola', k: 'cat', c: 150, one: 1, set: 1, i: O(20, 21, 12, '#d2402a') + L('M10 16c6 3 14 3 20 0M10 26c6-3 14-3 20 0', '#ffc72e', 2.4) },
    bulu: { id: 'bulu', n: 'Feather on a stick', m: 'Tongkat bulu', k: 'cat', c: 220, one: 1, set: 1, i: L('M7 35L26 14', '#c79a5e', 2.6) + P('M26 14c0-6 4-10 9-10-1 5-3 9-9 10z', '#d2402a') + P('M26 14c5-1 9 1 11 5-5 1-9 0-11-5z', '#2a78b8') },
    tilam: { id: 'tilam', n: 'Cat bed', m: 'Tilam kucing', k: 'cat', c: 700, one: 1, set: 1, i: O(20, 24, 16, '#2a78b8', 9) + O(20, 22, 11, '#f3d9a4', 5) },
  });
}
