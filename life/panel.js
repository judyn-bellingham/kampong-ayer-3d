'use strict';
// The panels of the house: bag, refrigerator, shelf, stove, wardrobe and bed.
{
  const h = (...a) => LIFE.ui.el(...a),
    I = () => LIFE.bag.ITEMS,
    ICON = {
      tick: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.500l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      no: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.500 5.500l9 9m0-9l-9 9" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>',
      bolt: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 1.500L4 11.500h5l-1.500 7L15.500 8h-5z" fill="currentColor"/></svg>',
    };

  LIFE.add('panel', {
    open: null,
    ICON,
    TITLE: { bag: 'Your bag', fridge: 'Refrigerator', shelf: 'Store room shelf', stove: 'Stove', grill: 'Charcoal grill', wardrobe: 'Wardrobe', bed: 'Your bed' }, // more in meet.js
    // another page in the same panel
    turn(name, arg) {
      this.closed();
      Object.assign(this, { open: name, arg, sel: null });
      this.draw();
      this.focus();
    },
    show(name, arg) {
      const { G } = LIFE.k,
        P = LIFE.player;
      if (LIFE.ui.open == 'panel') {
        const same = this.open == name;
        LIFE.ui.close();
        if (same) return;
      }
      if (G.paused || G.cine || G.busy() != LIFE.out || (LIFE.out && (LIFE.mode != 'foot' || P.job || P.st == 'swim')) || LIFE.knack.on) return;
      if (G.race || G.tour) return;
      this.open = name;
      this.arg = arg;
      this.sel = null;
      LIFE.ui.swap('panel');
      if (name == 'wardrobe') {
        // clothes from the bag go on the rail, and the camera comes round to the front
        const hung = [];
        for (const q of [...LIFE.bag.list('bag')])
          if (I()[q.id].w) {
            LIFE.wardrobe.hang(I()[q.id].w);
            LIFE.bag.take('bag', q, q.n);
            hung.push(I()[q.id].n.replace(/,.*/, '').toLowerCase());
          }
        if (hung.length) G.say(`Hung up: ${hung.join(', ')}`, 3);
        P.a = LIFE.house.a - 1.1;
        LIFE.camera.aim(P.a + Math.PI - 0.5, 0.1);
        LIFE.camera.cut();
      }
      if (name == 'fridge') LIFE.noise(0.12, 260, 0.06);
      this.draw();
      this.focus();
    },
    closed() {
      this.sure = null;
      if (this.open == 'fridge') LIFE.noise(0.1, 200, 0.07);
      if (this.open == 'wardrobe') LIFE.camera.aim(LIFE.player.a, 0.2);
      this.open = null;
    },
    focus() {
      const r = LIFE.k.$('pan');
      (r.querySelector('.sel') || r.querySelector('#panb .row:not(:disabled), #panb button.cell, #panb .item:not(:disabled)') || r.querySelector('#panb button:not(:disabled)') || LIFE.k.$('panx')).focus({ preventScroll: true });
    },
    draw() {
      if (!this.open) return;
      const { $ } = LIFE.k,
        n = this.open,
        t = this.TITLE[n];
      $('pant').textContent = typeof t == 'function' ? t(this.arg) : t;
      $('pan').dataset.k = n;
      const act = document.activeElement?.dataset?.key;
      $('panb').replaceChildren(...[this[n == 'fridge' || n == 'shelf' ? 'store' : n](this.arg)].flat(2).filter(Boolean));
      if (act) $('panb').querySelector(`[data-key="${act}"]`)?.focus({ preventScroll: true });
    },

    // ---- bag and stores: a grid of stacks, and one line about the chosen one
    grid(where) {
      const l = LIFE.bag.list(where),
        cap = LIFE.bag.CAP[where];
      return h(
        'section.store',
        { 'aria-label': LIFE.bag.NAME[where] },
        h('h3', null, LIFE.bag.NAME[where], h('small', null, `${l.length} of ${cap}`), l.length > 2 ? h('button.link2', { 'data-key': 'sort' + where, onclick: () => (LIFE.bag.sort(where), (this.sel = null), LIFE.noise(0.05, 900, 0.05), this.draw()) }, 'Tidy') : null),
        h(
          'div.cells',
          null,
          l.map((q, i) => {
            const d = LIFE.bag.fresh(q, where),
              on = this.sel?.q === q;
            return h(
              'button.cell' + (on ? '.sel' : '') + (d != null && d <= 1 ? '.soon' : ''),
              {
                'data-key': where + i,
                'aria-label': `${I()[q.id].n}, ${q.n}`,
                'aria-pressed': on,
                onclick: () => {
                  // a second press on the same stack moves it across
                  if (on && this.open != 'bag') return this.across(where, q);
                  this.sel = { where, q };
                  this.draw();
                },
                html: LIFE.bag.pic(q.id) + (q.s ? LIFE.knack.stars(q.s) : '') + (q.n > 1 ? `<b>${q.n}</b>` : ''),
              },
            );
          }),
          Array.from({ length: Math.max(0, cap - l.length) }, () => h('span.cell')),
        ),
      );
    },
    across(where, q, n) {
      const to = where == 'bag' ? this.open : 'bag',
        k = LIFE.bag.move(where, to, q, n);
      LIFE.noise(0.05, k ? 900 : 200, 0.06);
      if (!k) LIFE.k.G.say(`${LIFE.bag.NAME[to]} is full`, 2);
      if (!LIFE.bag.list(where).includes(q)) this.sel = null;
      this.draw();
      if (!this.sel) this.focus();
    },
    about() {
      const s = this.sel;
      if (!s)
        return h(
          'div.about',
          null,
          h('p.hint', null, this.open == 'bag' ? (LIFE.bag.list('bag').length ? 'Choose something to eat it, use it or throw it away.' : 'Nothing in it yet. Order food in the Marketplace on your phone, or take some from the kitchen.') : 'Choose something to move it between your bag and here.'),
        );
      const q = s.q,
        it = I()[q.id],
        d = LIFE.bag.fresh(q, s.where),
        A = [];
      if (this.open != 'bag') {
        const to = s.where == 'bag' ? 'Put in' : 'Take out';
        A.push(h('button.hot', { 'data-key': 'one', onclick: () => this.across(s.where, q, 1) }, q.n > 1 ? `${to} one` : to));
        if (q.n > 1) A.push(h('button', { 'data-key': 'all', onclick: () => this.across(s.where, q) }, `${to} all ${q.n}`));
      }
      if (it.k == 'food')
        A.push(
          h(
            'button' + (this.open == 'bag' ? '.hot' : ''),
            {
              'data-key': 'eat',
              onclick: () => {
                LIFE.ui.close();
                LIFE.bag.eat(s.where, q);
              },
            },
            LIFE.bag.wet(q.id) ? 'Drink' : 'Eat',
          ),
        );
      if (this.open == 'bag' && (q.id == 'joran' || q.id == 'joran2'))
        A.push(
          h(
            'button.hot',
            {
              'data-key': 'fish',
              onclick: () => {
                LIFE.ui.close();
                LIFE.fishing.can ? LIFE.fishing.start() : LIFE.k.G.say('Stand still beside the water first', 2.5);
              },
            },
            'Go fishing',
          ),
        );
      if (this.open == 'bag' && it.k == 'furn')
        A.push(
          h(
            'button.hot',
            {
              'data-key': 'furn',
              disabled: !LIFE.house.room(LIFE.player.x, LIFE.player.z) || !LIFE.out || LIFE.places.now || LIFE.player.y < LIFE.house.F - 0.1,
              onclick: () => {
                if (q.id == 'cat') return this.turn('paint');
                LIFE.ui.close();
                LIFE.decor.carry(q.id);
              },
            },
            q.id == 'cat' ? 'Paint the house' : 'Find a place for it',
          ),
        );
      if (this.open == 'bag' && it.set)
        A.push(
          h(
            'button.hot',
            {
              'data-key': 'set',
              disabled: !LIFE.house.inside(LIFE.player.x, LIFE.player.z) || !!LIFE.save.s.catset[q.id],
              onclick: () => {
                LIFE.bag.take('bag', q, 1);
                LIFE.save.s.catset[q.id] = 1;
                LIFE.ui.close();
                LIFE.k.G.ding([523, 659], 0.05);
                LIFE.k.G.say(`${it.n}: in the living room, for the cats`, 3);
              },
            },
            'Put it in the house',
          ),
        );
      if (this.open == 'bag' || it.k == 'bin')
        A.push(
          ...[1, q.n > 1 ? q.n : 0].filter(Boolean).map((n) => {
            const dear = it.c >= 200 || it.v >= 200 || ['wear', 'furn', 'gear', 'craft'].includes(it.k),
              sure = !dear || this.sure === q.id + n;
            return h(
              'button' + (dear && sure ? '.bad' : ''),
              {
                'data-key': 'bin' + n,
                onclick: () => {
                  // something dear asks again
                  if (!sure) return ((this.sure = q.id + n), this.draw());
                  this.sure = null;
                  LIFE.bag.bin(s.where, q, n);
                  if (!LIFE.bag.list(s.where).includes(q)) this.sel = null;
                  this.draw();
                  if (!this.sel) this.focus();
                },
              },
              dear && sure ? 'Really throw it away?' : q.n > 1 ? (n > 1 ? `Throw away all ${n}` : 'Throw away one') : 'Throw away',
            );
          }),
        );
      const info =
        it.k == 'food'
          ? `Gives ${LIFE.bag.gives(q)} energy.${q.s == 3 ? ' Energy lasts longer afterwards.' : ''}`
          : it.k == 'cook'
            ? `${LIFE.bag.dishes(q.id).length ? `For ${LIFE.bag.dishes(q.id).slice(0, 3).join(', ')}` : 'For cooking'}${it.v ? `, or to sell for ${LIFE.k.money(LIFE.market.worth(q.id))}` : ''}.`
            : it.k == 'home'
              ? 'Opens by itself when it rains.'
              : it.k == 'furn'
                ? q.id == 'cat' ? 'One tin for one colour. Use it at home.' : `${LIFE.decor.F[q.id].s}. Put it down at home.`
              : it.k == 'craft'
                ? it.v ? `Woven by you. People pay ${LIFE.k.money(LIFE.market.worth(q.id, q.s))} for it.` : 'For the loom in Nini Siti’s house.'
              : it.k == 'cat'
                ? it.set ? 'For the cats. Put it down inside your house.' : 'Fills the food bowl in the kitchen, or feed a cat from your hand.'
              : it.k == 'gear'
                ? { umpan: 'For the hook, and for the crab pot.', joran: 'Stand still beside the water to use it.', joran2: 'A stronger line, and longer casts.' }[q.id]
              : it.k == 'wear'
                ? 'Open your wardrobe to hang it up and put it on.'
                : 'Not even the chickens want it.';
      const keep = d == null ? '' : d == Infinity ? ' Stays fresh in here.' : d <= 1 ? ' Goes off tonight.' : ` Goes off in ${d} days, unless it’s in the refrigerator.`;
      return h('div.about', null, h('span.pic', { html: LIFE.bag.pic(q.id) }), h('p', null, h('b', null, it.n.replace(/,.*/, '')), it.m != it.n ? h('i', { lang: 'ms' }, it.m) : null, h('small', null, info + keep)), h('div.acts', null, A));
    },
    bag() {
      return [this.grid('bag'), this.about()];
    },
    store() {
      const warm = this.open == 'fridge' && LIFE.bag.list('bag').some((q) => I()[q.id].keep);
      return [
        warm
          ? h(
              'button.wide',
              {
                'data-key': 'chill',
                onclick: () => {
                  const n = LIFE.bag.chill();
                  LIFE.noise(0.08, 700, 0.06);
                  LIFE.k.G.say(n ? `${n} fresh ${n == 1 ? 'thing' : 'things'} put in` : 'The refrigerator is full', 2);
                  this.sel = null;
                  this.draw();
                },
              },
              'Put in everything that goes off',
            )
          : null,
        h('div.two', null, this.grid('bag'), this.grid(this.open)),
        this.about(),
      ];
    },

    // ---- stove
    grill() {
      return this.stove(0, 1);
    },
    stove(_, out) {
      const H = LIFE.home,
        D = LIFE.dishes,
        rank = (id) => (!D.knows(id) ? 2 : D.can(D.DISH[id].use) ? 0 : 1),
        // what the shop can send for a dish that something is missing for
        need = (use) => use.filter((u) => !D.can([u]) && I()[u]?.c),
        buy = (use) => {
          const l = need(use);
          return l.length ? h('button.link2', { onclick: () => (LIFE.ui.close(), LIFE.phone.basket(l)) }, 'Order what is missing') : null;
        };
      return h(
        'div.rows',
        null,
        out ? null : h('h3', null, 'Bruneian dishes'),
        Object.keys(D.DISH)
          .filter((id) => !D.DISH[id].craft && (D.DISH[id].at == 'grill') == !!out)
          .sort((a, b) => rank(a) - rank(b))
          .map((id) => {
            const it = I()[id],
              d = D.DISH[id],
              know = D.knows(id),
              ok = know && D.can(d.use);
            return [
              h(
                'button.row' + (ok ? '' : '.poor'),
                {
                  disabled: !ok,
                  onclick: () => {
                    LIFE.ui.close();
                    LIFE.cooking.begin(id);
                  },
                },
                h('span.pic' + (know ? '' : '.dark'), { html: LIFE.bag.pic(id) }),
                h('span.txt', null, h('b', null, it.n, d.makes ? ` × ${d.makes}` : ''), h('small', null, know ? d.use.map((u) => h('em' + (D.can([u]) ? '.ok' : ''), { html: D.can([u]) ? ICON.tick : ICON.no }, D.name(u))) : d.learn)),
                know ? h('span.gain', { html: ICON.bolt }, `+${it.en}`) : null,
              ),
              know && !ok ? buy(d.use) : null,
            ];
          }),
        out ? null : h('h3', null, 'Quick and simple'),
        [...(out ? [] : H.RECIPES)].sort((a, b) => H.can(b) - H.can(a)).map((r) => {
          const it = I()[r.id],
            ok = H.can(r);
          return [
            h(
              'button.row' + (ok ? '' : '.poor'),
              {
                disabled: !ok,
                onclick: () => {
                  LIFE.ui.close();
                  H.cook(r);
                },
              },
              h('span.pic', { html: LIFE.bag.pic(r.id) }),
              h(
                'span.txt',
                null,
                h('b', null, it.n),
                h(
                  'small',
                  null,
                  r.use.map((id) => h('em' + (D.can([id]) ? '.ok' : ''), { html: D.can([id]) ? ICON.tick : ICON.no }, D.name(id))),
                ),
              ),
              h('span.gain', { html: ICON.bolt }, `+${it.en}`),
            ),
            ok ? null : buy(r.use),
          ];
        }),
        h('p.hint', null, 'Uses what is in your bag, the refrigerator and the store room. Missing something? Order it in the Marketplace on your phone.'),
      );
    },

    // ---- wardrobe
    wardrobe() {
      const W = LIFE.wardrobe,
        s = LIFE.save.s;
      return [
        h(
          'div.rows',
          null,
          Object.entries(W.OUTFITS).map(([id, o]) => {
            const own = s.own[id],
              on = s.wear == id;
            return h(
              'button.row' + (on ? '.sel' : own ? '' : '.poor'),
              {
                'data-key': 'w' + id,
                disabled: !own,
                'aria-pressed': on,
                onclick: () => {
                  W.wear(id);
                  this.draw();
                },
              },
              h('span.pic', { html: I()[id] ? LIFE.bag.pic(id) : `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 7l7 3 7-3 9 6-4 7-4-2v16H12V18l-4 2-4-7z" fill="${o.f.sh}"/></svg>` }),
              h('span.txt', null, h('b', null, o.n), h('small', null, own ? o.s : 'For sale in the Marketplace')),
              on ? h('span.gain', { html: ICON.tick }) : null,
            );
          }),
        ),
        h(
          'div.skins',
          { role: 'group', 'aria-label': 'Skin colour' },
          W.SKIN.map((c, i) =>
            h('button', {
              'data-key': 's' + i,
              style: `background:${c}`,
              'aria-label': `Skin colour ${i + 1}`,
              'aria-pressed': s.skin == i,
              onclick: () => {
                W.skin(i);
                this.draw();
              },
            }),
          ),
        ),
      ];
    },

    // ---- bed
    bed() {
      const s = LIFE.save.s,
        C = LIFE.clock,
        day = s.h > 7 && s.h < 17,
        go = (how) => () => {
          LIFE.ui.close();
          LIFE.home.sleep(how);
        },
        b = [
          h('button.row', { onclick: go('night') }, h('span.txt', null, h('b', null, 'Sleep until morning'), h('small', null, `Wake up at 6:30 am ${(6.5 - s.h + 24) % 24 > 6.5 ? 'with full energy' : 'after a short night'}. Tomorrow: ${C.name(C.forecast(s.h < 6.5 ? s.day : s.day + 1)[2], 12).toLowerCase()}. Your game is saved`))),
          h('button.row', { onclick: go('nap') }, h('span.txt', null, h('b', null, 'Take a nap'), h('small', null, `Two hours, +${30 + LIFE.decor.comfort * 2} energy`))),
        ];
      if (day) b.reverse();
      return h('div.rows', null, b);
    },
  });
}
