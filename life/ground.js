'use strict';
// What the player can stand on and what stops them: walkways, house platforms, jetties, stairs, walls and railings.
// Everything is a box lying flat, turned by an angle like the rest of the village: forward is (cos a, -sin a) in x and z.
{
  const CELL = 10,
    key = (i, j) => (i + 4096) * 8192 + j + 4096,
    STEP = 0.62, // highest step up without jumping: the same as down, so nobody gets stuck below
    DROP = 0.62; // deepest step down without jumping

  LIFE.add('ground', {
    STEP,
    DROP,
    decks: [],
    walls: [],
    cells: new Map(),
    n: 0,

    // ---- adding things
    put(kind, o) {
      o.c = Math.cos(o.a || 0);
      o.s = Math.sin(o.a || 0);
      o.id = this.n++;
      this[kind].push(o);
      const ex = Math.abs(o.c) * o.hx + Math.abs(o.s) * o.hz + 0.4,
        ez = Math.abs(o.s) * o.hx + Math.abs(o.c) * o.hz + 0.4;
      for (let i = Math.floor((o.x - ex) / CELL); i <= Math.floor((o.x + ex) / CELL); i++)
        for (let j = Math.floor((o.z - ez) / CELL); j <= Math.floor((o.z + ez) / CELL); j++) {
          const q = key(i, j);
          let c = this.cells.get(q);
          if (!c) this.cells.set(q, (c = { decks: [], walls: [] }));
          c[kind].push(o);
        }
      return o;
    },
    // a floor: hx, hz half sizes; y0 to y1 is its height from the back end to the front end, so a ramp or stairs when they differ
    deck(o) {
      o.y1 ??= o.y0;
      return this.put('decks', o);
    },
    // a wall from y0 up to y1. off: open for now (a door). lid: only the camera minds it (roofs and ceilings)
    wall(o) {
      return this.put('walls', o);
    },
    // the same, but placed in the space of something else: at u, v from x, z turned by a
    from(x, z, a) {
      const c = Math.cos(a),
        s = Math.sin(a),
        w = (u, v) => [x + u * c + v * s, z - u * s + v * c],
        add = (kind, u, v, hx, hz, o) => {
          const p = w(u, v);
          return this[kind]({ x: p[0], z: p[1], hx, hz, ...o, a: a + (o.a || 0) });
        };
      return {
        at: w,
        a,
        deck: (u, v, hx, hz, y0, o = {}) => add('deck', u, v, hx, hz, { y0, ...o }),
        wall: (u, v, hx, hz, y0, y1, o = {}) => add('wall', u, v, hx, hz, { y0, y1, ...o }),
        // stairs from (u0, height y0) to (u1, height y1) along v; or along u with side: 1
        stairs(p0, p1, y0, y1, mid, half, side) {
          const h = Math.abs(p1 - p0) / 2,
            m = (p0 + p1) / 2,
            q = side ? (p1 > p0 ? 0 : Math.PI) : p1 > p0 ? -Math.PI / 2 : Math.PI / 2;
          return side ? add('deck', m, mid, h, half, { y0, y1, a: q }) : add('deck', mid, m, h, half, { y0, y1, a: q });
        },
      };
    },
    near(x, z) {
      return this.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    },

    // ---- questions
    // height of a deck under a point, or null when the point is beside it
    on(d, x, z, m = 0.12) {
      const dx = x - d.x,
        dz = z - d.z,
        u = dx * d.c - dz * d.s,
        v = dx * d.s + dz * d.c;
      if (u > d.hx + m || u < -d.hx - m || v > d.hz + m || v < -d.hz - m) return null;
      return d.y0 + (d.y1 - d.y0) * Math.max(0, Math.min(1, (u / d.hx + 1) / 2));
    },
    // the highest floor at a point that is not above y + up
    floor(x, z, y, up = STEP, skip) {
      const c = this.near(x, z);
      let b = null,
        h = -1e9;
      if (c)
        for (const d of c.decks) {
          if (skip && skip(d)) continue;
          const q = this.on(d, x, z);
          if (q != null && q <= y + up && q > h) {
            h = q;
            b = d;
          }
        }
      return b ? { y: h, d: b } : null;
    },
    // dry or shallow land; the riverbed further out is too deep to stand on
    land(x, z) {
      const t = LIFE.town.land(x, z); // in town, measured from the pavement up
      if (t !== undefined) return t;
      const { hAt, M, OX, OY } = LIFE.k,
        y = hAt(x / M + OX, z / M + OY);
      return y > -0.75 ? y : null;
    },
    // between two decks that almost touch, people step across without thinking: where both, made a little wider, meet
    gap(x, z, y, up = STEP) {
      const c = this.near(x, z);
      let n = 0,
        h = 0,
        b = null;
      if (c)
        for (const d of c.decks) {
          const q = this.on(d, x, z, 0.4);
          if (q == null || q > y + up || q < y - DROP) continue;
          n++;
          h += q;
          b = d;
        }
      return n > 1 ? { y: h / n, d: b } : null;
    },
    // where the feet can go: a deck or land
    foot(x, z, y, up) {
      let f = this.floor(x, z, y, up);
      if (!f || f.y < y - DROP) f = this.gap(x, z, y, up) || f;
      const l = this.land(x, z);
      return f && (l == null || l > y + (up ?? STEP) || f.y >= l) ? f : l != null && l <= y + (up ?? STEP) + 0.5 ? { y: l, d: null } : f;
    },
    // push a round body of radius r out of every wall it touches. y: feet, h: body height
    clear(p, r, y, h = 1.6) {
      let hit = LIFE.places.now ? 0 : LIFE.town.clear(p, r, y);
      for (let n = 0; n < 4; n++) {
        const c = this.near(p.x, p.z);
        let any = 0;
        if (c)
          for (const w of c.walls) {
            if (w.off || w.lid || w.y1 < y + 0.3 || w.y0 > y + h) continue;
            const dx = p.x - w.x,
              dz = p.z - w.z,
              u = dx * w.c - dz * w.s,
              v = dx * w.s + dz * w.c,
              cu = Math.max(-w.hx, Math.min(w.hx, u)),
              cv = Math.max(-w.hz, Math.min(w.hz, v));
            let eu = u - cu,
              ev = v - cv,
              d = Math.hypot(eu, ev);
            if (d >= r) continue;
            let k;
            if (d > 1e-4) {
              k = (r - d) / d;
              eu *= k;
              ev *= k;
            } else {
              // the middle is inside: out through the closest side
              const a = w.hx - Math.abs(u),
                b = w.hz - Math.abs(v);
              eu = a < b ? (u < 0 ? -1 : 1) * (a + r) : 0;
              ev = a < b ? 0 : (v < 0 ? -1 : 1) * (b + r);
            }
            p.x += eu * w.c + ev * w.s;
            p.z += -eu * w.s + ev * w.c;
            any = hit = 1;
          }
        if (!any) break;
      }
      return hit;
    },
    // does a short step from a to b go through a wall?
    crossed(ax, az, bx, bz, y, h = 1.6) {
      if (!LIFE.places.now && LIFE.town.crossed(ax, az, bx, bz)) return true;
      const c = this.near((ax + bx) / 2, (az + bz) / 2);
      if (!c) return false;
      for (const w of c.walls) {
        if (w.off || w.lid || w.y1 < y + 0.3 || w.y0 > y + h) continue;
        const px = ax - w.x,
          pz = az - w.z,
          dx = bx - ax,
          dz = bz - az;
        let t0 = 0,
          t1 = 1;
        for (const [p, d, r] of [
          [px * w.c - pz * w.s, dx * w.c - dz * w.s, w.hx],
          [px * w.s + pz * w.c, dx * w.s + dz * w.c, w.hz],
        ]) {
          if (Math.abs(d) < 1e-9) {
            if (Math.abs(p) > r) t1 = -1;
            continue;
          }
          const a = (-r - p) / d,
            b = (r - p) / d;
          t0 = Math.max(t0, Math.min(a, b));
          t1 = Math.min(t1, Math.max(a, b));
        }
        if (t0 <= t1) return true;
      }
      return false;
    },
    // is this point inside something solid, with a little room around it? For the camera
    solid(x, y, z, m = 0.16) {
      const c = this.near(x, z);
      if (!c) return false;
      for (const w of c.walls) {
        if (w.off || w.thin || y < w.y0 - m || y > w.y1 + m) continue;
        const dx = x - w.x,
          dz = z - w.z;
        if (Math.abs(dx * w.c - dz * w.s) < w.hx + m && Math.abs(dx * w.s + dz * w.c) < w.hz + m) return true;
      }
      // floors, seen from either side
      for (const d of c.decks) {
        const q = d.prop ? null : this.on(d, x, z, 0);
        if (q != null && y < q + 0.12 && y > q - 0.34 - Math.abs(d.y1 - d.y0) * 0.1) return true;
      }
      return false;
    },

    // ---- the village as app.js drew it
    plan() {
      const { MAP, X, Z, M, DECK, houses, jetties } = LIFE.k;
      for (const h of houses) this.house(X(h[0]), Z(h[1]), h, DECK);
      for (const e of jetties) this.jetty(e, DECK);
      this.gallery(this.from(X(1381), Z(1082), 0.18), DECK);
      for (const h of MAP.city)
        if (h[2] > 4 && h[3] > 4)
          this.wall({ x: X(h[0]), z: Z(h[1]), a: (-h[4] * Math.PI) / 180, hx: h[2] * M * 0.47, hz: h[3] * M * 0.47, y0: 0, y1: 40, house: 1 });
    },
    // the Cultural and Tourism Gallery: its deck, the halls, and the tower on four legs
    gallery(f, D) {
      f.deck(0, 0, 23, 22, D);
      f.wall(-5, 3, 15, 10, D, D + 8);
      for (const x of [-15, 4]) f.wall(x, -11, 4, 4.5, D, D + 7);
      f.wall(17, -11, 2.5, 2.5, D, D + 8);
      for (const x of [14, 20]) for (const z of [-14, -8]) f.wall(x, z, 0.85, 0.85, D, D + 15);
      f.wall(0, -21.6, 22.5, 0.08, D, D + 1.06, { thin: 1 });
    },
    // a neighbour's house: closed walls, a platform to walk on, a veranda with a railing and steps down to the river
    house(x, z, h, D) {
      const f = this.from(x, z, h.a),
        dp = 3.2;
      f.deck(0, 0, (h.L + 1.4) / 2, (h.B + 1.8) / 2, D);
      f.wall(0, 0, h.L * 0.45, h.B * 0.42, D - 0.4, D + h.lv, { house: 1 });
      f.wall(0, 0, h.L * 0.51, h.B * 0.53, D + h.lv - 0.1, D + h.lv + h.rf * 0.45, { lid: 1 });
      f.wall(0, 0, h.L * 0.5, h.B * 0.27, D + h.lv, D + h.lv + h.rf * 0.9, { lid: 1 });
      if (!h.v) return;
      const v = h.B / 2 + dp;
      f.deck(0, h.s * (h.B / 2 + dp / 2 + 0.3), h.L * 0.475, (dp + 1) / 2, D);
      f.wall(0, h.s * (h.B / 2 + dp / 2), h.L * 0.485, (dp + 1) / 2, D + 2.55, D + 2.95, { lid: 1 });
      // the railing leaves a gap at the steps
      const g0 = h.L * 0.3 - 0.75,
        g1 = h.L * 0.3 + 0.75,
        e = h.L * 0.46;
      f.wall((g0 - e) / 2, h.s * (v + 0.1), (g0 + e) / 2, 0.06, D, D + 1, { thin: 1, rail: 1 });
      if (e > g1) f.wall((g1 + e) / 2, h.s * (v + 0.1), (e - g1) / 2, 0.06, D, D + 1, { thin: 1, rail: 1 });
      f.stairs(h.s * (v + 0.3), h.s * (v + 3.75), D - 0.02, -0.1, h.L * 0.3, 0.62);
    },
    // the public jetties: pavilions, plain landings and floating quays
    jetty(e, D) {
      if (!(e.k >= 0)) return;
      const f = this.from(e.p[0], e.p[1], e.b),
        F = D + 0.17;
      if (e.k == 1) {
        f.deck(-0.02, 0, 2.98, 3.6, F);
        const come = ((Math.round((e.a + Math.PI - e.b) / (Math.PI / 2)) % 4) + 4) % 4;
        // railings with benches, where no walkway comes in
        if (come != 1) f.wall(0, -3.25, 2.8, 0.3, F, F + 1.05, { thin: 1, rail: 1 });
        if (come != 3) f.wall(0, 3.25, 2.8, 0.3, F, F + 1.05, { thin: 1, rail: 1 });
        if (come != 2) f.wall(-2.65, 0, 0.3, 3.3, F, F + 1.05, { thin: 1, rail: 1 });
        for (const s of [1, -1]) {
          f.wall(2.85, s * 2.62, 0.04, 0.9, F, F + 0.98, { thin: 1 });
          for (const x of [-1.95, 1.95]) f.wall(x, s * 1.5, 0.13, 0.13, F, F + 3, { thin: 1 });
        }
        f.wall(0.1, 0, 2.95, 4.2, F + 2.75, F + 3.7, { lid: 1 });
        f.wall(0.1, 0, 2.95, 2, F + 3.7, F + 6, { lid: 1 });
        if (e.s.w) f.stairs(2.9, 7.2, F, F - 3.5, 0, 1.45, 1);
        else {
          f.stairs(2.9, 3.7, F, F - 0.66, 0, 1.5, 1);
          f.deck(4.75, 0, 1.25, 2.05, F - 0.7);
          f.stairs(5.95, 9.1, F - 0.75, F - 3.55, 0, 1.9, 1);
        }
      } else if (e.k == 2) {
        const Y = (e.y0 ?? D) - 0.05,
          far = 4.9 + 4.35 * Math.cos(Math.atan2((e.y0 ?? D) - 0.75, 8.2));
        f.deck(0.4, 0, 1.3, 1.5, Y);
        if (e.pier) f.stairs(-0.8, -0.9 - e.pier, Y - 0.05, Y - 0.27, 0, 1.2, 1);
        f.stairs(0.7, far, Y + 0.02, 0.72, 0, 0.85, 1);
        for (const s of [1, -1]) {
          f.wall(3, s * 0.88, 2.2, 0.05, 1.6, Y + 1, { thin: 1 });
          f.wall(7, s * 0.88, 2, 0.05, 0.6, Y - 0.2, { thin: 1 });
        }
        f.deck(11.4, 0, 3.2, 2.2, 0.62);
        f.wall(11.4, 0, 2.9, 1.9, -1.4, 0.4, { thin: 1 }); // the floats: nobody swims through them
      } else {
        f.deck(0.05, 0, 1.65, 1.6, F);
        for (const s of [1, -1]) f.wall(0.05, s * 1.5, 1.6, 0.06, F, F + 1, { thin: 1, rail: 1 });
        f.stairs(1.68, 4.8, F - 0.1, F - 3.45, 0, 0.75, 1);
      }
    },
    // the walkways, once app.js has cut them into straight pieces: [start, end, length, height, height at the end, direction x, z]
    walkways(seg) {
      for (const q of seg) {
        const [a, b, l, y0, y1, ux, uz] = q,
          e = q.rail ? 0.12 : 0.6; // the drawn planks reach a little past each end
        this.deck({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, a: Math.atan2(-uz, ux), hx: l / 2 + e, hz: 1.25, y0: y0 + 0.15, y1: y1 + 0.15, seg: q });
      }
      for (const d of this.decks) if (d.seg) this.open(d);
    },
    // on the real map a few houses and their verandas stand across a walkway. Leave the way open:
    // the wall gives up its smaller side, and a railing across the way does not count
    open(d) {
      const hit = new Set();
      for (let s = -d.hx; s <= d.hx; s += 0.4)
        for (const w of this.near(d.x + d.c * s, d.z - d.s * s)?.walls ?? []) if (w.house || w.rail) hit.add(w);
      for (const w of hit) {
        const at = (s) => {
            const dx = d.x + d.c * s - w.x,
              dz = d.z - d.s * s - w.z;
            return [dx * w.c - dz * w.s, dx * w.s + dz * w.c];
          },
          inside = (q, m) => Math.abs(q[0]) < w.hx + m && Math.abs(q[1]) < w.hz + m;
        // a walkway that ends at the house is its front path, and stays as it is
        if (inside(at(-d.hx), 0.5) || inside(at(d.hx), 0.5)) continue;
        const l = [];
        for (let s = -d.hx; s <= d.hx; s += 0.1) if (inside(at(s), 0.3)) l.push(at(s));
        if (!l.length) continue;
        if (w.rail) {
          w.off = 1;
          continue;
        }
        const a = at(-d.hx),
          b = at(d.hx),
          k = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 1 : 0, // the side to cut from: across the walkway
          h = k ? 'hz' : 'hx',
          v = l.map((q) => q[k]),
          lo = Math.min(...v) - 0.7,
          hi = Math.max(...v) + 0.7,
          below = lo + w[h],
          above = w[h] - hi,
          [e0, e1] = below > above ? [-w[h], Math.max(-w[h] + 0.2, lo)] : [Math.min(w[h] - 0.2, hi), w[h]],
          m = (e0 + e1) / 2;
        w[h] = (e1 - e0) / 2;
        if (k) {
          w.x += m * w.s;
          w.z += m * w.c;
        } else {
          w.x += m * w.c;
          w.z -= m * w.s;
        }
      }
    },
    // railings along some of the walkways, with gaps where another deck joins. Returns [piece, side] pairs for app.js to draw
    rails(list) {
      const out = [];
      for (const q of list) {
        const [a, , l, y0, y1, ux, uz] = q,
          n = Math.max(1, Math.round(l / 0.4)),
          own = (d) => d.seg === q;
        for (const s of [-1, 1]) {
          let from = -1;
          const flush = (k) => {
            if (from >= 0 && ((k - from) / n) * l > 0.7) {
              const p = (i) => [a[0] + (ux * l * i) / n, a[1] + (uz * l * i) / n],
                h = (i) => y0 + ((y1 - y0) * i) / n,
                r = [p(from), p(k), ((k - from) / n) * l, h(from), h(k), ux, uz];
              out.push([r, s]);
              const m = [(r[0][0] + r[1][0]) / 2 - uz * 1.2 * s, (r[0][1] + r[1][1]) / 2 + ux * 1.2 * s];
              this.wall({ x: m[0], z: m[1], a: Math.atan2(-uz, ux), hx: r[2] / 2, hz: 0.05, y0: Math.min(r[3], r[4]) + 0.15, y1: Math.max(r[3], r[4]) + 1.1, thin: 1 });
            }
            from = -1;
          };
          const free = [];
          for (let i = 0; i <= n; i++) {
            const y = y0 + ((y1 - y0) * i) / n + 0.15;
            free[i] = [1.2, 1.5].some((m) => {
              const f = this.floor(a[0] + (ux * l * i) / n - uz * m * s, a[1] + (uz * l * i) / n + ux * m * s, y, 0.45, own);
              return f && f.y > y - 0.45;
            });
          }
          for (let i = 0; i <= n; i++) {
            // an opening is at least as wide as a person: 40 cm would look open, but nobody fits through
            const tiny = free[i - 1] && !free[i - 2] && !free[i],
              soon = free[i + 1] && !free[i] && !free[i + 2];
            if (free[i] || tiny || soon) flush(i);
            else if (from < 0) from = i;
          }
          flush(n);
        }
      }
      return out;
    },
  });
}
