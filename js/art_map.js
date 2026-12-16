'use strict';
/* Karten-Baukasten für Außenorte: Boden aus einem Zeichenraster mit ausgefransten Übergängen,
   dazu Bahnhof, Eisenbahn, Landstraße und Karpatenwald. */
(() => {
  const { T, VH, ramp: R, rng } = G, A = G.ART, S = G.SPRITES, P = G.PROP, { mk, sprite, blk, woodBlk, shadow, brass } = G.PX;

  /* ---------- Rauschen ---------- */
  const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, s = 0) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, s = 0) => vn(x, y, s) * .6 + vn(x * 2.1, y * 2.1, s + 7) * .3 + vn(x * 4.3, y * 4.3, s + 13) * .1;
  const mod = (a, n) => ((a % n) + n) % n;
  G.noise = { hash, vn, fbm, mod };

  /* ---------- Bodenarten ---------- */
  // Früherbst: das Gras noch grün, aber schon mit gelben Flecken
  const MAT = {
    g: { r: R('#6e8c3c', 9), dry: R('#a8964c', 8), surf: 'grass', tex: 'grass' },
    d: { r: R('#a8924a', 9), dry: R('#8a7a3e', 8), surf: 'grass', tex: 'grass' },
    t: { r: R('#4a6a34', 9), dry: R('#6a6a34', 8), surf: 'grass', tex: 'grass' },
    r: { r: R('#8a6c4c', 8), surf: 'gravel', tex: 'dirt' },
    p: { r: R('#b0a694', 8), surf: 'stone', tex: 'slab', hard: true, raise: 6 },
    b: { r: R('#7a7068', 8), surf: 'gravel', tex: 'ballast', hard: true },
    s: { r: R('#b4a282', 8), surf: 'gravel', tex: 'gravel' },
    c: { r: R('#aaa292', 8), surf: 'stone', tex: 'cobble', hard: true },
    w: { r: R('#3a6280', 8), surf: 'grass', tex: 'water' },
    f: { r: R('#6e4c36', 8), surf: 'grass', tex: 'field' },
    o: { r: R('#b89a52', 8, .8, .75), surf: 'grass', tex: 'stubble' },
  };
  A.MAT = MAT;

  A.mapGround = room => {
    const d = room.d, { W, H } = room, ox = room.sx(0), fy = room.sy(0), M = d.map, rows = M.length, cols = M[0].length, pad = d.mapPad || {};
    const at = (ix, iz) => { if (iz < 0 && pad.n) return pad.n; if (iz >= rows && pad.s) return pad.s; if (ix < 0 && pad.w) return pad.w; if (ix >= cols && pad.e) return pad.e; return M[Math.max(0, Math.min(rows - 1, iz))][Math.max(0, Math.min(cols - 1, ix))]; };
    const horiz = (ix, iz) => at(ix - 1, iz) === at(ix, iz) || at(ix + 1, iz) === at(ix, iz);
    const p = new G.Pix(W, H);
    p.rect(0, 0, W, H, (x, y) => {
      const X = (x - ox) / T, Z = (y - fy) / T, ix = Math.floor(X), iz = Math.floor(Z);
      let ch = at(ix, iz);
      if (!MAT[ch].hard) { // ausgefranste Übergänge zwischen weichen Bodenarten
        const jx = (fbm(x / 11, y / 9, 3) - .5) * 14, jy = (fbm(x / 9, y / 11, 5) - .5) * 12, c2 = at(Math.floor((x - ox + jx) / T), Math.floor((y - fy + jy) / T));
        if (!MAT[c2].hard) ch = c2;
      }
      const m = MAT[ch], lx = x - ox - ix * T, lz = y - fy - iz * T;
      // Stirnseite eines erhöhten Belags (Bahnsteigkante)
      const up = at(ix, iz - 1), um = MAT[up];
      if (um.raise && !m.raise && lz < um.raise) { const blkx = mod((x - ox) + (iz % 2) * 9, 18); return p.rv(um.r, .36 - lz * .03 + (blkx === 0 ? -.14 : 0) + (lz === 0 ? .32 : 0), x, y, .3); }
      if (um.raise && !m.raise && lz < um.raise + 3) return p.rv(m.r, .22 + (lz - um.raise) * .07, x, y, .5);
      const n = fbm(x / 7, y / 6, 1), h1 = hash(x, y, 9);
      switch (m.tex) {
        case 'grass': {
          const dry = fbm(x / 26, y / 22, 11), r = dry > .62 ? m.dry : m.r;
          let v = .5 + (n - .5) * .5 + (h1 < .1 ? .18 : h1 > .93 ? -.2 : 0);
          if (hash(x, y + 1, 9) < .1) v -= .14; // Schatten unter Halmen
          return p.rv(r, v, x, y, .6);
        }
        case 'dirt': {
          const hz = horiz(ix, iz), wob = (fbm((hz ? x : y) / 30, 2, 17) - .5) * .12, f = (hz ? lz : lx) / T + wob, rut = (f > .26 && f < .33) || (f > .67 && f < .74);
          let v = .5 + (n - .5) * .4 + (rut ? -.1 - (hash(x >> 2, y, 3) < .3 ? .05 : 0) : 0) + ((f > .36 && f < .64) ? .05 : 0);
          if (h1 < .05) v += .22; if (h1 > .96) v -= .2;
          if (fbm(x / 5, y / 5, 21) > .74) v -= .1; // Pfützenränder, Hufspuren
          return p.rv(m.r, v, x, y, .5);
        }
        case 'slab': {
          const row = Math.floor(lz / 8), sx2 = mod(x - ox + (row % 2) * 8, 16), sz = lz % 8, id = hash(Math.floor((x - ox + (row % 2) * 8) / 16), iz * 3 + row, 4);
          let v = .62 + (id - .5) * .14 + (n - .5) * .12; if (sx2 === 0 || sz === 0) v -= .2; if (sx2 === 1 || sz === 1) v += .06;
          const up2 = at(ix, iz - 1); if (!MAT[up2].raise && lz < 2) v += .2; // helle Kante zum Gleis
          return p.rv(m.r, v, x, y, .3);
        }
        case 'ballast': return p.rv(m.r, .32 + h1 * .42 + (n - .5) * .2 - (hash(x - 1, y - 1, 9) > .8 ? .12 : 0), x, y, .2);
        case 'gravel': { let v = .55 + (n - .5) * .3; if (h1 < .14) v += .2; else if (h1 > .86) v -= .2; return p.rv(m.r, v, x, y, .5); }
        case 'cobble': { const cx = mod(x - ox + (Math.floor(lz / 5) % 2) * 3, 6), cz = lz % 5, e = Math.max(Math.abs(cx - 2.5) / 3, Math.abs(cz - 2) / 2.5); return p.rv(m.r, .62 - Math.max(0, e - .6) * .5 + (hash(Math.floor((x - ox + (Math.floor(lz / 5) % 2) * 3) / 6), Math.floor((y - fy) / 5), 2) - .5) * .14 + (n - .5) * .15, x, y, .3); }
        case 'water': return p.rv(m.r, .45 + Math.sin(x * .3 + Math.sin(y * .7) * 2) * .06 + (n - .5) * .2 + (hash(x, y, 3) < .02 ? .4 : 0), x, y, .4);
        case 'field': { const fur = Math.sin((y - fy) * 1.4 + Math.sin(x * .02) * 2); return p.rv(m.r, .45 + fur * .14 + (n - .5) * .25 + (h1 < .05 ? .2 : 0), x, y, .4); }
        case 'stubble': { const fur = Math.sin((y - fy) * 1.6); return p.rv(m.r, .5 + fur * .08 + (h1 < .2 ? -.22 : h1 > .9 ? .15 : 0) + (n - .5) * .2, x, y, .4); }
      }
      return [255, 0, 255];
    });
    // Gleise: Schwellen und zwei Schienen
    const wd = R('#5a4436', 7), st = R('#8a8a90', 7);
    for (const [x0, x1, z] of d.rails || []) {
      const a = Math.round(room.sx(x0)), b = Math.round(room.sx(x1)), y0 = Math.round(room.sy(z));
      for (let x = a; x < b; x += 9) { const jit = hash(x, y0, 6) * 2 | 0; p.rect(x, y0 - 1 + jit, 5, 20, (i, j) => p.rv(wd, .55 - (j - y0) * .012 + (i === x ? .12 : 0) + (hash(i, j, 8) - .5) * .2, i, j, .4)); p.rect(x, y0 + 19 + jit, 5, 1, wd[0], 140); }
      for (const ry of [y0 + 3, y0 + 14]) { p.rect(a, ry - 1, b - a, 1, st[1], 150); p.rect(a, ry, b - a, 1, st[6]); p.rect(a, ry + 1, b - a, 1, st[3]); p.rect(a, ry + 2, b - a, 1, st[1]); p.rect(a, ry + 3, b - a, 1, [30, 24, 22], 120); }
    }
    return { c: p.canvas(), surfAt: (x, z) => MAT[at(Math.floor(x), Math.floor(z))].surf };
  };

  /* ---------- kleine Schrift für Schilder (3x5) ---------- */
  const FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111101101101', N: '110101101101101', O: '111101101101111', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', '0': '010101101101010', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100110101010', '7': '111001010010010', '8': '010101010101010', '9': '010101011001110', ' ': '000000000000000', '.': '000000000000010', ',': '000000000010100', ':': '000010000010000', '-': '000000111000000', "'": '010010000000000', '/': '001001010100100', '?': '110001010000010', Ł: '100110100100111', Ó: '010111101101111' };
  const text = (p, s, x, y, col, sc = 1) => { for (const ch of s.toUpperCase()) { const g = FONT[ch] || FONT[' ']; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') p.rect(x + i * sc, y + j * sc, sc, sc, col); x += 4 * sc; } };
  G.PX.text = text;

  /* ---------- Bahnhofsgebäude ---------- */
  // eingeschossig, ockergelb mit Ziegellisenen, Walmdach aus Schiefer, Uhr und Namensschild
  P.station = o => {
    const w = o.w * T, d = o.d * T, Hf = Math.round(3.3 * VH), roofH = 28, g = rng(31);
    const pl = R('#d0a04a', 8), br = R('#9a4a32', 8), cr = R('#ece2c8', 7), sl = R('#5e6070', 8), wd = R('#5a3a26', 7), gl = R('#3a4a58', 6), moss = R('#6a7a3a', 6);
    const r = mk(w + 12, d + roofH + Hf, (p, X0, Y) => {
      const X = X0 + 6, fy = Y + d + roofH, top = fy - d - 18;
      // Dach
      p.poly([[X - 6, fy], [X + w + 6, fy], [X + w - 30, top], [X + 30, top]], sl, { sh: (x, y, u, t) => { const row = Math.floor((y - top) / 4), tl = Math.floor((x + (row % 2) * 3) / 6); return .32 + t * .38 + ((y - top) % 4 === 0 ? -.14 : 0) + (hash(tl, row, 3) - .5) * .12; }, rim: .15 });
      p.poly([[X - 6, fy], [X + 30, top], [X + 24, top], [X - 10, fy]], sl, { v: .2 });
      for (let k = 0; k < 14; k++) { const t2 = .5 + g() * .45, y = top + t2 * (fy - top), x = X + 30 + g() * (w - 60); p.ell(x, y, 2 + g() * 2.5, 1 + g(), moss, { amb: .5, bias: -.1 }); }
      for (let x = X + 30; x < X + w - 30; x += 3) p.set(x, top, sl[6]);
      // Schornstein
      for (const cx of [X + w * .3 | 0, X + w * .72 | 0]) { p.rect(cx, top - 20, 10, 30, (i, j) => p.rv(br, .5 + (i === cx ? .2 : i === cx + 9 ? -.2 : 0) + (j % 4 === 0 ? -.15 : 0), i, j)); p.rect(cx - 2, top - 22, 14, 3, (i, j) => p.rv(R('#5a5450', 6), .7 - (j - top + 22) * .2, i, j)); }
      // Traufe
      p.rect(X - 6, fy - 1, w + 12, 3, (i, j) => p.rv(wd, [.75, .5, .25][j - fy + 1], i, j));
      for (let x = X - 4; x < X + w + 4; x += 6) p.rect(x, fy + 2, 2, 3, wd[2]);
      // Fassade
      p.rect(X, fy + 2, w, Hf - 2, (i, j) => p.rv(pl, .56 + Math.sin(i * 1.7 + j * 2.3) * .015 + (g() - .5) * .05, i, j, .3));
      for (let k = 0; k < 30; k++) { const x = X + g() * w, y = fy + 10 + g() * (Hf - 30); p.ell(x, y, 3 + g() * 6, 2 + g() * 4, pl, { v: .44 + g() * .1, alpha: 60 }); }
      // Wasserflecken unter der Traufe, Rost unter den Fenstern: das Gebäude ist schlecht gepflegt
      for (let x = X + 4; x < X + w - 4; x += 3 + (g() * 9 | 0)) { const L = 4 + g() * 14; for (let j = 0; j < L; j++) p.set(x + (g() < .2 ? 1 : 0), fy + 6 + j, G.shade(pl[3], .92), 90); }
      for (let j = 0; j < 5; j++) p.rect(X, fy + 2 + j, w, 1, [60, 40, 40], 70 - j * 13);
      // Lisenen aus Ziegeln
      const pil = [X, X + w - 10, ...(o.pil || []).map(t => X + t * T - 5)];
      for (const px of pil) p.rect(px, fy + 5, 10, Hf - 14, (i, j) => p.rv(br, .55 + ((j - fy) % 5 === 0 ? -.2 : 0) + (((i - px) + ((j - fy) / 5 | 0) % 2 * 3) % 6 === 0 ? -.12 : 0) + (i === px ? .12 : 0), i, j, .3));
      // Gesims
      p.rect(X - 2, fy + 5, w + 4, 3, (i, j) => p.rv(cr, [.9, .7, .4][j - fy - 5], i, j));
      // Sockel
      p.rect(X - 1, fy + Hf - 12, w + 2, 12, (i, j) => p.rv(R('#8a8478', 7), .48 + ((i + ((j - fy) / 6 | 0) * 7) % 14 === 0 ? -.2 : 0) + ((j - fy - Hf + 12) % 6 === 0 ? -.15 : 0) + (g() - .5) * .08, i, j));
      // Fenster mit Segmentbogen
      const win = (cx) => {
        const x = cx - 9, y = fy + 18;
        p.rect(x - 2, y - 2, 22, 34, (i, j) => p.rv(cr, .72 - (j - y) * .004, i, j));
        p.ell(cx + 1, y + 1, 11, 5, cr, { v: .8, clip: (q, r2) => r2 < y + 1 });
        p.rect(x, y, 18, 28, (i, j) => p.rv(gl, .3 + (i - j > x - y - 6 && i - j < x - y ? .3 : 0) + (j - y) * .004, i, j));
        p.rect(x, y + 12, 18, 2, wd[4]); p.rect(cx, y, 2, 28, wd[4]); p.rect(x, y, 18, 1, wd[2]);
        p.rect(x - 3, y + 28, 24, 3, (i, j) => p.rv(cr, [.9, .6, .3][j - y - 28], i, j));
        for (let j = 0; j < 7; j++) p.set(x + 2 + (j % 3), y + 31 + j, [110, 70, 40], 120 - j * 14); // Rostspur
      };
      for (const t of o.win || []) win(X + t * T);
      // Tür mit Oberlicht und Vordach
      const dx = X + o.door * T - 13, dy = fy + 14;
      p.rect(dx - 3, dy - 3, 32, Hf - 22, (i, j) => p.rv(cr, .7, i, j));
      p.ell(dx + 13, dy, 13, 6, R('#3a4a58', 6), { v: .45, clip: (q, r2) => r2 < dy });
      p.rect(dx, dy, 26, Hf - 27, (i, j) => p.rv(wd, .42 + ((i - dx) % 13 === 0 ? -.2 : 0) + ((j - dy) % 16 < 2 ? .12 : 0), i, j));
      p.rect(dx + 12, dy, 2, Hf - 27, wd[1]); p.set(dx + 10, dy + 30, brass[5]); p.set(dx + 15, dy + 30, brass[5]);
      p.poly([[dx - 8, dy - 12], [dx + 34, dy - 12], [dx + 30, dy - 4], [dx - 4, dy - 4]], R('#4a4a52', 6), { sh: (x, y, u, t) => .55 - t * .25 });
      // Namensschild unter der Traufe
      const nm = o.name || 'TURZANY', sw = nm.length * 8 + 10, sx2 = X + o.door * T - sw / 2 | 0, sy2 = fy + 7;
      p.rect(sx2, sy2, sw, 14, (i, j) => p.rv(R('#ece6d4', 6), .8 - (j === sy2 || j === sy2 + 13 ? .4 : 0), i, j)); text(p, nm, sx2 + 6, sy2 + 2, [30, 34, 60], 2);
      // Uhr über dem Schild, in Giebelhöhe
      const ccx = X + o.door * T, ccy = top + 22;
      p.ell(ccx, ccy, 9, 9, R('#3a3430', 5), { flat: true }); p.ell(ccx, ccy, 7.5, 7.5, R('#f2eedc', 5), { v: .85 });
      for (let k = 0; k < 12; k++) p.set(ccx + Math.cos(k * .5236) * 6.5, ccy + Math.sin(k * .5236) * 6.5, [40, 36, 40]);
      // die Uhr steht: Viertel vor zwölf
      p.line(ccx, ccy, ccx, ccy - 6, [30, 26, 30]); p.line(ccx, ccy, ccx - 4, ccy, [30, 26, 30]);
      // Glocke am Giebel
      if (o.bell) { const bx = X + w - 24, by = fy + 16; p.rect(bx, by - 4, 8, 2, wd[3]); p.ell(bx + 4, by + 2, 4, 4.5, brass, { spec: 1, clip: (q, r2) => r2 < by + 5 }); p.rect(bx, by + 5, 9, 1, brass[2]); }
    }, 2, 0);
    r.oy = 2; r.ox = 8; return r;
  };

  /* ---------- Eisenbahn (Seitenansicht, Fahrtrichtung West) ---------- */
  P.loco = o => {
    const w = o.w * T, d = o.d * T, Hh = 82, bk = R('#2a2a30', 8), rd = R('#9a2a24', 7), ms = R('#c89a3a', 7), g = rng(3);
    const r = mk(w, d + Hh, (p, X, Y) => {
      const base = Y + Hh + d - 6;
      shadow(p, X + 4, base - 4, w - 8, 10, 90);
      // Räder
      const wheel = (cx, cy, rr) => { p.ell(cx, cy, rr, rr, rd, { rim: .15 }); p.ell(cx, cy, rr - 2.5, rr - 2.5, R('#5a1a18', 5), { v: .4 }); for (let a = 0; a < 6.28; a += .45) p.line(cx, cy, cx + Math.cos(a) * (rr - 2), cy + Math.sin(a) * (rr - 2), rd[4]); p.ell(cx, cy, 2.4, 2.4, ms, { spec: 1 }); };
      wheel(X + 16, base - 8, 7); for (const k of [0, 1, 2]) wheel(X + 40 + k * 22, base - 11, 10);
      p.rect(X + 34, base - 13, 52, 3, (i, j) => p.rv(R('#9a9aa0', 6), .65 - (j - base + 13) * .15, i, j)); // Kuppelstange
      // Rahmen und Pufferbohle
      p.rect(X + 2, base - 24, w - 10, 6, (i, j) => p.rv(rd, .5 - (j - base + 24) * .05, i, j));
      p.rect(X - 2, base - 30, 6, 14, (i, j) => p.rv(rd, .55, i, j)); for (const by of [base - 27, base - 20]) p.ell(X - 3, by, 2, 2.4, R('#9a9aa0', 5), { spec: 1 });
      // Kessel
      p.rect(X + 6, base - 52, w * .62, 28, (i, j) => { const u = (j - (base - 38)) / 14; return p.rv(bk, .42 + Math.sqrt(Math.max(0, 1 - u * u)) * .3 - u * .12 + ((i - X) % 24 === 0 ? -.12 : 0), i, j); });
      for (const bx of [X + 26, X + 50, X + 74]) p.rect(bx, base - 52, 2, 28, ms[4]);
      p.ell(X + 7, base - 38, 4, 14, bk, { rim: .15 }); p.ell(X + 7, base - 38, 2, 7, R('#4a4a52', 5));
      // Funkenfänger-Schlot (Holzfeuerung)
      p.poly([[X + 14, base - 52], [X + 22, base - 52], [X + 28, base - 76], [X + 8, base - 76]], bk, { sh: 'cyl', rim: .15 }); p.ell(X + 18, base - 76, 10, 3, bk, { v: .6 }); p.ell(X + 18, base - 76, 7, 2, R('#1a1416', 4), { v: .2 });
      // Dom und Sandkasten
      p.ell(X + 48, base - 54, 7, 7, bk, { rim: .15, spec: .6, clip: (q, r2) => r2 < base - 50 }); p.rect(X + 44, base - 60, 8, 8, (i, j) => p.rv(ms, .6, i, j)); p.ell(X + 48, base - 60, 4, 1.5, ms, { v: .8 });
      p.ell(X + 70, base - 54, 6, 5, bk, { rim: .15, clip: (q, r2) => r2 < base - 51 });
      // Führerhaus
      const cx0 = X + w * .62 + 6, cw = w * .3;
      p.rect(cx0, base - 70, cw, 46, (i, j) => p.rv(bk, .46 - (j - base + 70) * .003 + (i === cx0 ? .12 : 0), i, j));
      p.rect(cx0 + 6, base - 64, cw - 12, 14, (i, j) => p.rv(R('#c8a050', 6), .55 + (j - base + 64) * .02, i, j)); // erleuchtetes Fenster
      p.rect(cx0 - 3, base - 74, cw + 6, 5, (i, j) => p.rv(bk, .6 - (j - base + 74) * .1, i, j));
      p.rect(cx0 + 4, base - 40, cw - 8, 10, (i, j) => p.rv(rd, .45, i, j)); text(p, '310', cx0 + cw / 2 - 6 | 0, base - 38, [230, 200, 120]);
      // Pfeife und Laterne
      p.rect(X + 60, base - 60, 2, 8, ms[5]); p.ell(X + 4, base - 50, 3, 3.5, R('#e8d090', 5), { spec: 1 });
      // Ruß
      for (let k = 0; k < 60; k++) p.set(X + 6 + g() * w * .6, base - 50 + g() * 26, [20, 18, 22], 80);
    });
    r.smoke = [{ x: 2 + 18, y: 2 + d + Hh - 6 - 78 }]; r.steamPuff = true; return r;
  };
  P.coach = o => {
    const w = o.w * T, d = o.d * T, Hh = 66, gr = R(o.c || '#3a5a46', 8), rf = R('#4a4448', 7), ms = R('#c89a3a', 7), gl = R('#2e3a46', 6);
    return mk(w, d + Hh, (p, X, Y) => {
      const base = Y + Hh + d - 6;
      shadow(p, X + 4, base - 4, w - 8, 10, 90);
      for (const cx of [X + 22, X + 40, X + w - 40, X + w - 22]) { const wr = R('#5a2a26', 6); p.ell(cx, base - 7, 7, 7, wr, { rim: .2, v: .3 }); p.ell(cx, base - 7, 5, 5, R('#2a2024', 4), { v: .4 }); for (let a = 0; a < 6.28; a += .63) p.line(cx, base - 7, cx + Math.cos(a) * 5, base - 7 + Math.sin(a) * 5, wr[4]); p.ell(cx, base - 7, 1.6, 1.6, R('#8a8a90', 4), { spec: 1 }); }
      p.rect(X + 6, base - 18, w - 12, 5, (i, j) => p.rv(R('#2a2a2e', 6), .5, i, j));
      for (const bx of [X - 1, X + w - 5]) { p.rect(bx, base - 26, 6, 10, (i, j) => p.rv(R('#2a2a2e', 6), .5, i, j)); p.ell(bx + (bx < X + 5 ? 0 : 6), base - 21, 2, 2.4, R('#9a9aa0', 5), { spec: 1 }); }
      // Kasten mit Profilleisten
      p.rect(X + 2, base - 58, w - 4, 42, (i, j) => p.rv(gr, .5 + ((j - base + 58) < 2 ? .15 : 0) - (j - base + 58) * .004 + (((i - X) % 24) === 0 ? -.12 : 0), i, j));
      p.rect(X + 2, base - 32, w - 4, 1, ms[4]); p.rect(X + 2, base - 46, w - 4, 1, gr[2]);
      // Fenster und Türen im Wechsel
      for (let k = 0; k * 24 + 10 < w - 10; k++) {
        const x = X + 8 + k * 24;
        if (k % 3 === 1) { p.rect(x, base - 54, 12, 36, (i, j) => p.rv(gr, .38 + (i === x ? .1 : 0), i, j)); p.rect(x + 2, base - 52, 8, 10, (i, j) => p.rv(gl, .35 + (i - j > x - base + 48 ? .2 : 0), i, j)); p.set(x + 10, base - 34, ms[6]); if (o.open === k) { p.rect(x, base - 54, 12, 36, [24, 20, 22]); p.rect(x + 1, base - 20, 10, 3, R('#6a6a70', 5)[3]); } }
        else { p.rect(x - 2, base - 54, 18, 16, (i, j) => p.rv(gl, .32 + (i - j > x - base + 44 && i - j < x - base + 50 ? .28 : 0), i, j)); p.rect(x - 2, base - 54, 18, 1, ms[3]); p.rect(x - 2, base - 38, 18, 1, ms[3]); if (k % 3 === 0) p.rect(x, base - 53, 4, 14, R('#c8a878', 5)[3]); }
      }
      // Klasse
      text(p, o.cls || 'II', X + w / 2 - 4 | 0, base - 29, [220, 190, 110], 1);
      // Dach mit Laternenaufsätzen
      p.poly([[X, base - 58], [X + w, base - 58], [X + w - 6, base - 66], [X + 6, base - 66]], rf, { sh: (x, y, u, t) => .3 + (1 - t) * .4 });
      for (let x = X + 20; x < X + w - 10; x += 36) { p.rect(x, base - 70, 6, 5, (i, j) => p.rv(rf, .5, i, j)); p.ell(x + 3, base - 70, 3, 1.4, rf, { v: .7 }); }
    });
  };

  /* ---------- Requisiten am Bahnhof ---------- */
  S.lampPost = () => sprite(16, 74, p => {
    const ir = R('#2e3a3a', 7); p.ell(8, 71, 5, 2, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    p.cap(8, 70, 8, 14, 1.4, 1.1, ir); p.rect(5, 64, 6, 6, (i, j) => p.rv(ir, .5, i, j)); p.cap(8, 16, 13, 12, .8, .8, ir);
    p.poly([[3, 4], [13, 4], [12, 14], [4, 14]], R('#d8c490', 5), { v: .7 }); p.poly([[2, 2], [14, 2], [8, -2]], ir, { v: .5 }); p.rect(4, 4, 8, 1, ir[3]); p.rect(7, 4, 2, 10, ir[2]);
  }, 8);
  S.bellPost = () => sprite(20, 60, p => { // Läutewerk
    const ir = R('#3a4a44', 7); p.ell(10, 57, 7, 2.5, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    p.rect(6, 30, 8, 27, (i, j) => p.rv(ir, .5 + (i === 6 ? .15 : 0), i, j)); p.rect(5, 28, 10, 3, ir[4]); p.cap(10, 28, 10, 12, 1, 1, ir);
    p.ell(10, 9, 6, 6, brass, { spec: 1.2, clip: (x, y) => y < 13 }); p.rect(4, 12, 13, 2, brass[2]); p.ell(10, 2, 1.5, 1.5, brass);
  }, 10);
  S.waterCrane = () => sprite(40, 70, p => {
    const ir = R('#2e3a46', 7); p.ell(12, 67, 8, 2.5, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    p.rect(7, 18, 10, 49, (i, j) => p.rv(ir, .32 + Math.sqrt(Math.max(0, 1 - ((i - 12) / 5) ** 2)) * .32, i, j)); p.rect(5, 60, 14, 7, ir[3]);
    p.cap(12, 18, 36, 16, 3, 2.5, ir); p.cap(36, 16, 37, 28, 2.4, 2, R('#4a3a30', 6)); p.ell(12, 18, 5, 3, ir, { v: .7 });
    p.cap(4, 40, 4, 30, .8, .8, R('#8a8a90', 5)); p.ell(4, 29, 2, 2, R('#b84030', 5));
  }, 12);
  S.telegraph = () => sprite(26, 96, p => {
    const wd = R('#6a5240', 7); p.ell(13, 93, 6, 2, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    p.cap(13, 92, 13, 6, 1.8, 1.4, wd); for (const y of [12, 20]) { p.rect(3, y, 20, 2, wd[3]); for (const x of [4, 9, 17, 22]) p.ell(x, y - 2, 1.2, 1.6, R('#e8ecf0', 4), { spec: 1 }); }
  }, 13);
  S.bench2 = () => sprite(46, 30, p => {
    const wd = R('#7a5a3c', 8), ir = R('#2e3030', 6); p.ell(23, 27, 21, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    for (const x of [5, 40]) { p.cap(x, 27, x, 4, 1.1, 1.1, ir); p.cap(x, 16, x + 3, 27, 1, 1, ir); }
    for (let k = 0; k < 2; k++) p.rect(2, 4 + k * 5, 42, 3, (i, j) => p.rv(wd, .6 - (j - 4 - k * 5) * .12, i, j));
    for (let k = 0; k < 3; k++) p.rect(1, 15 + k * 3, 44, 2, (i, j) => p.rv(wd, .72 - k * .08 + (hash(i, k, 2) < .1 ? -.2 : 0), i, j));
    // eingeritzt
    p.set(14, 6, wd[1]); p.set(15, 7, wd[1]); p.set(16, 6, wd[1]); p.set(15, 5, wd[1]); p.set(15, 8, wd[1]);
  }, 23);
  S.basket = () => sprite(18, 16, p => { const wk = R('#a8803e', 7); p.ell(9, 10, 8, 5, wk, { rim: .15 }); for (let x = 2; x < 17; x += 2) p.rect(x, 6, 1, 9, wk[2], 120); p.ell(9, 6, 7, 2.4, R('#e0d8c0', 5), { v: .7 }); p.ell(6, 5, 2.4, 2, R('#c84a3a', 5), { spec: .8 }); p.ell(11, 5, 2.4, 2, R('#d8a040', 5), { spec: .8 }); p.cap(2, 7, 9, 0, .6, .6, wk); p.cap(16, 7, 9, 0, .6, .6, wk); }, 9);
  S.trunk2 = () => sprite(34, 28, p => { const le = R('#5a3a2a', 8); p.ell(17, 25, 15, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 }); blk(p, 2, 6, 30, 6, 14, le); p.ell(17, 6, 15, 3, le, { v: .7, clip: (x, y) => y < 7 }); for (const x of [6, 26]) p.rect(x, 6, 2, 20, brass[3]); p.rect(15, 13, 4, 3, brass[5]); p.rect(9, 16, 10, 5, R('#e8e0c8', 4)[3]); }, 17);
  P.timber = o => { // Holzstapel: geschälte Fichtenstämme längs gestapelt, Stirnseiten links, mit Gebotszettel
    const w = o.w * T, d = o.d * T, h = 22, wd = R('#c8a878', 8), bk = R('#7a5a3a', 7), g = rng(9);
    return mk(w + 6, d + h, (p, X, Y) => {
      shadow(p, X, Y + d + h - 8, w, 10, 80);
      const rows = Math.floor((d + h) / 6);
      for (let k = 0; k < rows; k++) { // jede Reihe ein Stamm von der Seite, oben die hinteren
        const y = Y + k * 6, x0 = X + 3 + (g() * 4 | 0), x1 = X + w - (g() * 5 | 0);
        p.rect(x0, y, x1 - x0, 6, (i, j) => p.rv(wd, .16 + Math.sin((j - y + .5) / 6 * Math.PI) * .62 - (k < rows - 3 ? .08 : 0) + (hash(i >> 1, k, 4) < .05 ? -.2 : 0), i, j, .3)); p.rect(x0, y + 6, x1 - x0, 1, [50, 34, 24]);
        for (let n = 0; n < 3; n++) { const bx = x0 + g() * (x1 - x0 - 6); p.rect(bx | 0, y + 2 + (g() * 3 | 0), 3 + (g() * 5 | 0), 1, bk[2]); }
        p.ell(x0, y + 3.5, 3, 3.6, wd, { v: .86, rim: .25 }); p.ell(x0, y + 3.5, 1.5, 1.8, wd, { v: .62 }); p.set(x0, y + 3, wd[2]);
      }
      const nx = X + w * .58 | 0, ny = Y + d + 4; p.rect(nx, ny, 7, 8, (i, j) => p.rv(R('#f2eedc', 4), .82, i, j)); p.rect(nx + 1, ny + 2, 5, 1, [60, 50, 60]); p.rect(nx + 1, ny + 4, 4, 1, [60, 50, 60]); p.set(nx + 3, ny, [90, 80, 80]);
    });
  };
  // Leiterwagen mit Pferd (nach Westen), Kutscherbank
  S.wagon = () => sprite(124, 62, p => {
    const wd = R('#7a5a3a', 8), hr = R('#6a4a32', 8), mn = R('#2a2220', 6);
    p.ell(64, 58, 58, 4, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    const wheel = (cx, cy, r) => { for (let a = 0; a < 6.28; a += .02) { p.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r, wd[1]); p.set(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), wd[3]); } for (let a = 0; a < 6.28; a += .52) p.line(cx, cy, cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), wd[4]); p.ell(cx, cy, 2, 2, wd, { spec: .6 }); };
    // Pferd
    p.cap(18, 42, 16, 56, 2, 1.6, hr); p.cap(24, 42, 26, 56, 2, 1.6, R('#4a3222', 6)); p.cap(42, 42, 40, 56, 2, 1.6, hr); p.cap(46, 42, 48, 56, 2, 1.6, R('#4a3222', 6));
    p.ell(32, 36, 17, 9, hr, { rim: .15, spec: .3 }); p.cap(18, 32, 8, 18, 5, 3.6, hr); p.ell(6, 20, 5, 3.6, hr, { rim: .15 }); p.ell(3, 22, 2.4, 2, R('#3a2a22', 5));
    p.poly([[10, 14], [12, 8], [13, 15]], hr); p.set(7, 18, [20, 16, 16]);
    for (let k = 0; k < 9; k++) p.line(14 + k * 1.2, 16 + k * 1.8, 17 + k * 1.2, 15 + k * 1.8, mn[2]);
    p.cap(48, 34, 52, 48, 1.4, 1, mn); // Schweif
    p.rect(20, 27, 6, 18, (i, j) => p.rv(R('#3a2a22', 6), .4, i, j)); // Kummet
    // Deichsel und Wagen
    p.line(24, 38, 60, 40, wd[3]);
    p.poly([[56, 28], [122, 28], [120, 42], [58, 42]], wd, { sh: (x, y, u, t) => .5 - t * .2 + ((x % 7) === 0 ? -.12 : 0), rim: .12 });
    for (let x = 58; x < 120; x += 6) p.rect(x, 22, 1, 8, wd[2]); p.rect(56, 22, 66, 2, wd[4]);
    p.rect(60, 18, 14, 4, (i, j) => p.rv(R('#3a3a30', 6), .5, i, j)); // Kutscherbank mit Decke
    p.ell(98, 24, 9, 4, R('#8a7a52', 6), { rim: .1 }); p.ell(108, 25, 6, 3, R('#6a5a3e', 6)); // Heu und Sack
    wheel(70, 48, 9); wheel(112, 47, 10);
  }, 64);

  /* ---------- Wald und Berge ---------- */
  S.fir = (v = 1) => { const g = rng(v * 11 + 3), hgt = 96 + (v % 3) * 18; return sprite(54, hgt, p => {
    const nd = R(v % 2 ? '#2e4a34' : '#34503a', 8), bk = R('#4a3a30', 5);
    p.ell(27, hgt - 3, 18, 4, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 70 }); p.cap(27, hgt - 2, 27, hgt - 22, 2, 1.6, bk);
    for (let k = 0; k < 9; k++) { const y = 6 + k * (hgt - 26) / 9, wdt = 4 + k * 2.4; for (let i = 0; i < 26; i++) { const t = g(), x = 27 + (g() - .5) * 2 * wdt, yy = y + t * 10 + Math.abs(x - 27) * .25; p.ell(x, yy, 2 + g() * 1.6, 1.4 + g() * .8, nd, { amb: .4, bias: (x < 27 ? .08 : -.12) + (k < 2 ? .06 : 0) }); } }
    p.ell(27, 4, 1.6, 3, nd);
  }, 27); };
  S.beech = (v = 1) => { const g = rng(v * 7 + 1); return sprite(80, 120, p => { // Herbstbuche: rostrot und gelb
    const lf = R(['#c8782e', '#b85a2a', '#d8a040'][v % 3], 9), bk = R('#8a8478', 6);
    p.ell(40, 116, 22, 5, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 70 }); p.cap(40, 116, 40, 50, 3.4, 2.4, bk); p.cap(40, 70, 26, 48, 1.4, 1, bk); p.cap(40, 64, 56, 44, 1.4, 1, bk);
    for (let k = 0; k < 300; k++) { const a = g() * 6.28, d = Math.sqrt(g()), x = 40 + Math.cos(a) * d * 36, y = 46 + Math.sin(a) * d * 38; p.ell(x, y, 2.4 + g() * 1.6, 2 + g(), lf, { amb: .35, bias: -d * .12 + (y < 36 ? .1 : -.05) + (g() < .1 ? -.2 : 0) }); }
  }, 40); };
  S.wayCross = () => sprite(30, 80, p => { // Wegkreuz mit Blechdach
    const wd = R('#5a4636', 7); p.ell(15, 77, 8, 2.5, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    p.rect(13, 14, 4, 63, (i, j) => p.rv(wd, .5 + (i === 13 ? .15 : 0), i, j)); p.rect(4, 24, 22, 3, (i, j) => p.rv(wd, .55, i, j));
    p.poly([[2, 14], [28, 14], [15, 4]], R('#7a7a80', 6), { sh: (x, y, u, t) => .45 + t * .3 }); p.ell(15, 30, 2.4, 3, R('#d8c4a0', 5)); p.rect(14, 33, 2, 12, R('#d8c4a0', 5)[3]);
    p.rect(9, 64, 12, 8, (i, j) => p.rv(R('#e8e0c8', 4), .6, i, j)); p.ell(12, 66, 1.5, 1.5, R('#c84a5a', 4)); p.ell(17, 67, 1.5, 1.5, R('#d8b040', 4));
  }, 15);
})();
