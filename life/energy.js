'use strict';
// How much energy the player has. Walking, running and swimming use it; food, sitting down and sleep bring it back.
// It never touches the boat: driving costs a little energy, but a tired driver drives as well as ever.
{
  const LOW = 12;
  LIFE.add('energy', {
    LOW,
    get v() {
      return LIFE.save.s.en;
    },
    add(n) {
      const s = LIFE.save.s,
        was = s.en;
      s.en = Math.max(0, Math.min(100, s.en + n));
      return Math.round(s.en - was);
    },
    // after a really good meal energy lasts longer, for a few hours
    feed(h) {
      LIFE.save.s.fed = LIFE.clock.now + h;
    },
    get tired() {
      return this.v < LOW;
    },
    step(dt) {
      const P = LIFE.player,
        C = LIFE.clock;
      if (!C.live) return;
      let use = 0.035;
      if (LIFE.mode == 'foot') {
        const v = P.speed;
        if (P.st == 'sit') use = -0.55 * (1 + LIFE.decor.comfort * 0.04) * (LIFE.decor.music() ? 1.6 : 1);
        else if (P.st == 'lie') use = 0;
        else if (P.st == 'swim') use = 0.22 + v * 0.06;
        else use += v > 2.9 ? 0.26 : v > 0.5 ? 0.05 : 0;
        // cold rain, without an umbrella or a raincoat
        const wet = C.out && P.st != 'swim' && !LIFE.bag.count('bag', 'payung') && LIFE.save.s.wear != 'hujan';
        if (wet) {
          use += 0.14 * C.wet;
          if ((this.damp = (this.damp || 0) + dt) > 4 && !this.said) {
            this.said = 1;
            LIFE.k.G.say('You’re getting soaked. An umbrella would help', 4);
          }
        } else if (!C.wet) this.damp = this.said = 0;
      } else if (this.v < 25) use = 0;
      if (use > 0 && LIFE.save.s.fed > C.now) use *= 0.55;
      this.snack();
      this.add(-use * dt);
      if (this.tired && !this.low) {
        this.low = 1;
        if (LIFE.out) LIFE.k.G.say('You’re tired. Eat something, sit down, or go to bed', 5);
      } else if (this.v > LOW + 8) this.low = 0;
    },
    // on a chair or a bench one can let an hour go by
    pause1() {
      LIFE.interact.offer({
        label: () => 'Let an hour go by',
        use: () => {
          const { TT, G } = LIFE.k;
          TT.dip(() => {
            if (LIFE.player.st != 'sit') return;
            LIFE.clock.pass(1);
            LIFE.clock.settle();
            LIFE.energy.add(6);
            G.say(`It is ${LIFE.clock.text()}`, 2.5);
          });
        },
      });
    },
    // tired, and there is something to eat in the bag: one press is enough
    snack() {
      const P = LIFE.player;
      this.sat = P.st == 'sit' && LIFE.mode == 'foot' ? (this.sat || 0) + 1 : 0;
      if (this.sat > 40 && !LIFE.ui.open && !P.job) return this.pause1();
      if (LIFE.mode != 'foot' || P.st == 'swim' || P.job || LIFE.ui.open || this.v > 25) return;
      const q = LIFE.bag.list('bag').filter((e) => LIFE.bag.ITEMS[e.id].k == 'food').sort((a, b) => LIFE.bag.gives(a) - LIFE.bag.gives(b))[0];
      if (q) LIFE.interact.offer({ label: () => `${LIFE.bag.wet(q.id) ? 'Drink' : 'Eat'}: ${LIFE.bag.ITEMS[q.id].n.replace(/,.*/, '').toLowerCase()}, +${LIFE.bag.gives(q)} energy`, use: () => LIFE.bag.eat('bag', q) });
    },
    hud() {
      if (!LIFE.out) return;
      const { txt, $ } = LIFE.k,
        s = LIFE.save.s,
        e = Math.round(s.en);
      if (e !== this.shown) {
        this.shown = e;
        $('hE').style.width = e + '%';
        $('hE').style.background = e < LOW + 8 ? 'var(--bad)' : '';
        $('hE').parentNode.setAttribute('aria-valuenow', e);
      }
      txt('hD', `Day ${s.day}, ${LIFE.clock.shown}`);
    },
    reset() {
      this.low = this.said = this.damp = 0;
      this.shown = -1;
    },
  });
}
