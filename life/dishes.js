'use strict';
// Ingredients and Bruneian dishes. How a dish is made is a list of steps, which cooking.js turns into a small game.
{
  const { P, L, O, bowl, rice } = LIFE.bag.draw,
    leaf = P('M4 24C8 10 26 4 36 8c0 14-12 26-28 24z', '#3f8f3c') + L('M7 30C14 22 24 14 35 9', '#7fc26a', 1.6);
  Object.assign(LIFE.bag.ITEMS, {
    // ---- to cook with
    ayam: { n: 'Chicken', m: 'Ayam', k: 'cook', c: 60, keep: 1, i: P('M10 8c8-5 20 0 20 10 0 7-5 10-10 10l-7 7c-1 1-2 0-2-1-2 0-3-2-1-3l5-7C9 22 5 12 10 8z', '#e8b88a') + P('M13 11c4-2 10-1 12 4', 'none', ' stroke="#fbe3c8" stroke-width="2.400" stroke-linecap="round"') },
    ambulung: { n: 'Sago starch', m: 'Ambulung', k: 'cook', c: 80, i: P('M9 12c5 3 17 3 22 0 4 8 4 17 0 23H9c-4-6-4-15 0-23z', '#f7f5ee') + P('M11 7h18l2 5c-5 3-17 3-22 0z', '#1f7a4d') + P('M13 20h14v8H13z', '#d8c9a4') },
    binjai: { n: 'Binjai, a sour wild mango', m: 'Binjai', k: 'cook', c: 50, keep: 3, i: P('M20 8c9 0 13 7 12 14-1 8-6 13-13 13S7 30 7 22C7 14 12 8 20 8z', '#a88a4a') + P('M12 16c2-4 6-5 9-5', 'none', ' stroke="#d9c07a" stroke-width="2.600" stroke-linecap="round"') + L('M20 8c0-3 2-4 4-5', '#5b3d27', 2.4) },
    mihun: { n: 'Rice noodles', m: 'Mihun', k: 'cook', c: 45, i: P('M6 13h28v18H6z', '#eef4f2') + L('M9 17c4 3 6-3 11 0s7-2 11 0M9 22c4 3 6-3 11 0s7-2 11 0M9 27c4 3 6-3 11 0s7-2 11 0', '#cfd8cf', 2) + P('M6 13h28v-3H6z', '#2a78b8') },
    taugeh: { n: 'Bean sprouts', m: 'Taugeh', k: 'cook', c: 30, keep: 2, i: L('M8 33c4-8 3-14 8-20M16 35c2-8 6-12 6-21M25 34c0-8 4-12 7-19', '#f4f1ea', 3) + O(16, 11, 3, '#d9c85a') + O(22.5, 12, 3, '#d9c85a') + O(33, 13, 3, '#d9c85a') },
    santan: { n: 'Coconut milk', m: 'Santan', k: 'cook', c: 50, i: P('M11 6h18v29H11z', '#fff') + P('M11 6h18v9H11z', '#1f7a4d') + O(20, 25, 6.5, '#8a5a34') + O(20, 25, 4.6, '#fff') },
    gula: { n: 'Palm sugar', m: 'Gula anau', k: 'cook', c: 45, i: O(20, 26, 13, '#7a4320', 6) + P('M7 18h26v8H7z', '#7a4320') + O(20, 18, 13, '#a8662f', 6) + O(17, 17, 4, '#c98a4a', 1.6) },
    tepung: { n: 'Rice flour', m: 'Tepung beras', k: 'cook', c: 40, i: P('M10 9h20l2 26H8z', '#f4f1ea') + P('M9 15h22l1 9H8z', '#3d6fa8') + P('M10 9h20l-2-4H12z', '#dcd6c6') },
    daun: { n: 'Banana leaf', m: 'Daun pisang', k: 'cook', c: 20, keep: 4, i: leaf },
    serai: { n: 'Lemongrass', m: 'Serai', k: 'cook', c: 20, keep: 4, i: L('M14 35L20 6M20 35l1-30M26 35L23 7', '#a9c46a', 3.4) + L('M14 35l1.500-8M20 35v-9M26 35l-1-8', '#f1ecd0', 4) + P('M12 27h16v3H12z', '#d2402a') },
    ketam: { n: 'Mud crab', m: 'Ketam', k: 'cook', c: 0, v: 380, keep: 1, i: L('M10 24l-6 5M11 27l-5 6M30 24l6 5M29 27l5 6M11 19L5 15M29 19l6-4', '#5f6b3a', 2.6) + O(20, 23, 11, '#6f7d44', 7.5) + P('M7 16c-4-3-3-8 0-9 0 3 2 3 3 3 1 3 0 5-3 6zM33 16c4-3 3-8 0-9 0 3-2 3-3 3-1 3 0 5 3 6z', '#8a5a34') + O(16, 18, 1.4, '#111') + O(24, 18, 1.4, '#111') },
    masin: { n: 'Salted fish', m: 'Ikan masin', k: 'cook', c: 0, v: 300, i: P('M30 20l8-6v12z', '#b08a5a') + O(18, 20, 15, '#c9a26a', 6.5) + P('M5 21q14 9 26 0-13 3-26 0z', '#e6cfa0') + L('M13 17l2 6M18 16l2 7M23 17l2 5', '#9a7444', 1.4) + O(8, 19, 1.4, '#3a2a1a') },
    // ---- for fishing
    joran: { n: 'Fishing rod', m: 'Joran', k: 'gear', c: 600, one: 1, i: L('M7 34L30 6', '#8d6540', 3) + L('M30 6c4 6 4 14 2 22', '#dfe6e8', 1.4) + O(32, 30, 2.6, '#d2402a') + O(12, 28, 3, '#4b4f52') },
    joran2: { n: 'Carbon fishing rod', m: 'Joran karbon', k: 'gear', c: 2400, one: 1, d: 'A stronger line, and longer casts', i: L('M7 34L31 5', '#23272b', 3) + L('M13 27l4-5M20 18l3-4', '#ffc72e', 3.2) + L('M31 5c4 6 4 14 2 22', '#dfe6e8', 1.4) + O(33, 29, 2.6, '#ffc72e') + O(12, 28, 3.4, '#2a78b8') },
    umpan: { n: 'Shrimp bait', m: 'Umpan', k: 'gear', c: 15, i: P('M8 14h24l-3 20H11z', '#5fa8c8') + P('M8 14h24v4H8z', '#3d7f9f') + L('M14 25c2-4 7-3 7 1M19 29c2-4 7-3 7 1', '#f0a08a', 2.8) },
    // ---- quick dishes
    ikangoreng: { n: 'Fried fish and rice', m: 'Ikan goreng', k: 'food', c: 0, v: 200, en: 46, keep: 1, hot: 1, i: bowl('#e9dfc8') + rice + O(19, 15, 9, '#c98a45', 3.6) + P('M27 15l6-3.500v7z', '#c98a45') + O(13, 14.300, 1, '#111') },
    nasimasin: { n: 'Fried rice with salted fish', m: 'Nasi goreng ikan masin', k: 'food', c: 0, v: 380, en: 56, keep: 1, hot: 1, i: bowl('#d9b25a') + O(20, 17, 11, '#e6c878', 6) + [[14, 15], [20, 13], [26, 16], [18, 18], [24, 19]].map((q) => O(q[0], q[1], 1.6, '#9a5a2a')).join('') + O(22, 16, 1.5, '#4f8a3c') + O(15, 18.5, 1.4, '#f7c948') },
    // ---- Bruneian dishes
    katok: { n: 'Nasi katok', m: 'Nasi katok', k: 'food', c: 0, v: 100, en: 44, keep: 1, hot: 1, dish: 1, i: P('M4 15l16-8 16 8-4 19H8z', '#b98a4e') + P('M4 15l16 5 16-5-4 19H8z', '#c99a5e') + O(20, 17, 11, '#fbfaf4', 5) + P('M20 9c6-2 11 1 10 6-1 3-5 4-8 3-3-1-5-7-2-9z', '#b5682f') + O(13, 16, 3.4, '#c0392b', 2.4) },
    bakar: { n: 'Fish grilled in banana leaf', m: 'Ikan bakar', k: 'food', c: 0, v: 340, en: 60, keep: 1, hot: 1, dish: 1, i: leaf + O(20, 21, 12, '#8a4f25', 4.6) + P('M30 17l7-3-1 8z', '#8a4f25') + L('M14 18l3 6M19 17l3 7M24 17l2 6', '#4a2a16', 1.6) + O(11, 21, 1, '#fff') },
    ambuyat: { n: 'Ambuyat with binjai dip', m: 'Ambuyat', k: 'food', c: 0, v: 260, en: 76, keep: 1, hot: 1, dish: 1, i: bowl('#e4e2d6') + O(18, 18, 11, '#f7f6f0', 4) + L('M27 4l-6 15M30 5l-8 14', '#c79a5e', 2) + P('M27 24h11c0 6-2 8-5.500 8S27 30 27 24z', '#d2402a') + O(32.5, 24, 5.5, '#e08a2e', 1.8) },
    soto: { n: 'Soto', m: 'Soto', k: 'food', c: 0, v: 240, en: 62, keep: 1, hot: 1, dish: 1, i: bowl('#d99a3a') + L('M9 19c3-4 5 1 8-1s5 2 8 0 4 1 6-1', '#fbfaf4', 2) + O(24, 16, 5, '#e9c79a', 2.6) + L('M12 16l4 2M15 14l3 3', '#f4f1ea', 1.6) + O(28, 20, 1.6, '#4f8a3c') + O(17, 20, 1.4, '#4f8a3c') },
    sambaludang: { n: 'Prawn sambal and rice', m: 'Sambal udang', k: 'food', c: 0, v: 460, en: 66, keep: 1, hot: 1, dish: 1, i: bowl('#c0392b') + rice + L('M17 19c0-6 8-6 8-1M24 21c0-6 8-6 8-1', '#e8703a', 3.6) },
    ketamcili: { n: 'Chilli crab', m: 'Ketam masak cili', k: 'food', c: 0, v: 620, en: 72, keep: 1, hot: 1, dish: 1, i: bowl('#d2542a') + O(20, 16, 9, '#e8602f', 5) + P('M10 14c-5-2-4-7-1-8 0 3 3 3 3 5zM30 14c5-2 4-7 1-8 0 3-3 3-3 5z', '#e8602f') + O(17, 13, 1.1, '#111') + O(23, 13, 1.1, '#111') },
    penyaram: { n: 'Penyaram, a palm sugar cake', m: 'Penyaram', k: 'food', c: 0, v: 50, en: 15, keep: 3, dish: 1, kuih: 1, i: O(20, 23, 16, '#c98a45', 9) + O(20, 21, 15, '#8a4a22', 7.5) + O(20, 19.500, 8, '#a8622f', 4.4) + O(17, 18, 3, '#c98a4a', 1.2) },
    selurut: { n: 'Selurut, steamed in a leaf cone', m: 'Selurut', k: 'food', c: 0, v: 60, en: 16, keep: 3, dish: 1, kuih: 1, i: P('M9 6h12l-5 29z', '#8fae5a') + P('M20 9h12l-7 26z', '#a9c46a') + L('M10 12l9 1M11 18l7 1M22 15l8 1M23 21l6 1', '#5f8a3c', 1.6) + O(15, 6, 6, '#a8622f', 2.4) + O(26, 9, 6, '#a8622f', 2.4) },
  });
  for (const id in LIFE.bag.ITEMS) LIFE.bag.ITEMS[id].id = id;

  // steps. tap: press quickly, n times. flip: press when it is golden, n times. hold: keep the heat right for s seconds.
  // stir: press in an even rhythm for s seconds. order: put things in, in the order that was shown
  const DISH = {
    katok: {
      use: ['beras', 'ayam', 'cili'],
      makes: 2,
      about: 'Rice, fried chicken and sambal in brown paper. The name comes from knocking, “katok”, on the seller’s door at night.',
      steps: [
        { k: 'flip', t: 'Fry the chicken. Turn it when it is golden', n: 3, v: 0.5 },
        { k: 'tap', t: 'Pound the chillies for the sambal', n: 14 },
        { k: 'order', t: 'Wrap it up', l: ['beras', 'ayam', 'cili'], more: ['telur'] },
      ],
    },
    bakar: {
      use: ['@fish', 'daun', 'serai'],
      at: 'grill',
      learn: 'Nini Siti teaches you after your first fish',
      about: 'Fish rubbed with lemongrass, wrapped in banana leaf and cooked over charcoal.',
      steps: [
        { k: 'tap', t: 'Pound the lemongrass', n: 12 },
        { k: 'hold', t: 'Fan the coals until they glow', s: 5 },
        { k: 'flip', t: 'Turn the fish before the leaf burns', n: 4, v: 0.56 },
      ],
    },
    ambuyat: {
      use: ['ambulung', 'binjai', 'cili'],
      learn: 'Nini Siti teaches you when you can grill a fish',
      about: 'The dish of Brunei: sago starch and hot water, stirred until it is clear and sticky. You twirl it round a bamboo fork, the candas, and dip it in a sour sauce, the cacah.',
      steps: [
        { k: 'hold', t: 'Bring the water just to the boil', s: 5 },
        { k: 'stir', t: 'Stir, in an even rhythm, until it turns clear', s: 6 },
        { k: 'tap', t: 'Pound binjai and chillies for the dip', n: 12 },
      ],
    },
    soto: {
      use: ['mihun', 'ayam', 'taugeh', 'serai'],
      learn: 'Nini Siti teaches you after ambuyat',
      about: 'Noodles in a clear, spiced chicken broth. A favourite at breakfast.',
      steps: [
        { k: 'hold', t: 'Let the broth simmer, not boil', s: 7 },
        { k: 'order', t: 'Fill the bowl', l: ['mihun', 'taugeh', 'ayam', 'serai'], more: [] },
      ],
    },
    sambaludang: {
      use: ['udang', 'cili', 'beras'],
      learn: 'You find out when you catch your first prawns',
      about: 'River prawns in chilli paste, with rice.',
      steps: [
        { k: 'tap', t: 'Pound the chillies', n: 14 },
        { k: 'flip', t: 'Toss the prawns when they turn pink', n: 3, v: 0.72 },
      ],
    },
    ketamcili: {
      use: ['ketam', 'cili', 'telur'],
      learn: 'You find out when you pull up your first crab',
      about: 'Mud crab from your own pot, in a thick chilli and egg sauce.',
      steps: [
        { k: 'hold', t: 'Steam the crab', s: 6 },
        { k: 'tap', t: 'Pound the chillies', n: 14 },
        { k: 'stir', t: 'Stir the egg into the sauce', s: 5 },
      ],
    },
    penyaram: {
      use: ['tepung', 'gula', 'santan'],
      makes: 4,
      learn: 'Nini Siti teaches you after ambuyat',
      about: 'A small round cake with a crisp rim and a soft middle. No wedding without it.',
      steps: [
        { k: 'stir', t: 'Beat the batter, in an even rhythm', s: 6 },
        { k: 'flip', t: 'Lift each cake out when the rim is crisp', n: 4, v: 0.62 },
      ],
    },
    selurut: {
      use: ['tepung', 'gula', 'santan', 'daun'],
      makes: 4,
      learn: 'Nini Siti teaches you after ambuyat',
      about: 'Rice flour, coconut milk and palm sugar, steamed in a leaf rolled into a cone. Push it up from below as you eat.',
      steps: [
        { k: 'stir', t: 'Stir the batter smooth', s: 5 },
        { k: 'order', t: 'Roll and fill the leaf', l: ['daun', 'tepung', 'santan', 'gula'], more: [] },
        { k: 'hold', t: 'Keep the steam steady', s: 6 },
      ],
    },
  };

  LIFE.add('dishes', {
    DISH,
    knows(id) {
      return !DISH[id].learn || !!LIFE.save.s.know[id];
    },
    learn(...l) {
      const s = LIFE.save.s,
        n = l.filter((id) => !s.know[id]);
      for (const id of n) s.know[id] = 1;
      if (!n.length) return;
      LIFE.save.soon();
      LIFE.phone.note(null, `New recipe: ${n.map((id) => LIFE.bag.ITEMS[id].m).join(', ')}`);
    },
    // '@fish' is any fish; the cheapest goes into the pan
    // here: only what is within reach now
    find(id, here) {
      if (id != '@fish') return LIFE.bag.have(id, here) ? id : null;
      let best = null;
      for (const w of here && !LIFE.bag.home ? ['bag'] : ['bag', 'fridge', 'shelf']) for (const q of LIFE.bag.list(w)) if (LIFE.bag.ITEMS[q.id].fish && (!best || LIFE.bag.ITEMS[q.id].v < LIFE.bag.ITEMS[best].v)) best = q.id;
      return best;
    },
    name: (id) => (id == '@fish' ? 'Any fish' : LIFE.bag.ITEMS[id].n.replace(/,.*/, '')),
    can(l) {
      const n = {};
      for (const id of l) n[id] = (n[id] || 0) + 1;
      return Object.keys(n).every((id) => (id == '@fish' ? this.find(id) : LIFE.bag.have(id) >= n[id]));
    },
    spend(l) {
      for (const id of l) LIFE.bag.use(this.find(id, 1) || id);
    },
  });
}
