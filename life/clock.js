'use strict';
// The day and the weather. One second of play is one minute in the village, so a day lasts 24 minutes.
// The forecast is worked out from the day and the saved game, so what the phone says for tomorrow is what comes.
{
  const RATE = 1 / 60, // hours a second
    PARTS = ['Night', 'Morning', 'Afternoon', 'Evening'], // six hours each
    KIND = {
      sun: { n: 'Sunny', night: 'Clear', grey: 0, wet: 0 },
      cloud: { n: 'Cloudy', night: 'Cloudy', grey: 0.5, wet: 0 },
      rain: { n: 'Rain', night: 'Rain', grey: 0.88, wet: 0.65 },
      storm: { n: 'Thunderstorm', night: 'Thunderstorm', grey: 1, wet: 1 },
    };
  const hash = (a, b) => {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  LIFE.add('clock', {
    PARTS,
    KIND,
    hash,
    grey: 0, // how overcast the sky is drawn, 0 to 1
    wet: 0, // how hard it rains, 0 to 1
    flash: 0,

    get s() {
      return LIFE.save.s;
    },
    // hours since the first midnight, for things that are due later
    get now() {
      return this.s.day * 24 + (this.s.h ?? 0);
    },
    // does time pass, and is there weather? Tours, races and timed shifts keep the light they were made for
    get live() {
      const { G } = LIFE.k;
      return !!G.on && !G.tour && !G.race && !G.timed;
    },
    text(h = this.s.h ?? 0) {
      const m = Math.floor(h * 60 + 0.01) % 1440;
      return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'am' : 'pm'}`;
    },
    // for the screen: in steps of five minutes, so that it does not flicker
    get shown() {
      return this.text(Math.floor((this.s.h ?? 0) * 12 + 0.001) / 12);
    },
    // Brunei: bright mornings, and showers that build up in the afternoon
    forecast(day) {
      if (!this.s.set.rain) return ['sun', 'sun', 'sun', 'sun']; // switched off in Settings
      if (day <= 1) return ['sun', 'sun', 'cloud', 'sun'];
      if (day == 2) return ['sun', 'sun', 'rain', 'cloud'];
      const odds = [
        [0.55, 0.85, 1],
        [0.62, 0.9, 1],
        [0.36, 0.6, 0.84],
        [0.5, 0.78, 0.94],
      ];
      return odds.map((o, i) => {
        const r = hash(day * 4 + i, this.s.id % 9973);
        return r < o[0] ? 'sun' : r < o[1] ? 'cloud' : r < o[2] ? 'rain' : 'storm';
      });
    },
    kind(day = this.s.day, h = this.s.h ?? 0) {
      return this.forecast(day)[Math.min(3, (h / 6) | 0)];
    },
    name(k, h = this.s.h ?? 12) {
      return KIND[k][h < 6 || h >= 18.7 ? 'night' : 'n'];
    },
    // degrees, warmest at about two in the afternoon
    heat(day = this.s.day, h = this.s.h ?? 12) {
      const k = KIND[this.kind(day, h)];
      return Math.round(27.5 + 4.2 * Math.cos(((h - 14) / 24) * 6.2832) - k.grey * 1.6 - k.wet * 2 + hash(day, 5) * 1.4);
    },

    reset() {
      const { G, hour, setTime } = LIFE.k,
        s = this.s;
      if (!G) return;
      this.ease = null;
      this.flash = 0;
      this.base = null; // the next lightning starts from the light of its own moment
      if (!G.on) {
        // back to the main menu, which keeps its own time of day
        this.grey = this.wet = 0;
        if (this.playing) setTime(this.title);
        this.playing = 0;
        this.hush();
        return;
      }
      if (!this.playing) this.title = hour();
      this.playing = 1;
      this.fresh = 0;
      if (!this.live) {
        this.grey = this.wet = 0;
        if (s.h != null) setTime(this.title);
      } else if (s.h == null) {
        s.h = hour();
        this.fresh = 1;
      }
      else if (Math.abs(s.h - hour()) > 0.05) this.ease = { h: hour(), t: 0, len: ((s.h - hour() + 24) % 24) + 0.01 }; // the light runs on to the hour of the saved game
      this.last = hour();
    },
    // jump to a time of day, at once
    set(h, day) {
      const s = this.s;
      s.h = h;
      if (day) s.day = day;
      this.ease = null;
      this.settle();
    },
    settle() {
      const k = KIND[this.kind()],
        on = this.live && this.s.set.rain;
      this.grey = on ? k.grey : 0;
      this.wet = on ? k.wet : 0;
      LIFE.k.setTime(this.s.h);
      this.last = LIFE.k.hour();
    },
    // time goes by: orders arrive, food ages, savings grow
    pass(h) {
      const s = this.s;
      while (h > 0) {
        const q = Math.min(h, 0.25);
        h -= q;
        s.h += q;
        if (s.h >= 24) {
          s.h -= 24;
          s.day++;
          LIFE.emit('day', s.day);
        }
        LIFE.emit('time', this.now);
      }
    },
    step(dt) {
      const { hour, setTime, calm } = LIFE.k,
        s = this.s;
      if (!this.live) return;
      // the time of day was chosen somewhere else, such as in Settings. Time only goes forwards: from evening to morning is one night,
      // so that orders, plants and shops are never confused by a clock that ran back
      if (Math.abs(hour() - this.last) > 1e-6) {
        const to = hour();
        this.pass((to - s.h + 24) % 24);
        s.h = to;
        this.ease = null;
        this.last = to;
      }
      if (this.ease) {
        const E = this.ease;
        E.t = Math.min(1, E.t + dt / 2.6);
        const k = E.t * E.t * (3 - 2 * E.t);
        setTime((E.h + E.len * k) % 24, E.t < 1);
        if (E.t >= 1) this.settle();
        this.last = hour();
        return;
      }
      if (s.set.run) this.pass(dt * RATE);
      const K = KIND[this.kind()],
        on = s.set.rain,
        go = (v, to) => v + Math.max(-dt / 14, Math.min(dt / 14, to - v)),
        g = go(this.grey, on ? K.grey : 0);
      const dry = this.wet < 0.02;
      this.wet = go(this.wet, on && this.grey > 0.6 ? K.wet : 0);
      if (dry && this.wet >= 0.02 && LIFE.mode == 'foot' && !LIFE.house.roofed(LIFE.player.x, LIFE.player.z))
        LIFE.k.G.say(LIFE.bag.count('bag', 'payung') ? 'It starts to rain. Up goes the umbrella' : LIFE.bag.have('payung') ? 'It starts to rain, and your umbrella is at home' : 'It starts to rain', 3);
      if (Math.abs(s.h - hour()) > 0.033 || Math.abs(g - (this.drawn ?? 0)) > 0.02) {
        this.grey = this.drawn = g;
        setTime(s.h, true);
        this.last = hour();
      } else this.grey = g;
      if (this.wet > 0.8 && !calm && (this.bolt = (this.bolt ?? 9) - dt) < 0) {
        this.bolt = 14 + LIFE.rnd() * 26;
        this.flash = 1;
        this.boom = 0.7 + LIFE.rnd() * 2.2;
      }
      if (this.boom > 0 && (this.boom -= dt) <= 0) LIFE.noise(2.6, 110, 0.34);
    },

    // called by app.js each time it works out the light: clouds take the colour and the sun away
    paint(U, sun, hemi, fog, grade) {
      const g = this.grey,
        n = LIFE.k.night(),
        { T } = LIFE.k,
        c = (this.c ??= new T.Color());
      U.cv.value = g;
      fog.near = 900 - 760 * this.wet - 260 * g;
      fog.far = 7200 - 3600 * g - 1700 * this.wet;
      if (g < 0.001) return;
      const d = 1 - n * 0.9;
      U.top.value.lerp(c.set('#7d8b98').multiplyScalar(d * d), g * 0.86);
      U.low.value.lerp(c.set('#a9b4ba').multiplyScalar(d * d), g * 0.86);
      U.glow.value.lerp(c.set('#8d979e'), g * 0.8).multiplyScalar(1 - 0.45 * g);
      fog.color.copy(U.low.value);
      hemi.color.lerp(U.low.value, g * 0.6);
      hemi.intensity *= 1 + 0.12 * g;
      sun.intensity *= 1 - 0.86 * g;
      sun.color.lerp(c.set('#dfe6ea'), g * 0.7);
      grade.sat.value *= 1 - 0.2 * g;
    },

    // ---- rain: streaks that fall round the camera, and never under the player's own roof
    ready() {
      const { T, small, hideInMirror } = LIFE.k,
        H = LIFE.house,
        n = (this.n = small ? 650 : 1400),
        g = new T.InstancedBufferGeometry();
      // each drop is a thin strip that always shows its flat side
      g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('q', new T.InstancedBufferAttribute(Float32Array.from({ length: n * 3 }, LIFE.rnd), 3));
      const m = (this.rain = new T.Mesh(
        g,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          uniforms: { t: { value: 0 }, w: { value: 0 }, c: { value: new T.Color() }, h: { value: new T.Vector4(H.SITE.x, H.SITE.z, Math.cos(H.a), Math.sin(H.a)) }, y: { value: H.Y } },
          vertexShader: `attribute vec3 q;uniform float t,y;uniform vec4 h;varying float a;
void main(){vec3 B=vec3(22.,13.,22.),v=vec3(1.6,-11.-4.*fract(q.x*7.),.7),p=q*B+v*t;p=cameraPosition+mod(p-cameraPosition+B*.5,B)-B*.5;
float d=distance(p,cameraPosition);a=smoothstep(.7,2.5,d)*smoothstep(12.,7.,d)*step(0.,p.y);
vec2 o=p.xz-h.xy,l=vec2(o.x*h.z-o.y*h.w,o.x*h.w+o.y*h.z);if(l.x>-8.8&&l.x<5.8&&l.y>10.&&l.y<25.2&&p.y<(l.y>21.?y+2.5:y+5.))a=0.;
p+=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*position.x*max(.005,d*.0012)-normalize(v)*position.y*.55;a*=1.-position.y*.8;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
          fragmentShader: `uniform vec3 c;uniform float w;varying float a;void main(){gl_FragColor=vec4(c,a*w*.7);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
        }),
      ));
      m.frustumCulled = false;
      m.renderOrder = 4;
      m.visible = false;
      LIFE.group.add(m);
      hideInMirror.push(m);
    },
    tick(dt, t) {
      const { G, hemi, night } = LIFE.k,
        m = this.rain;
      if (!m) return;
      const w = this.live ? this.wet : 0;
      m.visible = w > 0.02 && !LIFE.places.now;
      if (m.visible) {
        const u = m.material.uniforms;
        u.t.value = t % 600;
        u.w.value = 0.5 + 0.5 * w;
        u.c.value.copy(hemi.color).multiplyScalar(0.8 + hemi.intensity * 1.3 * (1 - night() * 0.6));
        m.geometry.instanceCount = Math.round(this.n * Math.min(1, w));
        // drops on the river near the player
        if (!G.paused && (this.drip = (this.drip || 0) - dt) < 0) {
          this.drip = 0.5;
          const p = LIFE.at || G,
            a = LIFE.rnd() * 6.3,
            r = 4 + LIFE.rnd() * 12;
          LIFE.k.ringAt(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, 0.03);
        }
      }
      if (this.flash > 0) {
        this.base ??= hemi.intensity;
        this.flash = Math.max(0, this.flash - dt * 2.4);
        hemi.intensity = this.base * (1 + 1.5 * this.flash);
        if (!this.flash) this.base = null;
      }
      this.sound(w, G);
    },
    sound(w, G) {
      const v = G.paused || G.mute || !G.on || document.hidden ? 0 : w;
      if (!G.ac || (!this.vol && !v)) return;
      if (!this.vol) {
        const c = G.ac,
          b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
          d = b.getChannelData(0),
          s = c.createBufferSource();
        for (let i = 0; i < d.length; i++) d[i] = LIFE.rnd() * 2 - 1;
        s.buffer = b;
        s.loop = true;
        this.flt = c.createBiquadFilter();
        this.flt.type = 'lowpass';
        this.vol = c.createGain();
        this.vol.gain.value = 0;
        s.connect(this.flt).connect(this.vol).connect(c.destination);
        s.start();
      }
      // on the roof it drums, outside it hisses
      const roof = LIFE.out && LIFE.house.roofed(LIFE.player.x, LIFE.player.z);
      this.vol.gain.setTargetAtTime(v * (roof ? 0.085 : 0.05), G.ac.currentTime, 0.3);
      this.flt.frequency.setTargetAtTime(roof ? 700 : 5200, G.ac.currentTime, 0.2);
    },
    hush() {
      if (this.vol) this.vol.gain.value = 0;
      if (this.rain) this.rain.visible = false;
    },
    // is the player getting rained on?
    get out() {
      return this.live && this.wet > 0.15 && LIFE.mode == 'foot' && !LIFE.house.roofed(LIFE.player.x, LIFE.player.z);
    },
  });
}
