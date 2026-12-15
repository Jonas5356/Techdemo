'use strict';
/* Garten und Kulisse vor dem Haus: Boden mit Rasen, Wiese, Feldweg, Rübenfeld und Teich,
   Bäume und Gartenschmuck, dazu eine ausführlichere Fassade. */
(() => {
  const { T, VH, ramp: R, rng } = G, P = G.PROP, S = G.SPRITES, A = G.ART;
  const gold = R('#d0a040', 7), SH = [[30, 20, 40], [30, 20, 40]];
  const sprite = (w, h, fn, ox, oy = 2) => { const p = new G.Pix(w, h); fn(p); p.inner(.9).outline(.3); return { c: p.canvas(), ox: ox ?? w / 2, oy, center: true }; };
  const mk = (w, h, fn, pad = 2, top = 0) => { const p = new G.Pix(w + pad * 2, h + pad * 2 + top); fn(p, pad, pad + top); p.inner(.9).outline(.3); return { c: p.canvas(), ox: pad, oy: pad }; };
  // Blattwerk: Büschel von dunkel innen nach hell oben links
  const foliage = (p, cx, cy, rx, ry, base, n, seed, o = {}) => {
    const g = rng(seed), r = R(base, 9);
    for (let pass = 0; pass < 3; pass++) for (let k = 0; k < n; k++) {
      const a = g() * Math.PI * 2, d = Math.sqrt(g()) * (1 - pass * .18), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
      const lit = -((x - cx) / rx) * .25 - ((y - cy) / ry) * .3;
      p.ell(x, y, (o.blob || 3.2) * (1 - pass * .15) + g() * 1.4, (o.blob || 3.2) * .8 + g(), r, { amb: .3, bias: -.22 + pass * .17 + lit + (g() - .5) * .08, dith: .5 });
    }
  };

  /* ---------- Boden der ganzen Szene ---------- */
  A.hofGround = (room) => {
    const { W, H } = room, ox = room.sx(0), fy = room.sy(0), p = new G.Pix(W, H), g = rng(11);
    const lawn = R('#76ac3e', 9), mead = R('#8aae44', 9), dirt = R('#c09a66', 8), soil = R('#86583a', 8), water = R('#58a6d0', 8), sand = R('#c8b080', 7);
    const TX = x => (x - ox) / T, TZ = y => (y - fy) / T;
    const pond = (X, Z) => ((X - 21.3) / 2.5) ** 2 + ((Z - 6.7) / 2.05) ** 2 + Math.sin(X * 2.1 + Z) * .05;
    const region = (X, Z) => {
      if (pond(X, Z) < 1) return 'water'; if (pond(X, Z) < 1.18) return 'shore';
      if (Z > 11.45 && Z < 13.1) return 'road'; if (Z >= 13.1) return 'field';
      if (X >= -.2 && X <= 18.2 && Z <= 11.2) return 'lawn'; return 'meadow';
    };
    const reg = new Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = TX(x), Z = TZ(y), rg = reg[y * W + x] = region(X, Z); let c;
      if (rg === 'lawn') c = p.rv(lawn, .5 + ((Math.floor((X + 100) / 1.5) % 2) ? .05 : -.03) + Math.sin(x * .05 + Math.sin(y * .07) * 2) * .035, x, y, .7);
      else if (rg === 'meadow') c = p.rv(mead, .47 + Math.sin(x * .03 + Math.sin(y * .05) * 2) * .07 + Math.sin(y * .13 + x * .02) * .04, x, y, .8);
      else if (rg === 'road') { const v = (Z - 11.45) / 1.65 + Math.sin(x * .05) * .02, rut = Math.min(Math.abs(v - .3), Math.abs(v - .72)), mid = Math.abs(v - .51) < .06 + Math.sin(x * .31) * .025; c = mid ? p.rv(mead, .4 + Math.sin(x * .9) * .05, x, y, .8) : p.rv(dirt, .58 - Math.max(0, .1 - rut) * 1.4 + Math.sin(x * .13 + Math.sin(y * .4)) * .03, x, y, .9); }
      else if (rg === 'field') { const row = (y - fy - 13.1 * T) % 12; c = p.rv(soil, .45 + (row < 3 ? -.12 : row < 5 ? .08 : 0) + Math.sin(x * .9 + y * .3) * .04, x, y, .7); }
      else if (rg === 'water') { const d = pond(X, Z); c = p.rv(water, .62 - d * .35 + (Z < 6.2 ? .1 : 0) + (Math.sin(x * .4 + y * 1.3) > .93 ? .25 : 0), x, y, .6); }
      else c = p.rv(sand, .55 + Math.sin(x * .8) * .05, x, y);
      p.set(x, y, c);
    }
    const at = (x, y) => reg[(y | 0) * W + (x | 0)];
    // Halme
    for (let k = 0; k < W * H / 7; k++) { const x = g() * W | 0, y = g() * H | 0, rg = at(x, y); if (rg !== 'lawn' && rg !== 'meadow') continue; const r = rg === 'lawn' ? lawn : mead, v = .32 + g() * .5, len = rg === 'lawn' ? 3 : 4 + (g() * 3 | 0); for (let i = 0; i < len; i++) p.set(x + (rg === 'meadow' && i > 2 ? (g() < .5 ? -1 : 1) : 0), y - i, p.rv(r, v + i * .07, x, y)); }
    // Kleeblätter und Gänseblümchen auf dem Rasen, Wildblumen auf der Wiese
    for (let k = 0; k < W * H / 160; k++) {
      const x = g() * W | 0, y = g() * H | 0, rg = at(x, y);
      if (rg === 'lawn') { if (g() < .55) { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1]]) p.set(x + dx, y + dy, lawn[g() < .5 ? 3 : 4]); } else { p.set(x, y, [255, 255, 250]); p.set(x + 1, y, [255, 255, 250]); p.set(x - 1, y, [246, 236, 236]); p.set(x, y + 1, [246, 236, 236]); p.set(x, y - 1, [255, 255, 250]); p.set(x, y, g() < .3 ? [250, 210, 60] : [255, 255, 250]); } }
      else if (rg === 'meadow') { const c = [[226, 50, 50], [80, 120, 230], [255, 255, 245], [250, 214, 50], [210, 110, 220]][g() * 5 | 0]; p.set(x, y + 1, mead[2]); p.set(x, y + 2, mead[2]); p.set(x, y, c); p.set(x + 1, y, G.shade(c, .8)); p.set(x, y - 1, G.shade(c, 1.15)); }
    }
    // Rüben in Reihen
    for (let y = Math.round(fy + 13.1 * T) + 4; y < H; y += 12) for (let x = 2 + (y % 5); x < W; x += 9 + (g() * 3 | 0)) {
      const lf = R('#5aa83a', 7); for (const [dx, dy, rx2] of [[-3, -1, 2.6], [3, -1, 2.6], [0, -3, 2.8], [0, 0, 2.2]]) p.ell(x + dx, y + dy, rx2, 1.8, lf, { amb: .4, bias: (g() - .5) * .1 }); p.set(x, y + 1, [170, 50, 70]);
    }
    // Randgras an Weg und Feld, Steine
    for (let x = 0; x < W; x++) for (const zb of [11.45, 13.1]) { const y = Math.round(fy + zb * T); for (let i = 0; i < 2 + (Math.sin(x * 1.7) > .3 ? 2 : 0); i++) p.set(x, y + i * (zb > 12 ? -1 : 1) - (zb > 12 ? 0 : 1), mead[3 + (i % 2)]); }
    for (let k = 0; k < 60; k++) { const x = g() * W, y = g() * H, rg = at(x | 0, y | 0); if (rg === 'road' || rg === 'meadow') p.ell(x, y, 1.6 + g(), 1.2, R('#a8a090', 5), { spec: .4 }); }
    // Seerosen und Schilfrand
    for (const [X, Z] of [[20.2, 6.1], [22.6, 7.4], [21.1, 7.9], [22.1, 5.7]]) { const x = ox + X * T, y = fy + Z * T; p.ell(x, y, 4.2, 2.6, R('#4e9a3e', 6), { flat: true, rim: .1 }); p.set(x + 1, y - 1, [255, 230, 240]); p.set(x + 2, y - 1, [250, 160, 190]); p.set(x + 1, y - 2, [255, 245, 250]); }
    for (let a = 0; a < 6.28; a += .04) { const x = ox + (21.3 + Math.cos(a) * 2.75) * T, y = fy + (6.7 + Math.sin(a) * 2.3) * T; if (Math.sin(a * 7) > .2) for (let i = 0; i < 6; i++) p.set(x + (i % 2), y - i, R('#6a9a3a', 6)[2 + (i % 3)]); }
    return p.canvas();
  };
  // Kiesweg mit Randsteinen und Radspuren
  A.gravelEdge = (w, h, seed, horiz) => {
    const c = A.gravel(w, h, seed), p = new G.Pix(w + 4, h + 4), [t, x] = G.cv(w + 4, h + 4), st = R('#d8d2c4', 6);
    x.drawImage(c, 2, 2);
    const im = x.getImageData(0, 0, w + 4, h + 4); p.d.set(im.data);
    if (horiz) { for (const yy of [Math.round(h * .32), Math.round(h * .7)]) p.rect(2, yy + 2, w, 2, (i, j) => p.rv(R('#a8987a', 6), .3 + (j % 2) * .1, i, j)); }
    for (let k = 0; k < (horiz ? w : h); k += 5) for (const e of [0, 1]) { const px = horiz ? 2 + k + 2 : (e ? w + 1 : 2), py = horiz ? (e ? h + 1 : 2) : 2 + k + 2; p.ell(px, py, horiz ? 2.6 : 1.8, horiz ? 1.8 : 2.6, st, { spec: .5, rim: .2 }); }
    return p.canvas();
  };

  /* ---------- Bäume und Pflanzen ---------- */
  S.parkTree = (seed = 1) => sprite(132, 170, p => {
    const g = rng(seed), bark = R('#6a5040', 7);
    p.ell(66, 165, 34, 7, SH, { v: 0, alpha: 70 });
    p.poly([[58, 166], [74, 166], [71, 110], [61, 110]], bark, { sh: (x, y, u) => .45 - u * .2 + (Math.sin(y * .6 + x) > .7 ? -.12 : 0), rim: .15 });
    for (const [x2, y2] of [[34, 70], [98, 66], [66, 50]]) p.cap(66, 118, x2, y2, 4, 2, bark);
    foliage(p, 66, 66, 60, 52, seed % 2 ? '#4e8a3a' : '#5a9440', 260, seed, { blob: 4.2 });
    for (let k = 0; k < 24; k++) { const a = g() * 6.28, d = .3 + g() * .55; p.ell(66 + Math.cos(a) * d * 50, 56 + Math.sin(a) * d * 40, 1.6, 1.2, R('#b8d860', 5), { v: .75 }); }
  }, 66);
  S.appleTree = (seed = 1) => sprite(86, 104, p => {
    const g = rng(seed), bark = R('#7a5a44', 7);
    p.ell(43, 100, 24, 5, SH, { v: 0, alpha: 70 });
    p.cap(43, 100, 42, 58, 4, 3, bark); p.cap(42, 66, 28, 48, 2, 1.4, bark); p.cap(42, 62, 60, 46, 2, 1.4, bark);
    foliage(p, 43, 42, 38, 32, '#64a040', 130, seed + 3, { blob: 3.6 });
    for (let k = 0; k < 22; k++) { const a = g() * 6.28, d = Math.sqrt(g()) * .9, x = 43 + Math.cos(a) * d * 34, y = 44 + Math.sin(a) * d * 28; p.ell(x, y, 1.8, 1.8, R(g() < .7 ? '#d83a30' : '#e8c040', 5), { spec: 1.2 }); }
    for (let k = 0; k < 4; k++) p.ell(30 + g() * 26, 96 + g() * 4, 1.6, 1.4, R('#d83a30', 5), { spec: 1 });
  }, 43);
  S.willow = () => sprite(120, 140, p => {
    const g = rng(4), bark = R('#6a5848', 7), lf = R('#8ab84a', 8);
    p.ell(60, 135, 34, 6, SH, { v: 0, alpha: 60 });
    p.cap(60, 136, 58, 70, 5, 3, bark); p.cap(58, 80, 40, 52, 2, 1.5, bark); p.cap(58, 76, 80, 50, 2, 1.5, bark);
    foliage(p, 60, 50, 46, 30, '#7aae48', 110, 9);
    for (let k = 0; k < 70; k++) { const x = 14 + g() * 92, y0 = 30 + g() * 30, len = 50 + g() * 50 - Math.abs(x - 60) * .3; for (let i = 0; i < len; i++) { const y = y0 + i; if (y > 132) break; p.set(x + Math.sin(i * .08 + k) * 1.5, y, p.rv(lf, .65 - i / len * .35 + (k % 3) * .05, x | 0, y | 0)); } }
  }, 60);
  S.reeds = (seed = 1) => sprite(26, 34, p => {
    const g = rng(seed), r = R('#6a9a3a', 7);
    for (let k = 0; k < 14; k++) { const x = 4 + g() * 18, h = 14 + g() * 16, lean = (g() - .5) * 6; p.line(x, 32, x + lean, 32 - h, r[2 + (k % 4)]); if (k % 4 === 0) p.cap(x + lean, 32 - h + 2, x + lean, 32 - h + 7, 1.4, 1.4, R('#7a4a2a', 5)); }
  }, 13);
  S.swan = () => sprite(26, 22, p => {
    const wh = R('#f6f2ec', 7);
    p.ell(13, 19, 11, 2.4, R('#3a80b0', 5), { v: .3, alpha: 120 });
    p.ell(12, 14, 9, 5, wh, { rim: .1 }); p.ell(7, 11, 5, 3.5, wh); p.cap(18, 14, 19, 4, 1.4, 1.2, wh); p.ell(20, 4, 2.4, 2, wh);
    p.poly([[21.5, 3.5], [25, 5], [21.5, 5.5]], R('#e88a30', 4), { v: .6 }); p.set(20, 3, [30, 20, 20]);
  }, 13);
  S.topiary = () => sprite(22, 44, p => {
    const pot = R('#c8663a', 7);
    p.ell(11, 41, 10, 3, SH, { v: 0, alpha: 80 });
    p.poly([[3, 30], [19, 30], [17, 42], [5, 42]], pot, { sh: 'cyl', rim: .12 }); p.rect(2, 29, 18, 3, (i, j) => p.rv(pot, .8 - (j - 29) * .2, i, j));
    p.poly([[11, 2], [19, 28], [3, 28]], R('#3e7a34', 8), { sh: (x, y, u, t) => .35 + (1 - t) * .2 - u * .2 + (Math.sin(x * 2.3 + y * 1.7) > .6 ? .12 : 0), rim: .12 });
    p.ell(11, 2, 2, 2, gold, { spec: 1 });
  }, 11);
  S.gatepost = () => sprite(26, 74, p => {
    const st = R('#e4dccc', 7), urn = R('#c8c0b0', 7), fl = R('#e04a5a', 5);
    p.ell(13, 71, 12, 3, SH, { v: 0, alpha: 80 });
    p.rect(4, 30, 18, 42, (i, j) => p.rv(st, .55 + (i === 4 ? .25 : i === 21 ? -.25 : 0) + ((j - 30) % 10 === 0 ? -.15 : 0), i, j));
    p.rect(2, 26, 22, 5, (i, j) => p.rv(st, .85 - (j - 26) * .12, i, j));
    p.poly([[6, 25], [20, 25], [17, 14], [9, 14]], urn, { sh: 'cyl', rim: .12 }); p.rect(7, 12, 12, 2, urn[5]);
    const g = rng(5); for (let k = 0; k < 14; k++) p.ell(5 + g() * 16, 4 + g() * 10, 1.8, 1.6, g() < .55 ? fl : R('#4e8a3a', 5), { spec: .5 });
    for (let k = 0; k < 4; k++) p.line(6 + k * 4, 14, 4 + k * 5, 20 + k, R('#4e8a3a', 5)[2]);
  }, 13);
  S.gateWing = (flip) => sprite(30, 40, p => {
    const ir = R('#2e3436', 6);
    for (let x = 2; x < 28; x += 4) p.rect(x, 8 + Math.round(Math.abs(x - 15) * -.3 + 4), 1, 30 - Math.round(Math.abs(x - 15) * -.3 + 4), ir[3]);
    p.rect(1, 36, 28, 2, ir[2]); p.rect(1, 20, 28, 1, ir[2]); for (let x = 2; x < 28; x += 4) p.ell(x + .5, 8 + Math.round(Math.abs(x - 15) * -.3 + 4) - 1, 1.2, 1.2, gold, { spec: 1 });
    p.rect(flip ? 27 : 1, 6, 2, 32, ir[4]);
  }, 15);
  S.sundial = () => sprite(26, 40, p => {
    const st = R('#ddd4c2', 7), br = R('#c89a3a', 7);
    p.ell(13, 37, 11, 3, SH, { v: 0, alpha: 80 });
    p.rect(2, 32, 22, 6, (i, j) => p.rv(st, .7 - (j - 32) * .08, i, j));
    p.poly([[8, 32], [18, 32], [16, 14], [10, 14]], st, { sh: 'cyl', rim: .12 }); p.rect(8, 22, 10, 1, st[2]);
    p.ell(13, 11, 11, 4.5, st, { v: .82, rim: .2 }); p.ell(13, 11, 9, 3.4, br, { v: .7, rim: .1 });
    for (let a = 0; a < 6.28; a += .52) p.set(13 + Math.cos(a) * 7.5, 11 + Math.sin(a) * 2.8, br[1]);
    p.poly([[13, 11], [18, 6], [18, 11]], br, { v: .85 });
  }, 13);
  S.trellis = () => sprite(70, 72, p => {
    const wd = R('#f4ecdc', 6), lf = R('#4e8a3a', 7), g = rng(21);
    p.poly([[4, 70], [4, 24], [10, 12], [35, 4], [60, 12], [66, 24], [66, 70], [60, 70], [60, 26], [55, 17], [35, 11], [15, 17], [10, 26], [10, 70]], wd, { sh: (x, y) => .7 + Math.sin(x * .2) * .05, rim: .15 });
    for (let x = 14; x < 58; x += 7) p.line(x, 18 - Math.abs(x - 35) * -.0, x, 56, wd[2]);
    for (let y = 26; y < 58; y += 7) p.line(11, y, 59, y, wd[2]);
    for (let k = 0; k < 120; k++) { const a = g(), side = g() < .5, x = side ? (g() < .5 ? 7 : 63) + (g() - .5) * 8 : 10 + g() * 50, y = side ? 14 + a * 56 : 6 + Math.abs(x - 35) * .3 + g() * 12; p.ell(x, y, 2.4, 1.8, lf, { amb: .35, bias: (g() - .5) * .2 }); }
    for (let k = 0; k < 40; k++) { const side = g() < .55, x = side ? (g() < .5 ? 7 : 63) + (g() - .5) * 8 : 12 + g() * 46, y = side ? 18 + g() * 48 : 8 + Math.abs(x - 35) * .3 + g() * 10; p.ell(x, y, 1.8, 1.7, R(['#e84a6a', '#f4a0b8', '#fff0f4'][k % 3], 5), { spec: .5 }); }
  }, 35);
  S.marterl = () => sprite(28, 70, p => {
    const st = R('#e8e0d0', 7), rf = R('#a8462e', 7), wd = R('#6a4428', 6);
    p.ell(14, 67, 12, 3, SH, { v: 0, alpha: 80 });
    p.rect(9, 30, 10, 37, (i, j) => p.rv(st, .55 + (i === 9 ? .25 : i === 18 ? -.25 : 0), i, j));
    p.rect(5, 14, 18, 18, (i, j) => p.rv(st, .6 + (i === 5 ? .2 : 0), i, j)); p.rect(8, 17, 12, 12, (i, j) => p.rv(R('#3a5ab0', 6), .45 + (j - 17) * .02, i, j));
    p.ell(14, 23, 3, 4, R('#f0d8b8', 5)); p.ell(14, 20, 2.2, 2, R('#f0d040', 4), { v: .8 });
    p.poly([[2, 15], [26, 15], [14, 3]], rf, { sh: (x, y, u, t) => .35 + t * .4 - u * .1, rim: .15 }); p.rect(13, 0, 2, 5, wd[4]); p.rect(11, 1, 6, 1, wd[4]);
    for (const [x, c] of [[6, '#e04a4a'], [22, '#f0e060'], [10, '#ffffff'], [18, '#8a6ae0']]) { p.ell(x, 63, 2, 2, R(c, 4), { spec: .5 }); p.line(x, 64, x, 67, [70, 120, 50]); }
  }, 14);
  S.signpost = () => sprite(40, 54, p => {
    const wd = R('#9a7048', 7);
    p.ell(20, 51, 8, 2, SH, { v: 0, alpha: 80 });
    p.rect(18, 8, 4, 44, (i, j) => p.rv(wd, .5 + (i === 18 ? .2 : 0), i, j));
    p.poly([[2, 10], [30, 10], [36, 14], [30, 18], [2, 18]], R('#f4ead2', 6), { v: .72, rim: .2 }); p.poly([[38, 22], [10, 22], [4, 26], [10, 30], [38, 30]], R('#f4ead2', 6), { v: .66, rim: .2 });
    for (let x = 6; x < 28; x += 3) p.set(x, 14, [90, 60, 40]); for (let x = 12; x < 34; x += 3) p.set(x, 26, [90, 60, 40]);
  }, 20);
  S.ladderBasket = () => sprite(40, 56, p => {
    const wd = R('#b08a58', 7), bs = R('#c8985a', 7);
    for (const x of [8, 18]) p.line(x + 10, 2, x, 54, wd[3]); for (let k = 0; k < 7; k++) { const t = k / 7; p.line(18 - t * 10, 6 + t * 46, 28 - t * 10, 6 + t * 46, wd[4]); }
    p.ell(30, 50, 8, 4, bs, { rim: .12 }); p.rect(22, 44, 16, 6, (i, j) => p.rv(bs, .45 + ((i + j) % 3 === 0 ? .15 : 0), i, j));
    for (const [x, y] of [[26, 43], [30, 42], [34, 43], [28, 41], [32, 40]]) p.ell(x, y, 2, 2, R('#d83a30', 5), { spec: 1.2 });
  }, 24);
  S.wateringCan = () => sprite(22, 16, p => { const z = R('#8aa0a8', 6); p.ell(11, 14, 9, 2, SH, { v: 0, alpha: 80 }); p.rect(5, 6, 10, 8, (i, j) => p.rv(z, .35 + (i - 5) * .05 + (j === 6 ? .3 : 0), i, j)); p.cap(14, 11, 20, 4, 1, .8, z); p.ell(20, 4, 1.6, 1, z, { v: .8 }); p.cap(5, 6, 10, 2, .7, .7, z); p.cap(10, 2, 14, 6, .7, .7, z); }, 11);

  /* ---------- Beete und Hecken ---------- */
  P.rondell = o => {
    const w = o.w * T, d = o.d * T, g = rng(7), bx = R('#3e7a34', 8);
    return mk(w, d + 8, (p, X, Y) => {
      const cx = X + w / 2, cy = Y + d / 2 + 4;
      p.ell(cx, cy + 3, w / 2, d / 2, bx, { flat: true, v: .35 });
      p.ell(cx, cy, w / 2, d / 2, bx, { flat: true, rim: .15, amb: .5 });
      p.ell(cx, cy, w / 2 - 4, d / 2 - 3, R('#7a5238', 6), { flat: true, v: .45 });
      for (let k = 0; k < w * d / 9; k++) { const a = g() * 6.28, r2 = Math.sqrt(g()), x = cx + Math.cos(a) * r2 * (w / 2 - 6), y = cy + Math.sin(a) * r2 * (d / 2 - 5); p.ell(x, y, 1.9, 1.6, r2 < .45 ? R('#f2eee6', 5) : R(['#e04a6a', '#f0b030', '#a060d8'][Math.floor(a * 3 / 6.28)], 5), { spec: .5 }); }
      p.cap(cx, cy, cx, cy - 18, 1, 1, R('#6a4a2a', 5)); p.ell(cx, cy - 22, 6, 5, R('#4e8a3a', 6), { rim: .1 }); for (const [dx, dy] of [[-3, -23], [2, -25], [3, -20], [-2, -19]]) p.ell(cx + dx, cy + dy, 1.8, 1.7, R('#e84a6a', 5), { spec: .6 });
    });
  };
  const oldHedge = P.hedge;
  P.hedge = o => {
    const w = o.w * T, d = o.d * T, h = Math.round((o.h || 1.1) * VH), g = rng(w * 3 + d), r = R('#3e7a30', 9);
    return mk(w, d + h, (p, X, Y) => {
      p.rect(X, Y + d, w, h, (i, j) => p.rv(r, .3 + Math.sin(i * .5) * .04 - (j - Y - d) / h * .12, i, j));
      p.rect(X, Y, w, d, (i, j) => p.rv(r, .62 + Math.sin(i * .3 + j * .5) * .04, i, j));
      for (let k = 0; k < w * (d + h) / 6; k++) { const x = X + g() * w, y = Y + g() * (d + h), top = y < Y + d; p.ell(x, y + (top ? 0 : 1), 1.7 + g(), 1.3 + g() * .6, r, { amb: .35, bias: (top ? .12 : -.14) + (g() - .5) * .1, dith: .5 }); }
      for (let x = X; x < X + w; x++) { p.set(x, Y - 1 + (Math.sin(x * 1.3) > .5 ? 1 : 0), r[7]); p.set(x, Y + d, r[6]); }
    });
  };

  /* ---------- Herrenhaus ---------- */
  P.house = o => {
    const w = o.w * T, H = Math.round(4.6 * VH), roofD = o.d * T, roofH = 64, g = rng(17);
    const plaster = R('#e0b042', 8), cr = R('#f6eedc', 7), st = R('#a8a090', 7), rf = R('#c0502e', 8), moss = R('#7a9a40', 6), gut = R('#8a7a6a', 6), ivy = R('#3e7a34', 8);
    const r = mk(w + 16, roofD + roofH + H, (p, X0, Y) => {
      const X = X0 + 8, fy = Y + roofD + roofH, top = fy - roofD - 30, dx = X + o.door * T - 22;
      // Dach: Ziegelreihen mit Farbschwankung und Moos
      const roof = [[X - 8, fy], [X + w + 8, fy], [X + w - 40, top], [X + 40, top]];
      p.poly(roof, rf, { sh: (x, y, u, t) => { const row = Math.floor((y - top) / 5), tile = Math.floor((x + (row % 2) * 4) / 8), n = Math.sin(tile * 12.9898 + row * 78.233) * 43758.5453 % 1; return .3 + t * .42 + ((y - top) % 5 === 0 ? -.16 : 0) + (((x + (row % 2) * 4) % 8) === 0 ? -.08 : 0) + n * .09; }, rim: .15 });
      p.poly([[X - 8, fy], [X + 40, top], [X + 30, top], [X - 12, fy]], rf, { v: .2 });
      for (let k = 0; k < 26; k++) { const t2 = .45 + g() * .5, y = top + t2 * (fy - top), x = X + 20 + g() * (w - 40); p.ell(x, y, 2 + g() * 3, 1 + g(), moss, { amb: .5, bias: (g() - .5) * .2 }); }
      for (let x = X + 40; x < X + w - 40; x += 4) p.ell(x + 2, top, 2.4, 1.6, rf, { v: .55, rim: .1 });
      for (const [a, b] of [[[X - 8, fy], [X + 40, top]], [[X + w + 8, fy], [X + w - 40, top]]]) for (let i = 0; i <= 20; i++) p.ell(a[0] + (b[0] - a[0]) * i / 20, a[1] + (b[1] - a[1]) * i / 20, 2.2, 1.6, rf, { v: .55, rim: .1 });
      // Gauben
      for (const gx of [X + w * .27, X + w * .5, X + w * .73]) {
        const gy = top + 34; p.rect(gx - 9, gy, 18, 16, (i, j) => p.rv(cr, .7 + (i === gx - 9 ? .15 : 0), i, j));
        p.rect(gx - 5, gy + 3, 10, 11, (i, j) => p.rv(R('#3a5a70', 6), .35 + (i - j > gx - gy - 10 ? .25 : 0), i, j)); p.rect(gx - 1, gy + 3, 1, 11, cr[5]);
        p.poly([[gx - 12, gy + 1], [gx + 12, gy + 1], [gx, gy - 9]], rf, { sh: (x, y, u, t) => .35 + t * .35 - u * .15, rim: .15 });
      }
      // Schornsteine
      for (const cx of [X + 70, X + w - 80]) {
        p.rect(cx, top - 26, 14, 36, (i, j) => p.rv(R('#b8644a', 7), .5 + (i === cx ? .2 : i === cx + 13 ? -.2 : 0) + ((j % 4 === 0) || ((i + (j >> 2) % 2 * 3) % 6 === 0) ? -.15 : 0), i, j));
        p.rect(cx - 2, top - 29, 18, 4, (i, j) => p.rv(R('#6a5a50', 6), .7 - (j - top + 29) * .15, i, j));
      }
      // Dachrinne
      p.rect(X - 8, fy - 1, w + 16, 3, (i, j) => p.rv(gut, [.8, .55, .3][j - fy + 1], i, j));
      // Fassade mit Putzstruktur
      p.rect(X, fy + 2, w, H - 2, (i, j) => p.rv(plaster, .56 + Math.sin(i * .03) * .02 + Math.sin(i * 1.7 + j * 2.3) * .015 + (g() - .5) * .04, i, j, .3));
      for (let k = 0; k < 40; k++) { const x = X + g() * w, y = fy + 8 + g() * (H - 30); p.ell(x, y, 3 + g() * 5, 2 + g() * 3, plaster, { v: .5, alpha: 50 }); }
      // Schatten unter der Traufe
      for (let j = 0; j < 6; j++) p.rect(X, fy + 2 + j, w, 1, (i) => [60, 40, 50], 70 - j * 11);
      // Hauptgesims mit Zahnschnitt
      p.rect(X - 4, fy + 2, w + 8, 4, (i, j) => p.rv(cr, .9 - (j - fy - 2) * .15, i, j));
      for (let x = X - 2; x < X + w + 2; x += 4) p.rect(x, fy + 6, 2, 2, cr[3]);
      // Erdgeschoss mit Bossenquadern
      for (let y = fy + 52; y < fy + H - 12; y += 7) p.rect(X, y, w, 1, plaster[2]);
      // Stockwerksgesims
      p.rect(X - 2, fy + 44, w + 4, 5, (i, j) => p.rv(cr, [.95, .8, .6, .45, .3][j - fy - 44], i, j));
      for (let x = X; x < X + w; x += 6) p.set(x, fy + 46, cr[2]);
      // Eckquader
      for (const ex of [X, X + w - 10]) for (let y = fy + 8, k = 0; y < fy + H - 12; y += 8, k++) { const ww = k % 2 ? 7 : 10, xx = ex === X ? X : X + w - ww; p.rect(xx, y, ww, 7, (i, j) => p.rv(cr, .72 + (j === y ? .15 : 0) - (i === xx + ww - 1 ? .2 : 0), i, j)); }
      // Sockel mit Kellerfenstern
      p.rect(X, fy + H - 12, w, 12, (i, j) => p.rv(st, .45 + ((j - fy) % 6 === 0 ? -.15 : 0) + ((i + ((j / 6 | 0) % 2) * 12) % 24 === 0 ? -.15 : 0), i, j));
      for (const wx of [2.6, 4.8, 7, 11, 13.2, 15.4]) { const x = X + (wx - 1) * T - 6; p.rect(x, fy + H - 10, 12, 6, (i, j) => (i - x) % 3 === 0 ? R('#2e3436', 5)[3] : p.rv(R('#2a2a30', 4), .3, i, j)); }
      // Fallrohre
      for (const x of [X + 12, X + w - 15]) { p.rect(x, fy + 1, 3, H - 4, (i, j) => p.rv(gut, i === x ? .75 : i === x + 1 ? .5 : .3, i, j)); for (let y = fy + 20; y < fy + H - 6; y += 22) p.rect(x - 1, y, 5, 1, gut[1]); }
      // Portal mit Giebel und Wappen
      p.rect(dx - 6, fy + 36, 56, 6, (i, j) => p.rv(cr, .9 - (j - fy - 36) * .1, i, j));
      p.poly([[dx - 8, fy + 36], [dx + 52, fy + 36], [dx + 22, fy + 14]], cr, { sh: (x, y, u, t) => .5 + t * .3, rim: .15 });
      p.poly([[dx + 17, fy + 23], [dx + 27, fy + 23], [dx + 27, fy + 29], [dx + 22, fy + 33], [dx + 17, fy + 29]], R('#b8323e', 6), { sh: 'cyl', rim: .2 });
      p.poly([[dx + 18, fy + 30], [dx + 22, fy + 25], [dx + 26, fy + 30]], gold, { v: .8 }); p.rect(dx + 16, fy + 21, 12, 2, gold[4]);
      for (const px of [dx - 4, dx + 42]) { p.rect(px, fy + 42, 6, H - 42, (i, j) => p.rv(cr, (i === px ? .85 : i === px + 5 ? .4 : .65) + ((j - fy) % 9 === 0 ? -.1 : 0), i, j)); p.rect(px - 1, fy + 42, 8, 3, cr[5]); }
      // Wandlaternen
      for (const lx of [dx - 12, dx + 54]) { p.rect(lx, fy + 60, 2, 3, R('#2e3436', 5)[2]); p.rect(lx - 2, fy + 63, 6, 9, (i, j) => (i === lx - 2 || i === lx + 3 || j === fy + 63) ? R('#2e3436', 5)[3] : [255, 226, 150]); p.poly([[lx - 3, fy + 63], [lx + 4, fy + 63], [lx + 1, fy + 59]], R('#2e3436', 5), { v: .5 }); }
      // Kletterrosen am Portal
      for (const px of [dx - 1, dx + 45]) for (let k = 0; k < 34; k++) { const y = fy + 36 + g() * (H - 46), x = px + Math.sin(y * .25 + px) * 3 + (g() - .5) * 4; p.ell(x, y, 1.8, 1.4, ivy, { amb: .4, bias: (g() - .5) * .2 }); if (g() < .35) p.ell(x + 1, y - 1, 1.4, 1.4, R(['#e84a6a', '#f6a0b8'][k % 2], 4), { spec: .5 }); }
      // Efeu an der linken Ecke
      for (let k = 0; k < 120; k++) { const t = g(), y = fy + H - 12 - t * (H - 20), x = X + 3 + Math.sin(t * 9) * 4 + (g() - .5) * (10 - t * 6); p.ell(x, y, 1.9, 1.5, ivy, { amb: .35, bias: (g() - .5) * .22 }); }
    });
    r.smoke = [{ x: 2 + 8 + 70 + 7, y: 2 + roofD + roofH - roofD - 30 - 30 }];
    return r;
  };
  // Fenster mit Schlussstein, Spitzenvorhang und Blumenkasten
  A.deco.shutterWindow = () => {
    const w = 40, h = 56; return G.pix(w, h, p => {
      const fr = R('#f6f0e4', 6), gl = R('#4a6a80', 7), sh = R('#3e7a52', 7), lace = R('#fffaf0', 4);
      p.rect(8, 6, 24, 42, (i, j) => p.rv(fr, .75, i, j));
      p.rect(10, 8, 20, 38, (i, j) => p.rv(gl, .35 + ((i - 10) - (j - 8) * .5 > 2 && (i - 10) - (j - 8) * .5 < 8 ? .3 : 0), i, j));
      for (const x of [10, 21]) for (let j = 8; j < 46; j++) for (let i = x; i < x + 9; i++) if (Math.abs(i - x - 4.5) > 2.5 + Math.sin(j * .9) * .6 && ((i + j) % 3)) p.set(i, j, lace[2 + ((i + j) % 2)], 200);
      p.rect(19, 8, 2, 38, fr[4]); p.rect(10, 22, 20, 2, fr[4]);
      for (const x of [0, 32]) { p.rect(x, 7, 8, 40, (i, j) => p.rv(sh, (j % 3 === 0 ? .3 : .62) + (i - x === 0 ? .15 : 0), i, j)); p.set(x + (x ? 1 : 6), 27, gold[5]); }
      p.rect(6, 2, 28, 4, (i, j) => p.rv(fr, .95 - (j - 2) * .18, i, j)); p.poly([[17, 1], [23, 1], [22, 7], [18, 7]], fr, { v: .9, rim: .2 });
      p.rect(5, 47, 30, 3, (i, j) => p.rv(fr, .85 - (j - 47) * .2, i, j));
      p.rect(7, 50, 26, 4, (i, j) => p.rv(R('#a86a3a', 6), .5 - (j - 50) * .08, i, j));
      const g = rng(3); for (let x = 8; x < 33; x += 2.2) { p.ell(x, 47 + g() * 2, 1.5, 1.4, R('#4e8a3a', 5)); if (g() < .6) p.ell(x, 45.5 + g() * 1.5, 1.5, 1.5, R(['#e83a3a', '#f05a6a', '#fff0f0'][(x | 0) % 3], 5), { spec: .5 }); }
      for (const x of [9, 16, 30]) for (let i = 0; i < 4; i++) p.set(x + (i % 2), 54 + i * .5, R('#4e8a3a', 5)[2]);
    });
  };
})();
