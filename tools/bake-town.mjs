// Works out where one can walk on the city side, from the shapes the game itself draws, and writes life/town-data.js.
// Only needed again when buildings, paving or trees on that shore change. Needs Playwright: node tools/bake-town.mjs [url] [picture.png]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url = 'http://localhost:8080/', pic] = process.argv.slice(2),
  BOX = { x0: -345, z0: -885, x1: 78, z1: -625, s: 0.5 };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage();
await p.addInitScript(() => {
  window.HOLD = 1; // the clock stands still until it is stepped by hand
  localStorage.setItem('ka-q', '2');
});
await p.goto(url);
await p.waitForFunction(() => window.KA, null, { timeout: 90000, polling: 200 });
const r = await p.evaluate(({ x0, z0, x1, z1, s }) => {
  const { T, sc } = LIFE.k,
    g = LIFE.ground,
    W = Math.round((x1 - x0) / s),
    H = Math.round((z1 - z0) / s),
    land = new Float32Array(W * H),
    top = new Float32Array(W * H),
    hit = new Uint8Array(W * H),
    X = (i) => x0 + (i + 0.5) * s,
    Z = (j) => z0 + (j + 0.5) * s;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) top[j * W + i] = land[j * W + i] = g.land(X(i), Z(j)) ?? -9;
  // what moves is no wall: compare where everything is now with a little later
  let now = 1000;
  const step = (n) => {
    for (let i = 0; i < n; i++) KA.step(1 / 30, (now += 33));
  };
  KA.gl.render = () => {};
  KA.TT.play(1);
  step(20);
  const all = [],
    m4 = new T.Matrix4(),
    snap = () => {
      sc.updateMatrixWorld(true);
      sc.traverse((m) => {
        if (!m.isMesh || !m.geometry.attributes.position) return;
        const e = (m.userData.bake ??= []);
        e.push(m.isInstancedMesh ? m.instanceMatrix.array.slice() : m.matrixWorld.elements.slice());
      });
    };
  snap();
  step(90);
  snap();
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    tri = []; // [ax, ay, az, bx, ..., cz]
  const put = (geo, M) => {
    const P = geo.attributes.position,
      I = geo.index,
      n = I ? I.count : P.count;
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M);
      b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(M);
      c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(M);
      if (Math.max(a.x, b.x, c.x) < x0 || Math.min(a.x, b.x, c.x) > x1 || Math.max(a.z, b.z, c.z) < z0 || Math.min(a.z, b.z, c.z) > z1 || Math.min(a.y, b.y, c.y) > 6 || Math.max(a.y, b.y, c.y) < 0.4) continue;
      tri.push([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z]);
    }
  };
  const skip = new Set();
  for (const q of [KA.G.set, LIFE.group]) q.traverse((o) => skip.add(o));
  const box = new T.Box3(),
    area = new T.Box3(new T.Vector3(x0, 0.4, z0), new T.Vector3(x1, 6, z1));
  sc.traverse((m) => {
    const e = m.userData?.bake;
    if (!e || skip.has(m) || !m.visible || m.material?.depthWrite === false || (m.material?.transparent && m.material.opacity < 0.5)) return;
    const geo = m.geometry;
    if (geo.attributes.position.count > 200000 && !m.isInstancedMesh) return; // the river
    geo.boundingBox ?? geo.computeBoundingBox();
    if (m.isInstancedMesh) {
      for (let i = 0; i < m.count; i++) {
        let still = true;
        for (let k = 0; k < 16 && still; k++) still = Math.abs(e[0][i * 16 + k] - e[1][i * 16 + k]) < 1e-3;
        if (!still) continue;
        m4.fromArray(e[1], i * 16).premultiply(m.matrixWorld);
        if (box.copy(geo.boundingBox).applyMatrix4(m4).intersectsBox(area)) put(geo, m4);
      }
      return;
    }
    if (e[0].some((v, k) => Math.abs(v - e[1][k]) > 1e-3)) return;
    if (box.copy(geo.boundingBox).applyMatrix4(m.matrixWorld).intersectsBox(area)) put(geo, m.matrixWorld);
  });
  // floors: flat pieces a person can stand on, not benches and flower boxes
  for (const t of tri) {
    const ux = t[3] - t[0], uy = t[4] - t[1], uz = t[5] - t[2],
      vx = t[6] - t[0], vy = t[7] - t[1], vz = t[8] - t[2],
      ny = uz * vx - ux * vz,
      l = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx) || 1;
    if (Math.abs(ny) / l < 0.8) continue;
    const xa = Math.min(t[0], t[3], t[6]), xb = Math.max(t[0], t[3], t[6]),
      za = Math.min(t[2], t[5], t[8]), zb = Math.max(t[2], t[5], t[8]),
      wide = Math.hypot(xb - xa, zb - za) > 2.6 && Math.min(xb - xa, zb - za) > 0.5;
    for (let j = Math.max(0, Math.ceil((za - z0) / s - 0.5)); j <= Math.min(H - 1, Math.floor((zb - z0) / s - 0.5)); j++)
      for (let i = Math.max(0, Math.ceil((xa - x0) / s - 0.5)); i <= Math.min(W - 1, Math.floor((xb - x0) / s - 0.5)); i++) {
        const px = X(i) - t[0], pz = Z(j) - t[2],
          d = ux * vz - vx * uz,
          p = (px * vz - vx * pz) / d,
          q = (ux * pz - px * uz) / d;
        if (p < -1e-6 || q < -1e-6 || p + q > 1 + 1e-6) continue;
        const y = t[1] + p * uy + q * vy,
          k = j * W + i,
          e = Math.max(land[k], 0.6);
        // higher than this above the earth it is a roof. Wharves and gangways stand over the water
        if (y > top[k] && y < Math.max(3.5, e + 1.2) && y > 0.5 && (wide || y < e + 0.3)) top[k] = y;
      }
  }
  // walls: cut everything at knee, hip and chest height, and mark where the cuts run
  const mark = (ax, az, bx, bz, y) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (s * 0.45)) || 1;
    for (let k = 0; k <= n; k++) {
      const i = Math.floor((ax + ((bx - ax) * k) / n - x0) / s),
        j = Math.floor((az + ((bz - az) * k) / n - z0) / s);
      if (i < 0 || j < 0 || i >= W || j >= H) continue;
      if (y > top[j * W + i] + 0.42 && y < top[j * W + i] + 1.75) hit[j * W + i] = 1;
    }
  };
  for (const t of tri)
    for (const y of [1.2, 1.6, 2.05, 2.5, 2.85, 3.2, 3.55, 3.9, 4.3]) {
      const q = [];
      for (const [i, j] of [[0, 3], [3, 6], [6, 0]]) {
        const h = (t[i + 1] - y) * (t[j + 1] - y);
        if (h >= 0) continue;
        const f = (y - t[i + 1]) / (t[j + 1] - t[i + 1]);
        q.push([t[i] + (t[j] - t[i]) * f, t[i + 2] + (t[j + 2] - t[i + 2]) * f]);
      }
      if (q.length == 2) mark(...q[0], ...q[1], y);
    }
  // one sign a cell: ~ nothing to stand on, ! a wall, else the height in steps of 4 cm above 0.5 m
  let o = '';
  const C = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz()*+,-./:;<=>?@[]^_`{|}',
    code = (k) => (hit[k] ? '!' : top[k] < 0.5 ? '~' : C[Math.min(C.length - 1, Math.round((top[k] - 0.5) / 0.04))]);
  for (let k = 0; k < W * H; ) {
    const c = code(k);
    let n = 1;
    while (k + n < W * H && code(k + n) == c) n++;
    o += c + (n > 1 ? n : '');
    k += n;
  }
  return { o, W, H, C, tris: tri.length };
}, BOX);
writeFileSync(
  new URL('../life/town-data.js', import.meta.url),
  `'use strict';\n// Where one can walk on the city side. Made by tools/bake-town.mjs from the shapes in the game, not written by hand\nLIFE.TOWN = { x0: ${BOX.x0}, z0: ${BOX.z0}, s: ${BOX.s}, w: ${r.W}, h: ${r.H}, c: ${JSON.stringify(r.C)}, d: ${JSON.stringify(r.o)} };\n`,
);
console.log(`${r.W} x ${r.H} cells from ${r.tris} triangles, ${Math.round(r.o.length / 1024)} KB`);
if (pic) {
  await p.setContent(`<canvas width=${r.W * 2} height=${r.H * 2}></canvas>`);
  await p.evaluate(({ o, W, C }) => {
    const g = document.querySelector('canvas').getContext('2d');
    let k = 0;
    for (const m of o.matchAll(/(\D)(\d*)/g))
      for (let n = +m[2] || 1; n > 0; n--, k++) {
        const v = C.indexOf(m[1]);
        g.fillStyle = m[1] == '!' ? '#b02020' : m[1] == '~' ? '#7fb0c8' : `hsl(${100 - v * 2} 45% ${25 + v * 0.9}%)`;
        g.fillRect((k % W) * 2, ((k / W) | 0) * 2, 2, 2);
      }
  }, r);
  await (await p.$('canvas')).screenshot({ path: pic });
}
await b.close();
