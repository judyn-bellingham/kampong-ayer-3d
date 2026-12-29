'use strict';
// Making the house your own: furniture that you carry in and put where you like, and paint for walls, doors and sofa.
{
  const h = (...a) => LIFE.ui.el(...a),
    N = LIFE.panel,
    MOST = 30,
    // r: half its size, for the feet; h: its height. wall: it hangs on a wall. use: the words for what it does
    F = {
      kerusi: { n: 'Armchair', m: 'Kerusi malas', c: 1800, r: 0.42, h: 0.8, s: 'A soft place to rest' },
      lampu: { n: 'Floor lamp', m: 'Lampu', c: 900, r: 0.2, h: 1.6, s: 'Warm light, and it can be switched off' },
      radio: { n: 'Radio', m: 'Radio', c: 1500, r: 0.28, h: 0.85, s: 'Rest is twice as good with music' },
      akuarium: { n: 'Aquarium', m: 'Akuarium', c: 4500, r: 0.45, h: 1.2, s: 'Every kind of fish you have caught swims in it' },
      rak: { n: 'Bookshelf', m: 'Rak buku', c: 2400, r: 0.45, h: 1.7, s: 'Read a chapter a day, and learn something' },
      pasu: { n: 'Palm in a pot', m: 'Pokok palma', c: 800, r: 0.24, h: 1.5, s: 'Green, and it needs no watering' },
      tikar: { n: 'Woven mat', m: 'Tikar', c: 1200, r: 0.7, h: 0, s: 'Bright colours for the floor' },
      menara: { n: 'Cat tree', m: 'Pokok kucing', c: 2800, r: 0.34, h: 1.5, s: 'Cats climb it, sleep on it, and are never bored' },
      bingkai: { n: 'Picture frame', m: 'Bingkai gambar', c: 600, r: 0.1, h: 0, wall: 1, s: 'For one of your own photos' },
    },
    // what can be painted: [name, the colour it was built with, choices]
    PAINT = {
      in: { n: 'Walls inside', was: '#efe4cc', c: ['#efe4cc', '#cfe3da', '#f3d3c0', '#cbdcf0', '#f6e3a4', '#dccbe6', '#f7f7f2', '#b9c9a8'], w: ['Cream', 'Mint', 'Peach', 'Sky blue', 'Butter yellow', 'Lilac', 'White', 'Leaf green'] },
      out: { n: 'Walls outside', was: '#b5834e', c: ['#b5834e', '#5f8f8a', '#c9a24a', '#a34a3a', '#6d86a8', '#e6dfcf', '#7a9a5c', '#4a5560'], w: ['Bare wood', 'Sea green', 'Mustard', 'Brick red', 'Dusty blue', 'Sand', 'Grass green', 'Slate'] },
      door: { n: 'Doors and shutters', was: '#2f7f7a', panel: '#4fa39c', c: ['#2f7f7a', '#a8382c', '#d98a1f', '#2a4d8c', '#6d3a7a', '#3f6b35', '#f0ece0', '#3a3436'], w: ['Teal', 'Red', 'Orange', 'Navy', 'Purple', 'Forest green', 'White', 'Black'] },
    };
  const { P, O, L } = LIFE.bag.draw,
    item = (id, i) => (LIFE.bag.ITEMS[id] = { id, n: F[id].n, m: F[id].m, k: 'furn', c: F[id].c, one: 1, i });
  item('kerusi', P('M9 14c0-5 3-8 11-8s11 3 11 8v8H9z', '#2f7f7a') + P('M5 18c4-2 6 1 6 5h18c0-4 2-7 6-5v13H5z', '#256660') + P('M11 23h18v5H11z', '#e0a92e') + P('M8 31h3v4H8zM29 31h3v4h-3z', '#6d4a2c'));
  item('lampu', P('M13 6h14l5 12H8z', '#ffd98a') + P('M19 18h2v14h-2z', '#6d4a2c') + P('M12 32h16v3H12z', '#6d4a2c'));
  item('radio', P('M5 14h30v19H5z', '#8d6540') + O(14, 24, 6.5, '#e9dcc0') + O(14, 24, 3, '#6d4a2c') + P('M23 18h9v5h-9z', '#ffd98a') + O(25, 28, 1.8, '#e0a92e') + O(30, 28, 1.8, '#e0a92e') + L('M28 14l5-9', '#8b8f90', 1.8));
  item('akuarium', P('M4 9h32v22H4z', '#5fb0c8') + P('M4 27c8-3 20 2 32-1v5H4z', '#d8c48c') + P('M4 6h32v4H4zM4 31h32v4H4z', '#3a3436') + P('M12 18c3-3 7-3 9 0-2 3-6 3-9 0zM12 18l-3-3v6z', '#e58a2b') + P('M28 22c-2-2-5-2-7 0 2 2 5 2 7 0zM28 22l2-2v4z', '#ffc72e'));
  item('rak', P('M6 4h28v33H6z', '#8d6540') + P('M9 7h22v8H9zM9 18h22v8H9zM9 29h22v6H9z', '#5b3d27') + P('M10 8h3v7h-3zM17 9h3v6h-3zM22 19h4v7h-4z', '#d2402a') + P('M13 7h3v8h-3zM12 19h3v7h-3zM25 30h3v5h-3z', '#ffc72e') + P('M22 8h4v7h-4zM17 18h3v8h-3zM12 30h5v5h-5z', '#2f7f7a'));
  item('pasu', P('M12 26h16l-2 10H14z', '#b0623f') + L('M20 26C19 16 13 9 6 9M20 26c1-11 7-17 14-16M20 26c0-9 0-16-1-22M20 26c-3-6-8-9-14-9M20 26c3-6 8-8 14-7', '#4f8a3c', 3));
  item('tikar', P('M6 12l22-5 7 19-23 7z', '#d2402a') + P('M10 14l16-4 1 3-16 4zM13 21l17-4 1 3-17 4z', '#ffc72e') + P('M12 18l17-4 1 2-17 4zM15 25l17-4 1 2-17 5z', '#2f7f7a'));
  item('menara', P('M17 8h6v26h-6z', '#d8b07a') + P('M9 5h17v5H9zM15 18h18v5H15zM7 33h26v4H7z', '#8a5a34') + L('M18 12h4M18 15h4M18 26h4M18 29h4', '#a87a4c', 1.6) + O(29, 28, 2.5, '#d2402a') + L('M29 23v3', '#5b3d27', 1.2));
  item('bingkai', P('M5 8h30v24H5z', '#c8973a') + P('M8 11h24v18H8z', '#8fd4f5') + P('M8 25l7-7 6 6 4-3 7 6v2H8z', '#4f8a3c') + O(26, 16, 2.6, '#ffc72e'));
  LIFE.bag.ITEMS.cat = { id: 'cat', n: 'House paint', m: 'Cat rumah', k: 'furn', c: 600, i: P('M9 14h22v20H9z', '#d8dede') + P('M9 20h22v9H9z', '#ffc72e') + P('M8 11h24v4H8z', '#8b8f90') + P('M12 15h5v8c0 2-5 2-5 0zM22 15h4v5c0 2-4 2-4 0z', '#d2402a') + L('M11 11C12 4 28 4 29 11', '#8b8f90', 1.8) };

  LIFE.add('decor', {
    F,
    PAINT,
    MOST,
    here: [], // [{ d: what is saved, g: its figure, w: its wall for the feet, o: the thing to use }]
    hold: null, // what is being carried to its place
    get list() {
      return LIFE.save.s.furn;
    },

    // ---- how they look. Everything stands on y 0 and looks along +x
    figure(id) {
      const { T, kit, cyl, ball, box } = LIFE.k,
        H = LIFE.house,
        g = new T.Group(),
        k = kit(g),
        bar = cyl(0.5, 0.5, 1, 8),
        W = H.wood,
        S = H.shiny,
        C = H.cloth;
      if (id == 'kerusi') {
        k.b(C, '#2f7f7a', 0, 0.12, 0, 0.76, 0.26, 0.8);
        k.b(C, '#e0a92e', 0.06, 0.38, 0, 0.6, 0.1, 0.54);
        k.a(C, box, '#2f7f7a', -0.32, 0.66, 0, 0.16, 0.66, 0.78, 0, 0, 0.14);
        for (const s of [-1, 1]) k.b(C, '#256660', 0.02, 0.36, s * 0.36, 0.72, 0.2, 0.13);
        for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(W, '#6d4a2c', a * 0.3, 0, b * 0.32, 0.06, 0.13, 0.06);
      } else if (id == 'lampu') {
        k.a(W, bar, '#6d4a2c', 0, 0.02, 0, 0.34, 0.04, 0.34);
        k.a(W, bar, '#6d4a2c', 0, 0.68, 0, 0.035, 1.32, 0.035);
        k.a(LIFE.places.lamp2, cyl(0.14, 0.24, 0.3, 16), '#ffe3b0', 0, 1.45, 0);
      } else if (id == 'radio') {
        k.b(W, '#a87a4c', 0, 0.46, 0, 0.36, 0.04, 0.6);
        for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(W, '#6d5a47', a * 0.14, 0, b * 0.26, 0.04, 0.46, 0.04);
        k.b(W, '#6d4a2c', 0, 0.5, 0, 0.2, 0.28, 0.44);
        k.a(C, bar, '#e9dcc0', 0.1, 0.64, -0.1, 0.2, 0.02, 0.2, 0, 0, Math.PI / 2);
        k.b(S, '#ffd98a', 0.095, 0.66, 0.1, 0.015, 0.06, 0.16);
        for (const z of [0.05, 0.15]) k.a(S, bar, '#e0a92e', 0.105, 0.58, z, 0.045, 0.03, 0.045, 0, 0, Math.PI / 2);
        k.a(S, bar, '#8b8f90', -0.05, 0.98, 0.18, 0.012, 0.45, 0.012, 0.3);
      } else if (id == 'akuarium') {
        k.b(W, '#6d4a2c', 0, 0, 0, 0.42, 0.6, 0.94);
        k.b(S, '#d8c48c', 0, 0.62, 0, 0.36, 0.05, 0.86);
        for (let i = 0; i < 5; i++) k.a(C, ball, i % 2 ? '#4f8a3c' : '#6bb04a', -0.08 + (i % 2) * 0.16, 0.76, -0.34 + i * 0.17, 0.02, 0.12 + (i % 3) * 0.03, 0.03);
        k.a(S, ball, '#8d8778', 0.02, 0.69, 0.2, 0.08, 0.06, 0.1);
        for (const y of [0.6, 1.14]) k.b(S, '#2b2f31', 0, y, 0, 0.42, 0.035, 0.94);
        const m = new T.Mesh(new T.BoxGeometry(0.4, 0.52, 0.92), (this.glass ??= new T.MeshStandardMaterial({ color: 0x6fc0d8, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false, emissive: 0x2f8fb0, emissiveIntensity: 0.25 })));
        m.position.y = 0.88;
        g.add(m);
        g.userData.swim = [];
        Object.keys(LIFE.save.s.fish)
          .slice(0, 9)
          .forEach((f, i) => {
            const q = LIFE.fish.model(f).clone(),
              b = new T.Box3().setFromObject(q),
              l = b.max.clone().sub(b.min);
            q.scale.multiplyScalar(0.13 / Math.max(l.x, l.y, l.z));
            const e = new T.Group();
            e.add(q);
            g.add(e);
            g.userData.swim.push([e, i]);
          });
      } else if (id == 'rak') {
        k.b(W, '#8d6540', -0.13, 0, 0, 0.04, 1.7, 0.92);
        for (const s of [-1, 1]) k.b(W, '#8d6540', 0, 0, s * 0.45, 0.3, 1.7, 0.04);
        for (let r = 0; r < 5; r++) k.b(W, '#a87a4c', 0, 0.05 + r * 0.41, 0, 0.3, 0.035, 0.9);
        for (let r = 0; r < 4; r++)
          for (let i = 0; i < 11; i++) {
            const q = Math.sin(r * 31 + i * 7.7);
            if (q > 0.8) continue;
            k.b(W, ['#d2402a', '#2f7f7a', '#e0a92e', '#2a4d8c', '#f0ece0', '#6d3a7a'][(r * 5 + i) % 6], 0.01, 0.085 + r * 0.41, -0.38 + i * 0.075, 0.2, 0.25 + q * 0.05, 0.055);
          }
      } else if (id == 'pasu') {
        k.a(S, cyl(0.2, 0.14, 0.34, 12), '#b0623f', 0, 0.17, 0);
        k.a(W, bar, '#8a6a42', 0, 0.55, 0, 0.06, 0.5, 0.06);
        const leaf = new T.SphereGeometry(1, 7, 5);
        for (let i = 0; i < 11; i++) k.a(C, leaf, i % 2 ? '#4f8a3c' : '#6bb04a', Math.cos(i * 2.4) * 0.24, 0.86 + (i % 4) * 0.14, Math.sin(i * 2.4) * 0.24, 0.34, 0.015, 0.06, 0, -i * 2.4, 0.5 - (i % 3) * 0.3);
      } else if (id == 'tikar') {
        const c = ['#d2402a', '#ffc72e', '#2f7f7a', '#ffc72e', '#d2402a', '#f0ece0', '#2a4d8c', '#f0ece0', '#d2402a', '#ffc72e', '#2f7f7a', '#ffc72e', '#d2402a'];
        c.forEach((q, i) => k.b(C, q, (i - 6) * 0.105, 0.028, 0, 0.106, 0.014, 2));
      } else if (id == 'menara') {
        k.b(C, '#8a5a34', 0, 0, 0, 0.6, 0.06, 0.6);
        k.a(C, bar, '#d8b07a', -0.12, 0.75, -0.1, 0.12, 1.4, 0.12);
        k.a(C, bar, '#d8b07a', 0.14, 0.4, 0.14, 0.1, 0.7, 0.1);
        k.b(C, '#8a5a34', 0.12, 0.74, 0.12, 0.42, 0.05, 0.42);
        k.a(C, cyl(0.27, 0.25, 0.08, 16), '#8a5a34', -0.08, 1.46, -0.08);
        k.a(C, bar, '#5b3d27', 0.3, 0.6, 0.3, 0.008, 0.28, 0.008);
        k.a(C, ball, '#d2402a', 0.3, 0.45, 0.3, 0.035);
      } else if (id == 'bingkai') {
        k.b(W, '#c8973a', 0, 1.2, 0, 0.04, 0.72, 1.02);
        k.b(C, '#f0ece0', 0.02, 1.25, 0, 0.012, 0.62, 0.92);
        const m = new T.Mesh(new T.PlaneGeometry(0.84, 0.56), new T.MeshStandardMaterial({ color: 0xb9c4c8, roughness: 0.6 }));
        m.position.set(0.032, 1.56, 0);
        m.rotation.y = Math.PI / 2;
        g.add(m);
        g.userData.pic = m;
      }
      k.end();
      g.traverse((e) => e.isMesh && (e.castShadow = !e.material.transparent));
      return g;
    },
    // the picture in a frame. n: the number of the photo in this browser
    hang(e) {
      const { T } = LIFE.k,
        m = e.g.userData.pic,
        p = LIFE.photos.all.find((q) => q.id === e.d.p);
      if (!m || e.pic === (p?.u || '')) return;
      e.pic = p?.u || '';
      m.material.map?.dispose();
      m.material.map = null;
      if (p) {
        const t = new T.TextureLoader().load(p.u);
        t.colorSpace = T.SRGBColorSpace;
        m.material.map = t;
      }
      m.material.color.set(p ? '#ffffff' : '#b9c4c8');
      m.material.needsUpdate = true;
    },

    ready() {
      // paint: find the corners that were built in each colour
      const { T } = LIFE.k,
        H = LIFE.house,
        c = new T.Color();
      this.spots = {};
      for (const [k, was, lift] of Object.keys(PAINT).flatMap((k) => [[k, PAINT[k].was, 0], ...(PAINT[k].panel ? [[k, PAINT[k].panel, 0.22]] : [])])) {
        c.set(was);
        const l = (this.spots[k] ??= []),
          want = [c.r, c.g, c.b];
        H.g.traverse((o) => {
          const a = o.geometry?.attributes.color;
          if (!a) return;
          const n = [];
          for (let i = 0; i < a.count; i++) {
            const q = [a.getX(i), a.getY(i), a.getZ(i)],
              s = (q[0] + q[1] + q[2]) / (want[0] + want[1] + want[2]);
            // boards differ a little in brightness: the same colour, a bit lighter or darker
            if (s < 0.72 || s > 1.36 || q.some((v, j) => Math.abs(v / s - want[j]) > 0.02)) continue;
            n.push(i, s);
          }
          if (n.length) l.push([a, n, lift]);
        });
      }
      // nothing may stand in a doorway
      this.keep = H.doors.map((d) => [d.x, d.z]);
    },
    paint() {
      const { T } = LIFE.k,
        c = new T.Color();
      for (const k in PAINT) {
        const v = LIFE.save.s.paint[k] || 0;
        if ((this.wet ??= {})[k] === v) continue;
        if (this.wet[k] == null && !v) {
          this.wet[k] = 0;
          continue;
        }
        this.wet[k] = v;
        c.set(PAINT[k].c[v]);
        for (const [a, n, lift] of this.spots[k]) {
          const f = (q) => q + (1 - q) * lift; // panels are a little lighter than the door
          for (let i = 0; i < n.length; i += 2) a.setXYZ(n[i], f(c.r) * n[i + 1], f(c.g) * n[i + 1], f(c.b) * n[i + 1]);
          a.needsUpdate = true;
        }
      }
    },

    // ---- putting things in place
    sync() {
      for (const e of this.here) this.drop(e);
      this.here = [];
      for (const d of this.list) this.place(d);
      this.paint();
    },
    drop(e) {
      e.g.removeFromParent();
      if (e.w) e.w.off = 1;
      LIFE.interact.things = LIFE.interact.things.filter((o) => o !== e.o);
    },
    place(d) {
      const H = LIFE.house,
        T = F[d.id],
        g = this.figure(d.id),
        p = H.at(d.u, d.v),
        e = { d, g };
      g.position.set(p[0], d.y, p[1]);
      g.rotation.y = H.a + d.r;
      LIFE.group.add(g);
      if (T.h) e.w = LIFE.ground.wall({ x: p[0], z: p[1], a: H.a + d.r, hx: T.r * 0.8, hz: T.r, y0: d.y - 0.1, y1: d.y + T.h, thin: 1 });
      e.o = LIFE.interact.thing({ x: p[0], y: d.y, z: p[1], r: T.wall ? 1.5 : 1.15 + T.r * 0.4, any: 1, low: 1, label: () => (LIFE.player.st == 'ground' && !this.hold ? T.n : null), use: () => N.show('furn', e) });
      this.here.push(e);
      if (d.id == 'bingkai') this.hang(e);
      return e;
    },
    // Until it is put down it stays where it was, in the bag or on the list of the house, so nothing is lost when the game ends on the way
    carry(id, old) {
      if (!old && this.list.length >= MOST) return LIFE.k.G.say('The house is full. Put something back in your bag first', 3.5);
      this.back(1);
      this.hold = { id, g: this.figure(id), r: 0, old };
      LIFE.group.add(this.hold.g);
      LIFE.k.G.say(F[id].wall ? 'Walk to a wall and hang it up. Leave the house to keep it in your bag' : 'Walk to the right place, then put it down. Leave the house to keep it in your bag', 5);
    },
    // where it would go now: a little in front of the player, or on the wall there
    spot() {
      const P = LIFE.player,
        H = LIFE.house,
        g = LIFE.ground,
        q = this.hold,
        T = F[q.id],
        fx = Math.cos(P.a),
        fz = -Math.sin(P.a);
      if (T.wall) {
        for (let d = 0.3; d < 2.2; d += 0.05) {
          const x = P.x + fx * d,
            z = P.z + fz * d,
            w = g.near(x, z)?.walls.find((w) => {
              if (w.off || w.lid || w.thin || w.y1 < P.y + 2) return false;
              const a = x - w.x,
                b = z - w.z;
              return Math.abs(a * w.c - b * w.s) < w.hx && Math.abs(a * w.s + b * w.c) < w.hz;
            });
          if (!w) continue;
          // flat on the side of the wall that the player sees, turned to the room
          const a = P.x - w.x,
            b = P.z - w.z,
            u = a * w.c - b * w.s,
            v = a * w.s + b * w.c,
            s = x - w.x,
            e = z - w.z,
            hu = s * w.c - e * w.s,
            hv = s * w.s + e * w.c,
            flat = Math.abs(u) > w.hx && Math.abs(v) <= w.hz + 0.6 && w.hz > 0.4 ? [Math.sign(u) * (w.hx + 0.035), hv, u > 0 ? 0 : Math.PI] : [hu, Math.sign(v) * (w.hz + 0.035), v > 0 ? -Math.PI / 2 : Math.PI / 2],
            len = Math.abs(flat[2]) == Math.PI / 2 ? w.hx - Math.abs(hu) : w.hz - Math.abs(hv);
          return { x: w.x + flat[0] * w.c + flat[1] * w.s, z: w.z - flat[0] * w.s + flat[1] * w.c, y: H.Y, a: Math.atan2(w.s, w.c) + flat[2], bad: len < 0.52 ? 'The wall is too narrow here' : this.here.some((o) => F[o.d.id].wall && Math.hypot(o.o.x - x, o.o.z - z) < 1.05) ? 'Something hangs here already' : !H.inside(P.x, P.z) ? 'Hang it up inside' : null };
        }
        return null;
      }
      const d = 0.55 + T.r,
        x = P.x + fx * d,
        z = P.z + fz * d,
        f = g.floor(x, z, P.y, 0.3),
        [u, v] = H.local(x, z),
        a = Math.round((P.a + Math.PI) / 0.2618) * 0.2618,
        home = H.inside(x, z) || (H.room(x, z) == 'veranda' && f && f.y > H.F - 0.05),
        p = { x, z };
      let bad = null;
      if (!f || !home) bad = 'Put it in the house or on the veranda';
      else if (T.h && g.clear(p, T.r, f.y, 1.2)) bad = 'There is no room here';
      else if (T.h && (this.keep.some((k) => Math.hypot(k[0] - x, k[1] - z) < 0.85 + T.r) || LIFE.cats.lane(u, v) < T.r + 0.1)) bad = 'It would stand in the way';
      else if (!T.h && this.here.some((o) => o.d.id == 'tikar' && Math.hypot(o.o.x - x, o.o.z - z) < 0.8)) bad = 'There is a mat here already';
      return { x, z, y: f?.y ?? P.y, a, bad };
    },
    step() {
      const q = this.hold,
        P = LIFE.player;
      if (!q) return;
      const far = LIFE.mode != 'foot' || P.st == 'swim' || Math.hypot(P.x - LIFE.house.SITE.x, P.z - LIFE.house.SITE.z) > 48 || P.y < LIFE.house.F - 0.4;
      if (far) return this.back();
      const s = this.spot();
      q.g.visible = !!s && !P.job;
      if (!s || P.job) return;
      q.g.position.set(s.x, s.y, s.z);
      q.g.rotation.y = s.a;
      LIFE.interact.offer({ first: 1, label: () => s.bad || (F[q.id].wall ? 'Hang it here' : 'Put it here'), use: () => (s.bad ? LIFE.k.G.say(s.bad, 1.5) : this.put(s)) });
    },
    put(s) {
      const q = this.hold,
        H = LIFE.house,
        [u, v] = H.local(s.x, s.z),
        d = { ...(q.old || { id: q.id, on: 0, p: 0 }), u: +u.toFixed(3), v: +v.toFixed(3), y: +s.y.toFixed(3), r: +(s.a - H.a).toFixed(4) };
      q.g.removeFromParent();
      this.hold = null;
      if (q.old) LIFE.save.s.furn = this.list.filter((o) => o !== q.old);
      else {
        const b = LIFE.bag.list('bag').find((o) => o.id == q.id);
        if (!b) return LIFE.k.G.say('It is not in your bag any more', 2.5);
        LIFE.bag.take('bag', b, 1);
      }
      this.list.push(d);
      const e = this.place(d);
      LIFE.noise(0.16, 200, 0.12);
      LIFE.k.G.ding([440, 587], 0.05);
      LIFE.emit('furnished', d.id);
      LIFE.save.soon();
      if (d.id == 'bingkai' && !d.p) N.show('furn', e);
    },
    // changed your mind: it goes back into the bag, or to the landing when that is full
    back(quiet) {
      const q = this.hold;
      if (!q) return;
      q.g.removeFromParent();
      this.hold = null;
      let to = 'back in your bag';
      if (q.old) {
        LIFE.save.s.furn = this.list.filter((o) => o !== q.old);
        if (LIFE.bag.add('bag', q.id)) {
          LIFE.market.leave(q.id, 1);
          to = 'your bag is full, so it waits on your landing';
        }
      }
      if (!quiet) LIFE.k.G.say(`${F[q.id].n}: ${to}`, 3);
    },
    take(e, move) {
      if (!move && !LIFE.bag.room('bag', e.d.id)) return LIFE.k.G.say('Your bag is full', 2);
      this.drop(e);
      this.here = this.here.filter((o) => o !== e);
      if (move) this.carry(e.d.id, e.d);
      else {
        LIFE.save.s.furn = this.list.filter((o) => o !== e.d);
        LIFE.bag.add('bag', e.d.id);
      }
      LIFE.save.soon();
    },
    // kinds of furniture in the house: resting is a little better with each
    get comfort() {
      return new Set(this.list.map((d) => d.id)).size;
    },
    music() {
      const P = LIFE.at;
      return !!P && this.here.some((e) => e.d.id == 'radio' && e.d.on && Math.hypot(P.x - e.o.x, P.z - e.o.z) < 9) && !LIFE.trade.dark;
    },
    // a book: half an hour, once a day. Every second one has a recipe in it
    read() {
      const s = LIFE.save.s,
        D = LIFE.dishes;
      if (s.read.d == s.day) return LIFE.k.G.say('Enough reading for today', 2.5);
      LIFE.player.do('read', 3, () => {
        s.read = { d: s.day, n: s.read.n + 1 };
        LIFE.clock.pass(0.5);
        LIFE.clock.settle();
        LIFE.energy.add(6);
        const l = Object.keys(D.DISH).filter((k) => !D.knows(k) && !D.DISH[k].craft && k != 'bakar' && k != 'ambuyat');
        if (s.read.n % 2 == 0 && l.length) D.learn(l[0]);
        else N.show('read', TALES[(s.read.n - 1) % TALES.length]);
        LIFE.emit('readbook');
        LIFE.save.soon();
      });
    },
    tick(dt, t) {
      if (!this.spots || !LIFE.k.SV.life) return;
      const s = LIFE.save.s,
        { night, V, G } = LIFE.k,
        p = LIFE.at || (G.on ? G : V),
        near = Math.hypot(p.x - LIFE.house.SITE.x, p.z - LIFE.house.SITE.z) < 75;
      if (this.of !== s) {
        this.of = s;
        this.hold?.g.removeFromParent();
        this.hold = null;
        this.sync();
      }
      let on = 0;
      for (const e of this.here) {
        e.g.visible = near;
        if (!near) continue;
        if (e.d.id == 'lampu' && e.d.on) on = 1;
        if (e.d.id == 'bingkai') this.hang(e);
        for (const [q, i] of e.g.userData.swim || []) {
          const a = t * (0.35 + (i % 4) * 0.07) + i * 1.7;
          q.position.set(Math.sin(a * 2) * 0.09, 0.78 + (i % 4) * 0.075 + Math.sin(a * 1.3) * 0.015, Math.cos(a) * 0.32);
          q.rotation.y = -Math.atan2(-Math.sin(a) * 0.32, Math.cos(a * 2) * 0.18);
        }
      }
      LIFE.places.lamp2.emissiveIntensity = on && !LIFE.trade.dark ? 0.5 + night() * 1.8 : 0;
      this.tune(dt);
    },
    // the radio: a slow dance tune, made up as it goes along
    tune(dt) {
      const { G } = LIFE.k;
      if (!G.ac || G.mute || G.paused || !G.on || !this.music()) return;
      if ((this.beat = (this.beat || 0) - dt) > 0) return;
      this.beat = 0.24;
      const n = (this.nth = ((this.nth ?? -1) + 1) % 64),
        S = [0, 2, 4, 7, 9, 12, 14, 16],
        f = (k) => 220 * 2 ** (k / 12);
      if (n % 2 == 0 || LIFE.rnd() < 0.35) {
        this.at = Math.max(0, Math.min(7, (this.at ?? 3) + ((LIFE.rnd() * 5) | 0) - 2));
        if (n % 16 == 0) this.at = 2;
        LIFE.sound.pluck(f(S[this.at] + 12), 0.028, 0.5);
      }
      if (n % 4 == 0) LIFE.sound.pluck(f([0, 0, 5, 7][(n >> 4) % 4]) / 2, 0.035, 0.7);
      if (n % 8 == 4 || n % 8 == 7) LIFE.noise(0.05, 190, 0.05);
    },
    mode(m) {
      if (m != 'foot') this.back();
    },
    reset() {
      this.hold?.g.removeFromParent();
      this.hold = null;
    },
  });
  // stories in the books; the first two are on every shelf
  const TALES = [
    { title: 'The crocodile and the mouse-deer', text: ['A mouse-deer wants to cross the river. It tells the crocodiles that the sultan wishes to count them, and makes them lie down side by side.', 'It hops across from back to back, counting aloud. On the other side it thanks them politely. The crocodiles are still waiting for their prize.'] },
    { title: 'How to look after a boat', text: ['Bail it before you sit in it. Tie it at the bow, never at the seat. Say good morning to it: it cannot hurt.'] },
    { title: 'The fisher who counted', text: ['He counted every fish he caught until he reached a thousand. Then he forgot the number, and started to enjoy it.'] },
    { title: 'Words of the kitchen', text: ['Kuah is the sauce, sambal is the fire, and sedap is what you say when both are right.'] },
  ];

  // ---------- panels
  Object.assign(N.TITLE, { furn: (e) => F[e.d.id].n, paint: 'House paint' });
  const row = (key, name, small, f, off) => h('button.row' + (off ? '.poor' : ''), { 'data-key': key, disabled: !!off, onclick: f }, h('span.txt', null, h('b', null, name), small ? h('small', null, small) : null)),
    act = (f) => () => (LIFE.ui.close(), f());
  Object.assign(N, {
    furn(e) {
      const D = LIFE.decor,
        d = e.d,
        s = LIFE.save.s,
        l = [];
      if (d.id == 'kerusi')
        l.push(
          row('sit', 'Sit down', '', act(() => {
            const c = Math.cos(e.g.rotation.y),
              n = Math.sin(e.g.rotation.y);
            LIFE.player.sit(e.o.x + c * 0.02, d.y + 0.48, e.o.z - n * 0.02, e.g.rotation.y, [e.o.x + c * 0.85, d.y, e.o.z - n * 0.85], 'chair');
          })),
        );
      if (d.id == 'lampu' || d.id == 'radio')
        l.push(
          row('on', d.on ? 'Switch off' : 'Switch on', LIFE.trade.dark ? 'No electricity. Pay the bill in the Bank app' : '', act(() => {
            d.on = d.on ? 0 : 1;
            LIFE.noise(0.03, 2600, 0.1);
            if (d.on && d.id == 'radio') LIFE.emit('music');
            LIFE.save.soon();
          }), LIFE.trade.dark),
        );
      if (d.id == 'rak') l.push(row('read', 'Read a chapter', s.read.d == s.day ? 'You have read today' : 'Half an hour', act(() => D.read()), s.read.d == s.day));
      if (d.id == 'akuarium') l.push(h('p.hint', null, Object.keys(s.fish).length ? `${Object.keys(s.fish).slice(0, 9).map((f) => LIFE.fish.FISH[f].m).join(', ')}.` : 'Only water and plants so far. Every kind of fish that you catch moves in.'));
      if (d.id == 'menara') l.push(h('p.hint', null, s.cats.length ? 'Your cats use it by themselves.' : 'Still empty. Perhaps a cat would like it?'));
      if (d.id == 'bingkai')
        l.push(
          LIFE.photos.all.some((p) => p.id)
            ? h('div.shots', null, LIFE.photos.all.filter((p) => p.id).slice(0, 12).map((p) => h('button', { 'data-key': 'p' + p.id, 'aria-label': p.n, 'aria-pressed': d.p === p.id, onclick: () => ((d.p = p.id), D.hang(e), LIFE.save.soon(), LIFE.ui.close(), LIFE.emit('framed')) }, h('img', { src: p.u, alt: '' }))))
            : h('p.hint', null, 'Take a photo with your phone first, then choose it here.'),
        );
      return h('div.rows', null, h('p.hint', null, F[d.id].s + '.'), l, row('move', 'Move it', '', act(() => D.take(e, 1))), row('bag', 'Put it in your bag', '', act(() => D.take(e)), !LIFE.bag.room('bag', d.id)));
    },
    paint() {
      const s = LIFE.save.s,
        n = LIFE.bag.count('bag', 'cat');
      return [
        h('p.hint', null, n ? `One tin is enough for one colour. You have ${n}.` : 'You need a tin of paint. The shop has it.'),
        ...Object.keys(PAINT).map((k) =>
          h(
            'div.swatches',
            { role: 'group', 'aria-label': PAINT[k].n },
            h('b', null, PAINT[k].n),
            PAINT[k].c.map((c, i) =>
              h('button', {
                'data-key': k + i,
                style: `background:${c}`,
                'aria-label': PAINT[k].w[i],
                title: PAINT[k].w[i],
                'aria-pressed': (s.paint[k] || 0) == i,
                disabled: !n,
                onclick: () => {
                  if ((s.paint[k] || 0) == i || !LIFE.bag.use('cat')) return;
                  s.paint[k] = i;
                  LIFE.decor.paint();
                  LIFE.noise(0.35, 1500, 0.06);
                  LIFE.emit('painted', k);
                  LIFE.save.soon();
                  N.draw();
                },
              }),
            ),
          ),
        ),
      ];
    },
  });
}
