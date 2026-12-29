'use strict';
// Life in the village: walking about, living in a house, and stepping on and off the boat.
// app.js is still the boat game and draws everything. It shares its tools once (LIFE.use), then calls the systems
// in this folder at the right moments. Every system is one file and adds itself with LIFE.add(name, { ... }).
//
//   use      app.js shares its tools
//   plan     before the river is measured: where decks and walls are
//   build    before the village is finished: shapes
//   ready    everything exists: figures, buttons
//   step     every frame while playing and not paused
//   tick     every frame, also behind menus
//   hud      every frame after the picture's camera is set
//   reset    a new drive starts, or the player goes back to the main menu
{
  const systems = [],
    heard = {},
    all = (name, ...a) => {
      for (const s of systems) s[name]?.(...a);
    };
  const dice = Math.random;
  window.LIFE = {
    rnd: () => dice(), // chance in the life part, apart from the boat game's own
    // the game's soft noises, with that same chance
    noise(...a) {
      const m = Math.random;
      Math.random = dice;
      try {
        this.k.G.noise(...a);
      } finally {
        Math.random = m;
      }
    },
    k: null, // what app.js shares
    // who has the controls: 'boat' (at the helm), 'foot' (walking or swimming), 'ashore' and 'aboard' (on the way between them)
    mode: 'boat',
    get out() {
      return this.mode != 'boat';
    },
    // where the player is when they are not at the helm, for the small map and the other boats
    get at() {
      return this.mode == 'boat' ? null : this.player;
    },
    // small news between the systems: LIFE.on('slept', f), LIFE.emit('slept')
    on(name, f) {
      (heard[name] ??= []).push(f);
    },
    emit(name, v) {
      for (const f of heard[name] || []) f(v);
    },
    add(name, system) {
      this[name] = system;
      systems.push(system);
      return system;
    },
    use(k) {
      this.k = k;
      // things that move: never simplified in the background, never merged
      this.group = new k.T.Group();
      all('use', k);
    },
    plan: () => all('plan'),
    build: () => all('build'),
    ready() {
      all('ready');
      this.k.sc.add(this.group); // only now: app.js tidies empty groups away while it builds
    },
    step: (dt, t) => all('step', dt, t),
    tick: (dt, t) => all('tick', dt, t),
    hud: () => all('hud'),
    // the line at the top of the screen while ashore
    hudline() {
      const { G } = this.k,
        P = this.player,
        h = this.house,
        r = h.room(P.x, P.z),
        d = Math.hypot(P.x - G.x, P.z - G.z),
        name = { living: 'Living room', bedroom: 'Bedroom', hall: 'Hall', bathroom: 'Bathroom', storage: 'Store room', kitchen: 'Kitchen', veranda: 'Veranda' }[r];
      if (this.mode == 'deck') return 'Fishing from the boat';
      if (this.mode != 'foot') return this.mode == 'aboard' ? 'Going aboard' : 'Going ashore';
      if (P.st == 'swim') return 'Swimming · find steps, a jetty or your boat';
      const job = this.missions.line();
      if (job) return job;
      const pin = this.route.line();
      if (pin) return pin;
      if (this.places.now) {
        const shut = this.places.LIST[this.places.now].h[1],
          m = Math.ceil(((shut - (this.save.s.h ?? 0)) * 60) / 5) * 5;
        return `${this.places.name} · ${m < 60 ? `Closes in ${m} min` : `Open until ${this.clock.text(shut)}`}`;
      }
      if (h.inside(P.x, P.z) || name == 'Veranda') return `${h.name} · ${name || 'Home'}`;
      const q = h.icon,
        w = Math.hypot(P.x - q[0], P.z - q[1]);
      if (w < 32) return `${h.name} · Outside`;
      return `Your boat ${Math.round(d / 5) * 5} m · Home ${Math.round(w / 10) * 10} m`;
    },
    reset() {
      this.mode = 'boat';
      document.body.classList.remove('afoot');
      all('reset');
    },
    go(mode) {
      this.mode = mode;
      this.k.redraw(); // shadows are finer on foot
      document.body.classList.toggle('afoot', this.out);
      all('mode', mode);
    },
  };
}
