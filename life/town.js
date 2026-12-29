'use strict';
// The city side on foot: the waterfront, the streets round the Yayasan complex, and its colonnades.
// life/town-data.js says for every half metre how high the ground is and whether something stands there.
{
  const D = LIFE.TOWN,
    N = D.w * D.h,
    top = new Float32Array(N), // height of the ground, or -9 where there is none
    wall = new Uint8Array(N);
  {
    let k = 0;
    for (const m of D.d.matchAll(/(\D)(\d*)/g)) {
      const v = m[1] == '~' ? -9 : m[1] == '!' ? 0 : 0.5 + D.c.indexOf(m[1]) * 0.04,
        n = +m[2] || 1;
      top.fill(v, k, k + n);
      if (m[1] == '!') wall.fill(1, k, k + n);
      k += n;
    }
    // walls have the height of the ground beside them
    for (let pass = 0; pass < 3; pass++)
      for (let i = 1; i < N - 1; i++)
        if (!top[i]) {
          const q = Math.max(top[i - 1], top[i + 1], top[i - D.w] ?? -9, top[i + D.w] ?? -9);
          if (q > 0) top[i] = q;
        }
  }
  // openings that people use although a rail is drawn across: [x, z, radius]
  const GAPS = [];

  LIFE.add('town', {
    top,
    wall,
    GAPS,
    // two floating jetties: where the bow touches, which way the river is, and where people stand
    BERTHS: [
      { n: 'Royal Wharf jetty', px: [1165, 865.5], a: 0, u: 4, v: 12.6 },
      { n: 'Yayasan landing', px: [1084, 884.5], a: 0.588, u: 1.5, v: 7 },
    ],
    cell(x, z) {
      const i = Math.floor((x - D.x0) / D.s),
        j = Math.floor((z - D.z0) / D.s);
      return i < 0 || j < 0 || i >= D.w || j >= D.h ? -1 : j * D.w + i;
    },
    // the ground at a point, undefined outside this part of town
    land(x, z) {
      const k = this.cell(x, z);
      return k < 0 || top[k] < 0.4 ? undefined : top[k];
    },
    // push a round body out of everything that stands here. The same rules as ground.clear
    clear(p, r, y) {
      let hit = 0;
      const R = r + 0.02,
        n = Math.ceil(R / D.s);
      const k = this.cell(p.x, p.z);
      if (k < 0 || Math.abs((top[k] || y) - y) > 1.4) return 0;
      for (let pass = 0; pass < 3; pass++) {
        const ci = Math.floor((p.x - D.x0) / D.s),
          cj = Math.floor((p.z - D.z0) / D.s);
        let any = 0;
        for (let j = Math.max(0, cj - n); j <= Math.min(D.h - 1, cj + n); j++)
          for (let i = Math.max(0, ci - n); i <= Math.min(D.w - 1, ci + n); i++) {
            if (!wall[j * D.w + i]) continue;
            const x0 = D.x0 + i * D.s,
              z0 = D.z0 + j * D.s,
              dx = p.x - Math.max(x0, Math.min(x0 + D.s, p.x)),
              dz = p.z - Math.max(z0, Math.min(z0 + D.s, p.z)),
              d = Math.hypot(dx, dz);
            if (d >= R) continue;
            if (d > 1e-4) {
              p.x += (dx / d) * (R - d);
              p.z += (dz / d) * (R - d);
            } else {
              // inside a wall: back towards the closest side
              const e = [p.x - x0, x0 + D.s - p.x, p.z - z0, z0 + D.s - p.z],
                m = Math.min(...e);
              if (m == e[0]) p.x = x0 - R;
              else if (m == e[1]) p.x = x0 + D.s + R;
              else if (m == e[2]) p.z = z0 - R;
              else p.z = z0 + D.s + R;
            }
            any = hit = 1;
          }
        if (!any) break;
      }
      return hit;
    },
    crossed(ax, az, bx, bz) {
      const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (D.s * 0.4)) || 1;
      for (let i = 0; i <= n; i++) {
        const k = this.cell(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n);
        if (k >= 0 && wall[k]) return true;
      }
      return false;
    },

    // something new that stands here: a turned box
    block(x, z, hx, hz, a) {
      const c = Math.cos(a),
        s = Math.sin(a);
      for (let v = -hz; v <= hz + 0.01; v += D.s / 2)
        for (let u = -hx; u <= hx + 0.01; u += D.s / 2) {
          const k = this.cell(x + u * c + v * s, z - u * s + v * c);
          if (k >= 0) wall[k] = 1;
        }
    },
    plan() {
      const { X, Z } = LIFE.k,
        g = LIFE.ground;
      for (const [x, z, r] of GAPS)
        for (let j = -r; j <= r; j += D.s / 2)
          for (let i = -r; i <= r; i += D.s / 2) {
            const k = this.cell(x + i, z + j);
            if (k >= 0) wall[k] = 0;
          }
      // the rough boxes of the houses here are only for the camera now. Yayasan's upper floors stand out over its colonnades
      for (const w of g.walls) if (w.house && w.y1 == 40 && this.cell(w.x, w.z) >= 0) w.lid = 1;
      for (const [px, py, w, d, deg] of [
        [967, 769, 57, 48, 65],
        [1008, 831, 53, 52, 56],
        [1025.3, 742.8, 64, 51, 53],
        [1058.7, 787.2, 64, 51, 53],
      ]) {
        const x = X(px),
          z = Z(py),
          a = (-deg * Math.PI) / 180;
        for (const q of g.walls) if (q.house && q.y1 == 40 && Math.hypot(q.x - x, q.z - z) < 40) q.off = 1;
        g.wall({ x, z, a, hx: w / 2 - 3.5, hz: d / 2 - 3.5, y0: 1, y1: 7.2, lid: 1 });
        g.wall({ x, z, a, hx: w / 2, hz: d / 2, y0: 7, y1: 17, lid: 1 });
      }
    },
    // places to tie up, in the same shape as the game's own stops
    ready() {
      const { X, Z, G } = LIFE.k;
      LIFE.docking.more = this.BERTHS.map((b) => {
        const c = Math.cos(b.a),
          s = Math.sin(b.a),
          at = (u, v) => [X(b.px[0]) + u * c + v * s, Z(b.px[1]) - u * s + v * c],
          e = at(b.u, b.v),
          f = at(b.u, b.v - 1.1),
          y = this.land(...f) ?? 0.65,
          o = { life: 1, n: b.n, x: e[0] + s * 4, z: e[1] + c * 4, qp: { pts: [[e[0], y, e[1]]], u: [s, c] }, foot: [f[0], y, f[1]] };
        o.bt = G.berth(o);
        o.x = o.bt.x;
        o.z = o.bt.z;
        return o;
      });
    },
  });
}
