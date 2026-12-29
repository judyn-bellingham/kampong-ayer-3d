'use strict';
// The phone in the player's pocket: T opens and closes it. This file is the phone itself: home screen, going in and out of apps,
// notes that pop up, and the red number on its button. The apps are in apps.js and maps.js.
{
  const h = (...a) => LIFE.ui.el(...a);
  LIFE.add('phone', {
    apps: [], // in the order of the home screen
    at: [], // where we are: [[app, argument], ...]; empty is the home screen

    app(id, o) {
      this.apps.push(Object.defineProperties({ id }, Object.getOwnPropertyDescriptors(o))); // getters stay alive
      this[':' + id] = this.apps[this.apps.length - 1];
    },
    get can() {
      const { G } = LIFE.k,
        P = LIFE.player;
      return G.on && !G.paused && !G.cine && !G.race && !G.tour && !G.timed && !G.wk && G.cop.k != 'stop' && !LIFE.knack.on && (LIFE.mode == 'boat' || (LIFE.mode == 'foot' && !P.job && P.st != 'swim'));
    },
    toggle() {
      if (LIFE.ui.open == 'phone') return LIFE.ui.close();
      if (LIFE.ui.open == 'finder') return LIFE.photos.stop(1);
      if (!this.can) return LIFE.player?.st == 'swim' && LIFE.mode == 'foot' ? LIFE.k.G.say('Not in the water!', 2) : undefined;
      this.at = [];
      this.up();
    },
    // put things into the shop's basket and open it
    basket(l) {
      LIFE.phone[':market'].put(l);
      this.open('market');
    },
    // straight into an app
    open(id, arg) {
      if (!this.can && LIFE.ui.open != 'finder') return;
      this.at = [[id, arg]];
      this.up();
    },
    up() {
      const { G, $ } = LIFE.k;
      const was = LIFE.ui.open == 'phone';
      LIFE.ui.swap('phone');
      $('toast').hidden = true;
      if (!was) {
        G.keys = {};
        G.ding([880, 1175], 0.03);
      }
      this.draw();
    },
    closed() {
      this.app0?.left?.();
      this.app0 = null;
      LIFE.save.soon();
    },
    go(id, arg) {
      this.at.push([id, arg]);
      this.draw();
    },
    back() {
      if (!this.at.length) return LIFE.ui.close();
      this.at.pop();
      this.draw();
    },
    home() {
      if (!this.at.length) return LIFE.ui.close();
      this.at = [];
      this.draw();
    },
    // draw the screen again. The same page keeps its place and its chosen button
    draw() {
      if (LIFE.ui.open != 'phone') return;
      const { $ } = LIFE.k,
        v = $('phv'),
        t = this.at[this.at.length - 1],
        A = t && this[':' + t[0]],
        page = t ? t[0] + ':' + (t[1]?.id ?? t[1] ?? '') : '',
        same = page === this.page,
        body = v.querySelector('.abody'),
        top = same && body ? body.scrollTop : 0,
        key = same ? document.activeElement?.dataset?.key : null;
      if (this.app0 && this.app0 !== A) this.app0.left?.();
      this.app0 = A || null;
      this.page = page;
      v.className = A ? 'inapp' : 'athome';
      $('phone').style.setProperty('--app', A ? A.c : '');
      if (A) {
        const kids = [A.view(t[1])].flat(3).filter((e) => e != null && e !== false),
          foot = kids.filter((e) => e.classList?.contains('afoot0'));
        v.replaceChildren(h('header', null, h('h2', null, A.title?.(t[1]) || A.n)), h('div.abody', null, kids.filter((e) => !foot.includes(e))), ...foot);
        A.shown?.(t[1], same);
        const b = v.querySelector('.abody');
        if (!b.querySelector('button:not(:disabled),a[href],input')) {
          b.tabIndex = 0;
          b.setAttribute('role', 'region');
          b.setAttribute('aria-label', A.title?.(t[1]) || A.n);
        }
      } else v.replaceChildren(...this.front());
      if (top) v.querySelector('.abody').scrollTop = top;
      if (same && !A?.end) {
        if (key) v.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
      } else if (A?.end) v.querySelector('.abody').scrollTop = 1e6;
      if (A?.end && !v.contains(document.activeElement) && !matchMedia('(pointer:coarse)').matches) v.querySelector('.write input')?.focus({ preventScroll: true });
      if (!v.contains(document.activeElement)) (v.querySelector('.abody button:not(:disabled), .abody[tabindex], .afoot0 button:not(:disabled), .icons button') || $('phback')).focus({ preventScroll: true });
      this.t = 9;
      this.tick(0);
    },
    // a number opens the app at that place of the home screen
    digit(n) {
      const a = !this.at.length && this.apps[n];
      if (a) a.tap ? a.tap() : this.go(a.id);
      return !!a;
    },
    // the home screen
    front() {
      const s = LIFE.save.s,
        C = LIFE.clock,
        t = LIFE.tasks.open()[0],
        k = C.kind();
      return [
        h('div.now', null, h('b', { id: 'phbig' }, C.shown.replace(/ .m/, '')), h('span', null, `Day ${s.day}, ${C.PARTS[(s.h / 6) | 0].toLowerCase()}`), h('span.wx', { html: LIFE.weather.svg(k, LIFE.k.night() > 0.5) }, `${C.heat()}° ${C.name(k)}`)),
        t
          ? h('button.next', { onclick: () => this.go('tasks') }, h('small', null, t.today ? 'Today' : 'To do'), h('b', null, t.n), h('span', null, t.d), h('i', { style: `--p:${Math.min(1, t.p / t.of)}` }))
          : null,
        h(
          'div.icons',
          null,
          this.apps.map((a) => {
            const n = a.badge?.() || 0;
            return h('button', { 'data-key': a.id, onclick: () => (a.tap ? a.tap() : this.go(a.id)) }, h('span', { style: `--c:${a.c}`, html: a.i + (n ? `<em aria-hidden="true">${n}</em>` : '') }), a.n, n ? h('span.vh', null, `, ${n} new`) : null);
          }),
        ),
      ].filter(Boolean);
    },

    // ---- notes. w: who it is from, or null
    note(w, t) {
      const { G, $ } = LIFE.k;
      this.badge();
      if (!G.on) return;
      if (LIFE.ui.open == 'phone') {
        // it shows up in the phone by itself
        const a = this.at[this.at.length - 1];
        if (w && a?.[0] == 'messages' && a[1] == w) {
          LIFE.people.read(w);
          this.app0.more(w); // only the talk is drawn again, so that a half written answer stays
        } else if (!a || a[0] == 'messages' || a[0] == 'tasks') this.draw();
        G.ding([1047], 0.04);
        if (w) return;
      }
      const e = $('toast');
      e.replaceChildren(h('span.face', { html: w ? LIFE.people.face(w) : LIFE.panel.ICON.tick }), h('span', null, w ? h('b', null, LIFE.people.WHO[w].n) : null, t.length > 90 ? t.slice(0, 86).replace(/\W?\s\S*$/, '') + '…' : t));
      // a press on the note opens what it is about
      e.onclick = () => {
        if (!this.can || G.paused) return;
        e.hidden = true;
        w ? (this.open('messages'), this.go('messages', w)) : this.open('tasks');
      };
      e.classList.toggle('good', !w);
      e.hidden = false;
      this.left = 6.5;
      G.ding(w ? [1175, 1568] : [], 0.045);
      G.buzz(40);
    },
    badge() {
      const { $ } = LIFE.k,
        n = LIFE.people.unread();
      $('phn').textContent = n;
      $('phn').hidden = !n;
      $('phb').setAttribute('aria-label', n ? `Phone, ${n} new` : 'Phone');
    },
    ready() {
      const { $ } = LIFE.k;
      document.body.classList.toggle('bigger', LIFE.k.stored('ka-big') == '1');
      // the small map is a way into the large one
      const m = $('mini');
      m.setAttribute('role', 'button');
      m.setAttribute('aria-label', 'Small map. Opens the large one');
      m.tabIndex = 0;
      m.onclick = () => this.can && !LIFE.k.G.paused && this.open('maps');
      m.onkeydown = (e) => ['Enter', ' '].includes(e.key) && (e.preventDefault(), e.stopPropagation(), m.click());
      $('phback').onclick = () => this.back();
      $('phhome').onclick = () => this.home();
      $('phoff').onclick = () => LIFE.ui.close();
      // a keyboard on the glass covers the lower part of the page: the phone moves up and gets shorter
      const vv = self.visualViewport,
        fit = () => {
          const k = Math.round(innerHeight - vv.height - vv.offsetTop),
            on = k > 110 && document.activeElement?.tagName == 'INPUT';
          this.keyboard(on ? k : 0, Math.round(vv.height));
        };
      vv?.addEventListener('resize', fit);
      vv?.addEventListener('scroll', fit);
      LIFE.on('tasks', () => ['tasks', undefined].includes(this.at[this.at.length - 1]?.[0]) && this.draw());
      LIFE.on('pin', () => this.app0?.live?.());
    },
    keyboard(k, h) {
      const s = document.body.style;
      document.body.classList.toggle('kbd', !!k);
      s.setProperty('--kb', k + 'px');
      s.setProperty('--vh', h + 'px');
      const b = document.querySelector('#phv .abody');
      if (k && b && this.app0?.end) b.scrollTop = 1e6;
    },
    // in a race, a shift or on the tour it stays in the pocket, and so does its button
    hud() {
      const { G, $ } = LIFE.k,
        off = !!(G.race || G.tour || G.timed);
      if ($('phb').hidden !== off) $('phb').hidden = off;
    },
    step(dt) {
      if (this.left > 0 && (this.left -= dt) <= 0) LIFE.k.$('toast').hidden = true;
    },
    tick(dt) {
      if (LIFE.ui.open != 'phone') return;
      this.app0?.frame?.();
      if ((this.t = (this.t || 0) + dt) < 0.5) return;
      this.t = 0;
      const { $, txt, night } = LIFE.k,
        C = LIFE.clock,
        w = LIFE.save.s.set.wall,
        q = (LIFE.save.s.h ?? 0),
        sky = w ? ['', 'songket', 'river', 'dusk', 'night'][w] : night() > 0.55 ? 'night' : q < 8.5 ? 'dawn' : q > 16.8 ? 'dusk' : 'day';
      txt('phc', C.shown);
      txt('phd', `Day ${LIFE.save.s.day}`);
      if ($('phbig')) txt('phbig', C.shown.replace(/ .m/, ''));
      if ($('phone').dataset.sky != sky) $('phone').dataset.sky = sky;
      this.app0?.live?.();
    },
    reset() {
      this.at = [];
      this.left = 0;
      if (!LIFE.k?.$) return;
      LIFE.k.$('toast').hidden = true;
      this.badge();
    },
  });
}
