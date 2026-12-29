'use strict';
// Longer jobs from the people of the village, in steps: find, bring, fish, photograph, deliver, listen.
{
  const M = {
    comot: {
      n: 'Where is Comot?', who: 'amin', from: 0, pay: 300, item: ['bola', 1],
      ask: 'My cat is gone! Comot! He’s grey, and he only listens to fish. Somebody saw him near Saba Tengah. Can you find him? Please?',
      yes: 'Take a fish with you! He never says no to a fish!',
      steps: [{ k: 'cat', at: 'Saba Tengah', t: 'Find Comot near the jetty of Saba Tengah. Take a fish' }, { k: 'talk', who: 'amin', t: 'Tell Amin that Comot is on his way home', say: 'COMOT! He came running before you did! You’re the best grown-up in the whole village. Here, he has two of these.' }],
    },
    round: {
      n: 'Breakfast before it’s cold', who: 'kopi', from: 0, pay: 600,
      ask: 'I promised breakfast to three jetties, and my engine coughs. You have a boat. The food stays hot for five minutes. Will you do it?',
      yes: 'The bags are in your boat. Tie up at each jetty and hand them over. Go, go, go!',
      steps: [{ k: 'round', at: ['Lurong Sikuna', 'Titian houses', 'Saba'], secs: 320, t: 'Tie up at three jetties and hand over breakfast' }, { k: 'talk', who: 'kopi', t: 'Tell Abang Kopi how it went', say: 'All three? Still hot? Then my name lives on. Half of this is yours. All right, all of it.' }],
    },
    big: {
      n: 'The one that got away', who: 'daud', from: 10, pay: 400, item: ['joran2', 1],
      ask: 'Thirty years ago a fish took my best rod. This long. Nobody believes me. Bring me one of three kilos, and I’ll believe it again myself.',
      yes: 'Early, late, or in the rain. And from a boat, if you have one.',
      steps: [{ k: 'fish', kg: 3, t: 'Catch a fish of 3 kg or more' }, { k: 'talk', who: 'daud', t: 'Tell Pak Daud about your fish', say: 'Three kilos! So it’s true, they are still down there. Take this rod. I was keeping it for him, but he won’t come back for me any more.' }],
    },
    stories: {
      n: 'Old stories', who: 'galeri', from: 10, pay: 500,
      ask: 'I collect stories for the gallery, before they are forgotten. Would you ask three people what they remember? Nini Siti, Pak Daud and Haji Salleh.',
      yes: 'Just let them talk. That is the whole secret.',
      steps: [
        {
          k: 'ask', t: 'Ask Nini Siti, Pak Daud and Haji Salleh for a story',
          who: {
            nini: 'A story? When I married, the whole wedding came by boat. The drums were in the first one, the cakes in the last. The last one sank. We ate at midnight, and nobody went home before the sun.',
            daud: 'My father built boats without a plan. He put his hand on the wood and listened. When it was finished he pushed it in the water and said nothing for a whole day. That meant it was good.',
            kedai: 'My grandfather’s shop was a boat. He rowed from house to house with rice and kerosene, and he sang, so people knew he was coming. He sang badly. They bought quickly.',
          },
        },
        { k: 'talk', who: 'galeri', t: 'Bring the stories to Cik Lina', say: 'He sang badly, and they bought quickly! I’ll write it down exactly like that. Thank you. These will still be here when we are not.' },
      ],
    },
    crates: {
      n: 'Overboard', who: 'kedai', from: 15, pay: 800,
      ask: 'A disaster! A wave, a bump, and five crates of my goods went over the side. They float. For now. You have a boat, yes?',
      yes: 'They drifted off below the gallery. They are yellow. Be quick, before Kapten Potong sees them.',
      steps: [{ k: 'crates', n: 5, t: 'Fish 5 yellow crates out of the river with your boat' }, { k: 'talk', who: 'kedai', t: 'Bring the crates to Haji Salleh', say: 'All five! And the biscuits are only a little wet. I will sell them as… river biscuits. Here, you earned this.' }],
    },
    class: {
      n: 'A lesson in pictures', who: 'rina', from: 20, pay: 500,
      ask: 'My class wants to see more than our schoolyard. Could you photograph three places for us? The golden mosque, the Saleha Bridge and the boat maker.',
      yes: 'Thank you! They will ask you a thousand questions about it.',
      steps: [{ k: 'photo', of: ['Omar ‘Ali Saifuddien Mosque', 'Saleha Bridge', 'Boat maker'], t: 'Photograph the golden mosque, the Saleha Bridge and the boat maker' }, { k: 'talk', who: 'rina', t: 'Show Cikgu Rina the photos', say: 'Wonderful! Now six of them want to be photographers, and one wants to be a bridge.' }],
    },
    wager: {
      n: 'Mak Limah’s bet', who: 'limah', from: 20, pay: 700,
      ask: 'I made a bet with Nini Siti. I say that you can’t cook ikan bakar with three stars. She says that you can. Bring me one, and we’ll see who pays.',
      yes: 'Three stars, I said! I know a burnt leaf when I smell one.',
      steps: [{ k: 'give', who: 'limah', l: [['bakar', 1, 3]], t: 'Bring Mak Limah ikan bakar with 3 stars', say: 'Hm. Crisp outside, soft inside… I lost. I LOST! Don’t tell Siti yet, let me enjoy the fish first. Here is your share.' }],
    },
    friday: {
      n: 'Six guests, or twenty', who: 'nini', from: 30, pay: 900,
      ask: 'Friday is coming, and so is everybody. I can cook the rice. Can you bring the rest? Ambuyat, and four penyaram for afterwards.',
      yes: 'Then I can sit down for once. What a strange idea.',
      steps: [{ k: 'give', who: 'nini', l: [['ambuyat', 1, 0], ['penyaram', 4, 0]], t: 'Bring Nini Siti ambuyat and 4 penyaram', say: 'You made all this? With these hands? Your grandfather would have eaten three plates and said it needs salt. That was how he said he was proud.' }],
    },
  };

  const FLAG = [-100.2, 3.2, -276.6]; // where Amin's race turns round, about 100 m from him

  LIFE.add('missions', {
    M,
    get s() {
      return LIFE.save.s.mis;
    },
    step1(id) {
      const m = this.s[id];
      return m && !m.done ? M[id].steps[m.s] : null;
    },
    active() {
      return Object.keys(this.s).filter((id) => !this.s[id].done);
    },
    // as the Tasks app shows them
    open() {
      return this.active().map((id) => {
        const m = this.s[id],
          q = this.step1(id),
          n = this.count(q);
        return { id: 'm' + id, n: M[id].n, d: q.t + (m.t ? `. ${this.left(m)} left` : ''), p: n ? m.p : m.s, of: n || M[id].steps.length, pay: M[id].pay, big: 1, pin: this.pin(id) };
      });
    },
    count: (q) => (q.k == 'round' ? q.at.length : q.k == 'crates' ? q.n : q.k == 'photo' ? q.of.length : q.k == 'ask' ? Object.keys(q.who).length : 0),
    left(m) {
      const s = Math.max(0, Math.ceil(m.t));
      return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
    },
    pin(id) {
      const m = this.s[id],
        q = this.step1(id),
        V = LIFE.villagers,
        stop = (n) => {
          const s = LIFE.k.G.stops.find((e) => e.n == n);
          return s && LIFE.docking.spot(s) ? { x: s.foot[0], z: s.foot[2], n } : null;
        };
      if (q.k == 'talk' || q.k == 'give') return V.home(q.who);
      if (q.k == 'ask') return V.home(Object.keys(q.who).find((w) => !m.x.includes(w)));
      if (q.k == 'cat') return stop(q.at);
      if (q.k == 'round') return stop(q.at.find((n) => !m.x.includes(n)));
      if (q.k == 'photo') {
        const p = LIFE.photos.sights().find((e) => e.n == q.of.find((n) => !m.x.includes(n)));
        return p ? { x: p.x, z: p.z, n: p.n } : null;
      }
      if (q.k == 'crates') {
        const c = this.box.find((b) => b.on);
        return c ? { x: c.x, z: c.z, n: 'A crate' } : null;
      }
      return null;
    },
    // what a villager can be told: a new job, an answer, or something to hand over
    options(who) {
      const V = LIFE.villagers,
        o = [];
      for (const id of this.active()) {
        const q = this.step1(id),
          m = this.s[id];
        if (q.k == 'talk' && q.who == who) o.push([`About “${M[id].n}”`, () => this.finish(id, q.say), '!']);
        if (q.k == 'ask' && q.who[who] && !m.x.includes(who)) o.push(['Do you know a story from the old days?', () => (V.reply(q.who[who]), this.mark(id, who)), '!']);
        if (q.k == 'give' && q.who == who) {
          const ok = q.l.every(([i, n, st]) => LIFE.bag.list('bag').reduce((k, e) => k + (e.id == i && (e.s || 0) >= st ? e.n : 0), 0) >= n);
          o.push([
            ok ? 'Here it is!' : `About “${M[id].n}”`,
            () => {
              if (!ok) return V.reply(q.t.replace(/^Bring (Mak Limah|Nini Siti)/, 'Well? You were going to bring me') + '.');
              for (const [i, n, st] of q.l) {
                let k = n;
                for (const e of [...LIFE.bag.list('bag')]) if (k && e.id == i && (e.s || 0) >= st) k -= LIFE.bag.take('bag', e, k);
              }
              this.finish(id, q.say);
            },
            '!',
          ]);
        }
      }
      for (const id in M)
        if (M[id].who == who && !this.s[id] && V.pal(who).p >= M[id].from && (id != 'friday' || LIFE.dishes.knows('penyaram')) && (id != 'wager' || LIFE.dishes.knows('bakar'))) {
          o.push([
            who == 'amin' ? 'What’s wrong?' : 'Can I help with anything?',
            () => {
              V.why = [
                ['I’ll do it', () => ((V.why = null), this.begin(id), V.reply(M[id].yes))],
                ['Not today', () => ((V.why = null), V.reply('Then another time.'))],
              ];
              V.reply(M[id].ask);
            },
            '!',
          ]);
          break;
        }
      return o;
    },
    begin(id) {
      this.s[id] = { s: 0, p: 0, x: [], t: 0 };
      this.enter(id);
      LIFE.phone.note(null, `New job: ${M[id].n}`);
    },
    enter(id) {
      const m = this.s[id],
        q = this.step1(id);
      Object.assign(m, { p: 0, x: [], t: q.secs || 0 });
      if (q.k == 'photo') for (const n of q.of) if (LIFE.photos.all.some((p) => p.sub == n)) this.mark(id, n, 1);
      if (q.k == 'crates') this.scatter(q.n);
      const p = this.pin(id);
      if (p) LIFE.route.set(p);
      LIFE.save.soon();
      LIFE.emit('tasks');
    },
    // one of several things in a step is done
    mark(id, x, quiet) {
      const m = this.s[id],
        q = this.step1(id);
      if (m.x.includes(x)) return;
      m.x.push(x);
      m.p = m.x.length;
      if (!quiet) LIFE.k.G.ding([660, 880], 0.06);
      if (m.p >= this.count(q)) return this.next(id);
      const p = this.pin(id);
      if (p) LIFE.route.set(p);
      LIFE.save.soon();
      LIFE.emit('tasks');
    },
    next(id) {
      const m = this.s[id];
      m.s++;
      m.t = 0;
      LIFE.phone.note(null, `${M[id].n}: ${this.step1(id).t.charAt(0).toLowerCase() + this.step1(id).t.slice(1)}`);
      this.enter(id);
    },
    fail(id, why) {
      const p = this.pin(id);
      if (p && LIFE.route.pin?.n == p.n) LIFE.route.clear();
      delete this.s[id];
      LIFE.k.G.say(why, 4);
      LIFE.k.G.ding([330, 262], 0.06);
      LIFE.save.soon();
      LIFE.emit('tasks');
    },
    finish(id, say) {
      const m = this.s[id],
        D = M[id],
        V = LIFE.villagers;
      m.done = 1;
      LIFE.bank.get(D.pay, `Job: ${D.n}`);
      // a thing the player already has is worth its price instead
      const it = D.item && LIFE.bag.ITEMS[D.item[0]],
        twice = it?.set && LIFE.save.s.catset[it.id];
      if (twice) LIFE.bank.get(it.c, `Job: ${D.n}`);
      else if (it) LIFE.market.leave(it.id, D.item[1]);
      V.reply(say);
      V.like(D.who, 22);
      LIFE.k.G.ding([523, 659, 784, 1046, 1318], 0.07);
      LIFE.phone.note(null, `Done: ${D.n}. ${LIFE.k.money(D.pay)}${it && !twice ? `, and ${it.n.toLowerCase()} on your landing` : ''}`);
      LIFE.emit('mission', id);
      LIFE.emit('tasks');
      LIFE.save.soon();
    },

    // ---- things in the world
    build() {
      const { T, kit } = LIFE.k,
        H = LIFE.house;
      const g = (this.flag = new T.Group()),
        k = kit(g);
      k.a(H.wood, LIFE.k.cyl(0.03, 0.04, 2.6, 8), '#8d6540', 0, 1.3, 0);
      k.a(H.cloth, LIFE.k.box, '#ffc72e', 0.38, 2.3, 0, 0.72, 0.44, 0.02);
      k.a(H.cloth, LIFE.k.box, '#d2402a', 0.38, 2.3, 0.004, 0.72, 0.1, 0.022);
      k.end();
      g.position.set(FLAG[0] + 1.05, FLAG[1], FLAG[2]);
      this.box = Array.from({ length: 5 }, () => {
        const g = new T.Group(),
          k = kit(g);
        k.b(H.wood, '#e0a92e', 0, -0.25, 0, 0.72, 0.56, 0.72);
        for (const s of [-1, 1]) for (const e of [-1, 1]) k.b(H.wood, '#a8662f', s * 0.33, -0.26, e * 0.33, 0.1, 0.6, 0.1);
        k.b(H.wood, '#d2402a', 0, 0.3, 0, 0.5, 0.02, 0.16);
        k.end();
        g.visible = false;
        return { g, on: 0, x: 0, z: 0 };
      });
    },
    ready() {
      for (const b of this.box) LIFE.group.add(b.g);
      LIFE.group.add(this.flag);
      this.puss = LIFE.cats.make('kelabu');
      this.po = LIFE.interact.thing({
        x: 0, y: -99, z: 0, r: 2, any: 1,
        label: () => 'Coax Comot with a fish',
        use: () => {
          const f = LIFE.dishes.find('@fish', 1);
          if (!f) return LIFE.k.G.say('Comot looks past you. He wants a fish', 3);
          LIFE.player.do('pick', 1.2, () => {
            LIFE.bag.use(f);
            LIFE.cats.meow(1);
            LIFE.k.G.say('Comot eats it in two bites, and trots off home', 3.5);
            this.next('comot');
          });
        },
      });
      const on = (e, k, f) => LIFE.on(e, (v) => this.active().forEach((id) => this.step1(id)?.k == k && f(id, this.step1(id), v)));
      on('landed', 'fish', (id, q, kg) => kg >= q.kg && this.next(id));
      on('photo', 'photo', (id, q, n) => q.of.includes(n) && this.mark(id, n));
      on('ashore', 'round', (id, q, n) => {
        if (!q.at.includes(n) || this.s[id].x.includes(n)) return;
        LIFE.k.G.say('“Breakfast! And it’s hot!”', 2.5);
        this.mark(id, n);
      });
    },
    // crates below the gallery, in open water
    scatter(n) {
      const { room, G } = LIFE.k,
        s = G.stops.find((q) => q.n == 'Cultural and Tourism Gallery');
      this.box.forEach((b, i) => {
        b.on = i < n ? 1 : 0;
        for (let k = 0; k < 60; k++) {
          const a = LIFE.rnd() * 6.28,
            r = 50 + LIFE.rnd() * 170;
          b.x = s.x + Math.cos(a) * r;
          b.z = s.z + Math.sin(a) * r;
          if (room(b.x, b.z) > 5 && LIFE.fishing.wet(b.x, b.z)) break;
        }
      });
    },
    step(dt) {
      const { G } = LIFE.k;
      for (const id of this.active()) {
        const m = this.s[id],
          q = this.step1(id);
        if (m.t > 0 && LIFE.clock.live && (m.t -= dt) <= 0) {
          m.t = 0;
          this.fail(id, 'Too late: the breakfast is cold. Ask Abang Kopi for another try');
          break;
        }
        if (q.k == 'crates') {
          // after loading a game the crates are put out again
          if (!this.box.some((b) => b.on)) this.scatter(q.n - m.p);
          if (LIFE.mode == 'boat')
            for (const b of this.box)
              if (b.on && Math.hypot(b.x - G.x, b.z - G.z) < 4) {
                b.on = 0;
                LIFE.noise(0.12, 420, 0.12);
                G.say(`A crate! ${q.n - m.p - 1 ? `${q.n - m.p - 1} to go` : 'That was the last one'}`, 2.5);
                this.mark(id, 'c' + m.p);
                break;
              }
        }
      }
      if (this.dsh) this.dashing(dt);
    },
    // Amin's foot race: to the flag and back
    dash() {
      const v = LIFE.villagers.all.find((q) => q.id == 'amin');
      this.dsh = { to: { x: FLAG[0], z: FLAG[2], n: 'the yellow flag', foot: 1 }, back: { x: v.p[0], z: v.p[2], n: 'Amin', foot: 1 }, leg: 0, t: 0 };
      LIFE.route.set(this.dsh.to);
      LIFE.k.G.say('To the yellow flag and back! Ready…', 3);
    },
    dashing(dt) {
      const D = this.dsh,
        P = LIFE.player,
        R = LIFE.route,
        { G } = LIFE.k;
      if (LIFE.mode != 'foot' || (D.t > 5 && !LIFE.save.s.pin)) {
        // the pin is cleared on arrival
        const p = D.leg ? D.back : D.to;
        if (LIFE.mode != 'foot' || Math.hypot(P.x - p.x, P.z - p.z) > 8) {
          this.dsh = null;
          return G.say('Amin: “You gave up! I win!”', 3);
        }
        if (!D.leg) {
          D.leg = 1;
          R.set(D.back);
          return G.say('Now back!', 1.5);
        }
        this.dsh = null;
        const won = D.t < D.par;
        if (won) {
          LIFE.villagers.like('amin', 8);
          LIFE.bank.get(100, 'Won a race against Amin');
          G.ding([523, 659, 784, 1046], 0.07);
        }
        LIFE.emit('dash', won);
        return G.say(won ? `${D.t.toFixed(0)} seconds! Amin: “Again! Again!”` : `${D.t.toFixed(0)} seconds. Amin: “I was here ages ago!”`, 4);
      }
      // the clock starts when the way is known; his time is a good running pace
      if (!D.par) {
        if (R.state == 'found') {
          D.par = (R.left * 2) / 4.7 + 4;
          D.t = 0;
          G.ding([880, 880, 1320], 0.07);
          G.say(`Go! Amin needs ${Math.round(D.par)} seconds`, 3);
        } else if (R.state == 'none') {
          this.dsh = null;
          R.clear();
          G.say('Amin: “Oh. There’s no way there on foot.”', 3);
        }
        return;
      }
      D.t += dt;
    },
    tick(dt, t) {
      if (!this.box || !LIFE.k.SV.life) return;
      const { G, waveH } = LIFE.k,
        p = LIFE.at || G;
      for (const b of this.box) {
        b.g.visible = !!b.on && G.on && !!this.active().some((id) => this.step1(id).k == 'crates');
        if (!b.g.visible) continue;
        b.g.position.set(b.x, waveH(b.x, b.z) + 0.05, b.z);
        b.g.rotation.set(Math.sin(t + b.x) * 0.09, b.x, Math.cos(t * 0.8 + b.z) * 0.09);
      }
      const q = this.s.comot && !this.s.comot.done && this.step1('comot').k == 'cat';
      if (q && !this.pp) {
        this.pp = LIFE.villagers.stand(G.stops.find((e) => e.n == this.step1('comot').at), 9, 0.8);
      }
      const on = !!q && !!this.pp && Math.hypot(p.x - this.pp[0], p.z - this.pp[2]) < 90;
      this.puss.root.visible = on;
      Object.assign(this.po, on ? { x: this.pp[0], y: this.pp[1], z: this.pp[2] } : { y: -99 });
      if (on) {
        this.puss.root.position.set(this.pp[0], this.pp[1], this.pp[2]);
        this.puss.root.rotation.y = -Math.atan2(p.z - this.pp[2], p.x - this.pp[0]);
        LIFE.cats.pose(this.puss, 'sit', 0, dt, t);
      }
    },
    line() {
      // a running clock belongs at the top of the screen
      const id = this.active().find((e) => this.s[e].t > 0);
      if (this.dsh?.par) return `Race with Amin · ${Math.max(0, this.dsh.par - this.dsh.t).toFixed(0)} s`;
      if (id) {
        const p = LIFE.route.pin,
          me = LIFE.at || LIFE.k.G;
        return `${p ? `To ${p.n}` : M[id].n} · ${p ? `${Math.round(Math.hypot(p.x - me.x, p.z - me.z) / 10) * 10} m, ` : ''}${this.left(this.s[id])}`;
      }
      if (LIFE.mode == 'boat' && this.active().some((e) => this.step1(e).k == 'crates')) {
        const { G } = LIFE.k,
          d = Math.min(...this.box.filter((b) => b.on).map((b) => Math.hypot(b.x - G.x, b.z - G.z)));
        if (d < 1e4) return `Yellow crate · ${Math.round(d / 5) * 5} m`;
      }
      return null;
    },
    reset() {
      if (this.dsh && LIFE.k?.SV?.life && ['the yellow flag', 'Amin'].includes(LIFE.route.pin?.n)) LIFE.route.clear();
      this.dsh = null;
      for (const b of this.box || []) b.on = 0;
    },
  });
}
