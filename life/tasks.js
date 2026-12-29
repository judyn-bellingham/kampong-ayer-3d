'use strict';
// Small jobs with a reward. The first ones show how to live in the house, and come one after the other.
// From the second day Nini Siti has something new every morning.
{
  const LIST = {
      meal: { n: 'Something warm', d: 'Cook a meal or a drink on your stove', ev: 'cooked', of: 1, pay: 200, next: ['order', 'rod'] },
      order: { n: 'Shop from home', d: 'Order in the Marketplace, then pick up the parcel on your landing', ev: 'parcel', of: 1, pay: 200, next: ['stock', 'sleep', 'meet', 'cat', 'town'] },
      stock: { n: 'A full refrigerator', d: 'Keep four different things in it', ev: 'chilled', of: 4, pay: 200, now: () => new Set(LIFE.bag.list('fridge').map((q) => q.id)).size, next: ['clothes'] },
      sleep: { n: 'A good night', d: 'Sleep in your own bed', ev: 'slept', of: 1, pay: 100, next: ['save', 'sights'] },
      save: { n: 'For a rainy day', d: 'Put $5.00 in your savings, in the Bank app', ev: 'saved', of: 500, pay: 100, now: () => LIFE.save.s.sav, cash: 1 },
      clothes: { n: 'Something else to wear', d: 'Change your clothes at the wardrobe', ev: 'dressed', of: 1, pay: 100 },
      sights: { n: 'On the gallery’s wall', d: 'Photograph the sights and send them to Cik Lina', ev: 'sent', of: 6, pay: 500, now: () => Object.keys(LIFE.save.s.sent).length },
    },
    // the river and the kitchen, one after the other
    FOOD = {
      rod: { n: 'Grandfather’s rod', d: 'Take the old fishing rod from the store room', ev: 'rod', of: 1, pay: 50, next: ['first', 'green'] },
      first: { n: 'Your first fish', d: 'Stand still beside the water with the rod in your bag, and fish', ev: 'caught', of: 1, pay: 200, next: ['bakar', 'crab', 'book'] },
      bakar: { n: 'Over the coals', d: 'Make ikan bakar on the grill beside the veranda. You need a fish, a banana leaf and lemongrass', ev: 'dish', x: 'bakar', of: 1, pay: 300, next: ['ambuyat', 'katok'] },
      ambuyat: { n: 'The dish of Brunei', d: 'Make ambuyat on your stove', ev: 'dish', x: 'ambuyat', of: 1, pay: 300, next: ['kuih'] },
      kuih: { n: 'For Friday', d: 'Bake penyaram for Nini Siti’s guests', ev: 'dish', x: 'penyaram', of: 1, pay: 300 },
      katok: { n: 'A little business', d: 'Sell 4 dishes that you cooked, in the Marketplace', ev: 'soldfood', of: 4, pay: 300 },
      crab: { n: 'What the river leaves', d: 'Lower the crab pot from your landing, and pull it up later', ev: 'crab', of: 1, pay: 200 },
      green: { n: 'Something green', d: 'Water the plants beside your house, and pick from them twice', ev: 'picked', of: 2, pay: 150 },
      book: { n: 'A fisher’s notebook', d: 'Catch 6 different kinds of fish', ev: 'kinds', of: 6, pay: 500, now: () => LIFE.fish.kinds() },
    },
    // people and cats
    FOLK = {
      meet: { n: 'Say hello', d: 'Talk to 3 people in the village. Maps shows where they stand', ev: 'met', of: 3, pay: 200, next: ['jobs', 'stall', 'hearts', 'rooms', 'furnish'] },
      cat: { n: 'A cat of your own', d: 'Feed a stray cat on two days, then take it home', ev: 'adopted', of: 1, pay: 200, next: ['bowls'] },
      bowls: { n: 'Two full bowls', d: 'Fill the food bowl and the water bowl in the kitchen', ev: 'bowls', of: 2, pay: 100, now: () => (LIFE.save.s.bowl.food > 0) + (LIFE.save.s.bowl.water > 0) },
      jobs: { n: 'A helping hand', d: 'Do 3 jobs for people in the village. Ask them if you can help', ev: 'mission', of: 3, pay: 500, now: () => Object.values(LIFE.save.s.mis).filter((m) => m.done).length },
      stall: { n: 'Open for business', d: 'Earn $10.00 at the stall on your platform', ev: 'stall', of: 1000, pay: 300, cash: 1 },
      hearts: { n: 'A good friend', d: 'Reach 3 hearts with somebody. Talk every day, bring gifts, and help', ev: 'friend', of: 3, pay: 300, now: () => Math.max(0, ...Object.keys(LIFE.villagers.F).map((id) => LIFE.villagers.hearts(id))) },
    },
    // the village's rooms, and your own
    ROOMS = {
      rooms: { n: 'Open doors', d: 'Visit Nini Siti’s house, Haji Salleh’s shop, Mak Limah’s warung and the gallery', ev: 'rooms', of: 4, pay: 300, now: () => ['nini', 'kedai', 'warung', 'galeri'].filter((id) => LIFE.save.s.did['in_' + id]).length, next: ['shift', 'weave'] },
      shift: { n: 'An honest day', d: 'Work in the shop or cook at the warung. Ask the owner', ev: 'shift', of: 1, pay: 150 },
      weave: { n: 'A thread of gold', d: 'Weave songket on Nini Siti’s loom. You need 2 hearts and 2 spools of gold thread', ev: 'wove', of: 1, pay: 400 },
      town: { n: 'A trip to town', d: 'Tie up at the Yayasan landing across the river, and visit the shopping complex', ev: 'entered', x: 'yayasan', of: 1, pay: 300 },
      furnish: { n: 'Make it yours', d: 'Put 3 pieces of furniture in your house', ev: 'furnished', of: 3, pay: 300, now: () => LIFE.decor.list.length, next: ['paint', 'host'] },
      paint: { n: 'A fresh colour', d: 'Paint a part of your house', ev: 'painted', of: 1, pay: 200 },
      host: { n: 'Food tastes better together', d: 'Invite a friend with 2 hearts to your house, and serve a meal', ev: 'hosted', of: 1, pay: 400 },
    },
    DAILY = {
      gift: { n: 'A small surprise', d: () => 'Bring somebody in the village a gift', ev: 'gave', of: 1, pay: 150, need: 'meet', t: 'Nobody gets surprises any more. Bring somebody a small gift today, and tell me what they said.' },
      play: { n: 'Time to play', d: () => 'Play with your cat', ev: 'played', of: 1, pay: 100, need: 'cat', t: 'A cat that doesn’t play gets round like a jar. Play with yours today!' },
      fish: { n: 'Fish for the neighbours', d: () => 'Catch 3 fish', ev: 'caught', of: 3, pay: 200, need: 'first', t: 'There are guests at the neighbours’, and no fish in the house. Can you catch three?' },
      stars: { n: 'Show what you can do', d: () => 'Cook a dish with 3 stars', ev: 'stars', of: 1, pay: 250, need: 'bakar', t: 'I told everybody that you cook as well as I do. Make one dish with three stars, so that it’s true.' },
      carry: { n: 'Neighbours need a lift', d: () => 'Carry 4 passengers in your boat', ev: 'carried', of: 4, pay: 200, t: 'Everybody wants to go somewhere today. Can you carry four of them?' },
      trash: { n: 'A clean river', d: () => 'Pick up 5 pieces of rubbish with your boat', ev: 'trash', of: 5, pay: 200, t: 'So much rubbish came down with the tide. Would you fish out five pieces with your boat?' },
      walk: { n: 'Stretch your legs', d: () => 'Walk 600 metres', ev: 'walked', of: 600, pay: 150, m: 1, t: 'You sit too much. Walk 600 metres today, and I’ll know if you didn’t.' },
      visit: { n: 'Say hello for me', d: (x) => `Go ashore at ${x}`, ev: 'ashore', of: 1, pay: 250, x: 1, t: 'My cousin lives near $. Go ashore there and wave from the jetty.' },
      cook: { n: 'Two good meals', d: () => 'Eat 2 meals cooked at home', ev: 'meal', of: 2, pay: 150, t: 'You look thin in that boat. Two proper meals from your own stove today, please.' },
    };

  Object.assign(LIST, FOOD, FOLK, ROOMS);
  LIFE.add('tasks', {
    LIST,
    DAILY,
    // what is open now: [{ id, n, d, p, of, pay }], then what is finished
    open() {
      const s = LIFE.save.s,
        l = [];
      for (const id in s.tasks) if (!s.tasks[id].done) l.push({ id, ...LIST[id], p: this.prog(id), at: id == 'town' ? LIFE.places.door('yayasan') : null });
      if (s.daily && !s.daily.done) {
        const D = DAILY[s.daily.k];
        l.unshift({ id: 'daily', n: D.n, d: D.d(s.daily.x), p: s.daily.p, of: D.of, pay: D.pay, today: 1, m: D.m, at: D.x ? this.jetty(s.daily.x) : null });
      }
      return [...LIFE.missions.open(), ...l];
    },
    // where to go for a visit: the end of a jetty
    jetty(n) {
      const s = LIFE.k.G.stops.find((q) => q.n == n);
      return s && LIFE.docking.spot(s) ? { x: s.foot[0], z: s.foot[2], n } : null;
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
        // games from before there was fishing
        if (s.tasks.meal?.done && !s.tasks.rod) this.give('rod');
        // and from before there were people to talk to
        if (s.tasks.order?.done) (this.give('meet'), this.give('cat'));
        if (s.tasks.meet?.done) (this.give('rooms'), this.give('furnish'));
        if (s.tasks.order?.done) this.give('town');
      });
      LIFE.on('day', (day) => {
        const s = LIFE.save.s;
        if (!s.did.hello) return;
        const ks = Object.keys(DAILY).filter((q) => !DAILY[q].need || s.tasks[DAILY[q].need]?.done),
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
        if (t.done || T.ev != ev || (T.x && v !== T.x)) continue;
        t.p += n;
        if (this.prog(id) < T.of) continue;
        t.done = 1;
        this.pay(T);
        for (const q of T.next || []) this.give(q);
        if (id == 'meal') LIFE.people.later(5, () => LIFE.people.msg('nini', 'I can smell your cooking from across the water! Here is something for groceries.', 'cooked'));
        if (id == 'sleep') LIFE.people.later(14, () => LIFE.people.msg('galeri', `Hello! Nini Siti says you have a good eye. I buy photos of the sights around the river: ${LIFE.k.money(LIFE.photos.pay())} each, and a bonus for the first six.`, 'photo'));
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
    // a new one, with a word from whoever asks
    give(id) {
      const s = LIFE.save.s,
        P = LIFE.people,
        D = LIFE.dishes;
      if (s.tasks[id]) return;
      s.tasks[id] = { p: 0, done: 0 };
      const say = (t, x, q) => P.later(t, () => P.msg('nini', x, q));
      if (id == 'town') say(40, 'If you go to the city, tie up at the Yayasan landing. From between the big buildings you can see the golden dome. And try the cendol!');
      if (id == 'meet') say(22, 'You live here now, so people should know your face. My house has the purple door at Bakut Siraja Muda, Haji Salleh has his shop, and Mak Limah her warung. Maps shows where everybody is. Come and say hello!');
      if (id == 'rod' && s.did.rod) return this.bump('rod');
      if (id == 'rod') say(16, 'Your grandfather’s fishing rod still stands in the store room. He would want you to use it. Take it, sayang.', 'rod');
      if (id == 'bakar') {
        D.learn('bakar');
        say(7, 'You caught one! Now do it properly: lemongrass, a banana leaf, and the grill beside your veranda. That is ikan bakar.', 'bakar');
      }
      if (id == 'ambuyat') {
        D.learn('ambuyat');
        say(7, 'Now you are ready for ambuyat. The shop has ambulung and binjai. The secret is hot water, and an arm that doesn’t stop.');
      }
      if (id == 'kuih') {
        D.learn('penyaram', 'selurut', 'soto');
        say(8, 'Clear and sticky, just right! I wrote down three more for you: penyaram, selurut and soto. I have guests on Friday…', 'kuih');
      }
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
        t = l.find((q) => !q.big);
      if (!t) return 'Nothing at all, sayang. Enjoy the day.';
      return t.today ? `You know what I asked: ${t.d.charAt(0).toLowerCase() + t.d.slice(1)}.` : `See to your own house first. ${t.d}.`;
    },
  });
}
