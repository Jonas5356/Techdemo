'use strict';
/* Porträts für Dialoge: Brustbilder 64x72, gemalt aus denselben Angaben wie die Figuren (G.CAST).
   Drei Bilder je Figur: 0 ruhig, 1 sprechend (Mund offen), 2 Blinzeln. */
(() => {
  const PW = 64, PH = 72, R = G.ramp, WHITE = [250, 246, 238], INK = [40, 24, 30];
  G.PW = PW; G.PH = PH;

  function paint(o, fr) {
    const p = new G.Pix(PW, PH), cx = 32, cy = 31, rx = o.small ? 13.5 : 14, ry = o.small ? 15 : 16;
    const sk = R(o.skin, 7, .66, .8), hair = R(o.hair || '#4a2e1c', 7), coat = R(o.coat || '#555', 7), hst = o.hairStyle || 'short';
    const isDress = !!o.dress, body = isDress ? R(o.bodice || o.dress, 7) : coat, iris = R(o.eyes || '#4a6aa8', 5);
    const top = y => (x, yy) => yy < y;

    // Haare hinten
    if (hst === 'braids') for (const bx of [16, 48]) { for (let i = 0; i < 8; i++) p.ell(bx + Math.sin(i) * .6, 36 + i * 3.6, 3.4, 2.6, hair, { rim: .15, spec: .3 }); p.ell(bx, 66, 3.6, 2.6, R(o.bow, 5), { spec: .5 }); }
    if (hst === 'bun') p.ell(cx, 30, rx + 3, ry + 1, hair, { rim: .15, clip: (x, y) => y < 44 });
    if (hst === 'short' && !o.hat) p.ell(cx, 29, rx + 1.4, ry, hair, { rim: .15, clip: top(38) });
    if (hst === 'scarf') p.poly([[cx - rx - 3, 22], [cx + rx + 3, 22], [cx + rx + 4, 50], [cx - rx - 4, 50]], R(o.scarf, 6), { sh: 'cyl', rim: .15 });

    // Rumpf
    p.poly([[3, PH], [8, 60], [18, 53], [46, 53], [56, 60], [61, PH]], body, { sh: 'cyl', rim: .14, amb: .32 });
    if (o.puff) for (const sx of [9, 55]) p.ell(sx, 62, 8.5, 8, body, { rim: .14 });
    if (!isDress) {
      const sh = R(o.shirt || '#f0ebe0', 5);
      p.poly([[24, 53], [40, 53], [32, PH - 2]], sh, { v: .82 });
      if (o.vest) { const v = R(o.vest, 6); p.poly([[22, 56], [29, 60], [30, PH], [20, PH]], v, { sh: 'cyl', rim: .1 }); p.poly([[42, 56], [35, 60], [34, PH], [44, PH]], v, { sh: 'cyl', rim: .1 }); for (let k = 0; k < 3; k++) p.ell(28, 63 + k * 3.5, .9, .9, R('#e8c060', 4), { spec: 1 }); }
      if (o.tie) p.poly([[30, 54], [34, 54], [35, 66], [32, 70], [29, 66]], R(o.tie, 6), { sh: 'cyl', rim: .1 });
      if (o.bowtie) { const t = R(o.bowtie, 5); p.poly([[25, 52], [32, 55], [25, 58]], t, { sh: 'cyl', rim: .2 }); p.poly([[39, 52], [32, 55], [39, 58]], t, { sh: 'cyl', rim: .2 }); p.ell(32, 55, 1.6, 1.6, t); }
      const lp = R(G.dk(o.coat || '#555', .8), 6);
      p.poly([[22, 53], [16, 56], [24, PH], [28, 62]], lp, { sh: 'cyl', rim: .12 }); p.poly([[42, 53], [48, 56], [40, PH], [36, 62]], lp, { sh: 'cyl', rim: .12 });
      if (o.chain) for (let i = 0; i < 9; i++) p.set(35 + i, 66 + Math.round(Math.sin(i * .5) * 2), [240, 200, 90]);
    } else {
      if (o.apron) { const a = R(o.apron, 6); p.poly([[24, 58], [40, 58], [41, PH], [23, PH]], a, { v: .82, rim: .1 }); p.line(24, 58, 19, 53, a[3]); p.line(40, 58, 45, 53, a[3]); }
      if (o.collar) { const c = R(o.collar, 5); for (let i = 0; i < 9; i++) p.ell(23 + i * 2.25, 54 + Math.sin(i / 8 * Math.PI) * 2, 1.8, 1.8, c, { v: .85 }); }
      if (o.brooch) p.ell(32, 59, 2.4, 2.8, R('#f0e0c8', 5), { spec: 1, rim: .15 });
      if (o.sash) p.rect(14, 68, 36, 4, (i, j) => p.rv(R(o.sash, 6), .55 + (j % 2) * .15, i, j));
    }
    // Hals, Ohren, Gesicht
    p.cap(cx, 42, cx, 52, 5.2, 5.6, sk, { v: .5 });
    p.ell(cx, 49.5, 5, 1.6, sk, { v: .22, alpha: 140 });
    if (hst !== 'scarf') for (const ex of [cx - rx, cx + rx]) { p.ell(ex, 33, 2.8, 4.2, sk, { rim: .15 }); p.ell(ex, 33, 1.2, 2.2, sk, { v: .48 }); }
    p.ell(cx, cy, rx, ry, sk, { rim: .08, amb: .45 });
    // Augen: groß, mit Glanzlicht
    const ey = 33;
    for (const s of [-1, 1]) {
      const ex = cx + s * 6.5;
      if (fr === 2) { for (let i = -3; i <= 3; i++) p.set(Math.round(ex + i), ey + (Math.abs(i) > 2 ? 0 : 1), INK); }
      else {
        p.ell(ex, ey, 3.6, 3, [WHITE, WHITE], { v: 1 });
        p.ell(ex + .2, ey + .3, 2.3, 2.8, iris, { clip: (x, y) => (x + .5 - ex) ** 2 / 13 + (y + .5 - ey) ** 2 / 9 < 1 });
        p.rect(Math.round(ex) - 1, ey, 2, 2, INK);
        p.set(Math.round(ex) - 1, ey - 1, WHITE); p.set(Math.round(ex) + 1, ey + 1, [255, 255, 255]);
        for (let i = -3; i <= 3; i++) p.set(Math.round(ex + i), ey - 3 + (Math.abs(i) > 2 ? 1 : 0), INK);
      }
      if (o.lashes) { p.set(Math.round(ex + s * 4), ey - 3, INK); p.set(Math.round(ex + s * 4.5), ey - 4, INK); }
      // Brauen
      const bc = G.shade(o.brow || o.beardColor || o.hair || '#4a2e1c', o.beardColor ? .95 : .8);
      for (let i = -3; i <= 3; i++) { p.set(Math.round(ex + i), ey - 6 - (Math.abs(i) < 2 ? 1 : 0), bc); if (o.beard === 'kaiser') p.set(Math.round(ex + i), ey - 5 - (Math.abs(i) < 2 ? 1 : 0), G.shade(bc, .85)); }
    }
    // Nase, Wangen, Mund
    p.set(cx + 1, 38, sk[2]); p.set(cx + 1, 39, sk[2]); p.set(cx - 1, 39, sk[1]); p.set(cx - 1, 37, sk[6]);
    for (const s of [-1, 1]) p.ell(cx + s * 9, 39.5, 3.2, 1.8, [[246, 140, 140], [246, 140, 140]], { v: 0, alpha: 110 });
    const lip = G.hex(o.lip || '#b0505a');
    if (fr === 1) { p.ell(cx, 43.5, 2.8, 2, [[110, 30, 40], [110, 30, 40]], { v: 0 }); p.rect(cx - 2, 42, 4, 1, WHITE); p.rect(cx - 1, 45, 3, 1, [210, 100, 110]); }
    else { for (let i = -3; i <= 3; i++) p.set(cx + i, 43.5 + (Math.abs(i) === 3 ? -1 : 0), G.shade(lip, .8)); p.set(cx, 44.5, G.shade(lip, 1.15)); }

    // Haare vorne
    if (hst === 'short') {
      if (!o.hat) { p.ell(cx, 22, rx + 1, 10, hair, { rim: .15, spec: .4, clip: (x, y) => y < 21 + Math.max(0, x - cx) * .35 - Math.max(0, cx - x) * .1 }); }
      for (const s of [-1, 1]) p.poly([[cx + s * (rx - 1), 22], [cx + s * (rx + 1), 22], [cx + s * (rx + .5), 34], [cx + s * (rx - 1.5), 32]], hair, { sh: 'cyl', rim: .1 });
    }
    if (hst === 'bald') { for (const s of [-1, 1]) p.ell(cx + s * (rx - .5), 30, 3.4, 7, hair, { rim: .15, spec: .3 }); p.ell(cx - 5, 19, 4, 2, sk, { v: 1 }); }
    if (hst === 'bun') {
      p.ell(cx, 11, 8, 6.5, hair, { rim: .15, spec: .4 });
      for (const s of [-1, 1]) p.ell(cx + s * 7.5, 21, 9.5, 8, hair, { rim: .14, spec: .35, clip: (x, y) => y < 26 && (s < 0 ? x <= cx : x >= cx) });
      for (const s of [-1, 1]) p.ell(cx + s * (rx + .5), 31, 3.5, 7, hair, { rim: .15 });
    }
    if (hst === 'braids') {
      p.ell(cx, 22, rx + 1.5, 10.5, hair, { rim: .15, spec: .4, clip: (x, y) => y < 22 + (Math.floor(x / 3) % 2) * 2 });
      for (const s of [-1, 1]) p.ell(cx + s * 10, 15, 4.5, 3, R(o.bow, 5), { spec: .6, rim: .12 });
    }
    if (hst === 'scarf') {
      const sc = R(o.scarf, 6);
      p.ell(cx, 23, rx + 3.5, 13, sc, { rim: .14, clip: top(25) });
      for (const s of [-1, 1]) p.poly([[cx + s * (rx + 3.5), 22], [cx + s * (rx - 1), 24], [cx + s * (rx - .5), 44], [cx + s * (rx + 3.5), 48]], sc, { sh: 'cyl', rim: .14 });
      // unterm Kinn gebunden: Bahnen laufen zusammen, Knoten, zwei Zipfel
      for (const q of [-1, 1]) { p.poly([[cx + q * (rx + 3.5), 38], [cx + q * (rx - 1), 38], [cx + q * 1, 49], [cx + q * 1, 55], [cx + q * (rx - 2), 51]], sc, { sh: (x, y, u, t) => .62 - q * .14 - t * .2 + Math.sin((x * q + y) * .9) * .12 }); p.poly([[cx, 52], [cx + q * 3, 51], [cx + q * 8, 62], [cx + q * 3, 63]], sc, { sh: (x, y, u, t) => .66 - q * .14 - t * .2, rim: .1 }); }
      p.ell(cx, 52, 3.4, 2.8, sc, { spec: .5, rim: .15 });
      const petal = [236, 214, 160], heart = [250, 244, 230], leaf = [86, 116, 82]; for (const [x, y] of [[21, 19], [29, 13], [38, 15], [44, 21], [16, 31], [15, 42], [48, 31], [49, 42], [22, 48], [42, 48]]) { p.set(x, y, heart); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (p.a(x + u, y + v)) p.set(x + u, y + v, petal); p.set(x + 1, y + 2, leaf); }
      p.ell(cx, 24.5, rx - 1, 2, hair, { clip: top(26) });
    }
    // Bärte
    if (o.beard === 'kaiser') {
      const b = R(o.beardColor || '#eeeae2', 6);
      for (const s of [-1, 1]) p.ell(cx + s * 11.5, 43, 5, 8, b, { rim: .12, spec: .2 });
      p.poly([[cx - 11, 39], [cx - 3, 39.5], [cx, 40.5], [cx + 3, 39.5], [cx + 11, 39], [cx + 9, 42], [cx + 3, 41.5], [cx, 41.5], [cx - 3, 41.5], [cx - 9, 42]], b, { sh: 'cyl', rim: .12 });
    }
    if (o.beard === 'full') { const b = R(o.beardColor || o.hair, 6); p.ell(cx, 47, rx + .5, 11, b, { rim: .14, spec: .15, clip: (x, y) => y > 39 + Math.abs(x - cx) * -.25 || Math.abs(x - cx) > rx - 3 }); for (const s of [-1, 1]) p.ell(cx + s * 4.2, 40.5, 5, 2.6, b, { rim: .15 }); p.rect(cx - 2, 43, 5, 1, G.shade(o.lip || '#a85a50', .85)); }
    if (o.beard === 'mustache') { const b = R(o.beardColor || o.hair, 6); for (const s of [-1, 1]) p.ell(cx + s * 4.2, 41, 5, 2.6, b, { rim: .15, spec: .2 }); }
    // Monokel
    if (o.monocle) { const m = R('#e8c060', 5); for (let a = 0; a < 6.28; a += .25) p.set(Math.round(cx + 6.5 + Math.cos(a) * 4.5), Math.round(ey + Math.sin(a) * 4.2), m[3]); for (let i = 0; i < 14; i++) p.set(cx + 10 + (i >> 2), ey + 4 + i, m[3]); }
    // Zwicker
    if (o.glasses) { const m = R('#c8c4c8', 5); for (const s of [-1, 1]) for (let a = 0; a < 6.28; a += .2) p.set(Math.round(cx + s * 6.5 + Math.cos(a) * 3.8), Math.round(ey + Math.sin(a) * 3.4), m[3]); p.line(cx - 3, ey - 1, cx + 3, ey - 1, m[3]); }
    // Hüte
    if (o.hat === 'bowler') {
      const h = R(o.hatColor || '#2a2420', 7);
      p.ell(cx, 12, rx - .5, 10, h, { rim: .15, spec: .8, clip: top(18) });
      p.rect(cx - rx + 1, 15, rx * 2 - 2, 3, G.shade(o.band || '#6a3a2a', 1));
      p.ell(cx, 19, rx + 6, 3.6, h, { flat: true, rim: .15 });
    }
    if (o.hat === 'kepi') {
      const h = R(o.hatColor || '#2a3050', 7);
      p.ell(cx, 15, rx, 8, h, { rim: .15, clip: (x, y) => y < 21 }); p.rect(cx - rx + 1, 16, rx * 2 - 2, 3, G.shade(o.band || '#b83030', 1));
      p.ell(cx, 21.5, rx - 1, 2.6, R('#1a1a22', 5), { flat: true, spec: .6 });
    }
    if (o.hat === 'cap') {
      const h = R(o.hatColor || '#5a5040', 7);
      p.ell(cx, 18, rx + 3, 9, h, { rim: .15, clip: top(21) });
      p.ell(cx, 21, rx - 1, 3, R(G.dk(o.hatColor || '#5a5040', .7), 5), { flat: true, rim: .1 });
      p.ell(cx + 2, 10, 1.4, 1.2, h);
    }
    p.inner(.9).outline(.3);
    return p.canvas();
  }
  const cache = {};
  G.portrait = id => {
    if (cache[id]) return cache[id];
    const o = Object.assign({}, G.CAST[id], id === 'emil' ? { monocle: true } : {});
    const [c, x] = G.cv(PW * 3, PH);
    for (let f = 0; f < 3; f++) x.drawImage(paint(o, f), f * PW, 0);
    return cache[id] = c;
  };
})();
