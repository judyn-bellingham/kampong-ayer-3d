'use strict';
// The Notebook app: which fish have been caught, and how each dish is made.
{
  const h = (...a) => LIFE.ui.el(...a);
  let tab = 'fish';
  LIFE.phone.app('notes', {
    n: 'Notebook',
    c: '#8a4f25',
    i: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 7h26v34H12z" fill="#fff"/><path d="M9 7h6v34H9z" fill="#ffc72e"/><path d="M19 17c5-5 11-3 14 0-3 3-9 5-14 0zM33 17l3-3v6z" fill="#2a78b8"/><path d="M19 28h14M19 34h9" stroke="#8a4f25" stroke-width="2.600" stroke-linecap="round"/></svg>',
    view(id) {
      const D = LIFE.dishes,
        I = LIFE.bag.ITEMS;
      if (id) {
        const d = D.DISH[id],
          know = D.knows(id);
        return [
          h('div.dish', null, h('span.pic', { html: LIFE.bag.pic(id) }), h('p', null, h('b', null, I[id].n), h('small', null, `+${I[id].en} energy`))),
          h('p', null, d.about),
          h('h3', null, 'You need'),
          ...d.use.map((u) => h('p.need' + (D.can([u]) ? '.ok' : ''), { html: LIFE.panel.ICON[D.can([u]) ? 'tick' : 'no'] }, D.name(u))),
          h('h3', null, d.at == 'grill' ? 'On the grill beside the veranda' : d.craft ? 'On the loom in Nini Siti’s house' : 'On the stove'),
          know ? h('ol', null, d.steps.map((s) => h('li', null, s.t))) : h('p.wait', null, d.learn + '.'),
        ];
      }
      const seg = LIFE.phone.seg(
        '',
        [
          ['fish', 'Fish'],
          ['dish', 'Recipes'],
          ['me', 'Records'],
        ],
        tab,
        (v) => ((tab = v), LIFE.phone.draw()),
      );
      if (tab == 'dish')
        return [
          seg,
          ...Object.keys(D.DISH).map((k) =>
            h('button.li.msg', { 'data-key': k, onclick: () => LIFE.phone.go('notes', k) }, h('span.pic' + (D.knows(k) ? '' : '.dark'), { html: LIFE.bag.pic(k) }), h('span.txt', null, h('b', null, I[k].n), h('small', null, D.knows(k) ? (D.can(D.DISH[k].use) ? 'You have everything for it' : 'Something is missing') : D.DISH[k].learn))),
          ),
        ];
      const B = LIFE.fish.book(),
        F = LIFE.fish.FISH;
      if (tab == 'me') {
        const { SV } = LIFE.k,
          s = LIFE.save.s,
          V = LIFE.villagers,
          big = Object.keys(B).sort((a, b) => B[b][1] - B[a][1])[0],
          met = Object.keys(V.F).filter((id) => V.met(id)),
          dear = [...met].sort((a, b) => V.pal(b).p - V.pal(a).p)[0],
          sights = LIFE.photos.sights(),
          won = Object.values(SV.wins).filter((k) => k == 1).length,
          line = (n, v) => h('p.num', null, h('span', null, n), h('b', null, v));
        return [
          seg,
          h('h3', null, 'On the water'),
          line('Passengers carried', SV.car.toLocaleString('en')),
          SV.shift ? line('Best shift', LIFE.k.money(SV.shift)) : null,
          line('Races won', `${won} of ${LIFE.k.G.starts.length}`),
          line('Won back from Kapten Potong', SV.pw),
          h('h3', null, 'In the village'),
          line('Days', s.day),
          line('Tasks done', Object.values(s.tasks).filter((t) => t.done).length),
          line('Jobs done', `${Object.values(s.mis).filter((m) => m.done).length} of ${Object.keys(LIFE.missions.M).length}`),
          line('People you know', `${met.length} of ${Object.keys(V.F).length}`),
          dear ? line('Your best friend', `${V.name(dear)}, ${V.hearts(dear)} of 5 hearts`) : null,
          s.cats.length ? line('Cats', s.cats.map((c) => c.n).join(', ')) : null,
          h('h3', null, 'Fish, food, pictures'),
          line('Fish caught', Object.values(B).reduce((n, e) => n + e[0], 0)),
          big ? line('Biggest fish', `${F[big].n}, ${B[big][1].toFixed(1)} kg`) : null,
          line('Dishes you can cook', `${Object.keys(D.DISH).filter((k) => D.knows(k)).length} of ${Object.keys(D.DISH).length}`),
          line('Sights photographed', `${sights.filter((p) => s.sent[p.n] || LIFE.photos.all.some((q) => q.sub == p.n)).length} of ${sights.length}`),
        ];
      }
      return [
        seg,
        h('p', null, `${LIFE.fish.kinds()} of ${Object.keys(F).length} kinds caught.`),
        ...Object.keys(F).map((k) => {
          const c = B[k];
          return h('div.good', null, h('span.pic' + (c ? '' : '.dark'), { html: LIFE.fish.pic(k) }), h('span.txt', null, h('b', null, c ? `${F[k].n} · ${F[k].m}` : 'Not caught yet'), h('small', null, F[k].tip), c ? h('span.cost', null, `${c[0]} caught, best ${c[1] < 1 ? Math.round(c[1] * 100) * 10 + ' g' : c[1].toFixed(1) + ' kg'}`) : null));
        }),
      ];
    },
    title: (id) => (id ? LIFE.bag.ITEMS[id].m : 'Notebook'),
  });
}
