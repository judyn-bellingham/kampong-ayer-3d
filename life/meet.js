'use strict';
// Panels for living things and for business: talking to people, giving gifts, the shop's counter, cats, and your own stall.
{
  const h = (...a) => LIFE.ui.el(...a),
    I = () => LIFE.bag.ITEMS,
    N = LIFE.panel,
    HEART = (on) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17C4 12.500 2 9.500 2 6.500 2 2.500 7.500 1.500 10 5.500c2.500-4 8-3 8 1 0 3-2 6-8 10.500z" fill="${on ? '#ff6b5e' : '#0b305080'}"/></svg>`,
    bar = (n, v, c) => h('div.bar', null, h('span', null, n), h('i', { style: `--p:${Math.max(0, Math.min(1, v / 100))};--c:${v < 25 ? '#ff6b5e' : c}`, role: 'img', 'aria-label': `${n} ${Math.round(v)} percent` })),
    row = (key, name, small, f, right, off) => h('button.row' + (off ? '.poor' : ''), { 'data-key': key, disabled: !!off, onclick: f }, h('span.txt', null, h('b', null, name), small ? h('small', null, small) : null), right ? h('span.gain', null, right) : null),
    catfood = () => LIFE.bag.list('bag').find((q) => q.id == 'makanan') || LIFE.bag.list('bag').find((q) => I()[q.id].fish);

  Object.assign(N.TITLE, {
    talk: (id) => LIFE.villagers.name(id),
    gift: (id) => `Something for ${LIFE.villagers.name(id)}`,
    counter: (a) => (a == 'city' ? 'Pasar raya' : a == 'wear' ? 'Clothes shop' : 'Kedai Haji Salleh'),
    cat: (o) => (o.c ? o.c.n : LIFE.cats.COATS[o.id].n.replace(' with patches', '') + ' cat'),
    stall: 'Your stall',
    read: (o) => o.title,
    picture: (i) => (LIFE.save.s.sent[LIFE.k.places[i].n] ? LIFE.k.places[i].n : 'An empty frame'),
    menu: (c) => (c ? 'Food court' : 'Today at the warung'),
  });
  Object.assign(N, {
    // ---- talking to somebody
    talk() {
      const V = LIFE.villagers,
        id = V.now,
        l = V.why || V.options(id),
        k = V.hearts(id);
      return [
        h('div.who', null, h('span.face', { html: LIFE.people.face(id) }), h('div.said', null, h('p.it', { role: 'status' }, V.line), h('span.hearts', { role: 'img', 'aria-label': `${k} of 5 hearts`, html: [0, 1, 2, 3, 4].map((i) => HEART(i < k)).join('') }), k < 5 ? h('i.next1', { style: `--p:${((V.pal(id).p % 20) / 20).toFixed(2)}`, role: 'img', 'aria-label': `${20 - (Math.floor(V.pal(id).p) % 20)} points to the next heart` }) : null)),
        h('div.rows', null, l.map(([n, f, r], i) => row('o' + i, n, '', f, r))),
      ];
    },
    gift(id) {
      const V = LIFE.villagers,
        fav = LIFE.save.s.likes[id] || [],
        l = LIFE.bag.list('bag').filter((q) => V.gift(q.id)).sort((a, b) => fav.includes(b.id) - fav.includes(a.id));
      return [
        h('div.cells', null, l.map((q, i) => h('button.cell' + (fav.includes(q.id) ? '.fav' : ''), { 'data-key': 'g' + i, 'aria-label': q.n > 1 ? `${I()[q.id].n}, ${q.n}` : I()[q.id].n, title: I()[q.id].n, onclick: () => V.give(id, q), html: LIFE.bag.pic(q.id) + (q.s ? LIFE.knack.stars(q.s) : '') + (q.n > 1 ? `<b>${q.n}</b>` : '') }))),
        h('p.hint', null, fav.length ? `One gift a day. You know that ${V.name(id)} loves ${fav.map((f) => I()[f].m.toLowerCase()).join(' and ')}.` : 'One gift a day. Everybody has favourites, and home cooking is always welcome.'),
        h('button', { 'data-key': 'back', onclick: () => N.turn('talk', id) }, 'Back'),
      ];
    },

    // ---- Haji Salleh's counter: into the bag at once, and no boat to pay for
    counter(alone) {
      const K = LIFE.market,
        { SV, money } = LIFE.k,
        deal = K.deal(),
        // the village shop has what is needed every day; in the city there are clothes and furniture as well
        l = K.goods.filter((q) => !K.owned(q.id) && (alone == 'wear' ? q.k == 'wear' : alone == 'city' ? q.k != 'wear' : q.k != 'wear' && (q.k != 'furn' || q.id == 'cat')));
      return [
        h('p.hint', null, `You have ${money(SV.cash)}. ${alone == 'wear' && !l.length ? 'You own every piece they sell.' : alone != 'city' && alone != 'wear' && LIFE.villagers.good('kedai') ? 'Friends pay 10% less.' : 'No delivery fee here.'}${LIFE.bag.list('bag').length >= LIFE.bag.CAP.bag ? ' Your bag is full.' : ''}`),
        h(
          'div.shelf',
          null,
          [...l]
            .sort((a, b) => (b.id == deal) - (a.id == deal))
            .map((q) => {
              const c = K.price(q.id);
              return h(
                'button.item' + (q.id == deal ? '.deal' : ''),
                {
                  'data-key': 'b' + q.id,
                  disabled: SV.cash < c || !LIFE.bag.room('bag', q.id),
                  onclick: () => {
                    if (!LIFE.bank.pay(c, alone == 'city' || alone == 'wear' ? 'Yayasan complex' : 'Kedai Haji Salleh')) return;
                    LIFE.bag.add('bag', q.id);
                    LIFE.k.G.ding([660, 880], 0.05);
                    LIFE.emit('bought', q.id);
                    N.draw();
                  },
                },
                h('span.pic', { html: LIFE.bag.pic(q.id) }),
                h('b', null, q.n.replace(/,.*/, '')),
                h('small', null, money(c), LIFE.bag.count('bag', q.id) ? ` · you have ${LIFE.bag.count('bag', q.id)}` : ''),
              );
            }),
        ),
        alone ? null : h('button', { 'data-key': 'back', onclick: () => N.turn('talk', 'kedai') }, 'Back'),
      ];
    },

    // ---- things to read, the pictures in the gallery, and the menu of the warung
    read: (o) => o.text.map((t) => h('p.tale', null, t)),
    picture(i) {
      const p = LIFE.k.places[i],
        sent = LIFE.save.s.sent[p.n],
        ph = sent && LIFE.photos.all.find((q) => q.sub == p.n);
      return sent
        ? [ph ? h('img.big', { src: ph.u, alt: p.n }) : null, h('p.tale', null, p.t), p.s ? h('p.hint', null, p.s) : null, h('p.hint', null, 'Photo: you')]
        : [h('p.tale', null, `${p.n} is still missing on this wall.`), h('p.hint', null, `Photograph it with your phone and give the picture to Cik Lina. She pays ${LIFE.k.money(LIFE.photos.pay())}.`), h('button.hot', { 'data-key': 'way', onclick: () => (LIFE.ui.close(), LIFE.route.set({ x: LIFE.k.X(p.x), z: LIFE.k.Z(p.y), n: p.n })) }, 'Show me the way')];
    },
    menu(city) {
      const W = LIFE.work,
        { SV, money } = LIFE.k;
      return h(
        'div.rows',
        null,
        h('p.hint', null, `You have ${money(SV.cash)} and ${Math.round(LIFE.energy.v)} energy.`),
        (city ? W.COURT : W.MENU).map((id) => h('button.row' + (SV.cash < W.price(id) ? '.poor' : ''), { 'data-key': id, disabled: SV.cash < W.price(id), onclick: () => W.order(id, city) }, h('span.pic', { html: LIFE.bag.pic(id) }), h('span.txt', null, h('b', null, I()[id].m), h('small', null, `+${I()[id].en} energy, eat it here`)), h('span.gain', null, money(W.price(id))))),
      );
    },

    // ---- a cat: yours (it has .c), or a stray
    cat(o) {
      const C = LIFE.cats,
        s = LIFE.save.s,
        food = catfood(),
        what = food ? I()[food.id].n.replace(/,.*/, '').toLowerCase() : '',
        act = (f) => () => (LIFE.ui.close(), f());
      if (!o.c) {
        const t = s.trust[o.id] || 0,
          full = s.cats.length >= C.MOST;
        return [
          h('div.who', null, h('span.face', { html: C.face(o.id) }), h('div.said', null, h('p.it', null, t > 1 ? 'It rubs against your leg, and looks at you.' : t ? 'It knows you now. It comes a little closer.' : 'It watches you, ready to run.'))),
          bar('Trust', t * 50, '#8fe3bd'),
          t > 1
            ? full
              ? h('p.hint', null, `${C.MOST} cats are enough for one house.`)
              : h(
                  'form.name',
                  {
                    onsubmit: (e) => {
                      e.preventDefault();
                      const n = e.target.querySelector('input').value;
                      LIFE.ui.close();
                      C.adopt(o, n);
                    },
                  },
                  h('label', null, 'Take it home, and call it', h('input', { 'data-key': 'name', type: 'text', maxLength: 14, autocomplete: 'off', value: C.NAMES[(LIFE.clock.hash(s.id % 9973, o.id.charCodeAt(0)) * C.NAMES.length) | 0] })),
                  h('button.hot', { type: 'submit', 'data-key': 'adopt' }, 'Adopt'),
                )
            : row('feed', food ? `Give it ${what}` : 'Give it something to eat', s.fedday[o.id] == s.day ? 'It has eaten for today. Come back tomorrow' : food ? '' : 'You need a fish or cat food in your bag', act(() => C.feed(o, food.id)), '', !food || s.fedday[o.id] == s.day),
        ];
      }
      const c = o.c;
      return [
        h('div.who', null, h('span.face', { html: C.face(c.k) }), h('div.said', null, h('p.it', null, C.mood(c)))),
        h('div.bars', null, bar('Love', c.love, '#ff9d94'), bar('Food', c.food, '#ffc72e'), bar('Water', c.water, '#7fc4f0'), bar('Fun', c.fun, '#8fe3bd')),
        h(
          'div.rows',
          null,
          row('pet', 'Pet it', '', act(() => C.pet(c, o))),
          row('feed', food ? `Feed it ${what}` : 'Feed it', c.food > 92 ? 'It is full' : food ? '' : 'You need a fish or cat food in your bag', act(() => C.hand(c, o, food.id)), '', !food || c.food > 92),
          s.catset.bola ? row('ball', 'Throw the ball', '', act(() => C.play(c, o, 'bola'))) : null,
          s.catset.bulu ? row('bulu', 'Play with the feather', '', act(() => C.play(c, o, 'bulu'))) : null,
          !s.catset.bola && !s.catset.bulu ? row('none', 'Play', 'The shop has a ball, and a feather on a stick', null, '', 1) : null,
        ),
        h('form.name', { onsubmit: (e) => (e.preventDefault(), C.name(c, e.target.querySelector('input').value), LIFE.ui.close()) }, h('label', null, 'Name', h('input', { 'data-key': 'name', type: 'text', maxLength: 14, autocomplete: 'off', value: c.n })), h('button', { type: 'submit', 'data-key': 'rename' }, 'Change')),
      ];
    },

    // ---- the stall on the platform
    stall() {
      const s = LIFE.save.s,
        { money } = LIFE.k,
        l = [...LIFE.bag.list('bag')].filter((q) => LIFE.trade.fits(q.id));
      return [
        l.length > 1 && s.stall.length < LIFE.bag.CAP.stall ? h('button.wide', { 'data-key': 'out', onclick: () => (l.forEach((q) => LIFE.bag.move('bag', 'stall', q)), LIFE.noise(0.05, 900, 0.06), N.draw()) }, 'Put everything out') : null,
        h('p.hint', null, s.stall.length || l.length ? `Boats stop here from 7:00 am to 8:30 pm, most of them at mealtimes. They pay more than the shop.${s.till ? ` ${money(s.till)} is in the box.` : ''}` : 'Put out fish or dishes that you cooked. Boats stop here in the daytime and pay more than the shop.'),
        h(
          'div.two',
          null,
          h('section.store', { 'aria-label': 'Your bag' }, h('h3', null, 'In your bag'), l.length ? l.map((q, i) => this.ware(q, 'bag', i)) : h('p.hint', null, 'Nothing that boats would stop for.')),
          h('section.store', { 'aria-label': 'On the stall' }, h('h3', null, 'On the stall', h('small', null, `${s.stall.length} of ${LIFE.bag.CAP.stall}`)), s.stall.length ? s.stall.map((q, i) => this.ware(q, 'stall', i)) : h('p.hint', null, 'Empty.')),
        ),
      ];
    },
    ware(q, where, i) {
      const { money } = LIFE.k,
        c = LIFE.trade.asks(q);
      return h(
        'button.row',
        {
          'data-key': where + i,
          onclick: () => {
            const to = where == 'bag' ? 'stall' : 'bag',
              n = LIFE.bag.move(where, to, q);
            LIFE.noise(0.05, n ? 900 : 200, 0.06);
            if (!n) LIFE.k.G.say(`${LIFE.bag.NAME[to]} is full`, 2);
            N.draw();
          },
        },
        h('span.pic', { html: LIFE.bag.pic(q.id) }),
        h('span.txt', null, h('b', null, I()[q.id].n.replace(/,.*/, ''), q.n > 1 ? ` × ${q.n}` : ''), h('small', { html: q.s ? LIFE.knack.stars(q.s) : '' }, where == 'bag' ? 'Put out' : 'Take back')),
        c ? h('span.gain', null, money(c)) : null,
      );
    },
  });
}
