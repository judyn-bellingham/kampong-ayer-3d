'use strict';
// Clothes. Each set is a description that app.js turns into a figure, the same way it makes the passengers.
{
  const SKIN = ['#e6b594', '#c08d6a', '#9a6a48', '#7d5338', '#5f3f2b'],
    OUTFITS = {
      harian: { n: 'White shirt', s: 'What you wear every day', f: { sh: '#f3efe4', tr: '#39424d', hair: '#1a1310' } },
      bola: { n: 'Yellow football shirt', s: 'For the national team', f: { sh: '#f2c21c', tr: '#17181c', hair: '#1a1310' } },
      batik: { n: 'Batik shirt', s: 'Smart enough for a visit', f: { sh: '#b4532a', tr: '#2d3340', hair: '#1a1310', batik: 1 } },
      nelayan: { n: 'Fishing clothes', s: 'A straw hat keeps the sun off', f: { sh: '#5b7f8f', tr: '#5a4c3c', hat: '#d8c48c', cone: 1 } },
      hujan: { n: 'Yellow raincoat', s: 'Rain doesn’t tire you out', f: { sh: '#f5c21b', tr: '#f0b80f', cap: '#f5c21b' } },
      melayu: { n: 'Baju Melayu', s: 'With sampin and songkok', f: { sh: '#1f7a5a', tr: '#1f7a5a', hair: '#1a1310', songkok: 1, sampin: '#7a2230', long: 1 } },
      kurung: { n: 'Baju kurung', s: 'With a tudung', f: { sh: '#a63d6a', tr: '#8c2f58', scarf: '#f1dcc4', skirt: 1 } },
    };
  LIFE.add('wardrobe', {
    OUTFITS,
    SKIN,
    // the name of the figure for what the player wears now
    look() {
      const s = LIFE.save.s,
        k = `me:${s.wear}:${s.skin}`;
      LIFE.k.FOLK[k] ??= { ...OUTFITS[s.wear].f, sk: SKIN[s.skin], p: 160 };
      return k;
    },
    wear(id) {
      const s = LIFE.save.s;
      if (!OUTFITS[id] || !s.own[id] || s.wear == id) return;
      s.wear = id;
      LIFE.player.dress();
      LIFE.k.G.noise(0.16, 1600, 0.04);
      LIFE.emit('dressed', id);
      LIFE.save.soon();
    },
    skin(i) {
      LIFE.save.s.skin = i;
      LIFE.player.dress();
      LIFE.save.soon();
    },
    // clothes from a parcel go on the rail
    hang(id) {
      LIFE.save.s.own[id] = 1;
      LIFE.save.soon();
    },
  });
}
