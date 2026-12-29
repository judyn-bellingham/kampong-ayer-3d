'use strict';
// Money. The boat game keeps the wallet; this keeps the list of what came in and went out, and the savings.
// A fine, a tow or a repair can empty the wallet, but never the savings.
{
  const SHARE = 0.01, // of the savings, each night
    MOST = 500; // cents
  LIFE.add('bank', {
    SHARE,
    MOST,
    // app.js calls this for every payment. c: cents in or out
    note(c, big) {
      if (!c) return;
      const { G } = LIFE.k,
        s = LIFE.save.s,
        w =
          this.why ||
          (big
            ? 'Boat workshop'
            : G.race
              ? 'Race prize'
              : c == 20
                ? 'Recycling'
                : c == 50
                  ? 'Tip for tidy parking'
                  : c == 100
                    ? 'Nini, for petrol'
                    : c > 0
                      ? 'Taxi fare'
                      : G.shop
                        ? 'Boat repair'
                        : c == -100
                          ? 'Flipped the boat'
                          : c == -1000
                            ? 'Tow and tape'
                            : 'Police fine'),
        l = s.log[s.log.length - 1];
      this.why = '';
      if (w == 'Recycling') LIFE.emit('trash');
      if (l && l.w == w && l.d == s.day && w == 'Recycling') l.c += c;
      else s.log.push({ c, w, d: s.day, h: s.h ?? 0 });
      if (s.log.length > 40) s.log.shift();
    },
    pay(c, why) {
      if (LIFE.k.SV.cash < c) return false;
      this.why = why;
      LIFE.k.G.pay(-c, 1);
      return true;
    },
    get(c, why) {
      this.why = why;
      LIFE.k.G.pay(c, 1);
    },
    // move money into the savings (c above 0) or out of them
    move(c) {
      const { SV, G, save } = LIFE.k,
        s = LIFE.save.s;
      c = c > 0 ? Math.min(c, SV.cash) : -Math.min(-c, s.sav);
      if (!c) return 0;
      SV.cash -= c;
      s.sav += c;
      s.log.push({ c: -c, w: c > 0 ? 'To savings' : 'From savings', d: s.day, h: s.h ?? 0, s: 1 });
      if (s.log.length > 40) s.log.shift();
      G.ding([700, 880], 0.05);
      if (c > 0) LIFE.emit('saved', 0);
      save();
      return c;
    },
    ready() {
      LIFE.on('day', () => {
        const s = LIFE.save.s,
          c = Math.min(MOST, Math.round(s.sav * SHARE));
        if (!c) return;
        s.sav += c;
        s.log.push({ c, w: 'Profit share on savings', d: s.day, h: 0, s: 1 });
        if (s.log.length > 40) s.log.shift();
      });
    },
  });
}
