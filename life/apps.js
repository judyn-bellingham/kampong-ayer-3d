'use strict';
// The other apps on the phone. Each one shows and changes the same things the rest of the game uses.
{
  const ARROW = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const h = (...a) => LIFE.ui.el(...a),
    F = LIFE.phone,
    money = (c) => LIFE.k.money(c),
    S = () => LIFE.save.s,
    I = () => LIFE.bag.ITEMS,
    svg = (s) => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`,
    ago = (m) => (m.d == S().day ? LIFE.clock.text(m.h) : m.d == S().day - 1 ? 'Yesterday' : `Day ${m.d}`);

  // a row of choices, one of them on
  F.seg = (label, l, v, f) =>
    h(
      'div.pick',
      null,
      label ? h('span', { id: 'q' + label.replace(/\W/g, '') }, label) : null,
      h(
        'div.seg',
        { role: 'group', 'aria-label': label || 'Show' },
        l.map(([k, t]) => h('button', { 'data-key': label + k, 'aria-pressed': k === v, onclick: () => f(k) }, t)),
      ),
    );

  // a field to look something up. f: what is shown for the words written, or null for the page as it was
  F.find = (label, f) => {
    const out = h('div.found', { hidden: true }),
      body = () => out.parentNode,
      e = h('input', {
        'data-key': 'find',
        type: 'text',
        autocomplete: 'off',
        enterkeyhint: 'search',
        placeholder: label,
        'aria-label': label,
        oninput: () => {
          const q = e.value.trim().toLowerCase(),
            l = q ? f(q) : null;
          out.hidden = !l;
          out.replaceChildren(...(l ? [l].flat(2).filter(Boolean) : []));
          for (const k of body().children) if (k !== out && k !== e.parentNode && !k.classList.contains('wait')) k.style.display = l ? 'none' : '';
        },
      });
    return [h('div.find', null, e), out];
  };

  // ---------- messages
  F.app('messages', {
    n: 'Messages',
    c: '#1d6399',
    i: svg('<path d="M8 12h32v20H22l-9 8v-8H8z" fill="#fff"/><path d="M14 19h20M14 25h13" stroke="#1d6399" stroke-width="3" stroke-linecap="round"/>'),
    badge: () => LIFE.people.unread(),
    title: (w) => (w ? LIFE.people.WHO[w].n : 'Messages'),
    get end() {
      return !!F.at[F.at.length - 1]?.[1];
    },
    view(w) {
      const P = LIFE.people;
      if (!w) {
        const l = Object.keys(P.WHO)
          .map((id) => [id, P.thread(id)])
          .filter((e) => e[1].length)
          .sort((a, b) => S().msgs.indexOf(b[1][b[1].length - 1]) - S().msgs.indexOf(a[1][a[1].length - 1]));
        const rest = Object.keys(P.WHO).filter((id) => !P.thread(id).length && P.known(id)),
          news = l.filter((e) => P.unread(e[0])).length;
        return [
          l.length ? null : h('p.empty', null, 'No messages yet.'),
          news > 1 ? h('button.wide', { 'data-key': 'read', onclick: () => (Object.keys(P.WHO).forEach((id) => P.read(id)), F.draw()) }, 'Mark all as read') : null,
          l.map(([id, t]) => {
          const m = t[t.length - 1],
            n = P.unread(id);
          return h('button.li.msg' + (n ? '.new' : ''), { 'data-key': id, onclick: () => F.go('messages', id) }, h('span.face', { html: P.face(id) }), h('span.txt', null, h('b', null, P.WHO[id].n), h('small', null, (m.me ? 'You: ' : '') + m.t)), h('span', null, ago(m), n ? h('em', null, n) : null));
          }),
          rest.length ? h('h3', null, 'Write to') : null,
          rest.map((id) => h('button.li.msg', { 'data-key': id, onclick: () => F.go('messages', id) }, h('span.face', { html: P.face(id) }), h('span.txt', null, h('b', null, P.WHO[id].n), h('small', null, P.WHO[id].s)))),
        ];
      }
      P.read(w);
      const c = LIFE.chat;
      return [
        h('div.chat', { role: 'log' }, this.talk(w)),
        h('div.afoot0.say.quick', null, this.quick(w)),
        h(
          'form.afoot0.write',
          {
            onsubmit: (e) => {
              e.preventDefault();
              const i = e.target.querySelector('input');
              if (!i.value.trim()) return;
              c.send(w, i.value);
              i.value = '';
              LIFE.k.G.ding([880], 0.03);
              this.more(w);
              if (document.activeElement !== i) i.focus({ preventScroll: true });
            },
          },
          h('input', { 'data-key': 'write', type: 'text', maxLength: 160, autocomplete: 'off', enterkeyhint: 'send', placeholder: `Write to ${P.WHO[w].n.replace(/, the Gallery/, '')}`, 'aria-label': 'Your message', value: c.draft[w] || '', oninput: (e) => (c.draft[w] = e.target.value) }),
          h('button.hot', { type: 'submit', 'data-key': 'send', 'aria-label': 'Send', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.500 21 3l-6.500 18-3.500-7.500z" fill="currentColor"/></svg>' }),
        ),
      ];
    },
    // the talk so far
    talk(w) {
      const P = LIFE.people;
      let day = 0;
      return [
        ...P.thread(w).flatMap((m) => {
            const o = [];
            if (m.d != day) o.push(h('p.when', null, m.d == S().day ? 'Today' : `Day ${(day = m.d)}`));
            day = m.d;
            o.push(h('p.' + (m.me ? 'me' : 'it'), null, h('span.vh', null, m.me ? 'You: ' : P.WHO[w].n + ': '), m.t, h('small', null, LIFE.clock.text(m.h))));
            return o;
          }),
        LIFE.chat.wait[w] ? h('p.it.dots', { 'aria-label': 'Writing' }, h('i'), h('i'), h('i')) : null,
      ].filter(Boolean);
    },
    quick(w) {
      const P = LIFE.people;
      return [
        ...P.answers(w).map((r, i) => h('button.hot', { 'data-key': 'r' + i, onclick: () => (P.answer(w, r), this.more(w)) }, r[0])),
        ...(P.answers(w).length || LIFE.chat.ctx[w]?.yes ? [] : (LIFE.chat.IDEAS[w] || []).map((t) => h('button', { 'data-key': t, onclick: () => (LIFE.chat.send(w, t), this.more(w)) }, t))),
        ...(LIFE.chat.ctx[w]?.yes ? ['Yes, please', 'No, thanks'].map((t) => h('button.hot', { 'data-key': t, onclick: () => (LIFE.chat.send(w, t), this.more(w)) }, t)) : []),
        w != 'bank' ? h('button', { 'data-key': 'call', onclick: () => F.go('contacts', w) }, 'Call') : null,
      ].filter(Boolean);
    },
    // the talk went on: draw it, and leave what is being written alone
    more(w) {
      const b = document.querySelector('#phv .chat');
      if (!b) return F.draw();
      b.replaceChildren(...this.talk(w));
      const q = document.querySelector('#phv .quick');
      q.replaceChildren(...this.quick(w));
      b.parentNode.scrollTop = 1e6;
    },
  });

  // ---------- camera and pictures
  F.app('photos', {
    n: 'Camera',
    c: '#0b3050',
    i: svg('<path d="M7 15h9l3-5h10l3 5h9v24H7z" fill="#fff"/><circle cx="24" cy="26" r="8.500" fill="#0b3050"/><circle cx="24" cy="26" r="5" fill="#ffc72e"/><circle cx="36" cy="20" r="1.800" fill="#d2402a"/>'),
    title: (p) => (p ? p.n : 'Camera'),
    view(p) {
      const P = LIFE.photos;
      if (p) {
        const can = p.sub && !S().sent[p.sub];
        return [
          h('img.big', { src: p.u, alt: `Photo: ${p.n}` }),
          P.all.length > 1
            ? h(
                'div.pager',
                null,
                h('button', { 'data-key': 'pv', 'aria-label': 'Newer picture', onclick: () => this.next(p, -1), html: ARROW('M14.5 5L8 12l6.500 7') }),
                h('span', null, `Day ${p.d}, ${LIFE.clock.text(p.h)}`, h('small', null, `${P.all.indexOf(p) + 1} of ${P.all.length}`)),
                h('button', { 'data-key': 'nx', 'aria-label': 'Older picture', onclick: () => this.next(p, 1), html: ARROW('M9.5 5l6.500 7-6.500 7') }),
              )
            : h('p.when', null, `Day ${p.d}, ${LIFE.clock.text(p.h)}`),
          S().furn.some((d) => d.p && d.p === p.id) ? h('p.wait', null, 'This one hangs in your house.') : null,
          p.sub ? h('p', null, can ? `Cik Lina at the gallery pays ${money(P.pay())} for this sight.` : 'Cik Lina already has a photo of this sight.') : null,
          h(
            'div.afoot0.say',
            null,
            can ? h('button.hot', { 'data-key': 'send', onclick: () => (P.send(p), F.draw()) }, 'Send to Cik Lina') : null,
            h('button', { 'data-key': 'keep', onclick: () => this.save(p) }, 'Save picture'),
            navigator.canShare?.({ files: [new File([p.b], 'a.jpg', { type: 'image/jpeg' })] }) ? h('button', { 'data-key': 'share', onclick: () => navigator.share({ files: [new File([p.b], `kampong-ayer-day-${p.d}.jpg`, { type: 'image/jpeg' })], title: p.n }).catch(() => {}) }, 'Share') : null,
            h('button' + (this.sure === p ? '.bad' : ''), { 'data-key': 'del', onclick: () => (this.sure === p ? (P.remove(p), (this.sure = null), F.back()) : ((this.sure = p), F.draw())) }, this.sure === p ? 'Really delete it?' : 'Delete'),
          ),
        ];
      }
      this.sure = null;
      return [
        h('button.hot.wide', { 'data-key': 'take', onclick: () => P.start() }, 'Take a photo'),
        P.all.length
          ? h('p.wait', null, `${P.all.length} of ${P.MOST} pictures. The oldest make room for new ones, but never one that hangs in a frame or that Cik Lina still wants.`)
          : null,
        P.all.length
          ? h('div.shots', null, P.all.map((q, i) => h('button', { 'data-key': 'p' + i, 'aria-label': `${q.n}, day ${q.d}`, onclick: () => F.go('photos', q) }, h('img', { src: q.u, alt: '', loading: 'lazy' }), q.sub && !S().sent[q.sub] ? h('em', null, money(P.pay())) : null)))
          : h('p.empty', null, 'No pictures yet. Sights around the river are worth money: Cik Lina at the gallery buys one photo of each.'),
      ];
    },
  });

  F[':photos'].save = async (p) => LIFE.k.G.say((await LIFE.k.keep(p.b, `kampong-ayer-day-${p.d}.jpg`)) ? 'Saved with your downloads' : 'Not saved. Press and hold the picture instead', 3);
  F[':photos'].next = (p, d) => {
    const l = LIFE.photos.all;
    F[':photos'].sure = null;
    F.at[F.at.length - 1] = ['photos', l[(l.indexOf(p) + d + l.length) % l.length]];
    F.draw();
  };

  // ---------- bank
  F.app('bank', {
    n: 'Bank',
    c: '#ffc72e',
    i: svg('<path d="M7 20 24 9l17 11v3H7zM11 26h5v10h-5zm10.500 0h5v10h-5zM32 26h5v10h-5zM8 38h32v3H8z" fill="#0b3050"/>'),
    view() {
      const { SV } = LIFE.k,
        s = S(),
        go = (c) => () => (LIFE.bank.move(c), F.draw()),
        b = (t, c, off) => h('button', { 'data-key': t, disabled: off, onclick: go(c) }, t);
      return [
        h('div.sums', null, h('div', null, h('small', null, 'Wallet'), h('b', null, money(SV.cash))), h('div', null, h('small', null, 'Savings'), h('b', null, money(s.sav)))),
        h('p', null, `Fines and repairs only ever come out of the wallet. Savings grow by ${LIFE.bank.SHARE * 100}% every night, up to ${money(LIFE.bank.MOST)}.`),
        s.due
          ? h('div.good.bill', null, h('span.txt', null, h('b', null, 'Electricity and water'), h('small', null, 'Not paid. Your lamps stay dark')), h('button.hot', { 'data-key': 'bill', disabled: SV.cash + s.sav < s.due, onclick: () => (LIFE.trade.pay(), F.draw()) }, `Pay ${money(s.due)}`))
          : h('p.wait', null, `Electricity and water: ${money(LIFE.trade.cost())} ${LIFE.trade.next() == 1 ? 'tonight' : `in ${LIFE.trade.next()} days`}.`),
        h('h3', null, 'Put into savings'),
        h('div.btns', null, b('$1', 100, SV.cash < 100), b('$5', 500, SV.cash < 500), b('$20', 2000, SV.cash < 2000), b('All', 1e9, !SV.cash)),
        h('h3', null, 'Take out'),
        h('div.btns', null, b('$1 ', -100, s.sav < 100), b('$5 ', -500, s.sav < 500), b('$20 ', -2000, s.sav < 2000), b('All ', -1e9, !s.sav)),
        S().sav >= 100 ? h('p.wait', null, `Your savings grow by ${money(Math.min(500, Math.floor(S().sav * 0.01)))} tonight.`) : null,
        h('h3', null, 'In and out', h('small.right', null, this.today())),
        s.log.length
          ? h('ul.log', null, [...s.log].reverse().map((e) => h('li', null, h('span', null, e.w, h('small', null, ago(e))), h('b' + (e.c > 0 ? '.in' : ''), null, (e.c > 0 ? '+' : '') + money(e.c)))))
          : h('p.empty', null, 'Nothing yet. Carry some passengers!'),
      ];
    },
    // what today brought and cost, without moving money between wallet and savings
    today() {
      const l = S().log.filter((e) => e.d == S().day && !e.s),
        sum = (f) => l.filter(f).reduce((n, e) => n + e.c, 0);
      return l.length ? `Today: +${money(sum((e) => e.c > 0))}, ${money(Math.min(0, sum((e) => e.c < 0)))}` : '';
    },
    live() {
      const { SV } = LIFE.k,
        n = `${SV.cash}/${S().sav}/${S().due}`;
      const was = this.was;
      this.was = n;
      if (was != null && was != n) F.draw();
    },
  });

  // ---------- marketplace
  const B = { tab: 'food', l: {} };
  F.app('market', {
    n: 'Marketplace',
    c: '#d2402a',
    i: svg('<path d="M9 17h30l-3 23H12z" fill="#fff"/><path d="M17 21v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#ffc72e" stroke-width="3.500" stroke-linecap="round"/><path d="M12.500 33h23l-.900 7H13.400z" fill="#ffc72e"/>'),
    basket: () => Object.entries(B.l).map(([id, n]) => ({ id, n })),
    put: (l) => l.forEach((id) => (B.l[id] = Math.max(1, B.l[id] || 0))),
    view() {
      const K = LIFE.market,
        { SV } = LIFE.k,
        l = this.basket(),
        deal = K.deal(),
        set = (id, n) => {
          n > 0 ? (B.l[id] = Math.min(I()[id].one ? 1 : 9, n)) : delete B.l[id];
          LIFE.noise(0.03, 2200, 0.05);
          F.draw();
        },
        good = (q) => {
          const n = B.l[q.id] || 0,
            have = K.owned(q.id);
          return h(
            'div.good',
            null,
            h('span.pic', { html: LIFE.bag.pic(q.id) }),
            h('span.txt', null, h('b', null, q.n), h('small', null, q.k == 'food' ? `+${q.en} energy` : LIFE.decor.F[q.id]?.s || h('span', { lang: 'ms' }, q.m), LIFE.bag.have(q.id) && !have ? ` · you have ${LIFE.bag.have(q.id)}` : null), h('span.cost', null, money(K.price(q.id)), q.id == deal ? h('s', null, money(q.c)) : null, q.id == deal ? h('mark', null, 'Today only') : null)),
            have
              ? h('small', null, 'You have it')
              : n
                ? h('span.step', null, h('button', { 'data-key': 'm' + q.id, 'aria-label': `One ${q.n} less`, onclick: () => set(q.id, n - 1) }, '–'), h('b', null, n), h('button', { 'data-key': 'a' + q.id, 'aria-label': `One more ${q.n}`, disabled: !!q.one, onclick: () => set(q.id, n + 1) }, '+'))
                : h('button', { 'data-key': 'a' + q.id, 'aria-label': `Add ${q.n}`, onclick: () => set(q.id, 1) }, 'Add'),
          );
        },
        find = F.find('Search the shop', (q) => {
          const g = K.goods.filter((e) => `${e.n} ${e.m}`.toLowerCase().includes(q));
          return g.length ? g.map(good) : h('p.empty', null, 'Nothing by that name. Haji Salleh is looking under the counter.');
        }),
        tabs = F.seg(
          '',
          [
            ['food', 'Food'],
            ['cook', 'Cook'],
            ['gear', 'Fishing'],
            ['home', 'More'],
            ['furn', 'House'],
            ['sell', 'Sell'],
          ],
          B.tab,
          (v) => ((B.tab = v), F.draw()),
        );
      if (B.tab == 'sell') {
        const g = LIFE.bag.list('bag').filter((q) => K.worth(q.id));
        g.sort((a, b) => K.worth(b.id, b.s) - K.worth(a.id, a.s));
        return [
          tabs,
          h('p', null, 'The shop buys fish, crab and good home cooking. Prices change every day, and fall when you sell a lot of the same. Other things fetch half their price.'),
          g.length ? g.map((q, i) => h('div.good', null, h('span.pic', { html: LIFE.bag.pic(q.id) }), h('span.txt', null, h('b', null, I()[q.id].n.replace(/,.*/, '')), h('small', { html: q.s ? LIFE.knack.stars(q.s) : '' }, `You have ${q.n}`)), h('div.pair', null, h('button', { 'data-key': 'x' + i, onclick: () => (K.sell(q), F.draw()) }, `Sell, ${money(K.worth(q.id, q.s))}`), q.n > 1 ? h('button', { 'data-key': 'y' + i, onclick: () => (K.sellAll(q), F.draw()) }, `All ${q.n}`) : null))) : h('p.empty', null, 'There is nothing in your bag that anyone would buy.'),
        ];
      }
      const goods = K.goods.filter((q) => (B.tab == 'home' ? ['home', 'wear', 'cat', 'craft'].includes(q.k) : q.k == B.tab)),
        sum = K.total(l),
        wait = [...S().orders.map((o) => `On its way: ${K.words(o.l)}. Arrives at ${K.when(o.at)}.`), ...(S().parcel.length ? ['A parcel is waiting on your landing.'] : [])];
      const usual = l.length ? [] : S().last.filter((q) => !K.owned(q.id));
      return [
        wait.length ? h('p.wait', null, wait.join(' ')) : null,
        find,
        tabs,
        usual.length ? h('button.wide', { 'data-key': 'usual', onclick: () => ((B.l = Object.fromEntries(usual.map((q) => [q.id, q.n]))), F.draw()) }, `The same as last time: ${K.words(usual).slice(0, 60)}`) : null,
        [...goods]
          .sort((a, b) => (b.id == deal) - (a.id == deal))
          .map(good),
        l.length
          ? h(
              'div.afoot0.pay',
              null,
              h('p', null, h('b', null, money(sum)), h('button.link2', { 'data-key': 'none', onclick: () => ((B.l = {}), F.draw()) }, 'Empty the basket'), h('small', null, SV.cash < sum ? `You have ${money(SV.cash)}` : K.fee(l) ? `With ${money(K.FEE)} for the boat. Free from ${money(K.FREE)}` : 'Delivery is free')),
              h(
                'button.hot',
                {
                  'data-key': 'order',
                  disabled: SV.cash < sum || S().orders.length > 4,
                  onclick: () => {
                    if (!K.order(l)) return;
                    B.l = {};
                    LIFE.k.G.ding([660, 880, 1100], 0.06);
                    F.draw();
                  },
                },
                `Order, by ${K.when(K.due())}`,
              ),
            )
          : null,
      ];
    },
    live() {
      const n = `${S().orders.length}/${S().parcel.length}/${LIFE.k.SV.cash}`;
      const was = this.was;
      this.was = n;
      if (was != null && was != n) F.draw();
    },
  });

  // ---------- weather
  F.app('weather', {
    n: 'Weather',
    c: '#4c89c0',
    i: svg('<circle cx="31" cy="17" r="9" fill="#ffc72e"/><path d="M13 38a9 9 0 0 1 1-18 12 12 0 0 1 22-1 9.500 9.500 0 0 1 1 19z" fill="#fff"/>'),
    view() {
      const C = LIFE.clock,
        s = S(),
        k = C.kind(),
        part = (s.h / 6) | 0,
        f = C.forecast(s.day),
        t = C.forecast(s.day + 1),
        row = (d, l, from) => h('ul.parts', null, l.map((q, i) => (i < from ? null : h('li' + (d == s.day && i == part ? '.on' : ''), null, h('span', null, d == s.day && i == part ? 'Now' : C.PARTS[i]), h('span', { html: LIFE.weather.svg(q, i == 0 || i == 3) }), h('b', null, `${C.heat(d, i * 6 + 3)}°`), h('small', null, C.name(q, i * 6 + 1))))));
      const rain = [...f.slice(part), ...t].findIndex((q) => C.KIND[q].wet),
        i = part + rain;
      return [
        h('div.sky', null, h('span', { html: LIFE.weather.svg(k, LIFE.k.night() > 0.5) }), h('b', null, `${C.heat()}°`), h('span', null, C.name(k), h('small', null, `Sunrise 6:20 am, sunset 6:30 pm`))),
        h('p', null, rain < 0 ? 'No rain today or tomorrow. A good time to be on the river.' : rain == 0 ? (LIFE.bag.count('bag', 'payung') ? 'It’s raining. Your umbrella is in your bag.' : 'It’s raining. Without an umbrella you tire quickly out there.') : `${C.name(i < 4 ? f[i] : t[i - 4], 12)} ${i < 4 ? 'this' : 'tomorrow'} ${C.PARTS[i % 4].toLowerCase()}. ${LIFE.bag.have('payung') ? 'Take your umbrella.' : 'The Marketplace has umbrellas.'}`),
        f.slice(part).some((q, i) => i + part && C.KIND[q].wet) ? h('p', null, 'The rain waters the plants beside your house.') : null,
        h('h3', null, 'Today'),
        row(s.day, f, part),
        h('h3', null, 'Tomorrow'),
        row(s.day + 1, t, 0),
        s.set.rain ? null : h('p.wait', null, 'Weather is switched off in Settings, so the sky stays clear.'),
      ];
    },
  });

  // ---------- contacts
  let line = null; // what the person on the phone just said
  F.app('contacts', {
    n: 'Contacts',
    c: '#6d5a47',
    i: svg('<circle cx="24" cy="17" r="8" fill="#ffc72e"/><path d="M9 41c1-11 7-15 15-15s14 4 15 15z" fill="#fff"/>'),
    title: (w) => (w ? LIFE.people.WHO[w].n : 'Contacts'),
    view(w) {
      const P = LIFE.people;
      if (!w)
        return Object.keys(P.WHO)
          .filter((id) => id != 'bank' && P.known(id))
          .map((id) => h('button.li.msg.two2', { 'data-key': id, onclick: () => ((line = null), F.go('contacts', id)) }, h('span.face', { html: P.face(id) }), h('span.txt', null, h('b', null, P.WHO[id].n), h('small', null, P.WHO[id].s, h('br'), P.now(id)))));
      return [
        h('div.who', null, h('span.face', { html: P.face(w) }), h('p.it', { role: 'status' }, line?.w == w ? line.t : { nini: 'Yes, sayang?', kopi: 'Abang Kopi here. What do you need?', kedai: 'Kedai Haji Salleh, good day!', bengkel: 'Workshop. Is it sinking?', galeri: 'Hello, this is Lina.', limah: 'Speak up, I’m frying!', daud: 'Hm?', rina: 'Cikgu Rina speaking.' }[w])),
        h('div.rows', null, P.calls(w).map((c, i) => h('button.row' + (c.off ? '.poor' : ''), { 'data-key': 'c' + i, disabled: !!c.off, onclick: () => ((line = { w, t: c.go() }), LIFE.k.G.ding([587, 740], 0.04), F.draw()) }, h('span.txt', null, h('b', null, c.n), c.off ? h('small', null, c.off) : null), c.r && !c.off ? h('span.gain', null, c.r) : null))),
        h('div.afoot0.say', null, h('button', { 'data-key': 'msg', onclick: () => F.go('messages', w) }, 'Write a message')),
      ];
    },
    left() {
      line = null;
    },
  });

  // ---------- tasks
  F.app('tasks', {
    n: 'Tasks',
    c: '#1f7a4d',
    i: svg('<path d="M12 8h24v33H12z" fill="#fff"/><path d="M19 5h10v6H19z" fill="#ffc72e"/><path d="M17 19l2.500 2.500L24 17M17 30l2.500 2.500L24 28M28 20h5M28 31h5" fill="none" stroke="#1f7a4d" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>'),
    badge: () => 0,
    view() {
      const l = LIFE.tasks.open(),
        d = LIFE.tasks.done(),
        fmt = (t, v) => (t.cash ? money(v) : t.m ? `${Math.round(v)} m` : Math.floor(v));
      return [
        d.length ? h('p.wait', null, `${d.length} of ${Object.keys(LIFE.tasks.LIST).length} tasks and ${Object.values(S().mis).filter((m) => m.done).length} of ${Object.keys(LIFE.missions.M).length} jobs done.`) : null,
        l.length
          ? l.map((t) =>
              h(
                'div.task',
                null,
                h('span', null, t.today ? h('em', null, 'Today') : t.big ? h('em', null, 'Job') : null, h('b', null, t.n), h('strong', null, money(t.pay))),
                h('p', null, t.d),
                h('i', { style: `--p:${Math.min(1, t.p / t.of)}`, role: 'img', 'aria-label': `${fmt(t, t.p)} of ${fmt(t, t.of)}` }),
                h('small', null, `${fmt(t, Math.min(t.p, t.of))} of ${fmt(t, t.of)}`),
                t.pin || t.at
                  ? h(
                      'button',
                      {
                        'data-key': 'pin' + t.id,
                        onclick: () => {
                          LIFE.route.set(t.pin || t.at);
                          F.go('maps');
                        },
                      },
                      'Show me the way',
                    )
                  : null,
                // a job can be handed back; its giver will ask again
                t.big
                  ? h('button.link2', { 'data-key': 'drop' + t.id, onclick: () => (this.sure == t.id ? (LIFE.missions.fail(t.id.slice(1), `${t.n}: not today, then`), (this.sure = null)) : (this.sure = t.id), F.draw()) }, this.sure == t.id ? 'Really give up this job?' : 'Give up this job')
                  : null,
              ),
            )
          : h('p.empty', null, S().did.hello ? 'All done. Nini Siti will think of something tomorrow.' : 'Your tasks start when you come home. Choose Village life in the main menu, or tie up at your own landing.'),
        d.length ? h('h3', null, 'Done') : null,
        d.length ? h('ul.log', null, d.map((t) => h('li', null, h('span', null, t.n), h('b.in', { html: LIFE.panel.ICON.tick })))) : null,
      ];
    },
  });

  // ---------- settings
  F.app('settings', {
    n: 'Settings',
    c: '#5f6f7c',
    i: svg('<path d="M9 15h14M35 15h4M9 24h4M25 24h14M9 33h17M38 33h1" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="29" cy="15" r="4.500" fill="#ffc72e"/><circle cx="19" cy="24" r="4.500" fill="#ffc72e"/><circle cx="32" cy="33" r="4.500" fill="#ffc72e"/>'),
    view() {
      const { G } = LIFE.k,
        s = S().set,
        on = [
          [1, 'On'],
          [0, 'Off'],
        ],
        put = (k) => (v) => {
          s[k] = v;
          LIFE.save.soon();
          F.draw();
        };
      return [
        F.seg('Sound', on, G.mute ? 0 : 1, (v) => (G.setMute(!v), F.draw())),
        F.seg(
          'Volume',
          [
            [0, 'Quiet'],
            [1, 'Normal'],
            [2, 'Loud'],
          ],
          G.loud(),
          (v) => (G.loud(v), G.ding([660, 880], 0.08), F.draw()),
        ),
        LIFE.k.touchy() && navigator.vibrate ? F.seg('Vibration', on, G.shy ? 0 : 1, (v) => (G.still(!v), G.buzz(60), F.draw())) : null,
        F.seg(
          'Text',
          [
            [0, 'Normal'],
            [1, 'Larger'],
          ],
          document.body.classList.contains('bigger') ? 1 : 0,
          (v) => (LIFE.k.store('ka-big', v), document.body.classList.toggle('bigger', !!v), F.draw()),
        ),
        F.seg('Time passes', on, s.run, put('run')),
        F.seg('Rain and clouds', on, s.rain, put('rain')),
        F.seg(
          'Looking around',
          [
            [0, 'Slow'],
            [1, 'Normal'],
            [2, 'Fast'],
          ],
          s.mouse,
          put('mouse'),
        ),
        F.seg(
          'Looking up and down',
          [
            [0, 'Normal'],
            [1, 'Turned round'],
          ],
          s.flip,
          put('flip'),
        ),
        F.seg(
          'Moving',
          [
            [0, 'Walk'],
            [1, 'Always run'],
          ],
          s.jog,
          put('jog'),
        ),
        F.seg(
          'Camera on foot',
          [
            [0, 'Close'],
            [1, 'Further back'],
          ],
          LIFE.camera.far,
          (v) => (v != LIFE.camera.far && LIFE.camera.next(), F.draw()),
        ),
        F.seg(
          'Wallpaper',
          [
            [0, 'By the hour'],
            [1, 'Songket'],
            [2, 'River'],
          ],
          s.wall,
          put('wall'),
        ),
        h('button.wide', { 'data-key': 'menu', onclick: () => (LIFE.ui.close(), G.pause(true)) }, 'Pause menu'),
      ];
    },
  });
}
