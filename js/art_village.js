'use strict';
/* Hlyboke und Talpforte: Bojkenhäuser, Holzkirche, Mühle, Heuschober, Brunnen, Flechtzäune, Fels */
(() => {
  const { T, VH, ramp: R, rng } = G, S = G.SPRITES, P = G.PROP, { mk, sprite } = G.PX, { hash, fbm, mod } = G.noise;
  const DK = [[20, 12, 10], [20, 12, 10]], ground = (p, x, y, rx, ry, a = 80) => p.ell(x, y, rx, ry, DK, { v: 0, alpha: a });
  const WOOD = R('#7a5a40', 9, .95), OLD = R('#75685c', 9, .95), STRAW = R('#a98a52', 9, .95, .9), SHING = R('#6e6058', 9, .95, .9), MOSS = R('#6a7a3a', 7), CLAY = R('#cfc4a8', 7), STONE = R('#8a8478', 8);

  /* ---------- Bauteile ---------- */
  // Strohdach in Lagen: jede Lage hat eine ausgefranste, dunkle Unterkante
  const thatch = (seed, top) => (x, y, u, t) => { const wav = Math.sin(x * .05 + seed) * 1.6 + (hash(x >> 1, seed, 3) - .5) * 3, j = y - top + wav, row = Math.floor(j / 11), ly = mod(j, 11) / 11; return .62 - ly * .26 + (ly > .84 ? -.2 : ly < .12 ? .14 : 0) + (hash(x, row, seed) - .5) * .26 + (hash(x >> 2, row, seed + 5) - .5) * .12 + (fbm(x / 22, y / 16, seed) - .5) * .28 - t * .06; };
  // Holzschindeln, versetzt
  const shingle = (seed, top) => (x, y, u, t) => { const j = y - top, row = Math.floor(j / 6), off = (row % 2) * 2, lx = mod(x + off, 5), k = hash(Math.floor((x + off) / 5), row, seed); return .52 + (k - .5) * .24 + (mod(j, 6) === 5 ? -.24 : mod(j, 6) === 0 ? .1 : 0) + (lx === 0 ? -.13 : 0) + (fbm(x / 26, y / 18, seed) - .5) * .24; };
  const mossy = (p, g, n, x0, x1, y0, y1, a) => { for (let k = 0; k < n; k++) { const x = x0 + g() * (x1 - x0) | 0, y = y0 + Math.pow(g(), .7) * (y1 - y0) | 0; if (!p.a(x, y)) continue; const m = 3 + g() * 5; for (let q = 0; q < m; q++) { const X = Math.round(x + q * 2.2 - m), Y = Math.round(y + (g() - .5) * 3); if (p.a(X, Y + 2) && p.a(X, Y - 2)) p.ell(X, Y, 1.6 + g() * 1.6, 1.1 + g() * .7, MOSS, { amb: .42, bias: -.06 }); } } };
  // Blockwand: runde Stämme, Lehm in den Fugen, vorstehende Kopfhölzer
  const logs = (p, x, y, w, h, r, o = {}) => {
    const lh = o.lh || 7;
    p.rect(x, y, w, h, (i, j) => { const jj = j - y, row = Math.floor(jj / lh), l = jj - row * lh; if (l === lh - 1) return o.clay === false ? r[0] : p.rv(CLAY, .38 + (hash(i >> 1, row, 4) - .5) * .4, i, j); const kn = hash(i >> 3, row, 9); return p.rv(r, [.7, .8, .64, .52, .4, .27, .2][Math.min(6, l * 7 / lh | 0)] + (hash(i >> 3, j, 6) - .5) * .16 + (fbm(i / 18, row, 5) - .5) * .24 + (kn < .03 && l === 2 ? -.35 : 0), i, j); });
    if (o.ends !== false) for (const s of [0, 1]) for (let k = 0; k * lh < h - 2; k++) { const ex = s ? x + w - 1 : x - 3; if (k % 2) p.rect(ex - (s ? 0 : 1), y + k * lh, 5, lh - 1, (i, j) => p.rv(r, .74 - (j - y - k * lh) * .09, i, j)); else { p.ell(ex + 2, y + k * lh + lh / 2 - .5, 2.8, lh / 2 - .2, R('#a88460', 7), { v: .62, rim: .28 }); p.set(ex + 2, y + k * lh + lh / 2 - .5, WOOD[2]); } }
    for (let j = 0; j < 9; j++) p.rect(x - 3, y + j, w + 6, 1, [28, 16, 34], 120 - j * 13);
  };
  const stones = (p, x, y, w, h) => { p.rect(x, y, w, h, (i, j) => { const row = (j - y) / 5 | 0, q = i + row * 5, id = hash(q / 11 | 0, row, 2); return p.rv(STONE, .5 + (id - .5) * .3 + (q % 11 === 0 || (j - y) % 5 === 4 ? -.28 : 0) + ((j - y) % 5 === 0 ? .14 : 0), i, j); }); };
  // kleines Fenster mit bemaltem Rahmen; pane sammelt die Scheiben für das Abendlicht
  const pane4 = (p, x, y, o, panes) => {
    const fr = R(o.frame || '#5f86a0', 7), gl = R('#2c3440', 6);
    p.rect(x - 3, y - 3, 18, 20, (i, j) => p.rv(CLAY, .72 - (j - y) * .012, i, j)); p.rect(x - 2, y - 2, 16, 18, (i, j) => p.rv(fr, i === x - 2 || j === y - 2 ? .78 : i === x + 13 || j === y + 15 ? .22 : .5, i, j));
    if (o.boarded) { p.rect(x, y, 12, 14, gl[0]); for (const [q, a] of [[2, .12], [7, -.1], [11, .05]]) for (let i = -3; i < 15; i++) for (let k = 0; k < 3; k++) p.set(x + i, y + q + i * a + k, OLD[[7, 5, 2][k]]); return; }
    p.rect(x, y, 12, 14, (i, j) => p.rv(gl, .3 + (i - j > x - y - 4 && i - j < x - y ? .34 : 0) + (j - y) * .012, i, j)); p.rect(x + 5, y, 2, 14, fr[5]); p.rect(x, y + 6, 12, 1, fr[5]);
    for (const [a, b] of [[0, 0], [7, 0], [0, 7], [7, 7]]) { p.set(x + a, y + b, gl[5]); }
    if (panes && !o.dark) panes.push([x, y, 5, 6], [x + 7, y, 5, 6], [x, y + 7, 5, 7], [x + 7, y + 7, 5, 7]);
    if (o.pot) { p.rect(x + 1, y + 12, 5, 4, R('#a85a3a', 5)[3]); for (let k = 0; k < 6; k++) p.ell(x + 1 + k, y + 11 - (k % 3), 1.4, 1.3, R(k % 2 ? '#c03a40' : '#5a7a3a', 5), { v: .7 }); }
  };
  const doorAt = (p, x, y, h, o = {}) => {
    const dr = R(o.c || '#6a4630', 8);
    p.rect(x - 3, y - 3, 20, h + 3, (i, j) => p.rv(WOOD, i < x ? .8 : i > x + 13 ? .26 : .7, i, j)); p.rect(x, y, 14, h, (i, j) => p.rv(dr, .52 + ((i - x) % 5 === 0 ? -.24 : (i - x) % 5 === 1 ? .1 : 0) + (hash(i, j >> 2, 3) - .5) * .16, i, j));
    for (const q of [5, h - 7]) p.rect(x, y + q, 14, 2, (i, j) => dr[j === y + q ? 6 : 1]); p.rect(x + 10, y + (h >> 1), 2, 3, [180, 150, 100]);
    if (o.cross) { const c = [232, 226, 210]; p.rect(x + 6, y + 9, 1, 9, c, 215); p.rect(x + 4, y + 11, 5, 1, c, 215); p.rect(x + 5, y + 15, 3, 1, c, 170); } // Kreuz aus Kreide
    p.rect(x - 4, y + h - 2, 22, 3, (i, j) => p.rv(STONE, .85 - (j - y - h + 2) * .2, i, j));
    if (o.candle) { p.rect(x + 18, y + h - 4, 2, 3, [236, 224, 190]); p.set(x + 18, y + h - 5, [60, 40, 30]); p.ell(x + 19, y + h, 2.6, 1.1, R('#e0d4b0', 5), { v: .6 }); } // Kerzenstumpf auf der Schwelle
  };

  /* ---------- Bojkenhaus: langer Blockbau, das Dach zwei Drittel der Höhe ---------- */
  G.VART = { thatch, shingle, logs, stones, mossy, WOOD, OLD, STRAW };
  P.hut = o => {
    const w = o.w * T, d = o.d * T, Hf = Math.round((o.h || 2.15) * VH), rise = o.rise ?? 46, seed = o.seed || 1, g = rng(seed * 17 + 3), r = o.old ? OLD : WOOD, rf = o.roof === 'shingle' ? SHING : STRAW, panes = []; let smoke;
    const res = mk(w + 24, d + rise + Hf, (p, X0, Y) => {
      const X = X0 + 12, fy = Y + d + rise, top = Y + 8, sag = o.sag || 0, wall = fy + 4, base = fy + Hf;
      ground(p, X + w / 2, base - 1, w / 2 + 6, 4, 90);
      logs(p, X, wall, w, Hf - 10, r); stones(p, X - 2, base - 8, w + 4, 8);
      // unterer Wandteil mit Lehm verputzt und geweißt
      if (o.white) { const [a, b] = o.white; p.rect(X + a * T, wall + 2, b * T, Hf - 14, (i, j) => { const e = hash(i >> 1, j >> 1, 7) * .3 + fbm(i / 9, j / 7, seed) * .9; return e > .86 ? null : p.rv(R('#d2c8b0', 8), .62 + (fbm(i / 12, j / 9, 8) - .5) * .34 - Math.max(0, j - base + 26) * .012, i, j); }); }
      for (const t of o.win || []) pane4(p, X + t * T - 6 | 0, wall + 13, { frame: o.frame, boarded: o.boarded, dark: o.dark, pot: !o.boarded && hash(t * 10 | 0, seed, 1) > .5 }, panes);
      if (o.door !== undefined) doorAt(p, X + o.door * T - 7 | 0, wall + 8, Hf - 14, { c: o.doorC, cross: o.cross !== false, candle: o.candle !== false });
      if (o.mark) { const x = X + o.door * T + 9 | 0; for (let k = 0; k < 7; k++) p.rect(x + (k >> 1), wall + 13 + k, 2, 1, [206, 178, 138]); p.set(x, wall + 13, [40, 26, 24]); p.set(x + 4, wall + 19, [40, 26, 24]); } // helle, schräge Stelle am Pfosten
      if (o.forge) { // Schmiede: offene Front mit Esse
        const [a, b] = o.forge, x = X + a * T, W2 = b * T; p.rect(x, wall + 5, W2, Hf - 12, (i, j) => p.rv(R('#2a1c1c', 6), .3 + (1 - Math.min(1, Math.hypot(i - x - W2 * .62, j - base + 16) / 34)) * .6, i, j)); p.rect(x + W2 * .62 - 13, base - 20, 26, 12, (i, j) => p.rv(STONE, .5 - (j - base + 20) * .02 + ((i + (j >> 2) * 3) % 7 === 0 ? -.2 : 0), i, j)); p.ell(x + W2 * .62, base - 21, 9, 3, R('#e8702c', 7), { v: .82 }); p.ell(x + W2 * .62, base - 21.5, 5, 1.7, R('#f8d070', 5), { v: 1 }); p.poly([[x + W2 * .62 - 14, wall + 6], [x + W2 * .62 + 14, wall + 6], [x + W2 * .62 + 10, wall + 16], [x + W2 * .62 - 10, wall + 16]], R('#4a4048', 6));
        for (let k = 0; k < 5; k++) { const tx = x + 6 + k * 6; p.line(tx, wall + 9, tx, wall + 17 + (k % 3) * 3, R('#8a8a94', 6)[4]); p.rect(tx - 1, wall + 17 + (k % 3) * 3, 3, 3, R('#8a8a94', 6)[2]); } for (const px of [x - 3, x + W2]) p.rect(px, wall + 2, 5, Hf - 9, (i) => WOOD[[7, 6, 5, 3, 1][i - px | 0]]); p.rect(x - 3, wall + 2, W2 + 8, 4, (i, j) => WOOD[7 - (j - wall - 2) * 2]);
        panes.fire = [x + W2 * .62, base - 22]; }
      if (o.porch) { // Laube: Pfosten mit Knaggen vor der Wand
        const [a, b] = o.porch, x = X + a * T, n = Math.max(1, Math.round(b)); p.rect(x, base - 13, b * T, 2, (i, j) => r[j === base - 13 ? 8 : 4]); for (let i = 3; i < b * T; i += 5) p.rect(x + i, base - 11, 2, 7, (q) => r[q === x + i ? 6 : 2]);
        for (let k = 0; k <= n; k++) { const px = Math.round(x + k * b * T / n) - 2; p.rect(px, wall, 5, Hf - 6, (i) => r[[8, 7, 5, 3, 1][i - px]]); for (let q = 0; q < 8; q++) { p.rect(px - 8 + q, wall + 1 + q, 2, 2, r[6]); p.rect(px + 11 - q, wall + 1 + q, 2, 2, r[3]); } p.rect(px, wall + 20, 5, 1, r[1]); p.rect(px, wall + 22, 5, 1, r[1]); } }
      // Dach
      const e = 11, sh = (o.roof === 'shingle' ? shingle : thatch)(seed, top), hipL = Math.min(w * .3, 40), rx0 = X + hipL, rx1 = X + w - hipL;
      const holes = Array.from({ length: o.holes || 0 }, () => [rx0 + g() * (rx1 - rx0), top + 24 + g() * (fy - top - 50), 6 + g() * 9, 4 + g() * 7]);
      p.pid++;
      for (let y = top; y < fy + 8; y++) { const t = (y - top) / (fy + 8 - top), bend = Math.sin(t * Math.PI) * 3, xa = rx0 + (X - e - rx0) * t + bend, xb = rx1 + (X + w + e - rx1) * t - bend;
        for (let x = Math.round(xa); x < xb; x++) { const sg = sag * Math.sin((x - X) / w * Math.PI) * (1 - t), Y2 = Math.round(y + sg); let v = sh(x, y, 0, t); const lft = rx0 + (X + 4 - rx0) * t, rgt = rx1 + (X + w - 4 - rx1) * t; if (x < lft) v += .1 - (lft - x) * .004; else if (x > rgt) v -= .22; if (Math.abs(x - lft) < 1.2) v += .1; if (y > fy + 4) v -= .25; const hh = holes.find(([a, b, q, s]) => ((x - a) / q) ** 2 + ((y - b) / s) ** 2 + (hash(x >> 1, y >> 1, 3) - .5) * .6 < 1); if (hh) { p.set(x, Y2, ((x - hh[0] + 40 | 0) % 7 < 2) ? OLD[3] : [26, 18, 28]); continue; } p.set(x, Y2, p.rv(rf, v, x, y, .4)); } }
      // ausgefranste Traufe
      if (o.roof !== 'shingle') for (let x = X - e + 1; x < X + w + e - 1; x++) { const l = hash(x, seed, 8) * 4; for (let q = 0; q < l; q++) p.set(x, fy + 8 + q, rf[2]); }
      // First mit gekreuzten Hölzern
      const rl = rx1 - rx0; for (let i = -3; i < rl + 3; i++) { const x = Math.round(rx0 + i), sg = Math.round(sag * Math.sin((x - X) / w * Math.PI)); for (let q = -2; q < 3; q++) p.set(x, top + sg + q, p.rv(rf, .84 - (q + 2) * .13 + (hash(x >> 1, seed, 2) - .5) * .2 - (o.roof === 'shingle' && x % 7 === 0 ? .3 : 0), x, top + q)); }
      if (!sag && o.roof !== 'shingle') for (let x = rx0 + 2; x < rx1; x += 11) { p.line(x, top - 6, x + 6, top + 9, WOOD[6]); p.line(x + 1, top - 6, x + 7, top + 9, WOOD[2]); p.line(x + 6, top - 6, x, top + 9, WOOD[4]); }
      mossy(p, g, o.moss ?? 9, X, X + w, top + 14, fy + 2);
      if (o.chimney) { const cx = X + o.chimney * T | 0; p.rect(cx, top - 10, 11, 24, (i, j) => { const row = (j - top + 10) / 4 | 0; return p.rv(STONE, .5 + (i === cx ? .2 : i > cx + 7 ? -.2 : 0) + ((j - top + 10) % 4 === 3 ? -.2 : 0) + ((i - cx + (row % 2) * 2) % 5 === 0 ? -.1 : 0), i, j); }); p.rect(cx - 1, top - 12, 13, 3, STONE[6]); smoke = [{ x: cx + 5, y: top - 13, s: .6 }]; }
      else if (o.smoke) smoke = [0, 1, 2].map(k => ({ x: rx0 + rl * (.25 + k * .25), y: top + 2, s: .34 })); // Rauchstube ohne Schornstein: der Rauch sickert durch den First
    }, 2, 14);
    res.smoke = smoke; res.panes = panes; res.ox += 12; return res;
  };

  /* ---------- Holzkirche: drei Blockbauten in einer Reihe, gestufte Schindeldächer ---------- */
  P.church = o => {
    const w = o.w * T, d = o.d * T, top0 = 168;
    const res = mk(w + 20, d + top0, (p, X0, Y) => {
      const X = X0 + 10, base = Y + top0 + d, r = R('#6a4c38', 9, .95), sg = R('#5e5450', 9, .95, .9), cs = R('#c89a48', 7), g = rng(7);
      ground(p, X + w / 2, base - 1, w / 2 + 6, 5, 100);
      const cube = (x, cw, h, tiers, k) => { // Blockwürfel mit Stufendach und Zwiebel
        logs(p, x, base - h, cw, h - 8, r, { clay: false, lh: 6 }); let y = base - h, half = cw / 2 + 7; const cx = x + cw / 2;
        tiers.forEach(([rh, sh, nh], n) => { // Dachstufe, darüber eingezogener Kubus
          const nw = half - sh; const f = shingle(k + n * 3, y - rh); p.pid++;
          for (let j = 0; j < rh; j++) { const t = j / rh, hw = nw + (half - nw) * Math.pow(t, 1.35); for (let i = -hw; i <= hw; i++) p.set(cx + i, y - rh + j + 3, p.rv(sg, f(cx + i | 0, y - rh + j, 0, t) + (i < -hw * .72 ? .12 : i > hw * .66 ? -.22 : 0) - (j > rh - 3 ? .2 : 0), cx + i | 0, y + j | 0, .4)); }
          y -= rh - 3; half = nw; if (nh) { p.rect(cx - half, y - nh, half * 2, nh + 1, (i, j) => p.rv(r, .5 + ((j - y + nh) % 5 === 4 ? -.3 : (j - y + nh) % 5 === 0 ? .18 : 0) + (i < cx - half + 2 ? .15 : i > cx + half - 4 ? -.2 : 0) + (hash(i >> 2, j, 3) - .5) * .14, i, j)); if (nh > 8) { p.rect(cx - 3, y - nh + 3, 6, nh - 5, [30, 24, 34]); p.rect(cx - 3, y - nh + 3, 6, 1, r[8]); p.rect(cx, y - nh + 3, 1, nh - 5, r[6]); } y -= nh; half += 5; }
        });
        // Haube und Kreuz mit Schrägbalken
        p.rect(cx - 3, y - 5, 7, 7, (i) => sg[6 - (i - cx + 3 >> 1)]); p.ell(cx + .5, y - 10, 6.5, 7, sg, { amb: .3, rim: .12 }); p.poly([[cx - 2, y - 15], [cx + 3, y - 15], [cx + .5, y - 22]], sg); const cy = y - 22; p.rect(cx, cy - 15, 1, 16, cs[5]); p.rect(cx + 1, cy - 15, 1, 16, cs[2]); p.rect(cx - 4, cy - 10, 10, 1, cs[5]); p.rect(cx - 2, cy - 13, 6, 1, cs[4]); for (let q = -3; q < 4; q++) p.set(cx + q + .5, cy - 5 + (q > 0 ? 1 : q < -1 ? -1 : 0), cs[4]);
      };
      const cN = w * .4, cS = w * .29, xs = [X + 2, X + cS + 1, X + w - cS - 2];
      cube(xs[0], cS, 72, [[26, 17, 9], [20, 13, 0]], 4); cube(xs[2], cS, 72, [[26, 17, 9], [20, 13, 0]], 9); cube(xs[1], cN + 1, 84, [[28, 16, 14], [24, 14, 11], [20, 13, 0]], 14);
      // umlaufendes Schutzdach auf Konsolen
      const sy = base - 44, f = shingle(21, sy); p.pid++; for (let j = 0; j < 17; j++) for (let x = X - 6 - j * .35; x < X + w + 6 + j * .35; x++) p.set(x, sy + j, p.rv(sg, f(x | 0, sy + j, 0, 0) + .06 - (j > 14 ? .22 : 0) + (j === 0 ? .2 : 0), x | 0, sy + j, .4)); for (let j = 0; j < 9; j++) p.rect(X - 2, sy + 17 + j, w + 4, 1, [24, 14, 30], 150 - j * 15);
      for (let k = 0; k <= 10; k++) { const x = Math.round(X + 3 + k * (w - 10) / 10); p.rect(x, sy + 16, 4, 28, (i) => r[[8, 6, 4, 2][i - x]]); for (let q = 0; q < 6; q++) p.rect(x - 5 + q, sy + 17 + q, 1, 2, r[6]); for (let q = 0; q < 6; q++) p.rect(x + 8 - q, sy + 17 + q, 1, 2, r[3]); }
      stones(p, X - 5, base - 7, w + 10, 7);
      // Tür mit altem Schloss, darüber eine kleine Ikone
      const dx = X + cS / 2 - 5 | 0; doorAt(p, dx, base - 33, 26, { c: '#5a3826' }); p.rect(dx + 3, base - 42, 9, 8, cs[4]); p.rect(dx + 4, base - 41, 7, 6, [70, 34, 40]); p.ell(dx + 7.5, base - 38.5, 1.8, 2.2, R('#d8b080', 4), { v: .7 }); p.set(dx + 7, base - 39, [20, 10, 10]); p.set(dx + 8, base - 39, [20, 10, 10]);
      for (const q of [.44, .56, .8]) { const x = X + w * q | 0; p.rect(x, base - 25, 7, 9, r[8]); p.rect(x + 1, base - 24, 5, 7, [34, 28, 40]); p.rect(x + 3, base - 24, 1, 7, r[6]); }
      mossy(p, g, 14, X - 4, X + w + 4, sy - 40, sy + 14);
    }, 2, 26);
    res.ox += 10; return res;
  };
  P.belfry = o => { // Glockenturm: Blockbau unten, offene Glockenstube
    const w = o.w * T, d = o.d * T, res = mk(w + 16, d + 96, (p, X0, Y) => {
      const X = X0 + 8, base = Y + d + 96, r = R('#6a4c38', 9, .95), sg = SHING, cx = X + w / 2; ground(p, cx, base - 1, w / 2 + 5, 4, 90);
      const roof = (y, hh, a, b, k) => { const f = shingle(k, y); p.pid++; for (let j = 0; j < hh; j++) { const hw = a + (b - a) * Math.pow(j / hh, 1.2); for (let i = -hw; i <= hw; i++) p.set(cx + i, y + j, p.rv(sg, f(cx + i | 0, y + j, 0, 0) + (i < -hw * .6 ? .1 : i > hw * .5 ? -.2 : 0) - (j > hh - 3 ? .2 : 0), cx + i | 0, y + j, .4)); } };
      logs(p, X, base - 44, w, 38, r, { clay: false, lh: 6 }); stones(p, X - 2, base - 6, w + 4, 6); doorAt(p, cx - 7 | 0, base - 31, 25, { c: '#5a3826' });
      p.rect(X + 2, base - 76, w - 4, 22, [30, 20, 34]); for (let k = 0; k < 4; k++) { const x = Math.round(X + 2 + k * (w - 9) / 3); p.rect(x, base - 76, 5, 24, (i) => r[[8, 7, 5, 3, 1][i - x]]); } p.rect(X, base - 60, w, 3, (i, j) => r[7 - (j - base + 60) * 2]);
      for (const [q, s] of [[-9, 5], [9, 4]]) { p.ell(cx + q, base - 67, s, 6, R('#9a7a3a', 7), { spec: .5, clip: (a, b) => b < base - 63 }); p.rect(cx + q - s - 1, base - 64, s * 2 + 2, 2, R('#9a7a3a', 7)[5]); p.line(cx + q, base - 62, cx + q, base - 60, [40, 30, 30]); p.line(cx + q + 2, base - 62, cx + q + 4, base - 46, [150, 130, 100]); }
      roof(base - 56, 15, w / 2 - 1, w / 2 + 7, 5); roof(base - 104, 30, 4, w / 2 + 6, 8); p.rect(cx - 1, base - 114, 2, 12, r[4]); const cs = R('#c89a48', 6); p.rect(cx, base - 118, 1, 13, cs[4]); p.rect(cx - 3, base - 114, 7, 1, cs[4]);
    }, 2, 24); res.ox += 8; return res;
  };

  /* ---------- Mühle ---------- */
  S.wheel = (v) => { if (v === 'steht') { const { c, ox, oy } = S.wheel(); return { c, ox, oy }; } // oberschlächtiges Wasserrad, acht Bilder
    const wd = R('#6a5442', 8), N = 8, frames = Array.from({ length: N }, (_, f) => sprite(52, 60, p => {
      const cx = 24, cy = 30, a0 = f / N * (Math.PI * 2 / 10); for (let k = 0; k < 200; k++) { const a = k / 200 * 6.283; for (const q of [23, 22, 14]) p.set(cx + Math.cos(a) * q * .92, cy + Math.sin(a) * q, p.rv(wd, .55 - Math.sin(a) * .3 - Math.cos(a) * .2, k, q)); }
      for (let k = 0; k < 10; k++) { const a = a0 + k / 10 * 6.283, c = Math.cos(a), s = Math.sin(a); p.cap(cx, cy, cx + c * 20, cy + s * 22, 1, .9, wd); p.cap(cx + c * 14, cy + s * 15, cx + c * 23, cy + s * 25, 1.7, 1.9, wd, { bias: c * -.2 }); if (s > -.2) p.set(cx + c * 24, cy + s * 26, [190, 220, 224]); }
      p.ell(cx, cy, 4, 4, wd, { spec: .3 }); p.ell(cx, cy, 1.6, 1.6, R('#4a4448', 4)); for (let k = 0; k < 16; k++) { const x = 6 + hash(k, f, 3) * 38, y = 50 + hash(k, f, 5) * 8; p.set(x, y, [206, 230, 232]); p.set(x + 1, y, [160, 200, 210]); }
    }, 24)); return Object.assign({}, frames[0], { frames, idle: 6 }); };
  P.flume = o => mk(o.w * T, 34, (p, X, Y) => { const wd = OLD, w = o.w * T; for (let x = 6; x < w; x += 26) { p.rect(X + x, Y + 8, 3, 26, (i) => wd[[7, 5, 2][i - X - x]]); p.line(X + x - 5, Y + 32, X + x + 6, Y + 12, wd[4]); } p.rect(X, Y, w, 9, (i, j) => j < Y + 2 ? wd[8] : j < Y + 5 ? p.rv(R('#4a7a94', 6), .5 + hash(i >> 2, j, 3) * .5, i, j) : p.rv(wd, .55 - (j - Y - 5) * .1 + ((i - X) % 24 === 0 ? -.2 : 0), i, j)); });
  P.bridge = o => { const w = o.w * T, d = o.d * T; return Object.assign(mk(w, d + 18, (p, X, Y) => { // Bohlenbrücke mit Geländer
    const wd = R('#806850', 9), t = Y + 14; p.rect(X, t, w, d, (i, j) => { const k = Math.floor((i - X) / 6), l = (i - X) % 6; return p.rv(wd, .56 + (hash(k, 3, 5) - .5) * .28 + (l === 0 ? -.34 : l === 1 ? .12 : 0) + (hash(i, j >> 2, 6) - .5) * .12 + (j < t + 2 ? .1 : j > t + d - 3 ? -.2 : 0), i, j); }); p.rect(X, t + d, w, 4, (i, j) => wd[3 - (j - t - d >> 1)]);
    for (let k = 0; k <= 4; k++) { const x = X + k * (w - 4) / 4 | 0; p.rect(x, t - 12, 4, 15, (i) => wd[[8, 6, 4, 2][i - x]]); } p.rect(X, t - 11, w, 3, (i, j) => wd[8 - (j - t + 11) * 2]);
  }), {}); };
  P.railing = o => { const w = o.w * T; return mk(w, 18, (p, X, Y) => { const wd = R('#806850', 9); for (let k = 0; k <= 4; k++) { const x = X + k * (w - 4) / 4 | 0; p.rect(x, Y, 4, 18, (i) => wd[[8, 6, 4, 2][i - x]]); } p.rect(X, Y + 2, w, 3, (i, j) => wd[8 - (j - Y - 2) * 2]); }); };

  /* ---------- Hof und Garten ---------- */
  S.sweep = () => sprite(96, 116, p => { // Ziehbrunnen mit Schwengel
    const wd = R('#7a624a', 9), cx = 66; ground(p, cx - 6, 110, 26, 5, 80); p.cap(26, 110, 27, 34, 3, 2.2, wd); p.cap(27, 40, 21, 27, 1.8, 1.2, wd); p.cap(27, 40, 33, 27, 1.8, 1.2, wd);
    p.cap(4, 62, 88, 10, 2.6, 1.2, wd); p.ell(7, 63, 6, 5, STONE, { amb: .3 }); p.line(4, 58, 11, 67, WOOD[2]); p.line(88, 10, 74, 76, [70, 54, 44]); p.line(89, 10, 75, 76, [120, 96, 74]);
    for (let k = 0; k < 4; k++) { const y = 82 + k * 6; p.rect(50, y, 34, 6, (i, j) => p.rv(wd, [.75, .82, .62, .46, .3, .12][j - y] + (hash(i >> 2, k, 4) - .5) * .2, i, j)); for (const x of [48, 82]) p.ell(x + 1, y + 2.5, 2.4, 2.8, R('#a88460', 6), { v: .6, rim: .3 }); } p.rect(53, 78, 28, 5, [18, 14, 26]); p.rect(50, 76, 34, 3, wd[8]); p.rect(50, 79, 3, 5, wd[6]); p.rect(81, 79, 3, 5, wd[3]);
    p.rect(70, 70, 10, 9, (i, j) => p.rv(wd, .75 - (i - 70) * .06 + ((j - 70) % 4 === 0 ? -.3 : 0), i, j)); for (let k = 0; k < 9; k++) p.ell(48 + k * 5, 110 + (k % 2), 3, 2, STONE, { amb: .35 });
  }, 60);
  S.oborih = (v = 1) => sprite(92, 122, p => { // Heuschober mit verschiebbarem Dach auf vier Stangen
    const g = rng(v * 7 + 1), hy = R('#b2985a', 9), wd = R('#6e5a48', 8), low = v % 3 === 2 ? 26 : 0; ground(p, 46, 116, 34, 5, 90); for (const x of [18, 71]) p.cap(x, 112, x, 14 + low, 2, 1.6, wd);
    for (let y = 40 + low; y < 117; y++) { const t = (y - 40 - low) / (77 - low), hw = 24 + Math.sin(t * 2.6) * 7 - (t > .9 ? (t - .9) * 30 : 0); for (let x = -hw; x <= hw; x++) p.set(46 + x, y, p.rv(hy, .56 - x / hw * .24 + (hash(46 + x, y >> 1, v) - .5) * .36 + (fbm((46 + x) / 7, y / 5, v) - .5) * .3 - t * .12, 46 + x | 0, y, .5)); }
    for (let k = 0; k < 60; k++) { const x = 20 + g() * 52, y = 60 + g() * 54; p.line(x, y, x + (g() - .5) * 7, y + 3 + g() * 4, hy[2 + g() * 6 | 0]); }
    for (const x of [28, 62]) p.cap(x, 116, x, 40 + low, 2, 1.8, wd, { spec: .1 }); const f = thatch(v, 10 + low); for (let j = 0; j < 34; j++) { const hw = 3 + Math.pow(j / 34, .9) * 40; for (let i = -hw; i <= hw; i++) p.set(46 + i, 10 + low + j, p.rv(STRAW, f(46 + i | 0, 10 + low + j, 0, 0) + (i < -hw * .5 ? .12 : i > hw * .45 ? -.2 : 0) - (j > 30 ? .25 : 0), 46 + i | 0, j, .4)); } p.cap(46, 12 + low, 46, 4 + low, 1.6, 1, wd);
  }, 46);
  P.wattle = o => { // Flechtzaun mit Krügen auf den Pfählen
    const w = o.w * T, seed = Math.abs(o.x * 13 + o.z * 7 | 0) + 1, wd = R('#7e664c', 8), g = rng(seed); return mk(w, 34, (p, X, Y) => {
      const n = Math.max(1, Math.round(w / 15)); for (let y = 0; y < 17; y++) for (let x = 0; x < w; x++) { const s = Math.sin((x / 15 * n * 15 / w + (y >> 1) % 2) * Math.PI), k = y % 2; if (hash(x >> 2, y, seed) < .03) continue; p.set(X + x, Y + 15 + y + (hash(x >> 4, y, 3) < .2 ? 1 : 0), p.rv(wd, (k ? .28 : .66) + s * .18 + (hash(x >> 2, y >> 1, seed) - .5) * .24, x, y)); }
      for (let k = 0; k <= n; k++) { const x = Math.round(X + k * (w - 3) / n), h = 22 + g() * 6; p.rect(x, Y + 34 - h, 3, h, (i) => wd[[7, 5, 2][i - x]]); if (g() < (o.pots ?? .12)) { const c = R(['#a8643e', '#8a7a68', '#5e4a44'][g() * 3 | 0], 6), yy = Y + 34 - h; p.ell(x + 1.5, yy + 1, 4, 4, c, { spec: .3 }); p.rect(x, yy - 4, 4, 2, c[4]); } }
      for (let k = 0; k < w / 26; k++) { const x = X + g() * w; for (let q = 0; q < 6; q++) p.ell(x + (g() - .5) * 12, Y + 22 + g() * 12, 2, 1.5, R('#5a7a38', 6), { amb: .4 }); }
    });
  };
  S.cabbage = (v = 1) => sprite(18, 13, p => { const c = R(v % 3 ? '#7a9a62' : '#7a6a8a', 8); ground(p, 9, 10, 8, 2, 70); for (const [x, y, r] of [[4, 8, 3.6], [14, 8, 3.6], [9, 9, 5], [6, 5, 3.4], [12, 5, 3.4]]) p.ell(x, y, r, r * .7, c, { rim: .2, amb: .35 }); p.ell(9, 6, 3.4, 2.8, c, { v: .82, rim: .3 }); });
  S.sunflower = (v = 1) => sprite(20, 46, p => { const g = rng(v * 5 + 1), st = R('#5e7a3a', 6), nod = v % 2 ? 1 : -1; p.cap(10, 44, 10 + nod, 14, 1, .9, st); for (let k = 0; k < 4; k++) p.ell(10 + (k % 2 ? 5 : -5), 20 + k * 6, 4, 2, st, { amb: .35 }); const c = R('#d09a34', 6); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; p.ell(10 + nod * 2 + Math.cos(a) * 5, 9 + Math.sin(a) * 5, 1.8, 1.8, c, { v: .4 + g() * .4 }); } p.ell(10 + nod * 2, 9.5, 4, 4, R('#4e3424', 6), { amb: .3 }); }, 10);
  S.hive = (v = 1) => sprite(24, 34, p => { // Klotzbeute mit Strohhut
    const wd = R('#8a6a48', 8); ground(p, 12, 31, 9, 2.4); p.rect(5, 9, 14, 22, (i, j) => p.rv(wd, .3 + Math.sin((i - 4) / 15 * Math.PI) * .45 + (hash(i, j >> 2, v) - .5) * .16, i, j)); p.rect(10, 18, 4, 1, [26, 16, 20]); p.rect(9, 20, 6, 1, wd[7]); p.poly([[2, 11], [22, 11], [14, 2], [10, 2]], STRAW, { sh: (x, y) => .6 - (x - 12) * .03 + (hash(x, 1, v) - .5) * .3 }); });
  S.woodpile = () => sprite(58, 34, p => { const e = R('#b89468', 7), b = R('#5e4836', 6); ground(p, 29, 31, 27, 3); for (let r = 0; r < 4; r++) for (let k = 0; k < 9 - (r > 2 ? 2 : 0); k++) { const x = 6 + k * 5.6 + (r % 2) * 2.6, y = 27 - r * 6; p.ell(x, y, 3.1, 3.1, b, { v: .3 }); p.ell(x, y, 2.4, 2.4, e, { v: .5 + hash(k, r, 3) * .4 }); p.set(x, y, e[2]); } });
  S.futter = () => sprite(26, 14, p => { const g = rng(11), h = R('#b8a860', 8); ground(p, 13, 11, 11, 2.2); for (let k = 0; k < 90; k++) { const u = g() * 2 - 1, t = Math.sqrt(g()), x = 13 + u * 10 * (.4 + t * .6), y = 4 + t * 7 + Math.abs(u) * 1.5; p.line(x, y, x + (g() - .5) * 6, y + g() * 2, h[Math.max(1, Math.min(7, 6 - t * 2 - u * 1.4 + (g() - .5) * 3 | 0))]); } }, 13);
  S.trough = () => sprite(48, 22, p => { const wd = OLD; ground(p, 24, 19, 22, 3); p.poly([[2, 6], [46, 6], [43, 18], [5, 18]], wd, { sh: (x, y) => .55 - (y - 6) * .025 + (hash(x >> 2, y, 3) - .5) * .16 }); p.rect(4, 5, 40, 4, (i, j) => p.rv(R('#48687c', 6), .55 + (hash(i >> 2, j, 2) - .5) * .4, i, j)); p.rect(2, 4, 44, 1, wd[8]); });
  const WEHEN = [0, 0, 1, 2, 2, 1, 0, 0, -1, -1, 0, 1, 1, 0]; G.WEHEN = WEHEN;
  S.laundry = () => G.PX.folge(f => sprite(104, 52, p => { const wd = OLD, g = rng(12); for (const x of [3, 100]) p.cap(x, 50, x, 6, 1.6, 1.2, wd); for (let x = 3; x < 100; x++) p.set(x, 8 + Math.sin((x - 3) / 97 * Math.PI) * 4, [90, 74, 62]); const shirt = (x, c, k, w = 1) => { const s = f * w * .7; const y = 10 + Math.sin((x - 3) / 97 * Math.PI) * 4, r = R(c, 7); p.poly([[x, y], [x + 18, y], [x + 22 + s * .5, y + 8], [x + 17, y + 9], [x + 16 + k + s, y + 28], [x + 2 + k + s, y + 28 - Math.abs(s) * .3], [x + 1, y + 9], [x - 4 + s * .5, y + 8]], r, { sh: (i, j) => .72 + Math.sin(i * .9 + j * .1 - s * .5) * .12 - (i - x) * .008 }); p.rect(x + 7, y, 4, 9, R('#a03a38', 5)[3]); }; shirt(12, '#ddd4bc', 1); shirt(42, '#d6ccb4', 0, .6); shirt(72, '#ddd4bc', 2, 1.1); }, 52), WEHEN, 2.6);
  const ATMEN = [0, 0, 1, 1, 0, 0, 1, 1, 0, 2, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 2, 0]; G.ATMEN = ATMEN;
  S.sheep = (v = 1) => G.PX.folge(f => sprite(34, 28, p => { // alle blicken nach rechts oben, zum Berg; sie atmen, dann und wann zuckt ein Ohr
    const g = rng(v * 3 + 2), wl = R(v % 5 === 4 ? '#5e544c' : '#cfc6b0', 8), fc = R('#4a3e3a', 6), br = f === 1 ? 1 : 0; ground(p, 16, 25, 13, 2.6); for (const x of [8, 12, 19, 23]) p.rect(x, 18, 2, 7, fc[x % 2 ? 2 : 3]); for (let k = 0; k < 26; k++) { const a = g() * 6.28, q = Math.sqrt(g()), s = Math.sin(a) * q; p.ell(15 + Math.cos(a) * q * 10, 13 + s * 5.4 - (s < .3 ? br : 0), 2.8, 2.6, wl, { v: .62 - s * .3 - Math.cos(a) * q * .1 + (g() - .5) * .2 }); } p.pid++; p.ell(27, 7, 3.4, 3.2, fc); p.cap(28, 6, 31.5, 4.5, 2, 1.5, fc); p.ell(f === 2 ? 23.4 : 24, f === 2 ? 3.6 : 5.5, 1.8, 1.1, fc, { v: .7 }); p.ell(26, 4, 2.6, 1.6, wl, { v: .75 }); p.set(29, 5, [220, 200, 120]); }, 16), ATMEN, 1.7, { streu: 1 });
  S.scarecrow = () => sprite(44, 62, p => { const wd = OLD, c = R('#5e5648', 7); ground(p, 22, 59, 8, 2.2); p.cap(22, 59, 22, 8, 1.4, 1.2, wd); p.cap(4, 24, 40, 21, 1.3, 1.1, wd); p.poly([[10, 21], [34, 19], [32, 46], [26, 44], [22, 48], [17, 43], [12, 47]], c, { sh: (x, y) => .55 + Math.sin(x * .7) * .16 - (y - 20) * .006 }); p.poly([[5, 22], [12, 20], [12, 29], [6, 31]], c); p.poly([[39, 19], [32, 19], [32, 27], [38, 29]], c, { sh: () => .3 }); p.ell(22, 13, 5, 6, R('#c2ae84', 7)); p.poly([[13, 9], [31, 9], [27, 3], [18, 3]], STRAW); p.rect(12, 8, 20, 2, STRAW[3]); for (let k = 0; k < 7; k++) p.line(3 + k, 23, 1 + k, 30, STRAW[5]); }, 22);
  S.graves = (v = 1) => sprite(26, 40, p => { // Holz- und Steinkreuze
    const c = v % 3 === 0 ? STONE : OLD, ln = [0, 2, -2, 1][v % 4]; ground(p, 13, 37, 9, 2.4); p.ell(13, 37, 9, 2.6, R('#6a5a3e', 6), { amb: .4 }); const at = (x0, y0, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.set(x0 + x + Math.round((36 - y0 - y) / 30 * ln), y0 + y, p.rv(c, .72 - x / w * .4 + (hash(x, y0 + y >> 1, v) - .5) * .16, x, y)); }; at(11, 6, 4, 31); at(5, 13, 16, 4); at(8, 9, 10, 2); if (v % 2) { at(8, 23, 6, 2); at(13, 24, 6, 2); } for (let k = 0; k < 6; k++) p.ell(7 + k * 2.2, 36, 1.8, 1.4, MOSS, { amb: .4 }); if (v % 4 === 1) { p.rect(18, 33, 3, 4, [170, 60, 50]); p.set(19, 32, [255, 220, 140]); } }, 13);
  S.oddTree = () => sprite(110, 134, p => { // der eine Baum, der grün bleibt: helle, gedrehte Rinde
    const bk = R('#b8aea0', 9), g = rng(5), lf = R('#2e5a48', 9), C = 55; ground(p, C, 130, 28, 5, 95); const limb = (x, y, a, l, w, k) => { let px = x, py = y; for (let i = 0; i < 6; i++) { a += Math.sin(i * 1.9 + k * 2) * .2; const nx = px + Math.cos(a) * l / 6, ny = py + Math.sin(a) * l / 6; p.cap(px, py, nx, ny, w * (1 - i * .1), w * (1 - (i + 1) * .1), bk); px = nx; py = ny; } return [px, py]; };
    for (const s of [-1, 1]) p.cap(C, 122, C + s * 14, 130, 4, 1.4, bk); const [tx, ty] = limb(C, 128, -1.62, 52, 7, 0); const tips = [[-2.7, 28], [-2.1, 36], [-1.5, 38], [-.9, 36], [-.35, 28]].map(([a, l], k) => limb(tx, ty + 6, a, l, 3.4, k)); for (let k = 0; k < 16; k++) { const x = C - 4 + g() * 6, y = 88 + g() * 34; if (p.a(x | 0, y | 0) && p.a((x + 2) | 0, (y + 5) | 0)) p.line(x, y, x + 1, y + 5, bk[2]); }; p.ell(C - 1, 104, 2, 3.2, DK, { v: 0 });
    p.pid++; for (const [x, y] of [...tips, [tx, ty - 26], [tx - 18, ty - 12], [tx + 18, ty - 12]]) for (let k = 0; k < 130; k++) { const a = g() * 6.28, q = Math.sqrt(g()) * 17, X = x + Math.cos(a) * q, Yy = y + Math.sin(a) * q * .62; p.cap(X, Yy, X + 1.6, Yy + 3.4, 1.1, .5, lf, { v: .5 - Math.sin(a) * q / 18 * .34 - Math.cos(a) * q / 18 * .12 + (g() - .5) * .3 }); } }, 55);
  S.crag = (v = 1) => { const g = rng(v * 19 + 4), h = 120 + (v % 3) * 24; return sprite(136, h, p => { // Felswand der Talpforte
    const c = R(v % 2 ? '#7e7a7c' : '#86807a', 10), C = 68; ground(p, C, h - 3, 60, 6, 100); const col = Array.from({ length: 9 }, (_, k) => [12 + k * 14 + (g() - .5) * 7, 22 + Math.abs(k - 4 + (g() - .5) * 2) * (h * .13) + g() * 14, 12 + g() * 6]); col.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of col) { p.pid++; for (let j = y; j < h - 3; j++) for (let i = -r; i <= r; i++) { const e = Math.min(1, (j - y) / 9); if (Math.abs(i) > r * (.55 + e * .45) + (hash(j >> 2, x | 0, 3) - .5) * 3 || j > h - 5 - hash((x + i) >> 3, x | 0, 6) * 9) continue; const u = i / r, cr = fbm((x + i) / 7, j / 17, v); p.set(x + i, j, p.rv(c, .6 - u * .24 + (j - y < 4 ? .2 : 0) + (cr - .5) * .5 + (Math.abs(cr - .5) < .018 ? -.3 : 0) + (mod(j + (i >> 2) + hash(x | 0, j >> 4, 2) * 9, 23) < 1 ? -.24 : 0) - (j - y) / h * .22, x + i | 0, j, .5)); } for (let k = 0; k < 7; k++) p.ell(x - r * .6 + g() * r * 1.2, y + 1 + g() * 4, 2.6, 1.5, MOSS, { amb: .4 }); }
    for (let k = 0; k < 34; k++) { const q = g(); p.ell(8 + g() * 120, h - 6 - g() * 7, 2 + g() * 4, 1.6 + g() * 2.4, q < .3 ? MOSS : c, { amb: .3 }); } for (let k = 0; k < 40; k++) { const x = 6 + g() * 124; p.line(x, h - 4, x + (g() - .5) * 5, h - 9 - g() * 6, MOSS[2 + g() * 4 | 0]); } }, 68); };
  P.gateBeam = o => mk(o.w * T, 96, (p, X, Y) => { // altes Taltor: zwei geschnitzte Pfosten, darüber ein Balken mit Schindeldach
    const w = o.w * T, r = OLD, g = rng(3); for (const x of [X + 2, X + w - 14]) { p.rect(x, Y + 18, 12, 78, (i, j) => p.rv(r, .75 - (i - x) * .05 + (hash(i, j >> 3, 4) - .5) * .18, i, j)); for (let k = 0; k < 4; k++) { const y = Y + 30 + k * 15; p.ell(x + 6, y, 4, 3, r, { v: .2 }); p.ell(x + 6, y, 1.6, 1.8, r, { v: .85 }); p.set(x + 6, y, [20, 12, 20]); } } // eingeschnitzte Augen
    p.rect(X - 1, Y + 14, w + 2, 8, (i, j) => p.rv(r, .8 - (j - Y - 14) * .08 + (hash(i >> 3, j, 5) - .5) * .16, i, j)); for (let k = 0; k < w; k += 7) p.line(X + k, Y + 16, X + k + 3, Y + 20, r[2]); const f = shingle(6, Y); for (let j = 0; j < 14; j++) for (let x = X - 6 + (13 - j) * .6; x < X + w + 6 - (13 - j) * .6; x++) p.set(x, Y + j, p.rv(SHING, f(x | 0, Y + j, 0, 0) - (j > 11 ? .2 : 0), x | 0, j, .4)); mossy(p, g, 5, X, X + w, Y + 3, Y + 12);
    for (const [q, l] of [[.3, 14], [.42, 9], [.55, 17], [.68, 11]]) { p.line(X + w * q, Y + 22, X + w * q, Y + 22 + l, [120, 96, 74]); p.rect(X + w * q - 1, Y + 22 + l, 3, 4, [196, 186, 160]); } // Knochen und Glöckchen an Schnüren
  });
  S.cart2 = () => sprite(74, 44, p => { const wd = OLD, g = rng(4); ground(p, 38, 40, 34, 4); const wh = (x, y) => { for (let k = 0; k < 60; k++) { const a = k / 60 * 6.28; p.set(x + Math.cos(a) * 9, y + Math.sin(a) * 9, wd[5]); p.set(x + Math.cos(a) * 8, y + Math.sin(a) * 8, wd[2]); } for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; p.line(x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8, wd[6]); } p.ell(x, y, 2, 2, wd); }; wh(20, 31); p.poly([[6, 16], [60, 16], [56, 28], [10, 28]], wd, { sh: (x, y) => .55 + ((y - 16) % 4 === 0 ? -.3 : 0) }); for (let x = 8; x < 60; x += 8) p.cap(x, 28, x - 2, 10, 1, .9, wd); for (let k = 0; k < 40; k++) p.ell(12 + g() * 42, 11 + g() * 7, 3.2, 2.6, R('#a88a5a', 7), { amb: .3 }); p.cap(56, 26, 72, 38, 1.2, 1, wd); wh(48, 31); }, 37);
  S.candles3 = () => sprite(18, 14, p => { for (const [x, h] of [[4, 6], [8, 9], [13, 4]]) { p.rect(x, 12 - h, 2, h, (i) => i === x ? [240, 230, 200] : [200, 184, 150]); p.set(x, 11 - h, [50, 34, 30]); p.ell(x + 1, 12, 2.6, 1, R('#d8ccaa', 4), { v: .7 }); } });
})();
