'use strict';
// A pin on the map, and the way there on foot. The walkways are a maze, and many of them do not meet,
// so the path is searched for: a little on each frame, over everything that can be walked on.
{
  // a name in the middle of a sentence
  const low = (n) => n.replace(/^(A|The|Your) /, (m) => m.toLowerCase());
  const S = 0.6, // size of a step in the search
    MOST = 220000, // places to look at from each end before giving up
    HASH = 1 << 19,
    key = (i, j) => (i + 8192) * 16384 + j + 8192;

  // One search, growing from one end. Its memory is made once and used again
  class Reach {
    constructor() {
      for (const n of ['i', 'j', 'from', 'k']) this[n] = new Int32Array(MOST);
      for (const n of ['y', 'cost', 'w']) this[n] = new Float32Array(MOST);
      this.done = new Uint8Array(MOST);
      this.hash = new Int32Array(HASH);
      this.hf = new Float32Array(MOST * 3);
      this.hn = new Int32Array(MOST * 3);
    }
    // from: [i, j, y], to: a set of keys, or { i, j } of its middle
    begin(from, ends, ti, tj) {
      this.hash.fill(0);
      this.done.fill(0);
      this.n = this.open = 0;
      this.ends = ends;
      this.ti = ti;
      this.tj = tj;
      for (const [i, j, y] of from) {
        const e = this.add(i, j, y, 0);
        this.cost[e] = 0;
        this.from[e] = -1;
        this.push(Math.hypot(i - ti, j - tj), e);
      }
    }
    // the number of a place, or -1
    find(k) {
      let h = Math.imul(k, 0x9e3779b1) >>> 13;
      for (;;) {
        const e = this.hash[h];
        if (!e) return -1;
        if (this.k[e - 1] === k) return e - 1;
        h = (h + 1) & (HASH - 1);
      }
    }
    add(i, j, y, w) {
      const e = this.n++,
        k = key(i, j);
      this.i[e] = i;
      this.j[e] = j;
      this.k[e] = k;
      this.y[e] = y;
      this.w[e] = w;
      this.cost[e] = 1e9;
      let h = Math.imul(k, 0x9e3779b1) >>> 13;
      while (this.hash[h]) h = (h + 1) & (HASH - 1);
      this.hash[h] = e + 1;
      return e;
    }
    // the places still to look at, the most promising on top
    push(f, n) {
      const { hf, hn } = this;
      if (this.open >= hf.length) return;
      let i = this.open++;
      while (i) {
        const p = (i - 1) >> 1;
        if (hf[p] <= f) break;
        hf[i] = hf[p];
        hn[i] = hn[p];
        i = p;
      }
      hf[i] = f;
      hn[i] = n;
    }
    pop() {
      const { hf, hn } = this,
        top = hn[0],
        m = --this.open,
        f = hf[m],
        n = hn[m];
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= m) break;
        if (c + 1 < m && hf[c + 1] < hf[c]) c++;
        if (hf[c] >= f) break;
        hf[i] = hf[c];
        hn[i] = hn[c];
        i = c;
      }
      hf[i] = f;
      hn[i] = n;
      return top;
    }
    // look further for a few thousandths of a second: 'search', 'none', or 'found' with this.end
    run(ms) {
      const g = LIFE.ground,
        q = { x: 0, z: 0 },
        // how far a body is pushed aside here; -1 when it does not fit
        tight = (x, z, y) => {
          q.x = x;
          q.z = z;
          if (!g.clear(q, 0.27, y)) return 0;
          const d = Math.hypot(q.x - x, q.z - z),
            u = q.x,
            v = q.z;
          if (d > 0.12) return -1;
          g.clear(q, 0.27, y);
          return Math.hypot(q.x - u, q.z - v) < 0.04 ? d : -1;
        },
        // from one place to the next: something to stand on half way, and no wall between
        step = (ax, az, bx, bz, y) => {
          const f = g.foot((ax + bx) / 2, (az + bz) / 2, y);
          return f && f.y >= y - g.DROP && !g.crossed(ax, az, bx, bz, y);
        },
        t0 = performance.now();
      for (let c = 1; ; c++) {
        if (!this.open) return 'none';
        if (this.n > MOST - 9) return 'full';
        if (c % 32 == 0 && performance.now() - t0 > ms) return 'search';
        const n = this.pop();
        if (this.done[n]) continue;
        this.done[n] = 1;
        if (this.ends.has(this.k[n])) {
          this.end = n;
          return 'found';
        }
        const i = this.i[n],
          j = this.j[n],
          y = this.y[n];
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            if (!a && !b) continue;
            const u = i + a,
              v = j + b,
              x = u * S,
              z = v * S;
            let e = this.find(key(u, v)),
              d = this.cost[n] + (a && b ? 1.414 : 1);
            if (e >= 0 && (this.done[e] || this.cost[e] <= d + this.w[e])) continue;
            if (e < 0) {
              const f = g.foot(x, z, y);
              // over dry land too, but not through the shallows
              if (!f || f.y < y - g.DROP || f.y < (f.d ? 0 : 0.25)) continue;
              const w = tight(x, z, f.y);
              if (w < 0 || !step(i * S, j * S, x, z, y)) continue;
              e = this.add(u, v, f.y, w * 7 + (f.d ? 0 : 2.5)); // rather in the middle than along the railing, and rather on wood than on land
            } else if (!step(i * S, j * S, x, z, y)) continue;
            d += this.w[e];
            this.cost[e] = d;
            this.from[e] = n;
            this.push(d + Math.hypot(u - this.ti, v - this.tj) * 1.01, e);
          }
      }
    }
    // the way back from the end to the beginning
    line() {
      const l = [];
      for (let e = this.end; e >= 0; e = this.from[e]) l.push([this.i[e] * S, this.j[e] * S, this.y[e]]);
      return l;
    }
  }

  LIFE.add('route', {
    path: null, // [[x, z], ...] from the player to the pin
    state: '', // '', 'search', 'found', 'none'

    get pin() {
      return LIFE.save.s.pin;
    },
    set(p) {
      LIFE.save.s.pin = p;
      this.path = null;
      this.state = '';
      this.job = null;
      this.auto = 0;
      this.last = null;
      LIFE.save.soon();
      LIFE.emit('pin');
    },
    clear() {
      this.set(null);
    },
    dist() {
      const p = this.pin,
        me = LIFE.at || LIFE.k.G;
      return p ? Math.hypot(p.x - me.x, p.z - me.z) : 0;
    },
    // metres along the path that are left
    get left() {
      const l = this.path,
        P = LIFE.player;
      if (!l || !l.length) return null;
      let n = Math.hypot(l[0][0] - P.x, l[0][1] - P.z);
      for (let i = 1; i < l.length; i++) n += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
      return n;
    },
    // places to stand close to a point: [i, j, y]
    stand(x, z, y, up, far) {
      const g = LIFE.ground,
        l = [];
      // the first that fit, and those a little further, in case the closest are cut off
      for (let r = 0, end = far; r < end; r++) {
        for (let a = -r; a <= r; a++)
          for (let b = -r; b <= r; b++) {
            if (Math.max(Math.abs(a), Math.abs(b)) != r) continue;
            const i = Math.round(x / S) + a,
              j = Math.round(z / S) + b,
              f = g.foot(i * S, j * S, y, up),
              q = { x: i * S, z: j * S };
            if (!f || f.y < 0.3 || (g.clear(q, 0.27, f.y) && Math.hypot(q.x - i * S, q.z - j * S) > 0.05)) continue;
            l.push([i, j, f.y]);
          }
        if (l.length && end == far) end = Math.min(far, r + 4);
      }
      return l;
    },
    // from both ends at once: whichever side is a small island is found out quickly
    start() {
      const P = LIFE.player,
        p = this.pin,
        H = LIFE.house,
        room = LIFE.places.LIST[LIFE.places.now], // from inside, the way begins at the front door
        inn = !room && H.inside(P.x, P.z),
        o = room ? room.f.at(0, -0.9) : inn ? H.at(H.CX, 22.3) : [P.x, P.z],
        A = this.stand(...o, room ? room.D : inn ? H.Y : P.y, undefined, 5).slice(0, 1),
        B = this.stand(p.x, p.z, 3.4, 1.2, 24);
      if (!A.length || !B.length) {
        this.state = 'none';
        this.at = [P.x, P.z];
        return;
      }
      this.two ??= [new Reach(), new Reach()];
      this.two[0].begin(A, new Set(B.map((e) => key(e[0], e[1]))), p.x / S, p.z / S);
      this.two[1].begin(B, new Set([key(A[0][0], A[0][1])]), A[0][0], A[0][1]);
      this.job = { first: room ? [[...room.f.at(0, 0.5), room.D]] : inn ? [[...H.at(H.CX, 20), H.Y]] : [], out: [0, 0] };
      this.state = 'search';
    },
    search(ms) {
      const J = this.job;
      for (let k = 0; k < 2; k++) {
        if (J.out[k]) continue;
        const s = this.two[k].run(ms / (J.out[1 - k] ? 1 : 2));
        if (s == 'found') {
          const l = this.two[k].line();
          this.path = [...J.first, ...this.straight(k ? l : l.reverse())];
          return s;
        }
        if (s == 'none') return s;
        if (s == 'full') J.out[k] = 1;
      }
      return J.out[0] && J.out[1] ? 'none' : 'search';
    },
    // can one walk straight from a to b, with some room at every railing? a and b: [x, z, y]
    fits(a, b) {
      const g = LIFE.ground,
        q = { x: 0, z: 0 },
        n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3);
      let y = a[2];
      for (let i = 1; i <= n; i++) {
        const x = (q.x = a[0] + ((b[0] - a[0]) * i) / n),
          z = (q.z = a[1] + ((b[1] - a[1]) * i) / n),
          f = g.foot(x, z, y);
        if (!f || f.y < y - g.DROP || (g.clear(q, 0.3, f.y) && Math.hypot(q.x - x, q.z - z) > 0.08)) return false;
        y = f.y;
      }
      return Math.abs(y - b[2]) < 0.7;
    },
    // fewer corners: keep only the points that the line needs
    straight(l) {
      const keep = new Uint8Array(l.length),
        cut = [[0, l.length - 1]];
      keep[0] = keep[l.length - 1] = 1;
      while (cut.length) {
        const [a, b] = cut.pop(),
          ux = l[b][0] - l[a][0],
          uz = l[b][1] - l[a][1],
          L = Math.hypot(ux, uz) || 1;
        if (b - a < 2) continue;
        let m = -1,
          at = -1;
        for (let i = a + 1; i < b; i++) {
          const d = Math.abs((l[i][0] - l[a][0]) * uz - (l[i][1] - l[a][1]) * ux) / L;
          if (d > m) {
            m = d;
            at = i;
          }
        }
        if (m < 0.8 && this.fits(l[a], l[b])) continue;
        if (m < 0.05) at = (a + b) >> 1;
        keep[at] = 1;
        cut.push([a, at], [at, b]);
      }
      return l.filter((p, i) => keep[i]);
    },

    ready() {
      const { T, hideInMirror } = LIFE.k,
        m = (this.mark = new T.Group()),
        M = new T.MeshBasicMaterial({ color: 0xffc72e }),
        c = new T.Mesh(new T.ConeGeometry(0.42, 0.95, 4).rotateX(Math.PI), M),
        t = new T.Mesh(new T.ConeGeometry(0.42, 0.42, 4).translate(0, 0.68, 0), new T.MeshBasicMaterial({ color: 0xffe08a }));
      m.add(c, t);
      m.visible = false;
      LIFE.group.add(m);
      hideInMirror.push(m);
    },
    step(dt) {
      const p = this.pin,
        P = LIFE.player;
      if (!p) return;
      const d = this.dist();
      if (LIFE.mode != 'foot') {
        this.path = this.job = null;
        this.state = '';
        if (LIFE.mode == 'boat' && d < 16 && !p.foot) this.arrived();
        return;
      }
      if (d < 4 || (this.path?.length == 1 && this.left < 2.5)) return this.arrived();
      if (this.job) {
        const s = this.search(LIFE.k.small ? 3 : 5);
        if (s != 'search') {
          this.was = null;
          this.state = s;
          this.job = null;
          this.at = [P.x, P.z];
          LIFE.emit('pin');
        }
        return;
      }
      if (!this.state && P.st == 'ground') return this.start();
      const l = this.path;
      if (l) {
        // the first point is always the next corner: drop it when it is reached or passed
        while (l.length > 1) {
          const [a, b] = l,
            ux = b[0] - a[0],
            uz = b[1] - a[1],
            L = Math.hypot(ux, uz) || 1,
            u = ((P.x - a[0]) * ux + (P.z - a[1]) * uz) / L,
            off = Math.abs((P.x - a[0]) * uz - (P.z - a[1]) * ux) / L;
          const d = Math.hypot(P.x - a[0], P.z - a[1]);
          if (d > 0.15 && !((d < 0.6 || (u > 1.2 && u < L && off < 0.8)) && this.fits([P.x, P.z, P.y], b))) break;
          this.was = l.shift();
        }
        if ((this.t = (this.t || 0) + dt) > 1.5) {
          this.t = 0;
          // far off the path: look again
          const a = this.was || l[0],
            b = l[0],
            ux = b[0] - a[0],
            uz = b[1] - a[1],
            u = Math.max(0, Math.min(1, ((P.x - a[0]) * ux + (P.z - a[1]) * uz) / (ux * ux + uz * uz || 1)));
          if (Math.hypot(P.x - a[0] - ux * u, P.z - a[1] - uz * u) > 9 && P.st == 'ground') this.state = '';
        }
      } else if (this.state == 'none' && Math.hypot(P.x - this.at?.[0], P.z - this.at?.[1]) > 40) this.state = '';
    },
    // walking there by itself: which way now, or null when the player walks. I: what the controls ask for
    guide(I, dt) {
      if (!this.auto) return null;
      const P = LIFE.player,
        { G } = LIFE.k,
        off = (why) => ((this.auto = 0), why && G.say(why, 3), null);
      if (!this.pin) return off();
      if (LIFE.missions.dsh) return off('No help in a race!');
      if (Math.hypot(I.x, I.y) > 0.1) return off('You walk on yourself');
      if (this.state == 'none') return off('No walkway goes there. Take your boat, or ask Abang Kopi');
      if (P.st == 'swim' || LIFE.knack.on || P.job) return off();
      const l = this.path;
      if (!l?.length || P.st != 'ground') return [0, 0, 0];
      const dx = l[0][0] - P.x,
        dz = l[0][1] - P.z,
        d = Math.hypot(dx, dz) || 1;
      // in front of a closed door, or stuck on something
      const o = (this.last ??= [P.x, P.z, 0, 0]); // where, how long there, how often tried again
      if (Math.hypot(P.x - o[0], P.z - o[1]) > 0.5) this.last = [P.x, P.z, 0, Math.max(0, o[3] - 0.25)];
      else if ((o[2] += dt) > 0.7) {
        if (/^(Open the|Go outside)/.test(LIFE.interact.now?.label() || '')) LIFE.interact.use();
        else if (o[3] > 8) return off('Something is in the way');
        else {
          // round whoever stands there: a step to one side, then to the other. Then on to the next point,
          // back to the last one, and in the end a new search from here
          const k = Math.floor(o[3]) % 5;
          if (k < 2) this.side = [0.7, k ? -1 : 1];
          else if (k == 2 && d < 1 && l.length > 1) l.shift();
          else if (k == 3 && this.was) l.unshift(this.was);
          else if (k == 4) this.state = '';
        }
        o[2] = 0;
        o[3]++;
      }
      if (this.side?.[0] > 0) {
        this.side[0] -= dt;
        const c = 0.3,
          s = 0.95 * this.side[1];
        return [(dx * c - dz * s) / d, (dx * s + dz * c) / d, 0];
      }
      // running only on straight pieces, so that no corner is missed
      const k = l.length > 1 ? Math.max(0.35, Math.min(1, d / 0.9)) : 1;
      return [(dx / d) * k, (dz / d) * k, LIFE.energy.v > 25 && d > 3 && !LIFE.house.inside(P.x, P.z) ? 1 : 0];
    },
    arrived() {
      const { G } = LIFE.k;
      this.auto = 0;
      const n = this.pin.n;
      G.say(n == 'Home' ? 'You’re home' : /^You/.test(n) ? `Here is ${low(n)}` : this.pin.foot ? `There is ${low(n)}` : `You’re at ${low(n)}`, 3);
      G.ding([660, 880, 990], 0.06);
      this.clear();
    },
    tick(dt, t) {
      const p = this.pin,
        m = this.mark;
      if (!m) return;
      m.visible = !!p && LIFE.k.G.on && !LIFE.photos.on && this.dist() < 420;
      if (!m.visible) return;
      const d = this.dist(),
        k = 1 + Math.max(0, d - 30) / 45;
      m.position.set(p.x, (LIFE.ground.floor(p.x, p.z, 4, 1)?.y ?? Math.max(0.4, LIFE.ground.land(p.x, p.z) ?? 0.4)) + 2.5 + k * 0.6 + (LIFE.k.calm ? 0 : Math.sin(t * 2.4) * 0.12), p.z);
      m.scale.setScalar(k);
      m.rotation.y = LIFE.k.calm ? 0 : t * 1.3;
    },
    // on the small map: the way, and the pin at its edge when it is further
    draw(q, dot, G) {
      const p = this.pin,
        z = G.mz / LIFE.k.M,
        me = LIFE.at || G;
      if (!p) return;
      const l = this.path;
      if (l && LIFE.out) {
        q.beginPath();
        q.moveTo(0, 0);
        for (const e of l) q.lineTo((e[0] - me.x) * z, (e[1] - me.z) * z);
        q.lineWidth = 5;
        q.lineJoin = 'round';
        q.strokeStyle = '#d2402a';
        q.stroke();
      }
      dot(p.x, p.z, '#ffc72e', 10);
      const [x, y] = G.edge;
      q.fillStyle = '#0b3050';
      q.beginPath();
      q.arc(x, y, 3.4, 0, 7);
      q.fill();
    },
    // for the line at the top of the screen
    line() {
      const p = this.pin;
      if (!p) return null;
      const w = this.left,
        r = (v) => (v < 95 ? Math.max(5, Math.round(v / 5) * 5) : Math.round(v / 10) * 10);
      const to = p.n == 'Home' ? 'Way home' : `To ${low(p.n)}`;
      if (w != null) return `${to} · ${r(w)} m`;
      if (this.state == 'none') return `${to} · by boat, ${r(this.dist())} m`;
      return `${to} · ${r(this.dist())} m`;
    },
  });
}
