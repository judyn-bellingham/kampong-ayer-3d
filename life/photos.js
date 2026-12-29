'use strict';
// The phone's camera: look through it, zoom, turn it round, and keep the pictures.
// Pictures are kept in this browser (IndexedDB), beside the saved game but not in it. Without that store they last until the page is closed.
{
  const MOST = 36,
    W = 960,
    H = 640;
  let db = null;
  const store = (mode) => db.transaction('p', mode).objectStore('p'),
    done = (r) =>
      new Promise((ok, no) => {
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      });

  LIFE.add('photos', {
    PAY: 150,
    MOST,
    pay: () => LIFE.photos.PAY + (LIFE.villagers.good('galeri') ? 50 : 0),
    on: null, // while looking through the camera: { yaw, pitch, fov, self }
    all: [], // [{ id, g, d, h, n, u, b }] newest first

    async ready() {
      try {
        const r = indexedDB.open('kampong-ayer', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id', autoIncrement: true });
        db = await done(r);
      } catch (e) {
        db = null;
      }
      this.load();
    },
    // the pictures of this saved game
    async load() {
      const g = LIFE.save.s.id;
      if (this.game === g) return;
      this.game = g;
      for (const p of this.all) URL.revokeObjectURL(p.u);
      this.all = [];
      if (!db) return;
      try {
        const l = await done(store('readonly').getAll());
        if (this.game !== g) return;
        this.all = l
          .filter((p) => p.g === g)
          .reverse()
          .map((p) => ({ ...p, u: URL.createObjectURL(p.b) }));
      } catch (e) {}
    },
    // the sights that can be sent to the gallery, the closest first
    wanted() {
      const s = LIFE.save.s,
        me = LIFE.at || LIFE.k.G;
      return this.sights()
        .filter((p) => !s.sent[p.n])
        .sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z));
    },
    sights() {
      const { places, X, Z } = LIFE.k;
      return (this.sl ??= places.map((p) => ({ n: p.n, x: X(p.x), z: Z(p.y), h: p.h })));
    },
    // which sight is in the picture, big enough and near the middle?
    subject() {
      const { cam, T } = LIFE.k,
        v = (this.v ??= new T.Vector3());
      if (this.on?.self || LIFE.places.now || (LIFE.out && LIFE.house.inside(LIFE.player.x, LIFE.player.z))) return null;
      let best = null,
        m = 0;
      for (const p of this.sights()) {
        v.set(p.x, Math.max(2, p.h * 0.45), p.z);
        const d = v.distanceTo(cam.position),
          size = Math.max(p.h, 14) / d / Math.tan((cam.fov * Math.PI) / 360);
        v.project(cam);
        if (v.z > 1 || Math.abs(v.x) > 0.75 || Math.abs(v.y) > 0.85 || size < 0.09) continue;
        const q = size * (1.2 - Math.abs(v.x));
        if (q > m) {
          m = q;
          best = p;
        }
      }
      return best;
    },

    // ---- looking through it
    start() {
      const { G } = LIFE.k,
        P = LIFE.player;
      if (LIFE.mode != 'foot' && LIFE.mode != 'boat') return;
      if (LIFE.mode == 'boat' && Math.abs(G.sp1) > 4) return G.say('Slow down first', 2);
      if (P.st == 'swim') return G.say('Not in the water!', 2);
      this.on = { yaw: LIFE.mode == 'boat' ? G.a : LIFE.camera.yaw, pitch: 0.02, fov: 55, self: 0 };
      G.keys = {};
      LIFE.ui.swap('finder');
      this.t = 0;
    },
    stop(back) {
      if (!this.on) return;
      if (LIFE.mode == 'foot') LIFE.camera.aim(this.on.yaw);
      this.on = null;
      LIFE.camera.of = null; // the figure is shown again by the camera
      LIFE.player.hide(false);
      LIFE.camera.cut();
      if (back) LIFE.phone.open('photos');
    },
    turn() {
      if (LIFE.mode == 'boat') return LIFE.k.G.say('Step ashore for a picture of yourself', 2);
      this.on.self = this.on.self ? 0 : 1;
      this.on.pitch = 0.02;
      this.on.fov = 55;
    },
    zoom(k) {
      if (this.on) this.on.fov = Math.max(12, Math.min(this.on.self ? 60 : 70, this.on.fov * k));
    },
    // called by the camera instead of its own view
    frame() {
      const { cam, G, V } = LIFE.k,
        o = this.on,
        I = LIFE.input,
        P = LIFE.player,
        k = o.fov / 55;
      o.yaw -= I.lx * 0.0026 * k;
      o.pitch = Math.max(-1.1, Math.min(1.1, o.pitch + I.ly * 0.0024 * k * (LIFE.save.s.set.flip ? -1 : 1)));
      I.lx = I.ly = 0;
      let x, y, z;
      const boat = LIFE.mode == 'boat';
      if (boat) {
        const c = Math.cos(G.a),
          s = Math.sin(G.a);
        x = G.x - c * 1.2;
        z = G.z + s * 1.2;
        y = G.b.g.position.y + 2;
      } else {
        x = P.x;
        z = P.z;
        y = P.sy + (P.st == 'sit' ? 0.72 : 1.56);
      }
      const c = Math.cos(o.pitch),
        fx = Math.cos(o.yaw) * c,
        fz = -Math.sin(o.yaw) * c;
      if (o.self) {
        // at arm's length, looking back
        P.a = o.yaw;
        const d = 1.15;
        cam.position.set(x + fx * d + fz * 0.12, y + 0.12 + o.pitch * 0.5, z + fz * d - fx * 0.12);
        cam.lookAt(x, y - 0.04, z);
      } else {
        if (!boat) P.a = o.yaw;
        cam.position.set(x + fx * 0.12, y, z + fz * 0.12);
        cam.lookAt(x + fx * 10, y - Math.sin(o.pitch) * 10, z + fz * 10);
      }
      cam.near = 0.15;
      cam.fov = o.fov;
      cam.updateProjectionMatrix();
      P.hide(!o.self && !boat);
      V.x = boat ? G.x : P.x;
      V.z = boat ? G.z : P.z;
    },
    step(dt) {
      if (!this.on) return;
      if ((this.t += dt) > 0.3) {
        this.t = 0;
        const s = this.subject();
        LIFE.k.txt('fcap', (this.on.fov < 50 ? `${(55 / this.on.fov).toFixed(1)} ×  ` : '') + (s ? (LIFE.save.s.sent[s.n] ? s.n : `${s.n} ·  Cik Lina wants this one`) : this.on.self ? 'Smile!' : ''));
      }
    },
    // take it
    async snap() {
      if (!this.on || this.busy) return;
      this.busy = 1;
      try {
        await this.shoot();
      } catch (e) {
        LIFE.k.G.say('That picture did not work. Try again', 3);
      }
      this.busy = 0;
    },
    async shoot() {
      const { grab, $ } = LIFE.k,
        s = LIFE.save.s,
        sub = this.subject(),
        H1 = LIFE.house,
        P = LIFE.player,
        at = LIFE.places.name,
        room = LIFE.out && (at || H1.inside(P.x, P.z) || H1.room(P.x, P.z)),
        n = this.on.self ? `You${at ? `, ${at}` : room ? ', at home' : ''}` : sub?.n || (room ? at || H1.name : 'Brunei River');
      LIFE.noise(0.05, 3400, 0.16);
      const c = grab(W, H);
      $('fflash').classList.remove('go');
      void $('fflash').offsetWidth;
      $('fflash').classList.add('go');
      const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
      if (!b) throw new Error('no picture');
      const p = { g: s.id, d: s.day, h: s.h ?? 0, n, sub: sub?.n || '', b };
      if (db)
        try {
          p.id = await done(store('readwrite').add({ ...p }));
        } catch (e) {}
      // the oldest goes, but not one that hangs in a frame or that the gallery still wants
      const keep = (q) => s.furn.some((d) => d.p && d.p === q.id) || (q.sub && !s.sent[q.sub]);
      while (this.all.length >= MOST) {
        const l = [...this.all].reverse(),
          q = l.find((e) => !keep(e)) || l[0];
        this.all = this.all.filter((e) => e !== q);
        URL.revokeObjectURL(q.u);
        if (db && q.id) store('readwrite').delete(q.id);
      }
      this.all = [{ ...p, u: URL.createObjectURL(b) }, ...this.all];
      $('flast').src = this.all[0].u;
      $('flast').hidden = false;
      LIFE.emit('photo', p.sub);
    },
    async remove(p) {
      this.all = this.all.filter((q) => q !== p);
      URL.revokeObjectURL(p.u);
      if (db && p.id)
        try {
          await done(store('readwrite').delete(p.id));
        } catch (e) {}
    },
    // a saved game was deleted: its pictures go too
    async forget(g) {
      if (!db || !g) return;
      try {
        for (const p of await done(store('readonly').getAll())) if (p.g === g) store('readwrite').delete(p.id);
      } catch (e) {}
    },
    // send a picture of a sight to Cik Lina, once for each sight
    send(p, here) {
      const s = LIFE.save.s,
        { money } = LIFE.k;
      if (!p.sub || s.sent[p.sub]) return;
      s.sent[p.sub] = 1;
      LIFE.bank.get(this.pay(), `Photo: ${p.sub}`);
      LIFE.emit('sent', 0);
      LIFE.save.soon();
      if (here) return; // handed over in person
      s.msgs.push({ w: 'galeri', t: `A photo of ${p.sub}`, d: s.day, h: s.h ?? 0, me: 1, u: 0, q: '' });
      LIFE.people.later(2.5, () => LIFE.people.msg('galeri', `Beautiful! ${p.sub} goes on the wall. I sent you ${money(this.pay())}.`));
    },
    reset() {
      this.on = null;
      if (LIFE.k?.SV) this.load();
    },
  });
}
