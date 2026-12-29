'use strict';
// The camera behind the player on foot. At the helm app.js films the boat; moving between the two is one smooth swing.
{
  const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  LIFE.add('camera', {
    yaw: 0, // the way it looks, like the player's a
    pitch: 0.24, // above 0 looks down
    size: 1, // set with the mouse wheel
    far: 0,
    d: 4,
    bl: 0,

    ready() {
      const { T, stored } = LIFE.k;
      this.o = new T.Vector3();
      this.v = new T.Vector3();
      this.p0 = new T.Vector3();
      this.q0 = new T.Quaternion();
      this.q1 = new T.Quaternion();
      this.far = +stored('ka-fcam') == 1 ? 1 : 0;
    },
    zoom(k) {
      if (LIFE.photos.on) return LIFE.photos.zoom(k);
      this.size = Math.max(0.5, Math.min(1.7, this.size * k));
    },
    // close or further back
    next() {
      this.far = this.far ? 0 : 1;
      this.size = 1;
      LIFE.k.store('ka-fcam', this.far);
    },
    aim(yaw, pitch = 0.24) {
      this.yaw = yaw;
      this.pitch = pitch;
      LIFE.input.looked = 0;
    },
    // start a swing from where the camera is now
    swing(len = 0.9) {
      const { cam, calm } = LIFE.k;
      this.p0.copy(cam.position);
      this.q0.copy(cam.quaternion);
      this.f0 = cam.fov;
      this.bl = calm ? 0 : 1;
      this.len = len;
    },
    cut() {
      this.bl = 0;
      this.d = 9;
    },
    mode(m) {
      if (m == 'boat') this.swing(1.1);
    },
    reset() {
      this.bl = 0;
    },
    // instead of G.cam1 while playing
    frame(dt) {
      const { G, cam } = LIFE.k;
      if (LIFE.photos.on && !G.cine) {
        this.bl = 0;
        LIFE.photos.frame();
      } else if (!LIFE.out || G.cine) G.cam1();
      else this.follow(dt);
      if (this.bl <= 0) return;
      this.bl = Math.max(0, this.bl - dt / this.len);
      const k = 1 - this.bl,
        e = k * k * (3 - 2 * k);
      this.q1.copy(cam.quaternion);
      cam.quaternion.slerpQuaternions(this.q0, this.q1, e);
      cam.position.lerpVectors(this.p0, cam.position, e);
      cam.fov = this.f0 + (cam.fov - this.f0) * e;
    },
    follow(dt) {
      const { cam, V, waveH, narrow, G } = LIFE.k,
        I = LIFE.input,
        P = LIFE.player,
        g = LIFE.ground,
        tall = narrow(),
        touch = ((this.coarse ??= matchMedia('(pointer:coarse)')).matches ? 2 : 1) * [0.55, 1, 1.7][LIFE.save.s.set.mouse],
        paused = G.paused;
      this.yaw -= I.lx * 0.0026 * touch;
      this.pitch = Math.max(-0.62, Math.min(1.15, this.pitch + I.ly * 0.0022 * touch * (LIFE.save.s.set.flip ? -1 : 1)));
      I.lx = I.ly = 0;
      // nobody is moving the camera: it drifts round behind the player
      const v = P.speed;
      if (!paused && I.looked > 1.4 && v > 0.5 && LIFE.mode == 'foot') {
        const d = turn(this.yaw, P.a);
        if (Math.abs(d) < 2.5) this.yaw += d * Math.min(1, dt * Math.min(1.5, v * 0.42));
        this.pitch += (0.24 - this.pitch) * Math.min(1, dt * 0.6);
      }
      const eye = P.eye(this.o),
        home = (LIFE.places.now || LIFE.house.inside(P.x, P.z)) && LIFE.mode == 'foot',
        want = (this.far ? 6.8 : 4.1) * this.size * (home ? 0.72 : 1) * (tall ? 1.2 : 1),
        c = Math.cos(this.pitch),
        bx = -Math.cos(this.yaw) * c,
        bz = Math.sin(this.yaw) * c,
        by = Math.sin(this.pitch),
        // a little over the shoulder, unless a wall is there
        rx = Math.sin(this.yaw),
        rz = Math.cos(this.yaw);
      let sh = tall ? 0.12 : 0.34 + Math.max(0, Math.min(0.24, (2 - this.d) * 0.2));
      while (sh > 0.05 && g.solid(eye.x + rx * (sh + 0.1), eye.y, eye.z + rz * (sh + 0.1))) sh -= 0.08;
      this.sh = (this.sh ?? 0) + (Math.max(0, sh) - (this.sh ?? 0)) * Math.min(1, dt * 6);
      const ox = eye.x + rx * this.sh,
        oz = eye.z + rz * this.sh;
      // stop in front of walls, roofs and the river
      let free = want;
      for (let q = 0.3; q <= want + 0.05; q += 0.1) {
        const x = ox + bx * q,
          y = eye.y + by * q,
          z = oz + bz * q;
        if (y < waveH(x, z) + 0.3 || g.solid(x, y, z) || (g.land(x, z) ?? -9) > y - 0.3) {
          free = Math.max(0.35, q - 0.12);
          break;
        }
      }
      this.d = free < this.d ? this.d + (free - this.d) * Math.min(1, dt * 22) : this.d + (free - this.d) * Math.min(1, dt * 3.2);
      if (this.d > free + 0.25) this.d = free + 0.25;
      cam.position.set(ox + bx * this.d, eye.y + by * this.d, oz + bz * this.d);
      // close up in a small room: look from a little higher, past the head
      const up = Math.max(0, 1.5 - this.d) * 0.16;
      this.v.set(ox - bx * 4, eye.y - by * 4 + up, oz - bz * 4);
      cam.lookAt(this.v);
      cam.near = 0.2;
      cam.fov += ((tall ? 68 : 58) + (v > 3.6 ? 3 : 0) - cam.fov) * Math.min(1, dt * 5);
      V.x = P.x;
      V.z = P.z;
      // very close, the figure is not drawn. Only when that changes, not in every frame
      const near = this.d < 0.62 && this.bl <= 0 ? 0 : 1;
      if (this.near !== near || this.of !== P.p) {
        this.near = near;
        this.of = P.p;
        P.p.root.traverse((o) => o.isMesh && (o.layers.mask = near));
      }
    },
  });
}
