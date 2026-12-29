'use strict';
// Living in the house: bed, refrigerator, stove, wardrobe, shelf, seats, television, tap, bath and lamps.
// Each thing changes something: energy, time, what is in the bag, the light, or how the player looks.
{
  const RECIPES = [
    { id: 'tehsusu', use: ['teh', 'susu'], t: 3 },
    { id: 'migoreng', use: ['mi', 'telur'], t: 4 },
    { id: 'nasitelur', use: ['beras', 'telur'], t: 4 },
    { id: 'ikangoreng', use: ['@fish', 'beras'], t: 4 },
    { id: 'kangkung', use: ['beras', 'sayur', 'cili'], t: 5 },
    { id: 'nasimasin', use: ['masin', 'beras', 'telur'], t: 5 },
    { id: 'nasisardin', use: ['beras', 'sardin', 'cili'], t: 5 },
  ];
  // seats: where, which way they face in quarter turns (0 along +x of the house, 1 to the walkway side, 2, 3 to the river), and where to get up
  const SEATS = [
    ['sofa', -2.32, 17.75, 0.42, 0, -1.55, 17.6],
    ['sofa', -2.32, 18.4, 0.42, 0, -1.55, 19.5],
    ['sofa', -2.32, 19.05, 0.42, 0, -1.55, 19.6],
    ['chair', 1.35, 12.98, 0.47, 3, 0.75, 12.6],
    ['chair', 2.05, 12.98, 0.47, 3, 2.75, 12.6],
    ['chair', 1.35, 14.12, 0.47, 1, 1.35, 14.75],
    ['chair', 2.05, 14.12, 0.47, 1, 2.05, 14.75],
    ['chair', -3.95, 19.2, 0.47, 0, -4.5, 19.2],
    ['chair', -6.6, 21.93, 0.46, 3.2, -6.6, 22.75],
    ['chair', -4.9, 21.93, 0.46, 2.8, -4.9, 22.75],
    ['bench', 3.4, 21.5, 0.45, 3, 3.4, 22.3],
    ['bench', 8.4, 21.65, 0.29, 3, 7, 21.65],
    ['bench', 8.4, 23.35, 0.29, 1, 8.4, 24.05],
    ['bench', 4.1, 33, -2.63, 2, 3.4, 33],
  ];
  const SWITCH = [
    // lamp, where the switch is, height above the floor there
    ['living', 0.3, 20.88, 1],
    ['bedroom', -3.62, 15.72, 1],
    ['hall', -2.95, 15.48, 1],
    ['bathroom', -5.95, 14.32, 1],
    ['storage', -2.85, 14.32, 1],
    ['kitchen', 3.4, 11.12, 1],
    ['outside', 2.2, 21.13, 1],
  ];

  LIFE.add('home', {
    RECIPES,
    fl: 0, // the stove burns
    coals: 0, // the grill glows
    tv: 0,

    build() {
      const { T, kit, cyl, tex } = LIFE.k,
        H = LIFE.house,
        Y = H.Y,
        bar = cyl(0.5, 0.5, 1, 8),
        part = (x, y, z, f) => {
          // a door on its hinge
          const g = new T.Group(),
            k = kit(g);
          f(k);
          k.end();
          g.traverse((o) => o.isMesh && (o.castShadow = false));
          g.position.set(x, y, z);
          H.inn.add(g);
          H.moving.push(g);
          return g;
        };
      // refrigerator: two doors, hinged at the wall side, and light inside
      this.fr = [
        [0.08, 1.05, 0.62],
        [1.17, 0.55, 0.07],
      ].map(([y, h, hy]) =>
        part(-1.04, Y + y, 13.39, (k) => {
          k.b(H.shiny, '#f6f9f9', 0.02, 0, -0.335, 0.05, h, 0.67);
          k.b(H.shiny, '#9aa2a4', 0.06, hy, -0.6, 0.03, h > 1 ? 0.34 : 0.26, 0.03);
          if (h > 1) for (let j = 0; j < 2; j++) k.b(H.shiny, '#cfe0e6', -0.05, 0.2 + j * 0.42, -0.335, 0.09, 0.07, 0.56);
        }),
      );
      // wardrobe: two leaves
      this.wd = [-1, 1].map((s) =>
        part(-6.75 + s * 0.92, Y + 0.12, 16.29, (k) => {
          k.b(H.wood, '#a87a4c', -s * 0.455, 0, 0, 0.89, 1.88, 0.03);
          for (let j = 0; j < 3; j++) k.a(H.wood, LIFE.k.box, '#e0a92e', -s * 0.455, 0.48 + j * 0.46, 0.022, 0.16, 0.16, 0.015, 0, 0, Math.PI / 4);
          k.a(H.shiny, LIFE.k.ball, '#c8973a', -s * 0.83, 0.93, 0.04, 0.03);
        }),
      );
      // gas flames and steam at the stove
      const F = (this.flame = new T.Mesh(
        new T.CylinderGeometry(0.1, 0.075, 0.05, 14, 1, true),
        new T.MeshBasicMaterial({ color: 0x58a8ff, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }),
      ));
      F.position.set(-0.91, Y + 0.985, 11.42);
      F.visible = false;
      const st = tex(64, 64, (g) => {
        const q = g.createRadialGradient(32, 32, 1, 32, 32, 31);
        q.addColorStop(0, '#ffffffaa');
        q.addColorStop(1, '#ffffff00');
        g.fillStyle = q;
        g.fillRect(0, 0, 64, 64);
      });
      this.steam = [0, 1, 2, 3].map(() => {
        const s = new T.Sprite(new T.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0 }));
        s.visible = false;
        H.inn.add(s);
        H.moving.push(s);
        return s;
      });
      // television: a picture that is painted only while it is on
      const c = (this.tc = document.createElement('canvas'));
      c.width = 384;
      c.height = 216;
      this.tt = new T.CanvasTexture(c);
      this.tt.colorSpace = T.SRGBColorSpace;
      const M = (this.screen = new T.Mesh(new T.PlaneGeometry(1.26, 0.7), new T.MeshBasicMaterial({ map: this.tt, toneMapped: false })));
      M.position.set(4.69, Y + 1.06, 18.1);
      M.rotation.y = -Math.PI / 2;
      M.visible = false;
      H.inn.add(F, M);
      H.moving.push(F, M);
      // grandfather's rod, until it is taken
      this.old = part(-2.02, Y, 13.05, (k) => {
        k.a(H.wood, bar, '#a87a4c', 0, 1.02, 0, 0.026, 2.05, 0.026, 0.05, 0, -0.07);
        k.a(H.shiny, bar, '#4b4f52', -0.05, 0.42, 0, 0.09, 0.05, 0.09, Math.PI / 2);
      });
      // light switches
      const k = kit(H.inn);
      for (const [n, x, z, h] of SWITCH) {
        const al = n != 'x',
          q = n == 'outside' ? kit(H.g) : k;
        q.b(H.shiny, '#f7f8f6', x, Y + h + 0.1, z, al ? 0.09 : 0.02, 0.13, 0.025);
        q.b(H.shiny, '#c9d2d4', x, Y + h + 0.135, z + (z > 15 && n != 'outside' && n != 'bedroom' ? -0.012 : 0.012), 0.035, 0.06, 0.02);
        if (q !== k) q.end();
      }
      k.a(H.shiny, bar, '#d8dede', 1.2, Y + 1.17, 11.35, 0.025, 0.05, 0.025);
      k.end();
    },

    ready() {
      const H = LIFE.house,
        Y = H.Y,
        A = LIFE.interact,
        s = () => LIFE.save.s,
        P = LIFE.player,
        put = (u, v, r, label, use, y = Y) => {
          const p = H.at(u, v);
          return A.thing({ x: p[0], y, z: p[1], r, label, use });
        };
      put(-6.85, 18.3, 1.75, () => 'Go to bed', () => LIFE.panel.show('bed'));
      put(-1.2, 13.05, 1.25, () => 'Open the refrigerator', () => LIFE.panel.show('fridge'));
      put(-0.75, 11.6, 1.25, () => 'Cook on the stove', () => LIFE.panel.show('stove'));
      put(-6.75, 16.2, 1.35, () => 'Open the wardrobe', () => LIFE.panel.show('wardrobe'));
      put(-4.6, 12.4, 1.45, () => 'Look on the shelf', () => LIFE.panel.show('shelf'));
      put(1.2, 11.5, 1.05, () => 'Drink a glass of water', () => this.drink());
      put(-7.3, 11.7, 1.35, () => 'Take a bucket bath', () => this.bathe());
      put(-2.1, 13.1, 1.2, () => (s().did.rod ? null : 'Take the old fishing rod'), () =>
        P.do('pick', 1, () => {
          if (LIFE.bag.add('bag', 'joran')) return LIFE.k.G.say('Your bag is full', 2);
          s().did.rod = 1;
          LIFE.bag.add('bag', 'umpan', 5);
          LIFE.k.G.ding([523, 659, 784], 0.06);
          LIFE.k.G.say('Grandfather’s rod, and a little bait. Stand by the water to use it', 5);
          LIFE.emit('rod');
          LIFE.save.soon();
        }),
      );
      put(4.5, 18.1, 1.7, () => (this.tv ? 'Switch off the television' : 'Switch on the television'), () => this.watch());
      for (const [n, u, v] of SWITCH)
        put(u, v, 0.95, () => `${s().off[n] ? 'Switch on' : 'Switch off'} the ${n == 'outside' ? 'outside lamps' : 'lamp'}`, () => this.light(n));
      for (const [n, u, v, h, q, eu, ev] of SEATS) {
        const p = H.at(u, v),
          e = H.at(eu, ev),
          y = Y + h,
          fl = h < -1 ? H.LD.y : h < 0.4 ? H.F : Y;
        A.thing({
          x: p[0],
          y: fl,
          z: p[1],
          r: 1.15,
          any: 1,
          low: 1,
          label: () => (P.st == 'ground' && !(u == 2.05 && v == 12.98 && LIFE.guests.g?.k) ? (n == 'sofa' ? 'Sit on the sofa' : 'Sit down') : null),
          use: () => P.sit(p[0], y, p[1], H.a + (q * Math.PI) / 2, [e[0], fl, e[1]], n),
        });
      }
    },

    // ---- lamps
    light(n, v) {
      const o = LIFE.save.s.off;
      if (LIFE.trade.dark && v == null) return LIFE.k.G.say('No electricity. Pay the bill in the Bank app', 3);
      o[n] = v ?? (o[n] ? 0 : 1);
      LIFE.noise(0.03, 2600, 0.1);
      LIFE.save.soon();
    },
    // ---- water
    drink() {
      const s = LIFE.save.s,
        { G } = LIFE.k,
        now = LIFE.clock.now;
      LIFE.noise(0.7, 1900, 0.05);
      LIFE.player.do('drink', 1.4, () => {
        if (now - (this.sip ?? -9) < 1) return G.say('Ah. Enough water for now', 2);
        this.sip = now;
        const n = LIFE.energy.add(3);
        G.say(n ? `Fresh water: +${n} energy` : 'Fresh water', 2);
        s.en = Math.min(100, s.en);
      });
    },
    bathe() {
      const s = LIFE.save.s,
        { G } = LIFE.k;
      LIFE.player.do('bath', 2.6, () => {
        const again = LIFE.clock.now - s.bath < 8;
        if (!again) s.bath = LIFE.clock.now;
        const n = again ? 0 : LIFE.energy.add(10);
        G.say(n ? `Cold, and wonderful: +${n} energy` : 'Clean again', 2.4);
        LIFE.save.soon();
      });
      for (const t of [0.5, 1.3, 2.1]) LIFE.people.later(t, () => LIFE.noise(0.5, 1300, 0.11));
    },
    // ---- cooking: simple dishes for now
    can(r) {
      return LIFE.dishes.can(r.use);
    },
    cook(r) {
      const { G } = LIFE.k,
        I = LIFE.bag.ITEMS[r.id];
      if (!this.can(r) || LIFE.player.job) return;
      if (!LIFE.bag.room('bag', r.id)) return G.say('Your bag is full. Put something away first', 3);
      const p = LIFE.house.at(-0.75, 12.15);
      LIFE.player.walkTo(p[0], p[1], () => {
        LIFE.dishes.spend(r.use);
        LIFE.player.a = LIFE.house.a + Math.PI / 2;
        this.fl = 1;
        LIFE.player.do('cook', r.t, () => {
          this.fl = 0;
          LIFE.bag.add('bag', r.id);
          G.ding([523, 659, 784], 0.06);
          LIFE.emit('cooked', r.id);
          LIFE.save.soon();
          this.fresh = { id: r.id, t: 9 };
          G.say(`${I.n}, ready!`, 3);
        });
      });
    },
    // ---- television
    watch(v) {
      if (LIFE.trade.dark && v == null && !this.tv) return LIFE.k.G.say('No electricity. Pay the bill in the Bank app', 3);
      this.tv = v ?? !this.tv;
      this.screen.visible = !!this.tv;
      this.pt = 0;
      LIFE.noise(0.05, 1500, 0.06);
      if (this.tv) this.paint();
    },
    paint() {
      const g = this.tc.getContext('2d'),
        C = LIFE.clock,
        s = LIFE.save.s,
        ch = Math.floor((this.ch = (this.ch || 0) + 1) / 5) % 3,
        F = (n, w = 700) => `${w} ${n}px "Barlow Semi Condensed", sans-serif`;
      g.textBaseline = 'alphabetic';
      g.textAlign = 'left';
      if (!ch) {
        // tomorrow's weather, the same as on the phone
        g.fillStyle = '#1d5fa8';
        g.fillRect(0, 0, 384, 216);
        g.fillStyle = '#0b3050';
        g.fillRect(0, 0, 384, 44);
        g.fillStyle = '#ffc72e';
        g.font = F(26);
        g.fillText('Weather for tomorrow', 14, 31);
        C.forecast(s.day + 1).forEach((k, i) => {
          const x = 8 + i * 93;
          g.fillStyle = '#ffffff22';
          g.fillRect(x, 54, 88, 128);
          LIFE.weather.paint(g, k, x + 44, 104, 26, i == 0 || i == 3);
          g.fillStyle = '#fff';
          g.textAlign = 'center';
          g.font = F(17);
          g.fillText(C.PARTS[i], x + 44, 158);
          g.font = F(16, 600);
          g.fillText(`${C.heat(s.day + 1, i * 6 + 3)}°`, x + 44, 176);
          g.textAlign = 'left';
        });
        g.fillStyle = '#ffd55e';
        g.font = F(16, 600);
        const f = C.forecast(s.day + 1);
        g.fillText(f.includes('storm') ? 'Thunderstorms. Stay off the river then.' : f.includes('rain') ? 'Take an umbrella, and your life jacket.' : 'The river is calm. Wear your life jacket.', 14, 204);
      } else if (ch == 2) {
        // what the river has today: the kinds that bite at this hour
        const F2 = LIFE.fish.FISH,
          part = s.h < 5 || s.h >= 20 ? 0 : s.h < 9 ? 1 : s.h < 17 ? 2 : 3,
          l = Object.values(F2).filter((e) => e.v && !e.boat).sort((a, b) => b.odds[part] * b.v - a.odds[part] * a.v).slice(0, 3);
        g.fillStyle = '#12403f';
        g.fillRect(0, 0, 384, 216);
        g.fillStyle = '#ffc72e';
        g.font = F(26);
        g.fillText('The river today', 14, 33);
        l.forEach((e, i) => {
          const y = 80 + i * 40;
          g.fillStyle = e.c;
          g.beginPath();
          g.ellipse(40, y - 7, 22, 9, 0, 0, 7);
          g.fill();
          g.beginPath();
          g.moveTo(20, y - 7);
          g.lineTo(8, y - 16);
          g.lineTo(8, y + 2);
          g.fill();
          g.fillStyle = '#fff';
          g.font = F(20);
          g.fillText(`${e.m}, ${e.n.toLowerCase()}`, 74, y);
          g.textAlign = 'right';
          g.fillStyle = '#ffd55e';
          g.fillText(LIFE.k.money(LIFE.market.worth(e.id)), 370, y);
          g.textAlign = 'left';
        });
        g.fillStyle = '#c6dbea';
        g.font = F(16, 600);
        g.fillText('Biting at this hour, and what the shop pays.', 14, 204);
      } else {
        const id = LIFE.market.deal(),
          I = LIFE.bag.ITEMS[id];
        g.fillStyle = '#d2402a';
        g.fillRect(0, 0, 384, 216);
        g.fillStyle = '#ffc72e';
        g.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * 6.2832 + this.ch * 0.1,
            r = i % 2 ? 78 : 96;
          g.lineTo(98 + Math.cos(a) * r, 112 + Math.sin(a) * r);
        }
        g.fill();
        g.fillStyle = '#0b3050';
        g.textAlign = 'center';
        g.font = F(50, 800);
        g.fillText(LIFE.k.money(LIFE.market.price(id)), 98, 122);
        g.font = F(18);
        g.fillText('today only', 98, 148);
        g.fillStyle = '#fff';
        g.textAlign = 'left';
        g.font = F(23);
        const w = I.n.split(' ');
        let l = '',
          y = 78;
        for (const q of w) {
          if (g.measureText(l + q).width > 168) {
            g.fillText(l, 204, y);
            y += 27;
            l = '';
          }
          l += q + ' ';
        }
        g.fillText(l, 204, y);
        g.font = F(16, 600);
        g.fillText('Kedai Haji Salleh. To your door by boat.'.slice(0, 18), 204, y + 34);
        g.fillText('To your door by boat', 204, y + 54);
      }
      this.tt.needsUpdate = true;
    },
    // ---- sleep. How: 'night' until morning, 'nap' for two hours
    sleep(how) {
      const H = LIFE.house,
        { G, TT } = LIFE.k,
        C = LIFE.clock,
        s = LIFE.save.s,
        p = H.at(-6.72, 18.3),
        e = H.at(-5.4, 18.9);
      LIFE.player.lie(p[0], H.Y + 0.74, p[1], H.a, [e[0], H.Y, e[1]]);
      LIFE.player.do('sleep', 2.4, () =>
        TT.dip(() => {
          const h = how == 'nap' ? 2 : (6.5 - s.h + 24) % 24 || 24,
            day = s.day;
          if (how != 'nap') this.light('bedroom', 1);
          C.pass(h);
          C.settle();
          // a short night is not a full night: about seven hours are enough
          const n = LIFE.energy.add(how == 'nap' ? 30 + LIFE.decor.comfort * 2 : Math.min(100, Math.max(12, Math.round(h * 15))));
          LIFE.player.rise();
          LIFE.camera.cut();
          LIFE.emit('slept', how);
          LIFE.k.save();
          const f = C.forecast(s.day);
          G.say(
            how == 'nap' ? `A good nap: +${n} energy` : `Day ${s.day}. ${C.text()}. ${C.name(f[1], 12)} this morning, ${C.name(f[2], 12).toLowerCase()} in the afternoon`,
            6,
          );
          const sum = s.log.filter((e) => e.d == day && !e.s).reduce((k, e) => k + e.c, 0),
            grown = s.log.find((e) => e.d == s.day && e.w == 'Profit share on savings');
          if (how != 'nap' && s.day > day && sum)
            LIFE.phone.note(null, `Yesterday: ${sum > 0 ? `${LIFE.k.money(sum)} more than you spent` : `${LIFE.k.money(-sum)} more spent than earned`}${grown ? `. Your savings grew by ${LIFE.k.money(grown.c)}` : ''}`);
          if (s.day > day && LIFE.bag.off) LIFE.people.later(6, () => G.say(`${LIFE.bag.off} fresh ${LIFE.bag.off == 1 ? 'thing' : 'things'} went off in the night. Use the refrigerator`, 5));
        }),
      );
    },

    step(dt) {
      // eat it while it is hot
      const f = this.fresh;
      if (f) {
        f.t -= dt;
        const q = LIFE.bag.list('bag').find((e) => e.id == f.id);
        if (f.t < 0 || !q) this.fresh = null;
        else if (LIFE.mode == 'foot' && !LIFE.player.job)
          LIFE.interact.offer({ first: 1, label: () => `Eat it now: ${LIFE.bag.ITEMS[f.id].dish ? LIFE.bag.ITEMS[f.id].m : LIFE.bag.ITEMS[f.id].n.toLowerCase()}`.replace('Eat', LIFE.bag.wet(f.id) ? 'Drink' : 'Eat'), use: () => ((this.fresh = null), LIFE.bag.eat('bag', q)) });
      } else if (LIFE.player.st == 'sit' && LIFE.player.seat == 'sofa')
        LIFE.interact.offer({ first: 1, label: () => (this.tv ? 'Switch off the television' : 'Switch on the television'), use: () => this.watch() });
      if (this.tv && LIFE.trade.dark) this.watch(false);
      if (this.fl && (this.sz = (this.sz || 0) - dt) < 0) {
        this.sz = 0.16;
        LIFE.noise(0.2, 3200, 0.018);
      }
      if (this.tv && LIFE.house.inside(LIFE.player.x, LIFE.player.z) && (this.pt = (this.pt || 0) + dt) > 1.4) {
        this.pt = 0;
        this.paint();
      }
    },
    tick(dt, t) {
      if (!this.fr || !LIFE.house.inn.visible) return;
      const open = (g, to, k = 6) => (g.rotation.y += (to - g.rotation.y) * Math.min(1, dt * k)),
        o = LIFE.panel.open;
      open(this.fr[0], o == 'fridge' ? 1.9 : 0);
      open(this.fr[1], 0);
      open(this.wd[0], o == 'wardrobe' ? -1.75 : 0);
      open(this.wd[1], o == 'wardrobe' ? 1.75 : 0);
      this.flame.visible = !!this.fl;
      this.old.visible = !LIFE.save.s.did.rod;
      if (this.fl) this.flame.scale.set(1 + Math.sin(t * 31) * 0.05, 0.8 + Math.sin(t * 23) * 0.25, 1 + Math.cos(t * 27) * 0.05);
      if (this.fl || this.coals) this.over = this.coals ? [6.3, LIFE.house.F + 0.95, 25.35] : [-0.91, LIFE.house.Y + 1.2, 11.42];
      const O = this.over || [0, 0, 0];
      this.hot = Math.max(0, Math.min(1, (this.hot || 0) + (this.fl || this.coals ? dt : -dt * 0.5)));
      this.steam.forEach((s, i) => {
        s.visible = this.hot > 0.05;
        if (!s.visible) return;
        const u = (t * 0.55 + i / 4) % 1;
        s.position.set(O[0] + Math.sin(i * 2 + t) * 0.05, O[1] + u * 0.75, O[2] + Math.cos(i * 3 + t) * 0.04);
        s.scale.setScalar(0.16 + u * 0.4);
        s.material.opacity = this.hot * 0.5 * Math.sin(u * Math.PI);
      });
    },
    // taken away from the stove, to the boat or a menu: nothing is left burning
    mode(m) {
      if (m != 'foot') this.fl = this.coals = 0;
    },
    reset() {
      this.fl = this.coals = 0;
      this.fresh = null;
      if (this.tv) this.watch(false);
    },
  });
}
