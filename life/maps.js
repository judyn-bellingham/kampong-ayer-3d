'use strict';
// The Maps app: the whole village, where you are, and pins that show the way.
{
  const h = (...a) => LIFE.ui.el(...a);
  const M = {
    x: 0,
    z: 0,
    s: 1.6, // pixels a metre
    sel: null,
    kind: 'Sights',

    places() {
      const { G } = LIFE.k,
        H = LIFE.house,
        i = H.icon;
      this.pl ??= [
        ...LIFE.photos.sights().map((p) => ({ ...p, k: 'Sights' })),
        ...G.stops.filter((s) => LIFE.docking.spot(s)).map((s) => ({ n: s.n, x: s.foot[0], z: s.foot[2], k: 'Jetties' })),
        ...LIFE.docking.more.map((s) => ({ n: s.n, x: s.foot[0], z: s.foot[2], k: 'Jetties' })),
        ...G.shops.map((s, j) => ({ n: `Boat workshop ${j + 1}`, x: s.x, z: s.z, k: 'Workshops' })),
      ];
      const V = LIFE.villagers;
      return [
        { n: 'Home', x: i[0], z: i[1], k: 'home' },
        { n: 'Your boat', x: G.x, z: G.z, k: 'boat' },
        ...V.all.filter((v) => v.p).map((v) => ({ ...V.home(v.id), ...(LIFE.people.WHO[v.id].no && !V.met(v.id) ? { n: 'A boy in a yellow shirt' } : null), k: 'People', who: v.id })),
        ...Object.keys(LIFE.places.LIST).map((id) => ({ ...LIFE.places.door(id), k: 'Houses' })),
        ...this.pl,
      ];
    },
    far(p) {
      const me = LIFE.at || LIFE.k.G,
        d = Math.hypot(p.x - me.x, p.z - me.z);
      return d > 950 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d / 10) * 10} m`;
    },
    view(arg) {
      if (arg == 'list') return this.list();
      const me = LIFE.at || LIFE.k.G;
      if (!this.kept) Object.assign(this, { x: me.x, z: me.z, sel: null });
      this.kept = 0;
      const c = (this.c = h('canvas', { role: 'img', 'aria-label': 'Map of Kampong Ayer' })),
        b = (n, svg, f, k) => h('button.ic', { 'aria-label': n, 'data-key': k, html: svg, onclick: f });
      this.drag(c);
      return [
        h(
          'div.map',
          null,
          c,
          h(
            'div.mb',
            null,
            b('Zoom in', '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', () => this.zoom(1.6), 'mi'),
            b('Zoom out', '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', () => this.zoom(1 / 1.6), 'mo'),
            b('Where am I?', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/></svg>', () => Object.assign(this, { x: (LIFE.at || LIFE.k.G).x, z: (LIFE.at || LIFE.k.G).z }), 'mm'),
          ),
        ),
        (this.card = h('div.afoot0.mcard')),
      ];
    },
    shown(arg) {
      if (arg != 'list') this.sheet();
    },
    // the line under the map: the chosen place, or the pin
    sheet() {
      if (!this.card) return;
      const p = this.sel,
        pin = LIFE.route.pin,
        R = LIFE.route,
        way = () => {
          if (LIFE.mode == 'boat') return `${this.far(pin)} from your boat`;
          const w = R.left;
          return w != null ? `${Math.round(w / 10) * 10} m on foot, about ${Math.max(1, Math.round(w / 130))} min` : R.state == 'none' ? 'No walkway goes there. Take the boat' : `${this.far(pin)}. Looking for a way on foot…`;
        },
        is = p && pin && Math.hypot(p.x - pin.x, p.z - pin.z) < 1;
      this.card.replaceChildren(
        ...[...(p && !is
          ? [h('p', null, h('b', null, p.n), h('span', null, this.far(p))), h('button.hot', { 'data-key': 'go', onclick: () => (LIFE.route.set({ x: p.x, z: p.z, n: p.n, foot: p.foot }), this.sheet()) }, 'Show me the way')]
          : pin
            ? [h('p', null, h('b', null, pin.n), h('span', null, way())), h('button', { 'data-key': 'go', onclick: () => ((this.sel = null), LIFE.route.clear(), this.sheet()) }, 'Remove pin'), LIFE.mode == 'foot' && R.state != 'none' ? h('button.hot', { 'data-key': 'walk', onclick: () => ((R.auto = 1), LIFE.ui.close(), LIFE.k.G.say('Off you go. Move yourself to stop', 3)) }, 'Walk me there') : null]
            : [h('p', null, h('span', null, 'Tap a place, or anywhere on the map.')), h('button.hot', { 'data-key': 'pl', onclick: () => LIFE.phone.go('maps', 'list') }, 'Places')]),
        ...(p || pin ? [h('button', { 'data-key': 'pl', onclick: () => LIFE.phone.go('maps', 'list') }, 'Places')] : [])].filter(Boolean),
      );
    },
    live() {
      const at = LIFE.phone.at[LIFE.phone.at.length - 1];
      if (at?.[1] == 'list' || !this.card || this.card.contains(document.activeElement)) {
        const s = this.card?.querySelector('p span');
        if (s && !this.sel && LIFE.route.pin && at?.[1] != 'list') {
          const n = document.createElement('div');
          const keep = this.card;
          this.card = n;
          this.sheet();
          this.card = keep;
          s.textContent = n.querySelector('p span').textContent;
        }
        return;
      }
      this.sheet();
    },
    // a word about a place in the list: open or closed, somebody there, a photo still to take
    about(p) {
      const L = LIFE.places.LIST,
        id = p.k == 'Houses' && Object.keys(L).find((q) => L[q].n == p.n),
        t = p.who
          ? LIFE.villagers.in(p.who)
            ? 'There now'
            : `From ${LIFE.clock.text(LIFE.villagers.F[p.who].h[0])}`
          : id
            ? LIFE.places.open(id)
              ? `Open until ${LIFE.clock.text(L[id].h[1])}`
              : `Closed until ${LIFE.clock.text(L[id].h[0])}`
            : p.k == 'Sights'
              ? LIFE.save.s.sent[p.n]
                ? 'Photo sold'
                : `Cik Lina pays ${LIFE.k.money(LIFE.photos.pay())} for a photo`
              : '';
      return t ? h('small', null, t) : null;
    },
    list() {
      const me = LIFE.at || LIFE.k.G,
        d = (p) => Math.hypot(p.x - me.x, p.z - me.z),
        go = (p) => {
          Object.assign(this, { x: p.x, z: p.z, sel: p, kept: 1, s: Math.max(this.s, 1.2) });
          LIFE.phone.back();
        },
        row = (p) => h('button.li', { 'data-key': p.n, onclick: () => go(p) }, h('b', null, p.n, this.about(p)), h('span', null, this.far(p))),
        l = this.places();
      return [
        LIFE.phone.find('Where to?', (q) => {
          const f = l.filter((p) => p.n.toLowerCase().includes(q)).sort((a, b) => d(a) - d(b));
          return f.length ? f.slice(0, 12).map(row) : h('p.empty', null, 'No place by that name.');
        }),
        ...l.slice(0, 2).map(row),
        LIFE.phone.seg('', [['Sights', 'Sights'], ['People', 'People'], ['Houses', 'Houses'], ['Jetties', 'Jetties'], ['Workshops', 'Repairs']], this.kind, (v) => ((this.kind = v), LIFE.phone.draw())),
        ...l
          .filter((p) => p.k == this.kind)
          .sort((a, b) => d(a) - d(b))
          .map(row),
      ];
    },
    zoom(k) {
      this.s = Math.max(0.16, Math.min(6, this.s * k));
    },
    drag(c) {
      const P = new Map();
      let moved = 0;
      c.onpointerdown = (e) => {
        P.set(e.pointerId, [e.clientX, e.clientY]);
        moved = 0;
        try {
          c.setPointerCapture(e.pointerId);
        } catch (_) {}
      };
      c.onpointermove = (e) => {
        const p = P.get(e.pointerId);
        if (!p) return;
        const dx = e.clientX - p[0],
          dy = e.clientY - p[1];
        if (P.size == 2) {
          const o = [...P].find((q) => q[0] != e.pointerId)[1];
          this.zoom(Math.max(10, Math.hypot(e.clientX - o[0], e.clientY - o[1])) / Math.max(10, Math.hypot(p[0] - o[0], p[1] - o[1])));
          moved = 9;
        } else {
          this.x -= dx / this.s;
          this.z -= dy / this.s;
          moved += Math.abs(dx) + Math.abs(dy);
        }
        P.set(e.pointerId, [e.clientX, e.clientY]);
      };
      c.onpointerup = c.onpointercancel = (e) => {
        P.delete(e.pointerId);
        if (e.type == 'pointerup' && moved < 6) this.tap(e);
      };
      c.onwheel = (e) => {
        e.preventDefault();
        this.zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.003));
      };
    },
    tap(e) {
      const r = this.c.getBoundingClientRect(),
        x = this.x + (e.clientX - r.left - r.width / 2) / this.s,
        z = this.z + (e.clientY - r.top - r.height / 2) / this.s;
      let best = null,
        m = 20 / this.s;
      for (const p of this.places()) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < m) {
          m = d;
          best = p;
        }
      }
      this.sel = best || { x, z, n: 'Your pin' };
      this.sheet();
    },
    // close up, walkways and houses are drawn sharp
    close(q, X, Z, w, H) {
      const { MAP, M: K, OX, OY, hAt, houses } = LIFE.k,
        s = this.s;
      if (!this.land) {
        const c = (this.land = document.createElement('canvas'));
        c.width = 600;
        c.height = Math.round((600 * MAP.H) / MAP.W);
        const g = c.getContext('2d'),
          d = g.createImageData(c.width, c.height),
          v = new Uint32Array(d.data.buffer),
          k = MAP.W / c.width;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) v[y * c.width + x] = hAt((x + 0.5) * k, (y + 0.5) * k) > 0 ? 0xff588f6d : 0xffb8b48f;
        g.putImageData(d, 0, 0);
        this.ways = MAP.paths.map((p) => {
          const l = p.map((e) => [(e[0] - OX) * K, (e[1] - OY) * K]),
            a = l.map((e) => e[0]),
            b = l.map((e) => e[1]);
          return [l, Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)];
        });
      }
      q.drawImage(this.land, X(-OX * K), Z(-OY * K), MAP.W * K * s, MAP.H * K * s);
      const x0 = this.x - w / 2 / s,
        x1 = this.x + w / 2 / s,
        z0 = this.z - H / 2 / s,
        z1 = this.z + H / 2 / s;
      q.beginPath();
      for (const [l, a, b, c, d] of this.ways) {
        if (b < x0 || a > x1 || d < z0 || c > z1) continue;
        l.forEach((e, i) => q[i ? 'lineTo' : 'moveTo'](X(e[0]), Z(e[1])));
      }
      q.lineWidth = Math.max(1.4, 2.6 * s);
      q.lineCap = q.lineJoin = 'round';
      q.strokeStyle = '#f0e4c8';
      q.stroke();
      const box = (x, z, a, L, B, c) => {
        if (x < x0 - 30 || x > x1 + 30 || z < z0 - 30 || z > z1 + 30) return;
        q.save();
        q.translate(X(x), Z(z));
        q.rotate(-a);
        q.fillStyle = c;
        q.fillRect((-L / 2) * s, (-B / 2) * s, L * s, B * s);
        q.restore();
      };
      for (const h of houses) box((h[0] - OX) * K, (h[1] - OY) * K, h.a, h.L, h.B, '#8c4038');
      for (const h of MAP.city) box((h[0] - OX) * K, (h[1] - OY) * K, (-h[4] * Math.PI) / 180, h[2] * K, h[3] * K, '#7d8a92');
      const p = LIFE.house.at(-1.5, 16),
        d = LIFE.house.at(0, 17.5);
      box(d[0], d[1], LIFE.house.a, 22, 19, '#f0e4c8');
      box(p[0], p[1], LIFE.house.a, 13, 10, '#2f7f7a');
    },
    // drawn every frame while it is on the screen
    frame() {
      const c = this.c;
      if (!c?.isConnected) return;
      const { G, M: K, OX, OY } = LIFE.k,
        r = Math.min(2, devicePixelRatio || 1),
        w = c.clientWidth,
        H = c.clientHeight;
      if (!w) return;
      if (c.width != Math.round(w * r) || c.height != Math.round(H * r)) {
        c.width = Math.round(w * r);
        c.height = Math.round(H * r);
      }
      // the map ends somewhere: it cannot be pushed out of the picture
      this.x = Math.max(-OX * K, Math.min((LIFE.k.MAP.W - OX) * K, this.x));
      this.z = Math.max(-OY * K, Math.min((LIFE.k.MAP.H - OY) * K, this.z));
      const q = c.getContext('2d'),
        s = this.s,
        X = (x) => w / 2 + (x - this.x) * s,
        Z = (z) => H / 2 + (z - this.z) * s;
      q.setTransform(r, 0, 0, r, 0, 0);
      q.fillStyle = '#8fb4b8';
      q.fillRect(0, 0, w, H);
      if (s < 0.42) {
        const k = 3 * K * s; // the small map's picture has one pixel for 3 map pixels
        q.drawImage(G.mini, X(-OX * K), Z(-OY * K), G.mini.width * k, G.mini.height * k);
      } else this.close(q, X, Z, w, H);
      const l = LIFE.route.path,
        me = LIFE.at || G,
        pin = LIFE.route.pin,
        dot = (p, col, R) => {
          q.beginPath();
          q.arc(X(p.x), Z(p.z), R, 0, 7);
          q.fillStyle = col;
          q.fill();
          q.lineWidth = 2;
          q.strokeStyle = '#0b3050';
          q.stroke();
        };
      if (l) {
        q.beginPath();
        q.moveTo(X(me.x), Z(me.z));
        for (const p of l) q.lineTo(X(p[0]), Z(p[1]));
        q.lineWidth = 5;
        q.lineJoin = q.lineCap = 'round';
        q.strokeStyle = '#d2402a';
        q.stroke();
      }
      const names = [];
      for (const p of this.places()) {
        const x = X(p.x),
          y = Z(p.z);
        if (x < -20 || y < -20 || x > w + 20 || y > H + 20) continue;
        if (p.k == 'Jetties') {
          if (s > 0.35) dot(p, '#fff', s > 1.2 ? 4.5 : 3);
          if (s > 1.4) names.push([p, 0]);
        } else if (p.k == 'Sights') {
          dot(p, '#ffc72e', 5.5);
          if (s > 0.55) names.push([p, 1]);
        } else if (p.k == 'People') {
          dot(p, LIFE.villagers.in(p.who) ? '#ff8f6b' : '#8fa0ad', 5.5);
          if (s > 0.8) names.push([p, 1]);
        } else if (p.k == 'Houses') {
          dot(p, '#b48ad2', 5.5);
          if (s > 0.8) names.push([p, 1]);
        } else if (p.k == 'Workshops') dot(p, '#e58a2b', 5);
        else if (p.k == 'home') {
          dot(p, '#2f7f7a', 9);
          q.fillStyle = '#fff';
          q.beginPath();
          q.moveTo(x - 5.5, y);
          q.lineTo(x, y - 5);
          q.lineTo(x + 5.5, y);
          q.lineTo(x + 3.6, y);
          q.lineTo(x + 3.6, y + 4.4);
          q.lineTo(x - 3.6, y + 4.4);
          q.lineTo(x - 3.6, y);
          q.fill();
        } else if (LIFE.out) dot(p, '#d2402a', 6.5);
      }
      // names, without writing over each other
      const boxes = [];
      q.font = '600 13px "Barlow Semi Condensed", sans-serif';
      q.textAlign = 'center';
      q.textBaseline = 'alphabetic';
      for (const [p, big] of names.sort((a, b) => b[1] - a[1])) {
        const n = p.n.length > 24 ? p.n.slice(0, 22) + '…' : p.n,
          v = q.measureText(n).width / 2 + 3,
          x = X(p.x),
          y = Z(p.z) - 9;
        if (boxes.some((b) => Math.abs(b[0] - x) < b[2] + v && Math.abs(b[1] - y) < 15)) continue;
        boxes.push([x, y, v]);
        q.lineWidth = 3.5;
        q.lineJoin = 'round';
        q.strokeStyle = '#0b3050';
        q.strokeText(n, x, y);
        q.fillStyle = big ? '#ffd55e' : '#fff';
        q.fillText(n, x, y);
      }
      const drop = (p, col) => {
        const x = X(p.x),
          y = Z(p.z);
        q.beginPath();
        q.moveTo(x, y);
        q.bezierCurveTo(x - 4, y - 9, x - 10, y - 13, x - 10, y - 20);
        q.arc(x, y - 20, 10, Math.PI, 0);
        q.bezierCurveTo(x + 10, y - 13, x + 4, y - 9, x, y);
        q.fillStyle = col;
        q.fill();
        q.lineWidth = 2;
        q.strokeStyle = '#0b3050';
        q.stroke();
        q.beginPath();
        q.arc(x, y - 20, 3.6, 0, 7);
        q.fillStyle = '#0b3050';
        q.fill();
      };
      if (this.sel) drop(this.sel, '#fff');
      if (pin) drop(pin, '#ffc72e');
      q.save();
      q.translate(X(me.x), Z(me.z));
      q.rotate(-me.a);
      q.beginPath();
      q.moveTo(12, 0);
      q.lineTo(-8, 7.5);
      q.lineTo(-4.5, 0);
      q.lineTo(-8, -7.5);
      q.closePath();
      q.fillStyle = '#d2402a';
      q.fill();
      q.lineWidth = 2;
      q.strokeStyle = '#fff';
      q.stroke();
      q.restore();
    },
  };
  LIFE.phone.app('maps', {
    n: 'Maps',
    c: '#2f8f7a',
    i: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 14l11-4 10 4 11-4v24l-11 4-10-4-11 4z" fill="#e9f4ef"/><path d="M19 10v24M29 14v24" stroke="#2f8f7a" stroke-width="2"/><path d="M31 25c-3-5-6-7-6-11a6 6 0 0 1 12 0c0 4-3 6-6 11z" fill="#d2402a"/><circle cx="31" cy="14" r="2.200" fill="#fff"/></svg>',
    title: (a) => (a == 'list' ? 'Places' : 'Maps'),
    view: (a) => M.view(a),
    shown: (a) => M.shown(a),
    live: () => M.live(),
    frame: () => M.frame(),
    left: () => (M.c = M.card = null),
  });
  LIFE.maps = M;
}
