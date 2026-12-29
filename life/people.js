'use strict';
// The people in the player's phone: who they are, what they write, and what they can do when called.
{
  const WHO = {
    nini: { n: 'Nini Siti', s: 'Your grandmother', f: { sk: '#a87850', scarf: '#8a55a8', bg: '#e9d9f3' } },
    kopi: { n: 'Abang Kopi', s: 'Water taxi driver', f: { sk: '#97674a', cap: '#7a4a2a', bg: '#f0dcc2', stache: 1 } },
    kedai: { n: 'Kedai Haji Salleh', s: 'The shop that delivers by boat', f: { sk: '#a8724a', songkok: 1, specs: 1, bg: '#cfe8d8' } },
    bengkel: { n: 'Boat workshop', s: 'Repairs', f: { sk: '#84553a', cap: '#d2672a', bg: '#fbdcc4', stache: 1 } },
    galeri: { n: 'Cik Lina, the Gallery', s: 'Buys photos of the village', f: { sk: '#b98a62', scarf: '#1f7a7a', specs: 1, bg: '#f7e3b0' } },
    limah: { n: 'Mak Limah', s: 'The best cook of the village, she says', f: { sk: '#a06c48', scarf: '#f1dcc4', bg: '#f7cfae' } },
    daud: { n: 'Pak Daud', s: 'Fisher', f: { sk: '#84553a', cap: '#d8c48c', bg: '#c8dde6', stache: 1 } },
    rina: { n: 'Cikgu Rina', s: 'Teacher', f: { sk: '#b98a62', scarf: '#e9dcc0', specs: 1, bg: '#bfe3d3' } },
    amin: { n: 'Amin', s: 'Nine and three quarters', no: 1, f: { sk: '#a06c48', hair: '#1c1512', bg: '#fbe48c' } },
    bank: { n: 'Your bank', s: 'Notices', f: null },
  };
  const pick = (l) => l[(LIFE.rnd() * l.length) | 0],
    money = (c) => LIFE.k.money(c);

  LIFE.add('people', {
    WHO,
    get REPLY() {
      return REPLY;
    },
    soon: [],

    // a small portrait with the same big round eyes as the figures in the game
    face(id) {
      const f = WHO[id].f;
      if (!f) return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="#ffc72e"/><path d="M8 20 24 9l16 11v3H8zM11 26h5v10h-5zm10.500 0h5v10h-5zM32 26h5v10h-5zM8 38h32v3H8z" fill="#0b3050"/></svg>';
      let s = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${f.bg}"/>`;
      s += `<path d="M8 50c1-10 8-13 16-13s15 3 16 13z" fill="${f.scarf || (f.songkok ? '#2f7f7a' : f.hair ? '#f2c21c' : '#3d6fa8')}"/>`;
      if (f.scarf) s += `<path d="M24 5c11 0 16 8 16 18 0 9-4 18-16 20C12 41 8 32 8 23 8 13 13 5 24 5z" fill="${f.scarf}"/>`;
      s += `<ellipse cx="24" cy="25" rx="${f.scarf ? 11.5 : 13}" ry="13.500" fill="${f.sk}"/>`;
      if (f.cap) s += `<path d="M10 21c0-10 6-14 14-14s14 4 14 14c-9-3-19-3-28 0z" fill="${f.cap}"/><path d="M12 20c8-3 17-3 26 0l4 3c-10-3-20-3-30-1z" fill="${f.cap}" stroke="#0003"/>`;
      if (f.hair) s += `<path d="M10 24c-1-12 6-17 14-17s15 5 14 17c-2-5-4-7-7-8-5 2-10 2-14 0-3 1-5 3-7 8z" fill="${f.hair}"/>`;
      if (f.songkok) s += '<path d="M11 18l1-11h24l1 11c-9-3-17-3-26 0z" fill="#17151a"/>';
      for (const x of [19, 29]) s += `<ellipse cx="${x}" cy="24" rx="3.800" ry="4.200" fill="#fff"/><circle cx="${x}" cy="24.500" r="1.900" fill="#16110f"/>${f.specs ? `<circle cx="${x}" cy="24" r="5" fill="none" stroke="#20242a" stroke-width="1.200"/>` : ''}`;
      if (f.stache) s += '<path d="M17 31c3-3 5-2 7-1 2-1 4-2 7 1-3 2-5 1-7 0-2 1-4 2-7 0z" fill="#1d1512"/>';
      return s + '<path d="M20 34c2 2 6 2 8 0" fill="none" stroke="#6a2a1c" stroke-width="1.600" stroke-linecap="round"/></svg>';
    },

    // is this number in the phone? Amin has none, and some people give theirs only once you have met
    known: (id) => !WHO[id].no && (!['limah', 'daud', 'rina'].includes(id) || LIFE.villagers.met(id)),

    // where somebody is at this hour, in a few words
    now(id) {
      const V = LIFE.villagers,
        F = V.F[id],
        C = LIFE.clock;
      if (!F) return id == 'bengkel' ? 'Always open' : '';
      if (LIFE.guests.away(id)) return 'At your house';
      const r = V.in(id) && V.room(id);
      return !V.in(id) ? `Asleep or at home. Out from ${C.text(F.h[0])}` : r ? `At ${LIFE.places.LIST[r].n} until ${C.text(F.h[1])}` : `Out on the walkway until ${C.text(F.h[1])}`;
    },

    // ---- messages
    msg(w, t, q = '') {
      const s = LIFE.save.s;
      s.msgs.push({ w, t, d: s.day, h: s.h ?? 0, me: 0, u: 1, q });
      if (s.msgs.length > 80) s.msgs.shift();
      LIFE.save.soon();
      LIFE.emit('message', w);
      LIFE.phone.note(w, t);
    },
    thread: (w) => LIFE.save.s.msgs.filter((m) => m.w == w),
    unread(w) {
      return LIFE.save.s.msgs.reduce((n, m) => n + (m.u && (!w || m.w == w) ? 1 : 0), 0);
    },
    read(w) {
      for (const m of LIFE.save.s.msgs) if (m.w == w) m.u = 0;
      LIFE.phone.badge();
    },
    // what can be answered to the last message
    answers(w) {
      const l = this.thread(w),
        m = l[l.length - 1];
      return m && !m.me && REPLY[m.q] ? REPLY[m.q] : [];
    },
    answer(w, r) {
      const s = LIFE.save.s;
      s.msgs.push({ w, t: r[0], d: s.day, h: s.h ?? 0, me: 1, u: 0, q: '' });
      LIFE.save.soon();
      this.later(1.6, r[1]);
    },
    later(t, f) {
      this.soon.push({ t, f });
    },
    step(dt) {
      if (!this.soon.length) return;
      for (const e of this.soon) e.t -= dt;
      const l = this.soon.filter((e) => e.t <= 0);
      this.soon = this.soon.filter((e) => e.t > 0);
      for (const e of l) e.f();
    },
    reset() {
      this.soon = [];
      const { SV, G } = LIFE.k || {};
      if (!SV?.life?.fix) return;
      // the workshop was paid, and then the game was left: the work gets done anyway
      SV.life.fix = 0;
      G.hull = SV.hull = 100;
    },

    ready() {
      LIFE.on('home', () => {
        const s = LIFE.save.s;
        if (s.did.hello) return;
        s.did.hello = 1;
        this.later(3.5, () => this.msg('nini', 'Welcome home, sayang! I put eggs, milk and water in your refrigerator, and rice, noodles and tea on the shelf in the store room. Cook yourself something warm.', 'hello'));
      });
      LIFE.on('day', (day) => {
        const C = LIFE.clock,
          f = C.forecast(day),
          wet = f.findIndex((k, i) => i > 0 && C.KIND[k].wet);
        if (wet > 0 && !LIFE.bag.have('payung') && LIFE.save.s.did.hello)
          this.later(4, () => this.msg('nini', `${C.name(f[wet], 12)} this ${C.PARTS[wet].toLowerCase()}, they say. Do you own an umbrella? The shop has them.`));
      });
    },

    // ---- calls. Each person has a few things they can do; go() returns what they say
    calls(id) {
      const { G, SV } = LIFE.k,
        s = LIFE.save.s,
        C = LIFE.clock,
        near = LIFE.docking.nearest(),
        V = LIFE.villagers,
        F = V.F[id],
        usual = s.last.filter((q) => !LIFE.market.owned(q.id)),
        // everyone who stands somewhere in the village can be asked where
        where = {
          n: 'Ask where to find them',
          go: () => {
            const p = V.home(id);
            LIFE.route.set(p);
            return `${pick(['I put a pin on your map.', 'Follow the pin on your map.'])} I’m there from ${C.text(F.h[0])} to ${C.text(F.h[1])}${V.in(id) ? '' : ', so not right now'}.`;
          },
        };
      const l = {
        nini: () => [
          {
            n: 'Ask about tomorrow’s weather',
            go: () => {
              const f = C.forecast(s.day + 1).map((k) => C.name(k, 12).toLowerCase());
              return `Tomorrow? ${f[1]} in the morning, ${f[2]} in the afternoon, ${f[3]} in the evening. My knees agree.`.replace(/\? (.)/, (m, c) => '? ' + c.toUpperCase());
            },
          },
          { n: 'Ask if she needs anything', go: () => LIFE.tasks.hint() },
          {
            n: 'Just say hello',
            go: () => {
              if (s.wrote.call == s.day) return 'You called already today, sayang! Go outside and get some air.';
              s.wrote.call = s.day;
              const n = LIFE.energy.add(4);
              return pick(['Have you eaten? You always sound hungry.', 'Your grandfather built the bench on that veranda himself. Sit on it sometimes.', 'The river was full of otters this morning. Come and see me soon.']) + (n ? ` (+${n} energy)` : '');
            },
          },
        ],
        kopi: () => [
          {
            n: 'Bring my boat to me',
            r: '$2.00',
            off: !LIFE.out ? 'You’re in it' : !near ? 'No jetty near you' : LIFE.docking.due ? 'It is on its way' : LIFE.docking.tied?.s === near ? 'It is already here' : SV.cash < 200 ? 'You need $2.00' : '',
            go: () => {
              LIFE.bank.pay(200, 'Abang Kopi, for bringing the boat');
              LIFE.docking.fetch(near, 200);
              return `On my way. I’ll leave her at ${near.own ? 'your landing' : near.n}. Don’t swim, just wait there.`;
            },
          },
          {
            n: 'Take me home',
            r: money(LIFE.docking.fare()),
            off: !LIFE.out ? 'You’re in your boat' : LIFE.places.now ? 'Come outside first' : LIFE.docking.fare() < 0 ? 'You are nearly there' : !near ? 'No jetty near you' : LIFE.missions.dsh ? 'You are in the middle of a race!' : SV.cash < LIFE.docking.fare() ? 'Not enough money' : '',
            go: () => {
              LIFE.docking.ride();
              return 'Hop in. Mind your head.';
            },
          },
          {
            n: 'Ask where my boat is',
            off: LIFE.out ? '' : 'You’re in it',
            go: () => {
              LIFE.route.set({ x: G.x, z: G.z, n: 'Your boat' });
              const t = LIFE.docking.tied?.s;
              return t ? `She’s tied up at ${t.own ? 'your own landing' : t.n}. I put a pin on your map.` : 'I see her drifting out there. I put a pin on your map.';
            },
          },
        ],
        kedai: () => [
          {
            n: 'Ask about my order',
            off: s.orders.length || s.parcel.length ? '' : 'Nothing ordered',
            go: () => (s.parcel.length ? 'It’s on your landing. Fetch it before the chickens do!' : `The boat gets to you at ${LIFE.market.when(s.orders[0].at)}.`),
          },
          {
            n: 'Order the usual',
            r: usual.length ? money(LIFE.market.total(usual)) : '',
            off: !usual.length ? 'You have not ordered yet' : s.orders.length > 4 ? 'Five orders are on their way already' : SV.cash < LIFE.market.total(usual) ? 'Not enough money' : '',
            go: () => {
              LIFE.market.order(usual.map((q) => ({ ...q })));
              return `Same as last time: ${LIFE.market.words(usual)}. It’ll be with you at ${LIFE.market.when(s.orders[s.orders.length - 1].at)}.`;
            },
          },
        ],
        bengkel: () => {
          const c = G.fixCost() + 200;
          return [
            {
              n: 'Repair my boat where it lies',
              r: G.hull > 98.5 ? '' : money(c),
              off: !LIFE.out ? 'Step ashore first' : s.fix ? 'They’re on their way' : G.hull > 98.5 ? 'Nothing to fix' : SV.cash < c ? 'Not enough money' : '',
              go: () => {
                LIFE.bank.pay(c, 'Boat workshop, repair at the jetty');
                s.fix = 1;
                this.later(25, () => {
                  if (!s.fix) return;
                  s.fix = 0;
                  G.hull = SV.hull = 100;
                  G.showScars();
                  LIFE.k.save();
                  this.msg('bengkel', 'Done! New planks, fresh paint. Try to miss the houses next time.');
                });
                return 'I’ll send a boy with a hammer. Half an hour.';
              },
            },
            { n: 'Ask how my boat is', go: () => (G.hull > 98.5 ? 'Good as new, from what I hear.' : `About ${Math.round(G.hull)} percent boat, the rest is holes.`) },
          ];
        },
        galeri: () => [
          {
            n: 'Ask which photos she needs',
            go: () => {
              const l = LIFE.photos.wanted();
              if (!l.length) return 'You sent me every one of them. The wall is full. Thank you!';
              LIFE.route.set({ x: l[0].x, z: l[0].z, n: l[0].n });
              return `I still need ${l.length}. The closest to you is ${l[0].n}, so I sent you a pin. I pay ${money(LIFE.photos.pay())} for each one.`;
            },
          },
        ],
        limah: () => [
          {
            n: 'Ask what sells well today',
            go: () => {
              const l = Object.keys(LIFE.dishes.DISH).filter((d) => LIFE.dishes.knows(d) && !LIFE.dishes.DISH[d].craft),
                e = l.sort((a, b) => LIFE.trade.swing(b) - LIFE.trade.swing(a))[0];
              return e ? `Today everybody wants ${LIFE.bag.ITEMS[e].m.toLowerCase()}. ${money(LIFE.market.worth(e, 2))} they pay for it! Mine is better, of course.` : 'What sells well? Good food. Learn to cook some first.';
            },
          },
        ],
        daud: () => [
          {
            n: 'Ask what bites now',
            go: () => {
              const n = {};
              for (let i = 0; i < 400; i++) {
                const f = LIFE.fish.roll({ near: i % 2 == 0, boat: i % 3 == 0, bait: true, shoal: false });
                n[f] = (n[f] || 0) + 1;
              }
              const t = Object.keys(n).filter((f) => LIFE.fish.FISH[f]?.v).sort((a, b) => n[b] * LIFE.fish.FISH[b].v - n[a] * LIFE.fish.FISH[a].v).slice(0, 2).map((f) => LIFE.fish.FISH[f].m.toLowerCase());
              return `Hm. ${t[0].charAt(0).toUpperCase() + t[0].slice(1)}, I would say. Perhaps ${t[1]}. Ask again when the sun has moved.`;
            },
          },
        ],
        rina: () => [],
        bank: () => [],
      }[id]();
      if (!F) return l;
      const no = LIFE.guests.why(id);
      return [...l, { n: 'Invite to a meal at my house', off: no, go: () => LIFE.guests.invite(id) }, where];
    },
  });

  const say = (w, t, q) => LIFE.people.msg(w, t, q),
    REPLY = {
      hello: [
        ['Terima kasih, Nini!', () => say('nini', 'Sama-sama. The stove is in the kitchen, near the window. You need ingredients in the house, that’s all.')],
        ['What should I do first?', () => say('nini', 'Eat, then order what you need from the Marketplace. The shop’s boat leaves it on your landing. Look in Tasks if you forget.')],
      ],
      cooked: [
        ['Come and eat with me', () => say('nini', 'With my knees on those stairs? Eat it while it’s hot. I’ll come on Friday.')],
        ['It was only a little burnt', () => say('nini', 'Then you’re family.')],
      ],
      job: [
        ['I’ll do it today', () => say('nini', 'Good. It counts until midnight.')],
        ['Maybe tomorrow', () => say('nini', 'Then tomorrow I’ll have something else.')],
      ],
      rod: [
        ['I’ll take good care of it', () => say('nini', 'He caught a siakap as long as my arm with it. Early in the morning, or when it rained.')],
        ['Where are the fish?', () => say('nini', 'Look for dark shapes that go round and round near the surface. Cast right in the middle. After sunset you get catfish.')],
      ],
      bakar: [
        ['Where do I get a banana leaf?', () => say('nini', 'From the plant beside your house, if you water it! Or from the shop, if you’re in a hurry.')],
        ['Terima kasih, Nini', () => say('nini', 'Turn it before the leaf burns. Then turn it again.')],
      ],
      kuih: [
        ['Penyaram is on its way', () => say('nini', 'With a crisp rim, please. Mak Limah always looks at the rim.')],
        ['How many guests?', () => say('nini', 'You know how it is. Six are invited, so twenty will come.')],
      ],
      cat: [
        ['What does it eat?', () => say('nini', 'Fish, what else. Or cat food from the shop. Feed it on two days, and it will follow you home.')],
        ['I already have a grandmother to look after', () => say('nini', 'Then you know how it’s done.')],
      ],
      photo: [
        ['Which ones?', () => say('galeri', 'The mosques, the bridges, the old Custom House, the boat maker, and so on. Take the picture with your phone, from land or from your boat, then send it to me from the Camera app.')],
      ],
    };
}
