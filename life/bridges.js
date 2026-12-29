'use strict';
// Footbridges between walkways that almost met. On the real map some neighbourhoods are cut off by a few metres;
// with these four one can walk on. Boats pass underneath, as under every other walkway.
{
  // from, to: a point on the last planks of each side, x and z, and how high they are there
  const LIST = [
    [437.4, -340.8, 438.8, -345.6, 3.8, 3.4], // Saba Tengah
    [-301.2, -252.8, -298.2, -257.8, 3.9, 3.8], // Burong Pingai north
    [-1124.4, 29.4, -1118.9, 25.2, 3.4, 3.2], // Tamoi and the primary school
    [58.9, -107.2, 51.2, -103.4, 3.2, 3.4], // Fire station
  ];
  LIFE.add('bridges', {
    LIST,
    plan() {
      const g = LIFE.ground;
      this.all = LIST.map(([x0, z0, x1, z1, y0, y1]) => {
        const l = Math.hypot(x1 - x0, z1 - z0),
          a = Math.atan2(-(z1 - z0), x1 - x0),
          x = (x0 + x1) / 2,
          z = (z0 + z1) / 2;
        g.deck({ x, z, a, hx: l / 2, hz: 0.85, y0, y1 });
        // rails, but not where people step on and off
        const r = l / 2 - 1.4;
        if (r > 0.4) for (const s of [-1, 1]) g.wall({ x: x + Math.sin(a) * s * 0.86, z: z + Math.cos(a) * s * 0.86, a, hx: r, hz: 0.05, y0: Math.min(y0, y1), y1: Math.max(y0, y1) + 1, thin: 1 });
        return { x, z, a, l, y0, y1, r };
      });
    },
    build() {
      const { T, kit, cyl, sc } = LIFE.k,
        H = LIFE.house,
        bar = cyl(0.5, 0.5, 1, 8);
      for (const b of this.all) {
        const g = new T.Group(),
          k = kit(g),
          n = Math.round(b.l / 0.27),
          y = (u) => b.y0 + (b.y1 - b.y0) * (u / b.l + 0.5),
          tilt = Math.atan2(b.y1 - b.y0, b.l);
        g.position.set(b.x, 0, b.z);
        g.rotation.y = b.a;
        for (let i = 0; i < n; i++) {
          const u = -b.l / 2 + ((i + 0.5) * b.l) / n;
          k.a(H.wood, LIFE.k.box, H.tint('#a98a66', 0.24), u, y(u) - 0.035, 0, b.l / n - 0.02, 0.07, 1.7);
        }
        for (const s of [-1, 1]) {
          k.a(H.wood, LIFE.k.box, '#5b3d27', 0, (b.y0 + b.y1) / 2 - 0.18, s * 0.7, b.l, 0.2, 0.1, 0, 0, tilt);
          if (b.r <= 0.4) continue;
          for (const h of [0.5, 0.95]) k.a(H.wood, LIFE.k.box, '#8a7355', 0, (b.y0 + b.y1) / 2 + h, s * 0.82, b.r * 2, 0.07, 0.06, 0, 0, tilt);
          const m = Math.max(1, Math.round((b.r * 2) / 1.8));
          for (let i = 0; i <= m; i++) {
            const u = -b.r + (i * b.r * 2) / m;
            k.b(H.wood, '#6d5a47', u, y(u) - 0.2, s * 0.82, 0.08, 1.2, 0.08);
          }
        }
        for (let u = -b.l / 2 + 2.4; u < b.l / 2 - 1.8; u += 4.4) for (const s of [-1, 1]) k.a(H.wood, bar, '#6d5a47', u, (y(u) - 3.6) / 2, s * 0.62, 0.22, y(u) + 3.4, 0.22);
        k.end();
        sc.add(g);
      }
    },
  });
}
