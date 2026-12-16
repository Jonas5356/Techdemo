'use strict';
/* Raumgrafik: Böden, Nordwand mit Tapete und Lambris, Teppiche, Wandschmuck */
(() => {
  const { T, VH, ramp: R, rng } = G;
  const A = G.ART = {};
  const wood = (p, x, y, w, h, r, seed, vert, base = .55) => { // Holzmaserung
    const g = rng(seed);
    const ph = g() * 9, fq = .18 + g() * .2;
    p.rect(x, y, w, h, (i, j) => { const a = vert ? i - x : j - y, b = vert ? j - y : i - x; const grain = Math.sin(a * 1.7 + Math.sin(b * fq + ph) * 1.6) * .06 + Math.sin(b * .07 + a * 3.1 + ph) * .03; return p.rv(r, base + grain, i, j, .25); });
  };
  A.wood = wood;

  /* ---------- Böden (ganze Raumfläche) ---------- */
  A.floor = {
    parquet(W, D) {
      const w = W * T, h = D * T, p = new G.Pix(w, h), g = rng(7), wr = R('#c48a4a', 9);
      for (let by = 0; by < h; by += 12) for (let bx = 0; bx < w; bx += 12) {
        const v = ((bx + by) / 12) % 2;
        for (let k = 0; k < 4; k++) {
          const base = .42 + g() * .2, x = v ? bx + k * 3 : bx, y = v ? by : by + k * 3;
          wood(p, x, y, v ? 3 : 12, v ? 12 : 3, wr, g() * 1e5, !v, base);
          if (v) p.rect(x + 2, y, 1, 12, wr[2]); else p.rect(x, y + 2, 12, 1, wr[2]);
        }
        p.rect(bx, by, 12, 1, wr[1], 120); p.rect(bx, by, 1, 12, wr[1], 120);
      }
      return p.canvas();
    },
    stone(W, D) {
      const w = W * T, h = D * T, p = new G.Pix(w, h), g = rng(3), a = R('#eee0c2', 8), b = R('#7c94b8', 8);
      for (let ty = 0; ty < h; ty += T) for (let tx = 0; tx < w; tx += T) {
        const light = ((tx + ty) / T) % 2 === 0, r = light ? a : b, ph = g() * 6;
        p.rect(tx, ty, T, T, (i, j) => { const u = i - tx, v = j - ty, vein = light ? Math.max(0, .9 - Math.abs(Math.sin((u + v * .6) * .25 + ph) * 6 - 3)) * .12 : 0; return p.rv(r, .5 + Math.sin(u * .3 + ph) * .03 - vein + (u === 1 || v === 1 ? .12 : 0) - (u === T - 1 || v === T - 1 ? .14 : 0), i, j, .3); });
        if (light) { p.rect(tx + 10, ty + 10, 4, 4, b[5]); p.rect(tx + 11, ty + 11, 2, 2, b[3]); }
      }
      return p.canvas();
    },
    terracotta(W, D) {
      const w = W * T, h = D * T, p = new G.Pix(w, h), g = rng(4), r = R('#cc6e44', 8), gr = R('#8a6a50', 5);
      p.rect(0, 0, w, h, gr[2]);
      for (let ty = 0; ty < h; ty += 12) for (let tx = 0; tx < w; tx += 12) {
        const base = .4 + g() * .22, ph = g() * 9;
        p.rect(tx, ty, 11, 11, (i, j) => { const u = i - tx, v = j - ty; return p.rv(r, base + (u === 0 || v === 0 ? .1 : 0) - (u === 10 || v === 10 ? .1 : 0) + Math.sin(u * .9 + v * .4 + ph) * .03, i, j, .5); });
        if (g() < .25) p.ell(tx + 3 + g() * 5, ty + 3 + g() * 5, 2 + g() * 2, 1.5 + g(), r, { v: base - .12, alpha: 120 });
      }
      return p.canvas();
    },
    boards(W, D) { // Dielenboden aus langen Brettern
      const w = W * T, h = D * T, p = new G.Pix(w, h), g = rng(11), wr = R('#c8945a', 9);
      for (let y = 0; y < h; y += 6) { let x = -(g() * 40 | 0); while (x < w) { const L = 40 + (g() * 50 | 0), base = .45 + g() * .14; wood(p, Math.max(0, x), y, Math.min(L, w - Math.max(0, x)), 6, wr, g() * 1e5, false, base); p.rect(Math.max(0, x), y + 5, Math.min(L, w - Math.max(0, x)), 1, wr[2]); if (x > 0) p.rect(x, y, 1, 5, wr[2]); for (const nx of [x + 3, x + L - 4]) if (nx > 0 && nx < w) p.set(nx, y + 2, wr[1]); x += L; } }
      return p.canvas();
    },
    grass(W, D) {
      const w = W * T, h = D * T, p = new G.Pix(w, h), g = rng(8), r = R('#78aa40', 9);
      p.rect(0, 0, w, h, (i, j) => p.rv(r, .42 + Math.sin(i * .05 + Math.sin(j * .07) * 2) * .06 + Math.sin(j * .11 + i * .02) * .05, i, j, .7));
      for (let k = 0; k < w * h / 9; k++) { const x = g() * w | 0, y = g() * h | 0, v = .35 + g() * .45; p.set(x, y, p.rv(r, v + .15, x, y)); p.set(x, y + 1, p.rv(r, v, x, y)); p.set(x, y + 2, p.rv(r, v - .15, x, y)); }
      for (let k = 0; k < w * h / 260; k++) { const x = g() * w | 0, y = g() * h | 0, c = [[250, 246, 230], [250, 214, 60], [210, 150, 236], [255, 255, 255], [250, 130, 160], [130, 180, 250]][g() * 6 | 0]; p.set(x, y, c); p.set(x + 1, y, c); p.set(x, y + 1, G.shade(c, .7)); }
      return p.canvas();
    },
  };
  A.gravel = (w, h, seed = 2) => {
    const p = new G.Pix(w, h), g = rng(seed), r = R('#bfae8a', 8);
    p.rect(0, 0, w, h, (i, j) => p.rv(r, .5 + Math.sin(i * .3 + j * .2) * .03, i, j, .9));
    for (let k = 0; k < w * h / 7; k++) { const x = g() * w, y = g() * h, v = .3 + g() * .55; p.ell(x, y, 1 + g(), .8 + g() * .6, r, { bias: v - .5, amb: .5, dith: .2 }); }
    return p.canvas();
  };

  /* ---------- Nordwand ---------- */
  const PAPER = {
    salon: { base: '#c27886', mot: '#f6dcc0', pat: 'damask' },
    study: { base: '#3e5a96', mot: '#e0b860', pat: 'stripe' },
    hall: { base: '#f0e0b8', mot: '#d0907a', pat: 'hall' },
    kitchen: { base: '#f6eac4', mot: '#4a78a8', pat: 'lime' },
    gallery: { base: '#7a9a6a', mot: '#efe0b0', pat: 'damask' },
    guest: { base: '#a8ccbc', mot: '#f6eed8', pat: 'sprig' },
    nursery: { base: '#f4dca4', mot: '#5a8ad0', pat: 'nursery' },
  };
  A.PAPER = PAPER;
  A.wall = (paper, panel, W, H) => {
    const w = W * T, h = Math.round(H * VH), p = new G.Pix(w, h), P = PAPER[paper], br = R(P.base, 8), mr = R(P.mot, 6), g = rng(5);
    const wain = panel ? 28 : 0, top = 7;
    // Tapete
    p.rect(0, top, w, h - top, (i, j) => p.rv(br, .5 + Math.sin(j * .04) * .02, i, j, .3));
    if (P.pat === 'damask') for (let y = top + 4; y < h - wain; y += 22) for (let x = ((y / 22 | 0) % 2) * 11; x < w; x += 22) {
      const cx = x + 5, cy = y + 8;
      p.ell(cx, cy, 3, 4, mr, { flat: true, amb: .5 }); p.ell(cx, cy - 6, 1.5, 2, mr, { flat: true }); p.ell(cx - 4, cy + 3, 2.2, 1.2, mr, { flat: true }); p.ell(cx + 4, cy + 3, 2.2, 1.2, mr, { flat: true }); p.rect(cx, cy + 4, 1, 4, mr[2]);
      p.ell(cx, cy, 1.4, 2, br, { v: .35 });
    }
    if (P.pat === 'stripe') for (let x = 0; x < w; x += 12) { p.rect(x, top, 4, h - top, (i, j) => p.rv(br, .62, i, j)); p.rect(x + 8, top, 1, h - top, mr[3]); }
    if (P.pat === 'hall') { for (let x = 0; x < w; x += 16) { p.rect(x, top, 3, h - top, (i, j) => p.rv(mr, .55, i, j, .2)); p.rect(x + 9, top, 1, h - top, br[6]); } for (let y = top + 9; y < h; y += 16) for (let x = 6; x < w; x += 16) { p.set(x, y, mr[2]); p.set(x + 1, y + 1, mr[3]); p.set(x - 1, y + 1, mr[3]); p.set(x, y + 2, mr[2]); } }
    if (P.pat === 'sprig') for (let y = top + 6; y < h - wain; y += 14) for (let x = ((y / 14 | 0) % 2) * 9 + 3; x < w; x += 18) {
      const pk = R(['#e07a8a', '#f0c050', '#9a7ad0'][(x * 7 + y) % 3], 4), lf = R('#5a8a5a', 4);
      p.line(x, y + 1, x + 2, y + 5, lf[2]); p.set(x + 3, y + 3, lf[3]); p.set(x - 1, y + 3, lf[3]);
      p.set(x, y, pk[3]); p.set(x - 1, y + 1, pk[2]); p.set(x + 1, y + 1, pk[2]); p.set(x, y + 1, mr[5]);
    }
    if (P.pat === 'nursery') {
      for (let y = top + 22; y < h - wain; y += 13) for (let x = ((y / 13 | 0) % 2) * 8 + 2; x < w; x += 16) { const c = (x + y) % 3 ? mr[3] : R('#e88a9a', 4)[3]; p.set(x, y, c); p.set(x - 1, y, c); p.set(x + 1, y, c); p.set(x, y - 1, c); p.set(x, y + 1, c); }
      // Borte mit Entchen
      const bd = R('#fbf2dc', 5), du = R('#f2c840', 5), bk = R('#e88a4a', 4);
      p.rect(0, top + 2, w, 15, (i, j) => p.rv(bd, .6 + (j === top + 2 || j === top + 16 ? -.3 : 0), i, j));
      for (let x = 6; x < w - 10; x += 22) { p.ell(x + 4, top + 11, 4, 2.6, du, { amb: .6 }); p.ell(x + 8, top + 7, 2, 2, du, { amb: .6 }); p.set(x + 9, top + 6, [40, 30, 30]); p.rect(x + 10, top + 7, 2, 1, bk[2]); for (let k = 0; k < 4; k++) p.set(x + k * 3, top + 15, R('#6aa0d8', 4)[2]); }
    }
    if (P.pat === 'lime') { p.noise(.06, 3, 0, top, w, h - top); const b = R('#3e7ac8', 7); p.rect(0, h - 30, w, 26, (i, j) => p.rv(b, .5 + (j === h - 30 ? .25 : 0), i, j, .4)); p.rect(0, h - 31, w, 1, b[2]); for (let x = 3; x < w; x += 9) { p.set(x, h - 22 + (x % 4), b[5]); p.set(x + 1, h - 22 + (x % 4), b[6]); } }
    if (P.fn) P.fn(p, w, h, top, br, mr, wain);
    // Gesims
    const cr = R(P.cornice || '#efe4cc', 7);
    p.rect(0, 0, w, top, (i, j) => p.rv(cr, [.9, .75, .5, .85, .65, .4, .25][j], i, j, .1));
    // Lambris
    if (panel) {
      const pr = R(panel, 8), y0 = h - wain;
      p.rect(0, y0 - 3, w, 3, (i, j) => p.rv(pr, [.85, .6, .3][j - y0 + 3], i, j));
      wood(p, 0, y0, w, wain, pr, 9, false, .42);
      for (let x = 3; x < w - 10; x += 30) { const pw = Math.min(26, w - x - 3); p.rect(x, y0 + 4, pw, 1, pr[2]); p.rect(x, y0 + 4, 1, wain - 10, pr[2]); p.rect(x, y0 + wain - 6, pw, 1, pr[6]); p.rect(x + pw - 1, y0 + 4, 1, wain - 10, pr[6]); wood(p, x + 3, y0 + 7, pw - 6, wain - 15, pr, x, false, .5); }
      p.rect(0, h - 4, w, 4, (i, j) => p.rv(pr, [.7, .3, .2, .15][j - h + 4], i, j));
    } else if (!P.noBase) p.rect(0, h - 4, w, 4, (i, j) => p.rv(R('#6a5a48', 5), [.7, .4, .3, .2][j - h + 4], i, j));
    // Umgebungsverdunklung oben und an den Ecken
    for (let y = top; y < h; y++) for (let x = 0; x < w; x++) { const k = Math.max(0, 1 - (y - top) / 16) * .25 + Math.max(0, 1 - Math.min(x, w - x) / 14) * .3; if (k > .01) { const i = (y * w + x) * 4; p.d[i] *= 1 - k; p.d[i + 1] *= 1 - k; p.d[i + 2] *= 1 - k; } }
    return p.canvas();
  };

  /* ---------- Teppich ---------- */
  A.rug = (W, D, pal, seed = 1) => {
    const w = W * T, h = D * T, p = new G.Pix(w, h), [f, b, a, c] = pal.map(x => R(x, 6)), g = rng(seed);
    const cx = w / 2, cy = h / 2;
    p.rect(0, 0, w, h, (i, j) => {
      const e = Math.min(i, j, w - 1 - i, h - 1 - j);
      if (e < 2) return p.rv(R('#e8dcc0', 4), .6 + ((i + j) % 2) * .2, i, j);
      if (e < 7) return (e === 4 && (i + j) % 4 < 2) ? a[4] : p.rv(b, .45, i, j);
      if (e < 9) return f[3];
      if (e < 13) return ((Math.floor(i / 3) + Math.floor(j / 3)) % 2) ? a[3] : f[2];
      const dx = Math.abs(i - cx) / (w / 2), dy = Math.abs(j - cy) / (h / 2), m = dx + dy;
      if (m < .42) return p.rv(m < .2 ? a : m < .3 ? f : b, .55 + Math.sin(m * 40) * .1, i, j);
      const orn = Math.sin(i * .5) * Math.sin(j * .5) > .55;
      return orn ? a[2] : p.rv(c, .45 + Math.sin(i * .12 + j * .08) * .05, i, j, .3);
    });
    for (let k = 0; k < w * h / 60; k++) { const x = 14 + g() * (w - 28) | 0, y = 14 + g() * (h - 28) | 0; p.set(x, y, [f, a, b][g() * 3 | 0][3]); }
    for (let x = 1; x < w; x += 2) { p.set(x, -0, [236, 226, 204]); p.set(x, h - 1, [236, 226, 204]); }
    p.noise(.08, seed);
    return p.canvas();
  };

  /* ---------- Wandschmuck (vorderansicht) ---------- */
  const gold = R('#d0a040', 7);
  const frame = (p, w, h, k = 3) => { p.rect(0, 0, w, h, (i, j) => { const e = Math.min(i, j, w - 1 - i, h - 1 - j); return p.rv(gold, e === 0 ? .2 : e === 1 ? .9 : e === k - 1 ? .25 : .6 + Math.sin((i + j) * .9) * .12, i, j); }); };
  A.deco = {
    kaiser() { // Porträt eines Monarchen im Goldrahmen
      const w = 30, h = 38; return G.pix(w, h, p => {
        frame(p, w, h, 4); p.rect(4, 4, w - 8, h - 8, (i, j) => p.rv(R('#4a3a30', 6), .4 + (j - 4) / h * .2, i, j));
        p.poly([[7, h - 4], [23, h - 4], [22, 25], [8, 25]], R('#b8c8dc', 7), { sh: 'cyl', rim: .1 }); p.rect(8, 27, 3, h - 31, R('#b8303a', 5)[3]); p.rect(19, 26, 4, 2, gold[5]); p.rect(8, 26, 4, 2, gold[5]); p.rect(14, 27, 2, 2, gold[6]);
        p.ell(15, 16, 5.2, 6.4, R('#e8c4a4', 6, .7)); p.ell(10.5, 19, 2.4, 3.6, R('#f2eee6', 5)); p.ell(19.5, 19, 2.4, 3.6, R('#f2eee6', 5)); p.poly([[11, 19], [19, 19], [17, 21], [13, 21]], R('#f2eee6', 5), { v: .7 });
        p.set(13, 15, [40, 30, 30]); p.set(17, 15, [40, 30, 30]); p.ell(15, 11, 4, 1.6, R('#e0dcd4', 4));
      });
    },
    landscape() {
      const w = 44, h = 30; return G.pix(w, h, p => {
        frame(p, w, h);
        p.rect(3, 3, w - 6, h - 6, (i, j) => p.rv(R('#e8c890', 7), .85 - (j - 3) / 12, i, j, .9));
        for (let x = 3; x < w - 3; x++) { const y1 = 14 + Math.sin(x * .25) * 3, y2 = 18 + Math.sin(x * .4 + 2) * 2; for (let y = y1 | 0; y < h - 3; y++) p.set(x, y, p.rv(R(y > y2 ? '#4a6a38' : '#6a8a52', 6), .5 - (y - y1) * .02, x, y)); }
        p.rect(27, 8, 5, 7, R('#9a9488', 5)[3]); p.rect(26, 6, 2, 4, R('#9a9488', 5)[2]); p.rect(31, 7, 2, 3, R('#9a9488', 5)[2]); p.set(28, 7, [180, 60, 40]); p.rect(3, 22, w - 6, 2, R('#6a9ab8', 5)[3]);
      });
    },
    map() {
      const w = 40, h = 28; return G.pix(w, h, p => {
        p.rect(0, 0, w, h, (i, j) => Math.min(i, j, w - 1 - i, h - 1 - j) < 2 ? R('#4a3020', 5)[2 + (i + j) % 2] : p.rv(R('#e8dab4', 6), .6 + Math.sin(i * .4) * .03, i, j));
        const pts = [[6, 13], [10, 7], [17, 5], [25, 6], [32, 10], [34, 16], [30, 21], [22, 23], [13, 22], [8, 19]];
        p.poly(pts, R('#d8c48a', 6), { v: .5 }); for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length]; p.line(a, b, c, d, [130, 90, 60]); }
        p.line(18, 6, 19, 12, [70, 100, 150]); p.line(19, 12, 22, 14, [70, 100, 150]); p.line(22, 14, 21, 21, [70, 100, 150]);
        p.rect(20, 12, 2, 2, [170, 40, 40]); p.line(9, 17, 28, 12, [60, 60, 60]); for (let x = 9; x < 28; x += 2) p.set(x, 17 - (x - 9) * 5 / 19 - 1 | 0, [60, 60, 60]);
      });
    },
    antlers() {
      return G.pix(34, 22, p => {
        const b = R('#e2d2ae', 6); p.ell(17, 16, 5, 5, R('#6a4026', 6), { rim: .1 }); p.ell(17, 15, 3, 3, R('#8a6040', 5));
        for (const s of [-1, 1]) { p.cap(17 + s * 2, 12, 17 + s * 9, 6, 1.3, 1, b); p.cap(17 + s * 9, 6, 17 + s * 15, 2, 1, .8, b); for (const [x, y] of [[5, 9], [8, 7], [12, 4]]) p.cap(17 + s * x, y, 17 + s * (x + 1), y - 5, .9, .6, b); }
        p.outline(.35);
      });
    },
    door(_, open) {
      const w = 34, h = 70; return G.pix(w, h, p => {
        const fr = R('#efe4cc', 6), dr = R('#6a3e22', 8);
        p.rect(0, 0, w, h, (i, j) => p.rv(fr, (i < 2 || j < 2) ? .85 : (i > w - 3) ? .4 : .65, i, j));
        p.rect(1, 0, w - 2, 3, fr[5]);
        if (open) {
          p.rect(4, 5, w - 8, h - 5, (i, j) => p.rv(R('#2a1e16', 6), .15 + (j / h) * .35, i, j));
          p.poly([[4, 5], [11, 8], [11, h], [4, h]], dr, { sh: (x, y) => .55 - (x - 4) * .03, rim: .1 }); p.rect(9, 38, 1, 3, gold[5]);
        } else {
          A.wood(p, 4, 5, w - 8, h - 5, dr, 4, true, .45);
          for (const [x, y, ww, hh] of [[7, 9, 9, 20], [18, 9, 9, 20], [7, 34, 9, 30], [18, 34, 9, 30]]) { p.rect(x, y, ww, 1, dr[2]); p.rect(x, y, 1, hh, dr[2]); p.rect(x, y + hh - 1, ww, 1, dr[6]); p.rect(x + ww - 1, y, 1, hh, dr[6]); }
          p.ell(26, 36, 1.6, 1.6, gold, { spec: 1 });
        }
      });
    },
    window(curtain, outside) { // Nordfenster mit Vorhängen
      const w = 40, h = 56; return G.pix(w, h, p => {
        const fr = R('#f0ebe0', 6), x0 = 7, x1 = w - 7, y0 = 5, y1 = h - 9;
        p.rect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, (i, j) => p.rv(fr, .7, i, j));
        p.rect(x0, y0, x1 - x0, y1 - y0, (i, j) => { const t = (j - y0) / (y1 - y0); if (outside === 'city') { const bx = Math.floor((i - x0 + 3) / 10), roof = y0 + 8 + (bx % 2) * 4; if (j > roof) { const lx = (i - x0 + 3) % 10, ly = (j - roof) % 9; return p.rv(R(bx % 2 ? '#d8c8a4' : '#c8b8a0', 6), .72 - (lx === 0 ? .18 : 0) - (ly > 2 && ly < 7 && lx > 2 && lx < 7 ? .4 : 0), i, j); } if (j > roof - 3) return p.rv(R('#8a5a4a', 5), .5, i, j); } if (outside === 'garden') { const hill = y0 + 18 + Math.sin(i * .3) * 3; if (j > hill) return p.rv(R('#8aa858', 6), .75 - (j - hill) * .02, i, j); if (Math.abs(i - x0 - 9) < 2 && j > y0 + 8) return p.rv(R('#e8e4da', 4), .9, i, j); } return p.rv(R('#ffe6b0', 6), .98 - t * .15, i, j, .9); });
        p.rect((x0 + x1) / 2 - 1 | 0, y0, 2, y1 - y0, fr[5]); p.rect(x0, y0 + 18, x1 - x0, 2, fr[5]);
        p.rect(x0 - 4, y1 + 1, x1 - x0 + 8, 4, (i, j) => p.rv(fr, j === y1 + 1 ? .95 : .55, i, j));
        if (curtain) { const cr = R(curtain, 8); for (const s of [0, 1]) { const cx = s ? w - 5 : 0; p.poly(s ? [[w - 9, 2], [w, 2], [w, h - 4], [w - 6, h - 4]] : [[0, 2], [9, 2], [6, h - 4], [0, h - 4]], cr, { sh: (x, y) => .5 + Math.sin((x - cx) * 1.3) * .16, rim: .12 }); } p.rect(0, 0, w, 4, (i, j) => p.rv(cr, .7 - j * .1 + Math.sin(i * .7) * .08, i, j)); p.rect(0, 0, w, 1, gold[5]); }
      });
    },
    ancestor(v) { // Ahnenbild im ovalen Goldrahmen
      const w = 28, h = 36, lady = v === 'b'; return G.pix(w, h, p => {
        p.ell(14, 18, 13.5, 17.5, gold, { spec: .8, amb: .5 }); p.ell(14, 18, 11, 15, R('#2e2a34', 5), { v: .35 });
        const cl = R(lady ? '#2a3a5a' : '#1e1e24', 6), sk = R('#e8c0a0', 6, .7);
        p.ell(14, 31, 9, 7, cl, { clip: (x, y) => y < 33.5, rim: .1 }); if (lady) p.ell(14, 26, 4, 2, R('#f2eee6', 4)); else { p.poly([[11, 25], [17, 25], [14, 30]], R('#f2eee6', 4)); p.rect(13, 25, 2, 2, [40, 30, 30]); }
        if (lady) p.ell(14, 14, 7, 7, R('#3a2418', 5), { rim: .15 }); 
        p.ell(14, 17, 4.6, 5.6, sk); p.set(12, 16, [40, 30, 30]); p.set(16, 16, [40, 30, 30]); p.rect(13, 20, 3, 1, lady ? [180, 80, 90] : [120, 70, 60]);
        if (!lady) { p.ell(14, 12, 4.6, 2, R('#9a9488', 4)); for (const s of [-1, 1]) p.ell(14 + s * 4.6, 19, 1.4, 3.2, R('#b4aca0', 4)); } else p.ell(14, 10, 3, 2.4, R('#3a2418', 5), { rim: .15 });
        p.outline(.3);
      });
    },
    mirror() {
      const w = 26, h = 32; return G.pix(w, h, p => {
        p.ell(13, 16, 12.5, 15.5, gold, { spec: .9, amb: .5 }); p.ell(13, 16, 10, 13, R('#b8d0d8', 6), { sh: (x, y) => .55 + (x - y > -6 && x - y < -1 ? .35 : 0) - (y - 3) * .012 });
        p.ell(13, 1.5, 3, 2, gold, { spec: 1 }); p.outline(.3);
      });
    },
    slate() { // Schiefertafel mit Französischvokabeln
      const w = 40, h = 30; return G.pix(w, h, p => {
        p.rect(0, 0, w, h, (i, j) => Math.min(i, j, w - 1 - i, h - 1 - j) < 2 ? R('#a87a4a', 5)[2 + (i + j) % 2] : p.rv(R('#3a4444', 6), .45 + Math.sin(i * .3 + j * .2) * .03, i, j));
        const ch = [226, 226, 214], words = [[4, 5, 14], [4, 12, 18], [4, 19, 11]]; for (const [x, y, n] of words) for (let i = 0; i < n; i++) if ((i * 7 + y) % 5) p.set(x + i, y + ((i * 3) % 2), ch);
        p.line(24, 6, 34, 6, ch); p.line(24, 13, 32, 13, ch); p.ell(30, 21, 4, 3, [ch, ch]); p.set(28, 20, [60, 60, 60]); p.set(32, 20, [60, 60, 60]); p.set(26, 18, ch); p.set(34, 18, ch);
        p.rect(3, h - 4, 8, 2, [240, 240, 232]);
      });
    },
    sampler() { // Stickbild „Grüß Gott“
      const w = 26, h = 22; return G.pix(w, h, p => {
        frame(p, w, h, 2); p.rect(2, 2, w - 4, h - 4, (i, j) => p.rv(R('#f2ead6', 5), .6 + ((i + j) % 2) * .05, i, j));
        const red = [190, 50, 60], grn = [70, 130, 70]; for (let i = 4; i < w - 4; i++) if (i % 3 !== 2) p.set(i, 7, red); for (let i = 5; i < w - 5; i++) if (i % 4) p.set(i, 11, red);
        for (const x of [5, 13, 20]) { p.set(x, 15, red); p.set(x - 1, 16, red); p.set(x + 1, 16, red); p.set(x, 17, grn); } p.rect(3, 4, w - 6, 1, grn);
      });
    },
    shutterWindow() {
      const w = 40, h = 52; return G.pix(w, h, p => {
        const fr = R('#f0ebe0', 6), gl = R('#3a4a52', 7), sh = R('#3e6e4e', 7);
        p.rect(8, 2, 24, 44, (i, j) => p.rv(fr, .75, i, j)); p.rect(10, 4, 20, 40, (i, j) => p.rv(gl, .35 + (i - j * .5 > 0 ? .25 : 0) * ((i + j) % 9 < 4 ? 1 : .4), i, j));
        p.rect(19, 4, 2, 40, fr[4]); p.rect(10, 20, 20, 2, fr[4]); p.rect(10, 32, 20, 1, fr[4]);
        for (const x of [0, 32]) p.rect(x, 3, 8, 42, (i, j) => p.rv(sh, (j % 3 === 0 ? .3 : .6) + (i - x === 0 ? .15 : 0), i, j));
        p.rect(4, 0, 32, 3, (i, j) => p.rv(fr, .9 - j * .2, i, j)); p.rect(5, 45, 30, 4, (i, j) => p.rv(fr, .8 - (j - 45) * .12, i, j));
        for (let x = 9; x < 31; x += 3) { p.ell(x, 44, 1.4, 1.4, R(['#d83a3a', '#e8c040', '#f0e8f0'][x % 3], 5)); p.set(x, 46, [60, 110, 40]); }
      });
    },
    pots() {
      return G.pix(54, 26, p => {
        p.rect(0, 0, 54, 3, (i, j) => p.rv(R('#3a2a1e', 5), .6 - j * .2, i, j));
        const cu = R('#c8743a', 8);
        for (const [x, w, h] of [[2, 11, 11], [16, 14, 15], [33, 9, 9], [45, 8, 16]]) { p.line(x + w / 2, 3, x + w / 2, 6, [80, 70, 60]); if (x === 45) { p.cap(x + 4, 6, x + 4, 12, 1.4, 1.4, cu); p.ell(x + 4, 17, 4, 4, cu, { spec: 1 }); continue; } p.ell(x + w / 2, 6 + h / 2, w / 2, h / 2, cu, { spec: 1.2, rim: .15, clip: (i, j) => j > 6 }); p.rect(x, 6, w, 2, cu[5]); }
      });
    },
    herbs() {
      return G.pix(34, 26, p => {
        p.rect(0, 0, 34, 3, R('#5a3a22', 5)[2]);
        for (const [x, c] of [[3, '#6a8a3a'], [12, '#8a9a5a'], [21, '#a8a860']]) { p.rect(x + 2, 3, 2, 3, [200, 160, 110]); for (let k = 0; k < 7; k++) p.ell(x + 3 + Math.sin(k) * 2, 7 + k * 2, 2.6, 1.6, R(c, 5)); }
        p.ell(30, 12, 3, 5, R('#e8e0c0', 5)); p.ell(29, 18, 3, 4, R('#e8e0c0', 5)); p.outline(.35);
      });
    },
    cross() {
      return G.pix(20, 28, p => { const w = R('#5a3a22', 6); p.rect(8, 2, 4, 22, (i, j) => p.rv(w, .5 + (i === 8 ? .2 : 0), i, j)); p.rect(3, 7, 14, 4, (i, j) => p.rv(w, .5 + (j === 7 ? .2 : 0), i, j)); p.rect(9, 8, 2, 8, R('#e0c8a0', 4)[2]); p.rect(4, 23, 12, 3, gold[4]); for (const [x, c] of [[2, '#e0b040'], [15, '#d06a8a'], [5, '#f0e8b0']]) p.ell(x, 19, 2, 2.6, R(c, 4)); p.outline(.35); });
    },
  };
})();
