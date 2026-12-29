'use strict';
// Buildings of the village that can be entered: Nini Siti's house, Haji Salleh's shop, Mak Limah's warung, and the gallery.
// Each room stands inside the house that app.js already draws, right behind its door, so windows show the real village.
// Only the room the player is in is drawn. Going through a door is one short fade.
{
  const HT = 2.85, // height of the rooms
    LIST = {
      nini: { n: 'Nini Siti’s house', house: 29, w: 9, d: 7, who: 'nini', h: [6.5, 21], door: '#8a55a8', win: [-2.9, 2.9], back: [-2.2, 2.2], wall: '#eadfca', low: '#7fa8a0', floor: '#9c6a3e' },
      kedai: { n: 'Kedai Haji Salleh', house: 33, w: 9.4, d: 5.9, who: 'kedai', h: [7, 21], door: '#2f7f7a', win: [-3], back: [], wall: '#dfe8e2', low: '#2f7f7a', floor: '#8d8474' },
      warung: { n: 'Warung Mak Limah', house: 65, w: 9.6, d: 7.6, who: 'limah', h: [9, 20], door: '#d9763a', win: [-3.1, 3.1], back: [], wall: '#f1dcc4', low: '#c2552f', floor: '#a8703f' },
      galeri: { n: 'The Gallery', hall: 1, w: 12, d: 13, who: 'galeri', h: [9, 16.5], door: '#6d3a1c', win: [], back: [], wall: '#f2efe6', low: '#d9cdb4', floor: '#7a5230' },
    };

  LIFE.add('places', {
    LIST,
    // a room from another file: what LIST says about it, and what is in it
    add(id, spec, room) {
      LIST[id] = spec;
      ROOM[id] = room;
    },
    get shelf() {
      return shelf;
    },
    now: null, // the id of the room the player is in
    is: (id) => LIFE.places.now == id,
    get name() {
      return this.now && LIST[this.now].n;
    },
    open(id) {
      const h = LIFE.save.s.h ?? 12;
      return h >= LIST[id].h[0] && h < LIST[id].h[1];
    },

    // where each one stands, its floor and its walls. The walls of the room only count while the player is inside
    plan() {
      const { houses, X, Z, DECK } = LIFE.k,
        g = LIFE.ground;
      for (const id in LIST) {
        const P = LIST[id];
        let x, z, a, solid,
          D = DECK;
        if (P.site) ({ x, z, a, D } = P.site());
        else if (P.hall) {
          // the gallery: a door in the side of its long hall, and a few planks from the walkway to its platform
          const f = g.from(X(1381), Z(1082), 0.18),
            q = f.at(10, 3);
          [x, z] = q;
          a = 0.18 - Math.PI / 2; // inwards is along -u of the hall
          solid = g.walls.find((w) => w.hx == 15 && w.hz == 10);
          const b = f.at(24.4, 8);
          this.bridge = { x: b[0], z: b[1], a: 0.18 };
          g.deck({ x: b[0], z: b[1], a: 0.18, hx: 2, hz: 1, y0: DECK + 0.08 });
        } else {
          const h = houses[P.house],
            f = g.from(X(h[0]), Z(h[1]), h.a),
            q = f.at(0, h.s * h.B * 0.42);
          [x, z] = q;
          a = h.s > 0 ? h.a + Math.PI : h.a;
          solid = g.walls.filter((w) => w.house && Math.abs(w.hx - h.L * 0.45) < 0.01).sort((a, b) => Math.hypot(a.x - X(h[0]), a.z - Z(h[1])) - Math.hypot(b.x - X(h[0]), b.z - Z(h[1])))[0];
        }
        const f = g.from(x, z, a),
          W = P.w / 2,
          ht = (P.ht ??= HT),
          wall = (...w) => {
            const o = f.wall(...w);
            o.off = 1;
            P.walls.push(o);
            return o;
          };
        Object.assign(P, { x, z, a, f, D, solid, walls: [] });
        wall(0, 0.05, W, 0.09, D - 0.3, D + ht);
        wall(0, P.d, W, 0.09, D - 0.3, D + ht);
        if (P.site) f.deck(0, P.d / 2, W, P.d / 2, D);
        for (const s of [-1, 1]) wall(s * W, P.d / 2, 0.09, P.d / 2, D - 0.3, D + ht);
        wall(0, P.d / 2, W, P.d / 2, D + ht - 0.05, D + ht + 0.3, { lid: 1 });
        P.solids = (u, v, hx, hz, y1, y0 = 0) => wall(u, v, hx, hz, D + y0, D + y1, { thin: 1 });
        ROOM[id].plan?.(P);
      }
    },

    // ---- light: these materials work out the lamps of the one room that is drawn
    lit(m, grain) {
      const { T, nzU } = LIFE.k,
        U = (this.U ??= {
          pO: { value: new T.Vector4() },
          pA: { value: new T.Vector4() },
          pB: { value: new T.Vector4() },
          pK: { value: 0 },
          pD: { value: 0 },
        }),
        was = m.onBeforeCompile;
      m.onBeforeCompile = (s, g) => {
        was?.call(m, s, g);
        Object.assign(s.uniforms, U, { nzH: nzU });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;').replace('#include <project_vertex>', '#include <project_vertex>\nvPW=(modelMatrix*vec4(transformed,1.)).xyz;');
        s.fragmentShader = s.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vPW;uniform vec4 pO,pA,pB;uniform float pK,pD;uniform sampler2D nzH;\nvec3 pIn(vec3 d){return vec3(d.x*pO.z-d.z*pO.w,d.y,d.x*pO.w+d.z*pO.z);}')
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>
{vec3 hn=pIn(inverseTransformDirection(normal,viewMatrix)),hp=pIn(vPW-vec3(pO.x,0.,pO.y));vec3 l=pA.xyz-hp;float q=dot(l,l);vec3 c=vec3(1.,.8,.55);
reflectedLight.directDiffuse*=.25;
reflectedLight.directDiffuse+=diffuseColor.rgb*c*(pA.w*pK*(max(dot(hn,l)/sqrt(q),0.)*.8+.25)/(1.+q*.12));l=pB.xyz-hp;q=dot(l,l);
reflectedLight.directDiffuse+=diffuseColor.rgb*c*(pB.w*pK*(max(dot(hn,l)/sqrt(q),0.)*.8+.25)/(1.+q*.12));
reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.95,.86)*pD*(.8+.2*hn.y);reflectedLight.indirectSpecular*=.35;}`,
          );
        if (grain)
          s.fragmentShader = s.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
{vec3 gp=pIn(vPW-vec3(pO.x,0.,pO.y)),gn=abs(pIn(normalize(cross(dFdx(vPW),dFdy(vPW)))));
vec2 gu=gn.y>.6?vec2(gp.x*.11,gp.z*1.7):vec2((gp.x+gp.z)*1.7,gp.y*.13);
float ga=texture2D(nzH,gu).r,gb=texture2D(nzH,gu*3.1+.37).b;diffuseColor.rgb*=.8+.3*ga+.1*gb;}`,
          );
      };
      m.customProgramCacheKey = () => 'room' + (grain ? 1 : 0);
      return m;
    },

    build() {
      const { T, kit, sc, painted, cyl, box, ball, tex } = LIFE.k,
        H = LIFE.house,
        M = (this.M = {
          wood: this.lit(painted({ roughness: 0.84 }), 1),
          shiny: this.lit(painted({ roughness: 0.32 })),
          cloth: this.lit(painted({ roughness: 0.95 })),
        });
      this.lamp = painted({ emissive: 0xffc678, emissiveIntensity: 1, roughness: 0.6 });
      this.lamp2 = painted({ emissive: 0xffc678, emissiveIntensity: 0, roughness: 0.6 }); // for floor lamps, see decor.js
      const bar = cyl(0.5, 0.5, 1, 8);
      for (const id in LIST) {
        const P = LIST[id],
          D = P.D,
          HT = P.ht,
          W = P.w / 2,
          out = new T.Group(),
          inn = new T.Group();
        for (const g of [out, inn]) {
          g.position.set(P.x, D, P.z);
          g.rotation.y = P.a;
          sc.add(g);
        }
        P.g = inn;
        P.o = out;
        // ---- outside: the door, a mat, a lamp and a board with the name. Outwards is -v
        const o = kit(out),
          S = H.shiny,
          y0 = 0.02;
        o.b(H.wood, '#f6efdf', 0, y0, -0.03, 1.5, 2.28, 0.1);
        for (const s of [-1, 1]) {
          o.b(H.wood, P.door, s * 0.32, y0 + 0.02, -0.08, 0.62, 2.12, 0.05);
          for (const [y, h] of [[0.16, 0.8], [1.1, 0.86]]) o.b(H.wood, '#ffffff', s * 0.32, y0 + y, -0.112, 0.4, h, 0.012);
          for (const [y, h] of [[0.2, 0.72], [1.14, 0.78]]) o.b(H.wood, P.door, s * 0.32, y0 + y, -0.12, 0.33, h, 0.012);
          o.a(S, ball, '#c8973a', s * 0.07, 1.05, -0.14, 0.035);
        }
        o.b(H.cloth, '#8a5a34', 0, 0.015, -0.75, 1.1, 0.025, 0.6);
        o.a(S, cyl(0.09, 0.14, 0.12, 10), '#4b4f52', 1, 2.1, -0.16);
        const text = tex(1024, 192, (g, w, h) => {
          g.fillStyle = P.door;
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#ffd98a';
          g.lineWidth = 10;
          g.strokeRect(16, 16, w - 32, h - 32);
          g.fillStyle = '#fff6df';
          g.font = '92px Shrikhand, Georgia, serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(P.n, w / 2, h / 2 + 4, w - 90);
        });
        o.b(H.wood, '#5b3d27', 0, 2.3, -0.1, 2.5, 0.48, 0.06);
        o.end();
        const s = LIFE.k.add(new T.PlaneGeometry(2.4, 0.45), new T.MeshStandardMaterial({ map: text, roughness: 0.7 }), 0, 2.54, -0.136, out);
        s.rotation.y = Math.PI;
        s.castShadow = false;
        H.moving.push(out, inn);

        // ---- inside: floor, walls with openings, ceiling
        const k = kit(inn),
          wall = (len, holes, put) => {
            let at = -len / 2;
            for (const [c, w, lo, hi] of [...holes].sort((a, b) => a[0] - b[0])) {
              put(at, c - w / 2, 0, HT);
              if (lo > 0) put(c - w / 2, c + w / 2, 0, lo);
              put(c - w / 2, c + w / 2, hi, HT);
              at = c + w / 2;
            }
            put(at, len / 2, 0, HT);
          },
          face = (x, z, along) => (a, b, lo, hi) => {
            if (b - a < 0.01) return;
            const L = 0.95, // the lower part has another colour
              c = (a + b) / 2,
              w = b - a,
              p = (col, y0, y1) => y1 > y0 && k.b(M.wood, col, x ?? c, y0, z ?? c, along ? w : 0.1, y1 - y0, along ? 0.1 : w);
            p(P.low, lo, Math.min(L, hi));
            p(P.wall, Math.max(L, lo), hi);
          },
          hole = (u) => [u, 1.3, 1, 2.1];
        for (let i = 0, n = Math.round(P.w / (P.plank || 0.24)); i < n; i++) k.b(M.wood, H.tint(P.floor, 0.2), -W + ((i + 0.5) * P.w) / n, 0.005, P.d / 2, P.w / n - 0.014, 0.02, P.d);
        wall(P.w, P.win.map(hole), face(null, 0.1, 1));
        wall(P.w, P.back.map(hole), face(null, P.d - 0.03, 1));
        for (const s of [-1, 1]) wall(P.d, [], (a, b, lo, hi) => face(s * (W - 0.03), null, 0)(a + P.d / 2, b + P.d / 2, lo, hi));
        k.b(M.wood, '#efe4cc', 0, HT, P.d / 2, P.w, 0.05, P.d);
        for (let v = 1; v < P.d; v += 1.5) k.b(M.wood, '#a87a4c', 0, HT - 0.12, v, P.w, 0.12, 0.12);
        for (const u of [...P.win.map((e) => [e, 0.1]), ...P.back.map((e) => [e, P.d - 0.03])]) {
          for (const e of [-1, 1]) k.b(M.wood, '#f6efdf', u[0] + e * 0.67, 0.98, u[1], 0.08, 1.16, 0.15);
          for (const y of [0.96, 2.08]) k.b(M.wood, '#f6efdf', u[0], y, u[1], 1.42, 0.07, 0.17);
          for (let e = -2; e < 3; e++) k.b(M.wood, '#f6efdf', u[0] + e * 0.24, 1, u[1], 0.03, 1.1, 0.03);
        }
        // the door from inside
        for (const e of [-1, 1]) {
          k.b(M.wood, P.door, e * 0.32, 0.02, 0.16, 0.62, 2.1, 0.05);
          k.b(M.wood, '#f6efdf', e * 0.72, 0, 0.17, 0.1, 2.2, 0.08);
          k.a(M.shiny, ball, '#c8973a', e * 0.07, 1.05, 0.2, 0.035);
        }
        k.b(M.wood, '#f6efdf', 0, 2.12, 0.17, 1.54, 0.1, 0.08);
        // two lamps
        P.lamps = P.lamps || [[-P.w * 0.22, P.d * 0.5], [P.w * 0.22, P.d * 0.5]];
        for (const [u, v] of P.lamps) {
          k.a(M.wood, bar, '#4b4f52', u, HT - 0.3, v, 0.02, 0.6, 0.02);
          k.a(M.cloth, cyl(0.1, 0.34, 0.24, 16, 1), P.low, u, HT - 0.62, v);
          k.a(this.lamp, ball, '#fff1d0', u, HT - 0.72, v, 0.1);
        }
        ROOM[id].build(P, k, M, { T, cyl, box, ball, bar, tex, W, HT });
        k.end();
        inn.visible = false;
        inn.traverse((e) => e.isMesh && (e.castShadow = false));
      }
      // planks to the gallery
      const b = this.bridge,
        g = new T.Group(),
        k = kit(g);
      g.position.set(b.x, D0() + 0.08, b.z);
      g.rotation.y = b.a;
      for (let i = 0; i < 15; i++) k.b(H.wood, H.tint('#a98a66', 0.2), -1.9 + i * 0.27, -0.08, 0, 0.25, 0.08, 2);
      for (const s of [-1, 1]) for (const e of [-1, 1]) k.a(H.wood, bar, '#6d5a47', e * 1.2, -1.9, s * 0.85, 0.2, 3.7, 0.2);
      k.end();
      sc.add(g);
      H.moving.push(g);
    },

    ready() {
      const A = LIFE.interact;
      for (const id in LIST) {
        const P = LIST[id],
          q = P.f.at(0, -0.5),
          i = P.f.at(0, 0.55);
        A.thing({ x: q[0], y: P.D, z: q[1], r: 1.7, label: () => (this.now ? null : this.open(id) ? `Go in: ${P.n}` : `Closed. Opens at ${LIFE.clock.text(P.h[0])}`), use: () => (this.open(id) ? this.enter(id) : LIFE.k.G.say(`${P.n} opens at ${LIFE.clock.text(P.h[0])}`, 2.5)) });
        A.thing({ x: i[0], y: P.D, z: i[1], r: 1.15, label: () => (this.is(id) ? 'Go outside' : null), use: () => this.leave() });
        P.thing = (u, v, r, label, use, o) => {
          const p = P.f.at(u, v);
          return A.thing({ x: p[0], y: P.D, z: p[1], r, label: () => (this.is(id) ? (typeof label == 'function' ? label() : label) : null), use, ...o });
        };
        P.seat = (u, v, y, a, eu, ev, n = 'chair') => {
          const p = P.f.at(u, v),
            e = P.f.at(eu, ev);
          P.thing(u, v, 1.1, () => (LIFE.player.st == 'ground' ? 'Sit down' : null), () => LIFE.player.sit(p[0], P.D + y, p[1], P.a + a, [e[0], P.D, e[1]], n), { any: 1, low: 1 });
        };
        ROOM[id].ready?.(P);
      }
    },

    // ---- in and out
    solid(id, v) {
      const P = LIST[id];
      for (const w of P.walls) w.off = v ? 0 : 1;
      if (P.solid) P.solid.off = v ? 1 : 0;
      P.g.visible = v;
    },
    enter(id) {
      const { TT } = LIFE.k,
        P = LIST[id],
        W = LIFE.player;
      if (this.going || this.now) return;
      this.going = 1; // until the fade is over nothing else can begin
      LIFE.noise(0.14, 420, 0.06);
      W.do('door', 9, null);
      LIFE.people.later(0.25, () =>
        TT.dip(() => {
          this.going = 0;
          W.job = null;
          if (LIFE.mode != 'foot') return;
          this.solid(id, true);
          this.now = id;
          const p = P.f.at(0, 1.15),
            U = this.U;
          U.pO.value.set(P.x, P.z, Math.cos(P.a), Math.sin(P.a));
          P.lamps.forEach(([u, v], i) => U[i ? 'pB' : 'pA'].value.set(u, P.D + P.ht - 0.72, v, P.w > 15 ? 3.2 : 1.5));
          W.put(p[0], P.D + 0.02, p[1], P.a - Math.PI / 2);
          LIFE.camera.aim(P.a - Math.PI / 2, 0.2);
          LIFE.camera.cut();
          ROOM[id].enter?.(P);
          LIFE.emit('entered', id);
          const s = LIFE.save.s;
          s.did['in_' + id] = 1;
          LIFE.emit('rooms', 0);
          LIFE.save.soon();
        }),
      );
    },
    leave(quiet) {
      const id = this.now;
      if (!id || (this.going && !quiet)) return;
      const P = LIST[id],
        out = () => {
          this.going = 0;
          LIFE.player.job = null;
          if (this.now != id) return;
          this.solid(id, false);
          this.now = null;
          ROOM[id].leave?.(P);
          if (quiet) return;
          const p = P.f.at(0, -0.9);
          LIFE.player.put(p[0], P.D, p[1], P.a + Math.PI / 2);
          LIFE.camera.aim(P.a + Math.PI / 2, 0.2);
          LIFE.camera.cut();
          LIFE.emit('left', id);
        };
      if (quiet) return out();
      LIFE.noise(0.14, 300, 0.06);
      this.going = 1;
      LIFE.player.do('door', 9, null);
      LIFE.people.later(0.25, () => LIFE.k.TT.dip(out));
    },
    // the door of a place, for pins and for the way on foot
    door(id) {
      const p = LIST[id].f.at(0, -0.9);
      return { x: p[0], z: p[1], n: LIST[id].n, foot: 1 };
    },
    step() {
      // closing time: everybody goes home
      const id = this.now;
      if (id && !this.open(id) && !LIFE.player.job && !LIFE.knack.on && !LIFE.ui.open) {
        LIFE.k.G.say(`${LIST[id].n} closes for today`, 3);
        this.leave();
      }
    },
    tick(dt, t) {
      if (!this.U) return;
      const { night, V, G } = LIFE.k,
        n = night(),
        g = LIFE.clock.grey,
        p = LIFE.at || V;
      this.U.pK.value = 0.35 + 1.5 * Math.max(n, g * 0.4);
      this.U.pD.value = (1 - n) * (0.62 - 0.12 * g);
      this.lamp.emissiveIntensity = 0.6 + 1.7 * Math.max(n, g * 0.4);
      for (const id in LIST) LIST[id].o.visible = this.now != id && Math.hypot(p.x - LIST[id].x, p.z - LIST[id].z) < (G.on ? 170 : 90);
      if (this.now) ROOM[this.now].tick?.(LIST[this.now], dt, t);
    },
    mode(m) {
      if (m != 'foot' && this.now) this.leave(1);
    },
    reset() {
      this.going = 0;
      if (this.now) this.leave(1);
    },
  });
  const D0 = () => LIFE.k.DECK,
    read = (title, ...text) => () => LIFE.panel.show('read', { title, text });

  // ---------- what is in each room
  const shelf = (k, M, u, v, w, side, seed, rows = 3) => {
      // goods in a row, always the same ones
      const R = (n) => ((Math.sin((n + seed) * 127.1) * 43758.5) % 1 + 1) % 1,
        C = ['#d2402a', '#ffc72e', '#2f7f7a', '#2a78b8', '#e58a2b', '#8a55a8', '#4f8a3c', '#f4f1ea'];
      for (let r = 0; r <= rows; r++) side ? k.b(M.wood, '#a87a4c', u, 0.12 + r * 0.55, v, 0.4, 0.04, w) : k.b(M.wood, '#a87a4c', u, 0.12 + r * 0.55, v, w, 0.04, 0.4);
      for (const e of [-1, 1]) side ? k.b(M.wood, '#8d6540', u, 0, v + (e * w) / 2, 0.42, 0.2 + rows * 0.55, 0.05) : k.b(M.wood, '#8d6540', u + (e * w) / 2, 0, v, 0.05, 0.2 + rows * 0.55, 0.42);
      for (let r = 0; r < rows; r++) {
        let a = -w / 2 + 0.12,
          i = r * 31;
        while (a < w / 2 - 0.16) {
          const s = 0.1 + R(i) * 0.14,
            h = 0.16 + R(i + 7) * 0.24,
            c = C[(R(i + 3) * C.length) | 0],
            m = a + s / 2,
            x = side ? u : u + m,
            z = side ? v + m : v,
            kind = R(i + 5);
          if (kind < 0.4) k.a(M.shiny, LIFE.k.cyl(0.5, 0.5, 1, 10), c, x, 0.16 + r * 0.55 + h / 2, z, s, h, s);
          else k.b(M.shiny, c, x, 0.16 + r * 0.55, z, side ? 0.22 : s, h, side ? s : 0.22);
          a += s + 0.03 + R(i + 9) * 0.05;
          i++;
        }
      }
    },
    table = (k, M, u, v, w, d, c = '#a87a4c', h = 0.74) => {
      k.b(M.wood, c, u, h - 0.05, v, w, 0.05, d);
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(M.wood, '#6d5a47', u + a * (w / 2 - 0.08), 0, v + b * (d / 2 - 0.08), 0.07, h - 0.05, 0.07);
    },
    stool = (k, M, bar, u, v, c) => {
      k.a(M.shiny, bar, c, u, 0.44, v, 0.36, 0.05, 0.36);
      for (const a of [0, 1, 2, 3]) k.a(M.shiny, bar, '#8b8f90', u + Math.cos(a * 1.571 + 0.785) * 0.12, 0.21, v + Math.sin(a * 1.571 + 0.785) * 0.12, 0.03, 0.42, 0.03);
    };
  const ROOM = {
    nini: {
      plan(P) {
        P.solids(-3.05, 4.7, 0.75, 0.95, 1.6);
        P.solids(4.15, 4.6, 0.3, 0.8, 1.7);
        P.solids(0.4, 4.4, 0.62, 0.42, 0.42);
        P.solids(4.05, 1.4, 0.4, 0.9, 0.9);
      },
      build(P, k, M, { T, bar, ball, cyl, box }) {
        // the loom: a frame, golden threads, and the cloth that grows on it
        const u = -3.05,
          v = 4.7;
        for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(M.wood, '#6d4a2c', u + a * 0.62, 0, v + b * 0.85, 0.09, b > 0 ? 1.55 : 0.95, 0.09);
        for (const b of [-1, 1]) k.a(M.wood, bar, '#8d6540', u, b > 0 ? 1.4 : 0.82, v + b * 0.85, 0.1, 1.3, 0.1, 0, 0, Math.PI / 2);
        for (const y of [1.05, 1.5]) k.b(M.wood, '#8d6540', u, y, v + 0.1, 1.24, 0.05, 0.05);
        for (let i = 0; i < 26; i++) k.a(M.shiny, box, i % 3 ? '#a8231f' : '#e0a92e', u - 0.48 + i * 0.0384, 1.11, v, 0.012, 0.01, 1.78, -0.33);
        k.a(M.cloth, box, '#8c1d2a', u, 0.93, v - 0.5, 1, 0.012, 0.62, -0.33);
        for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) k.a(M.shiny, box, '#e9b93a', u - 0.4 + i * 0.2, 0.86 + j * 0.055 + 0.012, v - 0.68 + j * 0.17, 0.08, 0.012, 0.08, -0.33, 0.785);
        k.b(M.wood, '#a87a4c', u, 0.4, v - 1.35, 0.9, 0.06, 0.32);
        for (const e of [-1, 1]) k.b(M.wood, '#6d4a2c', u + e * 0.36, 0, v - 1.35, 0.06, 0.4, 0.28);
        // rug, low table with tea, cushions
        k.b(M.cloth, '#8c1d2a', 0.4, 0.026, 4.4, 2.9, 0.012, 2.1);
        k.b(M.cloth, '#e0a92e', 0.4, 0.03, 4.4, 2.65, 0.012, 1.85);
        k.b(M.cloth, '#8c1d2a', 0.4, 0.034, 4.4, 2.5, 0.012, 1.7);
        table(k, M, 0.4, 4.4, 1.15, 0.75, '#8d6540', 0.4);
        k.a(M.shiny, ball, '#c8973a', 0.4, 0.5, 4.4, 0.13, 0.12, 0.13);
        k.a(M.shiny, cyl(0.012, 0.03, 0.16, 8), '#c8973a', 0.56, 0.53, 4.4, 1, 1, 1, 0, 0, -0.8);
        for (const e of [-1, 1]) k.a(M.shiny, cyl(0.05, 0.035, 0.07, 10), '#f4f1ea', 0.4 + e * 0.35, 0.44, 4.3);
        for (const [a, b, c] of [[-0.75, 4.4, '#2f7f7a'], [1.55, 4.4, '#8a55a8'], [0.4, 5.35, '#d2672a']]) k.a(M.cloth, ball, c, a, 0.12, b, 0.32, 0.1, 0.3);
        // a glass cabinet with brass, and the old photographs above it
        k.b(M.wood, '#6d4a2c', 4.15, 0, 4.6, 0.5, 0.9, 1.6);
        k.b(M.wood, '#6d4a2c', 4.15, 1.62, 4.6, 0.5, 0.06, 1.6);
        for (const e of [-1, 0, 1]) k.b(M.wood, '#6d4a2c', 4.15, 0.9, 4.6 + e * 0.77, 0.48, 0.72, 0.05);
        for (let i = 0; i < 4; i++) k.a(M.shiny, ball, '#c8973a', 4.15, 1.02, 4.02 + i * 0.38, 0.1, 0.12 + (i % 2) * 0.05, 0.1);
        for (const [v1, y, s] of [[3.2, 1.7, 0.4], [3.75, 1.95, 0.34], [2.7, 2, 0.3]]) {
          k.b(M.wood, '#5b3d27', 4.38, y - s / 2, v1, 0.04, s * 1.25, s);
          k.b(M.shiny, '#d8cdb4', 4.355, y - s / 2 + 0.05, v1, 0.02, s * 1.25 - 0.1, s - 0.1);
          k.a(M.shiny, ball, '#7a5a40', 4.345, y + 0.02, v1, 0.012, s * 0.18, s * 0.16);
          k.a(M.shiny, ball, '#4a4038', 4.345, y - s * 0.28, v1, 0.012, s * 0.2, s * 0.28);
        }
        // the rocking chair
        k.b(M.wood, '#8d6540', 2.6, 0.4, 5.9, 0.5, 0.05, 0.5);
        k.a(M.wood, box, '#8d6540', 2.6, 0.78, 6.18, 0.5, 0.75, 0.05, 0.2);
        for (const e of [-1, 1]) {
          k.a(M.wood, new T.TorusGeometry(0.75, 0.028, 6, 12, 1).rotateZ(-Math.PI / 2 - 0.5).rotateY(Math.PI / 2), '#6d4a2c', 2.6 + e * 0.25, 0.78, 5.9);
          for (const b of [-1, 1]) k.b(M.wood, '#6d4a2c', 2.6 + e * 0.25, 0.06, 5.9 + b * 0.2, 0.04, 0.36, 0.04);
          k.b(M.wood, '#8d6540', 2.6 + e * 0.28, 0.62, 5.88, 0.05, 0.04, 0.5);
        }
        // the kitchen corner
        k.b(M.wood, '#c9b48c', 4.05, 0, 1.4, 0.8, 0.86, 1.8);
        k.b(M.wood, '#8d6540', 4.05, 0.86, 1.4, 0.84, 0.05, 1.84);
        k.a(M.shiny, cyl(0.2, 0.17, 0.2, 14), '#4b4f52', 4.05, 1.02, 1.1);
        k.a(M.shiny, cyl(0.21, 0.21, 0.02, 14), '#8b8f90', 4.05, 1.13, 1.1);
        k.a(M.wood, cyl(0.13, 0.1, 0.16, 12), '#8d8778', 4.05, 0.99, 1.75);
        k.a(M.wood, cyl(0.03, 0.045, 0.22, 8), '#6d5a47', 4.1, 1.1, 1.75, 1, 1, 1, 0.4);
        // a mat to sit on, plants, a fan on the wall
        k.a(M.cloth, new T.CircleGeometry(0.28, 16, 0.4, 2.4).rotateX(0), '#e6cfa0', -4.35, 1.75, 3.2, 1, 1, 1, 0, Math.PI / 2);
        k.a(M.shiny, cyl(0.17, 0.13, 0.28, 12), '#b0623f', -3.9, 0.14, 6.4);
        for (let i = 0; i < 9; i++) k.a(M.cloth, ball, i % 2 ? '#4f8a3c' : '#5f9a44', -3.9 + Math.cos(i * 2.4) * 0.16, 0.5 + i * 0.045, 6.4 + Math.sin(i * 2.4) * 0.16, 0.17, 0.02, 0.07, 0, -i * 2.4, 0.6);
      },
      ready(P) {
        P.thing(-3.05, 3.7, 1.5, () => LIFE.work.loomLabel(), () => LIFE.work.weave(), { any: 1 });
        P.seat(2.6, 5.85, 0.44, Math.PI / 2, 2.1, 5.2);
        P.thing(
          3.9,
          3.2,
          1.3,
          'Look at the old photographs',
          read(
            'Three old photographs',
            'The first is a wedding. Everybody stands in boats, because there was no jetty big enough.',
            'The second is your grandfather at twenty, holding a siakap in one hand and his hat in the other. The fish is bigger than the hat.',
            'The third is this house, when it was new. Two of the stilts are still the same.',
          ),
        );
        P.thing(3.9, 4.7, 1.1, 'Look into the cabinet', read('Brass in the cabinet', 'A kettle, two small lamps and a box for betel leaves, all cast from brass. Nini Siti polishes them every Thursday.', 'Weaving with gold thread, brass casting and boat building are old crafts of the village.'));
      },
    },
    kedai: {
      plan(P) {
        P.solids(2.6, 3.6, 1.75, 0.32, 1);
        P.solids(-4.4, 3.2, 0.24, 2.2, 1.9);
        P.solids(-0.4, 5.6, 4, 0.24, 1.9);
        P.solids(-1.9, 2.9, 1.1, 0.35, 1);
        P.solids(4.2, 1.2, 0.36, 0.5, 1.8);
      },
      build(P, k, M, { bar, ball, cyl }) {
        shelf(k, M, -4.42, 3.2, 4.2, 1, 3);
        shelf(k, M, -2.4, 5.62, 3.6, 0, 11);
        shelf(k, M, 1.6, 5.62, 4, 0, 23);
        shelf(k, M, -1.9, 2.75, 2.1, 0, 41, 1);
        shelf(k, M, -1.9, 3.08, 2.1, 0, 57, 1);
        // the counter, scales, a till, sweets in jars
        k.b(M.wood, '#2f7f7a', 2.6, 0, 3.6, 3.4, 0.95, 0.56);
        k.b(M.wood, '#8d6540', 2.6, 0.95, 3.6, 3.56, 0.05, 0.68);
        k.b(M.shiny, '#d8dede', 3.6, 1, 3.6, 0.4, 0.2, 0.34);
        k.b(M.shiny, '#2b2f31', 3.6, 1.2, 3.7, 0.34, 0.14, 0.1);
        k.a(M.shiny, cyl(0.16, 0.12, 0.05, 14), '#c8973a', 2.7, 1.2, 3.6);
        k.a(M.shiny, bar, '#c8973a', 2.7, 1.1, 3.6, 0.04, 0.2, 0.04);
        for (let i = 0; i < 4; i++) {
          k.a(M.shiny, cyl(0.09, 0.09, 0.22, 12), ['#d2402a', '#ffc72e', '#4f8a3c', '#e08aa6'][i], 1.15 + i * 0.24, 1.11, 3.55);
          k.a(M.shiny, cyl(0.07, 0.07, 0.04, 12), '#5b3d27', 1.15 + i * 0.24, 1.24, 3.55);
        }
        // a refrigerator for drinks, sacks of rice, things that hang
        k.b(M.shiny, '#f1f4f4', 4.2, 0, 1.2, 0.7, 1.75, 0.95);
        k.b(M.shiny, '#1d6399', 3.84, 0.2, 1.2, 0.02, 1.4, 0.8);
        for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) k.a(M.shiny, bar, ['#d2402a', '#4f8a3c', '#e58a2b'][(r + i) % 3], 3.8, 0.42 + r * 0.45, 0.9 + i * 0.15, 0.07, 0.24, 0.07);
        for (const [u, v, c] of [[0.35, 5, '#e9dcc0'], [0.95, 5.05, '#efe4cc'], [0.62, 4.62, '#e3d3ac']]) k.a(M.cloth, ball, c, u, 0.26, v, 0.28, 0.3, 0.24);
        for (let i = 0; i < 7; i++) {
          k.b(M.wood, '#6d5a47', 1.1 + i * 0.5, 2.25, 3.4, 0.015, 0.5, 0.015);
          k.a(M.cloth, ball, ['#ffc72e', '#4f8a3c', '#d2402a'][i % 3], 1.1 + i * 0.5, 2.12, 3.4, 0.08, 0.16, 0.08);
        }
      },
      ready(P) {
        P.thing(2.2, 3.1, 1.4, 'Buy something', () => LIFE.panel.show('counter', 1), { any: 1, low: 1 });
      },
    },
    warung: {
      plan(P) {
        for (const [u, v] of TABLES) P.solids(u, v, 0.55, 0.4, 0.75);
        P.solids(1.3, 5.7, 3.4, 0.35, 1);
      },
      build(P, k, M, { T, bar, ball, cyl, tex }) {
        TABLES.forEach(([u, v], i) => {
          table(k, M, u, v, 1.15, 0.85, '#d8b07a');
          for (const e of [-1, 1]) stool(k, M, bar, u, v + e * 0.75, ['#d2402a', '#2f7f7a', '#e58a2b', '#2a78b8'][i]);
          k.a(M.shiny, cyl(0.05, 0.05, 0.14, 10), '#d2402a', u + 0.4, 0.81, v);
          k.b(M.shiny, '#f4f1ea', u + 0.24, 0.74, v, 0.12, 0.09, 0.12);
        });
        // the counter with today's food, and the kitchen behind it
        k.b(M.wood, '#c2552f', 1.3, 0, 5.7, 6.7, 0.95, 0.6);
        k.b(M.wood, '#8d6540', 1.3, 0.95, 5.7, 6.9, 0.05, 0.74);
        for (let i = 0; i < 6; i++) {
          k.b(M.shiny, '#d8dede', -1.3 + i * 0.72, 1, 5.7, 0.58, 0.07, 0.42);
          k.a(M.shiny, ball, ['#d2542a', '#e9c46a', '#4f8a3c', '#8a4f25', '#f1dcc4', '#d2402a'][i], -1.3 + i * 0.72, 1.06, 5.7, 0.25, 0.07, 0.17);
        }
        k.b(M.shiny, '#8b8f90', 1, 0, 7.2, 4.2, 0.85, 0.6);
        for (const u of [-0.3, 1, 2.3]) {
          k.a(M.shiny, cyl(0.3, 0.14, 0.13, 18), '#2b2f31', u, 0.95, 7.15);
          k.a(M.shiny, bar, '#2b2f31', u + 0.42, 1, 7.05, 0.035, 0.36, 0.035, 0, 0.3, Math.PI / 2);
        }
        for (let i = 0; i < 6; i++) k.a(M.shiny, cyl(0.07 + (i % 3) * 0.04, 0.06, 0.05, 12), '#b9bfc0', -1 + i * 0.75, 1.9, 7.42, 1, 1, 1, Math.PI / 2);
        // the board with the menu
        const m = tex(512, 384, (g, w, h) => {
          g.fillStyle = '#22312c';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#a87a4c';
          g.lineWidth = 22;
          g.strokeRect(0, 0, w, h);
          g.fillStyle = '#ffd98a';
          g.font = '54px Shrikhand, Georgia, serif';
          g.textAlign = 'center';
          g.fillText('Hari ini', w / 2, 84);
          g.fillStyle = '#f4f1ea';
          g.font = '600 38px "Barlow Semi Condensed", sans-serif';
          ['Soto', 'Nasi katok', 'Ikan bakar', 'Sambal udang'].forEach((t, i) => g.fillText(t, w / 2, 152 + i * 56));
        });
        const b = LIFE.k.add(new T.PlaneGeometry(1.7, 1.27), LIFE.places.lit(new T.MeshStandardMaterial({ map: m, roughness: 0.9 })), 4.66, 1.75, 3.6, P.g);
        b.rotation.y = -Math.PI / 2;
        for (let i = 0; i < 9; i++) k.a(M.cloth, new T.ConeGeometry(0.13, 0.26, 3).rotateX(Math.PI), ['#ffc72e', '#d2402a', '#2f7f7a'][i % 3], -4.4 + i * 1.1, 2.55, 2.4, 1, 1, 0.1);
        k.b(M.wood, '#6d5a47', 0, 2.68, 2.4, 9.4, 0.012, 0.012);
      },
      ready(P) {
        for (const [u, v] of TABLES) {
          P.seat(u, v - 0.75, 0.46, -Math.PI / 2, u > 0 ? u - 0.95 : u + 0.95, v - 0.8, 'stool');
          P.seat(u, v + 0.75, 0.46, Math.PI / 2, u > 0 ? u - 0.95 : u + 0.95, v + 0.8, 'stool');
        }
        P.thing(-0.6, 5.2, 1.5, 'Look at the food', () => LIFE.panel.show('menu'), { any: 1, low: 1 });
      },
    },
    galeri: {
      plan(P) {
        P.solids(0, 4.4, 0.95, 0.5, 0.95);
        P.solids(0, 8.6, 0.8, 0.8, 0.95);
        P.solids(-4.4, 1.6, 0.5, 0.35, 1.05);
        P.lamps = [[0, 4], [0, 9]];
      },
      build(P, k, M, { T, bar, ball, cyl, W }) {
        const n = LIFE.k.places.length,
          side = Math.ceil((n - 6) / 2);
        P.pic = [];
        LIFE.k.places.forEach((p, i) => {
          // seven or so on each side, six at the back
          let u, v, a;
          if (i < side) ((u = -W + 0.09), (v = 2.6 + (i * (P.d - 4)) / (side - 1)), (a = Math.PI / 2));
          else if (i < side + 6) ((u = -W + 1.3 + ((i - side) * (P.w - 2.6)) / 5), (v = P.d - 0.1), (a = Math.PI));
          else ((u = W - 0.09), (v = P.d - 1.4 - ((i - side - 6) * (P.d - 4)) / Math.max(1, n - side - 7)), (a = -Math.PI / 2));
          const nu = Math.sin(a),
            nv = Math.cos(a);
          k.a(M.wood, LIFE.k.box, '#5b3d27', u, 1.55, v, 1.28, 0.9, 0.05, 0, a);
          k.a(M.cloth, LIFE.k.box, '#e6dfcf', u + nu * 0.028, 1.55, v + nv * 0.028, 1.18, 0.8, 0.01, 0, a);
          k.a(M.shiny, LIFE.k.box, '#c8973a', u + nu * 0.03, 1.01, v + nv * 0.03, 0.5, 0.09, 0.02, 0, a);
          const m = LIFE.k.add(new T.PlaneGeometry(1.08, 0.72), LIFE.places.lit(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })), u + nu * 0.04, 1.55, v + nv * 0.04, P.g);
          m.rotation.y = a;
          m.visible = false;
          P.pic.push({ m, p, u: u + nu * 0.9, v: v + nv * 0.9 });
        });
        // a model of a stilt house, a boat on a stand, and a case with cloth and brass
        k.b(M.wood, '#f6efdf', 0, 0, 4.4, 1.9, 0.8, 1);
        k.b(M.shiny, '#7fb0ba', 0, 0.8, 4.4, 1.8, 0.03, 0.9);
        for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) k.a(M.wood, bar, '#6d5a47', a * 0.36, 0.93, 4.4 + b * 0.22, 0.03, 0.24, 0.03);
        k.b(M.wood, '#a98a66', 0, 1.04, 4.4, 1, 0.03, 0.66);
        k.b(M.wood, '#b5834e', 0, 1.07, 4.45, 0.7, 0.26, 0.42);
        k.a(M.wood, LIFE.k.prism, '#8c1d2a', 0, 1.33, 4.45, 0.84, 0.2, 0.56);
        for (let i = 0; i < 4; i++) k.b(M.wood, '#f6efdf', -0.26 + i * 0.17, 1.13, 4.235, 0.08, 0.12, 0.01);
        k.b(M.wood, '#f6efdf', 0, 0, 8.6, 1.5, 0.8, 1.5);
        for (const [y, c, s] of [[0.9, '#a8382c', 1], [0.97, '#ffc72e', 0.99], [1.02, '#8d6540', 0.93]]) k.a(M.shiny, ball, c, 0, y, 8.6, 0.68 * s, 0.09, 0.17 * s);
        for (const e of [-1, 1]) for (const f of [-1, 1]) k.a(M.wood, bar, '#5b3d27', e * 0.25, 1.17, 8.6 + f * 0.1, 0.015, 0.3, 0.015);
        k.b(M.cloth, '#2a78b8', 0, 1.32, 8.6, 0.68, 0.02, 0.32);
        k.b(M.wood, '#5b3d27', -4.4, 0, 1.6, 1, 0.8, 0.7);
        k.b(M.cloth, '#8c1d2a', -4.4, 0.8, 1.6, 0.94, 0.02, 0.64);
        for (let i = 0; i < 6; i++) k.b(M.shiny, '#e9b93a', -4.75 + i * 0.14, 0.82, 1.75, 0.06, 0.005, 0.24);
        k.a(M.shiny, cyl(0.12, 0.08, 0.1, 14), '#c8973a', -4.3, 0.88, 1.45);
        k.a(M.shiny, ball, '#c8973a', -4.62, 0.89, 1.45, 0.08, 0.07, 0.08);
        // benches and a long red carpet
        k.b(M.cloth, '#8c1d2a', 0, 0.026, 6.4, 2.6, 0.012, 11.2);
        for (const v of [6.5, 11]) k.b(M.wood, '#8d6540', 0, 0.38, v, 1.5, 0.07, 0.4), k.b(M.wood, '#5b3d27', -0.6, 0, v, 0.08, 0.38, 0.34), k.b(M.wood, '#5b3d27', 0.6, 0, v, 0.08, 0.38, 0.34);
      },
      ready(P) {
        P.pic.forEach((q, i) => P.thing(q.u, q.v, 1.05, () => (LIFE.save.s.sent[q.p.n] ? q.p.n : 'An empty frame'), () => LIFE.panel.show('picture', i)));
        P.thing(0, 3.7, 1.15, 'Look at the model house', read('A house on stilts', 'The posts stand in the riverbed. The floor lies high enough for the tide to pass under it, twice a day.', 'Cooking used to be done at the back, guests came in at the front, and between them was one long room for everybody.'), { any: 1 });
        P.thing(0, 7.6, 1.2, 'Look at the model boat', read('A boat for the river', 'Long and narrow, so that it slips between the houses. Water taxis like this one carry people between the village and the city all day.'), { any: 1 });
        P.thing(-4.4, 2.1, 1.1, 'Look into the case', read('Cloth and brass', 'Kain tenunan is cloth woven by hand with gold and silver thread. It is worn at weddings and on great days.', 'In 1521 Antonio Pigafetta, who sailed with Magellan’s fleet, saw this town and wrote that it was built entirely on salt water.'), { any: 1 });
        for (const v of [6.5, 11]) P.seat(0, v, 0.45, 0, 1.2, v, 'bench');
      },
      // hang the photos the player has sent
      enter(P) {
        const { T } = LIFE.k,
          s = LIFE.save.s;
        for (const q of P.pic) {
          const ph = s.sent[q.p.n] && LIFE.photos.all.find((p) => p.sub == q.p.n);
          q.m.visible = !!s.sent[q.p.n];
          if (!s.sent[q.p.n]) continue;
          const key = ph ? ph.u : 'none';
          if (q.key == key) continue;
          q.key = key;
          q.m.material.map?.dispose();
          if (ph) {
            const t = new T.TextureLoader().load(ph.u);
            t.colorSpace = T.SRGBColorSpace;
            q.m.material.map = t;
            q.m.material.color.set('#ffffff');
          } else {
            // the picture itself is gone from this browser: its name stays
            q.m.material.map = LIFE.k.tex(432, 288, (g, w, h) => {
              g.fillStyle = '#5b7f8f';
              g.fillRect(0, 0, w, h);
              g.fillStyle = '#fff6df';
              g.font = '600 34px "Barlow Semi Condensed", sans-serif';
              g.textAlign = 'center';
              const l = q.p.n.split(' ');
              for (let y = 120, i = 0; i < l.length; y += 42) {
                let t = l[i++];
                while (i < l.length && g.measureText(t + ' ' + l[i]).width < w - 50) t += ' ' + l[i++];
                g.fillText(t, w / 2, y);
              }
            });
          }
          q.m.material.needsUpdate = true;
        }
      },
    },
  };
  const TABLES = [[-3.1, 1.9], [2.9, 1.9], [-3.1, 4.2], [2.9, 4]];
  LIFE.places.TABLES = TABLES;
}
