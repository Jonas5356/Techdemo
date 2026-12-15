'use strict';
/* Prozedurale Pixel-Figuren: 4 Richtungen x 3 Bilder (Stand, Schritt L, Schritt R) */
(() => {
  const { R, B, sh } = G, FW = 18, FH = 26;
  const EYE = '#2a1812';
  function body(x, o, dir, fr) {
    const P = (c, a, b, w, h) => R(x, c, a + 1, b + 1, w, h), PB = (c, a, b, w, h, k) => B(x, c, a + 1, b + 1, w, h, k);
    const sk = o.skin || '#e8b896', hair = o.hair || '#4a2e1c', coat = o.coat, wide = o.wide ? 1 : 0;
    const step = fr === 1 ? -1 : fr === 2 ? 1 : 0, side = dir >= 2;
    const lo = step < 0 ? 1 : 0, ro = step > 0 ? 1 : 0; // angehobenes Bein
    // Beine / Rock
    if (o.dress) {
      const dc = o.dress;
      if (!side) { P(o.shoes || '#2a1a14', 5, 22 - lo, 3, 2); P(o.shoes || '#2a1a14', 8, 22 - ro, 3, 2); }
      else { P(o.shoes || '#2a1a14', 6 + step, 22, 3, 2); P(sh(o.shoes || '#2a1a14', .7), 8 - step, 22, 3, 2); }
      for (let y = 14; y <= 22; y++) { const hw = 3 + Math.round((y - 14) * (side ? .45 : .4)) + wide; P(dc, 8 - hw, y, hw * 2, 1); P(sh(dc, .78), 8 + hw - 1, y, 1, 1); P(sh(dc, 1.12), 8 - hw, y, 1, 1); }
      P(sh(dc, .7), 4 - wide, 22, 8 + wide * 2, 1);
      if (o.apron && side) { PB(o.apron, 8, 12, 3, 9, .6); }
      if (o.sash) P(o.sash, 5 - wide, 14, 6 + wide * 2, 1);
    } else {
      const L = o.legs || '#3a3030', S = o.shoes || '#1e1612';
      if (!side) {
        PB(L, 5, 17, 3, 5 - lo); PB(L, 8, 17, 3, 5 - ro); P(S, 5, 22 - lo, 3, 2); P(S, 8, 22 - ro, 3, 2);
      } else {
        PB(sh(L, .78), 7 - step * 2, 17, 3, 5); P(sh(S, .8), 7 - step * 2, 22, 3, 2);
        PB(L, 7 + step * 2, 17, 3, 5); P(S, 7 + step * 2, 22, 4, 2);
      }
    }
    // Rumpf
    const tw = side ? 6 : 8 + wide * 2, tx = side ? 5 : 4 - wide;
    PB(o.dress ? o.dress : coat, tx, 10, tw, o.dress ? 5 : 7);
    if (!o.dress && !side && dir === 0) {
      if (o.shirt !== false) P(o.shirt || '#f2eee4', 7, 10, 2, 3);
      if (o.vest) { P(o.vest, 7, 12, 2, 4); P(sh(o.vest, 1.3), 7, 13, 1, 1); P(sh(o.vest, 1.3), 7, 15, 1, 1); }
      if (o.tie) P(o.tie, 7, 10, 2, 2);
      if (o.chain) { P('#e8c050', 9, 14, 1, 1); P('#e8c050', 10, 13, 1, 1); }
      if (o.apron) PB(o.apron, 5, 12, 6, 10, .5);
    }
    if (o.dress && dir === 0) { P(o.collar || '#f4f0e6', 6, 10, 4, 1); if (o.apron) PB(o.apron, 5 - wide, 12, 6 + wide * 2, 10, .5); }
    if (o.dress && dir === 1 && o.apron) P(o.apron, 5, 13, 6, 1);
    if (o.coattails && !side && !o.dress) { P(sh(coat, .85), 4, 17, 2, 3); P(sh(coat, .85), 10, 17, 2, 3); }
    if (o.coattails && side) P(sh(coat, .8), 4, 16, 2, 4);
    // Arme
    const ac = o.sleeve || (o.dress ? o.dress : coat), hand = o.gloves || sk;
    if (!side) {
      const al = step, ar = -step;
      PB(ac, 2 - wide, 10 + Math.max(0, al), 2, 6); P(hand, 2 - wide, 16 + Math.max(0, al), 2, 1);
      PB(ac, 12 + wide, 10 + Math.max(0, ar), 2, 6); P(hand, 12 + wide, 16 + Math.max(0, ar), 2, 1);
      if (o.puff) { P(sh(ac, 1.15), 1 - wide, 10, 3, 2); P(sh(ac, 1.15), 12 + wide, 10, 3, 2); }
    } else {
      PB(ac, 7 + step, 11, 2, 5); P(hand, 7 + step, 16, 2, 1);
      if (o.puff) P(sh(ac, 1.15), 6, 10, 3, 2);
    }
    // Kopf
    const hb = o.hat === 'bowler' || o.hat === 'cap';
    if (dir === 1) { // Rücken
      PB(sk, 5, 3, 6, 7); PB(hair, 5, 2, 6, o.hairStyle === 'bald' ? 3 : 7, .6);
      if (o.hairStyle === 'bun') { PB(hair, 6, 0, 4, 3); P(sh(hair, .7), 6, 7, 4, 1); }
      if (o.hairStyle === 'braids') { P(hair, 6, 9, 1, 4); P(hair, 9, 9, 1, 4); if (o.bow) P(o.bow, 6, 13, 4, 1); }
      if (o.hairStyle === 'scarf') { PB(o.scarf, 5, 1, 6, 6); P(o.scarf, 7, 7, 2, 2); }
    } else if (!side) { // vorne
      PB(sk, 5, 3, 6, 7, .5);
      P(EYE, 6, 6, 1, 1); P(EYE, 9, 6, 1, 1); P(sh(sk, .85), 7, 8, 2, 1);
      if (o.glasses) { P('#c8c0a8', 6, 6, 1, 1); P('#c8c0a8', 9, 6, 1, 1); P('#8a7a5a', 7, 6, 2, 1); }
      const hs = o.hairStyle;
      if (hs === 'short' || !hs) { P(hair, 5, 2, 6, 2); P(hair, 5, 4, 1, 2); P(hair, 10, 4, 1, 2); P(hair, 6, 4, 2, 1); }
      if (hs === 'bald') { P(hair, 5, 4, 1, 3); P(hair, 10, 4, 1, 3); }
      if (hs === 'bun') { P(hair, 5, 2, 6, 2); P(hair, 5, 4, 1, 3); P(hair, 10, 4, 1, 3); PB(hair, 6, 0, 4, 2); }
      if (hs === 'braids') { P(hair, 5, 2, 6, 2); P(hair, 5, 4, 1, 1); P(hair, 10, 4, 1, 1); P(hair, 4, 5, 1, 7); P(hair, 11, 5, 1, 7); if (o.bow) { P(o.bow, 4, 1, 2, 2); P(o.bow, 10, 1, 2, 2); } }
      if (hs === 'scarf') { PB(o.scarf, 4, 1, 8, 4); P(o.scarf, 4, 5, 1, 3); P(o.scarf, 11, 5, 1, 3); P('#f4f0e6', 6, 2, 1, 1); P('#f4f0e6', 9, 3, 1, 1); }
      if (o.beard === 'mustache') P(o.beardColor || hair, 6, 8, 4, 1);
      if (o.beard === 'kaiser') { const bc = o.beardColor || '#e8e4dc'; P(bc, 5, 6, 1, 4); P(bc, 10, 6, 1, 4); P(bc, 5, 8, 6, 1); P(bc, 4, 9, 1, 1); P(bc, 11, 9, 1, 1); }
    } else { // Seite (rechts)
      PB(sk, 5, 3, 6, 7, .5); P(sk, 11, 6, 1, 2); P(EYE, 9, 6, 1, 1); P(sh(sk, .8), 7, 6, 1, 2);
      const hs = o.hairStyle;
      if (hs === 'short' || !hs) { P(hair, 5, 2, 6, 2); P(hair, 5, 4, 2, 4); }
      if (hs === 'bald') P(hair, 5, 4, 2, 3);
      if (hs === 'bun') { P(hair, 5, 2, 6, 2); P(hair, 5, 4, 2, 4); PB(hair, 3, 2, 3, 3); }
      if (hs === 'braids') { P(hair, 5, 2, 6, 2); P(hair, 5, 4, 2, 3); P(hair, 5, 7, 1, 6); if (o.bow) P(o.bow, 4, 1, 3, 2); }
      if (hs === 'scarf') { PB(o.scarf, 4, 1, 7, 4); P(o.scarf, 4, 5, 3, 3); P(o.scarf, 3, 5, 1, 3); }
      if (o.beard === 'mustache') P(o.beardColor || hair, 9, 8, 3, 1);
      if (o.beard === 'kaiser') { const bc = o.beardColor || '#e8e4dc'; P(bc, 7, 6, 2, 4); P(bc, 9, 8, 3, 1); P(bc, 12, 9, 1, 1); }
    }
    if (o.hat === 'bowler') { const c = o.hatColor || '#24201e'; P(c, 4, 3, 8, 1); PB(c, 5, 0, 6, 3); P(sh(c, 1.5), 5, 2, 6, 1); }
    if (o.hat === 'cap') { const c = o.hatColor || '#5a5040'; PB(c, 5, 1, 6, 3); if (dir === 0) P(sh(c, .7), 5, 4, 6, 1); if (side) P(sh(c, .7), 10, 4, 3, 1); }
  }
  G.charSheet = o => {
    const [c, x] = G.cv(FW * 3, FH * 4);
    for (let d = 0; d < 4; d++) for (let f = 0; f < 3; f++) {
      const [fc, fx] = G.cv(FW, FH);
      if (d === 3) { fx.translate(FW, 0); fx.scale(-1, 1); }
      body(fx, o, d === 3 ? 2 : d, f);
      G.outline(fc, o.outline || '#20140e');
      x.drawImage(fc, f * FW, d * FH);
    }
    return c;
  };
  G.FW = FW; G.FH = FH;
  // Katze: 2 Bilder je Richtung (0 rechts, 1 links), Bild 2 = sitzend
  G.catSheet = () => {
    const [c, x] = G.cv(FW * 3, FH * 2);
    for (let d = 0; d < 2; d++) for (let f = 0; f < 3; f++) {
      const [fc, fx] = G.cv(FW, FH); if (d) { fx.translate(FW, 0); fx.scale(-1, 1); }
      const P = (col, a, b, w, h) => R(fx, col, a + 1, b + 1, w, h), g = '#8a7a66', s = '#5a4c3e';
      if (f < 2) {
        B(fx, g, 3, 17, 9, 4); for (let i = 4; i < 11; i += 2) P(s, i, 17, 1, 3);
        B(fx, g, 11, 14, 4, 4); P(g, 11, 13, 1, 1); P(g, 14, 13, 1, 1); P('#c8d040', 13, 15, 1, 1); P('#e8b0a0', 15, 16, 1, 1);
        const k = f ? 1 : 0; P(s, 4 + k, 21, 1, 2); P(g, 6 - k, 21, 1, 2); P(s, 9 + k, 21, 1, 2); P(g, 11 - k, 21, 1, 2);
        P(g, 1, 14, 1, 4); P(g, 2, 17, 1, 1); P(s, 1, 13, 1, 1);
      } else {
        B(fx, g, 5, 15, 6, 8); for (let i = 16; i < 22; i += 2) P(s, 5, i, 6, 1);
        B(fx, g, 5, 10, 6, 5); P(g, 5, 9, 1, 1); P(g, 10, 9, 1, 1); P('#c8d040', 6, 12, 1, 1); P('#c8d040', 9, 12, 1, 1); P('#e8b0a0', 7, 13, 2, 1);
        P(g, 11, 20, 3, 1); P(g, 13, 18, 1, 2);
      }
      G.outline(fc); x.drawImage(fc, f * FW, d * FH);
    }
    return c;
  };
  /* Besetzung */
  G.CAST = {
    player: { name: 'Sie', skin: '#e6b48e', hair: '#5a3a22', coat: '#6a5038', legs: '#5a4430', vest: '#8a6a3a', tie: '#7a2a2a', hat: 'bowler', hatColor: '#2a2420', shoes: '#1e1612' },
    emil: { name: 'Gutsherr Emil von Ebersthal', skin: '#e2a888', hair: '#b8b2a8', hairStyle: 'bald', beard: 'kaiser', beardColor: '#eae6de', coat: '#2e3a2c', legs: '#3a3630', vest: '#6a5a3a', chain: true, coattails: true },
    helene: { name: 'Helene von Ebersthal', skin: '#f0c8aa', hair: '#8a4a26', hairStyle: 'bun', dress: '#8a6a9a', puff: true, collar: '#f6f2ea', shoes: '#3a2a2a' },
    clara: { name: 'Clara', skin: '#f2c8a8', hair: '#d8b060', hairStyle: 'braids', bow: '#4a7ab8', dress: '#f0ece0', sash: '#4a7ab8', shoes: '#4a3020', small: true },
    wenzel: { name: 'Wenzel, der Diener', skin: '#e0b090', hair: '#8a8680', coat: '#1e1c1e', legs: '#1e1c1e', vest: '#3a3438', tie: '#f2eee4', gloves: '#f4f2ee', coattails: true },
    anezka: { name: 'Anežka, die Köchin', skin: '#eab08e', hair: '#3a2418', hairStyle: 'scarf', scarf: '#b83a2a', dress: '#3a5a8a', apron: '#f2eee2', wide: true, sleeve: '#e8e0d0', shoes: '#2a1a12' },
    josef: { name: 'Josef, Kutscher und Gärtner', skin: '#d8986e', hair: '#5a3a1e', beard: 'mustache', hat: 'cap', hatColor: '#4a4a3a', coat: '#6a6a50', sleeve: '#e6e0cc', legs: '#4e3e2c', vest: '#3e3a30', shirt: '#e6e0cc' },
  };
})();
