'use strict';
// Friends who come to eat at your house. They arrive an hour after you ask, sit down at the kitchen table,
// and go home after the meal, or when nothing is served for too long.
{
  const SEAT = [2.05, 12.98, 0.47, 3], // the chair by the window
    STAY = 3; // hours

  LIFE.add('guests', {
    get g() {
      return LIFE.save.s.guest;
    },
    // can this one be invited now? Returns why not
    why(id) {
      const s = LIFE.save.s,
        h = s.h;
      if (LIFE.villagers.hearts(id) < 2) return 'When you are better friends (2 hearts)';
      if (s.guest) return `${LIFE.villagers.name(s.guest.w)} is coming already`;
      if (s.gday == s.day) return 'One guest a day is enough';
      if (h < 7 || h > 19) return 'Not at this hour';
      return '';
    },
    invite(id) {
      const s = LIFE.save.s;
      s.guest = { w: id, at: LIFE.clock.now + 1, k: 0 };
      s.gday = s.day;
      LIFE.save.soon();
      return `With pleasure! I’ll be there at ${LIFE.clock.text((LIFE.clock.now + 1) % 24)}. ${LIFE.villagers.F[id].like.some((f) => LIFE.bag.ITEMS[f].dish) ? `I love ${LIFE.bag.ITEMS[LIFE.villagers.F[id].like.find((f) => LIFE.bag.ITEMS[f].dish)].m.toLowerCase()}, you know.` : 'What are we having?'}`;
    },
    // is this person at my house, or on the way there and back?
    away(id) {
      const g = this.g;
      return !!g && g.w == id && (g.k > 0 || LIFE.clock.now > g.at - 0.4);
    },
    dishes: () => LIFE.bag.list('bag').filter((q) => LIFE.bag.ITEMS[q.id].hot || LIFE.bag.ITEMS[q.id].dish),
    ready() {
      const H = LIFE.house,
        p = (this.p = H.at(SEAT[0], SEAT[1]));
      LIFE.interact.thing({ x: p[0], y: H.Y, z: p[1], r: 1.9, any: 1, high: 1, label: () => (this.g?.k == 1 && !this.eat ? `Serve ${LIFE.villagers.name(this.g.w)}` : null), use: () => LIFE.panel.show('serve') });
      LIFE.on('time', (now) => {
        const g = this.g;
        if (!g) return;
        if (!g.k && now >= g.at) {
          g.k = 1;
          LIFE.phone.note(g.w, LIFE.house.inside(LIFE.player.x, LIFE.player.z) && LIFE.out ? 'I’m here! Something smells good.' : `I’m at your house. The door was open, so I sat down in the kitchen.`);
        } else if (g.k == 1 && now > g.at + STAY && !this.eat) {
          LIFE.people.msg(g.w, 'I waited, but now I have to go. Next time, perhaps.');
          LIFE.villagers.like(g.w, -6);
          this.end();
        }
      });
    },
    serve(q) {
      const g = this.g,
        V = LIFE.villagers,
        I = LIFE.bag.ITEMS[q.id],
        liked = V.F[g.w].like.includes(q.id);
      LIFE.bag.take('bag', q, 1);
      this.eat = { t: 0, liked, st: q.s || 2, n: I.m };
      LIFE.player.do('eat', 3.4, () => {
        const e = this.eat,
          v = 10 + e.st * 3 + (liked ? 6 : 0);
        LIFE.energy.add(LIFE.bag.gives(q) * 0.6);
        V.like(g.w, v);
        LIFE.k.G.ding([523, 659, 784], 0.06);
        LIFE.k.G.say(liked ? `“${I.m}! My favourite. Did somebody tell you?”` : e.st == 3 ? '“This is better than mine. Don’t repeat that.”' : e.st == 1 ? '“Interesting. Very… interesting.”' : '“Sedap! May I come again?”', 4.5);
        LIFE.emit('hosted', g.w);
        this.eat = { gone: 5 };
        g.k = 2; // fed: after loading the game this one has gone home
        LIFE.save.soon();
      }, q.id);
    },
    end() {
      LIFE.save.s.guest = null;
      this.eat = null;
      LIFE.save.soon();
    },
    step(dt) {
      if (this.eat?.gone && (this.eat.gone -= dt) <= 0) {
        LIFE.k.G.say(`${LIFE.villagers.name(this.g.w)}: “Terima kasih. See you!”`, 3);
        this.end();
      }
    },
    reset() {
      this.eat = null;
    },
    // called by villagers.js: the guest sits at the table
    pose(v, dt, t) {
      const H = LIFE.house,
        r = v.p3.root,
        k = LIFE.villagers.F[v.id].small || 1,
        e = this.eat && !this.eat.gone,
        m = Math.sin(t * 7);
      v.a = H.a + (SEAT[3] * Math.PI) / 2;
      r.position.set(this.p[0], H.Y + SEAT[2] + 0.13 * k, this.p[1]);
      r.rotation.set(0, v.a, 0);
      LIFE.k.pose(v.p3, { l0: 1.5, l1: 1.5, s0: -1.45, s1: -1.45, a0: e ? 1.5 + m * 0.35 : 0.75, a1: 0.7, o0: -0.15, o1: 0.05, sd: 0, ln: 0.02, ht: Math.sin(t * 0.5) * 0.4, hd: 0, m: e ? 0.014 + Math.max(0, m) * 0.03 : 0.012 }, Math.min(1, dt * 8));
    },
  });
  const h = (...a) => LIFE.ui.el(...a);
  LIFE.panel.TITLE.serve = () => (LIFE.guests.g ? `${LIFE.villagers.name(LIFE.guests.g.w)} is at your table` : '');
  LIFE.panel.serve = () => {
    const l = LIFE.guests.dishes();
    return h(
      'div.rows',
      null,
      l.length ? l.map((q, i) => h('button.row', { 'data-key': 's' + i, onclick: () => (LIFE.ui.close(), LIFE.guests.serve(q)) }, h('span.pic', { html: LIFE.bag.pic(q.id) }), h('span.txt', null, h('b', null, LIFE.bag.ITEMS[q.id].n), h('small', { html: q.s ? LIFE.knack.stars(q.s) : '' })))) : h('p.hint', null, 'You have nothing cooked in your bag. The stove is right behind you!'),
    );
  };
}
