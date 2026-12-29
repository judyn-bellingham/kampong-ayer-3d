'use strict';
// Between the boat and the land: coming alongside, tying up, stepping ashore and back aboard.
// The boat's own handling stays in app.js. While it is tied up, this file only keeps it at its place.
{
  const HIP = 0.87,
    HELM = [-3.42, -0.5],
    BOW = 5.1,
    PACE = 3.1,
    turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  LIFE.add('docking', {
    home: null, // the berth at the house, in the same shape as the game's own stops
    tied: null, // where the boat lies: { s, b, x, z, a, foot: [x, y, z] }
    sl: null, // sliding in
    st: null, // the few steps between helm and shore

    ready() {
      const { T, G, TIP, painted, hideInMirror } = LIFE.k,
        H = LIFE.house,
        L = H.LD,
        u0 = H.at(0, 0),
        u1 = H.at(0, 1),
        u = [u1[0] - u0[0], u1[1] - u0[1]], // out to the river
        E = H.at(H.CX, L.z1 - 0.55),
        g = 1.05, // from the edge of the landing to the tip of the bow
        t = H.at(H.CX, L.z1 + g - 0.35),
        h = [-u[0], -u[1]],
        a = -Math.atan2(h[1], h[0]);
      this.home = {
        life: 1, // this file looks after it, and not the taxi game
        own: 1,
        n: 'home',
        bt: { x: t[0] - h[0] * TIP, z: t[1] - h[1] * TIP, a, h, tx: t[0], tz: t[1], g, c: 14, E: [E[0], L.y, E[1]], u },
        foot: [E[0], L.y, E[1]],
      };
      const b = this.home.bt;
      this.home.x = b.x;
      this.home.z = b.z;
      // the place for the boat, painted on the water: only shown while coming in
      const m = (this.mark = new T.Mesh(G.ringShape(), new T.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.85, depthWrite: false })));
      m.position.set(b.x, 0.34, b.z);
      m.rotation.y = b.a;
      m.visible = false;
      LIFE.group.add(m);
      hideInMirror.push(m);
      // a rope from the bow to a mooring post
      this.rope = new T.Mesh(new T.BufferGeometry(), painted({ roughness: 1 }));
      const R = 14;
      this.rope.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array((R + 1) * 4 * 3), 3));
      this.rope.geometry.setAttribute('normal', new T.BufferAttribute(new Float32Array((R + 1) * 4 * 3).fill(0.577), 3));
      this.rope.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array((R + 1) * 4 * 3).fill(0.62), 3));
      const ix = [];
      for (let i = 0; i < R; i++)
        for (let j = 0; j < 4; j++) {
          const p = i * 4 + j,
            q = i * 4 + ((j + 1) % 4);
          ix.push(p, q, p + 4, q, q + 4, p + 4);
        }
      this.rope.geometry.setIndex(ix);
      this.rope.material.side = T.DoubleSide;
      this.rope.frustumCulled = false;
      this.rope.visible = false;
      this.rope.n = R;
      LIFE.group.add(this.rope);
      hideInMirror.push(this.rope);
    },
    get busy() {
      return !!(this.sl || this.st);
    },
    reset() {
      this.refund();
      this.tied = this.sl = this.st = this.at = this.due = null;
      if (this.rope) this.rope.visible = this.mark.visible = false;
    },
    // a public jetty can be used when there is something to step onto. Worked out once
    spot(s) {
      if (s.foot !== undefined) return s.foot;
      const { G } = LIFE.k,
        q = G.quay(s),
        g = LIFE.ground;
      s.foot = null;
      if (s.only || !q.u) return null;
      for (const p of [...q.pts].reverse()) {
        const f = g.floor(p[0], p[2], p[1], 0.7);
        if (f && f.y > 0.2 && f.y > p[1] - 0.9) {
          s.foot = [p[0], f.y, p[2]];
          break;
        }
      }
      return s.foot;
    },
    // may the player leave the boat now? If not, a short reason, or '' when there is nothing to say
    why() {
      const { G } = LIFE.k;
      if (G.tour || G.race || G.auto || G.shop || G.wk || G.dk || G.halt || G.cine) return '';
      if (G.cop.k == 'chase' || G.cop.k == 'stop') return '';
      if (G.wet().length) return '';
      if (G.pass) return 'Drop off your passengers first';
      if (G.timed) return 'Finish your shift first';
      return null;
    },

    // called while driving. True when the berth at home is the one to aim for, so the game leaves its own jetties alone
    near(dt, v) {
      const { G } = LIFE.k,
        mine = this.aim(dt, v);
      if (!mine && G.mo?.s.life) G.mo = null; // put the picture of the home berth away
      return mine;
    },
    aim(dt, v) {
      const { G, SV } = LIFE.k,
        why = this.why(),
        H = this.home,
        d = Math.hypot(G.x - H.x, G.z - H.z);
      this.mark.visible = false;
      this.at = null;
      if (why === '') return false;
      let best = null;
      const near = (this.more || []).find((s) => Math.hypot(G.x - s.x, G.z - s.z) < 22);
      if (d < 26) best = H;
      else if (near) best = near;
      else {
        let m = 13;
        for (const s of G.stops) {
          const q = Math.hypot(s.x - G.x, s.z - G.z);
          if (q > 45 || s.crew || !this.spot(s)) continue;
          const b = G.berth(s),
            e = Math.hypot(b.x - G.x, b.z - G.z);
          if (e < m) {
            m = e;
            best = s;
          }
        }
      }
      if (!best) return false;
      const b = best.life ? best.bt : G.berth(best),
        f = G.fit(b),
        help = SV.help ? 1.6 : 1,
        ok = f.o < 4.2 * help && f.o > -2.4 && Math.abs(f.l) < 2.4 * help && Math.abs(f.r) < 0.75 * help;
      if (best.life && !why) {
        // the same picture from above, and the same gentle glide in, as at the public jetties
        const M = G.mo?.s === best ? G.mo : (G.mo = { s: best, b });
        Object.assign(M, { f, d, v, ok });
        this.mark.visible = true;
        this.mark.material.color.set(ok ? 0xffffff : 0xffd34d);
      }
      if (ok && v < 4.5) {
        if (why) {
          if (v < 1.5 && G.msgT < 0.3 && this.said !== best) {
            this.said = best;
            G.say(why, 2.6);
          }
          return false;
        }
        this.at = best;
        LIFE.interact.offer({
          label: () => (best.own ? 'Tie up at home' : best.life ? `Tie up: ${best.n}` : 'Tie up and step ashore'),
          use: () => this.moor(best, b),
        });
      } else if (d > 30) this.said = null;
      return !!best.life && !why;
    },
    // one short line under the picture from above
    tip(M) {
      if (M.ok) return M.v < 4.5 ? 'Ready to tie up' : 'Good. Now slow down';
      return null;
    },

    // ---- slide the last few metres into the berth
    moor(s, b) {
      const { G } = LIFE.k,
        me = [G.x, G.z, G.a],
        to = [b.x, b.z, b.a],
        kf = G.slide(me, b) || [me, to];
      G.mo = null;
      this.mark.visible = false;
      this.sl = { s, b, kf, tm: G.timing(kf), t: 0, to };
      this.sl.dur = this.sl.tm.reduce((p, q) => p + q, 0);
      G.push = 0;
      G.keys = {};
      G.slack();
    },
    hold(x, z, a) {
      const { G } = LIFE.k;
      G.x = x;
      G.z = z;
      G.a = a;
      G.sp1 = G.vx = G.vz = 0;
      G.tr = 0;
      G.push = 0;
      G.ut = 0;
    },
    step(dt, t) {
      const { G } = LIFE.k;
      if (this.sl) {
        const S = this.sl;
        S.t += dt;
        this.hold(...G.along(S, Math.min(S.t, S.dur)));
        if (S.t >= S.dur) {
          this.sl = null;
          G.W.tv += 0.25;
          LIFE.k.ringAt(S.b.tx, S.b.tz, 0.06);
          LIFE.noise(0.16, 170, 0.12);
          const s = S.s;
          this.tied = { s, b: S.b, x: S.to[0], z: S.to[1], a: S.to[2], foot: s.life ? s.foot : this.spot(s) };
          this.tie();
          this.ashore();
        }
        return;
      }
      if (this.tied) this.hold(this.tied.x, this.tied.z, this.tied.a);
      this.fetched(dt);
      if (this.st) this.steps(dt, t);
      else if (LIFE.mode == 'foot') this.offers();
    },

    // ---- on foot: getting back into the boat, from the jetty or out of the water
    offers() {
      const P = LIFE.player,
        T = this.tied,
        { G } = LIFE.k;
      if (P.way || P.job || ['climb', 'air', 'sit', 'lie'].includes(P.st)) return;
      if (P.st == 'swim') {
        // which part of the boat is closest
        const c = Math.cos(G.a),
          s = Math.sin(G.a),
          dx = P.x - G.x,
          dz = P.z - G.z,
          u = dx * c - dz * s,
          v = dx * s + dz * c,
          cu = Math.max(-4.4, Math.min(4.6, u)),
          cv = Math.max(-1, Math.min(1, v));
        if (Math.hypot(u - cu, v - cv) < 1.5) {
          LIFE.interact.offer({ first: 1, label: () => 'Climb into your boat', use: () => this.aboard(Math.max(-2.6, Math.min(4.6, cu))) });
          return;
        }
        if (P.up) LIFE.interact.offer({ label: () => 'Climb out', use: () => P.up && P.climb(...P.up) });
        return;
      }
      if (!T) return;
      const d = Math.hypot(P.x - T.foot[0], P.z - T.foot[2]);
      if (d < 2.5 && Math.abs(P.y - T.foot[1]) < 1.1)
        LIFE.interact.offer({
          first: d < 1.2,
          label: () => 'Get into your boat',
          use: () => P.walkTo(T.foot[0], T.foot[2], () => this.aboard()),
        });
    },
    // from the helm, along the boat, and over the bow
    ashore() {
      const { G } = LIFE.k,
        P = LIFE.player,
        r = P.p.root;
      this.st = { k: 'ashore', t: 0, u: HELM[0], w: 0 };
      G.bo.add(r);
      LIFE.camera.swing(0.9);
      LIFE.camera.aim(G.a);
      LIFE.camera.d = 4;
      LIFE.go('ashore');
      P.show(true);
      P.spot.visible = false;
      this.place(HELM[0], 0);
    },
    aboard(u) {
      const P = LIFE.player;
      P.way = null;
      this.st = { k: 'aboard', t: 0, u: u ?? BOW, w: 0, hop: 0, from: [P.x, P.sy + HIP, P.z], wet: P.st == 'swim' };
      P.vx = P.vz = 0;
      P.tilt = P.low = 0;
      LIFE.go('aboard');
      LIFE.noise(0.07, 380, 0.05);
    },
    // where the figure stands in the boat: u metres forward of the middle
    place(u, dir) {
      const { G, SV } = LIFE.k,
        r = LIFE.player.p.root,
        k = Math.max(0, Math.min(1, (u - HELM[0]) / 1.3));
      r.position.set(u, G.deckY(u, SV.fit.boat) + HIP, HELM[1] * (1 - k));
      if (dir != null) r.rotation.set(0, dir < 0 ? Math.PI : 0, 0);
    },
    stride(dt, v) {
      const { pose } = LIFE.k,
        S = this.st;
      S.w += dt * v * 3.6;
      const s = Math.sin(S.w),
        c = Math.cos(S.w);
      pose(
        LIFE.player.p,
        { l0: s * 0.6, l1: -s * 0.6, s0: -0.05 - Math.max(0, c) * 0.9, s1: -0.05 - Math.max(0, -c) * 0.9, a0: -s * 0.4, a1: s * 0.4, o0: 0.3, o1: 0.3, ln: -0.05 },
        Math.min(1, dt * 14),
      );
    },
    steps(dt) {
      const S = this.st,
        { T, G, SV, pose } = LIFE.k,
        P = LIFE.player,
        r = P.p.root,
        pv = (this.v ??= new T.Vector3()),
        leap = { a0: 1.9, a1: 1.9, o0: 0.6, o1: 0.6, l0: 0.95, l1: 0.35, s0: -1.2, s1: -0.7, ln: -0.12 };
      S.t += dt;
      if (S.k == 'ashore') {
        if (S.fly == null) {
          // stand up from the helm, then go forward
          if (S.t < 0.45) {
            pose(P.p, { l0: 0.35, l1: 0.3, s0: -0.5, s1: -0.45, a0: 0.3, a1: 0.3, ln: -0.15 }, Math.min(1, dt * 12));
            return;
          }
          S.u = Math.min(BOW, S.u + PACE * dt);
          this.place(S.u, 1);
          this.stride(dt, PACE);
          if (S.u < BOW) return;
          G.bo.updateMatrixWorld();
          r.getWorldPosition(pv);
          LIFE.group.add(r);
          r.position.copy(pv);
          r.rotation.set(0, G.a, 0);
          S.h = pv.toArray();
          S.fly = 0;
          G.W.tv += 0.22;
          return;
        }
        const F = this.tied.foot,
          to = [F[0], F[1] + HIP, F[2]];
        S.fly = Math.min(1, S.fly + dt / 0.52);
        this.arc(S.h, to, S.fly);
        P.a = -Math.atan2(to[2] - S.h[2], to[0] - S.h[0]);
        r.rotation.set(0, P.a, 0);
        pose(P.p, leap, Math.min(1, dt * 14));
        if (S.fly < 1) return;
        this.st = null;
        P.put(...F, P.a);
        P.thud = 0.4;
        LIFE.noise(0.09, 300, 0.09);
        LIFE.go('foot');
        LIFE.emit('ashore', this.tied.s.own ? 'home' : this.tied.s.n);
        if (this.tied.s.own) LIFE.emit('home');
        if (!this.tipped) {
          this.tipped = 1;
          G.say(LIFE.k.touchy() ? 'Walk with the left stick. Drag to look around' : 'WASD to walk, Shift to run, Space to jump. Move the mouse to look', 5);
        }
        return;
      }
      // the other way round
      if (S.hop < 1) {
        G.bo.updateMatrixWorld();
        pv.set(S.u, G.deckY(S.u, SV.fit.boat) + HIP, 0);
        G.bo.localToWorld(pv);
        S.hop = Math.min(1, S.hop + dt / (S.wet ? 0.8 : 0.52));
        const a = -Math.atan2(pv.z - S.from[2], pv.x - S.from[0]);
        P.a += turn(P.a, a) * Math.min(1, dt * 12);
        this.arc(S.from, pv.toArray(), S.hop);
        r.rotation.set(0, P.a, 0);
        P.spot.visible = false;
        pose(P.p, leap, Math.min(1, dt * 14));
        if (S.hop < 1) return;
        G.bo.add(r);
        this.place(S.u, -1);
        G.W.tv -= 0.25;
        LIFE.noise(0.12, 200, 0.1);
        return;
      }
      S.u = Math.max(HELM[0], S.u - PACE * dt);
      this.place(S.u, -1);
      this.stride(dt, PACE);
      if (S.u > HELM[0]) return;
      // sit down and take the tiller
      this.st = null;
      const was = this.tied;
      this.tied = null;
      this.rope.visible = false;
      P.reset();
      G.ca = LIFE.camera.yaw;
      G.look = 0;
      LIFE.go('boat');
      G.off0 = [G.x, G.z];
      if (was) G.push = 1.3; // back away from the jetty, as after taking passengers
      G.ding([420, 520], 0.04);
    },
    arc(a, b, u) {
      const h = 0.4 + Math.hypot(b[0] - a[0], b[2] - a[2]) * 0.1;
      LIFE.player.p.root.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + h * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u);
    },

    // ---- a rope, slack in the middle, from the bow to a post on the landing or a rail of the jetty
    tie() {
      const T = this.tied,
        H = LIFE.house;
      if (T.s.own) {
        const p = H.at(H.CX + 1.75, H.LD.z1 - 0.3);
        T.post = [p[0], H.LD.y + 0.42, p[1]];
      } else {
        const u = T.b.u,
          f = T.foot;
        T.post = [f[0] - u[0] * 0.5 - u[1] * 1.35, f[1] + 0.75, f[2] - u[1] * 0.5 + u[0] * 1.35];
      }
      this.rope.visible = true;
    },
    tick() {
      if (!this.rope?.visible || !this.tied) return;
      const { T, G, SV } = LIFE.k,
        q = (this.v2 ??= new T.Vector3()).set(4.7, G.deckY(4.7, SV.fit.boat) + 0.06, 0),
        p = this.tied.post,
        A = this.rope.geometry.attributes.position,
        n = this.rope.n;
      G.bo.localToWorld(q);
      const dx = p[0] - q.x,
        dz = p[2] - q.z,
        l = Math.hypot(dx, dz) || 1,
        sx = (-dz / l) * 0.022,
        sz = (dx / l) * 0.022;
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          x = q.x + dx * u,
          z = q.z + dz * u,
          y = q.y + (p[1] - q.y) * u - Math.min(0.3, l * 0.1) * 4 * u * (1 - u);
        A.setXYZ(i * 4, x + sx, y, z + sz);
        A.setXYZ(i * 4 + 1, x, y + 0.022, z);
        A.setXYZ(i * 4 + 2, x - sx, y, z - sz);
        A.setXYZ(i * 4 + 3, x, y - 0.022, z);
      }
      A.needsUpdate = true;
    },

    // ---- a new game can begin at home, with the boat tied up at the landing
    startHome() {
      const { G } = LIFE.k,
        b = this.home.bt,
        H = LIFE.house,
        p = H.at(H.CX, 23);
      this.tied = { s: this.home, b, x: b.x, z: b.z, a: b.a, foot: this.home.foot };
      this.hold(b.x, b.z, b.a);
      G.ca = b.a;
      this.tie();
      const a = H.a - Math.PI / 2; // looking out over the river
      LIFE.player.put(p[0], H.Y, p[1], a);
      LIFE.camera.aim(a, 0.2);
      LIFE.camera.cut();
      LIFE.go('foot');
      // the first day begins in the morning; later the day goes on where it was
      LIFE.clock.fresh ? LIFE.clock.set(7.5, 1) : LIFE.clock.set(LIFE.save.s.h);
      G.say(LIFE.save.s.did.hello ? `Welcome home. Your boat is tied up at the landing` : 'Welcome home. Go in through the green door', 4);
      LIFE.emit('home');
    },
    // the closest place where a boat can wait for the player
    nearest() {
      const P = LIFE.at;
      if (!P) return null;
      let best = this.home,
        m = Math.hypot(this.home.foot[0] - P.x, this.home.foot[2] - P.z);
      for (const s of [...LIFE.k.G.stops, ...(this.more || [])]) {
        if (s.crew || !(s.life ? s.foot : this.spot(s))) continue;
        const d = Math.hypot(s.foot[0] - P.x, s.foot[2] - P.z);
        if (d < m) {
          m = d;
          best = s;
        }
      }
      return m < 260 ? best : null;
    },
    // somebody else brings the boat there. It takes a little while. paid: in cents, given back when nothing comes of it
    fetch(s, paid = 0) {
      this.due = { s, t: 18, paid, game: LIFE.save.s };
    },
    refund() {
      const D = this.due;
      this.due = null;
      if (D?.paid && D.game === LIFE.k.SV.life) LIFE.k.SV.cash += D.paid;
    },
    fetched(dt) {
      const D = this.due,
        { G } = LIFE.k;
      if (!D || LIFE.mode != 'foot' || (D.t -= dt) > 0) return;
      this.due = null;
      const s = D.s,
        b = s.life ? s.bt : G.berth(s);
      this.tied = { s, b, x: b.x, z: b.z, a: b.a, foot: s.life ? s.foot : this.spot(s) };
      this.hold(b.x, b.z, b.a);
      G.ca = b.a;
      this.tie();
      LIFE.people.msg('kopi', `Your boat is at ${s.own ? 'your landing' : s.n}. I only hit one post on the way.`);
      if (LIFE.route.pin?.n == 'Your boat') LIFE.route.clear();
    },
    // from the pause menu, for a player who is lost: straight back to the tiller
    // with Abang Kopi's taxi to the own landing: what it costs in cents, or -1 when it is not worth it
    fare() {
      const p = LIFE.at || LIFE.k.G,
        d = Math.hypot(p.x - LIFE.house.SITE.x, p.z - LIFE.house.SITE.z) * 1.35;
      return d < 110 ? -1 : Math.max(150, Math.round((d * 0.3) / 10) * 10);
    },
    ride() {
      const { TT, G } = LIFE.k,
        H = LIFE.house,
        c = this.fare();
      LIFE.ui.close();
      TT.dip(() => {
        if (LIFE.mode != 'foot' || c < 0 || !LIFE.bank.pay(c, 'Abang Kopi, the ride home')) return;
        const [x, z] = H.at(1.2, 35.45);
        LIFE.fishing.stop(1);
        LIFE.player.put(x, 0.8, z, H.a + Math.PI / 2);
        LIFE.camera.aim(H.a + Math.PI / 2, 0.2);
        LIFE.camera.cut();
        LIFE.clock.pass(0.2 + c / 3000);
        LIFE.clock.settle();
        if (LIFE.route.pin?.n == 'Home') LIFE.route.clear();
        else LIFE.route.set(LIFE.route.pin);
        G.ding([523, 659, 784], 0.05);
        G.say('“Home, sweet home. Regards to Nini!”', 3.5);
      });
    },
    recall() {
      const P = LIFE.player;
      LIFE.fishing.stop(1);
      LIFE.cooking.stop();
      this.refund();
      this.st = null;
      this.tied = null;
      this.rope.visible = false;
      P.reset();
      LIFE.go('boat');
      LIFE.camera.bl = 0;
      LIFE.k.G.push = 1.3;
    },
  });
}
