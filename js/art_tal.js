'use strict';
/* Seit 1874 im Tal gegraben worden ist, hat sich die Natur verändert: verfärbte Kronen, Tiere, an denen etwas nicht stimmt.
   Dazu Onufrys Ausguck auf dem Dachboden und die Wegskizze der Glücksritter. */
(() => {
  const R = G.ramp, { hash, fbm } = G.noise, { sprite } = G.PX, S = G.SPRITES, P = G.PROP, A = G.ART;

  /* ---------- Verfärbte Bäume: Stufe 1 ein Ast, 2 die halbe Krone, 3 der ganze Baum ---------- */
  const LAUB = R('#a18aa8', 10, .8, .8), NADEL = R('#83809e', 10, .8, .8), BLASS = R('#c6b6bd', 10, .7, .7), ARTEN = ['fir', 'beech', 'birch', 'appleTree', 'willow', 'larch', 'shrub', 'pollard', 'pear'];
  const faerben = (r, stufe, art, v) => {
    const w = r.c.width, h = r.c.height, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; x.drawImage(r.c, 0, 0); const d = x.getImageData(0, 0, w, h), q = d.data, ra = art === 'fir' ? NADEL : LAUB;
    const mx = w * (.3 + hash(v, 1, 640) * .4), my = h * (.2 + hash(v, 2, 640) * .22), rad = stufe > 1 ? w * .46 : w * .27;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4; if (q[k + 3] < 130) continue; const a = Math.max(q[k], q[k + 1], q[k + 2]), b = Math.min(q[k], q[k + 1], q[k + 2]), sat = a ? (a - b) / a : 0; if (sat < .2 || (art === 'fir' ? q[k] > q[k + 1] : art !== 'shrub' && j > h * .78 && Math.abs(i - r.ox) < 9)) continue;
      const e = stufe > 2 ? 0 : Math.hypot(i - mx, (j - my) * .9) / rad + (fbm(i / 7, j / 6, 641 + v) - .5) * .9; if (e > 1 || (e > .8 && (i + j) & 1)) continue;
      const lum = (q[k] * .35 + q[k + 1] * .5 + q[k + 2] * .15) / 255, z = fbm(i / 11, j / 9, 652 + v) > .56 && stufe > 1 ? BLASS : ra, f = z[Math.max(0, Math.min(9, Math.round(lum * 10.5 + (hash(i, j, 643) - .5) * .7)))]; q[k] = f[0]; q[k + 1] = f[1]; q[k + 2] = f[2];
    }
    x.putImageData(d, 0, 0); return { ...r, c };
  };
  for (const a of ARTEN) if (S[a]) for (const n of [1, 2, 3]) S[a + 'V' + n] = v => { const r = S[a](v); if (!r.frames) return faerben(r, n, a, v || 1); const m = new Map(r.frames.map(q => [q, null])); for (const q of m.keys()) m.set(q, faerben({ c: q.c, ox: q.ox, oy: q.oy }, n, a, v || 1)); return { ...r, c: m.get(r.frames[0]).c, frames: r.frames.map(q => m.get(q)) }; };
  // Anteil je Stufe; Kulisse am Horizont bleibt, wie sie ist
  G.verfaerben = (raum, ...teil) => { for (const o of G.ROOMS[raum].obj) if (o.t === 'sprite' && !o.far && ARTEN.includes(o.s)) { let h = hash(Math.round(o.x * 9), Math.round(o.z * 9), 777); for (let n = 0; n < teil.length; n++) { if (h < teil[n]) { o.s += 'V' + (n + 1); break; } h -= teil[n]; } } };

  // Ein Schaf, dessen Wolle in Ringen wächst wie Holz
  S.ringschaf = () => G.PX.folge(f => sprite(34, 28, p => { const br = f === 1 ? 1 : 0; const wl = R('#cfc6b0', 8), fc = R('#4a3e3a', 6); G.PX.shadow(p, 3, 22, 26, 5, 85); for (const x of [8, 12, 19, 23]) p.rect(x, 18, 2, 7, fc[x % 2 ? 2 : 3]); for (let j = 3; j < 22; j++) for (let i = 2; i < 29; i++) { const u = (i - 15) / 12.6, v = (j - 12.6 + br * .5) / (8 + br * .5), r = Math.hypot(u, v) + (hash(i, j, 680) - .5) * .05; if (r > 1) continue; const e = Math.hypot((i - 13) / 12.6, (j - 11.5) / 8) * 4.6, q = e % 1; p.set(i, j, p.rv(wl, .74 - v * .22 - u * .08 - (q < .3 ? .42 : q > .8 ? -.12 : 0), i, j)); } p.pid++; p.ell(27, 7, 3.4, 3.2, fc); p.cap(28, 6, 31.5, 4.5, 2, 1.5, fc); p.ell(f === 2 ? 23.4 : 24, f === 2 ? 3.6 : 5.5, 1.8, 1.1, fc, { v: .7 }); p.set(29, 5, [220, 200, 120]); }, 16), G.ATMEN, 1.7, { streu: 1 });

  /* ---------- Onufrys Ausguck ---------- */
  const MESS = R('#b08a44', 9), NU = R('#54382a', 8);
  S.fernrohr = () => sprite(52, 66, p => { G.PX.shadow(p, 8, 58, 34, 7, 80); for (const [a, b] of [[10, 62], [25, 64], [40, 61]]) p.cap(25, 34, a, b, 1.5, 1.2, NU); p.ell(25, 34, 3, 2.6, MESS, { v: .6 }); p.pid++; p.cap(9, 37, 26, 25, 2.4, 2.8, MESS); p.pid++; p.cap(26, 25, 42, 14, 3.4, 3.8, MESS); p.pid++; p.cap(42, 14, 45, 12, 4.6, 4.8, MESS, { v: .8 }); p.cap(8, 38, 6, 39, 3, 3, NU); }, 25);
  const blick = n => () => { const W = 172, H = 172, C = 86, p = new G.Pix(W, H); p.rect(0, 0, W, H, [12, 9, 14]);
    const HI = n ? R('#2a3454', 9) : R('#c0c6c6', 9), BG = n ? R('#2c3048', 9) : R('#8e8a92', 9), TA = n ? R('#1c2a38', 9) : R('#48604a', 9), LI = n ? R('#4a4a6c', 9) : R('#a18aa8', 9), BO = n ? R('#2c2c40', 9) : R('#8a765e', 9), kante = x => 44 + Math.abs(x - 96) * (Math.abs(x - 96) > 26 ? .42 : 0) - (Math.abs(x - 96) > 26 ? 10 : 0) + (fbm(x / 9, 2, 660) - .5) * 5;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const r = Math.hypot(i - C, j - C); if (r > 78) { if (r < 82) p.set(i, j, MESS[r < 80 ? 3 : 1]); continue; } const v = r > 72 ? -.22 : 0; if (j < kante(i)) p.set(i, j, p.rv(HI, .72 - j / 260 + v, i, j)); else p.set(i, j, p.rv(BG, .5 + (fbm(i / 7, j / 10, 661) - .5) * .5 - (i > 96 ? .12 : 0) + v, i, j)); }
    const frei = (x, y) => Math.hypot((x - 92) / 25, (y - 112) / 11);
    for (let y = 70; y < 164; y += 3) for (let k = 0; k < 40; k++) { const x = k * 4.6 + (y % 2) * 2 + hash(k, y, 662) * 3, f = frei(x, y); if (f < 1 || Math.hypot(x - C, y - C) > 74 || y < kante(x) + 22 + hash(k, 1, 663) * 9) continue; const r = f < 1.45 + hash(k, y, 664) * .6 ? LI : TA, h = 8 + (y - 70) * .05; for (let j = 0; j < h; j++) { const w = j * .36; for (let i = -Math.round(w); i <= w; i++) if (Math.hypot(x + i - C, y - h + j - C) < 77) p.set(x + i, y - h + j, p.rv(r, .62 - j / h * .3 - (i > 0 ? .16 : 0), i, j)); } }
    for (let j = 100; j < 124; j++) for (let i = 66; i < 118; i++) if (frei(i, j) < .95 + (hash(i >> 1, j >> 1, 665) - .5) * .2) p.set(i, j, p.rv(BO, .5 + (fbm(i / 5, j / 3, 666) - .5) * .5, i, j));
    p.ell(92, 114, 9, 4, [[18, 14, 22], [18, 14, 22]], { v: 0 }); const t = n ? [30, 28, 44] : [70, 52, 44]; p.line(85, 116, 91, 92, t); p.line(99, 116, 93, 92, t); for (const [y, w] of [[111, 6], [105, 4], [99, 3]]) p.line(92 - w, y, 92 + w, y, t);
    if (n) for (let k = 0; k < 9; k++) { const x = 58 + k * 6.6, y = 131 - k * 1.9 + Math.sin(k) * 1.2; p.ell(x, y, 2.4, 2.4, [[214, 150, 70], [214, 150, 70]], { v: 0, alpha: 90 }); p.set(x, y, [255, 222, 140]); p.set(x, y - 1, [255, 196, 96]); }
    return p.canvas(); };

  /* ---------- Die Wegskizze: derselbe Zug der Feder wie auf Ostrowskis Zettel ---------- */
  const PAP = R('#e4d6b4', 9), BRAUN = [[82, 52, 38], [118, 82, 60]], ROT = [168, 58, 44];
  const wegskizze = () => { const W = 208, H = 156, p = new G.Pix(W, H), f = G.schrift; p.rect(0, 0, W, H, (i, j) => p.rv(R('#3a302c', 8), .42 + (fbm(i / 30, j / 3, 670) - .5) * .5, i, j)); p.rect(9, 8, 192, 144, [20, 15, 16]);
    p.rect(7, 5, 192, 144, (i, j) => { const e = Math.min(i - 7, j - 5, 198 - i, 148 - j), fleck = Math.hypot((i - 176) / 24, (j - 130) / 20) + (fbm(i / 8, j / 8, 672) - .5) * .5; return p.rv(PAP, .74 + (fbm(i / 16, j / 13, 671) - .5) * .24 - (e < 1 ? .3 : e < 2 ? .1 : 0) - (i === 103 || j === 77 ? .14 : 0) - (fleck < 1 && fleck > .8 ? .2 : fleck < 1 ? .09 : 0), i, j, .5); });
    p.ell(103, 10, 1.6, 1.6, [[20, 15, 16], [20, 15, 16]], { v: 0 });
    const zug = (pts, c = BRAUN[0], an = 99) => G.curve(pts, .7).forEach(([x, y], k) => { if (k % 9 < an) { p.set(x, y, c); if (hash(k >> 2, 3, 673) > .5) p.set(x + 1, y, c); } });
    const berg = (x, y, h) => { p.line(x - h, y, x, y - h, BRAUN[0]); p.line(x, y - h, x + h * .9, y, BRAUN[0]); for (let k = 2; k < h; k += 3) p.line(x + k * .5, y - h + k, x + k * .5 - 3, y - h + k + 5, BRAUN[1]); };
    for (const [x, y, h] of [[122, 36, 13], [142, 31, 16], [164, 37, 14], [184, 42, 12], [176, 64, 13], [190, 88, 11], [24, 40, 11], [40, 32, 13], [22, 66, 10]]) berg(x, y, h);
    zug([[72, 8], [66, 34], [74, 62], [64, 92], [70, 122], [62, 148]], BRAUN[1]); zug([[75, 8], [69, 34], [77, 62], [67, 92], [73, 122], [65, 148]], BRAUN[1]);
    for (const [x, y] of [[46, 82], [56, 78], [50, 92]]) { p.rect(x, y, 7, 5, BRAUN[0]); p.rect(x + 1, y + 1, 5, 3, PAP[6]); p.line(x - 1, y, x + 3, y - 4, BRAUN[0]); p.line(x + 3, y - 4, x + 7, y, BRAUN[0]); }
    for (let k = 0; k < 44; k++) { const a = k / 44 * 6.283; p.set(53 + Math.cos(a) * 17, 86 + Math.sin(a) * 14, ROT); if (k % 3) p.set(53 + Math.cos(a) * 17, 87 + Math.sin(a) * 14, ROT); }
    zug([[198, 24], [176, 26], [156, 46], [150, 66], [160, 84], [146, 104], [138, 112]], ROT, 5);
    for (const [x, y] of [[132, 116], [142, 120], [126, 126]]) { p.line(x - 3, y - 3, x + 3, y + 3, BRAUN[0]); p.line(x - 3, y + 3, x + 3, y - 3, BRAUN[0]); }
    f(p, 'Nur bei Nacht', 88, 56, BRAUN); f(p, 'Nicht durch', 14, 104, BRAUN); f(p, 'das Dorf', 14, 115, BRAUN); f(p, 'Hier bohren', 108, 133, BRAUN); p.line(107, 144, 152, 143, BRAUN[0]); f(p, 'Mai 1891', 14, 134, BRAUN); return p.canvas(); };
  A.deco.wegblatt = () => G.pix(26, 20, p => { p.pid++; p.poly([[1, 2], [24, 1], [25, 18], [2, 19]], PAP, { v: .7 }); p.line(13, 2, 13, 18, PAP[4]); p.line(5, 6, 9, 4, BRAUN[0]); p.line(9, 4, 12, 7, BRAUN[0]); p.line(16, 5, 21, 11, ROT); p.line(6, 13, 11, 13, BRAUN[1]); p.rect(12, 1, 2, 2, [30, 24, 28]); });

  Object.assign(G.VIEWS, { fernrohr: { paint: blick(0) }, fernrohrn: { paint: blick(1) }, wegskizze: { paint: wegskizze } }); for (const k of ['fernrohr', 'fernrohrn', 'wegskizze']) Object.assign(G.VIEWS[k], { pixel: true, cap: '' });
})();
