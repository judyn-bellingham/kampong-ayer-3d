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
    st: 'ground', // ground, air, swim, climb
    sy: 0, // the height that is drawn; follows y smoothly on stairs
    w: 0, // where in the stride
    thud: 0,
    wade: 0,

    use(k) {
      // dressed like the driver in the boat
      k.FOLK.me = { sh: '#f3efe4', tr: '#39424d', hair: '#1a1310', sk: '#9a6a48', p: 160 };
    },
    ready() {
      const { T, mkP, painted, tex } = LIFE.k,
        p = (this.p = mkP('me')),
        skin = LIFE.house.lamplit(painted({ roughness: 0.72 }));
      p.root.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = false; // the shadow map is not redrawn for every step, so a soft spot on the floor stands in for it
        if (o.material.vertexColors) o.material = skin;
      });
      p.root.visible = false;
      LIFE.group.add(p.root);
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
      this.show(false);
      LIFE.group.add(this.p.root);
    },
    show(v) {
      this.p.root.visible = this.spot.visible = v;
    },
    // stand here
    put(x, y, z, a) {
      Object.assign(this, { x, y, z, a, sy: y, vx: 0, vz: 0, vy: 0, st: 'ground', thud: 0, way: null });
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
      if (LIFE.mode != 'foot' || LIFE.k.G.paused || this.st != 'ground' || this.way) return;
      this.st = 'air';
      this.vy = JUMP;
      LIFE.k.G.noise(0.07, 420, 0.05);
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
      this.asked = Math.hypot(wx, wz) > 0.1;
      if (this.st == 'climb') this.climbing(dt);
      else {
        const wet = this.st == 'swim',
          air = this.st == 'air',
          top = wet ? (I.run ? CRAWL : SWIM) : (I.run ? RUN : WALK) * (this.grade || 1) * (1 - this.wade * 0.45),
          k = Math.min(1, dt * (air ? 1.6 : wet ? 3 : 11));
        this.vx += (wx * top - this.vx) * k;
        this.vz += (wz * top - this.vz) * k;
        const v = this.speed;
        if (v > 0.25 && this.asked) this.a += turn(this.a, -Math.atan2(this.vz, this.vx)) * Math.min(1, dt * (wet ? 4 : 11));
        const n = Math.max(1, Math.ceil((v * dt) / 0.16));
        for (let i = 0; i < n; i++) this.move(this.vx * (dt / n), this.vz * (dt / n), g);
        this.squeeze(dt);
        this.fall(dt, g, t);
      }
      this.sy += (this.y - this.sy) * Math.min(1, dt * (this.st == 'ground' ? 15 : 60));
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
      if (go(dx, dz)) return;
      // slide along the edge
      for (const a of [0.45, -0.45, 0.9, -0.9, 1.3, -1.3]) {
        const c = Math.cos(a),
          s = Math.sin(a);
        if (go((dx * c - dz * s) * c, (dx * s + dz * c) * c)) return;
      }
      this.vx *= 0.4;
      this.vz *= 0.4;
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
          G.noise(0.09, 300, 0.05 + this.thud * 0.1);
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
        LIFE.k.G.noise(0.1, 380, 0.07);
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
      if (this.st == 'ground') {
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
          if (go) LIFE.k.G.noise(0.22, 700, 0.022);
        }
      } else {
        const s = Math.sin(this.w);
        pose(
          p,
          { a0: 2.5 + s * 0.45, a1: 2.5 - s * 0.45, l0: 0.75 + s * 0.45, l1: 0.75 - s * 0.45, s0: -1.05, s1: -1.05, ln: -0.08 },
          k(12),
        );
      }
      this.tilt = (this.tilt || 0) + (tilt - (this.tilt || 0)) * k(5);
      this.low = (this.low || 0) + (low - (this.low || 0)) * k(20);
      this.draw();
    },
    draw(now) {
      const r = this.p.root;
      if (now) this.tilt = this.low = 0;
      r.position.set(this.x, this.sy + HIP - (this.low || 0), this.z);
      r.rotation.set(0, this.a, this.tilt || 0);
      // the soft shadow lies on whatever is below
      const f = LIFE.ground.floor(this.x, this.z, this.y, 0.3) || (this.st != 'swim' && { y: LIFE.ground.land(this.x, this.z) ?? -9 }),
        m = this.spot,
        h = f ? this.sy - f.y : 9;
      m.visible = r.visible && !!f && h < 2.4 && this.st != 'swim';
      if (!m.visible) return;
      const d = f.d,
        q = d ? Math.atan2(d.y1 - d.y0, 2 * d.hx) : 0;
      m.position.set(this.x, f.y + 0.035 + Math.abs(q) * 0.05, this.z);
      m.rotation.set(0, d ? d.a || 0 : 0, q);
      m.material.opacity = 0.5 * (1 - to1(h / 2.4));
      m.scale.setScalar(1 + Math.max(0, h) * 0.3);
    },
    foot(r) {
      const { G } = LIFE.k,
        wood = !!this.floor?.d;
      if (this.wade > 0.05) G.noise(0.16, 800, 0.03);
      else G.noise(wood ? 0.055 : 0.07, wood ? 300 + Math.random() * 160 : 900, (wood ? 0.055 : 0.016) * (0.7 + 0.6 * r));
      if (this.wade > 0.05) LIFE.k.ringAt(this.x, this.z, 0.04);
    },
    // where the camera looks: the head, wherever the figure is
    eye(v) {
      if (LIFE.mode == 'foot') return v.set(this.x, this.sy + (this.st == 'swim' ? 1.25 : 1.46), this.z);
      this.p.root.updateWorldMatrix(true, false);
      return v.setFromMatrixPosition(this.p.root.matrixWorld).add(this.eyeUp ??= new LIFE.k.T.Vector3(0, 0.58, 0));
    },
  });
}
