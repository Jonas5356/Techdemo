'use strict';
/* Turzany: Stationsgebäude, Eisenbahn, Karpatenwald, Landstraße und Feldrand */
(() => {
  const { T, VH, ramp: R, rng } = G, S = G.SPRITES, P = G.PROP, { mk, sprite, blk, shadow, brass, text } = G.PX, { hash, fbm, mod } = G.noise;
  const DK = [[20, 12, 10], [20, 12, 10]], ground = (p, x, y, rx, ry, a = 80) => p.ell(x, y, rx, ry, DK, { v: 0, alpha: a });

  // große Schildschrift (5x7) für Stationsnamen
  const BIG = { A: '01110100011000111111100011000110001', N: '10001110011010110011100011000110001', R: '11110100011000111110101001001010001', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111' };
  const bigText = (p, s, x, y, col) => { for (const ch of s) { const g = BIG[ch]; if (g) for (let k = 0; k < 35; k++) if (g[k] === '1') { p.set(x + k % 5, y + (k / 5 | 0), col); p.set(x + k % 5 + 1, y + (k / 5 | 0), col); } x += 8; } };

  /* ---------- Stationsgebäude ---------- */
  // eingeschossig, kaisergelb mit Ziegellisenen, Walmdach aus Schiefer, Zwerchgiebel mit Uhr
  P.station = o => {
    const w = o.w * T, d = o.d * T, Hf = Math.round(3.3 * VH), roofH = 28, g = rng(31);
    const pl = R('#d0a04a', 8), br = R('#9a4a32', 8), cr = R('#ece2c8', 7), sl = R('#5e6070', 8), wd = R('#5a3a26', 7), gl = R('#3a4a58', 6), moss = R('#6a7a3a', 6), zn = R('#7a8088', 7), sh = R('#4a6450', 7), warm = R('#e8a040', 6);
    let smoke;
    const r = mk(w + 12, d + roofH + Hf, (p, X0, Y) => {
      const X = X0 + 6, fy = Y + d + roofH, top = fy - d - 18, gx = X + o.door * T;
      // Dach: Schieferplatten im Verband, einzelne ausgebessert, einzelne fehlen
      const slate = (x, y, t) => { const j = y - top, row = Math.floor(j / 5), off = (row % 2) * 3, tl = Math.floor((x + off) / 6), lx = mod(x + off, 6), ly = j % 5, k = hash(tl, row, 3); return .36 + t * .3 + (k - .5) * .18 + (hash(tl, row, 8) < .02 ? -.3 : hash(tl, row, 5) < .03 ? .2 : 0) + (ly === 4 ? -.2 : ly === 0 ? .06 : 0) + (lx === 0 ? -.1 : 0) + (ly === 3 && (lx === 1 || lx === 5) ? -.12 : 0); };
      p.poly([[X - 6, fy], [X + w + 6, fy], [X + w - 30, top], [X + 30, top]], sl, { sh: (x, y, u, t) => slate(x, y, t), rim: .15 });
      // Grate der Walme
      for (let k = 0; k <= 40; k++) { const t = k / 40, y = top + t * (fy - top); p.rect(X + 30 - t * 36 | 0, y | 0, 3, 3, (i, j) => p.rv(sl, k % 4 === 0 ? .25 : .72, i, j)); p.rect(X + w - 32 + t * 36 | 0, y | 0, 3, 3, (i, j) => p.rv(sl, k % 4 === 0 ? .12 : .38, i, j)); }
      p.rect(X + 29, top - 2, w - 58, 4, (i, j) => p.rv(sl, (i % 7 === 0 ? .25 : .8) - (j - top + 2) * .12, i, j));
      // Moospolster an der Traufe und in der Dachkehle
      for (let k = 0; k < 26; k++) { const t2 = .45 + Math.pow(g(), .6) * .52, y = top + t2 * (fy - top), x = X + 26 + g() * (w - 52), n = 2 + g() * 4; for (let q = 0; q < n; q++) p.ell(x + q * 2 - n, y + (g() - .5) * 2, 1.4 + g() * 1.4, 1 + g() * .5, moss, { amb: .45, bias: -.08 }); }
      // Schornsteine mit Rußfahne
      const ch = [X + w * .2 | 0, X + w * .78 | 0];
      for (const cx of ch) {
        p.rect(cx, top - 20, 11, 32, (i, j) => { const row = (j - top + 20) / 4 | 0; return p.rv(br, .52 + (i === cx ? .2 : i > cx + 7 ? -.18 : 0) + ((j - top + 20) % 4 === 3 ? -.2 : 0) + ((i - cx + (row % 2) * 2) % 5 === 0 ? -.1 : 0) - Math.max(0, 1 - (j - top + 20) / 9) * .28, i, j); });
        p.rect(cx - 2, top - 23, 15, 4, (i, j) => p.rv(R('#6a6058', 6), .75 - (j - top + 23) * .18, i, j)); p.rect(cx + 2, top - 24, 7, 2, [26, 20, 24]);
        p.rect(cx - 1, top + 11, 13, 2, (i, j) => p.rv(zn, .45, i, j)); // Blechanschluss
      }
      smoke = [{ x: ch[1] + 5, y: top - 25, s: .55 }];
      // Traufe: Dachrinne aus Zink auf Sparrenköpfen
      for (let x = X - 4; x < X + w + 4; x += 6) p.rect(x, fy + 2, 3, 4, (i, j) => p.rv(wd, i === x ? .6 : .3, i, j));
      p.rect(X - 7, fy - 2, w + 14, 4, (i, j) => p.rv(zn, [.35, .85, .55, .22][j - fy + 2] + (i % 26 === 0 ? -.2 : 0), i, j));
      // Fassade
      p.rect(X, fy + 2, w, Hf - 2, (i, j) => p.rv(pl, .57 + (fbm(i / 14, j / 10, 4) - .5) * .3 - Math.max(0, (j - fy - Hf + 34) / 34) * .12 + (hash(i, j, 6) - .5) * .05, i, j, .35));
      for (let x = X; x < X + w; x += 6) p.rect(x, fy + 2, 3, 3, wd[2]);
      // Wasserspuren unter der Traufe
      for (let x = X + 4; x < X + w - 4; x += 3 + (g() * 9 | 0)) { const L = 6 + g() * 22; for (let j = 0; j < L; j++) p.set(x + (g() < .2 ? 1 : 0), fy + 8 + j, G.shade(pl[3], .85), 110 - j * 3); }
      for (let j = 0; j < 7; j++) p.rect(X, fy + 2 + j, w, 1, [50, 30, 50], 95 - j * 13);
      // abgeplatzter Putz, darunter Ziegel
      for (const [bx, by, rx, ry] of [[40, 60, 9, 6], [118, 58, 6, 9], [147, 63, 11, 4], [76, 32, 4, 9], [148, 19, 6, 4]]) {
        const cx = X + bx, cy = fy + by, inB = (i, j) => ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 + (hash(i >> 1, j >> 1, 9) - .5) * .9 + (fbm(i / 4, j / 3, 9) - .5) * 1.4 < .72;
        p.rect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 + 4, (i, j) => { if (inB(i, j)) { const row = (j - fy) / 4 | 0; return p.rv(br, .5 + ((j - fy) % 4 === 0 ? .25 : 0) + ((i + (row % 2) * 3) % 6 === 0 ? .2 : 0) - (!inB(i, j - 1) ? .3 : 0), i, j); } return inB(i, j - 1) || inB(i - 1, j) ? pl[6] : null; });
      }
      // Lisenen aus Ziegeln mit verzahntem Rand
      for (const px of [X, X + w - 10]) p.rect(px, fy + 5, 10, Hf - 14, (i, j) => { const row = (j - fy) / 4 | 0; return p.rv(br, .56 + ((j - fy) % 4 === 0 ? -.24 : (j - fy) % 4 === 1 ? .06 : 0) + ((i - px + (row % 2) * 3) % 6 === 0 ? -.16 : 0) + (hash((i - px + (row % 2) * 3) / 6 | 0, row, 7) - .5) * .22 + (i === px ? .1 : 0), i, j, .3); });
      p.rect(X - 2, fy + 5, w + 4, 3, (i, j) => p.rv(cr, [.9, .7, .4][j - fy - 5], i, j));
      // Sockel aus Bruchstein
      p.rect(X - 1, fy + Hf - 12, w + 2, 12, (i, j) => { const jj = j - fy - Hf + 12, row = jj / 6 | 0, q = i + row * 7, id = hash(q / 14 | 0, row, 2); return p.rv(R('#8a8478', 7), .5 + (id - .5) * .22 + (q % 14 === 0 || jj % 6 === 0 ? -.24 : 0) + (jj % 6 === 1 ? .12 : 0) + (hash(i, j, 5) - .5) * .1, i, j); });
      for (let x = X; x < X + w; x += 2 + (g() * 5 | 0)) if (g() < .5) p.ell(x, fy + Hf - 1, 2 + g() * 2, 1.3 + g(), moss, { amb: .4 });
      // Fallrohr
      const fr = X + w - 14; p.rect(fr, fy + 1, 3, Hf - 6, (i, j) => p.rv(zn, [.75, .5, .25][i - fr] - ((j - fy) % 24 === 12 ? .25 : 0), i, j)); p.rect(fr - 1, fy + Hf - 6, 6, 3, zn[3]);
      // Fenster mit Segmentbogen, Läden und Vorhang; rechts brennt drinnen Licht
      const win = (cx, k) => {
        const x = cx - 9, y = fy + 18, lit = k >= 2;
        p.rect(x - 2, y - 2, 22, 32, (i, j) => p.rv(cr, .72 - (j - y) * .006 - (i === x + 19 ? .2 : 0), i, j));
        p.ell(cx, y + 1, 11, 6, cr, { v: .82, clip: (q, r2) => r2 < y + 1 }); p.rect(cx - 1, y - 5, 3, 5, cr[4]); p.rect(cx, y - 5, 1, 4, cr[6]);
        p.rect(x, y, 18, 28, (i, j) => lit ? p.rv(warm, .42 + Math.max(0, .5 - Math.hypot(i - cx - 2, j - y - 17) / 18), i, j, .6) : p.rv(gl, .26 + (i - j > x - y - 9 && i - j < x - y - 4 ? .34 : 0) + (i - j > x - y - 2 && i - j < x - y ? .2 : 0) + (j - y) * .006, i, j));
        for (const s of [0, 1]) for (let j = 0; j < 24; j++) { const ww = 5 - Math.sin(j / 24 * Math.PI) * 2.6; for (let i = 0; i < ww; i++) p.set(s ? x + 17 - i : x + i, y + j, p.rv(R(lit ? '#d8b478' : '#b8b0a0', 5), .62 - i * .08 + ((i + j) % 5 === 0 ? -.1 : 0), i, j), 235); }
        if (lit) { p.rect(cx + 3, y + 20, 3, 7, warm[1]); p.ell(cx + 4, y + 17, 2.4, 2.4, warm, { v: 1 }); }
        p.rect(x, y + 11, 18, 2, (i, j) => p.rv(cr, j === y + 11 ? .85 : .5, i, j)); p.rect(cx - 1, y, 2, 28, (i, j) => p.rv(cr, i === cx - 1 ? .85 : .5, i, j)); p.rect(x, y + 20, 18, 1, cr[3]); p.rect(x, y, 18, 1, wd[1]);
        p.rect(x - 3, y + 28, 24, 3, (i, j) => p.rv(cr, [.95, .6, .3][j - y - 28], i, j));
        for (const s of [0, 1]) { // Klappläden, der letzte hängt schief
          const lx = s ? x + 21 : x - 8, sk = k === 3 && s ? .22 : 0;
          for (let j = 0; j < 29; j++) for (let i = 0; i < 5; i++) p.set(lx + i + (sk ? Math.round(j * sk) - 1 : 0), y - 1 + j + (sk ? Math.round(i * -.3) + 2 : 0), p.rv(sh, i === 0 ? .72 : i === 4 ? .2 : j % 3 === 0 ? .26 : j === 14 || j === 15 ? .7 : .54, i, j));
        }
        for (let j = 0; j < 9; j++) p.set(x + 2 + (j % 3), y + 31 + j, [110, 70, 40], 130 - j * 13);
      };
      (o.win || []).forEach((t, k) => win(X + t * T | 0, k));
      // wilder Wein an der linken Ecke, schon rot
      const vine = [R('#a83a2a', 7), R('#c8582e', 7), R('#6a7a34', 6)];
      for (const [x0, h0, sw] of [[4, 66, 3], [9, 50, 4], [14, 30, 3]]) { let vx = X + x0; for (let j = 0; j < h0; j++) { vx += Math.sin(j * .3 + x0) * .3; p.set(vx, fy + Hf - 4 - j, wd[2]); if (hash(j, x0, 3) < .75) p.ell(vx + (g() - .5) * sw * 2.4, fy + Hf - 4 - j, 1.6 + g(), 1.3 + g() * .6, vine[g() < .5 ? 0 : g() < .7 ? 1 : 2], { amb: .35 }); } }
      // Zwerchgiebel über der Tür
      const hw = 27, wt = fy - 12, ap = fy - 42;
      p.poly([[gx + hw, fy + 1], [gx + hw + 13, fy - 6], [gx + 9, ap - 7], [gx, ap]], sl, { sh: (x, y) => .2 + (hash(x / 4 | 0, y / 3 | 0, 4) - .5) * .12 });
      p.poly([[gx - hw, fy + 6], [gx + hw, fy + 6], [gx + hw, wt], [gx, ap], [gx - hw, wt]], pl, { sh: (x, y) => .62 + (fbm(x / 10, y / 9, 8) - .5) * .25 });
      for (const px of [gx - hw, gx + hw - 6]) p.rect(px, wt - 2, 6, 19, (i, j) => { const row = (j - fy + 60) / 4 | 0; return p.rv(br, .54 + ((j - fy + 60) % 4 === 0 ? -.22 : 0) + ((i - px + (row % 2) * 3) % 6 === 0 ? -.14 : 0), i, j); });
      for (let k = 0; k <= 33; k++) for (const s of [-1, 1]) { // Ortgang mit ausgesägten Zacken
        const x = gx + s * k, y = ap + k * (wt - ap) / hw | 0; p.rect(x, y - 4, 1, 2, sl[s < 0 ? 6 : 3]); p.rect(x, y - 2, 1, 3 + (k % 4 < 2 ? 2 : 0), wd[s < 0 ? 4 : 3]); p.set(x, y - 2, wd[5]);
      }
      p.rect(gx - 1, ap - 13, 2, 11, wd[3]); p.ell(gx, ap - 13, 2, 2, wd, { spec: .5 }); // Giebelspieß
      // Uhr: zeigt drei, der Zug ist um zwei Uhr fünfzig angekommen
      const cy = fy - 14; p.ell(gx, cy, 11, 11, wd, { rim: .15 }); p.ell(gx, cy, 9.4, 9.4, brass, { v: .45 }); p.ell(gx, cy, 8.4, 8.4, R('#f2eedc', 5), { v: .86 });
      for (let k = 0; k < 12; k++) p.set(Math.round(gx - .5 + Math.cos(k * .5236) * 7), Math.round(cy - .5 + Math.sin(k * .5236) * 7), k % 3 ? [120, 104, 100] : [30, 24, 30]);
      p.line(gx - 1, cy - 1, gx - 1, cy - 7, [26, 20, 28]); p.line(gx, cy - 1, gx + 4, cy - 1, [26, 20, 28]); p.line(gx, cy, gx + 3, cy, [26, 20, 28]); p.rect(gx - 1, cy - 1, 2, 2, [170, 60, 40]);
      for (let j = 0; j < 7; j++) p.set(gx - 3 + (j % 2), cy + 11 + j, [110, 70, 40], 130 - j * 14);
      // Tür mit Oberlicht, davor zwei ausgetretene Stufen
      const dx = gx - 13, dy = fy + 24, dh = fy + Hf - 12 - dy;
      p.rect(dx - 4, dy - 4, 34, dh + 4, (i, j) => p.rv(cr, .72 - (i === dx + 29 ? .3 : 0) + (i === dx - 4 ? .15 : 0), i, j));
      p.rect(dx, dy, 26, 6, (i, j) => (i - dx) % 9 === 8 ? cr[4] : p.rv(warm, .5 + ((i + j) % 4 === 0 ? .1 : 0), i, j));
      p.rect(dx, dy + 6, 26, dh - 6, (i, j) => p.rv(wd, .46 + Math.sin((i - dx) * 1.9) * .05 + (i === dx || i === dx + 13 ? .16 : 0) + ((i - dx) % 13 === 12 ? -.24 : 0), i, j)); p.rect(dx, dy + 6, 26, 1, wd[1]);
      for (const x of [dx + 3, dx + 16]) for (const [y, hh] of [[dy + 9, 10], [dy + 22, 8]]) { p.rect(x, y, 7, hh, (i, j) => p.rv(wd, i === x || j === y ? .12 : i === x + 6 || j === y + hh - 1 ? .78 : .5, i, j)); }
      p.rect(dx + 14, dy + 19, 2, 3, brass[5]); p.rect(dx + 10, dy + 19, 2, 3, brass[3]);
      const st = R('#a89e8c', 7); p.rect(dx - 5, fy + Hf - 12, 36, 6, (i, j) => p.rv(st, j < fy + Hf - 10 ? .8 - (Math.abs(i - gx) < 9 ? .14 : 0) : .4, i, j)); p.rect(dx - 9, fy + Hf - 6, 44, 6, (i, j) => p.rv(st, j < fy + Hf - 4 ? .84 - (Math.abs(i - gx) < 10 ? .14 : 0) : .36, i, j));
      // Emailschild
      const nm = o.name || 'TURZANY', sw = nm.length * 8 + 12, sx = gx - sw / 2 | 0, sy = fy + 4, em = R('#ece6d4', 6), ink = [30, 34, 72];
      p.rect(sx - 1, sy - 1, sw + 2, 17, wd[1]); p.rect(sx, sy, sw, 15, (i, j) => p.rv(em, .82 - (hash(i, j, 3) < .02 ? .3 : 0), i, j)); p.rect(sx + 1, sy + 1, sw - 2, 1, ink); p.rect(sx + 1, sy + 13, sw - 2, 1, ink); p.rect(sx + 1, sy + 1, 1, 13, ink); p.rect(sx + sw - 2, sy + 1, 1, 13, ink);
      bigText(p, nm, sx + 7, sy + 4, ink); for (const [x, y] of [[sx + 3, sy + 3], [sx + sw - 4, sy + 11]]) p.ell(x, y, 1.4, 1.2, R('#8a4a2a', 5));
      // Glocke unter dem Vordach
      if (o.bell) { const bx = gx + 40, by = fy + 14; p.rect(bx - 6, by - 4, 8, 2, wd[1]); p.ell(bx, by + 2, 4, 5, brass, { spec: 1, clip: (q, r2) => r2 < by + 6 }); p.rect(bx - 5, by + 5, 10, 2, brass[2]); p.set(bx, by + 8, brass[1]); p.line(bx, by + 8, bx - 1, by + 22, [150, 120, 80]); }
    }, 2, 28);
    r.oy = 2; r.ox = 8; r.smoke = smoke; return r;
  };

  /* ---------- Eisenbahn (Seitenansicht, Lok voraus nach Osten) ---------- */
  const spoked = (p, cx, cy, r, c, n = 12) => { p.ell(cx, cy, r, r, R('#8a868c', 6), { rim: .2 }); p.ell(cx, cy, r - 1.4, r - 1.4, c, { v: .6 }); p.ell(cx, cy, r - 2.6, r - 2.6, R('#2a1a20', 5), { v: .35 }); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + .2; p.line(cx, cy, cx + Math.cos(a) * (r - 2.4), cy + Math.sin(a) * (r - 2.4), c[Math.sin(a) < 0 ? 5 : 3]); } p.ell(cx, cy, r * .28, r * .28, brass, { spec: 1 }); };
  P.loco = o => {
    const w = o.w * T, d = o.d * T, Hh = 84, bk = R('#2c2c36', 9), rd = R('#a22e26', 8), st = R('#9a9aa2', 7), g = rng(3); let sm;
    const r = mk(w, d + Hh, (p, X, Y) => {
      const base = Y + Hh + d - 6; shadow(p, X + 2, base - 5, w - 6, 12, 100);
      const rivets = (x, y, n, sx, sy) => { for (let k = 0; k < n; k++) { p.set(x + k * sx, y + k * sy, bk[7]); p.set(x + k * sx, y + k * sy + 1, bk[1]); } };
      // Tender
      for (const cx of [9, 25, 41]) spoked(p, X + cx, base - 7, 7, rd, 10);
      p.rect(X - 1, base - 21, 52, 6, (i, j) => p.rv(rd, .56 - (j - base + 21) * .07, i, j)); p.rect(X - 1, base - 16, 52, 1, rd[0]);
      for (const cx of [9, 25, 41]) p.rect(X + cx - 4, base - 17, 9, 3, (i, j) => p.rv(bk, .6, i, j));
      p.rect(X, base - 44, 49, 23, (i, j) => p.rv(bk, .5 - (j - base + 44) * .008 + (j === base - 44 ? .3 : 0) + (i === X ? .2 : 0), i, j)); rivets(X + 2, base - 42, 16, 3, 0); rivets(X + 2, base - 24, 16, 3, 0);
      p.rect(X + 1, base - 39, 35, 1, brass[4]); p.rect(X + 1, base - 28, 35, 1, brass[3]); p.rect(X + 1, base - 39, 1, 12, brass[3]); p.rect(X + 35, base - 39, 1, 12, brass[3]); text(p, 'kkStB', X + 6, base - 36, [226, 196, 120]);
      for (let k = 0; k < 70; k++) { const u = g(), x = X + 3 + u * 43, y = base - 45 - Math.sin(u * Math.PI) * 9 * g(); p.ell(x, y, 2.2 + g() * 1.4, 1.6 + g(), R('#2a262e', 7), { spec: .9, rim: .1 }); }
      p.rect(X, base - 45, 49, 1, bk[7]);
      // Laufwerk: Treibräder, Laufrad, Kuppel- und Treibstange
      for (const cx of [90, 113, 136]) spoked(p, X + cx, base - 11, 11, rd, 14); spoked(p, X + 155, base - 7, 7, rd, 10);
      p.rect(X + 88, base - 9, 50, 3, (i, j) => p.rv(st, .8 - (j - base + 9) * .22, i, j)); p.line(X + 113, base - 12, X + 146, base - 17, st[5]); p.line(X + 113, base - 11, X + 146, base - 16, st[2]); for (const cx of [90, 113, 136]) p.ell(X + cx, base - 7.5, 2, 2, st, { spec: 1 });
      p.rect(X + 50, base - 24, 113, 5, (i, j) => p.rv(rd, .6 - (j - base + 24) * .08, i, j)); p.rect(X + 50, base - 19, 113, 1, rd[0]); for (let x = X + 54; x < X + 160; x += 5) p.set(x, base - 22, rd[7]);
      p.rect(X + 144, base - 21, 18, 9, (i, j) => p.rv(bk, .34 + Math.sin((j - base + 21) / 9 * Math.PI) * .34, i, j)); p.rect(X + 144, base - 21, 1, 9, brass[4]); p.rect(X + 161, base - 21, 1, 9, brass[4]); // Zylinder
      p.rect(X + 163, base - 27, 5, 14, (i, j) => p.rv(rd, i === X + 163 ? .75 : .5, i, j)); for (const by of [base - 23, base - 17]) { p.rect(X + 167, by - 1, 3, 2, st[3]); }
      // Führerhausstufen
      p.rect(X + 58, base - 20, 1, 14, bk[6]); p.rect(X + 70, base - 20, 1, 14, bk[6]); p.rect(X + 57, base - 7, 15, 2, bk[7]); p.rect(X + 57, base - 14, 15, 1, bk[6]);
      // Kessel, vorne die Rauchkammer
      p.rect(X + 80, base - 54, 76, 30, (i, j) => { const u = (j - base + 39.5) / 15.5, sb = i > X + 137; return p.rv(bk, (sb ? .3 : .4) + Math.sqrt(Math.max(0, 1 - u * u)) * .34 - u * .2 + (hash(i, j, 3) - .5) * .05, i, j, .5); });
      for (let x = X + 82; x < X + 137; x++) if (hash(x, 3, 2) < .8) { p.set(x, base - 49, bk[8]); } // Glanzkante
      for (const bx of [96, 116]) { p.rect(X + bx, base - 54, 2, 30, (i, j) => p.rv(brass, .85 - Math.abs(j - base + 46) * .04, i, j)); } p.rect(X + 137, base - 55, 2, 31, bk[1]); rivets(X + 140, base - 52, 9, 0, 3); rivets(X + 153, base - 52, 9, 0, 3);
      p.ell(X + 156, base - 39, 4, 15, bk, { rim: .15, bias: .08 }); p.ell(X + 157, base - 39, 2, 9, st, { v: .3 }); p.rect(X + 157, base - 40, 2, 3, st[5]);
      p.rect(X + 80, base - 25, 78, 2, (i, j) => p.rv(bk, j === base - 25 ? .95 : .3, i, j)); // Laufblech
      p.rect(X + 82, base - 43, 72, 1, st[5]); p.rect(X + 82, base - 42, 72, 1, bk[1]); for (const x of [84, 104, 126, 148]) p.ell(X + x, base - 43, 1.3, 1.3, brass, { spec: 1 }); // Handstange
      p.cap(X + 82, base - 31, X + 142, base - 31, 1, 1, R('#a8683a', 6)); p.cap(X + 124, base - 31, X + 126, base - 24, 1, 1, R('#a8683a', 6)); // Kupferleitung
      // Schlot mit Funkenfänger, Dom, Sandkasten, Pfeife
      p.rect(X + 140, base - 58, 13, 5, (i, j) => p.rv(bk, .3 + Math.sin((i - X - 140) / 13 * Math.PI) * .4, i, j)); p.poly([[X + 142, base - 57], [X + 151, base - 57], [X + 156, base - 78], [X + 137, base - 78]], bk, { sh: 'cyl', rim: .12, spec: .5 }); p.rect(X + 136, base - 81, 21, 4, (i, j) => p.rv(bk, .3 + Math.sin((i - X - 134) / 23 * Math.PI) * .5, i, j)); p.ell(X + 146.5, base - 81, 9, 2, DK, { v: .2 }); p.rect(X + 139, base - 68, 15, 1, brass[4]);
      sm = [{ x: X + 146, y: base - 82 }];
      p.ell(X + 107, base - 56, 8, 9, brass, { spec: .4, rim: .15, bias: -.12, clip: (q, r2) => r2 < base - 53 }); p.rect(X + 98, base - 55, 19, 2, brass[2]); p.ell(X + 107, base - 65, 2.4, 1.6, brass, { spec: 1 });
      p.rect(X + 121, base - 60, 11, 7, (i, j) => p.rv(bk, .35 + Math.sin((i - X - 121) / 11 * Math.PI) * .35, i, j)); p.ell(X + 126.5, base - 60, 5.5, 2, bk, { v: .85 });
      p.rect(X + 87, base - 61, 2, 8, brass[4]); p.ell(X + 88, base - 62, 2, 1.6, brass, { spec: 1 }); p.set(X + 91, base - 60, [240, 240, 240]);
      // Führerhaus mit genieteter Wand; hinter dem Fenster das Feuer und der Lokführer
      p.rect(X + 51, base - 70, 30, 47, (i, j) => p.rv(bk, .52 - (j - base + 70) * .004 + (i === X + 51 ? .22 : i === X + 80 ? -.2 : 0), i, j)); rivets(X + 53, base - 67, 10, 0, 4); rivets(X + 78, base - 67, 10, 0, 4);
      const fi = R('#d8903a', 7); p.rect(X + 56, base - 65, 20, 16, (i, j) => p.rv(fi, .4 + (j - base + 65) * .03 + (hash(i, j, 2) - .5) * .06, i, j, .6)); p.ell(X + 68, base - 56, 4, 4.4, R('#3a2a2a', 5), { v: .25 }); p.rect(X + 63, base - 53, 11, 4, [44, 32, 40]); p.rect(X + 63, base - 61, 10, 2, [30, 24, 34]);
      p.rect(X + 55, base - 66, 22, 1, brass[5]); p.rect(X + 55, base - 49, 22, 2, brass[2]); p.rect(X + 55, base - 66, 1, 18, brass[4]); p.rect(X + 76, base - 66, 1, 18, brass[3]); p.rect(X + 65, base - 65, 1, 16, bk[2]);
      p.rect(X + 57, base - 43, 18, 11, (i, j) => p.rv(rd, i === X + 57 || j === base - 43 ? .8 : .42, i, j)); p.rect(X + 57, base - 33, 18, 1, brass[3]); text(p, '310', X + 61, base - 41, [244, 216, 140]);
      p.poly([[X + 46, base - 70], [X + 86, base - 70], [X + 82, base - 77], [X + 50, base - 77]], bk, { sh: (x, y, u, t) => .82 - t * .4 }); p.rect(X + 46, base - 71, 40, 2, bk[2]); p.rect(X + 62, base - 80, 8, 4, (i, j) => p.rv(bk, .6, i, j));
      // Laterne an der Stirn
      p.rect(X + 158, base - 34, 6, 8, (i, j) => p.rv(bk, .55, i, j)); p.ell(X + 163, base - 30, 2.4, 3, R('#f4d890', 5), { spec: 1, v: .95 }); p.rect(X + 160, base - 36, 3, 2, bk[6]);
      // Kalk, Rost und Ruß
      for (let k = 0; k < 34; k++) { const x = X + 82 + g() * 70, L = 2 + g() * 8; for (let j = 0; j < L; j++) p.set(x, base - 40 + j + g() * 4, g() < .6 ? [30, 24, 30] : [150, 120, 100], 60); }
    });
    // Der Heizer sitzt auf dem Rand des Tenders, die Beine hängen davor herunter
    const hz = G.charSheet({ skin: '#c89a7a', hair: '#3a2a20', beard: 'mustache', coat: '#3e4656', vest: '#4a3a30', legs: '#8a7658', shoes: '#6a4630', hat: 'cap', hatColor: '#3a3438', shirt: '#b8b0a0' }, { sit: true }), cx = r.c.getContext('2d');
    cx.drawImage(hz, 6 * G.FW, 0, G.FW, G.FH, 22, sm[0].y - 9, G.FW, G.FH); cx.fillStyle = '#b07a42'; cx.fillRect(45, sm[0].y + 34, 6, 3); cx.fillStyle = '#e8cfa0'; cx.fillRect(45, sm[0].y + 34, 6, 1);
    r.smoke = sm; return r;
  };
  P.coach = o => {
    const w = o.w * T, d = o.d * T, Hh = 72, gr = R(o.c || '#3a5a46', 9), rf = R('#565058', 8), ms = R('#c89a3a', 7), gl = R('#2e3a46', 6), ir = R('#2e2e34', 7);
    return mk(w, d + Hh, (p, X, Y) => {
      const base = Y + Hh + d - 6, t0 = base - 60; shadow(p, X + 4, base - 5, w - 8, 12, 100);
      // Untergestell: Achshalter, Federn, Sprengwerk, Trittbrett
      for (const cx of [20, 44, w - 44, w - 20]) { spoked(p, X + cx, base - 7, 7, R('#7a4a3a', 7), 8); p.rect(X + cx - 6, base - 15, 13, 2, ir[5]); p.rect(X + cx - 4, base - 13, 9, 1, ir[3]); p.rect(X + cx - 1, base - 13, 3, 6, ir[4]); }
      p.rect(X + 4, base - 19, w - 8, 4, (i, j) => p.rv(ir, .7 - (j - base + 19) * .16, i, j)); p.line(X + 54, base - 15, X + 64, base - 8, ir[5]); p.line(X + 64, base - 8, X + w - 64, base - 8, ir[5]); p.line(X + w - 64, base - 8, X + w - 54, base - 15, ir[5]);
      const tr = R('#7a5a3c', 7); p.rect(X + 6, base - 13, w - 12, 2, (i, j) => p.rv(tr, j === base - 13 ? .8 : .35, i, j)); for (let x = X + 14; x < X + w - 8; x += 24) p.rect(x, base - 17, 1, 4, ir[5]);
      for (const s of [0, 1]) { const bx = s ? X + w - 3 : X - 3; p.rect(bx, base - 25, 6, 9, (i, j) => p.rv(ir, .5, i, j)); p.ell(s ? X + w + 1 : X - 1, base - 21, 2, 3, R('#9a9aa0', 5), { spec: 1 }); }
      // Kasten: gerundete Leisten, Kassettenfelder, Zierlinie
      p.rect(X + 1, t0, w - 2, 43, (i, j) => { const jj = j - t0; return p.rv(gr, .54 - jj * .004 + (jj < 2 ? -.25 : 0) + (i === X + 1 ? .2 : i === X + w - 2 ? -.25 : 0) + (jj > 38 ? -.12 : 0) + (fbm(i / 9, j / 7, 3) - .5) * .1, i, j); });
      p.rect(X + 1, t0 + 24, w - 2, 1, ms[5]); p.rect(X + 1, t0 + 25, w - 2, 1, gr[1]); p.rect(X + 1, t0 + 40, w - 2, 1, ms[3]);
      for (let k = 0; k * 24 + 10 < w - 10; k++) {
        const x = X + 7 + k * 24;
        if (k % 3 === 1) { // Tür mit Griffstangen
          p.rect(x, t0 + 3, 14, 39, (i, j) => p.rv(gr, i === x || j === t0 + 3 ? .12 : i === x + 1 ? .78 : .46, i, j)); p.rect(x + 3, t0 + 6, 9, 13, (i, j) => p.rv(gl, .3 + (i - j > x - t0 - 6 && i - j < x - t0 - 2 ? .36 : 0), i, j)); p.rect(x + 2, t0 + 5, 11, 1, ms[4]); p.rect(x + 2, t0 + 19, 11, 1, ms[2]); p.rect(x + 3, t0 + 28, 9, 10, (i, j) => p.rv(gr, i === x + 3 || j === t0 + 28 ? .25 : i === x + 11 || j === t0 + 37 ? .75 : .5, i, j)); p.rect(x + 11, t0 + 23, 2, 2, ms[6]);
          for (const hx of [x - 2, x + 15]) p.rect(hx, t0 + 14, 1, 18, (i, j) => p.rv(ms, .85 - (j - t0 - 14) * .02, i, j));
          if (o.open === k) { p.rect(x + 1, t0 + 4, 12, 38, (i, j) => p.rv(R('#5a3428', 6), .1 + (j - t0) * .006 + (i > x + 9 ? .12 : 0), i, j)); p.rect(x + 1, t0 + 4, 3, 38, (i, j) => p.rv(gr, .35 - (i - x) * .06, i, j)); p.rect(x + 7, t0 + 16, 4, 9, R('#c88a40', 5)[2]); }
          p.rect(x, base - 17, 14, 2, tr[5]);
        } else {
          p.rect(x - 3, t0 + 3, 20, 20, (i, j) => p.rv(gr, i === x - 3 || j === t0 + 3 ? .2 : .66, i, j)); p.rect(x - 1, t0 + 5, 16, 16, (i, j) => { const inn = j > t0 + 15 ? R('#6a7a4a', 5)[1] : null; return inn && i > x + 2 && i < x + 11 ? inn : p.rv(gl, .28 + (i - j > x - t0 - 7 && i - j < x - t0 - 3 ? .4 : i - j > x - t0 - 1 && i - j < x - t0 + 1 ? .24 : 0), i, j); });
          for (const s of [0, 1]) for (let j = 0; j < 15; j++) { const ww = j < 9 ? 5 - j * .35 : 2 + (j - 9) * .25; for (let i = 0; i < ww; i++) p.set(s ? x + 14 - i : x - 1 + i, t0 + 5 + j, p.rv(R('#a8483a', 6), .62 - i * .08 - (j === 9 ? .3 : 0), i, j)); }
          p.rect(x - 1, t0 + 5, 16, 2, (i, j) => p.rv(R('#a8483a', 6), .7 + (i % 3 === 0 ? -.2 : 0), i, j)); p.rect(x - 2, t0 + 21, 18, 1, ms[4]); p.rect(x - 2, t0 + 4, 18, 1, ms[2]);
          p.rect(x - 3, t0 + 27, 20, 11, (i, j) => p.rv(gr, i === x - 3 || j === t0 + 27 ? .28 : i === x + 16 || j === t0 + 37 ? .75 : .52, i, j));
          if (k % 3 === 0) text(p, 'II', x + 4, t0 + 30, [232, 202, 122]);
        }
      }
      // Dach: gewölbt, Teerpappe in Bahnen, Lüfter und Lampenkamine
      p.poly([[X - 2, t0], [X + w + 2, t0], [X + w - 4, t0 - 9], [X + 4, t0 - 9]], rf, { sh: (x, y, u, t) => .78 - t * .42 + ((x - X) % 24 === 0 ? -.16 : 0) + (hash(x >> 1, y, 4) - .5) * .06 }); p.rect(X - 2, t0 - 1, w + 4, 2, (i, j) => p.rv(rf, j === t0 - 1 ? .9 : .15, i, j));
      for (let x = X + 18; x < X + w - 10; x += 36) { p.rect(x, t0 - 14, 7, 6, (i, j) => p.rv(rf, .3 + Math.sin((i - x + 1) / 8 * Math.PI) * .4, i, j)); p.ell(x + 3.5, t0 - 14, 5, 1.8, rf, { v: .85 }); }
      p.rect(X + 3, t0 + 13, 4, 6, (i, j) => p.rv(ir, .6, i, j)); p.rect(X + 4, t0 + 14, 2, 4, [210, 60, 50]); // Schlusslaterne
    });
  };

  /* ---------- Bahnsteig ---------- */
  S.lampPost = () => sprite(20, 78, p => { // gusseiserner Kandelaber mit Petroleumlicht
    const ir = R('#33443e', 8); ground(p, 10, 75, 6, 2.2);
    p.rect(6, 71, 9, 4, (i, j) => p.rv(ir, .7 - (j - 71) * .15, i, j)); p.rect(7, 63, 7, 8, (i, j) => p.rv(ir, .3 + Math.sin((i - 6) / 8 * Math.PI) * .45, i, j)); p.rect(6, 62, 9, 2, ir[5]);
    p.cap(10, 62, 10, 18, 1.5, 1, ir, { spec: .5 }); for (const y of [52, 36, 24]) { p.rect(8, y, 5, 2, ir[6]); p.rect(8, y + 2, 5, 1, ir[1]); }
    p.line(10, 26, 5, 20, ir[4]); p.line(11, 26, 16, 20, ir[3]); p.rect(3, 20, 15, 1, ir[5]);
    p.poly([[4, 6], [17, 6], [14, 18], [7, 18]], R('#f0c060', 6), { sh: (x, y) => .55 + Math.max(0, .5 - Math.hypot(x - 10, y - 13) / 9) }); p.rect(10, 11, 1, 5, [255, 246, 210]); p.line(4, 6, 7, 18, ir[3]); p.line(16, 6, 13, 18, ir[2]); p.rect(7, 18, 8, 2, ir[4]);
    p.poly([[2, 6], [18, 6], [13, 1], [7, 1]], ir, { sh: (x, y, u, t) => .7 - (u + 1) * .2 }); p.rect(9, 0, 3, 2, ir[6]);
  }, 10);
  S.bellPost = () => sprite(22, 64, p => { // Läutewerk
    const ir = R('#3a4a44', 8); ground(p, 11, 61, 8, 2.6);
    p.rect(4, 56, 14, 5, (i, j) => p.rv(R('#8a8478', 6), j === 56 ? .85 : .4, i, j)); p.rect(6, 33, 10, 23, (i, j) => p.rv(ir, .5 + (i === 6 ? .25 : i === 15 ? -.2 : 0), i, j)); p.rect(8, 36, 6, 14, (i, j) => p.rv(ir, i === 8 || j === 36 ? .2 : i === 13 || j === 49 ? .8 : .48, i, j)); p.rect(12, 42, 1, 2, brass[5]);
    p.rect(5, 31, 12, 3, (i, j) => p.rv(ir, .85 - (j - 31) * .2, i, j)); p.cap(11, 31, 11, 14, 1.2, 1.2, ir);
    p.ell(11, 11, 7, 7, brass, { spec: 1.2, rim: .12, clip: (x, y) => y < 15 }); p.rect(3, 14, 16, 2, brass[2]); p.rect(3, 14, 16, 1, brass[6]); p.cap(17, 24, 17, 17, .8, .8, ir); p.ell(17, 17, 1.4, 1.4, ir); p.ell(11, 3, 1.6, 2, brass, { spec: 1 });
  }, 11);
  S.waterCrane = () => sprite(44, 76, p => {
    const ir = R('#34485a', 8), ru = R('#8a4a2a', 6), g = rng(5); ground(p, 12, 73, 9, 2.8);
    p.rect(3, 67, 18, 6, (i, j) => p.rv(R('#8a8478', 6), j === 67 ? .85 : .4 + (i % 7 === 0 ? -.15 : 0), i, j)); p.rect(5, 63, 14, 4, (i, j) => p.rv(ir, .7 - (j - 63) * .15, i, j));
    p.rect(7, 18, 10, 45, (i, j) => p.rv(ir, .32 + Math.sqrt(Math.max(0, 1 - ((i - 11.5) / 5) ** 2)) * .36, i, j)); for (const y of [24, 40, 56]) { p.rect(5, y, 14, 3, (i, j) => p.rv(ir, .8 - (j - y) * .22, i, j)); for (const x of [6, 11, 16]) p.set(x, y + 1, ir[1]); }
    p.cap(12, 17, 37, 15, 3.4, 2.8, ir, { spec: .4 }); p.rect(22, 11, 3, 9, ir[5]); p.cap(37, 15, 38, 24, 2.8, 2.4, ir); p.cap(38, 24, 37, 34, 2.4, 2, R('#5a4436', 6)); p.ell(12, 16, 6, 4, ir, { spec: .5 }); p.rect(11, 8, 3, 6, ir[4]); p.ell(12, 8, 2.4, 2, ir, { spec: .8 });
    p.cap(3, 42, 3, 28, .8, .8, R('#8a8a90', 5)); p.ell(3, 28, 3, 3, R('#b84030', 6), { spec: .5 }); p.ell(3, 28, 1.2, 1.2, DK, { v: 0 });
    for (let k = 0; k < 9; k++) { const x = 8 + g() * 8, y = 26 + g() * 26; for (let j = 0; j < 3 + g() * 8; j++) p.set(x, y + j, ru[3], 150); } p.set(37, 37, [150, 110, 80]); p.set(37, 41, [150, 110, 80]);
  }, 12);
  S.telegraph = (v = 96) => sprite(30, v, p => {
    const wd = R('#6a5240', 8), h = v; ground(p, 15, h - 3, 6, 2);
    p.cap(15, h - 4, 15, 4, 2.2, 1.6, wd); for (let y = 8; y < h - 6; y += 1) if (hash(y >> 2, 3, 5) < .3) p.set(14 + (y % 3), y, wd[1]);
    p.line(8, 10, 15, 24, R('#5a5a60', 5)[2]); p.line(22, 10, 15, 24, R('#5a5a60', 5)[1]); p.poly([[12, 3], [18, 3], [15, 0]], R('#7a7a80', 5), { v: .6 });
    for (const y of [9, 17]) { p.rect(2, y, 26, 3, (i, j) => p.rv(wd, .75 - (j - y) * .22, i, j)); for (const x of [4, 9, 21, 26]) { p.rect(x, y - 3, 1, 3, [70, 66, 72]); p.ell(x + .5, y - 3, 1.7, 2, R('#dfe8ea', 5), { spec: 1 }); } }
    for (let y = h - 34; y < h - 12; y += 7) { p.rect(11, y, 3, 1, [80, 76, 82]); p.rect(16, y + 3, 3, 1, [80, 76, 82]); } // Steigeisen
  }, 15);
  // Drähte zwischen den Masten: o.pts = [[Kachel-x, Bild-y ab Oberkante], …]
  const sag = (a, b, x) => { const t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * Math.min(7, (b[0] - a[0]) * .8); };
  P.wires = o => mk(o.span * T, o.h, (p, X, Y) => {
    for (let k = 1; k < o.pts.length; k++) { const a = o.pts[k - 1], b = o.pts[k]; for (let i = Math.round((a[0] - o.x) * T); i < (b[0] - o.x) * T; i++) for (const [dy, al] of [[0, 130], [8, 130]]) p.set(X + i, Y + sag(a, b, o.x + i / T) + dy, [44, 34, 54], al); }
  });
  P.wires.sag = sag;
  // Krähe: sitzt, dreht den Kopf, plustert sich
  P.crow = o => {
    const bk = R('#2a2634', 7), make = k => mk(18, 15, (p, X, Y) => {
      const hx = [12, 12, 5, 12][k], hy = [4, 3, 4, 9][k], puff = k === 1 ? .8 : 0;
      p.cap(X + 6, Y + 10, X + 1, Y + 13, 1.6, 1, bk); p.ell(X + 8.5, Y + 8.5, 4.6 + puff, 3.6 + puff, bk, { spec: .5 }); p.poly([[X + 4, Y + 7], [X + 11, Y + 7], [X + 4, Y + 11]], bk, { v: .28 }); p.ell(X + hx, Y + hy, 2.6, 2.4, bk, { spec: .7 });
      const s = k === 2 ? -1 : 1; p.line(X + hx + s * 2, Y + hy + (k === 3 ? 1 : 0), X + hx + s * 4, Y + hy + (k === 3 ? 3 : 1), [90, 84, 92]); p.set(X + hx + s, Y + hy - 1, [232, 220, 190]); p.rect(X + 8, Y + 12, 1, 3, [60, 52, 60]); p.rect(X + 10, Y + 12, 1, 3, [60, 52, 60]);
    });
    const f = [0, 1, 2, 3].map(make); if (o.flip) for (const q of f) q.c = G.flipX(q.c);
    const n = o.n || 0, seq = [0, 0, 0, 0, 2, 2, 2, 0, 0, 1, 1, 0, 0, 0, 2, 2, 0, 0, 0, 3, 0, 3, 0, 0, 0, 0, 0]; const r = f[0];
    r.frames = seq.map((_, i) => f[seq[(i + n * 7) % seq.length]]); r.idle = 1.6 + (n % 3) * .3; return r;
  };
  S.deadCrows = () => sprite(46, 14, p => { // drei Krähen, ausgerichtet
    const bk = R('#2a2634', 7); for (let k = 0; k < 3; k++) { const x = 3 + k * 15; p.ell(x + 6, 7, 5, 2.8, bk, { spec: .5 }); p.poly([[x + 2, 5], [x + 9, 6], [x + 3, 10]], bk, { v: .3 }); p.ell(x + 11, 6, 2, 1.8, bk, { spec: .4 }); p.line(x + 12, 7, x + 13, 9, [96, 88, 92]); p.line(x + 1, 7, x - 2, 9, bk[2]); p.line(x + 6, 10, x + 6, 12, [96, 84, 84]); p.line(x + 8, 9, x + 9, 12, [96, 84, 84]); }
  }, 23);
  S.bench2 = () => sprite(50, 34, p => { // Bahnsteigbank: Holzlatten auf Gussfüßen
    const wd = R('#8a6440', 9), ir = R('#33443e', 7); ground(p, 25, 31, 23, 3);
    for (const x of [6, 43]) { p.cap(x, 30, x, 4, 1.4, 1.2, ir); p.cap(x, 19, x + (x < 25 ? 3 : -3), 30, 1.2, 1.2, ir); p.ell(x, 30, 2.6, 1.4, ir, { v: .7 }); p.ell(x, 13, 2, 2, ir, { spec: .5 }); }
    for (let k = 0; k < 3; k++) { p.rect(3, 6 + k * 5, 44, 2, [52, 36, 40], 150); } for (let k = 0; k < 3; k++) p.rect(2, 3 + k * 5, 46, 3, (i, j) => p.rv(wd, .82 - (j - 3 - k * 5) * .22 + Math.sin(i * .5 + Math.sin(i * .11 + k * 2) * 3) * .05 + (hash(i >> 1, k, 3) < .06 ? -.18 : 0), i, j));
    for (let k = 0; k < 3; k++) p.rect(1, 18 + k * 3, 48, 3, (i, j) => p.rv(wd, .86 - k * .08 - (j - 18 - k * 3) * .16 + Math.sin(i * .4 + k) * .04, i, j)); p.rect(1, 27, 48, 2, wd[1]);
    for (const x of [6, 43]) for (const y of [4, 9, 14]) p.set(x, y, [200, 190, 170]);
    // eingeritzt: ein Kreuz, darunter ein Auge
    p.rect(24, 3, 1, 5, wd[0]); p.rect(23, 4, 3, 1, wd[0]); for (const [x, y] of [[21, 10], [22, 9], [23, 9], [24, 9], [25, 9], [26, 9], [27, 10], [22, 11], [23, 11], [24, 11], [25, 11], [26, 11], [24, 10]]) p.set(x, y, wd[0]);
  }, 25);
  S.basket = () => sprite(22, 20, p => { // Apfelkorb mit Tuch
    const wk = R('#a8803e', 8); ground(p, 11, 17, 9, 2.4); p.ell(11, 12, 9, 6, wk, { rim: .15 }); for (let y = 8; y < 18; y++) for (let x = 2; x < 21; x++) if (p.a(x, y) > 100 && y > 7) { const v = ((x >> 1) + (y >> 1)) % 2; if (v) p.set(x, y, wk[2], 130); }
    p.ell(11, 7, 8, 3, R('#5a3a24', 5), { v: .3 }); for (const [x, y, c] of [[6, 6, '#c84a3a'], [10, 5, '#d8a040'], [14, 6, '#b83a34'], [8, 8, '#d86a3a'], [12, 8, '#c84a3a'], [16, 8, '#d8a040']]) { p.ell(x, y, 2.4, 2.2, R(c, 6), { spec: .8 }); p.set(x, y - 2, [70, 50, 30]); }
    p.poly([[13, 9], [21, 7], [21, 14], [16, 13]], R('#e8e2d0', 5), { v: .8 }); p.line(15, 11, 20, 10, [180, 60, 60]); p.cap(2, 8, 11, 0, .8, .8, wk); p.cap(20, 8, 11, 0, .8, .8, wk);
  }, 11);
  S.trunk2 = () => sprite(38, 32, p => { // Reisekoffer mit Messingecken
    const le = R('#6a4430', 9); ground(p, 19, 29, 17, 3); blk(p, 2, 7, 34, 7, 15, le, { tf: (i, j) => (fbm(i / 5, j / 3, 2) - .5) * .3, ff: (i, j) => (fbm(i / 6, j / 4, 6) - .5) * .3 }); p.rect(2, 18, 34, 1, le[1]);
    for (const x of [8, 28]) p.rect(x, 7, 3, 22, (i, j) => p.rv(R('#4a2c1c', 6), i === x ? .7 : .4, i, j)); for (const [x, y] of [[2, 7], [32, 7], [2, 25], [32, 25]]) p.rect(x, y, 4, 4, (i, j) => p.rv(brass, .8 - (i - x + j - y) * .08, i, j)); for (const x of [8, 28]) p.rect(x, 17, 3, 3, brass[5]);
    p.rect(17, 16, 5, 5, brass[4]); p.set(19, 18, [40, 30, 20]); p.cap(15, 6, 23, 6, 1, 1, R('#4a2c1c', 5)); p.poly([[12, 20], [17, 20], [17, 26], [12, 26]], R('#e8e0c8', 4), { v: .85 }); p.line(13, 22, 16, 22, [110, 90, 90]); p.line(13, 24, 15, 24, [110, 90, 90]); p.poly([[23, 21], [27, 22], [26, 26], [22, 25]], R('#b84a3a', 4), { v: .6 });
  }, 19);
  P.timber = o => { // Holzstapel: geschälte Fichtenstämme längs, zwischen Pflöcken, mit Gebotszettel
    const w = o.w * T, d = o.d * T, h = 24, wd = R('#c8a070', 9), bk = R('#7a5a3a', 7), g = rng(9);
    return mk(w + 8, d + h, (p, X, Y) => {
      shadow(p, X, Y + d + h - 9, w + 4, 12, 90); const rows = Math.floor((d + h - 2) / 6);
      for (let k = 0; k < rows; k++) {
        const y = Y + k * 6, x0 = X + 4 + (g() * 5 | 0), x1 = X + w + 2 - (g() * 8 | 0), tone = (g() - .5) * .14;
        p.rect(x0, y, x1 - x0, 7, (i, j) => { const u = (j - y + .5) / 7; return p.rv(wd, .12 + Math.sin(u * Math.PI) * .6 + tone - (k < rows - 4 ? .06 : 0) + Math.sin(i * .16 + j * 2.4 + k) * .05 + (hash(i >> 2, k * 7 + j, 4) < .05 ? -.2 : 0), i, j, .4); }); p.rect(x0, y + 6, x1 - x0, 1, [58, 36, 30]);
        for (let n = 0; n < 4; n++) { const bx = x0 + 6 + g() * (x1 - x0 - 14); if (g() < .5) { p.ell(bx, y + 3, 1.6, 1.3, bk, { v: .25 }); p.set(bx, y + 3, wd[6]); } else p.rect(bx | 0, y + 1 + (g() * 3 | 0), 4 + (g() * 8 | 0), 1 + (g() * 2 | 0), bk[3]); }
        p.ell(x0, y + 3.5, 3.4, 3.8, wd, { v: .92, rim: .35 }); p.ell(x0, y + 3.5, 2, 2.3, wd, { v: .66 }); p.ell(x0, y + 3.5, 1, 1.1, wd, { v: .88 }); p.set(x0 + 1, y + 2, wd[2]);
      }
      for (const x of [X + 14, X + w - 12]) p.rect(x, Y + d + 2, 3, h - 3, (i, j) => p.rv(bk, [.7, .5, .25][i - x], i, j));
      const nx = X + w * .52 | 0, ny = Y + d + 1; p.poly([[nx, ny], [nx + 9, ny + 1], [nx + 8, ny + 11], [nx, ny + 10]], R('#f2eedc', 5), { v: .84 }); for (const [y, l] of [[3, 6], [5, 5], [7, 6]]) p.rect(nx + 1, ny + y, l, 1, [80, 70, 90]); p.set(nx + 4, ny + 1, [40, 34, 40]);
      for (let k = 0; k < 26; k++) { const x = X + g() * w, y = Y + d + h - 4 + g() * 5; p.rect(x, y, 2 + g() * 3, 1, g() < .5 ? wd[6] : bk[3]); } // Rindenabfall
    });
  };

  /* ---------- Leiterwagen: Pferd nach Westen, Kopf und Schweif in Bewegung ---------- */
  S.wagon = () => {
    const wd = R('#8a6440', 9), hr = R('#7a4e32', 9), hd = R('#54341f', 7), mn = R('#2e2420', 6), le = R('#3a2a22', 6);
    const make = (nod, tail, ear, g8 = -1) => sprite(124, 64, p => { const rot = g8 < 0 ? 0 : g8 * .19635; // g8: Bild 0-7 im Schritt
      ground(p, 64, 60, 58, 4);
      const wheel = (cx, cy, r) => { p.ell(cx, cy, r, r, R('#6a6058', 6), { rim: .2 }); p.ell(cx, cy, r - 1.2, r - 1.2, wd, { v: .52 }); p.ell(cx, cy, r - 2.8, r - 2.8, R('#241a22', 4), { v: .4 }); for (let k = 0; k < 12; k++) { const a = k * .5236 - rot; p.line(cx, cy, cx + Math.cos(a) * (r - 2.4), cy + Math.sin(a) * (r - 2.4), wd[Math.sin(a) < 0 ? 6 : 3]); } p.ell(cx, cy, 2.4, 2.4, wd, { spec: .6, rim: .1 }); };
      // Pferd: Beine mit Fesseln und Hufen, Rumpf, Hals, Kopf
      const leg = (x0, y0, x1, x2, c, q = 0) => { let l = 0; if (g8 >= 0) { const a = (g8 / 8 + q) * Math.PI * 2, s = Math.cos(a) * 5; l = Math.max(0, Math.sin(a)) * 4; x1 = x0 + s * .5 - l * .5; x2 = x0 + s + l * .4; } p.cap(x0, y0, x1, 50 - l * .5, 2.8, 1.7, c); p.cap(x1, 50 - l * .5, x2, 57 - l, 1.5, 1.6, c); p.ell(x2, 57 - l, 2.2, 1.6, R('#e0d4c0', 5), { v: .55 }); p.rect(x2 - 2, 58 - l, 4, 2, mn[1]); };
      leg(24, 42, 26, 26, hd, .75); leg(46, 42, 49, 47, hd, .5);
      const tx = 51 + tail * 2; p.cap(49, 34, 52, 42, 1.8, 2.2, mn); p.cap(52, 42, tx, 53, 2.2, 1.2, mn); p.line(51, 36, tx - 1, 50, mn[4]);
      p.ell(33, 37, 17, 8.6, hr, { spec: .25 }); p.ell(44, 36, 8, 8.6, hr, { bias: .02 }); p.ell(22, 37, 7.6, 8.4, hr, { bias: .02 }); leg(19, 42, 17, 17, hr, .25); leg(43, 42, 41, 42, hr, 0);
      const hy = 17 + nod, hx = 7 - nod * .2; p.cap(20, 34, 11, 19 + nod * .6, 6, 4, hr); p.cap(11, 18 + nod * .7, hx - 3, hy + 6, 3.8, 2.4, hr); p.ell(hx - 3.5, hy + 7, 2.6, 2.2, hd); p.set(hx - 5, hy + 6, [20, 14, 18]); p.set(hx + 1, hy + 1, [18, 12, 16]); p.set(hx + 1, hy, [236, 220, 200]); p.line(hx + 3, hy - 1, hx - 1, hy + 3, R('#e8dcc8', 4)[2]);
      p.poly([[11, 15 + nod * .7], [12 + ear, 9 + nod * .7], [14.5, 15 + nod * .7]], hr, { v: .6 }); p.poly([[13.5, 15 + nod * .7], [15.5 + ear, 10 + nod * .7], [16.5, 16 + nod * .7]], hd, { v: .5 });
      for (let k = 0; k < 11; k++) { const t = k / 10, x = 14 + t * 9, y = 14 + nod * (.7 - t * .6) + t * 15; p.line(x, y, x + 2 + Math.sin(k) * 1.4, y + 6, mn[k % 3 + 1]); } p.line(10, 14 + nod * .7, 9, 18 + nod, mn[3]);
      p.line(hx - 2, hy + 4, hx + 4, hy + 5, le[1]); p.line(hx + 4, hy + 5, 12, 13 + nod * .7, le[1]); p.line(hx, hy + 5, 24, 33, le[2]); // Zaum und Zügel
      p.cap(22, 28, 19, 43, 1.8, 1.8, le); p.cap(23, 28, 20, 43, .7, .7, brass); p.line(24, 34, 60, 37, le[2]); p.line(24, 38, 60, 41, wd[2]); p.line(24, 39, 60, 42, wd[1]); p.cap(36, 29, 35, 45, .8, .8, le);
      // Wagen: Holme, Leitern, Boden, Ladung
      p.poly([[57, 30], [122, 30], [119, 44], [60, 44]], wd, { sh: (x, y, u, t) => .56 - t * .22 + (y % 5 === 0 ? -.18 : 0) + Math.sin(x * .3 + y) * .04 });
      p.ell(100, 26, 13, 6, R('#b0924a', 8), { amb: .4 }); const g = rng(7); for (let k = 0; k < 46; k++) { const x = 87 + g() * 26, y = 20 + g() * 9; p.line(x, y, x + (g() - .5) * 6, y - 2 + g() * 3, R('#c8a858', 7)[2 + g() * 5 | 0]); }
      p.ell(82, 27, 6, 4.6, R('#a08c68', 7), { rim: .1 }); p.poly([[79, 23], [84, 23], [82, 20]], R('#a08c68', 7), { v: .5 }); p.line(79, 23, 85, 23, [90, 60, 40]);
      for (let x = 59; x < 121; x += 5) p.rect(x, 24, 2, 19, (i, j) => p.rv(wd, i === x ? .68 : .3, i, j)); p.rect(56, 23, 67, 3, (i, j) => p.rv(wd, .82 - (j - 23) * .2, i, j)); p.rect(58, 34, 63, 2, (i, j) => p.rv(wd, .7 - (j - 34) * .25, i, j)); p.rect(59, 43, 61, 2, wd[2]);
      p.rect(59, 19, 16, 5, (i, j) => p.rv(R('#6a3a34', 7), .72 - (j - 19) * .1 + (((i - 59) >> 1) % 3 === 0 ? -.22 : 0), i, j)); for (let x = 59; x < 75; x += 2) p.set(x, 24, R('#c8a070', 4)[2]); // Decke auf dem Kutschbock
      wheel(71, 49, 9.5); wheel(110, 48, 11);
    }, 64);
    const a = make(0, 0, 0), b = make(1, .6, 0), c = make(2.5, -.4, 0), e = make(0, 1.4, -1), f = make(0, -1.2, 0);
    a.frames = [a, a, a, e, a, f, a, a, b, c, c, c, b, a, a, a, e, f, a, a, a, a]; a.idle = 2.6; a.go = [0, 1, 2, 3, 4, 5, 6, 7].map(k => make(1 + Math.sin(k / 8 * Math.PI * 4) * 1.1, Math.sin(k / 8 * Math.PI * 2) * .8, 0, k)); a.schritt = 34; return a;
  };

  /* ---------- Wald ---------- */
  S.fir = (v = 1) => { // Fichte: hängende Äste in Stufen; ab 20 dunkle Kulisse
    const far = v >= 20, g = rng(v * 11 + 3), hgt = 100 + (v % 4) * 14; return sprite(64, hgt, p => {
      const nd = R(far ? '#223a34' : v % 2 ? '#2e4e36' : '#36563a', 9), bk = R('#54402f', 6), C = 32; ground(p, C, hgt - 3, 19, 4, 80); p.cap(C, hgt - 2, C, hgt - 24, 2.6, 2, bk); for (const s of [-1, 1]) p.cap(C, hgt - 5, C + s * 5, hgt - 2, 1.4, .8, bk);
      const n = 11, y0 = 5, y1 = hgt - 22;
      for (let k = n - 1; k >= 0; k--) {
        const t = k / (n - 1), y = y0 + t * (y1 - y0), hw = 3 + t * 25 * (1 - .12 * Math.sin(k * 2.7)), dr = 4 + t * 9, sk = (g() - .5) * 4;
        for (let x = -Math.ceil(hw); x <= hw; x++) { const u = Math.abs(x) / hw, bough = Math.abs(Math.sin(x * .55 + k * 1.9)), jag = bough * 4 + hash(x, k, v) * 2.5, yy = y + u * dr + (x < 0 ? sk * u : -sk * u), L = (1 - u * .75) * (7 + t * 5) + jag; for (let j = 0; j < L; j++) { const q = j / L; p.set(C + x, yy + j, p.rv(nd, .62 - q * .46 + (x < 0 ? .08 : -.1) + (bough > .8 ? .1 : 0) + (hash(x, yy + j | 0, v) - .5) * .22 - (far ? .1 : 0), C + x, yy + j, .5)); } if (bough > .86 && u > .25) p.set(C + x, yy, nd[far ? 5 : 8]); }
        p.pid++;
      }
      p.cap(C, 8, C, 1, 1.2, .5, nd); if (!far) for (let k = 0; k < 7; k++) { const y = 10 + g() * 22; p.ell(C + (g() - .5) * (y * .5), y + 5, .9, 1.8, R('#8a5a36', 5)); } // Zapfen
    }, 32); };
  S.beech = (v = 1) => { // Buche: glatter grauer Stamm mit Astnarben, Krone aus Laubballen
    const g = rng(v * 7 + 1); return sprite(100, 128, p => {
      const cols = [['#c8702c', '#b0502a'], ['#b85a2a', '#d08a34'], ['#d8a040', '#c87a30'], ['#8a8a3a', '#c89038']][v % 4].map(c => R(c, 9)), bk = R('#8e8a80', 8), C = 50, lean = (g() - .5) * 8; ground(p, C, 124, 24, 5, 80);
      for (const s of [-1, 1]) p.cap(C + s, 117, C + s * 9, 124, 3, 1.2, bk); p.cap(C, 123, C + lean * .4, 84, 5, 3.8, bk, { spec: .2 }); p.cap(C + lean * .4, 84, C + lean, 52, 3.8, 2.4, bk);
      const br = [[-24, 46, 78], [22, 42, 74], [-14, 26, 64], [14, 22, 62], [32, 58, 80]]; for (const [bx, by, s0] of br) p.cap(C + lean * .6, s0, C + bx, by, 2.2, .9, bk);
      for (let k = 0; k < 24; k++) { const y = 80 + g() * 40, x = C + lean * .3 + (g() - .5) * 8; p.rect(x, y, 2 + g() * 3, 1, bk[2 + (g() * 4 | 0)]); } for (let k = 0; k < 14; k++) p.ell(C - 4 + g() * 4, 110 + g() * 12, 1.6, 1.2, R('#6a7a3a', 5), { amb: .5 });
      for (const [ky, big] of v % 2 ? [[96, 1], [108, 0]] : [[90, 0]]) { const kx = C + lean * .35; p.ell(kx, ky, big ? 3.4 : 2.4, big ? 2.2 : 1.5, bk, { v: .22 }); p.ell(kx, ky, big ? 1.4 : .9, big ? 1.4 : .9, DK, { v: 0 }); p.line(kx - 4, ky - 1, kx, ky - 3, bk[1]); p.line(kx, ky - 3, kx + 4, ky - 1, bk[1]); } // Astnarbe
      const cl = []; for (let k = 0; k < 24; k++) { const a = k * 2.4 + g(), d = Math.sqrt((k + .5) / 24); cl.push([C + lean + Math.cos(a) * d * 35, 42 + Math.sin(a) * d * 31, 9 + g() * 6]); } cl.sort((a, b) => b[1] - a[1]);
      for (const [x, y, s] of cl) { const c = cols[g() < .7 ? 0 : 1], hb = (42 - y) / 31 * .1 - (x - C) / 35 * .06; for (let k = 0; k < s * 4.4; k++) { const a = g() * 6.283, d = Math.sqrt(g()), dx = Math.cos(a) * d, dy = Math.sin(a) * d; p.ell(x + dx * s, y + dy * s * .72, 1.5 + g() * 1.3, 1.1 + g() * .9, c, { v: .5 + hb - dy * .3 - dx * .12 + (g() - .5) * .26 }); } p.pid++; }
    }, 50); };
  S.shrub = (v = 1) => { const g = rng(v * 13 + 5); return sprite(40, 26, p => { // Unterholz: Farn, Hasel, Brombeere
    const c = R(['#5a7a34', '#a8703a', '#7a8a3a', '#8a4a34'][v % 4], 8); ground(p, 20, 23, 16, 3, 70);
    if (v % 2) { for (let k = 0; k < 11; k++) { const a = -Math.PI * (.08 + k / 10 * .84), L = 13 + g() * 6; for (let j = 2; j < L; j++) { const t = j / L, x = 20 + Math.cos(a) * j, y = 22 + Math.sin(a) * j + t * t * 7, q = (1 - t) * 3 + .6; for (let i = -q; i <= q; i++) if ((j + (i > 0)) % 2) p.set(x + i * Math.abs(Math.sin(a)), y + Math.abs(i) * .5, p.rv(c, .4 + t * .4 + (i < 0 ? .1 : -.08), x, y)); } } }
    else for (let k = 0; k < 90; k++) { const a = g() * 6.283, d = Math.sqrt(g()), dx = Math.cos(a) * d, dy = Math.sin(a) * d; p.ell(20 + dx * 15, 14 + dy * 8, 1.4 + g() * 1.4, 1.1 + g() * .8, c, { v: .5 - dy * .32 - dx * .1 + (g() - .5) * .3 }); if (g() < .06) p.set(20 + dx * 15, 14 + dy * 8, [190, 40, 50]); }
  }, 20); };
  S.stump = () => sprite(26, 20, p => { const wd = R('#c09a68', 8), bk = R('#5e4836', 7); ground(p, 13, 17, 11, 2.6); p.cap(6, 16, 2, 18, 2, 1, bk); p.cap(20, 16, 24, 18, 2, 1, bk); p.rect(4, 6, 18, 11, (i, j) => p.rv(bk, .3 + Math.sqrt(Math.max(0, 1 - ((i - 12.5) / 9.5) ** 2)) * .3 + (hash(i, 2, 3) - .5) * .3, i, j)); p.ell(13, 6, 9, 3.6, wd, { v: .8, rim: .3 }); p.ell(13, 6, 5.6, 2.2, wd, { v: .62 }); p.ell(13, 6, 3, 1.2, wd, { v: .8 }); p.line(13, 6, 20, 5, wd[2]); for (let k = 0; k < 6; k++) p.ell(5 + k * 1.5, 15 + (k % 2), 1.5, 1.1, R('#6a8a3a', 5)); }, 13);
  S.rock = (v = 1) => { const g = rng(v * 5 + 2); return sprite(36, 26, p => { const c = R('#84807e', 8); ground(p, 18, 23, 15, 3); for (const [x, y, a, b] of [[20, 14, 13, 9], [11, 17, 9, 6], [25, 18, 8, 5]]) p.ell(x, y, a, b, c, { amb: .25, sh: 1 }); for (let k = 0; k < 7; k++) { const x = 10 + g() * 16, y = 9 + g() * 9; p.line(x, y, x + (g() - .5) * 8, y + g() * 6, c[2]); } for (let k = 0; k < 22; k++) p.ell(8 + g() * 20, 7 + g() * 5 + Math.abs(k - 11) * .2, 2, 1.2, R('#6a7e38', 6), { amb: .45 }); }, 18); };

  /* ---------- Straßen- und Feldrand ---------- */
  S.wayCross = () => sprite(34, 86, p => { // Wegkreuz mit Blechdach, davor Astern im Blechtopf
    const wd = R('#6a5442', 8), fg = R('#d0b894', 6), g = rng(6); ground(p, 17, 83, 11, 2.8);
    p.rect(9, 77, 17, 6, (i, j) => p.rv(R('#8a8478', 6), j === 77 ? .85 : .42 + (i % 6 === 0 ? -.2 : 0), i, j));
    p.rect(15, 16, 5, 61, (i, j) => p.rv(wd, [.8, .6, .52, .4, .22][i - 15] + (hash(i, j >> 2, 3) - .5) * .14, i, j)); p.rect(4, 26, 27, 4, (i, j) => p.rv(wd, .75 - (j - 26) * .14 + (hash(i >> 2, j, 3) - .5) * .1, i, j)); p.line(17, 40, 18, 62, wd[1]);
    for (let k = 0; k <= 15; k++) for (const s of [-1, 1]) { const x = 17 + s * k, y = 5 + k * .75; p.rect(x, y, 1, 3, R('#7e7c84', 6)[s < 0 ? 4 : 2]); if (k % 3 === 0) p.set(x, y + 3, R('#7e7c84', 6)[1]); p.set(x, y + 1 + (k % 2), k % 5 === 0 ? [150, 80, 50] : null); }
    p.cap(8, 28, 16, 31, 1, 1.2, fg); p.cap(27, 28, 19, 31, 1.2, 1, fg); p.ell(17.5, 29, 2.3, 2.8, fg); p.rect(16, 27, 4, 1, [96, 66, 50]); p.cap(17.5, 32, 17.5, 41, 2.2, 1.6, fg); p.rect(15, 39, 5, 3, R('#c8c0ac', 4)[2]); p.cap(17.5, 42, 17, 51, 1.6, 1, fg); p.rect(16, 21, 4, 3, R('#e8e0c8', 4)[3]);
    p.rect(12, 70, 9, 8, (i, j) => p.rv(R('#9a9aa0', 6), .3 + Math.sin((i - 11) / 10 * Math.PI) * .5, i, j)); for (let k = 0; k < 15; k++) { const x = 9 + g() * 15, y = 62 + g() * 8; p.line(16, 71, x, y, R('#5a7a3a', 5)[2]); const c = R(['#9a6ac0', '#c87ab0', '#e0d8f0'][k % 3], 5); p.ell(x, y, 2, 1.8, c, { v: .7 }); p.set(x, y, [236, 196, 80]); }
  }, 17);
  S.sheaf = (v = 1) => { const g = rng(v * 9 + 2); return sprite(44, 46, p => { // Kornmandl: Garben gegeneinander gestellt, eine als Haube
    const st = R('#c8a450', 9); ground(p, 22, 43, 19, 3.4); const sheaf = (x0, y0, x1, y1, wA, wB) => { const n = 26; for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1, mx = (x0 + x1) / 2 + u * 2.4, my = (y0 + y1) / 2 - 3, c = st[Math.max(1, Math.min(8, 5 - u * 2 + (g() - .5) * 4 | 0))]; p.line(x0 + u * wA, y0 + g() * 3, mx, my, c); p.line(mx, my, x1 + u * wB, y1 - g() * 2, c); } p.rect((x0 + x1) / 2 - 3, (y0 + y1) / 2 - 4, 6, 2, R('#8a6a34', 5)[1]); p.pid++; };
    sheaf(10, 10, 6, 43, 5, 6); sheaf(33, 10, 38, 43, 5, 6); sheaf(16, 8, 15, 44, 5, 7); sheaf(28, 8, 29, 44, 5, 7); sheaf(22, 7, 22, 45, 6, 8);
    for (let k = 0; k < 90; k++) { const a = g() * Math.PI * 2, d = Math.sqrt(g()); const x = 22 + Math.cos(a) * d * 15, y = 9 + Math.sin(a) * d * 6; p.line(22, 3, x, y + 3, st[2 + g() * 6 | 0]); }
  }, 22); };
  P.fence = o => { // Schwartlingszaun, stellenweise gebrochen
    const w = o.w * T, wd = R('#82694e', 8), g = rng(o.x * 7 | 0 || 3); return mk(w, 24, (p, X, Y) => {
      const n = Math.round(w / 30); for (let k = 0; k < n; k++) for (const [y, th] of [[8, 3], [16, 3]]) { if (hash(k, y, o.x | 0) < .13) { p.line(X + k * 30, Y + y, X + k * 30 + 17, Y + 21, wd[3]); p.line(X + k * 30, Y + y + 1, X + k * 30 + 17, Y + 22, wd[1]); continue; } const s0 = (g() - .5) * 3, s1 = (g() - .5) * 3; for (let i = 0; i < 32 && k * 30 + i < w; i++) { const yy = Y + y + s0 + (s1 - s0) * i / 31; for (let q = 0; q < th; q++) p.set(X + k * 30 + i, yy + q, p.rv(wd, .75 - q * .22 + (hash(i >> 2, k + y, 2) - .5) * .15, i, q)); } }
      for (let k = 0; k <= n; k++) { const x = Math.min(X + k * 30, X + w - 4), h = 18 + g() * 5; p.rect(x, Y + 24 - h, 4, h, (i, j) => p.rv(wd, [.8, .6, .45, .22][i - x] + (hash(i, j >> 1, 3) - .5) * .1, i, j)); p.rect(x, Y + 24 - h, 4, 1, wd[7]); }
    });
  };
})();
