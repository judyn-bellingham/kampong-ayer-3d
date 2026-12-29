'use strict';
// People to meet on the walkways. They have their own place and hours, remember you, like some gifts better than others,
// and get friendlier with time. All of them are made up.
{
  const F = {
    nini: { at: 'Bakut Siraja Muda', h: [6.5, 21], room: ['nini', 1.75, 3.2], out: [[9, 11], [16, 18]], p: 330, look: { sh: '#b48ad2', tr: '#a77bc6', scarf: '#8a55a8', sk: '#a87850', skirt: 1 }, like: ['penyaram', 'selurut', 'ambuyat', 'daun'], perk: 'She sends you something from her kitchen every week' },
    kedai: { at: 'Lurong Sikuna', h: [7, 21], room: ['kedai', 2.7, 4.42], out: [[7, 9]], p: 150, look: { sh: '#2f7f7a', tr: '#3b4048', songkok: 1, hair: '#1a1412', sk: '#a8724a', specs: 1 }, like: ['soto', 'kelapa', 'masin'], perk: '10% off in his shop' },
    kopi: { at: 'Saba, Jeti 1', h: [6, 20], p: 130, look: { sh: '#7a4a2a', tr: '#3b3a38', cap: '#5a3822', sk: '#97674a', stache: 1 }, like: ['katok', 'tehsusu', 'ikangoreng'], perk: 'He brings your boat for free' },
    limah: { at: 'Kunyit 7 Lodge', h: [7, 20], room: ['warung', 1.9, 6.42], out: [[7, 9.5]], p: 300, look: { sh: '#d9763a', tr: '#b85a28', scarf: '#f1dcc4', sk: '#a06c48', skirt: 1 }, like: ['ketamcili', 'bakar', 'serai', 'cili'], perk: 'Your dishes sell for 10% more' },
    daud: { at: 'Boat maker', h: [5.5, 17.5], p: 120, look: { sh: '#5b7f8f', tr: '#5a4c3c', hat: '#d8c48c', cone: 1, sk: '#84553a', stache: 1 }, like: ['siakap', 'sembilang', 'nasimasin', 'umpan'], perk: 'Your fish sells for 10% more' },
    galeri: { at: 'Cultural and Tourism Gallery', h: [9, 16.5], room: ['galeri', -2.2, 2.3], out: [[12, 13.5]], p: 290, look: { sh: '#1f7a7a', tr: '#16605f', scarf: '#f3d9a4', sk: '#b98a62', skirt: 1, specs: 1 }, like: ['selurut', 'kitang', 'tehsusu'], perk: 'She pays $0.50 more for each photo' },
    rina: { at: 'Haji Tarif Primary School', h: [7.5, 17], p: 270, look: { sh: '#3f9a7a', tr: '#34866a', scarf: '#e9dcc0', sk: '#b98a62', skirt: 1, specs: 1 }, like: ['penyaram', 'pisang', 'soto'], perk: 'Her quiz pays double' },
    amin: { at: 'Peramu west', h: [12.5, 18.5], p: 260, small: 0.8, look: { sh: '#f2c21c', tr: '#2a4d7c', hair: '#1c1512', sk: '#a06c48' }, like: ['biskut', 'pisang', 'kelapa', 'bola'], perk: 'He digs bait for you every morning' },
  };
  // what they say. Lines with a condition are said only then
  const SAY = {
    nini: ['Sit, sit. You are too thin.', 'When I was a girl we rowed to school. No engines, only arms.', 'A house on stilts is like a person. It needs visitors, or it leans.', ['The smoke from your kitchen smells better every day.', () => LIFE.save.s.know.ambuyat], ['Rain on a tin roof is the best music. Until the bucket is full.', () => LIFE.clock.wet > 0.2]],
    kedai: ['Business is like the tide. It comes, it goes, and it leaves mud.', 'If it floats, I can deliver it.', 'I count the money twice, and the change three times.', ['Umbrellas! Umbrellas! You see, everybody needs one today.', () => LIFE.clock.wet > 0.2], ['A good customer! For you I dust the shelves.', () => LIFE.save.s.last.length]],
    kopi: ['Two passengers, four opinions about my driving.', 'My coffee stays hot from Saba to the city. The passengers don’t.', 'Kapten Potong? Don’t talk to me about Kapten Potong.', ['I saw your boat. Who parks like that? Hah! I’m joking. A little.', () => LIFE.k.G.hull < 90], ['Early bird! The river is all ours at this hour.', () => LIFE.save.s.h < 8]],
    limah: ['Everybody asks for my sambal. I say: more chillies. They never listen.', 'I can hear from the pounding who is cooking next door.', 'A crab that doesn’t pinch isn’t fresh.', ['They tell me you cook with three stars now. We will see about that.', () => LIFE.save.s.tasks.bakar?.done]],
    daud: ['The river gives when it wants to. You can only be there.', 'Before the engine there was the paddle, and before the paddle there was patience.', 'Dark shapes going round and round: that’s a school. Cast in the middle, not beside it.', ['Rain! Now the siakap come up. What are you doing on land?', () => LIFE.clock.wet > 0.2], ['Let go of the line when it pulls. A fish is stronger than a hurry.', () => LIFE.fish.kinds() < 4]],
    galeri: ['The tower has the best view of the village. I never get tired of it.', 'People bring me old photos in biscuit tins. Those are my favourite days.', 'Pigafetta wrote about this village in 1521. Imagine his face.', ['You have a good eye. The visitors stop at your pictures.', () => Object.keys(LIFE.save.s.sent).length > 2]],
    rina: ['Half my class comes to school by boat. The other half is late.', 'They can all swim before they can read. As it should be.', 'Do you know why the houses are so close together? Neighbours are the best fence.', ['Homework in the rain dissolves. That is what they tell me.', () => LIFE.clock.wet > 0.2]],
    amin: ['I can run to the yellow flag in no time at all!', 'Is it true that you have your own boat? Can it do a wheelie?', 'I counted 214 fish today. Then I had to go home.', ['Can I pet your cat? Please? Please?', () => LIFE.cats.list.length], ['Yellow shirt! Like the national team!', () => LIFE.save.s.wear == 'bola']],
  };
  const BYE = ['See you!', 'Go carefully.', 'Come again soon.', 'Mind the gaps in the planks.'],
    pick = (l) => l[(LIFE.rnd() * l.length) | 0],
    turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  LIFE.add('villagers', {
    F,
    all: [],

    // a place to stand behind the jetty of a stop: back metres inland, side metres from the middle of the walkway
    stand(s, back, side = 0.75) {
      if (!LIFE.docking.spot(s)) return null;
      const g = LIFE.ground,
        q = LIFE.k.G.quay(s),
        u = q.u;
      for (let r = back; r < back + 16; r += 0.7)
        for (const e of [side, -side, side * 0.5, -side * 0.5, side + 1.6, -side - 1.6, side + 3, -side - 3]) {
          const x = s.foot[0] - u[0] * r - u[1] * e,
            z = s.foot[2] - u[1] * r + u[0] * e,
            f = g.floor(x, z, 5.2, 0),
            p = { x, z };
          if (!f || f.y < 3 || g.clear(p, 0.3, f.y)) continue;
          return [x, f.y, z, -Math.atan2(u[1], u[0])];
        }
      return null;
    },
    pal(id) {
      return (LIFE.save.s.pals[id] ??= { p: 0, d: 0, g: 0 });
    },
    hearts: (id) => Math.min(5, Math.floor((LIFE.save.s.pals[id]?.p || 0) / 20)),
    good: (id) => LIFE.villagers.hearts(id) >= 3,
    met: (id) => !!LIFE.save.s.pals[id]?.d,
    like(id, n) {
      const q = this.pal(id),
        was = this.hearts(id);
      q.p = Math.max(0, Math.min(100, q.p + n));
      const now = this.hearts(id);
      if (now > was) {
        LIFE.emit('friend', id);
        LIFE.phone.note(null, `${LIFE.people.WHO[id].n} likes you more${now == 3 ? `. ${F[id].perk}` : ''}`);
      }
      LIFE.save.soon();
    },
    name: (id) => LIFE.people.WHO[id].n.replace(/, the Gallery|Kedai /, ''),
    home(id) {
      const v = this.all.find((q) => q.id == id),
        n = this.name(id),
        r = this.room(id);
      if (LIFE.guests.away(id)) {
        const p = LIFE.house.at(LIFE.house.CX, 22.3);
        return { x: p[0], z: p[1], n, foot: 1 };
      }
      if (r) return { ...LIFE.places.door(r), n };
      return v?.p ? { x: v.p[0], z: v.p[2], n, foot: 1 } : null;
    },
    // the building this one is in now, or null when out on the walkway
    room(id) {
      const f = F[id],
        h = LIFE.save.s.h ?? 12;
      return f.room && this.in(id) && !f.out.some(([a, b]) => h >= a && h < b) ? f.room[0] : null;
    },
    // where somebody is standing: [x, y, z, facing]
    at(v) {
      const r = this.room(v.id);
      if (!r) return v.p;
      return (v.q ??= (() => {
        const P = LIFE.places.LIST[r],
          p = P.f.at(F[v.id].room[1], F[v.id].room[2]);
        return [p[0], P.D + 0.02, p[1], P.a + Math.PI / 2];
      })());
    },
    in(id) {
      const [a, b] = F[id].h,
        h = LIFE.save.s.h ?? 12;
      return h >= a && h < b;
    },
    use(k) {
      for (const id in F) k.FOLK['v:' + id] = { ...F[id].look, p: F[id].p };
    },
    ready() {
      const { mkP, G } = LIFE.k;
      for (const id in F) {
        const p = mkP('v:' + id),
          v = { id, p, t: LIFE.rnd() * 9, a: 0 },
          s = G.stops.find((q) => q.n == F[id].at);
        p.root.visible = false;
        if (F[id].small) p.root.scale.setScalar(F[id].small);
        LIFE.group.add(p.root);
        v.p3 = p;
        v.p = s && this.stand(s, 10.5);
        this.all.push(v);
        if (!v.p) continue;
        v.a = v.p[3];
        v.c = v.p;
        v.o = LIFE.interact.thing({ x: v.p[0], y: v.p[1], z: v.p[2], r: 2.1, any: 1, label: () => (v.on && !v.guest ? `Talk to ${this.name(id)}` : null), use: () => this.talk(id) });
      }
      LIFE.on('day', (d) => {
        const s = LIFE.save.s;
        if (this.good('nini') && d % 7 == 0) {
          const id = pick(['penyaram', 'selurut', 'soto']);
          LIFE.market.leave(id, 2);
          LIFE.people.later(12, () => LIFE.people.msg('nini', 'I cooked too much again. Somebody will leave it on your landing.'));
        }
        if (this.good('amin')) {
          LIFE.market.leave('umpan', 2);
          if (!s.did.amin) LIFE.people.later(10, () => LIFE.k.G.say('Amin left some bait on your landing', 4));
          s.did.amin = 1;
        }
      });
    },

    // ---- talking
    talk(id, line) {
      const v = this.all.find((q) => q.id == id),
        q = this.pal(id),
        s = LIFE.save.s,
        first = !q.d;
      this.now = id;
      this.why = null;
      const P = LIFE.player;
      P.a = -Math.atan2(v.c[2] - P.z, v.c[0] - P.x);
      if (!LIFE.photos.on) LIFE.camera.aim(P.a + 0.75, 0.16);
      if (first) {
        q.d = -1;
        LIFE.emit('met', id);
      }
      this.line = line || (first ? HELLO[id] : this.words(id));
      if (q.d != s.day) {
        q.d = s.day;
        this.like(id, first ? 8 : 5);
      }
      this.speak();
      LIFE.panel.show('talk', id);
    },
    words(id) {
      const l = SAY[id].filter((e) => typeof e == 'string' || e[1]()),
        n = l.filter((e) => (e[0].length > 1 ? e[0] : e) !== this.last);
      let e = pick(n);
      const w = n.filter((q) => typeof q != 'string');
      if (w.length && LIFE.rnd() < 0.45) e = pick(w);
      return (this.last = typeof e == 'string' ? e : e[0]);
    },
    speak() {
      const v = this.all.find((q) => q.id == this.now);
      v.say = Math.min(5, 0.9 + this.line.length * 0.035);
      const m = Math.random;
      Math.random = LIFE.rnd;
      LIFE.k.G.babble({ F: { p: F[this.now].p } }, this.line);
      Math.random = m;
    },
    reply(line, stay = 1) {
      this.line = line;
      this.speak();
      if (stay) LIFE.panel.draw();
    },
    // what can be said and done now: [words, what happens, a note on the right]
    options(id) {
      const s = LIFE.save.s,
        q = this.pal(id),
        { G, SV, money } = LIFE.k,
        B = LIFE.bag,
        o = [...LIFE.missions.options(id)];
      const inn = LIFE.places.now,
        W = LIFE.work;
      if (id == 'nini' && inn) {
        if (s.tea != s.day)
          o.push([
            'Shall we have tea?',
            () => {
              s.tea = s.day;
              LIFE.noise(0.6, 1700, 0.04);
              const n = LIFE.energy.add(18);
              this.like('nini', 4);
              LIFE.emit('tea');
              this.reply(`${pick(['With two biscuits. One for now, one for later.', 'Your grandfather took three spoons of sugar. Three!', 'Careful, it’s hot. So. Tell me everything.'])}${n ? ` (+${n} energy)` : ''}`);
            },
          ]);
        o.push(['May I use the loom?', () => (this.hearts('nini') < 2 ? this.reply('That thread is real gold, sayang. Visit me a little more often, then I’ll show you. (2 hearts)') : W.left('loom') < 1 ? this.reply('You wove a piece today already. Good cloth needs a night’s sleep.') : LIFE.bag.count('bag', 'benang') < 2 ? this.reply('Bring two spools of gold thread. Haji Salleh has them. I’ll show you the pattern.') : (LIFE.ui.close(), W.weave()))]);
      }
      if (id == 'kedai') {
        o.push(['What do you have today?', () => LIFE.panel.turn('counter')]);
        if (inn) o.push(['Do you need help in the shop?', () => (W.left('shop') < 1 ? this.reply('You helped me enough for one day. Tomorrow again!') : LIFE.energy.v < 15 ? this.reply('You can hardly stand. Eat something first.') : (LIFE.ui.close(), W.shop())), 'Work']);
      }
      if (id == 'limah' && inn) {
        o.push(['Something to eat, please', () => LIFE.panel.turn('menu')]);
        o.push(['Shall I cook for your guests?', () => (W.left('cook') < 1 ? this.reply('Three dishes a day, no more. I want some praise left for me.') : LIFE.energy.v < 15 ? this.reply('With those tired eyes? You’ll salt the tea.') : (LIFE.ui.close(), W.cook())), 'Work']);
      }
      if (id == 'daud') {
        const l = B.list('bag').filter((e) => B.ITEMS[e.id].fish || ['udang', 'ketam', 'masin'].includes(e.id)),
          c = l.reduce((n, e) => n + LIFE.market.worth(e.id, e.s) * e.n, 0);
        if (c)
          o.push([
            'Buy my catch',
            () => {
              const n = l.reduce((k, e) => k + e.n, 0);
              for (const e of [...l]) (LIFE.trade.sold(e.id, e.n), B.take('bag', e, e.n));
              LIFE.bank.get(Math.round((c * 1.15) / 5) * 5, 'Pak Daud, for fish');
              LIFE.emit('soldfish', n);
              this.reply(`${n} of them! I take the lot. Fresh fish doesn’t wait.`);
            },
            money(Math.round((c * 1.15) / 5) * 5),
          ]);
      }
      if (id == 'limah') {
        const l = B.list('bag').filter((e) => B.ITEMS[e.id].dish && e.s >= 2);
        if (l.length)
          o.push([
            'Taste my cooking, and buy some',
            () => {
              const e = l.sort((a, b) => LIFE.market.worth(b.id, b.s) - LIFE.market.worth(a.id, a.s))[0],
                c = Math.round((LIFE.market.worth(e.id, e.s) * 1.3) / 5) * 5;
              B.take('bag', e, 1);
              LIFE.trade.sold(e.id);
              LIFE.bank.get(c, `Mak Limah, for ${B.ITEMS[e.id].m}`);
              LIFE.emit('soldfood', 1);
              this.reply(e.s == 3 ? 'Hm. Hm! Who taught you this? Don’t say Nini Siti. All right, I’ll buy it.' : 'Not bad. A little more salt. A little more everything. But I’ll buy it.');
            },
          ]);
      }
      if (id == 'galeri') {
        const l = LIFE.photos.all.filter((p) => p.sub && !s.sent[p.sub]).filter((p, i, a) => a.findIndex((e) => e.sub == p.sub) == i);
        if (l.length) o.push([`Here ${l.length == 1 ? 'is a new photo' : `are ${l.length} new photos`} for you`, () => (l.forEach((p) => LIFE.photos.send(p, 1)), this.reply('Oh, these are lovely. Straight onto the wall.')), money(l.length * LIFE.photos.pay())]);
      }
      if (id == 'kopi' && LIFE.docking.tied) {
        const near = LIFE.docking.nearest(),
          c = this.good('kopi') ? 0 : 100;
        if (near && !LIFE.docking.due && LIFE.docking.tied.s !== near) o.push(['Can you fetch my boat?', () => (SV.cash >= c ? (c && LIFE.bank.pay(c, 'Abang Kopi, for bringing the boat'), LIFE.docking.fetch(near, c), this.reply('Give me the key. Is there a key? Never mind.')) : this.reply('With what money, my friend?')), c ? money(c) : 'Free']);
      }
      if (id == 'rina' && s.quiz != s.day) o.push(['Ask me something about the village', () => this.quiz()]);
      if (id == 'amin') o.push(['Race you to the yellow flag and back!', () => (LIFE.ui.close(), LIFE.missions.dash())]);
      if (id != 'amin' && this.hearts(id) >= 2 && !LIFE.guests.why(id)) o.push(['Come and eat at my house!', () => this.reply(LIFE.guests.invite(id))]);
      if (q.g != s.day && B.list('bag').some((e) => this.gift(e.id))) o.push(['I brought you something', () => LIFE.panel.turn('gift', id)]);
      o.push([
        'Goodbye',
        () => {
          this.line = pick(BYE);
          this.speak();
          G.say(`${this.name(id)}: “${this.line}”`, 2);
          LIFE.ui.close();
        },
      ]);
      return o;
    },
    // a fishing rod is not something to give away by a slip of the finger
    gift: (id) => (['food', 'cook', 'gear', 'cat'].includes(LIFE.bag.ITEMS[id].k) && !['joran', 'joran2'].includes(id)) || id == 'basi',
    give(id, e) {
      const q = this.pal(id),
        it = LIFE.bag.ITEMS[e.id],
        liked = F[id].like.includes(e.id),
        n = e.id == 'basi' ? -6 : liked ? 14 + (e.s || 0) * 2 : it.dish || it.hot ? 6 + (e.s || 0) * 2 : it.fish ? 5 : 3;
      LIFE.bag.take('bag', e, 1);
      q.g = LIFE.save.s.day;
      this.like(id, n);
      if (liked && !(LIFE.save.s.likes[id] ??= []).includes(e.id)) LIFE.save.s.likes[id].push(e.id);
      LIFE.emit('gave', id);
      LIFE.noise(0.08, 900, 0.05);
      LIFE.panel.turn('talk', id);
      this.reply(n < 0 ? 'What… is this? Did something die?' : liked ? pick([`${it.m}! How did you know?`, 'My favourite. You remembered.', 'For me? Now I have to share. Or do I?']) : pick(['That is kind of you. Terima kasih.', 'Oh! I can use that.', 'You shouldn’t have. But I’m glad.']));
    },
    // questions with answers that the game itself tells somewhere
    quiz() {
      const s = LIFE.save.s,
        Q = [
          ['What is the dish that you stir until it is clear and sticky?', 'Ambuyat', 'Soto', 'Nasi katok'],
          ['In which year did Pigafetta describe the village?', '1521', '1821', '1921'],
          ['What do you eat ambuyat with?', 'A candas', 'A spoon', 'Your hands'],
          ['When was the mosque with the big golden dome completed?', '1958', '1558', '2008'],
          ['How tall is the tower of the Saleha Bridge?', '157 m', '57 m', '15 m'],
          ['What must everybody wear on a water taxi?', 'A life jacket', 'A songkok', 'Boots'],
          ['What are the houses of Kampong Ayer built on?', 'Stilts', 'Boats', 'Rocks'],
          ['What does “katok” in nasi katok mean?', 'To knock', 'To cook', 'To share'],
          ['When did the gallery open?', '2009', '1909', '1999'],
          ['What does “terima kasih” mean?', 'Thank you', 'Good morning', 'Goodbye'],
        ],
        q = Q[Math.floor(LIFE.clock.hash(s.day, 11) * Q.length)],
        l = [q[1], q[2], q[3]].sort((a, b) => LIFE.clock.hash(a.length + s.day, a.charCodeAt(0)) - LIFE.clock.hash(b.length + s.day, b.charCodeAt(0))),
        pay = this.good('rina') ? 200 : 100;
      this.why = l.map((a) => [
        a,
        () => {
          s.quiz = s.day;
          this.why = null;
          if (a == q[1]) {
            LIFE.bank.get(pay, 'Cikgu Rina’s quiz');
            LIFE.k.G.ding([660, 880, 1100], 0.06);
            this.like('rina', 6);
            LIFE.emit('quiz');
            this.reply('Correct! Ten out of ten. Tell that to my class.');
          } else this.reply(`Not quite. It is “${q[1]}”. Come back tomorrow for another one.`);
        },
      ]);
      this.reply(q[0]);
    },

    // ---- every frame: who is there, and what they do with their hands
    tick(dt, t) {
      const { G, V, pose } = LIFE.k,
        p = LIFE.at || (G.on ? G : V),
        on = G.on && !G.race && !G.tour;
      for (const v of this.all) {
        const r = v.p3.root,
          room = v.p && this.room(v.id),
          c = (v.c = v.p && this.at(v)),
          d = c ? Math.hypot(p.x - c[0], p.z - c[2]) : 999;
        if (v.o && v.r !== room) {
          // gone inside, or out again: a pin that points to them follows
          Object.assign(v.o, { x: c[0], y: c[1], z: c[2] });
          if (v.r !== undefined && LIFE.route.pin?.n == this.name(v.id)) LIFE.route.set(this.home(v.id));
          v.r = room;
          v.a = c[3];
        }
        v.guest = LIFE.guests.away(v.id);
        if (v.guest) {
          v.on = false;
          r.visible = on && LIFE.guests.g.k > 0 && Math.hypot(p.x - LIFE.house.SITE.x, p.z - LIFE.house.SITE.z) < 60;
          if (r.visible) LIFE.guests.pose(v, dt, t);
          continue;
        }
        v.on = on && d < 160 && this.in(v.id) && (!room || LIFE.places.now == room);
        r.visible = v.on;
        if (!v.on || d > 90) continue;
        const near = LIFE.mode == 'foot' && d < 5,
          k = F[v.id].small || 1,
          to = near ? -Math.atan2(p.z - c[2], p.x - c[0]) : c[3] + Math.sin(t * 0.13 + v.t) * 0.9;
        v.a += turn(v.a, to) * Math.min(1, dt * (near ? 5 : 1));
        r.position.set(c[0], c[1] + 0.87 * k, c[2]);
        r.rotation.set(0, v.a, 0);
        v.say = Math.max(0, (v.say || 0) - (G.paused ? 0 : dt));
        const s = v.say > 0,
          hi = near && d > 2.4 && !s,
          m = Math.sin(t * 13 + v.t);
        pose(
          v.p3,
          { l0: 0.04, l1: -0.04, a0: s ? 0.7 + Math.sin(t * 4 + v.t) * 0.4 : hi ? 2.5 : 0.08, a1: s ? 0.4 + Math.cos(t * 3.1) * 0.3 : 0.08, o0: hi ? 0.35 + Math.sin(t * 9) * 0.25 : 0.12, o1: 0.12, sd: Math.sin(t * 1.2 + v.t) * 0.02, ln: s ? 0.03 * m : 0, ht: near ? 0 : Math.sin(t * 0.4 + v.t) * 0.4, hd: s ? m * 0.05 : 0, m: s ? 0.014 + Math.max(0, m) * 0.03 : 0.012 },
          Math.min(1, dt * 8),
        );
      }
    },
  });
  const HELLO = {
    nini: 'There you are! Let me look at you. In a photograph you are taller.',
    kedai: 'Welcome, welcome! Haji Salleh, at your service. You are the one who orders by telephone?',
    kopi: 'So you’re the new taxi on the river! Abang Kopi. If you see a wave, that was me.',
    limah: 'You live in the green house by the water. I know. I know everything. Mak Limah.',
    daud: 'Hm. You walk loudly. The fish have heard you. I’m Daud.',
    galeri: 'Hello! We only know each other from the phone. I’m Lina. Your pictures will hang over there.',
    rina: 'Good day! Cikgu Rina. I teach at the school. Are you good at questions?',
    amin: 'I’m Amin! I’m nine and three quarters! Do you want to race?',
  };
}
