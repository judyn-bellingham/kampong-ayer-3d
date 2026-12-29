'use strict';
// Fishing: from the platform of the house, from jetties and walkways, and from the boat.
// Hold to swing, let go to cast, wait for the float to go under, strike in time, then reel in without breaking the line.
{
  const REACH = [3, 15],
    TIP = 1.75, // length of the rod
    HOLD = -2.04, // how it lies in the hand
    BITE = 1.25, // seconds to strike
    G2 = () => LIFE.k.G,
    to1 = (v) => Math.max(0, Math.min(1, v)),
    turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  LIFE.add('fishing', {
    on: null, // '', 'walk', 'aim', 'swing', 'fly', 'wait', 'bite', 'reel', 'show', 'back'
    t: 0,

    rod: () => (LIFE.bag.count('bag', 'joran2') ? 2 : LIFE.bag.count('bag', 'joran') ? 1 : 0),
    // open water here? No deck above it, no land under it
    wet(x, z) {
      const g = LIFE.ground,
        l = g.land(x, z);
      return !g.floor(x, z, 9, 0) && (l == null || l < -0.5);
    },
    // which way is there water to cast into? The closest to where the player looks, or null
    way() {
      const P = LIFE.player;
      for (const d of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) {
        const a = P.a + d,
          at = (r) => this.wet(P.x + Math.cos(a) * r, P.z - Math.sin(a) * r);
        if (at(3) && at(4.5) && at(6)) return a;
      }
      return null;
    },
    get can() {
      const { G } = LIFE.k,
        P = LIFE.player;
      if (this.on || !this.rod() || !LIFE.clock.live || LIFE.ui.open) return false;
      if (LIFE.mode == 'foot') return P.st == 'ground' && !P.job && !P.way && !LIFE.home.fresh;
      return LIFE.mode == 'boat' && Math.abs(G.sp1) < 1.2 && !LIFE.docking.at && !LIFE.docking.busy && LIFE.docking.why() === null && !G.keys.up && G.push <= 0 && !G.stops.some((s) => s.crew && Math.hypot(s.x - G.x, s.z - G.z) < 22) && G.shops.every((s) => Math.hypot(s.x - G.x, s.z - G.z) > 18);
    },

    build() {
      const { T, kit, cyl, ball, hideInMirror } = LIFE.k,
        H = LIFE.house;
      // the rod: held at the origin, pointing forward and up
      const make = (c, ring) => {
        const g = new T.Group(),
          k = kit(g),
          n = 5;
        k.a(H.wood, cyl(0.016, 0.016, 0.3, 7), '#5b3d27', 0, 0, 0);
        k.a(H.shiny, cyl(0.045, 0.045, 0.05, 12).rotateX(Math.PI / 2), ring, 0.035, 0.1, 0);
        for (let i = 0; i < n; i++) k.a(H.shiny, cyl(0.011 - i * 0.0018, 0.0125 - i * 0.0018, (TIP - 0.1) / n + 0.01, 6), c, 0, 0.15 + ((i + 0.5) * (TIP - 0.1)) / n, 0);
        k.end();
        g.traverse((o) => o.isMesh && (o.castShadow = false));
        g.visible = false;
        return g;
      };
      this.rods = [make('#a87a4c', '#4b4f52'), make('#23272b', '#2a78b8')];
      this.tip = new T.Object3D();
      this.tip.position.y = TIP + 0.08;
      // the line, the float, and the shapes of fish near the surface
      const N = (this.N = 14);
      this.line = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)), new T.LineBasicMaterial({ color: 0xf4f7f8, transparent: true, opacity: 0.75 }));
      this.line.frustumCulled = false;
      const f = (this.float = new T.Group()),
        k = kit(f);
      k.a(H.shiny, ball, '#d2402a', 0, 0.045, 0, 0.055, 0.05, 0.055);
      k.a(H.shiny, ball, '#ffffff', 0, 0.01, 0, 0.056, 0.045, 0.056);
      k.a(H.shiny, cyl(0.007, 0.007, 0.12, 6), '#ffc72e', 0, 0.13, 0);
      k.end();
      const s = new T.Shape();
      s.moveTo(0.5, 0);
      s.quadraticCurveTo(0.15, 0.17, -0.3, 0.035);
      s.lineTo(-0.5, 0.13);
      s.lineTo(-0.44, 0);
      s.lineTo(-0.5, -0.13);
      s.lineTo(-0.3, -0.035);
      s.quadraticCurveTo(0.15, -0.17, 0.5, 0);
      this.dark = new T.InstancedMesh(new T.ShapeGeometry(s, 5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1b1712, transparent: true, opacity: 0.42, depthWrite: false }), 18);
      this.dark.frustumCulled = false;
      this.dark.renderOrder = 2;
      this.shoals = [0, 1, 2].map((i) => ({ i, t: 0, x: 0, z: 0, on: 0 }));
      this.jump = { t: 0 };
      for (const o of [this.line, this.float, this.dark]) {
        o.visible = false;
        hideInMirror.push(o);
      }
    },
    ready() {
      LIFE.group.add(this.line, this.float, this.dark);
      this.o = new LIFE.k.T.Object3D();
      this.v = new LIFE.k.T.Vector3();
      this.w = new LIFE.k.T.Vector3();
    },

    // ---- beginning and ending
    start() {
      const P = LIFE.player,
        { G } = LIFE.k;
      if (!this.can) return;
      this.r = this.rod();
      this.shown = null;
      if (LIFE.mode == 'boat') {
        // stand up, and walk to the front deck
        this.boat = 1;
        this.u = -3.42;
        G.keys = {};
        LIFE.camera.swing(0.9);
        LIFE.camera.aim(G.a + Math.PI / 2, 0.3);
        LIFE.camera.d = 4;
        LIFE.go('deck');
        G.bo.add(P.p.root);
        P.show(true);
        P.spot.visible = false;
        this.set('walk');
      } else {
        const a = this.way();
        if (a == null) return G.say('Find a place closer to the water', 2.5);
        this.boat = 0;
        P.vx = P.vz = 0;
        this.face = a;
        LIFE.camera.aim(a, 0.3);
        this.set('aim');
      }
      this.hang();
      LIFE.knack.take({ down: () => this.down(), up: () => this.up(), quit: () => this.stop(), move: () => ['aim', 'wait', 'show'].includes(this.on) && this.stop() });
    },
    // the rod goes into the hand of the figure of the moment
    hang() {
      const P = LIFE.player;
      this.rods.forEach((g, i) => {
        P.prop.add(g);
        g.visible = this.r == i + 1;
        g.rotation.set(0, 0, HOLD);
      });
      this.rods[this.r - 1].add(this.tip);
      this.line.visible = true;
    },
    set(s) {
      this.on = s;
      this.t = 0;
    },
    stop(now) {
      if (!this.on || this.on == 'back') return;
      this.line.visible = this.float.visible = false;
      for (const g of this.rods) g.visible = false;
      this.model(null);
      LIFE.knack.leave();
      if (this.boat && !now) return this.set('back');
      this.on = null;
      LIFE.save.soon();
    },
    // back at the helm by another way
    mode(m) {
      if (this.on && m == 'boat') this.stop(1);
    },
    reset() {
      this.on = null;
      if (!this.rods) return;
      this.line.visible = this.float.visible = this.dark.visible = false;
      for (const g of this.rods) g.visible = false;
      this.model(null);
    },
    model(id) {
      if (this.held) this.held.visible = false;
      this.held = null;
      if (!id) return;
      const m = (this.held = LIFE.fish.model(id));
      LIFE.player.prop.add(m);
      m.position.set(-0.17, 0.13, 0);
      m.rotation.set(0, 0, -0.55);
      for (const g of this.rods) g.visible = false;
      this.line.visible = false;
      m.visible = true;
    },

    // ---- the button
    down() {
      switch (this.on) {
        case 'aim':
          this.set('swing');
          break;
        case 'wait':
          // too early: the bait comes back, and the fish are startled
          LIFE.noise(0.14, 700, 0.05);
          LIFE.k.ringAt(this.fx, this.fz, 0.08);
          this.set('aim');
          this.float.visible = false;
          break;
        case 'bite':
          this.hook();
          break;
        case 'show':
          if (this.t > 0.7) this.next();
      }
    },
    up() {
      if (this.on == 'swing') this.cast();
    },
    get power() {
      const u = (this.t * 0.85) % 2;
      return u < 1 ? u : 2 - u;
    },
    from() {
      const P = LIFE.player;
      if (!this.boat) return this.w.set(P.x, P.y, P.z);
      P.p.root.updateWorldMatrix(true, false);
      return this.w.setFromMatrixPosition(P.p.root.matrixWorld);
    },
    cast() {
      const o = this.from(),
        d = REACH[0] + this.power * (REACH[1] - REACH[0] + (this.r == 2 ? 4 : 0)),
        a = this.face;
      this.tip.getWorldPosition(this.v);
      this.fly = { x0: this.v.x, y0: this.v.y, z0: this.v.z, x: o.x + Math.cos(a) * d, z: o.z - Math.sin(a) * d, d: 0.35 + d * 0.034 };
      this.set('fly');
      this.float.visible = true;
      LIFE.noise(0.25, 1800, 0.06);
    },
    land() {
      const { G, ringAt, room } = LIFE.k,
        F = this.fly;
      this.fx = F.x;
      this.fz = F.z;
      if (!this.wet(F.x, F.z)) {
        LIFE.noise(0.05, 500, 0.12);
        G.say('That was not water', 2);
        this.float.visible = false;
        return this.set('aim');
      }
      ringAt(F.x, F.z, 0.16);
      LIFE.noise(0.18, 1000, 0.08);
      this.shoal = this.shoals.some((s) => s.on && Math.hypot(s.x - F.x, s.z - F.z) < 2.6);
      this.bait = LIFE.bag.count('bag', 'umpan') > 0;
      this.id = LIFE.fish.roll({ near: room(F.x, F.z) < 4, boat: !!this.boat, bait: this.bait, shoal: this.shoal });
      let w = 7 + LIFE.rnd() * 11;
      if (this.shoal) w *= 0.42;
      if (!this.bait) w *= 1.5;
      if (LIFE.clock.wet > 0.2) w *= 0.75;
      this.due = Math.max(1.6, w);
      this.nib = LIFE.rnd() < 0.45 ? this.due * (0.35 + LIFE.rnd() * 0.4) : -1;
      this.set('wait');
    },
    // ---- the fish is on
    hook() {
      const id = this.id,
        f = LIFE.fish.FISH[id],
        o = this.from();
      if (this.bait) {
        LIFE.bag.use('umpan');
        if (!LIFE.bag.count('bag', 'umpan')) LIFE.people.later(1, () => G2().say('That was your last bait. The Marketplace has more', 3));
      }
      LIFE.noise(0.2, 1400, 0.1);
      LIFE.k.ringAt(this.fx, this.fz, 0.2);
      this.kg = f ? LIFE.fish.weigh(id, this.shoal) : 0;
      const big = f ? to1((this.kg - f.w[0]) / (f.w[1] - f.w[0])) : 0;
      this.pull = f ? f.p * (0.85 + big * 0.3) : 0.05;
      this.far = this.far0 = Math.hypot(this.fx - o.x, this.fz - o.z);
      this.ten = 0.35;
      this.runs = 0.8;
      this.run = 0;
      this.over = this.slack = this.fight = 0;
      this.set('reel');
    },
    reel(dt, t) {
      const { ringAt } = LIFE.k,
        K = LIFE.knack,
        str = this.r == 2 ? 0.58 : 1; // a stronger line fills up more slowly
      // the fish rests and runs by turns
      if ((this.runs -= dt) < 0) {
        this.run = this.run ? 0 : 1;
        this.runs = this.run ? 0.5 + LIFE.rnd() * (0.6 + this.pull) : 0.7 + LIFE.rnd() * (1.5 - this.pull);
        if (this.run) ringAt(this.fx, this.fz, 0.12 + this.pull * 0.1);
      }
      this.fight = (this.fight || 0) + dt;
      const p = this.pull * (this.run ? 1.3 : 0.35) * Math.max(0.5, 1 - this.fight / 60); // it tires
      if (K.held) {
        this.far -= dt * 2.3 * (1 - p * 0.55);
        this.ten += dt * (0.22 + p * 1.02) * str;
        if ((this.click = (this.click || 0) - dt) < 0) {
          this.click = 0.07;
          LIFE.noise(0.02, 3000, 0.035);
        }
      } else {
        this.far += dt * p * 1.8;
        this.ten -= dt * (0.75 - p * 0.35);
      }
      this.ten = Math.max(0, Math.min(1.05, this.ten));
      this.over = this.ten >= 1 ? this.over + dt : 0;
      this.slack = this.ten <= 0.02 && !K.held ? this.slack + dt : 0;
      const o = this.from(),
        a = this.face + Math.sin(t * 1.7) * 0.12 * (1 + this.run),
        d = Math.max(1.1, this.far);
      this.fx = o.x + Math.cos(a) * d;
      this.fz = o.z - Math.sin(a) * d;
      if (this.over > 0.18) return this.lose('The line snapped! Let go when the bar turns red');
      if (this.slack > 3 || this.far > this.far0 + 9) return this.lose('It shook itself loose. Keep the line tight');
      if (this.far < 1.6) this.got();
    },
    lose(s) {
      const { G } = LIFE.k;
      G.say(s, 3);
      LIFE.noise(0.1, 2400, 0.1);
      this.float.visible = false;
      this.set('aim');
    },
    got() {
      const { G } = LIFE.k,
        id = this.id,
        f = LIFE.fish.FISH[id],
        s = LIFE.save.s,
        K = LIFE.knack,
        h = LIFE.ui.el;
      G.splash(this.fx, this.fz, 0.7);
      this.float.visible = false;
      this.set('show');
      if (!f) {
        G.pay(20, 0, 'Recycling');
        K.card(h('span.pic', { html: '<svg viewBox="0 0 40 40"><path d="M16 5h8v5c0 2 3 3 3 7v16a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V17c0-4 3-5 3-7z" fill="#9fc4b8"/><path d="M15.500 3h9v4h-9z" fill="#5f6b3a"/></svg>' }), h('b', null, 'An old bottle'), h('small', null, 'The river thanks you. $0.20 for recycling'));
        this.shown = null;
        return;
      }
      const kg = this.kg,
        was = s.fish[id],
        best = !was || kg > was[1],
        n = LIFE.fish.portions(id, kg);
      s.fish[id] = [(was?.[0] || 0) + 1, Math.max(kg, was?.[1] || 0)];
      let line;
      if (!f.v) line = 'Poisonous! You put it back in the river';
      else {
        const left = LIFE.bag.add('bag', id, n);
        line = left == n ? 'Your bag is full, so you let it go' : `${n - left > 1 ? `Enough for ${n - left} meals` : 'In your bag. Keeps for a day, longer in the refrigerator'}. Worth ${LIFE.k.money(LIFE.market.worth(id) * (n - left))}`;
      }
      G.ding(!was ? [523, 659, 784, 1046] : [660, 880], 0.07);
      this.model(id);
      K.card(
        h('span.pic', { html: LIFE.fish.pic(id) }),
        h('b', null, f.n, h('i', { lang: 'ms' }, f.m)),
        h('strong', null, kg < 1 ? `${Math.round(kg * 100) * 10} g` : `${kg.toFixed(1)} kg`),
        !was ? h('mark', null, 'First catch') : best ? h('mark', null, 'Your biggest') : null,
        h('small', null, line),
      );
      LIFE.emit('caught', id);
      LIFE.emit('landed', kg);
      if (!was) LIFE.emit('kinds', 0);
      if (id == 'udang') LIFE.dishes.learn('sambaludang');
      LIFE.save.soon();
    },
    next() {
      LIFE.knack.card();
      this.model(null);
      this.hang();
      this.set('aim');
    },

    // ---- every frame
    step(dt, t) {
      const { G } = LIFE.k,
        P = LIFE.player;
      this.school(dt, t);
      if (!this.on) {
        // the offer: only when standing still beside the water, and nothing else is in reach
        this.idle = LIFE.mode == 'boat' || P.speed < 0.3 ? (this.idle || 0) + dt : 0;
        if (this.idle > 0.6 && !LIFE.interact.extra && this.can) {
          if ((this.look = (this.look || 0) - dt) < 0) {
            this.look = 0.3;
            this.near = LIFE.mode == 'boat' || this.way() != null;
          }
          if (this.near) LIFE.interact.offer({ label: () => (LIFE.mode == 'boat' ? 'Fish from the boat' : 'Fish here'), use: () => this.start() });
        } else this.near = 0;
        return;
      }
      this.t += dt;
      if (this.boat) LIFE.input.pad();
      if (G.wk || G.cop.k == 'chase' || G.cop.k == 'stop' || (!this.boat && (LIFE.mode != 'foot' || P.st != 'ground'))) return this.boat ? this.home() : this.stop(1);
      if (this.on == 'walk' || this.on == 'back') return this.stroll(dt);
      // turn with the camera while aiming
      if (this.on == 'aim' || this.on == 'swing') this.face += turn(this.face, LIFE.camera.yaw) * Math.min(1, dt * 6);
      if (!this.boat) P.a += turn(P.a, this.face) * Math.min(1, dt * 9);
      else {
        P.p.root.rotation.y = this.face - G.a;
        P.standing(dt, t);
      }
      const F = this.fly;
      if (this.on == 'fly') {
        const u = Math.min(1, this.t / F.d);
        this.fx = F.x0 + (F.x - F.x0) * u;
        this.fz = F.z0 + (F.z - F.z0) * u;
        this.fy = F.y0 + (0.05 - F.y0) * u + 4 * (0.6 + F.d) * u * (1 - u);
        if (u >= 1) this.land();
      } else if (this.on == 'wait') {
        if (this.nib > 0 && this.t > this.nib) {
          this.nib = -1;
          this.dip = 0.5;
          LIFE.k.ringAt(this.fx, this.fz, 0.05);
        }
        if (this.t > this.due) {
          this.set('bite');
          LIFE.k.ringAt(this.fx, this.fz, 0.2);
          LIFE.noise(0.16, 900, 0.14);
          G.ding([988, 1319], 0.06);
          G.buzz(80);
        }
      } else if (this.on == 'bite') {
        if (this.t > BITE) {
          if (this.bait) LIFE.bag.use('umpan');
          G.say(this.bait ? 'Too late. It took the bait' : 'Too late. It is gone', 2);
          this.set('aim');
          this.float.visible = false;
        }
      } else if (this.on == 'reel') this.reel(dt, t);
      else if (this.on == 'show' && this.t > 5) this.next();
      this.dip = Math.max(0, (this.dip || 0) - dt);
      this.panel();
    },
    // to the front deck of the boat, and back to the tiller
    stroll(dt) {
      const P = LIFE.player,
        D = LIFE.docking,
        go = this.on == 'walk' ? 1 : -1;
      this.u = Math.max(-3.42, Math.min(2.7, this.u + go * 3.1 * dt));
      D.st = null;
      D.place(this.u, go);
      P.walking(dt, 3.1);
      if (go > 0 && this.u >= 2.7) {
        this.face = LIFE.camera.yaw;
        this.set('aim');
      }
      if (go < 0 && this.u <= -3.42) this.home();
    },
    home() {
      const { G } = LIFE.k;
      LIFE.knack.leave();
      this.line.visible = this.float.visible = false;
      for (const g of this.rods) g.visible = false;
      this.model(null);
      this.on = null;
      LIFE.player.reset();
      G.ca = LIFE.camera.yaw;
      G.look = 0;
      LIFE.go('boat');
    },
    panel() {
      const K = LIFE.knack,
        tc = LIFE.k.touchy(),
        key = tc ? 'the button' : 'E',
        bait = LIFE.bag.count('bag', 'umpan');
      switch (this.on) {
        case 'aim':
          return K.show({ title: 'Fishing', text: `Look where you want to cast. Hold ${key}, then let go`, b: 'Cast', count: bait ? `Bait: ${bait}` : 'No bait' });
        case 'swing':
          return K.show({ title: 'Fishing', text: 'Let go!', b: 'Let go', bar: { at: this.power }, count: `${Math.round(REACH[0] + this.power * (REACH[1] - REACH[0] + (this.r == 2 ? 4 : 0)))} m` });
        case 'fly':
        case 'wait':
          return K.show({ title: this.on == 'wait' && this.shoal ? 'Right in the middle of them' : 'Fishing', text: 'Wait until the float goes under', b: 'Wait' });
        case 'bite':
          return K.show({ title: 'A bite!', text: `Now! Press ${key}`, b: 'Now!', hot: 1 });
        case 'reel':
          return K.show({ title: this.ten > 0.86 ? 'Let go!' : this.run ? 'It runs!' : 'Reel it in', text: `Hold ${key} to reel. Let go before the line turns red`, b: 'Reel', bar: { at: to1(this.ten), lo: 0.12, hi: 0.86, red: 0.86 }, done: 1 - (this.far - 1.6) / Math.max(1, this.far0 - 1.6), count: `${Math.max(0, this.far - 1.6).toFixed(0)} m`, hot: this.ten > 0.86 });
        default:
          return K.show({ title: 'You got it!', text: `Press ${key} to go on`, b: 'Go on' });
      }
    },
    // what the arms do
    pose(t) {
      const s = this.on;
      if (!s || s == 'walk' || s == 'back') return null;
      if (s == 'swing') return { a0: 1.6 + this.power * 1.3, o0: 0.12, a1: 1.2, o1: -0.2, ln: 0.05 };
      if (s == 'fly') return { a0: 1.15, o0: 0.05, a1: 0.7, o1: 0, ln: -0.12 };
      if (s == 'reel') return { a0: 1.3 + this.ten * 0.35, o0: 0.02, a1: LIFE.knack.held ? 1.05 + Math.sin(t * 16) * 0.16 : 1.05, o1: -0.38, ln: 0.06 + this.ten * 0.1, hd: -0.05 };
      if (s == 'show') return { a0: 2.1, o0: 0.12, a1: 0.25, o1: 0.2, hd: 0.08, m: 0.02 };
      return { a0: 1.08, o0: 0.06, a1: s == 'wait' ? 0.5 : 0.8, o1: -0.18, hd: -0.05 };
    },

    // ---- fish that show themselves: dark shapes that circle, and now and then one that jumps
    school(dt, t) {
      const { G, room, waveH, ringAt } = LIFE.k,
        p = LIFE.at || G,
        on = LIFE.clock.live && (LIFE.out ? 1 : Math.abs(G.sp1) < 9);
      this.dark.visible = !!on;
      if (!on) return;
      let j = 0;
      for (const s of this.shoals) {
        s.t -= dt;
        const d = Math.hypot(s.x - p.x, s.z - p.z);
        if (s.t < 0 || d > 45) {
          s.on = 0;
          s.t = 1.5 + s.i;
          for (let n = 0; n < 6; n++) {
            const a = LIFE.rnd() * 6.283,
              r = 5 + LIFE.rnd() * 14,
              x = p.x + Math.cos(a) * r,
              z = p.z + Math.sin(a) * r;
            if (!this.wet(x, z) || !this.wet(x + 1.2, z) || !this.wet(x - 1.2, z) || room(x, z) < 1.1) continue;
            Object.assign(s, { x, z, on: 1, t: 50 + LIFE.rnd() * 60, w: (LIFE.rnd() < 0.5 ? -1 : 1) * (0.5 + LIFE.rnd() * 0.4) });
            break;
          }
        }
        for (let i = 0; i < 6; i++, j++) {
          if (s.on) {
            const a = t * s.w + i * 1.05 + Math.sin(t * 0.7 + i) * 0.3,
              r = 0.7 + (i % 3) * 0.38,
              x = s.x + Math.cos(a) * r,
              z = s.z - Math.sin(a) * r;
            this.o.position.set(x, waveH(x, z) + 0.03, z);
            this.o.rotation.set(0, a + (Math.sign(s.w) * Math.PI) / 2, 0);
            this.o.scale.setScalar((0.5 + (i % 3) * 0.13) * Math.min(1, s.t));
          } else this.o.scale.setScalar(0);
          this.o.updateMatrix();
          this.dark.setMatrixAt(j, this.o.matrix);
        }
        if (s.on && (s.j = (s.j ?? 4) - dt) < 0) {
          s.j = 5 + LIFE.rnd() * 9;
          ringAt(s.x + LIFE.rnd() - 0.5, s.z + LIFE.rnd() - 0.5, 0.09);
          if (d < 22 && LIFE.out) LIFE.noise(0.1, 1100, 0.03);
        }
      }
      this.dark.instanceMatrix.needsUpdate = true;
    },
    // the line and the float, after the figure has moved
    tick(dt, t) {
      if (!this.line?.visible) return;
      const { waveH } = LIFE.k,
        A = this.line.geometry.attributes.position,
        n = this.N,
        s = this.on;
      // the rod bends down with the pull
      const rod = this.rods[this.r - 1];
      rod.rotation.z = HOLD - (s == 'reel' ? this.ten * 0.35 : 0);
      this.tip.getWorldPosition(this.v);
      let x, y, z;
      if (s == 'fly' || s == 'wait' || s == 'bite' || s == 'reel') {
        x = this.fx;
        z = this.fz;
        y = s == 'fly' ? this.fy : waveH(x, z) + (s == 'bite' ? -0.16 : s == 'reel' ? -0.03 : 0.02 - (this.dip > 0 ? Math.sin(this.dip * 12) * 0.05 : 0));
        this.float.position.set(x, y, z);
        this.float.rotation.z = Math.sin(t * 2.2) * 0.12;
      } else {
        x = this.v.x;
        z = this.v.z;
        y = this.v.y - (s == 'show' ? 0.3 : 0.75);
        if (s == 'aim' || s == 'swing') {
          this.float.visible = true;
          this.float.position.set(x, y, z);
        }
      }
      const sag = s == 'wait' || s == 'bite' ? 0.5 : s == 'reel' ? 0.3 * (1 - to1(this.ten * 2)) : 0.05;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        A.setXYZ(i, this.v.x + (x - this.v.x) * u, this.v.y + (y - this.v.y) * u - sag * 4 * u * (1 - u), this.v.z + (z - this.v.z) * u);
      }
      A.needsUpdate = true;
    },
  });
}
