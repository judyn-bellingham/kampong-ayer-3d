'use strict';
// Small jobs with a reward. The first ones show how to live in the house, and come one after the other.
// From the second day Nini Siti has something new every morning.
{
  const LIST = {
      meal: { n: 'Something warm', d: 'Cook a meal or a drink on your stove', ev: 'cooked', of: 1, pay: 200, next: ['order'] },
      order: { n: 'Shop from home', d: 'Order in the Marketplace, then pick up the parcel on your landing', ev: 'parcel', of: 1, pay: 200, next: ['stock', 'sleep'] },
      stock: { n: 'A full refrigerator', d: 'Keep four different things in it', ev: 'chilled', of: 4, pay: 200, now: () => new Set(LIFE.bag.list('fridge').map((q) => q.id)).size, next: ['clothes'] },
      sleep: { n: 'A good night', d: 'Sleep in your own bed', ev: 'slept', of: 1, pay: 100, next: ['save', 'sights'] },
      save: { n: 'For a rainy day', d: 'Put $5.00 in your savings, in the Bank app', ev: 'saved', of: 500, pay: 100, now: () => LIFE.save.s.sav, cash: 1 },
      clothes: { n: 'Something else to wear', d: 'Change your clothes at the wardrobe', ev: 'dressed', of: 1, pay: 100 },
      sights: { n: 'On the gallery’s wall', d: 'Photograph the sights and send them to Cik Lina', ev: 'sent', of: 6, pay: 500, now: () => Object.keys(LIFE.save.s.sent).length },
    },
    DAILY = {
      carry: { n: 'Neighbours need a lift', d: () => 'Carry 4 passengers in your boat', ev: 'carried', of: 4, pay: 200, t: 'Everybody wants to go somewhere today. Can you carry four of them?' },
      trash: { n: 'A clean river', d: () => 'Pick up 5 pieces of rubbish with your boat', ev: 'trash', of: 5, pay: 200, t: 'So much rubbish came down with the tide. Would you fish out five pieces with your boat?' },
      walk: { n: 'Stretch your legs', d: () => 'Walk 600 metres', ev: 'walked', of: 600, pay: 150, m: 1, t: 'You sit too much. Walk 600 metres today, and I’ll know if you didn’t.' },
      visit: { n: 'Say hello for me', d: (x) => `Go ashore at ${x}`, ev: 'ashore', of: 1, pay: 250, x: 1, t: 'My cousin lives near $. Go ashore there and wave from the jetty.' },
      cook: { n: 'Two good meals', d: () => 'Eat 2 meals cooked at home', ev: 'meal', of: 2, pay: 150, t: 'You look thin in that boat. Two proper meals from your own stove today, please.' },
    };

  LIFE.add('tasks', {
    LIST,
    DAILY,
    // what is open now: [{ id, n, d, p, of, pay }], then what is finished
    open() {
      const s = LIFE.save.s,
        l = [];
      for (const id in s.tasks) if (!s.tasks[id].done) l.push({ id, ...LIST[id], p: this.prog(id) });
      if (s.daily && !s.daily.done) {
        const D = DAILY[s.daily.k];
        l.unshift({ id: 'daily', n: D.n, d: D.d(s.daily.x), p: s.daily.p, of: D.of, pay: D.pay, today: 1, m: D.m, x: s.daily.x });
      }
      return l;
    },
    done() {
      const s = LIFE.save.s;
      return Object.keys(s.tasks).filter((id) => s.tasks[id].done).map((id) => LIST[id]);
    },
    prog(id) {
      const T = LIST[id];
      return Math.min(T.of, T.now ? T.now() : LIFE.save.s.tasks[id].p);
    },
    ready() {
      const evs = new Set([...Object.values(LIST), ...Object.values(DAILY)].map((t) => t.ev));
      for (const e of evs) LIFE.on(e, (v) => this.bump(e, v));
      LIFE.on('home', () => {
        const s = LIFE.save.s;
        if (!Object.keys(s.tasks).length) s.tasks.meal = { p: 0, done: 0 };
      });
      LIFE.on('day', (day) => {
        const s = LIFE.save.s;
        if (!s.did.hello) return;
        const ks = Object.keys(DAILY),
          k = ks[Math.floor(LIFE.clock.hash(day, s.id % 7919) * ks.length)],
          st = LIFE.k.G.stops.filter((q) => LIFE.docking.spot(q)),
          x = DAILY[k].x ? st[Math.floor(LIFE.clock.hash(day, 77) * st.length)].n : '';
        s.daily = { k, day, p: 0, done: 0, x };
        LIFE.people.later(9, () => s.daily?.day == day && LIFE.people.msg('nini', DAILY[k].t.replace('$', x), 'job'));
      });
    },
    bump(ev, v = 1) {
      const s = LIFE.save.s,
        n = typeof v == 'number' ? v : 1;
      for (const id in s.tasks) {
        const t = s.tasks[id],
          T = LIST[id];
        if (t.done || T.ev != ev) continue;
        t.p += n;
        if (this.prog(id) < T.of) continue;
        t.done = 1;
        this.pay(T);
        for (const q of T.next || []) s.tasks[q] ??= { p: 0, done: 0 };
        if (id == 'meal') LIFE.people.later(5, () => LIFE.people.msg('nini', 'I can smell your cooking from across the water! Here is something for groceries.', 'cooked'));
        if (id == 'sleep') LIFE.people.later(14, () => LIFE.people.msg('galeri', `Hello! Nini Siti says you have a good eye. I buy photos of the sights around the river: ${LIFE.k.money(LIFE.photos.PAY)} each, and a bonus for the first six.`, 'photo'));
        // a task that was already finished when it opened
        for (const q of T.next || []) if (LIST[q].now && !s.tasks[q].done && LIST[q].now() >= LIST[q].of) this.bump(LIST[q].ev, 0);
      }
      const D = s.daily && DAILY[s.daily.k];
      if (D && !s.daily.done && D.ev == ev && (!D.x || v === s.daily.x)) {
        s.daily.p += n;
        if (s.daily.p >= D.of) {
          s.daily.done = 1;
          this.pay(D);
        }
      }
      LIFE.save.soon();
      LIFE.emit('tasks');
    },
    pay(T) {
      const { G, money } = LIFE.k;
      LIFE.bank.get(T.pay, `Task: ${T.n}`);
      G.ding([523, 659, 784, 1046], 0.07);
      LIFE.phone.note(null, `Done: ${T.n}. ${money(T.pay)} for you`);
    },
    // what Nini says when asked
    hint() {
      const l = this.open(),
        t = l[0];
      if (!t) return 'Nothing at all, sayang. Enjoy the day.';
      return t.today ? `You know what I asked: ${t.d.charAt(0).toLowerCase() + t.d.slice(1)}.` : `See to your own house first. ${t.d}.`;
    },
  });
}
