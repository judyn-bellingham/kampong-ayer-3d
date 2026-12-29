'use strict';
// The player on foot: walking, running, jumping, swimming and climbing out, with a jointed figure that follows.
// x, y, z is where the feet are. a is the way the figure faces.
{
  const WALK = 2.4,
    RUN = 5.6,
    SWIM = 1.7,
    CRAWL = 2.5,
    JUMP = 5.3,
    FALL = 13.2,
    R = 0.27, // how wide the body is
    HIP = 0.87;
  const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)),
    to1 = (v) => Math.max(0, Math.min(1, v));

  LIFE.add('player', {
    x: 0,
    y: 0,
    z: 0,
    a: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    st: 'ground', // ground, air, swim, climb, sit, lie
    job: null, // something that takes a moment, such as eating: { k, t, d, then, item }
    sy: 0, // the height that is drawn; follows y smoothly on stairs
    w: 0, // where in the stride
    thud: 0,
    wade: 0,

    // the figure in the clothes of the moment. The old one goes, and the new one takes its place and its pose
    dress() {
      const { mkP, painted } = LIFE.k,
        old = this.p,
        p = (this.p = mkP(LIFE.wardrobe.look()));
      this.skin ??= LIFE.house.lamplit(painted({ roughness: 0.72 }));
      p.root.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = false; // the shadow map is not redrawn for every step, so a soft spot on the floor stands in for it
        if (o.material.vertexColors) o.material = this.skin;
      });
      if (p.skirt) p.skirt.material.side = LIFE.k.T.DoubleSide;
      p.root.visible = !!old?.root.visible;
      (old?.root.parent || LIFE.group).add(p.root);
      if (old) {
        p.root.position.copy(old.root.position);
        p.root.rotation.copy(old.root.rotation);
        p.q = old.q;
        old.root.removeFromParent();
      }
      this.look0 = p.n;
      p.arm[0].add(this.prop);
      p.hip.add(this.brolly);
    },
    // things in the hand
    props() {
      const { T, kit, cyl, painted } = LIFE.k,
        H = LIFE.house;
      this.prop = new T.Group();
      this.prop.position.set(0.05, -0.55, 0);
      this.things = {};
      const make = (n, f) => {
        const g = new T.Group(),
          k = kit(g);
        f(k);
        k.end();
        g.traverse((o) => o.isMesh && (o.castShadow = false));
        g.visible = false;
        this.prop.add(g);
        this.things[n] = g;
      };
      make('phone', (k) => {
        k.b(H.shiny, '#14181c', 0, -0.08, 0, 0.022, 0.17, 0.085);
        k.b(H.shiny, '#8fd4f5', -0.013, -0.07, 0, 0.004, 0.15, 0.072);
      });
      make('cup', (k) => k.a(H.shiny, cyl(0.045, 0.034, 0.1, 12), '#f4f1ea', 0.03, 0, 0));
      make('plate', (k) => {
        k.a(H.shiny, cyl(0.12, 0.08, 0.03, 16), '#f4f1ea', 0.06, 0, 0);
        k.a(H.shiny, LIFE.k.ball, '#e9c46a', 0.06, 0.03, 0, 0.08, 0.035, 0.08);
      });
      make('food', (k) => k.a(H.shiny, LIFE.k.ball, '#f4c22b', 0.04, 0, 0, 0.05, 0.035, 0.08));
      make('spoon', (k) => k.a(H.shiny, cyl(0.008, 0.008, 0.3, 6), '#b9bfc0', 0.06, -0.08, 0, 1, 1, 1, 0, 0, 0.3));
      make('bulu', (k) => {
        k.a(H.wood, cyl(0.007, 0.007, 0.7, 6), '#c79a5e', 0.08, -0.3, 0, 1, 1, 1, 0, 0, 0.25);
        for (let i = 0; i < 3; i++) k.a(H.cloth, LIFE.k.ball, ['#d2402a', '#ffc72e', '#2a78b8'][i], 0.17 + i * 0.012, -0.66 - i * 0.02, (i - 1) * 0.03, 0.012, 0.07, 0.03);
      });
      make('box', (k) => {
        k.b(H.paint, '#c99a62', 0.2, -0.05, 0.2, 0.34, 0.26, 0.46);
        k.b(H.paint, '#ffc72e', 0.2, 0.06, 0.2, 0.35, 0.05, 0.47);
      });
      // an umbrella in the village's favourite colours
      const g = (this.brolly = new T.Group()),
        n = 8,
        P = [],
        C = [],
        c = new T.Color();
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 3; j++) {
          const at = (a, e) => {
            const w = (a / n) * 6.2832,
              r = (e / 3) * 0.78;
            return [Math.cos(w) * r, 0.24 * Math.cos((e / 3) * 1.45), Math.sin(w) * r];
          };
          c.set(i % 2 ? '#ffc72e' : '#d2402a');
          for (const q of [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1)]) {
            P.push(...q);
            C.push(c.r, c.g, c.b);
          }
        }
      const b = new T.BufferGeometry();
      b.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      b.setAttribute('color', new T.Float32BufferAttribute(C, 3));
      b.computeVertexNormals();
      const top = new T.Mesh(b, painted({ roughness: 0.7, side: T.DoubleSide })),
        k = kit(g);
      top.position.y = 0.92;
      k.a(H.shiny, cyl(0.011, 0.011, 1.2, 6), '#5b3d27', 0, 0.56, 0);
      k.end();
      g.add(top);
      g.position.set(0.3, 0.28, -0.2);
      g.rotation.z = 0.12;
      g.visible = false;
    },
    ready() {
      const { T, tex } = LIFE.k;
      this.props();
      this.dress();
      const m = (this.spot = new T.Mesh(
        new T.PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({
          color: 0x000000,
          map: null,
          alphaMap: tex(64, 64, (g) => {
            const q = g.createRadialGradient(32, 32, 2, 32, 32, 31);
            q.addColorStop(0, '#fff');
            q.addColorStop(0.45, '#999');
            q.addColorStop(1, '#000');
            g.fillStyle = q;
            g.fillRect(0, 0, 64, 64);
          }),
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        }),
      ));
      m.rotation.order = 'YXZ';
      m.visible = false;
      LIFE.group.add(m);
    },
    reset() {
      if (!this.p) return;
      this.job = this.far = null;
      if (this.look0 != LIFE.wardrobe.look()) this.dress(); // another saved game, other clothes
      this.show(false);
      LIFE.group.add(this.p.root);
    },
    // out of the picture, while the player looks through the camera
    hide(v) {
      if (this.hid === v) return;
      this.hid = v;
      this.p.root.traverse((o) => o.isMesh && (o.layers.mask = v ? 0 : 1));
      this.spot.layers.mask = v ? 0 : 1;
    },
    // ---- things that take a moment. The player stands still, and then it has happened
    do(k, d, then, item) {
      this.job = { k, t: 0, d, then, item };
      this.vx = this.vz = 0;
    },
    working(dt) {
      const J = this.job;
      J.t += dt;
      if (J.t < J.d) return;
      this.job = null;
      J.then?.();
    },
    // ---- sitting and lying. e: where to stand up again
    sit(x, y, z, a, e, seat) {
      Object.assign(this, { st: 'sit', x, z, y, a, up1: e, seat, vx: 0, vz: 0, vy: 0, thud: 0, way: null, free: 0 });
      LIFE.noise(0.12, 260, 0.05);
      LIFE.emit('sat', seat);
    },
    lie(x, y, z, a, e) {
      Object.assign(this, { st: 'lie', x, z, y, a, up1: e, vx: 0, vz: 0, vy: 0, thud: 0, way: null });
      LIFE.camera.aim(a + 2.2, 0.62);
    },
    rise() {
      const e = this.up1,
        s = this.sy;
      this.put(...e, this.a);
      this.sy = s;
      this.seat = null;
      LIFE.noise(0.1, 320, 0.04);
    },
    show(v) {
      this.p.root.visible = this.spot.visible = v;
    },
    // stand here
    put(x, y, z, a) {
      Object.assign(this, { x, y, z, a, sy: y, vx: 0, vz: 0, vy: 0, st: 'ground', thud: 0, way: null, seat: null, far: null });
      const r = this.p.root;
      if (r.parent !== LIFE.group) LIFE.group.add(r);
      this.show(true);
      this.draw(1);
    },
    get speed() {
      return Math.hypot(this.vx, this.vz);
    },
    // height of the river here
    water() {
      return LIFE.k.waveH(this.x, this.z);
    },

    jump() {
      if (LIFE.mode != 'foot' || LIFE.k.G.paused || this.way || this.job || LIFE.ui.still || LIFE.photos.on || LIFE.knack.on) return;
      if (this.st == 'sit') return this.rise();
      if (this.st != 'ground') return;
      this.st = 'air';
      this.vy = JUMP;
      LIFE.noise(0.07, 420, 0.05);
    },
    // walk by itself to a point, then do something. Only for a few steps, such as going to the edge of the jetty
    walkTo(x, z, then) {
      this.way = { x, z, then, t: 0 };
    },
    // up out of the water, or onto something: hands first, then a step forward
    climb(x, y, z) {
      const h = y - this.y;
      this.st = 'climb';
      this.vx = this.vz = this.vy = 0;
      this.cl = { x0: this.x, y0: this.y, z0: this.z, x, y, z, t: 0, d: 0.55 + h * 0.36 };
      this.a = -Math.atan2(z - this.z, x - this.x);
    },

    step(dt, t) {
      if (LIFE.mode != 'foot') return;
      const g = LIFE.ground;
      let I = LIFE.input.read(dt);
      const c = LIFE.camera.yaw;
      let wx = Math.cos(c) * I.y + Math.sin(c) * I.x,
        wz = -Math.sin(c) * I.y + Math.cos(c) * I.x;
      const by = LIFE.route.guide(I, dt);
      if (by) {
        [wx, wz] = by;
        I = { ...I, run: !!by[2] };
        // the camera comes round slowly, unless the player looks about
        if ((wx || wz) && LIFE.input.looked > 2) LIFE.camera.yaw += Math.atan2(Math.sin(-Math.atan2(wz, wx) - c), Math.cos(-Math.atan2(wz, wx) - c)) * Math.min(1, dt * 1.6);
      }
      if (this.way) {
        const q = this.way,
          dx = q.x - this.x,
          dz = q.z - this.z,
          d = Math.hypot(dx, dz);
        q.t += dt;
        if (d < 0.12 || q.t > 3) {
          this.way = null;
          this.vx = this.vz = 0;
          q.then();
          if (LIFE.mode != 'foot') return;
        } else {
          const k = Math.min(1, d * 2.2 + 0.25);
          wx = (dx / d) * k;
          wz = (dz / d) * k;
          I = { ...I, run: false };
        }
      }
      if (this.job || LIFE.knack.on) wx = wz = 0;
      this.asked = Math.hypot(wx, wz) > 0.1;
      if (this.job) this.working(dt);
      if (LIFE.mode != 'foot') return;
      if (this.st == 'sit' || this.st == 'lie') {
        // let go of the keys first, then any step gets up
        if (!this.asked) this.free = 1;
        else if (this.free && this.st == 'sit') this.rise();
      } else if (this.far) this.across(dt);
      else if (this.st == 'climb') this.climbing(dt);
      else {
        const wet = this.st == 'swim',
          air = this.st == 'air',
          run = I.run && !LIFE.energy.tired && !LIFE.photos.on,
          top = wet ? (run ? CRAWL : SWIM) : (run ? RUN : WALK) * (LIFE.energy.v <= 0 ? 0.7 : 1) * (this.grade || 1) * (1 - this.wade * 0.45),
          k = Math.min(1, dt * (air ? 1.6 : wet ? 3 : 11));
        this.vx += (wx * top - this.vx) * k;
        this.vz += (wz * top - this.vz) * k;
        const v = this.speed;
        if (v > 0.25 && this.asked) this.a += turn(this.a, -Math.atan2(this.vz, this.vx)) * Math.min(1, dt * (wet ? 4 : 11));
        const n = Math.max(1, Math.ceil((v * dt) / 0.16));
        for (let i = 0; i < n; i++) this.move(this.vx * (dt / n), this.vz * (dt / n), g);
        if (!wet && !air && (this.km = (this.km || 0) + v * dt) > 10) {
          this.km -= 10;
          LIFE.emit('walked', 10);
        }
        this.squeeze(dt);
        this.fall(dt, g, t);
      }
      this.sy += (this.y - this.sy) * Math.min(1, dt * (this.st == 'ground' ? 15 : this.st == 'sit' || this.st == 'lie' ? 9 : 60));
      this.animate(dt, t);
    },

    // one small move sideways: never through a wall, and never off an edge unless the player jumps
    move(dx, dz, g) {
      if (!dx && !dz) return;
      const free = (x, z) => {
          if (this.st != 'ground') return true;
          const f = g.foot(x, z, this.y);
          return f ? f.y >= this.y - (this.floor?.d?.prop ? 1.2 : g.DROP) : this.y < 0.45;
        },
        go = (u, w) => {
          const p = { x: this.x + u, z: this.z + w };
          g.clear(p, R, this.y, this.st == 'swim' ? 1 : 1.62);
          this.people(p);
          const l = g.land(p.x, p.z);
          if (l != null && l > this.y + 0.9 && !g.floor(p.x, p.z, this.y, 0.9)) return false;
          if (Math.hypot(p.x - this.x, p.z - this.z) > Math.hypot(u, w) + 0.3 || !free(p.x, p.z)) return false;
          this.x = p.x;
          this.z = p.z;
          return true;
        };
      const x0 = this.x,
        z0 = this.z,
        L = Math.hypot(dx, dz);
      const did = go(dx, dz);
      if (did && (this.st != 'ground' || Math.hypot(this.x - x0, this.z - z0) > L * 0.3)) return;
      if (this.st == 'ground') {
        // straight against the end of a railing or a door post: slip past it, on the side that is open
        for (const s of [0.42, -0.42, 0.68, -0.68]) {
          const e = Math.sign(s),
            px = (-dz / L) * e,
            pz = (dx / L) * e,
            x = this.x + (-dz / L) * s + (dx / L) * 0.4,
            z = this.z + (dx / L) * s + (dz / L) * 0.4,
            q = { x, z };
          if ((g.clear(q, 0.25, this.y) && Math.hypot(q.x - x, q.z - z) > 0.03) || !free(x, z)) continue;
          if (go(px * L * 0.8, pz * L * 0.8)) return;
        }
      }
      if (did) return;
      // slide along the edge
      for (const a of [0.45, -0.45, 0.9, -0.9, 1.3, -1.3]) {
        const c = Math.cos(a),
          s = Math.sin(a);
        if (go((dx * c - dz * s) * c, (dx * s + dz * c) * c)) return;
      }
      if (this.st == 'ground' && this.over(dx / L, dz / L, g)) return;
      this.vx *= 0.4;
      this.vz *= 0.4;
    },
    // a small hole between two platforms: one long step across, when there is floor on the other side
    over(ux, uz, g) {
      for (const d of [0.4, 0.55, 0.7, 0.85]) {
        const x = this.x + ux * d,
          z = this.z + uz * d,
          f = g.foot(x, z, this.y),
          q = { x, z };
        if (!f || f.y < this.y - g.DROP || (g.clear(q, R, f.y) && Math.hypot(q.x - x, q.z - z) > 0.03) || g.crossed(this.x, this.z, x, z, this.y)) continue;
        this.far = { x0: this.x, z0: this.z, y0: this.y, x, z, y: f.y, t: 0, d: d / Math.max(2, this.speed) };
        return true;
      }
      return false;
    },
    across(dt) {
      const e = this.far,
        k = Math.min(1, (e.t += dt) / e.d);
      this.x = e.x0 + (e.x - e.x0) * k;
      this.z = e.z0 + (e.z - e.z0) * k;
      this.y = e.y0 + (e.y - e.y0) * k + 0.06 * Math.sin(k * Math.PI);
      if (k < 1) return;
      this.y = e.y;
      this.far = null;
    },
    // walk round people, and they wait for a moment instead of walking through you
    people(p) {
      if (this.past > 0) return;
      for (const q of this.near ?? []) {
        const dx = p.x - q[0],
          dz = p.z - q[1],
          d = Math.hypot(dx, dz);
        if (d < 0.5 && d > 0.01) {
          p.x += (dx / d) * (0.5 - d);
          p.z += (dz / d) * (0.5 - d);
          this.met = 1;
        }
      }
    },
    // someone standing in the middle of a narrow gangway steps aside after a moment
    squeeze(dt) {
      this.past = Math.max(0, (this.past || 0) - dt);
      this.held = this.met && this.asked ? (this.held || 0) + dt : 0;
      this.met = 0;
      if (this.held > 0.7) {
        this.held = 0;
        this.past = 1.4;
      }
    },
    look(dt) {
      const l = (this.near = []),
        { G } = LIFE.k;
      for (const w of LIFE.k.walkers()) {
        if (w.wx == null) continue;
        const d = Math.hypot(w.wx - this.x, w.wz - this.z);
        if (d > 3 || Math.abs(this.y - 3.35) > 2) continue;
        l.push([w.wx, w.wz]);
        if (d < 1.05) w.s -= w.v * dt;
      }
      for (const w of G.ppl) {
        const r = w.root.position;
        if (w.st == 'wait' && Math.abs(r.y - HIP - this.y) < 1 && Math.hypot(r.x - this.x, r.z - this.z) < 3) l.push([r.x, r.z]);
      }
    },

    fall(dt, g, t) {
      this.look(dt);
      const h = this.water(),
        { G } = LIFE.k;
      this.wade = 0;
      if (this.st == 'ground') {
        const f = g.foot(this.x, this.z, this.y);
        if (!f || f.y < this.y - g.DROP) {
          this.floor = null;
          this.st = 'air';
          this.vy = 0;
          return;
        }
        this.y = f.y;
        const d = f.d,
          k = d && d.y0 != d.y1 ? Math.abs(d.y1 - d.y0) / (2 * d.hx) : 0;
        this.grade = 1 / (1 + k * 0.75);
        this.floor = f;
        this.wade = to1((h - f.y) / 0.9);
        if (f.y < h - 0.95) this.swim(0);
      } else if (this.st == 'air') {
        const y0 = this.y;
        this.vy -= FALL * dt;
        this.y += this.vy * dt;
        g.clear(this, R, this.y, 1.62); // coming down beside a railing or a table, not inside it
        const f = this.vy <= 0 && g.foot(this.x, this.z, y0, 0.12);
        if (f && this.y <= f.y) {
          this.thud = to1(-this.vy / 9);
          this.y = this.sy = f.y;
          this.vy = 0;
          this.st = 'ground';
          this.floor = f;
          LIFE.noise(0.09, 300, 0.05 + this.thud * 0.1);
        } else if (this.y < h - 0.95) this.swim(1);
        else if (this.y < h - 0.2 && this.vy < -4 && !this.wet) {
          this.wet = 1;
          G.splash(this.x, this.z, Math.min(1.7, -this.vy / 7));
        }
      } else if (this.st == 'swim') {
        // deep enough to float, with the head out
        const y = h - 1.02 + Math.sin(t * 1.9) * 0.03;
        this.vy += ((y - this.y) * 26 - this.vy * 7) * dt;
        this.y += this.vy * dt;
        const f = g.floor(this.x, this.z, this.y, 1.25),
          l = g.land(this.x, this.z),
          q = Math.max(f ? f.y : -9, l ?? -9);
        if (q > h - 0.84 && q < this.y + 1.3) {
          this.st = 'ground';
          this.y = q;
          this.vy = 0;
          this.wet = 0;
        }
        this.edge(dt, g);
      }
    },
    swim(hard) {
      const { G } = LIFE.k;
      if (hard && !this.wet) G.splash(this.x, this.z, 1.2);
      this.wet = 1;
      this.st = 'swim';
      this.vy = Math.max(-2.2, this.vy * 0.25);
      if (!this.told) {
        this.told = 1;
        G.say('Swim to steps, a jetty or your boat to climb out', 4);
      }
    },
    // the closest edge above the water to pull yourself up on
    edge(dt, g) {
      if ((this.et = (this.et || 0) - dt) > 0) return;
      this.et = 0.2;
      this.up = null;
      const roofed = g.floor(this.x, this.z, 0, 4)?.y > 1.4; // under a high deck: no way up through the boards
      let m = 9;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832;
        for (const r of [0.05, 0.6, 1.1, 1.6]) {
          const x = this.x + Math.cos(a) * r,
            z = this.z - Math.sin(a) * r,
            f = g.floor(x, z, 0, 3.9);
          if (!f || f.y < 0.25 || f.d.y0 != f.d.y1 || (roofed && f.y > 1.4)) continue;
          // a little further in, clear of the railing
          const p = { x: x + Math.cos(a) * 0.3, z: z - Math.sin(a) * 0.3 };
          g.clear(p, R, f.y);
          const q = g.floor(p.x, p.z, f.y, 0.1),
            d = Math.hypot(p.x - this.x, p.z - this.z);
          if (q && Math.abs(q.y - f.y) < 0.15 && d < m && d < 2.3) {
            m = d;
            this.up = [p.x, q.y, p.z];
          }
          break;
        }
      }
    },
    climbing(dt) {
      const c = this.cl;
      c.t += dt;
      const k = Math.min(1, c.t / c.d),
        u = to1(k / 0.8),
        f = to1((k - 0.62) / 0.38),
        e = f * f * (3 - 2 * f);
      this.y = c.y0 + (c.y - c.y0) * u;
      this.x = c.x0 + (c.x - c.x0) * e;
      this.z = c.z0 + (c.z - c.z0) * e;
      this.w += dt * 9;
      if (k >= 1) {
        this.y = c.y;
        this.st = 'ground';
        this.wet = 0;
        this.up = null;
        LIFE.noise(0.1, 380, 0.07);
      }
    },

    // ---- the figure
    animate(dt, t) {
      const p = this.p,
        { pose } = LIFE.k,
        v = this.speed,
        k = (q) => Math.min(1, dt * q);
      let low = 0,
        tilt = 0;
      this.thud = Math.max(0, this.thud - dt * 3);
      if (this.st == 'sit' || this.st == 'lie') {
        const sit = this.st == 'sit',
          D = turn(this.a, LIFE.camera.yaw);
        tilt = sit ? 0 : Math.PI / 2;
        pose(
          p,
          sit
            ? { l0: 1.5, l1: 1.5, s0: -1.42, s1: -1.5, a0: 0.55, a1: 0.55, o0: 0.12, o1: 0.12, ln: 0.06, ht: Math.abs(D) < 1.9 ? Math.max(-0.75, Math.min(0.75, D)) : 0, sd: Math.sin(t * 1.1) * 0.01, m: 0.012, ...this.hands(t) }
            : { l0: 0.04, l1: -0.02, s0: -0.05, s1: -0.03, a0: 0.12, a1: 0.12, o0: 0.16, o1: 0.16, hd: 0.06, m: 0.012 + 0.006 * Math.sin(t * 1.6) },
          k(12),
        );
      } else if (this.st == 'ground') {
        const r = to1((v - 2.7) / 2.4),
          amp = to1(v / 1.3),
          w0 = this.w;
        this.w += v * dt * (4.3 - 1.75 * r);
        const s = Math.sin(this.w),
          c = Math.cos(this.w),
          l = (0.5 + 0.42 * r) * amp,
          bend = (0.72 + 0.85 * r) * amp,
          sq = this.thud;
        if (amp > 0.2 && Math.floor(w0 / Math.PI) != Math.floor(this.w / Math.PI)) this.foot(r);
        low = 0.84 * (1 - Math.cos(l * Math.abs(s))) * 0.85 + sq * 0.16;
        const D = turn(this.a, LIFE.camera.yaw),
          still = 1 - amp;
        pose(
          p,
          {
            l0: s * l + sq * 0.6,
            l1: -s * l + sq * 0.6,
            s0: -0.05 - Math.max(0, c) * bend - sq * 1.1,
            s1: -0.05 - Math.max(0, -c) * bend - sq * 1.1,
            a0: -s * (0.42 + 0.5 * r) * amp + 0.05 + 0.25 * r,
            a1: s * (0.42 + 0.5 * r) * amp + 0.05 + 0.25 * r,
            o0: 0.09 + 0.08 * r,
            o1: 0.09 + 0.08 * r,
            sd: s * 0.03 * amp + Math.sin(t * 1.3) * 0.012 * still,
            ln: -0.03 * amp - 0.17 * r - sq * 0.25,
            ht: Math.abs(D) < 1.9 ? Math.max(-0.75, Math.min(0.75, D)) * (0.75 * still + 0.25) : Math.sin(t * 0.5) * 0.2,
            m: 0.012,
            ...this.hands(t),
          },
          k(16),
        );
      } else if (this.st == 'air') {
        const u = this.vy > 0;
        pose(
          p,
          u
            ? { l0: 0.95, l1: 0.2, s0: -1.25, s1: -0.7, a0: 1.5, a1: 0.9, o0: 0.45, o1: 0.45, ln: -0.1 }
            : {
                l0: 0.35,
                l1: -0.1,
                s0: -0.5,
                s1: -0.35,
                a0: this.vy < -7 ? 2.6 : 1.1,
                a1: this.vy < -7 ? 2.6 : 1.1,
                o0: 0.75,
                o1: 0.75,
                m: this.vy < -6 ? 0.06 : 0.012,
              },
          k(10),
        );
      } else if (this.st == 'swim') {
        const go = to1(v / 1.2);
        this.w += dt * (3 + v * 2.4);
        const s = Math.sin(this.w),
          f = Math.sin(this.w * 2.6);
        tilt = -0.12 - go * 1.12;
        low = go * -0.12;
        pose(
          p,
          {
            a0: go ? 1.75 + s * 1.15 : 1 + s * 0.35,
            a1: go ? 1.75 - s * 1.15 : 1 - s * 0.35,
            o0: 0.3 + (1 - go) * 0.6,
            o1: 0.3 + (1 - go) * 0.6,
            l0: f * 0.32,
            l1: -f * 0.32,
            s0: -0.25,
            s1: -0.25,
            hd: go * 0.85,
            sd: s * 0.12 * go,
            m: 0.02,
          },
          k(9),
        );
        if ((this.rp = (this.rp || 0) - dt * (0.6 + go)) < 0) {
          this.rp = 1;
          LIFE.k.ringAt(this.x, this.z, 0.04 + go * 0.05);
          if (go) LIFE.noise(0.22, 700, 0.022);
        }
      } else {
        const s = Math.sin(this.w);
        pose(
          p,
          { a0: 2.5 + s * 0.45, a1: 2.5 - s * 0.45, l0: 0.75 + s * 0.45, l1: 0.75 - s * 0.45, s0: -1.05, s1: -1.05, ln: -0.08 },
          k(12),
        );
      }
      this.carry(t);
      this.tilt = (this.tilt || 0) + (tilt - (this.tilt || 0)) * k(5);
      this.low = (this.low || 0) + (low - (this.low || 0)) * k(20);
      this.draw();
    },
    // on the deck of the boat, where walking about is not possible
    standing(dt, t) {
      LIFE.k.pose(this.p, { l0: 0.06, l1: -0.06, s0: -0.05, s1: -0.05, a0: 0.05, a1: 0.05, o0: 0.1, o1: 0.1, sd: Math.sin(t * 1.3) * 0.012, m: 0.012, ...this.hands(t) }, Math.min(1, dt * 12));
      this.carry(t);
    },
    walking(dt, v) {
      this.w += dt * v * 3.6;
      const s = Math.sin(this.w),
        c = Math.cos(this.w);
      LIFE.k.pose(this.p, { l0: s * 0.6, l1: -s * 0.6, s0: -0.05 - Math.max(0, c) * 0.9, s1: -0.05 - Math.max(0, -c) * 0.9, a0: -s * 0.4, a1: s * 0.4, o0: 0.3, o1: 0.3, ln: -0.05 }, Math.min(1, dt * 14));
    },
    // what the arms do besides walking: working, holding the phone, holding the umbrella
    hands(t) {
      const J = this.job;
      if (J) {
        const u = J.t,
          s = Math.sin(u * 6);
        switch (J.k) {
          case 'eat':
          case 'drink':
            return { a0: 1.75 + Math.max(0, Math.sin(u * 5)) * 0.55, o0: -0.35, a1: 0.9, o1: -0.2, hd: -0.05, m: 0.012 + Math.max(0, -Math.sin(u * 5)) * 0.03 };
          case 'cook':
            if (J.sub == 'tap') return { a0: 1.15 + (LIFE.knack.held ? 0.05 : 0.5), o0: 0, a1: 0.95, o1: 0.05, ln: -0.14, hd: -0.12 };
            if (J.sub == 'flip' || J.sub == 'hold') return { a0: 1.2 + Math.sin(u * 2) * 0.05, o0: 0.1, a1: 0.35, o1: 0.35, ln: -0.1, hd: -0.14 };
            return { a0: 1.25 + s * 0.12, o0: 0.05 + Math.cos(u * 6) * 0.16, a1: 0.95, o1: 0.1, ln: -0.12, hd: -0.12 };
          case 'bath':
            return { a0: u % 0.85 < 0.4 ? 0.8 : 2.9, a1: 0.3, o0: 0.1, ln: u % 0.85 < 0.4 ? -0.4 : -0.05, l0: 0, l1: 0 };
          case 'water':
            return { a0: 1.1 + Math.sin(u * 3) * 0.08, o0: 0.05, a1: 0.2, ln: -0.18, hd: -0.12 };
          case 'door':
            return { a0: 1.35, o0: 0.1, a1: 0.1 };
          case 'serve':
            return { a0: 0.9 + s * 0.12, a1: 0.9 - s * 0.12, o0: 0, o1: 0, ln: -0.06, hd: -0.05 };
          case 'read':
            return { a0: 1.05, a1: 1.05, o0: -0.12, o1: -0.12, hd: -0.25 };
          case 'pet':
            return { a0: 0.95 + Math.sin(u * 5) * 0.12, o0: 0.05, a1: 0.35, ln: -0.75, l0: 0.75, l1: 0.35, s0: -1.35, s1: -1.2, hd: -0.05 };
          case 'throw':
            return { a0: u < 0.3 ? -0.7 : 1.9, o0: 0.1, a1: 0.3, ln: u < 0.3 ? 0.1 : -0.16 };
          case 'feather':
            return { a0: 1.05 + Math.sin(u * 6.9) * 0.5, o0: 0.1, a1: 0.1, ln: -0.12, hd: -0.2 };
          case 'pick':
            return { a0: 1.2 + s * 0.2, a1: 1.1 - s * 0.2, o0: -0.05, o1: -0.05, ln: -0.38, l0: 0.2, l1: -0.1, hd: -0.05 };
          case 'lift':
            return u < 0.5 ? { ln: -0.85, a0: 1.1, a1: 1.1, l0: 0.5, l1: 0.5, s0: -0.9, s1: -0.9, o0: 0, o1: 0 } : { a0: 1.15, a1: 1.15, o0: -0.05, o1: -0.05 };
        }
        return null;
      }
      if (LIFE.fishing.on) return LIFE.fishing.pose(t);
      if (LIFE.photos.on?.self) return { a0: 1.42, o0: 0.34, hd: 0.06, m: 0.009, ht: 0 };
      if (this.wet1) return { a0: 0.95, o0: -0.12, ...(LIFE.ui.open == 'phone' ? { a1: 1.25, o1: -0.25, hd: -0.18 } : null) };
      if (LIFE.ui.open == 'phone') return { a0: 1.2, o0: -0.28, hd: -0.2, ht: 0.05, ...(Math.sin(t * 2.2) > 0.4 ? { a1: 0.95, o1: -0.35 } : null) };
      return null;
    },
    // show what is in the hand
    carry() {
      const J = this.job,
        I = J?.item,
        n = J
          ? { eat: LIFE.bag.wet(I) ? 'cup' : LIFE.bag.ITEMS[I]?.hot ? 'plate' : 'food', drink: 'cup', cook: 'spoon', bath: 'cup', water: 'cup', feather: 'bulu', lift: J.t > 0.5 ? 'box' : '' }[J.k]
          : LIFE.ui.open == 'phone' && LIFE.mode == 'foot' && !this.wet1
            ? 'phone'
            : '';
      this.wet1 = LIFE.clock.out && !LIFE.knack.on && (this.st == 'ground' || this.st == 'air' || this.st == 'sit') && LIFE.bag.count('bag', 'payung') > 0;
      this.brolly.visible = !!this.wet1;
      if (n === this.had) return;
      this.had = n;
      for (const q in this.things) this.things[q].visible = q == n;
    },
    draw(now) {
      const r = this.p.root;
      if (now) this.tilt = this.low = 0;
      const flat = this.st == 'sit' ? 0.13 : this.st == 'lie' ? 0 : HIP;
      this.hip1 = now ? flat : (this.hip1 ?? HIP) + (flat - (this.hip1 ?? HIP)) * 0.25;
      r.position.set(this.x, this.sy + this.hip1 - (this.low || 0), this.z);
      r.rotation.set(0, this.a, this.tilt || 0);
      // the soft shadow lies on whatever is below
      const f = LIFE.ground.floor(this.x, this.z, this.y, 0.3) || (this.st != 'swim' && { y: LIFE.ground.land(this.x, this.z) ?? -9 }),
        m = this.spot,
        h = f ? this.sy - f.y : 9;
      m.visible = r.visible && !!f && h < 2.4 && !['swim', 'sit', 'lie'].includes(this.st);
      if (!m.visible) return;
      const d = f.d,
        q = d ? Math.atan2(d.y1 - d.y0, 2 * d.hx) : 0;
      m.position.set(this.x, f.y + 0.035 + Math.abs(q) * 0.05, this.z);
      m.rotation.set(0, d ? d.a || 0 : 0, q);
      m.material.opacity = 0.5 * (1 - to1(h / 2.4));
      m.scale.setScalar(1 + Math.max(0, h) * 0.3);
    },
    foot(r) {
      const wood = !!this.floor?.d;
      if (this.wade > 0.05) LIFE.noise(0.16, 800, 0.03);
      else LIFE.noise(wood ? 0.055 : 0.07, wood ? 300 + LIFE.rnd() * 160 : 900, (wood ? 0.055 : 0.016) * (0.7 + 0.6 * r));
      if (this.wade > 0.05) LIFE.k.ringAt(this.x, this.z, 0.04);
    },
    // where the camera looks: the head, wherever the figure is
    eye(v) {
      if (LIFE.mode == 'foot') return v.set(this.x, this.sy + (this.st == 'swim' ? 1.25 : this.st == 'sit' ? 0.78 : this.st == 'lie' ? 0.3 : 1.46), this.z);
      this.p.root.updateWorldMatrix(true, false);
      return v.setFromMatrixPosition(this.p.root.matrixWorld).add(this.eyeUp ??= new LIFE.k.T.Vector3(0, 0.58, 0));
    },
  });
}
