'use strict';
/* Garten und Kulisse vor dem Haus: Boden mit Rasen, Wiese, Feldweg, Rübenfeld und Teich,
   Bäume und Gartenschmuck, dazu eine ausführlichere Fassade. */
(() => {
  const { T, VH, ramp: R, rng } = G, P = G.PROP, S = G.SPRITES, A = G.ART;
  const gold = R('#d0a040', 7), SH = [[30, 20, 40], [30, 20, 40]];
  const sprite = (w, h, fn, ox, oy = 2) => { const p = new G.Pix(w, h); fn(p); p.inner(.9).outline(.42, [26, 16, 34]); return { c: p.canvas(), ox: ox ?? w / 2, oy, center: true }; };
  const mk = (w, h, fn, pad = 2, top = 0) => { const p = new G.Pix(w + pad * 2, h + pad * 2 + top); fn(p, pad, pad + top); p.inner(.9).outline(.42, [26, 16, 34]); return { c: p.canvas(), ox: pad, oy: pad }; };
  // Ein Grün für alles Laub; Pflanzenarten unterscheiden sich nur in Helligkeit und Büschelgröße
  const GR = G.GREEN = R('#56823c', 10, .82);
  const foliage = (p, cx, cy, rx, ry, base, n, seed, o = {}) => {
    const g = rng(seed), tone = o.tone || 0;
    for (let pass = 0; pass < 3; pass++) for (let k = 0; k < n; k++) {
      const a = g() * Math.PI * 2, d = Math.sqrt(g()) * (1 - pass * .2), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
      const lit = -((x - cx) / rx) * .22 - ((y - cy) / ry) * .34;
      if (o.clip && !o.clip(x, y)) continue;
      p.ell(x, y, (o.blob || 3.2) * (1 - pass * .15) + g() * 1.2, (o.blob || 3.2) * .78 + g() * .8, GR, { amb: .3, bias: -.24 + pass * .16 + lit + tone + (g() - .5) * .06, dith: .5, clip: o.clip });
    }
    for (let k = 0; k < n / 5; k++) { const a = 3.6 + (g() - .5) * 1.6, d = .35 + g() * .5, x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry; if (p.a(x | 0, y | 0) && (!o.clip || o.clip(x, y))) { p.set(x, y, GR[8]); p.set(x + 1, y, GR[7]); } }
  };
  const flower = (p, x, y, c) => { const r = R(c, 5); p.set(x, y, r[3]); p.set(x + 1, y, r[2]); p.set(x, y - 1, r[4]); };

  /* ---------- Boden der ganzen Szene ---------- */
  A.hofGround = (room) => {
    const { W, H } = room, ox = room.sx(0), fy = room.sy(0), p = new G.Pix(W, H), g = rng(11);
    const lawn = R('#6e9e40', 9), mead = R('#84a648', 9), dirt = R('#b8946a', 8), soil = R('#7e5640', 8), water = R('#4e94b8', 8), sand = R('#bca880', 7), grv = R('#d0bea0', 8);
    const TX = x => (x - ox) / T, TZ = y => (y - fy) / T;
    const pond = (X, Z) => ((X - 21.3) / 2.5) ** 2 + ((Z - 6.7) / 2.05) ** 2 + Math.sin(X * 2.1 + Z) * .05;
    const plaza = (X, Z) => ((X - 9) / 2.1) ** 2 + ((Z - 7.95) / 1.55) ** 2;
    const gravel = (X, Z) => (X >= .7 && X <= 17.3 && Z >= 3 && Z <= 5.95) || (X >= 1.1 && X <= 16.9 && Z >= 5.9 && Z <= 10.15) || (X >= 8 && X <= 10 && Z >= 5.9 && Z <= 11.6) || plaza(X, Z) < 1;
    const region = (X, Z) => {
      if (pond(X, Z) < 1) return 'water'; if (pond(X, Z) < 1.18) return 'shore';
      if (gravel(X, Z)) return 'gravel';
      if (Z > 11.45 && Z < 13.1) return 'road'; if (Z >= 13.1) return 'field';
      if (X >= -.2 && X <= 18.2 && Z <= 11.2 && Z >= -.3) return 'lawn'; return 'meadow';
    };
    const reg = new Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = TX(x), Z = TZ(y), rg = reg[y * W + x] = region(X, Z); let c;
      if (rg === 'lawn') c = p.rv(lawn, .5 + Math.sin(x * .05 + Math.sin(y * .07) * 2) * .04, x, y, .7);
      else if (rg === 'meadow') c = p.rv(mead, .47 + Math.sin(x * .03 + Math.sin(y * .05) * 2) * .07 + Math.sin(y * .13 + x * .02) * .04, x, y, .8);
      else if (rg === 'gravel') c = p.rv(grv, .55 + Math.sin(x * 1.3 + y * .7) * .03, x, y, .9);
      else if (rg === 'road') { const v = (Z - 11.45) / 1.65 + Math.sin(x * .05) * .02, rut = Math.min(Math.abs(v - .3), Math.abs(v - .72)), mid = Math.abs(v - .51) < .06 + Math.sin(x * .31) * .025; c = mid ? p.rv(mead, .4 + Math.sin(x * .9) * .05, x, y, .8) : p.rv(dirt, .58 - Math.max(0, .1 - rut) * 1.4 + Math.sin(x * .13 + Math.sin(y * .4)) * .03, x, y, .9); }
      else if (rg === 'field') { const row = (y - fy - 13.1 * T) % 12; c = p.rv(soil, .45 + (row < 3 ? -.12 : row < 5 ? .08 : 0) + Math.sin(x * .9 + y * .3) * .04, x, y, .7); }
      else if (rg === 'water') { const d = pond(X, Z); c = p.rv(water, .62 - d * .35 + (Z < 6.2 ? .1 : 0) + (Math.sin(x * .4 + y * 1.3) > .93 ? .25 : 0), x, y, .6); }
      else c = p.rv(sand, .55 + Math.sin(x * .8) * .05, x, y);
      p.set(x, y, c);
    }
    const at = (x, y) => reg[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))];
    // Kiesel im Kies
    for (let k = 0; k < W * H / 14; k++) { const x = g() * W, y = g() * H; if (at(x, y) !== 'gravel') continue; p.ell(x, y, .9 + g() * .7, .7 + g() * .4, grv, { amb: .5, bias: (g() - .5) * .35, dith: .2 }); }
    // Randsteine zwischen Kies und Rasen
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { if (at(x, y) !== 'gravel') continue; const n = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)]; if (n.includes('lawn') || n.includes('meadow')) p.set(x, y, (x + y) % 3 ? grv[7] : grv[5]); }
    // Halme
    for (let k = 0; k < W * H / 7; k++) { const x = g() * W | 0, y = g() * H | 0, rg = at(x, y); if (rg !== 'lawn' && rg !== 'meadow') continue; const r = rg === 'lawn' ? lawn : mead, v = .32 + g() * .5, len = rg === 'lawn' ? 3 : 4 + (g() * 3 | 0); for (let i = 0; i < len; i++) { if (at(x, y - i) === 'gravel') break; p.set(x + (rg === 'meadow' && i > 2 ? (g() < .5 ? -1 : 1) : 0), y - i, p.rv(r, v + i * .07, x, y)); } }
    // Klee, Gänseblümchen, Wildblumen
    for (let k = 0; k < W * H / 160; k++) {
      const x = g() * W | 0, y = g() * H | 0, rg = at(x, y);
      if (rg === 'lawn') { if (g() < .6) { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1]]) p.set(x + dx, y + dy, lawn[g() < .5 ? 3 : 4]); } else flower(p, x, y, '#f6f2ea'); }
      else if (rg === 'meadow') { p.set(x, y + 1, mead[2]); p.set(x, y + 2, mead[2]); flower(p, x, y, ['#d0483e', '#4a66b8', '#f6f2ea', '#f0b83e', '#b080d0'][g() * 5 | 0]); }
    }
    // Stauden am Fuß der Hecken (innen)
    const border = (X0, Z0, X1, Z1) => { for (let k = 0; k < (X1 - X0) * (Z1 - Z0) * 30; k++) { const X = X0 + g() * (X1 - X0), Z = Z0 + g() * (Z1 - Z0), x = ox + X * T, y = fy + Z * T; if (at(x, y) !== 'lawn') continue; p.ell(x, y, 1.8, 1.4, GR, { amb: .4, bias: (g() - .5) * .2 }); if (g() < .35) flower(p, x | 0, (y | 0) - 1, ['#e47a94', '#f2b4c0', '#7a9ae0', '#fbf8f0', '#b080d0'][g() * 5 | 0]); } };
    border(.7, 3.8, 1.1, 10.5); border(16.9, 3.8, 17.3, 10.5); border(.7, 10.15, 7.8, 10.5); border(10.2, 10.15, 17.3, 10.5);
    // Rüben in Reihen
    for (let y = Math.round(fy + 13.1 * T) + 4; y < H; y += 12) for (let x = 2 + (y % 5); x < W; x += 9 + (g() * 3 | 0)) {
      for (const [dx, dy, rx2] of [[-3, -1, 2.6], [3, -1, 2.6], [0, -3, 2.8], [0, 0, 2.2]]) p.ell(x + dx, y + dy, rx2, 1.8, GR, { amb: .4, bias: .05 + (g() - .5) * .1 }); p.set(x, y + 1, [170, 50, 70]);
    }
    // Randgras an Weg und Feld, Steine
    for (let x = 0; x < W; x++) for (const zb of [11.45, 13.1]) { const y = Math.round(fy + zb * T); if (at(x, y + 2) === 'gravel' || at(x, y - 2) === 'gravel') continue; for (let i = 0; i < 2 + (Math.sin(x * 1.7) > .3 ? 2 : 0); i++) p.set(x, y + i * (zb > 12 ? -1 : 1) - (zb > 12 ? 0 : 1), mead[3 + (i % 2)]); }
    for (let k = 0; k < 60; k++) { const x = g() * W, y = g() * H, rg = at(x | 0, y | 0); if (rg === 'road' || rg === 'meadow') p.ell(x, y, 1.6 + g(), 1.2, R('#a8a090', 5), { spec: .4 }); }
    // Fallobst unter den Apfelbäumen
    for (const [X, Z] of [[-3.2, 5.2], [-5.1, 8.4], [-2.2, 10.1]]) for (let k = 0; k < 6; k++) p.ell(ox + (X + (g() - .5) * 2) * T, fy + (Z + .1 + g() * .5) * T, 1.5, 1.3, R('#d0483e', 5), { spec: 1 });
    // Seerosen und Schilfrand
    for (const [X, Z] of [[20.2, 6.1], [22.6, 7.4], [21.1, 7.9], [22.1, 5.7]]) { const x = ox + X * T, y = fy + Z * T; p.ell(x, y, 4.2, 2.6, GR, { flat: true, rim: .1 }); flower(p, x + 1 | 0, y - 1 | 0, '#f2b4c0'); }
    for (let a = 0; a < 6.28; a += .04) { const x = ox + (21.3 + Math.cos(a) * 2.75) * T, y = fy + (6.7 + Math.sin(a) * 2.3) * T; if (Math.sin(a * 7) > .2) for (let i = 0; i < 6; i++) p.set(x + (i % 2), y - i, GR[3 + (i % 3)]); }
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
    for (const [dx, dy, r1, r2, t] of [[-22, 6, 36, 34, -.04], [24, 4, 36, 34, -.02], [0, -18, 42, 34, .04], [0, 22, 46, 28, -.08]]) foliage(p, 66 + dx, 66 + dy, r1, r2, '', 70, seed * 7 + dx, { blob: 4, tone: t + (seed % 2 ? -.03 : 0) });
      }, 66);
  S.appleTree = (seed = 1) => sprite(86, 104, p => {
    const g = rng(seed), bark = R('#7a5a44', 7);
    p.ell(43, 100, 24, 5, SH, { v: 0, alpha: 70 });
    p.cap(43, 100, 42, 58, 4, 3, bark); p.cap(42, 66, 28, 48, 2, 1.4, bark); p.cap(42, 62, 60, 46, 2, 1.4, bark);
    foliage(p, 43, 42, 38, 32, '', 130, seed + 3, { blob: 3.4, tone: .04 });
    for (let k = 0; k < 22; k++) { const a = g() * 6.28, d = Math.sqrt(g()) * .9, x = 43 + Math.cos(a) * d * 34, y = 44 + Math.sin(a) * d * 28; p.ell(x, y, 1.6, 1.6, R(g() < .7 ? '#d0483e' : '#f0b83e', 5), { spec: 1.2 }); }
  }, 43);
  S.willow = () => G.PX.folge(f => sprite(120, 140, p => {
    const g = rng(4), bark = R('#6a5848', 7), lf = GR;
    p.ell(60, 135, 34, 6, SH, { v: 0, alpha: 60 });
    p.cap(60, 136, 58, 70, 5, 3, bark); p.cap(58, 80, 40, 52, 2, 1.5, bark); p.cap(58, 76, 80, 50, 2, 1.5, bark);
    foliage(p, 60, 50, 46, 30, '', 110, 9, { tone: .08 });
    for (let k = 0; k < 70; k++) { const x = 14 + g() * 92, y0 = 30 + g() * 30, len = 50 + g() * 50 - Math.abs(x - 60) * .3; for (let i = 0; i < len; i++) { const y = y0 + i; if (y > 132) break; p.set(x + Math.sin(i * .08 + k) * 1.5 + Math.sin(f * 1.05 + k * .22) * 2.4 * (i / len) ** 1.6, y, p.rv(lf, .65 - i / len * .35 + (k % 3) * .05, x | 0, y | 0)); } }
  }, 60), [0, 1, 2, 3, 4, 5], 1.5, { streu: 1 });
  S.reeds = (seed = 1) => sprite(26, 34, p => {
    const g = rng(seed), r = GR;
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
    const cone = (x, y) => y > 2 && y < 29 && Math.abs(x - 11) < (y - 2) * .32 + .5; foliage(p, 11, 16, 8, 14, '', 40, 3, { blob: 2, tone: -.04, clip: cone });
    p.ell(11, 2, 2, 2, gold, { spec: 1 });
  }, 11);
  S.gatepost = () => sprite(26, 74, p => {
    const st = R('#e4dccc', 7), urn = R('#c8c0b0', 7), fl = R('#e04a5a', 5);
    p.ell(13, 71, 12, 3, SH, { v: 0, alpha: 80 });
    p.rect(4, 30, 18, 42, (i, j) => p.rv(st, .55 + (i === 4 ? .25 : i === 21 ? -.25 : 0) + ((j - 30) % 10 === 0 ? -.15 : 0), i, j));
    p.rect(2, 26, 22, 5, (i, j) => p.rv(st, .85 - (j - 26) * .12, i, j));
    p.poly([[6, 25], [20, 25], [17, 14], [9, 14]], urn, { sh: 'cyl', rim: .12 }); p.rect(7, 12, 12, 2, urn[5]);
    foliage(p, 13, 9, 9, 6, '', 14, 5, { blob: 2 }); const g = rng(5); for (let k = 0; k < 10; k++) p.ell(5 + g() * 16, 4 + g() * 9, 1.5, 1.4, fl, { spec: .5 });
    for (let k = 0; k < 4; k++) p.line(6 + k * 4, 14, 4 + k * 5, 20 + k, GR[3]);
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
    const wd = R('#f4ecdc', 6), lf = GR, g = rng(21);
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
    const w = o.w * T, d = o.d * T, h = Math.round((o.h || 1.1) * VH), g = rng(w * 3 + d);
    return mk(w, d + h, (p, X, Y) => {
      p.rect(X, Y + d, w, h, (i, j) => p.rv(GR, .28 + Math.sin(i * .5) * .03 - (j - Y - d) / h * .14, i, j));
      p.rect(X, Y, w, d, (i, j) => p.rv(GR, .56 + Math.sin(i * .3 + j * .5) * .03 - (i - X) / Math.max(w, 1) * .06, i, j));
      for (let k = 0; k < w * (d + h) / 5; k++) { const x = X + g() * w, y = Y + g() * (d + h), top = y < Y + d; p.ell(x, y + (top ? 0 : 1), 1.5 + g() * .8, 1.2 + g() * .5, GR, { amb: .35, bias: (top ? .08 - (y - Y) / Math.max(d, 1) * .06 : -.2) + (g() - .5) * .08, dith: .5 }); }
      for (let x = X; x < X + w; x++) { p.set(x, Y + (Math.sin(x * 1.3) > .5 ? 1 : 0), GR[8]); p.set(x, Y + d, GR[6]); }
    });
  };
  // Beet vor der Fassade
  P.bed = o => { const w = o.w * T, d = o.d * T, h = 6, g = rng(w), st = R('#c8c0b0', 7); return mk(w, d + h, (p, X, Y) => { blk(p, X, Y, w, d, h, st); p.rect(X + 2, Y + 1, w - 4, d - 2, (i, j) => p.rv(R('#7e5640', 6), .4, i, j)); for (let k = 0; k < w * d / 7; k++) p.ell(X + 3 + g() * (w - 6), Y + 1 + g() * (d - 3), 2, 1.6, GR, { amb: .4, bias: (g() - .5) * .2 }); for (let k = 0; k < w * d / 20; k++) { const x = X + 3 + g() * (w - 6), y = Y + g() * (d - 4); p.ell(x, y, 1.6, 1.5, R(['#d0483e', '#f0b83e', '#fbf8f0', '#b080d0', '#e47a94'][g() * 5 | 0], 5), { spec: .5 }); } }); };
  const blk = (p, x, y, w, td, fh, r) => { p.rect(x, y, w, td, (i, j) => p.rv(r, .78 + (j === y ? .1 : 0), i, j)); p.rect(x, y + td, w, fh, (i, j) => p.rv(r, .45 - (j - y - td) / fh * .12, i, j)); };

  /* ---------- Barockgarten ---------- */
  // Broderieparterre: Buchsranken auf farbigem Splitt, Einfassung aus niedrigem Buchs
  P.parterre = o => {
    const w = Math.round(o.w * T), d = Math.round(o.d * T), g = rng(o.v === 'r' ? 5 : 3), fill = R(o.v === 'r' ? '#d0c4a6' : '#b47e5c', 6);
    return mk(w, d + 3, (p, X, Y) => {
      p.rect(X, Y, w, d + 3, (i, j) => p.rv(fill, .5 + Math.sin(i * 1.7 + j * 1.1) * .06 + (g() - .5) * .08, i, j, .9));
      const box = (x, y) => { p.ell(x, y, 2, 1.6, GR, { amb: .4, bias: -.06 + (g() - .5) * .08, dith: .5 }); };
      const cx = X + w / 2, cy = Y + d / 2;
      // Einfassung
      for (let x = X; x <= X + w; x += 1.5) { box(x, Y + 1); box(x, Y + d); }
      for (let y = Y; y <= Y + d; y += 1.5) { box(X + 1, y); box(X + w - 1, y); }
      // Ranken, spiegelsymmetrisch in allen vier Vierteln
      const curl = (sx, sy) => { for (let t = 0; t < 1; t += .012) { const a = t * Math.PI * 2.6, r2 = (1 - t * .75) * Math.min(w, d) * .24; const x = cx + sx * (w * .22 + Math.cos(a) * r2 * 1.3), y = cy + sy * (d * .2 + Math.sin(a) * r2 * .9); box(x, y); } };
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) curl(sx, sy);
      for (let t = -1; t <= 1; t += .02) { box(cx + t * w * .4, cy); }
      // Blumen in den Ranken
      for (let k = 0; k < w * d / 40; k++) { const x = X + 6 + g() * (w - 12), y = Y + 6 + g() * (d - 12); if (Math.abs(x - cx) < 10 && Math.abs(y - cy) < 10) continue; p.ell(x, y, 1.3, 1.2, R(o.v === 'r' ? ['#e47a94', '#b080d0'][k % 2] : ['#f6e0a0', '#fbf8f0'][k % 2], 5), { spec: .5 }); }
      // Mittelrund für die Figur
      p.ell(cx, cy, 11, 7, fill, { flat: true, v: .75 }); for (let a = 0; a < 6.28; a += .2) box(cx + Math.cos(a) * 11, cy + Math.sin(a) * 7);
    });
  };
  // Springbrunnen: Steinbecken mit Schale, Wasserstrahl wird zur Laufzeit gezeichnet
  P.fountain = o => {
    const w = Math.round(o.w * T), d = Math.round(o.d * T), st = R('#d8d0c0', 7), wt = R('#4e94b8', 7), top = 30;
    const r = mk(w, d + top + 6, (p, X, Y) => {
      const cx = X + w / 2, cy = Y + top + d / 2;
      p.ell(cx, cy + 4, w / 2, d / 2, st, { flat: true, v: .4 });
      p.pid++; for (let x = X; x < X + w; x++) { const u = (x + .5 - cx) / (w / 2); if (Math.abs(u) >= 1) continue; const yb = cy + Math.sqrt(1 - u * u) * d / 2; for (let y = Math.floor(cy); y < yb + 5; y++) p.set(x, y, p.rv(st, .5 - u * .15 - Math.max(0, y - yb) * .05, x, y)); }
      p.ell(cx, cy, w / 2, d / 2, st, { flat: true, rim: .2, v: .78 });
      p.ell(cx, cy, w / 2 - 4, d / 2 - 3, wt, { flat: true, v: .55 });
      for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28, x = cx + Math.cos(a) * (w / 2 - 9), y = cy + Math.sin(a) * (d / 2 - 6); p.set(x, y, wt[6]); }
      for (const [dx, dy] of [[-14, 2], [12, -3], [6, 6]]) p.ell(cx + dx, cy + dy, 2.6, 1.4, GR, { flat: true });
      // Säule, Schale, Fisch
      p.poly([[cx - 4, cy + 2], [cx + 4, cy + 2], [cx + 3, cy - 14], [cx - 3, cy - 14]], st, { sh: 'cyl', rim: .12 });
      p.ell(cx, cy - 16, 12, 4, st, { v: .62, rim: .2 }); p.ell(cx, cy - 17, 10, 3, wt, { flat: true, v: .65 });
      p.ell(cx, cy - 15, 11, 2.4, st, { v: .4, clip: (x, y) => y > cy - 16 });
      p.ell(cx, cy - 22, 3, 4, R('#8aa0a0', 6), { spec: .8, rim: .15 }); p.poly([[cx - 2, cy - 26], [cx + 2, cy - 26], [cx, cy - 29]], R('#8aa0a0', 6), { v: .6 });
    });
    r.jet = { x: 2 + w / 2, y: 2 + top + d / 2 - 29, bowl: 2 + top + d / 2 - 17, cy: 2 + top + d / 2, rw: w / 2 - 6, rd: d / 2 - 4 };
    return r;
  };
  S.kugelbaum = (seed = 1) => sprite(40, 70, p => {
    const bark = R('#7a5a44', 7);
    p.ell(20, 67, 10, 2.6, SH, { v: 0, alpha: 80 });
    p.cap(20, 68, 20, 34, 2.4, 2, bark);
    foliage(p, 20, 20, 17, 17, '', 70, seed * 13, { blob: 2.8 });
  }, 20);
  S.putto = () => sprite(28, 54, p => {
    const st = R('#ddd6c8', 7);
    p.ell(14, 51, 12, 3, SH, { v: 0, alpha: 80 });
    p.rect(5, 34, 18, 18, (i, j) => p.rv(st, .55 + (i === 5 ? .25 : i === 22 ? -.25 : 0) + ((j - 34) % 9 === 0 ? -.12 : 0), i, j)); p.rect(3, 32, 22, 3, (i, j) => p.rv(st, .85 - (j - 32) * .15, i, j));
    for (const s of [-1, 1]) p.ell(14 + s * 7, 15, 5, 3, st, { rim: .12, bias: -.05 });
    p.ell(14, 24, 5.5, 7, st, { rim: .1 }); p.ell(14, 12, 4.6, 4.4, st, { rim: .1, spec: .3 }); p.ell(13, 8.6, 4, 2, st, { v: .8 });
    for (const s of [-1, 1]) p.cap(14 + s * 3, 29, 14 + s * 4, 32, 2, 1.8, st);
    p.cap(18, 21, 22, 18, 1.4, 1.2, st); p.ell(23, 17, 2.4, 2, R('#a8a090', 6), { spec: .6 }); for (let i = 0; i < 4; i++) p.set(24 + i, 16 + i * 2, [150, 200, 220]);
  }, 14);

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
