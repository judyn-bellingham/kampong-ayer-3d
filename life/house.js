'use strict';
// The player's own stilt house: a timber house on a platform beside the walkway at Kampong Bakut Siraja Muda.
// Places are given in the house's own metres: x to the side, z from the walkway (0) out to the river, y above the water.
{
  // where on the walkway the bridge to the house starts, and which way the river is
  const SITE = { x: 52.6, z: -424.8, n: [0, -1] },
    CX = 1.2, // front door, stairs and boat landing share one line
    PL = { x0: -11, x1: 11, z0: 8, z1: 27 }, // the platform
    HS = { x0: -8, x1: 5, z0: 11, z1: 21 }, // the walls
    LD = { x0: CX - 3.4, x1: CX + 3.4, z0: 31.2, z1: 36, y: 0.8 }, // the low landing for the boat
    VZ = 24.6, // outer edge of the veranda
    H = 3, // height of the rooms
    RISE = 3.2; // height of the roof above them
  const ROOMS = {
    living: { b: [-3, 5, 15.6, 21], l: [1, 18.4], k: 1.25 },
    bedroom: { b: [-8, -3, 15.6, 21], l: [-5.4, 18.4], k: 0.85 },
    hall: { b: [-8, -1.8, 14.2, 15.6], l: [-4.6, 14.9], k: 0.5 },
    bathroom: { b: [-8, -5, 11, 14.2], l: [-6.5, 12.6], k: 0.8 },
    storage: { b: [-5, -1.8, 11, 14.2], l: [-3.4, 12.6], k: 0.6 },
    kitchen: { b: [-1.8, 5, 11, 15.6], l: [1.7, 13.3], k: 1.15 },
    veranda: { b: [-11, 11, 21, 29], l: [CX, 23], k: 1.1 },
    landing: { b: [CX - 9, CX + 9, 29, 44], l: [CX + 3.1, 31.7, 3.5], k: 1.3 },
    back: { b: [-11, 11, 0, 11], l: [3.9, 10.2], k: 0.8 },
  };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646,
    shade = (c, v = 0.12) => {
      const k = 1 - v / 2 + rnd() * v,
        n = parseInt(c.slice(1), 16),
        f = (s) => Math.min(255, Math.round(((n >> s) & 255) * k));
      return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1);
    };
  const C = {
    deck: '#a98a66',
    floor: '#a8703f',
    wall: '#b5834e',
    in: '#efe4cc',
    trim: '#f6efdf',
    post: '#6d5a47',
    teal: '#2f7f7a',
    gold: '#e0a92e',
    dark: '#5b3d27',
    iron: '#4b4f52',
    tile: '#d8e6e6',
    brass: '#c8973a',
    red: '#a8382c',
    leaf: '#4f8a3c',
    clay: '#b0623f',
  };

  LIFE.add('house', {
    name: 'Rumah Kitani',
    ROOMS,
    CX,
    LD,
    doors: [],
    moving: [], // things app.js should not simplify or merge
    SITE,

    plan() {
      const { DECK, M, blockAt } = LIFE.k,
        a = Math.atan2(...SITE.n),
        f = (this.f = LIFE.ground.from(SITE.x, SITE.z, a)),
        F = (this.F = DECK + 0.17),
        Y = (this.Y = F + 0.16);
      this.a = a;
      this.at = f.at;
      // ---- floors
      f.deck(0, 4.6, 1, 3.7, F - 0.01); // bridge from the walkway
      f.deck(0, (PL.z0 + PL.z1) / 2, 11, (PL.z1 - PL.z0) / 2, F);
      f.deck((HS.x0 + HS.x1) / 2, (HS.z0 + VZ) / 2, (HS.x1 - HS.x0) / 2 + 0.1, (VZ - HS.z0) / 2 + 0.1, Y);
      f.stairs(PL.z1, LD.z0, F, LD.y, CX, 1.2);
      f.deck(CX, (LD.z0 + LD.z1) / 2, 3.4, (LD.z1 - LD.z0) / 2, LD.y);
      f.stairs(LD.x0, LD.x0 - 2.6, LD.y, -1.25, 33.6, 0.75, 1); // steps down into the water
      f.wall(CX, (LD.z0 + LD.z1) / 2, 3.3, (LD.z1 - LD.z0) / 2 - 0.1, -1.4, LD.y - 0.25); // no swimming under it
      // ---- railings
      const rail = (x0, z0, x1, z1, y = F, h = 1) => {
        (this.rails ??= []).push([x0, z0, x1, z1, y, h]);
        f.wall((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2 + 0.05, Math.abs(z1 - z0) / 2 + 0.05, y, y + h, { thin: 1 });
      };
      for (const s of [-1, 1]) {
        rail(s, 1.45, s, PL.z0);
        rail(s, PL.z0, s * PL.x1, PL.z0);
        rail(s * PL.x1, PL.z0, s * PL.x1, PL.z1);
      }
      rail(PL.x0, PL.z1, CX - 1.25, PL.z1);
      rail(CX + 1.25, PL.z1, PL.x1, PL.z1);
      rail(HS.x0, VZ, CX - 1.1, VZ, Y, 0.85);
      rail(CX + 1.1, VZ, HS.x1, VZ, Y, 0.85);
      rail(HS.x0, HS.z1, HS.x0, VZ, Y, 0.85);
      rail(HS.x1, HS.z1 + 1.3, HS.x1, VZ, Y, 0.85);
      rail(LD.x1, LD.z0, LD.x1, LD.z1 - 1.2, LD.y, 0.95);
      rail(LD.x0, LD.z0, LD.x0, 32.75, LD.y, 0.95);
      rail(LD.x0, 34.45, LD.x0, LD.z1 - 0.4, LD.y, 0.95);
      rail(LD.x0, LD.z0, CX - 1.3, LD.z0, LD.y, 0.95);
      rail(CX + 1.3, LD.z0, LD.x1, LD.z0, LD.y, 0.95);
      for (const s of [-1, 1]) f.wall(CX + s * 1.25, (PL.z1 + LD.z0) / 2, 0.05, 2.1, 0.8, F + 0.6, { thin: 1 });
      // ---- walls, and the camera's ceiling and roof
      this.walls = [];
      const wall = (x0, z0, x1, z1, holes, o = {}) => this.walls.push({ x0, z0, x1, z1, holes, ...o });
      const win = (c, w, lo = 0.95, hi = 2.15, o = {}) => ({ c, w, lo, hi, win: 1, ...o }),
        door = (c, w, o = {}) => ({ c, w, lo: 0, hi: 2.12, ...o });
      wall(HS.x0, HS.z1, HS.x1, HS.z1, [win(-5.5, 1.8), win(-1.5, 1.7), door(CX, 1.5, { door: 'front door', two: 1 }), win(3.7, 1.5)], { out: 1 });
      wall(HS.x0, HS.z0, HS.x1, HS.z0, [win(-3.4, 0.8, 1.55, 2.15), win(0.7, 1.8, 1.2), door(4.05, 0.95, { door: 'back door' })], { out: -1 });
      wall(HS.x0, HS.z0, HS.x0, HS.z1, [win(12.6, 0.8, 1.55, 2.15), win(14.9, 0.6), win(18.3, 1.5, 1.05)], { out: -1 });
      wall(HS.x1, HS.z0, HS.x1, HS.z1, [win(13.3, 1.3, 1.2), win(20, 1)], { out: 1 });
      wall(-8, 15.6, 5, 15.6, [door(-4.2, 0.9, { door: 'bedroom door', s: 1 }), door(-2.4, 1, { hi: 2.25 }), door(1.7, 2.6, { hi: 2.25 })]);
      wall(-8, 14.2, -1.8, 14.2, [door(-6.5, 0.85, { door: 'bathroom door' }), door(-3.4, 0.85, { door: 'storage door' })]);
      wall(-3, 15.6, -3, 21, []);
      wall(-1.8, 11, -1.8, 15.6, []);
      wall(-5, 11, -5, 14.2, []);
      for (const w of this.walls) {
        const along = w.x0 != w.x1,
          t = w.out ? 0.08 : 0.06,
          p0 = along ? w.x0 : w.z0,
          p1 = along ? w.x1 : w.z1,
          put = (a0, a1, y0, y1, o) => {
            if (a1 - a0 < 0.02) return null;
            const m = (a0 + a1) / 2,
              l = (a1 - a0) / 2;
            return along ? f.wall(m, w.z0, l, t, Y + y0, Y + y1, o) : f.wall(w.x0, m, t, l, Y + y0, Y + y1, o);
          };
        let at = p0;
        for (const h of [...w.holes].sort((a, b) => a.c - b.c)) {
          put(at, h.c - h.w / 2, -0.3, H);
          at = h.c + h.w / 2;
          put(h.c - h.w / 2, at, h.hi, H);
          if (h.win) {
            put(h.c - h.w / 2, at, -0.3, h.lo);
            put(h.c - h.w / 2, at, h.lo, h.hi, { lid: 1 }); // the camera stays inside
          } else if (h.door) {
            const c = put(h.c - h.w / 2, at, 0, h.hi);
            this.doors.push({ name: h.door, h, along, w, wall: c, two: h.two, open: 0, want: 0 });
          }
        }
        put(at, p1, -0.3, H);
      }
      f.wall(-1.5, 16, 6.6, 5.1, Y + H - 0.1, Y + H + 0.3, { lid: 1 });
      f.wall(-1.5, 16, 6.9, 4.4, Y + H + 0.3, Y + H + 1.1, { lid: 1 });
      f.wall(-1.5, 16, 6.9, 3, Y + H + 1.1, Y + H + 2, { lid: 1 });
      f.wall(-1.5, 16, 6.9, 1.6, Y + H + 2, Y + H + RISE, { lid: 1 });
      f.wall(-1.5, 22.9, 6.9, 2.2, Y + 2.2, Y + 2.8, { lid: 1 });
      f.wall(CX, 25.2, 1.4, 0.1, Y + 1.9, Y + 2.6, { lid: 1 }); // the name board
      // ---- boats keep clear of it
      const block = (u, v, hx, hz) => {
        const p = f.at(u, v);
        blockAt(p[0], p[1], (Math.abs(Math.cos(a)) * hx + Math.abs(Math.sin(a)) * hz) / M, (Math.abs(Math.sin(a)) * hx + Math.abs(Math.cos(a)) * hz) / M);
      };
      block(0, 4, 1, 4);
      for (const u of [-7.3, 0, 7.3]) for (const v of [12.8, 22.2]) block(u, v, 3.7, 4.8);
      block(CX, 29.1, 1.3, 2.2);
      block(CX, 33.6, 3.4, 2.4);
      block(LD.x0 - 1.3, 33.6, 1.3, 0.8);
      for (const s of [-1, 1]) block(CX + s * 2.5, 40.2, 0.2, 0.2);
    },
    // which way is it, in the house's own metres
    local(x, z) {
      const dx = x - SITE.x,
        dz = z - SITE.z,
        c = Math.cos(this.a),
        s = Math.sin(this.a);
      return [dx * c - dz * s, dx * s + dz * c];
    },
    inside(x, z) {
      const [u, v] = this.local(x, z);
      return u > HS.x0 && u < HS.x1 && v > HS.z0 && v < HS.z1;
    },
    room(x, z) {
      const [u, v] = this.local(x, z);
      for (const n in ROOMS) {
        const b = ROOMS[n].b;
        if (u > b[0] && u < b[1] && v > b[2] && v < b[3]) return n;
      }
      return null;
    },

    // ---- lamps. Adding real lights would make every other thing in the game slower to draw, so the house's own
    // materials work out the light of the lamp in the room they are in. Walls keep it inside.
    lamplit(m, grain = 0) {
      const { T, nzU } = LIFE.k,
        R = Object.values(ROOMS),
        U = (this.U ??= {
          hO: { value: new T.Vector4(SITE.x, SITE.z, Math.cos(this.a), Math.sin(this.a)) },
          hB: { value: R.map((r) => new T.Vector4(...r.b)) },
          hL: { value: R.map((r) => new T.Vector4(r.l[0], r.l[2] ?? this.Y + 2.35, r.l[1], r.k)) },
          hK: { value: 0 },
          hD: { value: 0 },
        }),
        N = R.length,
        was = m.onBeforeCompile;
      m.onBeforeCompile = (s, g) => {
        was?.call(m, s, g);
        Object.assign(s.uniforms, U, { nzH: nzU });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHW;').replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvHW=(modelMatrix*w).xyz;}',
        );
        s.fragmentShader = s.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
varying vec3 vHW;uniform vec4 hO,hB[${N}],hL[${N}];uniform float hK,hD;uniform sampler2D nzH;
vec3 hIn(vec3 d){return vec3(d.x*hO.z-d.z*hO.w,d.y,d.x*hO.w+d.z*hO.z);}`,
          )
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>
{vec3 hn=hIn(inverseTransformDirection(normal,viewMatrix)),hp=hIn(vHW-vec3(hO.x,0.,hO.y)),hq=hp+hn*.09;float hi=0.;
for(int i=0;i<${N};i++){vec4 b=hB[i];if(hq.x>b.x&&hq.x<b.y&&hq.z>b.z&&hq.z<b.w&&hq.y<${(this.Y + H + 0.1).toFixed(2)}){
if(i<6&&hq.y>${(this.Y - 0.2).toFixed(2)})hi=1.;else if(i<6)continue;
vec3 l=hL[i].xyz-hp;float q=dot(l,l);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.74,.45)*(hL[i].w*hK*(max(dot(hn,l)/sqrt(q),0.)*.8+.2)/(1.+q*.16));}}
reflectedLight.indirectDiffuse*=mix(1.,1.15-.12*hn.y,hi);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.93,.8)*(hi*hD*(.75+.25*max(hn.z,0.)));reflectedLight.indirectSpecular*=mix(1.,.3,hi);}`,
          );
        if (grain)
          s.fragmentShader = s.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
{vec3 gp=hIn(vHW-vec3(hO.x,0.,hO.y)),gn=abs(hIn(normalize(cross(dFdx(vHW),dFdy(vHW)))));
vec2 gu=gn.y>.6?vec2(gp.x*.11,gp.z*1.7):vec2((gp.x+gp.z)*1.7,gp.y*.13);
float ga=texture2D(nzH,gu).r,gb=texture2D(nzH,gu*3.1+.37).b;diffuseColor.rgb*=.8+.3*ga+.1*gb;}`,
          );
      };
      m.customProgramCacheKey = () => 'home' + grain;
      return m;
    },

    build() {
      const { T, kit, sc, painted, box, cyl, ball, prism, tex, tileT, mat, hideInMirror } = LIFE.k,
        F = this.F,
        Y = this.Y,
        root = (this.g = new T.Group()),
        inn = (this.inn = new T.Group());
      root.position.set(SITE.x, 0, SITE.z);
      root.rotation.y = this.a;
      sc.add(root);
      root.add(inn);
      const wood = (this.wood = this.lamplit(painted({ roughness: 0.84 }), 1)),
        shiny = (this.shiny = this.lamplit(painted({ roughness: 0.32 }))),
        cloth = (this.cloth = this.lamplit(painted({ roughness: 0.95 }))),
        paint = (this.paint = this.lamplit(painted({ roughness: 0.8 }))),
        bulb = {}, // one for each lamp, so that each has its own switch
        k = kit(root),
        i = kit(inn),
        bar = cyl(0.5, 0.5, 1, 8);
      for (const n in ROOMS) bulb[n] = painted({ emissive: 0xffc678, emissiveIntensity: 0, roughness: 0.6 });
      this.bulb = bulb;

      // ---- decking: boards side by side, butted at different places
      const boards = (q, x0, x1, z0, z1, y, w, c, cross) => {
        const [a0, a1, b0, b1] = cross ? [z0, z1, x0, x1] : [x0, x1, z0, z1],
          n = Math.round((b1 - b0) / w),
          s = (b1 - b0) / n;
        for (let j = 0; j < n; j++) {
          const m = b0 + (j + 0.5) * s,
            L = a1 - a0,
            cut = L > 6 ? [a0, a0 + L * (0.25 + 0.5 * rnd()), a1] : [a0, a1];
          for (let e = 1; e < cut.length; e++) {
            const u = (cut[e - 1] + cut[e]) / 2,
              l = cut[e] - cut[e - 1] - 0.012;
            if (cross) q.b(wood, shade(c, 0.24), m, y - 0.07, u, s - 0.018, 0.07, l);
            else q.b(wood, shade(c, 0.24), u, y - 0.07, m, l, 0.07, s - 0.018);
          }
        }
      };
      boards(k, -1, 1, 1.2, 8, F - 0.01, 0.24, C.deck);
      boards(k, PL.x0, PL.x1, PL.z0, HS.z0, F, 0.26, C.deck);
      boards(k, PL.x0, PL.x1, VZ, PL.z1, F, 0.26, C.deck);
      boards(k, PL.x0, HS.x0, HS.z0, VZ, F, 0.26, C.deck);
      boards(k, HS.x1, PL.x1, HS.z0, VZ, F, 0.26, C.deck);
      boards(k, HS.x0, HS.x1, HS.z1, VZ, Y, 0.2, '#8f6a45');
      boards(k, LD.x0, LD.x1, LD.z0, LD.z1, LD.y, 0.26, '#97795a');
      k.b(wood, C.dark, -1.5, F, (HS.z0 + VZ) / 2, 13.2, Y - F - 0.07, VZ - HS.z0 + 0.2);
      // ---- beams and stilts down to the riverbed
      const pile = (x, z, top, r = 0.17) => {
        k.a(wood, bar, shade(C.post, 0.2), x, (top - 3.4) / 2, z, r * 2, top + 3.4, r * 2);
        k.a(wood, bar, '#8d8778', x, 0.05, z, r * 2.9, 0.7, r * 2.9);
      };
      for (let a = 0; a < 7; a++) {
        const x = -10.6 + (a * 21.2) / 6;
        k.b(wood, C.dark, x, F - 0.36, 17.5, 0.2, 0.29, 19);
        for (let b = 0; b < 7; b++) pile(x, 8.4 + (b * 18.2) / 6, F - 0.34);
        for (const z of [8.4, 26.6])
          if (a < 6) k.a(wood, box, C.post, x + 1.767, 1.55, z, 4.1, 0.1, 0.07, 0, 0, a % 2 ? 0.52 : -0.52);
      }
      for (const z of [8, 27]) k.b(wood, C.dark, 0, F - 0.34, z, 22.1, 0.27, 0.12);
      for (const x of [-11, 11]) k.b(wood, C.dark, x, F - 0.34, 17.5, 0.12, 0.27, 19);
      for (const s of [-1, 1]) for (const z of [2.6, 5.6]) pile(s * 0.9, z, F - 0.1, 0.13);
      for (const s of [-1, 1]) k.b(wood, C.dark, s * 0.95, F - 0.28, 4.6, 0.12, 0.2, 6.8);
      for (const x of [LD.x0 + 0.3, CX, LD.x1 - 0.3]) for (const z of [31.6, 35.7]) pile(x, z, LD.y - 0.1, 0.16);
      for (const z of [LD.z0, LD.z1]) k.b(wood, C.dark, CX, LD.y - 0.34, z, 6.9, 0.27, 0.12);
      for (const x of [LD.x0, LD.x1]) k.b(wood, C.dark, x, LD.y - 0.34, (LD.z0 + LD.z1) / 2, 0.12, 0.27, 4.8);
      // ---- stairs
      const steps = (n, put) => {
        for (let j = 0; j < n; j++) put((j + 0.5) / n, j);
      };
      const run = LD.z0 - PL.z1,
        drop = F - LD.y,
        slope = Math.atan2(drop, run);
      steps(12, (q) => k.b(wood, shade('#9d7d58', 0.2), CX, F - drop * q - 0.06, PL.z1 + run * q, 2.4, 0.07, run / 12 + 0.05));
      for (const s of [-1, 1]) {
        k.a(wood, box, C.dark, CX + s * 1.22, F - drop / 2 - 0.22, PL.z1 + run / 2, 0.1, 0.32, Math.hypot(run, drop) + 0.1, slope);
        k.a(paint, box, C.trim, CX + s * 1.25, F - drop / 2 + 0.95, PL.z1 + run / 2, 0.09, 0.08, Math.hypot(run, drop), slope);
        k.a(paint, box, C.trim, CX + s * 1.25, F - drop / 2 + 0.5, PL.z1 + run / 2, 0.05, 0.05, Math.hypot(run, drop), slope);
        for (let j = 0; j <= 3; j++) k.b(paint, C.trim, CX + s * 1.25, F - (drop * j) / 3 - 0.1, PL.z1 + (run * j) / 3, 0.09, 1.08, 0.09);
      }
      steps(8, (q) => k.b(wood, shade('#7f6a50', 0.2), LD.x0 - 2.6 * q, LD.y - 2.05 * q - 0.06, 33.6, 0.37, 0.07, 1.5));
      for (const s of [-1, 1])
        k.a(wood, box, C.dark, LD.x0 - 1.3, LD.y - 1.2, 33.6 + s * 0.76, 3.3, 0.24, 0.08, 0, 0, Math.atan2(2.05, 2.6));

      // ---- railings with thin uprights
      for (const [x0, z0, x1, z1, y, h] of this.rails) {
        const l = Math.hypot(x1 - x0, z1 - z0),
          al = x0 != x1,
          mx = (x0 + x1) / 2,
          mz = (z0 + z1) / 2,
          n = Math.max(1, Math.round(l / 1.7));
        k.b(paint, C.trim, mx, y + h - 0.07, mz, al ? l + 0.1 : 0.11, 0.07, al ? 0.11 : l + 0.1);
        k.b(paint, C.trim, mx, y + 0.12, mz, al ? l : 0.06, 0.06, al ? 0.06 : l);
        for (let j = 0; j <= n; j++) {
          const x = x0 + ((x1 - x0) * j) / n,
            z = z0 + ((z1 - z0) * j) / n;
          k.b(paint, C.trim, x, y - 0.05, z, 0.11, h + 0.12, 0.11);
          if (j < n)
            for (let e = 1; e < 6; e++) {
              const q = (j + e / 6) / n;
              k.b(paint, C.trim, x0 + (x1 - x0) * q, y + 0.16, z0 + (z1 - z0) * q, 0.045, h - 0.22, 0.045);
            }
        }
      }

      // ---- walls: upright boards outside, painted boards inside, with frames round the openings
      for (const w of this.walls) {
        const al = w.x0 != w.x1,
          p0 = al ? w.x0 : w.z0,
          p1 = al ? w.x1 : w.z1,
          fix = al ? w.z0 : w.x0,
          T0 = w.out ? 0.075 : 0.05,
          panel = (q, a0, a1, y0, y1, side, c, pw, v) => {
            const n = Math.max(1, Math.round((a1 - a0) / pw)),
              s = (a1 - a0) / n;
            if (a1 - a0 < 0.03 || y1 - y0 < 0.03) return;
            for (let j = 0; j < n; j++) {
              const m = a0 + (j + 0.5) * s,
                o = fix + side * (T0 - 0.02 + (j % 2) * 0.012);
              const mt = q === k ? wood : c == C.tile ? shiny : paint;
              if (al) q.b(mt, shade(c, v), m, Y + y0, o, s - 0.008, y1 - y0, 0.04);
              else q.b(mt, shade(c, v), o, Y + y0, m, 0.04, y1 - y0, s - 0.008);
            }
          },
          both = (a0, a1, y0, y1) => {
            for (const side of [-1, 1]) {
              const outer = w.out == side,
                tiled = !w.out && this.tiled(w, side);
              panel(outer ? k : i, a0, a1, outer ? y0 - (y0 ? 0 : 0.1) : y0, y1, side, outer ? C.wall : C.in, outer ? 0.2 : 0.32, outer ? 0.26 : 0.05);
              if (tiled) panel(i, a0, a1, y0, Math.min(y1, 1.6), side * 1.35, C.tile, 0.3, 0.05);
            }
          };
        let at = p0;
        for (const h of [...w.holes].sort((a, b) => a.c - b.c)) {
          const a0 = h.c - h.w / 2,
            a1 = h.c + h.w / 2;
          both(at, a0, 0, H);
          both(a0, a1, h.hi, H);
          if (h.win) both(a0, a1, 0, h.lo);
          at = a1;
          // the frame
          const q = w.out ? k : i,
            d = T0 * 2 + 0.07,
            fr = (m, y, l, t) => (al ? q.b(paint, C.trim, m, Y + y, fix, l, t, d) : q.b(paint, C.trim, fix, Y + y, m, d, t, l));
          fr(a0, h.lo, 0.09, h.hi - h.lo);
          fr(a1, h.lo, 0.09, h.hi - h.lo);
          fr(h.c, h.hi - 0.02, h.w + 0.22, 0.1);
          if (h.win) {
            fr(h.c, h.lo - 0.06, h.w + 0.3, 0.07);
            // bars, a middle post and shutters folded back against the wall
            const nb = Math.max(2, Math.round(h.w / 0.16));
            for (let j = 1; j < nb; j++) {
              const m = a0 + (h.w * j) / nb;
              if (al) k.a(paint, bar, C.trim, m, Y + (h.lo + h.hi) / 2, fix, 0.028, h.hi - h.lo, 0.028);
              else k.a(paint, bar, C.trim, fix, Y + (h.lo + h.hi) / 2, m, 0.028, h.hi - h.lo, 0.028);
            }
            const sw = Math.min(0.62, h.w / 2);
            for (const s of [-1, 1]) {
              const m = h.c + s * (h.w / 2 + sw / 2 + 0.04),
                o = fix + w.out * (T0 + 0.05),
                hh = h.hi - h.lo + 0.06;
              if (al) k.b(wood, C.teal, m, Y + h.lo - 0.03, o, sw, hh, 0.045);
              else k.b(wood, C.teal, o, Y + h.lo - 0.03, m, 0.045, hh, sw);
              for (let j = 0; j < 7; j++) {
                const y = Y + h.lo + 0.06 + ((hh - 0.16) * j) / 6.4;
                if (al) k.b(wood, '#4fa39c', m, y, o + w.out * 0.025, sw - 0.1, 0.05, 0.03);
                else k.b(wood, '#4fa39c', o + w.out * 0.025, y, m, 0.03, 0.05, sw - 0.1);
              }
            }
          }
          // carved panel above, cut through to let the breeze in
          if (w.out && h.w > 0.85) {
            const n = Math.round(h.w / 0.2),
              y = Y + h.hi + 0.27,
              o = fix + w.out * (T0 + 0.02);
            fr(h.c, h.hi + 0.42, h.w + 0.1, 0.05);
            for (let j = 0; j < n; j++) {
              const m = a0 + (h.w * (j + 0.5)) / n;
              if (al) k.a(wood, box, j % 2 ? C.gold : C.trim, m, y, o, 0.12, 0.12, 0.03, 0, 0, Math.PI / 4);
              else k.a(wood, box, j % 2 ? C.gold : C.trim, o, y, m, 0.03, 0.12, 0.12, Math.PI / 4);
            }
          }
        }
        both(at, p1, 0, H);
        if (w.out) {
          const m = (p0 + p1) / 2,
            o = fix + w.out * (T0 + 0.03),
            l = p1 - p0 + 0.3;
          for (const [y, t, c] of [
            [-0.12, 0.2, C.dark],
            [H - 0.16, 0.16, C.trim],
          ])
            if (al) k.b(wood, c, m, Y + y, o, l, t, 0.06);
            else k.b(wood, c, o, Y + y, m, 0.06, t, l);
        }
      }
      for (const x of [HS.x0, HS.x1]) for (const z of [HS.z0, HS.z1]) k.b(paint, C.trim, x, Y - 0.1, z, 0.24, H + 0.1, 0.24);

      // ---- floors and ceilings inside
      boards(i, HS.x0, HS.x1, 14.2, HS.z1, Y + 0.005, 0.16, C.floor);
      boards(i, -5, HS.x1, HS.z0, 14.2, Y + 0.005, 0.16, C.floor);
      for (let x = 0; x < 6; x++)
        for (let z = 0; z < 7; z++) i.b(shiny, shade((x + z) % 2 ? '#8fb7bd' : '#dfeaea', 0.06), -7.75 + x * 0.5, Y - 0.06, 11.23 + z * 0.4571, 0.49, 0.075, 0.447);
      i.b(paint, '#e9dfc8', -1.5, Y + H - 0.03, 16, 12.9, 0.05, 9.9);
      for (let x = -7; x <= 4; x += 1.375) i.b(wood, '#c8a878', x, Y + H - 0.15, 16, 0.1, 0.12, 9.9);

      // ---- roof: gable with tiles, and the lower roof over the veranda
      const V3 = [],
        UV = [],
        sheet = (x0, x1, z0, y0, z1, y1, t = 0.07) => {
          const l = Math.hypot(z1 - z0, y1 - y0),
            face = (a, b, c, d, u, v) => {
              for (const q of [a, b, c, a, c, d]) V3.push(...q);
              for (const q of [
                [0, 0],
                [u, 0],
                [u, v],
                [0, 0],
                [u, v],
                [0, v],
              ])
                UV.push(...q);
            },
            s = z1 > z0 ? 1 : -1,
            [xa, xb] = s > 0 ? [x0, x1] : [x1, x0];
          face([xa, y1, z1], [xb, y1, z1], [xb, y0, z0], [xa, y0, z0], Math.abs(x1 - x0) / 1.9, l / 1.5);
          face([xa, y0 - t, z0], [xb, y0 - t, z0], [xb, y1 - t, z1], [xa, y1 - t, z1], 0.01, 0.01);
          face([xa, y1 - t, z1], [xb, y1 - t, z1], [xb, y1, z1], [xa, y1, z1], Math.abs(x1 - x0) / 1.9, 0.05);
        },
        top = Y + H + RISE + 0.08,
        eave = (d) => Y + H + 0.08 - (RISE / 5) * d;
      sheet(-8.7, 5.7, 16, top, 21.42, eave(0.42));
      sheet(-8.7, 5.7, 16, top, 10.2, eave(0.8));
      sheet(-8.6, 5.6, 21.02, Y + H - 0.24, 25.1, Y + 2.2);
      const rg = new T.BufferGeometry();
      rg.setAttribute('position', new T.Float32BufferAttribute(V3, 3));
      rg.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
      rg.computeVertexNormals();
      const rt = tileT.clone();
      rt.needsUpdate = true;
      this.tileOwn = rt;
      LIFE.k.add(rg, mat(0xa9503c, { map: rt, roughness: 0.78 }), 0, 0, 0, root);
      k.a(wood, prism, C.wall, -1.5, Y + H, 16, 12.9, RISE - 0.05, 10);
      for (const s of [-1, 1]) {
        const x = s < 0 ? -8.68 : 5.68,
          pitch = Math.atan2(RISE, 5);
        // carved boards along the gable, crossed at the top
        for (const d of [-1, 1]) {
          const L = d > 0 ? 6.75 : 7.2,
            m = L / 2 - 0.45;
          k.a(paint, box, C.trim, x, top - 0.12 - Math.sin(pitch) * m, 16 + d * Math.cos(pitch) * m, 0.07, 0.3, L, d * pitch);
          k.a(wood, box, C.gold, x + s * 0.03, top - 0.06 - Math.sin(pitch) * m, 16 + d * Math.cos(pitch) * m, 0.05, 0.06, L, d * pitch);
        }
        k.a(wood, box, C.gold, x, top + 0.42, 16, 0.08, 0.9, 0.12);
        // a sun of slats in the gable
        const gx = s < 0 ? -7.98 : 4.98;
        for (let j = 0; j < 9; j++) {
          const q = (Math.PI * (j + 0.5)) / 9;
          k.a(wood, box, j % 2 ? C.gold : C.trim, gx, Y + H + 0.45 + Math.sin(q) * 0.75, 16 + Math.cos(q) * 0.75, 0.06, 0.09, 1.1, -q);
        }
        k.b(paint, C.trim, gx, Y + H + 0.28, 16, 0.1, 0.12, 3.1);
      }
      k.a(wood, bar, '#8a3f33', -1.5, top + 0.02, 16, 0.26, 14.5, 0.26, 0, 0, Math.PI / 2);
      // a pointed fringe along the eaves
      for (const [z, y] of [
        [25.1, Y + 2.2],
        [10.22, eave(0.8)],
      ]) {
        k.b(paint, C.trim, -1.5, y - 0.2, z, 14.3, 0.15, 0.05);
        for (let x = -8.5; x < 5.6; x += 0.235) k.a(paint, box, C.trim, x, y - 0.2, z, 0.15, 0.15, 0.03, 0, 0, Math.PI / 4);
      }
      // veranda posts, beam and rafters
      for (const x of [-7.9, -4.6, CX - 1.1, CX + 1.1, 4.9]) {
        k.b(paint, C.trim, x, Y - 0.1, VZ, 0.17, 2.4, 0.17);
        k.b(paint, C.trim, x, Y, VZ, 0.28, 0.28, 0.28);
        for (const s of [-1, 1]) k.a(paint, box, C.trim, x + s * 0.24, Y + 1.98, VZ, 0.62, 0.07, 0.06, 0, 0, s * 0.78);
      }
      k.b(paint, C.trim, -1.5, Y + 2.16, VZ, 13.3, 0.14, 0.12);
      for (let x = -7.9; x <= 5; x += 1.6) k.a(wood, box, '#c8a878', x, Y + 2.4, 23, 0.08, 0.1, 4.2, Math.atan2(0.56, 4.08));

      // ---- name boards: one on the bridge, one towards the river
      const sign = tex(1024, 192, (g, w, h) => {
        g.fillStyle = '#5b3d27';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#e0a92e';
        g.lineWidth = 10;
        g.strokeRect(16, 16, w - 32, h - 32);
        g.fillStyle = '#ffd98a';
        g.font = '104px Shrikhand, Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(this.name, w / 2, h / 2 + 4);
      });
      const sm = this.lamplit(new T.MeshStandardMaterial({ map: sign, roughness: 0.6 })),
        board = (x, y, z, w, ry) => {
          k.b(wood, C.dark, x, y - w * 0.094 - 0.04, z, w + 0.1, w * 0.1875 + 0.08, 0.06);
          const m = LIFE.k.add(new T.PlaneGeometry(w, w * 0.1875), sm, x + Math.sin(ry) * 0.04, y, z + Math.cos(ry) * 0.04, root);
          m.rotation.y = ry;
          m.castShadow = false;
        };
      for (const s of [-1, 1]) k.b(paint, C.trim, s * 1.02, F - 0.1, 1.55, 0.16, 3, 0.16);
      k.b(paint, C.trim, 0, F + 2.86, 1.55, 2.7, 0.1, 0.3);
      board(0, F + 2.55, 1.55, 1.8, Math.PI);
      board(CX, Y + 2.22, 25.2, 2.6, 0);

      // ---- the landing: rubbing strip, old tyres, mooring posts, and two tall poles to steer between
      k.b(wood, C.dark, CX, LD.y - 0.12, LD.z1 + 0.05, 6.8, 0.14, 0.1);
      const tyre = new T.TorusGeometry(0.27, 0.1, 7, 14);
      for (const x of [-2.4, -1.5, 1.5, 2.4]) k.a(cloth, tyre, '#26282a', CX + x, LD.y - 0.3, LD.z1 + 0.13);
      for (const s of [-1, 1]) {
        k.a(wood, bar, C.dark, CX + s * 1.75, LD.y + 0.22, LD.z1 - 0.3, 0.2, 0.62, 0.2);
        k.a(shiny, bar, C.gold, CX + s * 1.75, LD.y + 0.5, LD.z1 - 0.3, 0.23, 0.08, 0.23);
        k.a(wood, bar, '#7a6a57', CX + s * 2.5, 0.2, 40.2, 0.26, 6.4, 0.26);
        k.a(shiny, bar, s < 0 ? '#c23b2e' : '#2f8f55', CX + s * 2.5, 2.9, 40.2, 0.3, 0.7, 0.3);
        k.a(bulb.landing, ball, '#fff1d0', CX + s * 2.5, 3.52, 40.2, 0.13);
      }
      // a lamp on a post, for coming home in the dark
      k.a(wood, bar, C.dark, LD.x1 - 0.15, LD.y + 1.45, 31.5, 0.12, 2.9, 0.12);
      k.b(wood, C.dark, LD.x1 - 0.42, LD.y + 2.82, 31.5, 0.62, 0.06, 0.06);
      const lamp = (q, n, x, y, z, s = 1) => {
        q.a(wood, new T.ConeGeometry(0.26 * s, 0.17 * s, 12, 1, true), C.teal, x, y + 0.12 * s, z);
        q.a(wood, new T.ConeGeometry(0.25 * s, 0.165 * s, 12), C.dark, x, y + 0.115 * s, z);
        q.a(bulb[n], ball, '#fff1d0', x, y, z, 0.085 * s);
      };
      lamp(k, 'landing', LD.x1 - 0.65, LD.y + 2.7, 31.5);

      // ---- lamps hanging in each room, on the veranda and at the back door
      for (const n in ROOMS) {
        const r = ROOMS[n];
        if (n == 'landing') continue;
        const out = n == 'veranda' || n == 'back',
          y = Y + (out ? 2 : 2.38);
        lamp(out ? k : i, n, r.l[0], y, n == 'back' ? 10.55 : r.l[1], out ? 1 : 1.25);
        (out ? k : i).a(wood, bar, C.dark, r.l[0], y + 0.4, n == 'back' ? 10.55 : r.l[1], 0.018, 0.6, 0.018);
      }
      this.fill(k, i, { wood, shiny, cloth, bar, box, ball, cyl, T });
      k.end();
      i.end();
      inn.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = false;
        hideInMirror.push(o);
      });
      this.makeDoors(wood, shiny, bar);
    },
    // bathroom walls have tiles
    tiled(w, side) {
      return (w.x0 == -5 && w.x1 == -5 && side < 0) || (w.z0 == 14.2 && w.z1 == 14.2 && side < 0 && 0);
    },

    // ---- furniture. Everything big enough to walk into also blocks the way
    fill(k, i, { wood, shiny, cloth, bar, ball, cyl, T }) {
      const Y = this.Y,
        F = this.F,
        f = this.f,
        // low things can be jumped onto
        solid = (x, z, w, d, h, y = Y) => {
          f.wall(x, z, w / 2, d / 2, y - 0.1, y + h, { thin: 1 });
          if (h < 1) f.deck(x, z, w / 2, d / 2, y + h, { prop: 1 });
        },
        leaf = new T.SphereGeometry(1, 7, 5),
        pot = (q, x, y, z, s = 1, kind = 0) => {
          q.a(wood, cyl(0.19, 0.13, 0.32, 10), kind % 2 ? C.clay : '#3f7f8f', x, y + 0.16 * s, z, s);
          for (let j = 0; j < 9; j++) {
            const a = j * 2.4 + kind,
              t = 0.35 + (j % 3) * 0.25;
            q.a(cloth, leaf, shade(kind % 3 == 1 ? '#6b9a3f' : C.leaf, 0.3), x + Math.cos(a) * 0.13 * s, y + (0.52 + (j % 4) * 0.1) * s, z + Math.sin(a) * 0.13 * s, 0.05 * s, 0.26 * s, 0.09 * s, Math.sin(a) * t, a, -Math.cos(a) * t);
          }
          if (kind % 3 == 2) for (let j = 0; j < 5; j++) q.a(cloth, ball, ['#e2557a', '#f0b429', '#ffffff'][j % 3], x + Math.cos(j * 1.3) * 0.2 * s, y + 0.86 * s, z + Math.sin(j * 1.3) * 0.2 * s, 0.05 * s);
        },
        chair = (q, x, z, ry, c = C.dark, y = Y) => {
          const s = Math.sin(ry),
            o = Math.cos(ry),
            p = (u, v) => [x + u * o + v * s, z - u * s + v * o],
            b = (u, yy, v, w, h, d, col = c) => {
              const r = p(u, v);
              q.a(wood, LIFE.k.box, col, r[0], y + yy + h / 2, r[1], w, h, d, 0, ry, 0);
            };
          b(0, 0.42, 0, 0.44, 0.05, 0.44, '#c79a5e');
          for (const u of [-0.19, 0.19]) {
            b(u, 0, 0.19, 0.045, 0.42, 0.045);
            b(u, 0, -0.19, 0.045, 0.92, 0.045);
          }
          b(0, 0.62, -0.2, 0.4, 0.09, 0.03);
          b(0, 0.8, -0.2, 0.4, 0.09, 0.03);
        };

      // ---- living room
      i.b(cloth, '#7f2c2a', 1, Y + 0.005, 18.4, 3.6, 0.02, 2.5);
      i.b(cloth, C.gold, 1, Y + 0.009, 18.4, 3.3, 0.02, 2.2);
      i.b(cloth, '#8f3330', 1, Y + 0.013, 18.4, 3.1, 0.02, 2);
      for (let a = -2; a <= 2; a++) i.a(cloth, LIFE.k.box, C.gold, 1 + a * 0.62, Y + 0.034, 18.4, 0.28, 0.008, 0.28, 0, Math.PI / 4, 0);
      // sofa against the bedroom wall
      const sofa = (x, z, w, turn) => {
        const L = (u, v) => (turn ? [x + v, z + u] : [x + u, z + v]),
          b = (m, c, u, y, v, a, h, d) => {
            const p = L(u, v);
            i.b(m, c, p[0], Y + y, p[1], turn ? d : a, h, turn ? a : d);
          };
        b(wood, C.dark, 0, 0.1, 0, w, 0.16, 0.82);
        for (const s of [-1, 1]) {
          b(wood, C.dark, s * (w / 2 - 0.05), 0, 0, 0.1, 0.62, 0.8);
          b(wood, '#7a5535', s * (w / 2 - 0.05), 0.6, 0, 0.14, 0.05, 0.84);
        }
        const n = Math.round((w - 0.2) / 0.7),
          s = (w - 0.24) / n;
        for (let j = 0; j < n; j++) {
          const u = -w / 2 + 0.12 + (j + 0.5) * s;
          b(cloth, '#3f7f8f', u, 0.27, 0.05, s - 0.03, 0.17, 0.68);
          b(cloth, '#4a8e9e', u, 0.42, -0.3, s - 0.04, 0.44, 0.16);
        }
        b(wood, C.dark, 0, 0.24, -0.4, w, 0.62, 0.05);
      };
      sofa(-2.46, 18.4, 2.5, 1);
      solid(-2.48, 18.4, 0.84, 2.5, 0.8);
      i.a(cloth, LIFE.k.box, C.gold, -2.42, Y + 0.6, 17.55, 0.14, 0.38, 0.38, 0, 0, 0.3);
      i.a(cloth, LIFE.k.box, C.red, -2.42, Y + 0.6, 19.25, 0.14, 0.38, 0.38, 0, 0, 0.3);
      // low table with a brass tray, cups and a kettle
      i.b(wood, '#7a5535', -0.75, Y + 0.36, 18.4, 0.72, 0.05, 1.3);
      for (const a of [-1, 1]) for (const b of [-1, 1]) i.b(wood, C.dark, -0.75 + a * 0.29, Y, 18.4 + b * 0.57, 0.07, 0.36, 0.07);
      solid(-0.75, 18.4, 0.7, 1.3, 0.45);
      i.a(shiny, bar, C.brass, -0.75, Y + 0.425, 18.4, 0.5, 0.025, 0.5);
      i.a(shiny, ball, C.brass, -0.8, Y + 0.53, 18.33, 0.11, 0.1, 0.11);
      i.a(shiny, cyl(0.02, 0.04, 0.1, 8), C.brass, -0.8, Y + 0.66, 18.33);
      for (const [x, z] of [
        [-0.62, 18.52],
        [-0.78, 18.57],
        [-0.6, 18.35],
      ])
        i.a(shiny, cyl(0.036, 0.026, 0.06, 10), '#f4f1ea', x, Y + 0.465, z);
      // television and cabinet by the east wall
      i.b(wood, '#7a5535', 4.62, Y + 0.08, 18.1, 0.48, 0.46, 2.1);
      for (let j = -1; j <= 1; j++) i.b(wood, '#8d6540', 4.375, Y + 0.13, 18.1 + j * 0.69, 0.02, 0.36, 0.64);
      solid(4.62, 18.1, 0.5, 2.1, 0.6);
      i.b(shiny, '#15181a', 4.72, Y + 0.68, 18.1, 0.05, 0.76, 1.34);
      i.b(shiny, '#2a2f33', 4.7, Y + 0.54, 18.1, 0.2, 0.03, 0.5);
      // brassware on a shelf, a gong, and a framed cloth in songket colours
      i.b(wood, C.dark, 4.55, Y + 0.02, 16.35, 0.55, 1.95, 1);
      for (let j = 0; j < 4; j++) {
        i.b(wood, '#d9b98a', 4.27, Y + 0.1 + j * 0.46, 16.35, 0.02, 0.4, 0.88);
        for (let e = -1; e <= 1; e++) {
          const y = Y + 0.12 + j * 0.46;
          i.a(shiny, ball, C.brass, 4.22, y + 0.1, 16.35 + e * 0.27, 0.05, 0.09 + 0.02 * ((j + e + 3) % 3), 0.08);
          i.a(shiny, cyl(0.015, 0.03, 0.08, 7), C.brass, 4.22, y + 0.22, 16.35 + e * 0.27);
        }
        i.b(wood, C.dark, 4.22, Y + 0.07 + j * 0.46, 16.35, 0.14, 0.03, 0.96);
      }
      solid(4.5, 16.35, 0.75, 1, 1.95);
      const picture = (x, y, z, w, h, side, c) => {
        i.b(wood, C.dark, x, y, z, side ? 0.035 : w, h, side ? w : 0.035);
        i.b(cloth, c[0], x + (side ? side * 0.02 : 0), y + 0.05, z + (side ? 0 : 0.02), side ? 0.01 : w - 0.1, h - 0.1, side ? w - 0.1 : 0.01);
        const n = Math.round((w - 0.2) / 0.15);
        for (let j = 0; j < n; j++) {
          const u = (j - (n - 1) / 2) * 0.15;
          for (let e = 0; e < 3; e++)
            i.a(cloth, LIFE.k.box, c[1], x + (side ? side * 0.028 : u), y + h * (0.25 + e * 0.25), z + (side ? u : 0.028), side ? 0.008 : 0.06, 0.06, side ? 0.06 : 0.008, side ? Math.PI / 4 : 0, 0, side ? 0 : Math.PI / 4);
        }
      };
      picture(-2.92, Y + 1.35, 18.4, 1.5, 0.8, 1, ['#6d1f2b', C.gold]);
      picture(4.92, Y + 1.62, 18.1, 0.95, 0.55, -1, ['#1f4a4a', '#ffd98a']);
      picture(-7.92, Y + 2.2, 17, 0.7, 0.5, 1, ['#21406b', '#f0c96a']);
      pot(i, 4.6, Y, 20.55, 1.15, 0);
      solid(4.6, 20.55, 0.42, 0.42, 0.6);

      // ---- kitchen: counter with a stove and a sink, cupboards, fridge, and a table for four
      i.b(wood, '#e8dcc0', 0.75, Y, 11.42, 4.7, 0.86, 0.6);
      i.b(shiny, '#5e6a6a', 0.75, Y + 0.86, 11.43, 4.76, 0.05, 0.66);
      solid(0.75, 11.42, 4.72, 0.66, 1);
      for (let j = 0; j < 7; j++) {
        const x = -1.28 + j * 0.677;
        i.b(wood, C.teal, x, Y + 0.1, 11.73, 0.6, 0.7, 0.03);
        i.a(shiny, ball, C.brass, x + (j % 2 ? -0.22 : 0.22), Y + 0.66, 11.765, 0.022);
      }
      i.b(shiny, '#2b2f31', -0.75, Y + 0.91, 11.42, 0.66, 0.035, 0.5); // gas stove
      for (const s of [-1, 1]) {
        i.a(shiny, new T.TorusGeometry(0.09, 0.014, 6, 14).rotateX(Math.PI / 2), '#8b8f90', -0.75 + s * 0.16, Y + 0.965, 11.42);
        i.a(shiny, cyl(0.022, 0.022, 0.03, 8).rotateX(Math.PI / 2), '#d8dcdc', -0.75 + s * 0.12, Y + 0.85, 11.76);
      }
      i.a(shiny, cyl(0.15, 0.13, 0.17, 14), '#b9bfc0', -0.91, Y + 1.06, 11.42);
      i.a(shiny, ball, '#9da3a4', -0.91, Y + 1.15, 11.42, 0.15, 0.03, 0.15);
      i.b(shiny, '#cfd6d6', 1.2, Y + 0.9, 11.42, 0.62, 0.025, 0.44); // sink
      i.b(shiny, '#8a9496', 1.2, Y + 0.913, 11.42, 0.52, 0.015, 0.34);
      i.a(shiny, bar, '#d8dede', 1.2, Y + 1.04, 11.18, 0.03, 0.26, 0.03);
      i.a(shiny, bar, '#d8dede', 1.2, Y + 1.16, 11.26, 0.03, 0.18, 0.03, Math.PI / 2);
      i.b(wood, '#b88a55', 2.35, Y + 0.91, 11.45, 0.42, 0.025, 0.28); // chopping board
      for (let j = 0; j < 3; j++) i.a(shiny, cyl(0.05, 0.05, 0.16, 10), ['#a8382c', '#e0a92e', '#4f8a3c'][j], 2.75 + j * 0.13, Y + 0.99, 11.25);
      i.b(wood, C.teal, -1.02, Y + 1.72, 11.24, 1.4, 0.62, 0.3);
      i.b(wood, '#4fa39c', -1.36, Y + 1.76, 11.4, 0.64, 0.54, 0.02);
      i.b(wood, '#4fa39c', -0.68, Y + 1.76, 11.4, 0.64, 0.54, 0.02);
      i.b(wood, C.dark, 2.5, Y + 1.7, 11.22, 1.3, 0.04, 0.26);
      for (let j = 0; j < 5; j++) i.a(shiny, cyl(0.07, 0.05, 0.1, 10), j % 2 ? '#f4f1ea' : '#7fb0bd', 2 + j * 0.24, Y + 1.79, 11.23);
      i.b(shiny, '#e9eeee', -1.38, Y + 0.03, 13.05, 0.68, 1.72, 0.7); // fridge
      i.b(shiny, '#fbffff', -1.045, Y + 0.12, 13.05, 0.02, 0.98, 0.6); // inside; its doors are in home.js
      for (let j = 0; j < 3; j++) i.b(shiny, '#a9c4cc', -1.034, Y + 0.36 + j * 0.25, 13.05, 0.02, 0.015, 0.58);
      [
        ['#f1d9bb', 0.37, -0.18, 0.1],
        ['#9fd4ee', 0.37, 0.02, 0.2],
        ['#f7c948', 0.37, 0.18, 0.12],
        ['#57a548', 0.62, -0.12, 0.14],
        ['#d2402a', 0.62, 0.12, 0.11],
        ['#c98a45', 0.87, 0, 0.12],
        ['#57a548', 0.14, -0.1, 0.13],
        ['#f4f1ea', 0.14, 0.14, 0.17],
      ].forEach(([c, y, z, h]) => i.b(shiny, c, -1.03, Y + y, 13.05 + z, 0.03, h, 0.13));
      solid(-1.38, 13.05, 0.74, 0.72, 1.8);
      i.b(wood, '#8d6540', 1.7, Y + 0.7, 13.55, 1.5, 0.05, 0.86);
      for (const a of [-1, 1]) for (const b of [-1, 1]) i.b(wood, C.dark, 1.7 + a * 0.67, Y, 13.55 + b * 0.35, 0.07, 0.7, 0.07);
      solid(1.7, 13.55, 1.5, 0.86, 0.8);
      for (const [x, z, r] of [
        [1.35, 12.98, 0],
        [2.05, 12.98, 0],
        [1.35, 14.12, Math.PI],
        [2.05, 14.12, Math.PI],
      ]) {
        chair(i, x, z, r);
        solid(x, z, 0.4, 0.4, 0.9);
      }
      i.a(wood, cyl(0.2, 0.13, 0.09, 14), '#c79a5e', 1.7, Y + 0.795, 13.55);
      for (let j = 0; j < 5; j++) i.a(shiny, ball, ['#e08a2e', '#c9442f', '#d8b23a'][j % 3], 1.7 + Math.cos(j * 1.26) * 0.09, Y + 0.87, 13.55 + Math.sin(j * 1.26) * 0.09, 0.055);
      i.a(wood, cyl(0.24, 0.2, 0.4, 12), '#c79a5e', -1.42, Y + 0.2, 14.35); // rice basket
      solid(-1.42, 14.35, 0.46, 0.46, 0.6);

      // ---- bedroom
      i.b(wood, C.dark, -6.85, Y + 0.12, 18.3, 2.1, 0.2, 1.72);
      i.b(cloth, '#f4efe2', -6.83, Y + 0.32, 18.3, 2.02, 0.2, 1.62);
      i.b(cloth, '#2f7f7a', -6.45, Y + 0.36, 18.3, 1.32, 0.19, 1.68);
      i.b(cloth, C.gold, -7.08, Y + 0.365, 18.3, 0.1, 0.19, 1.69);
      for (const s of [-1, 1]) i.a(cloth, LIFE.k.box, '#ffffff', -7.52, Y + 0.6, 18.3 + s * 0.4, 0.42, 0.12, 0.64, 0, 0, 0.2);
      i.b(wood, '#7a5535', -7.88, Y, 18.3, 0.08, 1, 1.8);
      for (const s of [-1, 1]) i.b(wood, C.dark, -5.84, Y, 18.3 + s * 0.8, 0.09, 0.34, 0.09);
      solid(-6.85, 18.3, 2.15, 1.74, 0.6);
      i.b(wood, '#7a5535', -7.66, Y, 19.55, 0.46, 0.5, 0.44);
      i.a(wood, cyl(0.03, 0.06, 0.2, 8), C.brass, -7.66, Y + 0.6, 19.55);
      i.a(cloth, cyl(0.08, 0.14, 0.17, 12), '#f6e3b8', -7.66, Y + 0.77, 19.55);
      solid(-7.66, 19.55, 0.46, 0.44, 0.6);
      i.b(wood, '#8d6540', -6.75, Y, 15.98, 1.9, 2.1, 0.6); // wardrobe
      i.b(wood, '#4a3220', -6.75, Y + 0.14, 16.275, 1.78, 1.84, 0.02); // inside; its doors are in home.js
      i.a(shiny, bar, '#b9bfc0', -6.75, Y + 1.84, 16.28, 0.025, 1.76, 0.025, 0, 0, Math.PI / 2);
      ['#f3efe4', '#f2c21c', '#b4532a', '#1f7a5a', '#a63d6a', '#5b7f8f', '#3d6fa8'].forEach((c, j) => i.b(cloth, c, -7.45 + j * 0.235, Y + 0.86 - (j % 3) * 0.16, 16.283, 0.17, 0.94 + (j % 3) * 0.16, 0.025));
      solid(-6.75, 15.98, 1.9, 0.62, 2.1);
      i.b(wood, '#8d6540', -3.4, Y + 0.7, 19.2, 0.62, 0.04, 1.3); // desk and mirror
      for (const a of [-1, 1]) for (const b of [-1, 1]) i.b(wood, C.dark, -3.4 + a * 0.26, Y, 19.2 + b * 0.59, 0.06, 0.7, 0.06);
      i.b(wood, C.dark, -3.1, Y + 0.95, 19.2, 0.04, 0.95, 0.72);
      i.b(shiny, '#bcd3da', -3.125, Y + 1, 19.2, 0.02, 0.85, 0.62);
      solid(-3.4, 19.2, 0.62, 1.3, 0.8);
      chair(i, -3.95, 19.2, Math.PI / 2 + Math.PI);
      solid(-3.95, 19.2, 0.4, 0.4, 0.9);
      i.b(cloth, '#b9a06f', -5, Y + 0.006, 18.9, 1.3, 0.018, 2);
      for (let j = 0; j < 7; j++) i.b(cloth, '#8a6d3c', -5, Y + 0.012, 18.05 + j * 0.28, 1.3, 0.016, 0.05);

      // ---- bathroom
      i.b(shiny, C.tile, -7.93, Y, 12.6, 0.02, 1.6, 3.1);
      for (const [z, s] of [
        [11.08, 1],
        [14.12, -1],
      ]) {
        const parts =
          s > 0
            ? [[-6.5, 3]]
            : [
                [-7.46, 1.06],
                [-5.54, 1.06],
              ];
        for (const [x, w] of parts) i.b(shiny, C.tile, x, Y, z, w - 0.04, 1.6, 0.02);
      }
      i.b(shiny, '#f7f8f6', -7.62, Y, 13.55, 0.5, 0.36, 0.36); // toilet
      i.a(shiny, ball, '#ffffff', -7.35, Y + 0.33, 13.55, 0.27, 0.09, 0.2);
      i.b(shiny, '#f7f8f6', -7.82, Y + 0.32, 13.55, 0.17, 0.42, 0.42);
      solid(-7.55, 13.55, 0.72, 0.46, 0.7);
      i.b(shiny, '#a9c9d2', -7.45, Y, 11.55, 0.95, 0.72, 0.85); // water tub, with a dipper
      i.b(shiny, '#4f8fa8', -7.45, Y + 0.67, 11.55, 0.8, 0.055, 0.7);
      i.a(shiny, cyl(0.08, 0.06, 0.1, 10), '#d2402a', -7.3, Y + 0.76, 11.5);
      solid(-7.45, 11.55, 0.97, 0.87, 0.8);
      i.b(shiny, '#f7f8f6', -5.3, Y + 0.72, 12.2, 0.42, 0.13, 0.56); // basin and mirror
      i.a(shiny, cyl(0.07, 0.09, 0.72, 10), '#f7f8f6', -5.25, Y + 0.36, 12.2);
      i.b(shiny, '#7fa5b0', -5.33, Y + 0.835, 12.2, 0.3, 0.02, 0.42);
      i.b(wood, C.dark, -5.09, Y + 1.15, 12.2, 0.03, 0.75, 0.56);
      i.b(shiny, '#bcd3da', -5.11, Y + 1.19, 12.2, 0.02, 0.67, 0.48);
      solid(-5.28, 12.2, 0.46, 0.56, 0.9);
      i.a(shiny, bar, '#d8dede', -5.12, Y + 1.35, 13.4, 0.025, 0.7, 0.025, Math.PI / 2);
      i.b(cloth, '#e6b34a', -5.13, Y + 0.85, 13.4, 0.03, 0.5, 0.42);

      // ---- storage: shelves, jars, sacks of rice, a net and paddles
      for (let j = 0; j < 4; j++) i.b(wood, '#b88a55', -4.72, Y + 0.12 + j * 0.55, 12.4, 0.44, 0.04, 2.3);
      for (const z of [11.28, 13.52]) for (const x of [-4.9, -4.54]) i.b(wood, C.dark, x, Y, z, 0.05, 1.95, 0.05);
      solid(-4.72, 12.4, 0.48, 2.34, 1.9);
      for (let j = 0; j < 4; j++)
        for (let e = 0; e < 5; e++) {
          const y = Y + 0.16 + j * 0.55,
            z = 11.5 + e * 0.45;
          if ((j + e) % 3 == 0) i.b(wood, shade('#c9a06a', 0.2), -4.72, y, z, 0.32, 0.26, 0.34);
          else if ((j + e) % 3 == 1) i.a(shiny, cyl(0.09, 0.09, 0.24, 10), shade(['#c98f3a', '#8f4a2a', '#7f9a5a'][e % 3], 0.1), -4.7, y + 0.12, z);
          else i.a(wood, cyl(0.15, 0.12, 0.2, 10), '#b98b55', -4.7, y + 0.1, z);
        }
      for (const [x, z, r] of [
        [-2.3, 11.5, 0],
        [-2.85, 11.45, 0.4],
        [-2.55, 11.95, 0.2],
      ])
        i.a(cloth, ball, '#e8dcc0', x, Y + 0.24, z, 0.27, 0.25, 0.22, 0, r, 0);
      solid(-2.5, 11.6, 0.95, 0.85, 0.5);
      i.a(wood, bar, '#c79a5e', -2.02, Y + 0.95, 13.3, 0.04, 1.9, 0.04, 0.06, 0, -0.06);
      i.a(wood, LIFE.k.box, '#c79a5e', -2.0, Y + 1.75, 13.35, 0.03, 0.45, 0.15, 0.06, 0, -0.06);
      i.a(wood, bar, '#8d6540', -2.02, Y + 0.95, 13.55, 0.04, 1.9, 0.04, 0.03, 0, -0.06);
      i.a(wood, LIFE.k.box, '#8d6540', -2.0, Y + 1.75, 13.57, 0.03, 0.45, 0.15, 0.03, 0, -0.06);
      // hall
      picture(-5.6, Y + 1.35, 15.52, 0.6, 0.45, 0, ['#6d1f2b', C.gold]);
      i.b(cloth, '#7f2c2a', -4.9, Y + 0.006, 14.9, 5, 0.016, 0.8);

      // ---- veranda and platform
      const bench = (x, z, w, y, turn) => {
        const al = !turn;
        k.b(wood, '#b88a55', x, y + 0.4, z, al ? w : 0.42, 0.05, al ? 0.42 : w);
        for (const s of [-1, 1]) k.b(wood, C.dark, x + (al ? s * (w / 2 - 0.15) : 0), y, z + (al ? 0 : s * (w / 2 - 0.15)), al ? 0.07 : 0.36, 0.4, al ? 0.36 : 0.07);
        solid(x, z, al ? w : 0.42, al ? 0.42 : w, 0.45, y);
      };
      for (const [x, r] of [
        [-6.6, 0.35],
        [-4.9, -0.35],
      ]) {
        // rattan chairs looking at the river
        const s = Math.sin(r),
          o = Math.cos(r),
          b = (u, y, v, w, h, d, c, m = wood) =>
            k.a(m, LIFE.k.box, c, x + u * o + v * s, Y + y + h / 2, 21.9 - u * s + v * o, w, h, d, 0, r, 0);
        b(0, 0.28, 0, 0.62, 0.08, 0.6, '#c79a5e');
        b(0, 0.36, 0.02, 0.54, 0.1, 0.52, '#f0e2c0', cloth);
        b(0, 0.36, -0.28, 0.62, 0.62, 0.07, '#c79a5e');
        for (const e of [-1, 1]) {
          b(e * 0.31, 0, 0, 0.06, 0.58, 0.58, '#b0834b');
          b(e * 0.31, 0.56, 0.02, 0.09, 0.05, 0.62, '#8d6540');
        }
        f.wall(x, 21.9, 0.34, 0.32, Y - 0.1, Y + 0.9, { thin: 1 });
      }
      k.a(wood, bar, '#8d6540', -5.75, Y + 0.44, 22, 0.56, 0.04, 0.56);
      k.a(wood, bar, C.dark, -5.75, Y + 0.22, 22, 0.08, 0.44, 0.08);
      k.a(shiny, cyl(0.034, 0.026, 0.06, 10), '#f4f1ea', -5.65, Y + 0.49, 22.05);
      f.wall(-5.75, 22, 0.26, 0.26, Y - 0.1, Y + 0.45, { thin: 1 });
      bench(3.4, 21.5, 1.7, Y);
      for (const [x, z, n, y, s] of [
        [-7.6, 24.2, 0, Y, 1],
        [-0.25, 24.25, 2, Y, 1],
        [2.65, 24.25, 2, Y, 1],
        [4.6, 24.2, 1, Y, 1],
        [-10.5, 26.5, 1, F, 1.4],
        [10.5, 26.5, 0, F, 1.4],
        [10.5, 8.6, 2, F, 1.2],
        [-10.5, 8.6, 1, F, 1.3],
        [-9.7, 8.6, 5, F, 1],
        [-8.9, 8.6, 3, F, 1.1],
        [1.5, 8.5, 2, F, 1.1],
        [-1.5, 8.5, 2, F, 1.1],
      ]) {
        pot(k, x, y, z, s, n);
        f.wall(x, z, 0.17 * s, 0.17 * s, y - 0.1, y + 0.6, { thin: 1 });
      }
      // side deck: table and benches, water tank, washing line, drying rack
      k.b(wood, '#b88a55', 8.4, F + 0.7, 22.5, 1.9, 0.05, 0.85);
      for (const s of [-1, 1]) k.b(wood, C.dark, 8.4 + s * 0.75, F, 22.5, 0.09, 0.7, 0.6);
      solid(8.4, 22.5, 1.9, 0.84, 0.75, F);
      bench(8.4, 21.65, 1.8, F);
      bench(8.4, 23.35, 1.8, F);
      k.a(shiny, cyl(0.75, 0.75, 1.5, 18), '#2c6fa8', 9.9, F + 1.05, 9.9);
      k.a(shiny, cyl(0.2, 0.72, 0.22, 18), '#2c6fa8', 9.9, F + 1.9, 9.9);
      for (let j = 0; j < 3; j++) k.a(shiny, cyl(0.765, 0.765, 0.05, 18), '#245c8c', 9.9, F + 0.6 + j * 0.4, 9.9);
      k.b(wood, C.dark, 9.9, F, 9.9, 1.6, 0.3, 1.6);
      f.wall(9.9, 9.9, 0.8, 0.8, F - 0.1, F + 2.1);
      for (const z of [13.2, 18.2]) {
        k.b(wood, C.post, 9.6, F, z, 0.09, 2.05, 0.09);
        k.b(wood, C.post, 9.6, F + 1.92, z, 0.9, 0.06, 0.06);
        f.wall(9.6, z, 0.06, 0.06, F, F + 2, { thin: 1 });
      }
      for (const s of [-0.36, 0.36]) k.b(cloth, '#e8e4da', 9.6 + s, F + 1.95, 15.7, 0.012, 0.012, 5);
      [
        ['#d2402a', 0.62, 0.75],
        ['#f3efe4', 0.7, 0.62],
        ['#e0a92e', 0.95, 1.05],
        ['#3f7f8f', 0.6, 0.7],
        ['#8fae5a', 0.66, 0.66],
      ].forEach(([c, w, h], j) => k.b(cloth, c, 9.6 + (j % 2 ? 0.36 : -0.36), F + 1.95 - h, 13.95 + j * 0.86, 0.02, h, w));
      // keropok drying on a rattan tray, a crab pot, and coils of rope
      k.b(wood, C.post, -9.6, F + 0.7, 20.5, 1.1, 0.05, 2.2);
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(wood, C.post, -9.6 + a * 0.48, F, 20.5 + b * 1, 0.07, 0.7, 0.07);
      solid(-9.6, 20.5, 1.1, 2.2, 0.75, F);
      for (const z of [19.95, 21.05]) {
        k.a(wood, bar, '#d3ab6d', -9.6, F + 0.77, z, 0.98, 0.04, 0.98);
        for (let j = 0; j < 22; j++) {
          const a = j * 2.4,
            r = 0.085 * Math.sqrt(j) * 0.98;
          k.a(cloth, bar, shade('#f0d2ae', 0.1), -9.6 + Math.cos(a) * r, F + 0.8, z + Math.sin(a) * r, 0.1, 0.02, 0.1);
        }
      }
      const coil = new T.TorusGeometry(0.24, 0.045, 6, 16).rotateX(Math.PI / 2);
      for (const [x, z, y] of [
        [LD.x1 - 0.55, 34.6, LD.y],
        [-9.8, 25.2, F],
      ])
        for (let j = 0; j < 3; j++) k.a(cloth, coil, shade('#cdb98d', 0.1), x, y + 0.05 + j * 0.075, z, 1 - j * 0.06);
      bench(LD.x1 - 0.5, 33, 1.6, LD.y, 1);
    },

    // ---- doors that swing, and block the way while shut
    makeDoors(wood, shiny, bar) {
      const { T, kit, ball } = LIFE.k,
        Y = this.Y;
      for (const d of this.doors) {
        const { h, along, w } = d,
          fix = along ? w.z0 : w.x0,
          n = d.two ? 2 : 1,
          lw = (h.w - 0.08) / n,
          colour = d.two ? C.teal : w.out ? '#8a5a34' : '#a87a4c';
        d.leaves = [];
        for (let j = 0; j < n; j++) {
          const o = new T.Group(),
            k = kit(o),
            s = j ? -1 : 1, // which way the leaf reaches from its hinge
            u = h.c - s * (h.w / 2 - 0.04) * 1,
            hh = h.hi - 0.04;
          k.b(wood, colour, (s * lw) / 2, 0.02, 0, lw - 0.015, hh, 0.05);
          for (const [y, t] of [
            [0.14, 0.78],
            [1.06, 0.86],
          ])
            for (const e of [-1, 1]) {
              k.b(wood, d.two ? '#4fa39c' : '#c79a62', (s * lw) / 2, y, e * 0.028, lw - 0.2, t, 0.012);
              k.a(wood, LIFE.k.box, C.gold, (s * lw) / 2, y + t / 2, e * 0.036, 0.15, 0.15, 0.01, 0, 0, Math.PI / 4);
            }
          for (const e of [-1, 1]) k.a(shiny, ball, C.brass, s * (lw - 0.09), 1.02, e * 0.07, 0.035);
          // a flap for the cats in the two doors that lead outside
          if (w.out && !j)
            for (const e of [-1, 1]) {
              k.b(wood, '#e9dcc0', lw / 2, 0.05, e * 0.036, 0.3, 0.33, 0.016);
              k.b(wood, '#6d5a47', lw / 2, 0.07, e * 0.044, 0.23, 0.27, 0.012);
            }
          k.end();
          o.traverse((m) => {
            if (m.isMesh) m.castShadow = false;
          });
          const g = new T.Group();
          if (along) g.position.set(u, Y, fix);
          else {
            g.position.set(fix, Y, u);
            g.rotation.y = -Math.PI / 2;
          }
          g.add(o);
          d.leaves.push([o, s]);
          this.g.add(g);
          this.moving.push(g);
        }
        const p = this.at(along ? h.c : fix, along ? fix : h.c);
        d.x = p[0];
        d.z = p[1];
        LIFE.interact.thing({
          x: p[0],
          y: Y,
          z: p[1],
          r: 1.9,
          label: () => {
            const q = Math.hypot(LIFE.player.x - d.x, LIFE.player.z - d.z);
            if (!d.want) return `Open the ${d.name}`;
            return q > 0.75 ? `Close the ${d.name}` : null; // not while standing in the doorway
          },
          use: () => this.swing(d),
        });
      }
    },
    swing(d) {
      d.want = d.want ? 0 : 1;
      // away from the player
      if (d.want) {
        const [u, v] = this.local(LIFE.player.x, LIFE.player.z),
          fix = d.along ? d.w.z0 : d.w.x0;
        d.way = (d.along ? v : u) > fix ? 1 : -1;
        d.wall.off = 1;
      }
      LIFE.noise(0.14, d.want ? 420 : 260, 0.05);
    },
    tint: shade,
    movers() {
      return this.moving;
    },
    // under the main roof or the roof of the veranda?
    roofed(x, z) {
      if (LIFE.places.now) return true;
      const [u, v] = this.local(x, z);
      return u > -8.7 && u < 5.7 && v > 10.2 && v < 25.1;
    },

    tick(dt) {
      if (!this.g) return;
      const { night, POST, V } = LIFE.k,
        n = night(),
        dark = Math.max(n, LIFE.clock.grey * 0.3, 0.12), // a lamp shows a little by day as well
        off = LIFE.save.s.off;
      this.U.hK.value = dark * (POST ? 2.6 : 1.9);
      this.U.hD.value = (1 - n) * (0.42 - 0.14 * LIFE.clock.grey);
      Object.keys(ROOMS).forEach((r, i) => {
        const v = this.U.hL.value[i],
          on = LIFE.trade.dark || off[['veranda', 'landing', 'back'].includes(r) ? 'outside' : r] ? 0 : 1;
        v.w += (ROOMS[r].k * on - v.w) * Math.min(1, dt * 14);
        this.bulb[r].emissiveIntensity = (v.w / ROOMS[r].k) * Math.max(dark, 0.3) * 2.4 * (POST ? 0.58 : 1);
      });
      const p = LIFE.at || V,
        d = Math.hypot(p.x - SITE.x, p.z - SITE.z);
      this.inn.visible = d < 90;
      for (const e of this.doors) {
        if (e.open == e.want) continue;
        const v = e.open + Math.sign(e.want - e.open) * dt * 2.6;
        e.open = e.want ? Math.min(1, v) : Math.max(0, v);
        const k = e.open * e.open * (3 - 2 * e.open);
        for (const [o, s] of e.leaves) o.rotation.y = k * 1.72 * s * (e.along ? e.way || 1 : -(e.way || 1));
        if (!e.open) {
          e.wall.off = 0;
          LIFE.noise(0.09, 180, 0.09);
        }
      }
    },
    reset() {
      for (const d of this.doors) {
        d.want = d.open = 0;
        if (d.wall) d.wall.off = 0;
        for (const [o] of d.leaves || []) o.rotation.y = 0;
      }
    },
    // on the small map
    map(q) {
      const { M, OX, OY } = LIFE.k,
        p = this.at(0, 17.5);
      q.save();
      q.translate((p[0] / M + OX) / 3, (p[1] / M + OY) / 3);
      q.rotate(-this.a);
      q.fillStyle = '#f0e4c8';
      q.fillRect(-11 / M / 3, -9.5 / M / 3, 22 / M / 3, 19 / M / 3);
      q.fillRect(-3 / M / 3, 9 / M / 3, 6 / M / 3, 9 / M / 3);
      q.fillStyle = '#ffc72e';
      q.fillRect(-8 / M / 3, -6.5 / M / 3, 13 / M / 3, 10 / M / 3);
      q.restore();
    },
    // a little house that always shows which way home is; and the boat, while the player is ashore
    pin(dot, q, G) {
      LIFE.route.draw(q, dot, G);
      const p = this.icon;
      dot(p[0], p[1], '#2f7f7a', 11);
      const [x, y] = G.edge;
      q.fillStyle = '#fff';
      q.beginPath();
      q.moveTo(x - 6.5, y);
      q.lineTo(x, y - 6);
      q.lineTo(x + 6.5, y);
      q.lineTo(x + 4.2, y);
      q.lineTo(x + 4.2, y + 5);
      q.lineTo(x - 4.2, y + 5);
      q.lineTo(x - 4.2, y);
      q.fill();
      if (LIFE.out) dot(G.x, G.z, '#d8412f', 7);
    },
    get icon() {
      const p = this.at(CX, LD.z1 - 1);
      return p;
    },
  });
}
