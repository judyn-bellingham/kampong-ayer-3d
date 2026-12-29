'use strict';
// Things the player can use: doors, the boat, a way out of the water. The closest one in reach shows its name, and E uses it.
{
  LIFE.add('interact', {
    things: [],
    now: null,
    // o: { x, y, z, r: reach, label: () => words or null, use: () => {}, any: 1 when it need not be in front }
    thing(o) {
      this.things.push(o);
      return o;
    },
    ready() {
      const b = LIFE.k.$('use');
      b.addEventListener('click', () => {
        this.use();
        LIFE.k.cv.focus({ preventScroll: true });
      });
      b.oncontextmenu = (e) => e.preventDefault();
    },
    // a system can offer something for this moment only, such as stepping ashore
    offer(o) {
      this.extra = o;
    },
    step() {
      let best = null;
      if (LIFE.mode == 'foot' && !LIFE.player.job && !['sit', 'lie'].includes(LIFE.player.st) && !LIFE.ui.still && !LIFE.knack.on) {
        const p = LIFE.player,
          fx = Math.cos(p.a),
          fz = -Math.sin(p.a);
        let m = 1e9;
        for (const o of this.things) {
          const dx = o.x - p.x,
            dz = o.z - p.z,
            d = Math.hypot(dx, dz);
          if (d > o.r || Math.abs(o.y - p.y) > 1.3) continue;
          const turned = d > 0.35 && !o.any ? 1 - (dx * fx + dz * fz) / d : 0; // 0 in front, 2 behind
          if (turned > 1.35) continue;
          const q = d + turned * 0.8 + (o.low ? 0.9 : 0) - (o.high ? 1.5 : 0);
          if (q < m && o.label()) {
            m = q;
            best = o;
          }
        }
      }
      if (this.extra && (!best || this.extra.first)) best = this.extra;
      this.extra = null;
      this.now = best;
    },
    use() {
      const o = this.now;
      if (!o || LIFE.k.G.paused || LIFE.ui.still || LIFE.photos.on) return;
      this.now = null;
      o.use();
    },
    reset() {
      this.now = this.extra = null;
      this.show();
    },
    hud() {
      this.show();
    },
    show() {
      const { $, txt } = LIFE.k,
        o = LIFE.k.G.paused || LIFE.ui.still || LIFE.photos.on || LIFE.knack.on ? null : this.now,
        s = o ? o.label() : '';
      if (this.shown !== !!s) $('use').hidden = !(this.shown = !!s);
      if (s) txt('usel', s);
    },
  });
}
