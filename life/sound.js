'use strict';
// What the village sounds like: water under the planks, birds in the morning, crickets at night, engines far away,
// and the small noises of a house. Everything is made here, there are no recordings.
{
  const near = (v, to, k) => v + (to - v) * k;
  LIFE.add('sound', {
    lv: { water: 0, night: 0, far: 0, hum: 0 },

    start() {
      const { G } = LIFE.k,
        c = G.ac,
        n = c.sampleRate * 3,
        b = c.createBuffer(1, n, c.sampleRate),
        d = b.getChannelData(0);
      let l = 0;
      for (let i = 0; i < n; i++) d[i] = l = l * 0.6 + (LIFE.rnd() * 2 - 1) * 0.4;
      this.out = c.createGain();
      this.out.gain.value = 1;
      this.out.connect(c.destination);
      const loop = (type, f, q) => {
          const s = c.createBufferSource(),
            t = c.createBiquadFilter(),
            g = c.createGain();
          s.buffer = b;
          s.loop = true;
          t.type = type;
          t.frequency.value = f;
          t.Q.value = q;
          g.gain.value = 0;
          s.connect(t).connect(g).connect(this.out);
          s.start(0, LIFE.rnd() * 2);
          return g;
        },
        tone = (l) => {
          const g = c.createGain();
          g.gain.value = 0;
          for (const [f, v, type] of l) {
            const o = c.createOscillator(),
              q = c.createGain();
            o.type = type || 'sine';
            o.frequency.value = f;
            q.gain.value = v;
            o.connect(q).connect(g);
            o.start();
          }
          g.connect(this.out);
          return g;
        };
      this.g = {
        water: loop('lowpass', 420, 0.7),
        far: tone([[62, 0.6, 'sawtooth'], [93, 0.25, 'triangle'], [124.6, 0.18]]),
        hum: tone([[50, 0.7], [100, 0.4], [150, 0.12]]),
        night: tone([]),
      };
      // the far engine is dull: only its low part reaches the shore
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 180;
      this.g.far.disconnect();
      this.g.far.connect(f).connect(this.out);
    },
    // one short sound: from f0 to f1 in d seconds
    chirp(f0, f1, d, v, at = 0, type = 'sine') {
      const c = LIFE.k.G.ac,
        o = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime + at;
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + d);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + d * 0.25);
      g.gain.linearRampToValueAtTime(0, t + d);
      o.connect(g).connect(this.out);
      o.start(t);
      o.stop(t + d + 0.02);
    },
    // a string that is plucked: for the radio
    pluck(f, v, d) {
      const c = LIFE.k.G.ac;
      if (!c || !this.out) return;
      const o = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime;
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * 1.01, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0004, t + d);
      o.connect(g).connect(this.out);
      o.start(t);
      o.stop(t + d + 0.02);
    },
    bird(v) {
      const k = (LIFE.rnd() * 3) | 0,
        f = 2100 + LIFE.rnd() * 1500;
      if (k == 0) for (let i = 0; i < 3 + LIFE.rnd() * 4; i++) this.chirp(f * 1.25, f, 0.07, v, i * 0.11);
      else if (k == 1) (this.chirp(f, f * 1.35, 0.16, v), this.chirp(f * 1.3, f * 0.85, 0.22, v, 0.2));
      else for (let i = 0; i < 2; i++) (this.chirp(f * 0.6, f * 0.72, 0.12, v * 0.9, i * 0.42), this.chirp(f * 0.72, f * 0.5, 0.18, v * 0.9, i * 0.42 + 0.13));
    },
    tick(dt) {
      const { G } = LIFE.k;
      if (!G.ac || G.ac.state != 'running') return;
      if (!this.g) this.start();
      const P = LIFE.player,
        H = LIFE.house,
        foot = LIFE.out,
        quiet = !G.on || G.paused || G.mute || document.hidden || G.race || G.tour || G.cine,
        s = LIFE.save.s,
        h = s?.h ?? 12,
        inside = foot && (!!LIFE.places.now || H.inside(P.x, P.z)),
        wet = LIFE.clock.wet,
        dusk = h > 18.8 || h < 5.4 ? 1 : 0,
        L = this.lv,
        k = Math.min(1, dt * 1.6),
        t = (this.t = (this.t || 0) + dt);
      // waves come and go; in the boat the engine and the bow are louder anyway
      L.water = near(L.water, quiet ? 0 : foot ? (inside ? 0.035 : 0.12) : 0.03, k);
      L.far = near(L.far, quiet || !foot || inside || dusk ? 0 : 0.012 * Math.max(0, Math.sin(t * 0.045)), k);
      L.hum = near(L.hum, !quiet && inside && H.room(P.x, P.z) == 'kitchen' ? 0.012 : 0, k);
      const c = G.ac.currentTime;
      this.g.water.gain.setTargetAtTime(L.water * (0.65 + 0.35 * Math.sin(t * 0.9) * Math.sin(t * 0.37)), c, 0.2);
      this.g.far.gain.setTargetAtTime(L.far, c, 0.3);
      this.g.hum.gain.setTargetAtTime(L.hum, c, 0.3);
      if (quiet) return;
      // birds: most at sunrise, few at noon, none in heavy rain or at night
      if (!dusk && wet < 0.4 && (this.nb = (this.nb ?? 3) - dt) < 0) {
        this.nb = (h < 8.5 ? 3 : h > 16.5 ? 5 : 9) + LIFE.rnd() * 8;
        this.bird((foot ? (inside ? 0.008 : 0.022) : 0.008) * (0.5 + LIFE.rnd() * 0.5));
      }
      // crickets, and now and then a frog
      if (dusk && foot && (this.nc = (this.nc ?? 0) - dt) < 0) {
        this.nc = 0.55 + LIFE.rnd() * 0.5;
        const v = inside ? 0.004 : 0.011;
        for (let i = 0; i < 4; i++) this.chirp(4300, 4250, 0.028, v, i * 0.045, 'triangle');
        if (LIFE.rnd() < 0.09) this.chirp(210, 150, 0.2, v * 4, 0.1, 'triangle');
      }
      if (!foot) return;
      // the house: a clock on the wall, and wood that settles
      if (inside && H.room(P.x, P.z) == 'living' && (this.nt = (this.nt ?? 1) - dt) < 0) {
        this.nt = 1;
        this.tk = !this.tk;
        this.chirp(this.tk ? 2300 : 1900, 1500, 0.018, 0.012, 0, 'triangle');
      }
      if (inside && (this.nw = (this.nw ?? 20) - dt) < 0) {
        this.nw = 25 + LIFE.rnd() * 40;
        this.chirp(170, 120, 0.22, 0.015, 0, 'sawtooth');
      }
    },
  });
}
