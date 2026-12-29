'use strict';
// Work in the village's own rooms: weaving songket on Nini Siti's loom, a shift in Haji Salleh's shop,
// and cooking for the guests of Mak Limah's warung. Each takes time and energy, and pays by how well it went.
{
  const h = (...a) => LIFE.ui.el(...a),
    GOODS = ['roti', 'telur', 'beras', 'mi', 'susu', 'teh', 'air', 'pisang', 'biskut', 'sardin', 'cili', 'sayur'],
    GUESTS = 5;

  LIFE.add('work', {
    on: null, // a shift in the shop
    // each day one shift in the shop, three dishes in the warung, one piece of cloth
    left(k) {
      const s = LIFE.save.s,
        d = s.jobday.d == s.day ? s.jobday : {};
      return { shop: 1, cook: 3, loom: 1 }[k] - (d[k] || 0);
    },
    count(k) {
      const s = LIFE.save.s;
      if (s.jobday.d != s.day) s.jobday = { d: s.day };
      s.jobday[k] = (s.jobday[k] || 0) + 1;
    },
    // time goes by and it makes tired
    toil(hours, en) {
      LIFE.clock.pass(hours);
      LIFE.clock.settle();
      LIFE.energy.add(-en);
    },

    // ---- the loom
    loomLabel() {
      return LIFE.villagers.hearts('nini') < 2 ? 'Look at the loom' : 'Weave songket';
    },
    weave() {
      const { G } = LIFE.k,
        P = LIFE.places.LIST.nini;
      if (LIFE.villagers.hearts('nini') < 2) return G.say('A loom with gold thread. Nini Siti shows it to good friends (2 hearts)', 4);
      if (this.left('loom') < 1) return G.say('One piece a day is enough for these eyes, says Nini Siti', 3.5);
      if (LIFE.bag.count('bag', 'benang') < 2) return G.say('You need 2 spools of gold thread. Haji Salleh sells them', 4);
      if (LIFE.energy.v < 20) return G.say('You’re too tired for such fine work', 3);
      LIFE.save.s.know.songket = 1;
      LIFE.cooking.begin('songket', { at: P.f.at(-3.05, 3.05), a: P.a - Math.PI / 2, turn: 0.8, done: () => (this.count('loom'), this.toil(2, 8), LIFE.emit('wove')) });
    },

    // ---- the shop: guests say what they want, and it has to be picked from the shelf by heart
    shop() {
      const P = LIFE.places.LIST.kedai;
      LIFE.player.walkTo(...P.f.at(1.0, 2.9), () => {
        LIFE.player.a = P.a - Math.PI / 2;
        LIFE.player.do('serve', 1e9);
        this.on = { n: 0, good: 0, t: 0, k: 'next' };
        LIFE.knack.take({ quit: () => this.stop() });
      });
    },
    ask() {
      const o = this.on,
        l = [...GOODS].sort(() => LIFE.rnd() - 0.5),
        n = Math.min(5, 2 + Math.ceil(o.n / 2));
      o.want = l.slice(0, n);
      o.pile = l.slice(0, 6).sort(() => LIFE.rnd() - 0.5);
      Object.assign(o, { k: 'say', t: 0, got: [], miss: 0, seen: -1 });
    },
    pick(i) {
      const o = this.on,
        id = o.pile[i];
      if (o.k != 'pick' || !id || o.got.includes(id)) return;
      if (o.want.includes(id)) {
        o.got.push(id);
        LIFE.noise(0.1, 900, 0.07);
        if (o.got.length == o.want.length) this.served(o.miss ? 0.5 : 1);
        else this.show();
      } else {
        o.miss++;
        LIFE.noise(0.12, 220, 0.09);
        if (o.miss > 1) this.served(0);
      }
    },
    show() {
      const o = this.on;
      LIFE.knack.choose(o.pile.map((id) => ({ html: LIFE.bag.pic(id), n: LIFE.dishes.name(id), off: o.got.includes(id) })));
    },
    served(v) {
      const o = this.on,
        { G } = LIFE.k;
      o.good += v;
      o.n++;
      o.k = 'thanks';
      o.t = 0;
      o.word = v == 1 ? '“That’s everything. Terima kasih!”' : v ? '“Well, almost what I said.”' : '“That’s not what I asked for…”';
      G.ding(v == 1 ? [784, 988, 1175] : v ? [660, 784] : [330, 262], 0.05);
      LIFE.knack.on.pick = null;
      LIFE.knack.choose(null);
    },
    step(dt) {
      const o = this.on,
        K = LIFE.knack;
      if (!o) return;
      if (!LIFE.places.is('kedai') || LIFE.mode != 'foot') return this.stop();
      o.t += dt;
      const count = `${Math.min(GUESTS, o.n + 1)} of ${GUESTS}`;
      if (o.k == 'next') {
        K.show({ title: 'The next customer', text: 'Listen well, then give them what they asked for', b: '…', count });
        if (o.t > 1.3) this.ask();
      } else if (o.k == 'say') {
        const each = 0.95,
          i = Math.floor(o.t / each);
        if (i >= o.want.length) {
          K.card();
          o.k = 'pick';
          o.t = 0;
          K.on.pick = (n) => this.pick(n);
          return this.show();
        }
        if (o.seen != i) {
          o.seen = i;
          LIFE.k.G.ding([500 + i * 80], 0.04);
          K.card(h('span.pic', { html: LIFE.bag.pic(o.want[i]) }), h('b', null, LIFE.dishes.name(o.want[i])));
        }
        K.show({ title: '“I would like…”', text: 'Remember all of it', b: '…', done: o.t / (each * o.want.length), count });
      } else if (o.k == 'pick') {
        const all = 4 + o.want.length * 2.2;
        K.show({ title: `${o.want.length} things`, text: o.miss ? 'Not that one! One more chance' : 'What did they ask for? In any order', b: '', done: 1 - o.t / all, count });
        if (o.t > all) this.served(0);
      } else if (o.k == 'thanks') {
        K.show({ title: o.word, text: '', b: '…', count: '' });
        if (o.t > 1.3) {
          if (o.n >= GUESTS) return this.paid();
          Object.assign(o, { k: 'next', t: 0.6 });
        }
      }
    },
    paid() {
      const o = this.on,
        c = Math.round((o.good * 80 + (o.good >= GUESTS ? 200 : 0)) / 5) * 5,
        { G, money } = LIFE.k;
      this.stop(1);
      this.count('shop');
      this.toil(1.5, 8);
      if (c) LIFE.bank.get(c, 'Work in the shop');
      LIFE.villagers.like('kedai', 4 + o.good * 2);
      LIFE.emit('shift', c);
      G.ding([523, 659, 784, 1046], 0.07);
      G.say(`${o.good >= GUESTS ? 'Not one mistake!' : c ? 'Thank you for the help.' : 'Oh dear.'} Haji Salleh pays you ${c ? money(c) : 'nothing, but he pats your shoulder'}`, 5);
    },
    stop(ok) {
      if (!this.on) return;
      this.on = null;
      LIFE.player.job = null;
      LIFE.knack.choose(null);
      LIFE.knack.leave();
      if (!ok) LIFE.k.G.say('You put the apron down', 2);
    },

    // ---- the warung: one of the dishes you know, with Mak Limah's ingredients
    cook() {
      const D = LIFE.dishes,
        l = Object.keys(D.DISH).filter((d) => D.knows(d) && !D.DISH[d].craft && !D.DISH[d].makes || d == 'katok'),
        id = l[(LIFE.rnd() * l.length) | 0],
        P = LIFE.places.LIST.warung;
      LIFE.cooking.begin(id, {
        at: P.f.at(1, 6.55),
        dip: 1,
        a: P.a - Math.PI / 2,
        turn: 0.7,
        free: 1,
        done: (st) => {
          const c = [0, 150, 350, 600][st];
          this.count('cook');
          this.toil(0.75, 5);
          LIFE.bank.get(c, 'Cooking at the warung');
          LIFE.villagers.like('limah', 1 + st);
          LIFE.emit('shift', c);
          LIFE.k.G.say(['', '“Hm. The cat will eat it.”', '“Not bad. The guests are happy.”', '“Three stars! In MY kitchen!”'][st] + ` ${LIFE.k.money(c)} for you`, 5);
        },
      });
    },
    // something hot at a table, for a little more than it costs to cook
    MENU: ['soto', 'katok', 'bakar', 'sambaludang', 'tehsusu'],
    COURT: ['katok', 'soto', 'migoreng', 'nasitelur', 'kelapa', 'tehsusu'], // the food court in the city
    price: (id) => (LIFE.bag.ITEMS[id].v ? Math.round((LIFE.bag.ITEMS[id].v * 1.5) / 10) * 10 : { tehsusu: 80, kelapa: 180 }[id] || 160),
    order(id, city) {
      const { G } = LIFE.k,
        I = LIFE.bag.ITEMS[id];
      if (!LIFE.bank.pay(this.price(id), city ? 'Food court' : 'Warung Mak Limah')) return;
      LIFE.ui.close();
      LIFE.player.do(
        'eat',
        2.6,
        () => {
          const n = LIFE.energy.add(I.en);
          G.ding([520, 660], 0.05);
          G.say(`${I.m}: +${n} energy`, 2.5);
          LIFE.emit('dined', id);
          LIFE.save.soon();
        },
        id,
      );
    },
    reset() {
      this.on = null;
    },
  });

  // thread and cloth
  const { P, O, L } = LIFE.bag.draw;
  Object.assign(LIFE.bag.ITEMS, {
    benang: { id: 'benang', n: 'Gold thread', m: 'Benang emas', k: 'craft', c: 250, i: P('M11 8h18v5H11zM11 28h18v5H11z', '#8d6540') + P('M13 13h14v15H13z', '#e9b93a') + L('M13 16h14M13 19h14M13 22h14M13 25h14', '#b98a10', 1.4) + L('M27 24c5 1 6 5 4 9', '#e9b93a', 1.6) },
    songket: { id: 'songket', n: 'Songket cloth', m: 'Kain songket', k: 'craft', v: 1500, i: P('M6 9l24-4 5 22-24 6z', '#8c1d2a') + P('M6 9l24-4 1 4L7 13zM10 29l24-6 1 4-24 6z', '#e9b93a') + [0, 1, 2].map((i) => P(`M${13 + i * 7} ${17 - i}l3 3-2 4-4-3z`, '#e9b93a')).join('') + O(33, 30, 1, '#e9b93a') },
  });
  LIFE.dishes.DISH.songket = {
    craft: 1,
    at: 'loom',
    use: ['benang', 'benang'],
    learn: 'Nini Siti shows you her loom when you have 2 hearts',
    about: 'Cloth with patterns of gold thread, woven one throw of the shuttle at a time. People keep a good piece for life.',
    steps: [
      { k: 'flip', t: 'Throw the shuttle when the threads are open', n: 5, v: 0.72, b: 'Throw', w: ['Straight!', 'Nearly', 'Too late', 'Too early'] },
      { k: 'stir', t: 'Beat the cloth firm, evenly', s: 6, b: 'Beat' },
      { k: 'flip', t: 'Lay in the gold thread', n: 4, v: 0.9, b: 'Lay in', w: ['Beautiful!', 'Nearly', 'Too late', 'Too early'] },
    ],
  };
}
