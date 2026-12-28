'use strict';
/* Karten-Baukasten für Außenorte: Boden aus einem Zeichenraster mit ausgefransten Übergängen,
   dazu die kleine Schilderschrift. Bahnhof, Zug und Wald stehen in art_station.js. */
(() => {
  const { T, ramp: R } = G, A = G.ART;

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
    w: { r: R('#4a6e72', 8), surf: 'grass', tex: 'water' },
    f: { r: R('#6e4c36', 8), surf: 'grass', tex: 'field' },
    o: { r: R('#b89a52', 8, .8, .75), surf: 'grass', tex: 'stubble' },
    e: { r: R('#9a7c58', 9, .85, .9), surf: 'gravel', tex: 'earth' },
    k: { r: R('#5e4232', 8), surf: 'grass', tex: 'soil' },
    n: { r: R('#5e5a3c', 8), dry: R('#745a3e', 8, .8, .8), surf: 'grass', tex: 'needles' },
  };
  MAT.y = { r: R('#565c62', 9, .9), surf: 'stone', tex: 'alt' }; // älteres Pflaster, siehe G.kyk in art_castle.js
  A.MAT = MAT;

  // geglättete Linie durch Punkte: liefert [x, z, Normale x, Normale z, Anteil 0..1]
  const curve = (pts, step) => {
    const out = [], P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
      const f = (q, t) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t * t * t);
      for (let k = 0; k < n; k++) { const t = k / n, x = f(0, t), z = f(1, t), dx = f(0, t + .01) - x, dz = f(1, t + .01) - z, l = Math.hypot(dx, dz) || 1; out.push([x, z, -dz / l, dx / l, (i + t) / (pts.length - 1)]); }
    }
    return out;
  };
  G.curve = curve;
  // Bodenarten als freie Formen: strokes = [{ ch, pts, w }] (Wege, Bach) oder [{ ch, box: [x, z, w, d] }] (Beete, Äcker)
  const strokeMap = (room, at) => {
    const { W, H, d } = room, K = new Uint8Array(W * H), J = new Float32Array(W * H), ox = room.sx(0), fy = room.sy(0);
    // Zeilen, in deren Nähe das Raster nur eine Bodenart kennt, brauchen keinen ausgefransten Rand
    const zeile = iz => { let c = at(0, iz); for (let ix = -4; ix < d.W + 4; ix++) if (at(ix, iz) !== c) return null; return c; }, eins = new Map(), z1 = iz => { if (!eins.has(iz)) eins.set(iz, zeile(iz)); return eins.get(iz); };
    for (let y = 0; y < H; y++) { const u = z1(Math.floor((y - fy - 8) / T)), glatt = u && u === z1(Math.floor((y - fy + 8) / T)) ? u.charCodeAt(0) : 0; for (let x = 0; x < W; x++) { const j = fbm(x / 11, y / 10, 3) - .5; J[y * W + x] = j; K[y * W + x] = glatt || at(Math.floor((x - ox + j * 16) / T), Math.floor((y - fy + (fbm(x / 9, y / 12, 5) - .5) * 14) / T)).charCodeAt(0); } }
    for (const s of d.strokes) {
      const c = s.ch.charCodeAt(0);
      if (s.box) { const [a, b, w, h] = s.box, x0 = room.sx(a), y0 = room.sy(b), x1 = x0 + w * T, y1 = y0 + h * T, e = s.rag ?? 8; for (let y = Math.max(0, y0 - e | 0); y < Math.min(H, y1 + e); y++) for (let x = Math.max(0, x0 - e | 0); x < Math.min(W, x1 + e); x++) { const j = J[y * W + x] * e * 2; if (x > x0 + j && x < x1 - j && y > y0 - j && y < y1 + j) K[y * W + x] = c; } continue; }
      if (s.poly) { // Vieleck mit ausgefranstem Rand
        const P = s.poly.map(([a, b]) => [room.sx(a), room.sy(b)]), e = s.rag ?? 8, xs = P.map(q => q[0]), ys = P.map(q => q[1]), n = P.length;
        for (let y = Math.max(0, Math.min(...ys) - e | 0); y < Math.min(H, Math.max(...ys) + e); y++) for (let x = Math.max(0, Math.min(...xs) - e | 0); x < Math.min(W, Math.max(...xs) + e); x++) { const j = J[y * W + x] * e * 2, X = x + j, Y = y + J[y * W + Math.max(0, x - 40)] * e * 2; let ins = false; for (let a = 0, b = n - 1; a < n; b = a++) if ((P[a][1] > Y) !== (P[b][1] > Y) && X < (P[b][0] - P[a][0]) * (Y - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) ins = !ins; if (ins) K[y * W + x] = c; }
        continue;
      }
      for (const [cx, cz, , , u] of curve(s.pts, .2)) { const r = (s.w2 ? s.w + (s.w2 - s.w) * u : s.w) * T / 2, X = room.sx(cx), Y = room.sy(cz), R2 = r + 7; for (let y = Math.max(0, Y - R2 | 0); y < Math.min(H, Y + R2); y++) for (let x = Math.max(0, X - R2 | 0); x < Math.min(W, X + R2); x++) { const i = y * W + x; if (K[i] !== c && Math.hypot(x - X, y - Y) < r + J[i] * 13) K[i] = c; } }
    }
    return K;
  };
  // Ufer: oben eine Erdkante mit überhängendem Gras, unten ein heller Saum; große Kiesel im Wasser
  const banks = (p, K, W, H, ruhig) => {
    const w = 119, er = R('#6a4e38', 7), gr = MAT.g.r, st = R('#9a948c', 7);
    for (let y = 8; y < H - 3; y++) for (let x = 2; x < W - 2; x++) {
      const i = y * W + x; if (K[i] !== w) continue;
      let up = 0; while (up < 7 && K[i - (up + 1) * W] === w) up++;
      if (up < 5) { p.set(x, y, up < 1 ? gr[2] : p.rv(er, .6 - up * .1 + (hash(x, y, 5) - .5) * .3, x, y)); if (up === 4) p.set(x, y, [26, 36, 56]); }
      else if (K[i - 2] !== w || K[i + 2] !== w) p.set(x, y, [36, 58, 74], 170);
      else if (K[i + W] !== w) p.set(x, y, [176, 206, 208], 150);
      if (up >= 6 && !ruhig && hash(x, y, 77) < (K[i - 7] !== w || K[i + 7] !== w ? .006 : .0007)) { p.ell(x, y, 2.4 + hash(x, y, 7) * 2, 1.7, st, { amb: .3 }); p.rect(x - 2, y + 2, 5, 1, [190, 214, 216], 150); }
    }
  };
  // Punkte im Wasser, auf denen später Glanzlichter treiben (dir: Fließrichtung je Abschnitt)
  const flowPts = (room, K) => { const { W, H, d } = room, out = [], g = G.rng(41), s = (d.strokes || []).find(q => q.ch === 'w' && q.pts && !q.still); if (!s) return out; const c = curve(s.pts, .25); for (let k = 0; k < c.length * 1.3; k++) out.push({ i: g() * c.length, o: (g() - .5) * s.w * T * .62, s: .5 + g() * .8, l: 2 + g() * 4 | 0 }); return { c, pts: out, back: s.back || [2, 2] }; };

  A.mapGround = room => {
    const d = room.d, { W, H } = room, ox = room.sx(0), fy = room.sy(0), M = d.map, rows = M.length, cols = M[0].length, pad = d.mapPad || {};
    const at = (ix, iz) => { if (iz < 0 && pad.n) return pad.n; if (iz >= rows && pad.s) return pad.s; if (ix < 0 && pad.w) return pad.w; if (ix >= cols && pad.e) return pad.e; return M[Math.max(0, Math.min(rows - 1, iz))][Math.max(0, Math.min(cols - 1, ix))]; };
    const horiz = (ix, iz) => at(ix - 1, iz) === at(ix, iz) || at(ix + 1, iz) === at(ix, iz);
    const p = new G.Pix(W, H), kind = d.strokes ? strokeMap(room, at) : null, ruhig = (d.strokes || []).find(s => s.ch === 'w' && s.still), FASS = R('#8c9486', 8, .7, .7), DACH = R('#5a5a66', 7, .8, .8);
    p.rect(0, 0, W, H, (x, y) => {
      const X = (x - ox) / T, Z = (y - fy) / T, ix = Math.floor(X), iz = Math.floor(Z);
      let ch = kind ? String.fromCharCode(kind[y * W + x]) : at(ix, iz);
      if (!kind && !MAT[ch].hard) { // ausgefranste Übergänge zwischen weichen Bodenarten
        const jx = (fbm(x / 11, y / 9, 3) - .5) * 14, jy = (fbm(x / 9, y / 11, 5) - .5) * 12, c2 = at(Math.floor((x - ox + jx) / T), Math.floor((y - fy + jy) / T));
        if (!MAT[c2].hard) ch = c2;
      }
      const m = MAT[ch], lx = x - ox - ix * T, lz = y - fy - iz * T;
      // Stirnseite eines erhöhten Belags (Bahnsteigkante)
      const up = kind ? ch : at(ix, iz - 1), um = MAT[up];
      if (um.raise && !m.raise && lz < um.raise) { const blkx = mod((x - ox) + (iz % 2) * 9, 18); return p.rv(um.r, .36 - lz * .03 + (blkx === 0 ? -.14 : 0) + (lz === 0 ? .32 : 0), x, y, .3); }
      if (um.raise && !m.raise && lz < um.raise + 3) return p.rv(m.r, .22 + (lz - um.raise) * .07, x, y, .5);
      const n = fbm(x / 7, y / 6, 1), h1 = hash(x, y, 9);
      switch (m.tex) {
        case 'grass': {
          const dry = fbm(x / 26, y / 22, 11), r = dry > .62 ? m.dry : m.r;
          let v = .5 + (n - .5) * .5 + (h1 < .1 ? .18 : h1 > .93 ? -.2 : 0) + (Math.sin(x * .9 + fbm(x / 9, y / 5, 31) * 9) > .8 ? .07 : 0);
          if (Z < 0) v -= Math.min(.26, -Z * .075); // unter den Bäumen wird es dunkel
          if (hash(x, y + 1, 9) < .1) v -= .14; // Schatten unter Halmen
          return p.rv(r, v, x, y, .6);
        }
        case 'dirt': {
          const hz = horiz(ix, iz), wob = (fbm((hz ? x : y) / 30, 2, 17) - .5) * .12, f = (hz ? lz : lx) / T + wob, rut = (f > .22 && f < .34) || (f > .66 && f < .78), lip = (f > .34 && f < .38) || (f > .78 && f < .82), pud = fbm(x / 21, y / 9, 41);
          const spur = Math.max(0, 1 - Math.abs(f - .28) / .13, 1 - Math.abs(f - .72) / .13) * .06 + (f > 0 && f < 1 ? 0 : -.2), nass = pud + spur - .765 + (hash(x, y, 13) - .5) * .02;
          if (nass > 0) { const tief = Math.min(1, nass / .09); return p.rv(R('#86908e', 9), .3 + tief * .22 + (fbm(x / 26, y / 7, 43) - .5) * .5 + (hash(x >> 2, y, 9) < .05 ? .22 : 0), x, y, .9); } // Pfützen in den Wagenspuren
          let v = .5 + (n - .5) * .4 + (rut ? -.2 - (hash(x >> 2, y, 3) < .3 ? .07 : 0) : 0) + (lip ? .14 : 0) + ((f > .38 && f < .62) ? .05 + (hash(x >> 2, y >> 1, 12) < .06 ? -.24 : 0) : 0);
          if (h1 < .05) v += .22; if (h1 > .96) v -= .2;
          if (fbm(x / 5, y / 5, 21) > .74) v -= .1; // Hufspuren
          if (nass > -.13) v -= .34 * (1 + nass / .13); // um eine Pfütze ist die Erde nass
          return p.rv(m.r, v, x, y, .5);
        }
        case 'slab': {
          const row = Math.floor(lz / 8), sx2 = mod(x - ox + (row % 2) * 8, 16), sz = lz % 8, id = hash(Math.floor((x - ox + (row % 2) * 8) / 16), iz * 3 + row, 4);
          let v = .6 + (id - .5) * .2 + (n - .5) * .16 + (h1 < .03 ? -.12 : 0); if (sx2 === 0 || sz === 0) { if (fbm(x / 12, y / 9, 51) > .57 && h1 < .8) return p.rv(MAT.g.r, .34 + h1 * .5, x, y, .5); v -= .26; } if (sx2 === 1 || sz === 1) v += .08; if (sx2 === 15 || sz === 7) v -= .06;
          if (id < .09) { const cr = Math.round(sz * 1.3 + Math.sin(sz * 1.7 + id * 90) * 2 + 3); if (sx2 === cr) v -= .26; else if (sx2 === cr + 1) v += .06; } // gesprungene Platte
          const wet = fbm(x / 26, y / 11, 61); if (wet > .73) { const e = wet - .73; return p.rv(R('#8296a8', 7), e < .012 ? .3 : .56 + Math.sin(y * 1.6) * .08 + ((x - y) % 23 < 3 ? .16 : 0), x, y, .4); } if (wet > .7) v -= .12;
          const up2 = at(ix, iz - 1); if (!MAT[up2].raise && lz < 2) v += .2; // helle Kante zum Gleis
          return p.rv(m.r, v, x, y, .3);
        }
        case 'earth': { // festgetretener Lehm mit Steinchen, Strohhalmen und Trittspuren
          // Pfützen: runder Umriss, der Himmel darin matt, ringsum nasse Erde, die langsam trocknet
          const wet = fbm(x / 34, y / 17, 61) + (hash(x, y, 13) - .5) * .008, nass = wet - .8; if (nass > 0) { const tief = Math.min(1, nass / .05); return p.rv(R('#87908e', 9), .26 + tief * .24 + (fbm(x / 24, y / 6, 43) - .5) * .5 + (hash(x >> 2, y, 9) < .04 ? .2 : 0), x, y, .9); }
          let v = .52 + (n - .5) * .42 + (fbm(x / 40, y / 28, 19) - .5) * .4 - Math.max(0, Math.min(1, (wet - .7) / .1)) * .34;
          if (h1 < .035) v += .26; else if (h1 > .97) v -= .22; if (hash(x >> 1, y, 27) < .02) return p.rv(R('#c8a862', 6), .7, x, y); if (hash(x + 1, y + 1, 9) < .035) v -= .12;
          return p.rv(m.r, v, x, y, .55);
        }
        case 'soil': { const rw = mod(y - fy + Math.sin(x * .03) * 1.5, 9); return p.rv(m.r, .34 + Math.sin(rw / 9 * Math.PI) * .36 + (n - .5) * .3 + (h1 < .06 ? .2 : h1 > .93 ? -.15 : 0), x, y, .45); }
        case 'alt': { const lo = fbm(x / 9, y / 8, 88); if (lo > .6) return p.rv(MAT.s.r, .5 + (n - .5) * .3 + (h1 < .14 ? .2 : 0), x, y, .5); return p.rv(m.r, G.kyk(x, y * 1.35) + (lo > .57 ? -.12 : 0), x, y, .4); }
        case 'acker': return G.acker(p, m, d.furrow || ((a, b) => b), X, Z, x, y, h1, n);
        case 'alm': return G.almboden(p, m, x, y, h1, n);
        case 'mine': return G.minenboden(p, m, d.oel || [], X, Z, x, y, h1, n);
        case 'fels': return G.felsboden(p, m, x, y, h1, n);
        case 'wald': return G.waldboden(p, m, X, Z, x, y, h1, n);
        case 'needles': { const dry = fbm(x / 20, y / 16, 11); let v = .4 + (n - .5) * .5 + (h1 < .1 ? .2 : h1 > .9 ? -.2 : 0); if (fbm(x / 15, y / 11, 43) > .6) return p.rv(MAT.t.r, v + .05, x, y, .6); return p.rv(dry > .55 ? m.dry : m.r, v, x, y, .6); }
        case 'ballast': return p.rv(m.r, .32 + h1 * .42 + (n - .5) * .2 - (hash(x - 1, y - 1, 9) > .8 ? .12 : 0), x, y, .2);
        case 'gravel': { let v = .55 + (n - .5) * .3; if (h1 < .14) v += .2; else if (h1 > .86) v -= .2; return p.rv(m.r, v, x, y, .5); }
        case 'cobble': { const cx = mod(x - ox + (Math.floor(lz / 5) % 2) * 3, 6), cz = lz % 5, e = Math.max(Math.abs(cx - 2.5) / 3, Math.abs(cz - 2) / 2.5); return p.rv(m.r, .68 - Math.max(0, e - .5) * .8 + (cx < 2 && cz < 2 ? .08 : 0) + (hash(Math.floor((x - ox + (Math.floor(lz / 5) % 2) * 3) / 6), Math.floor((y - fy) / 5), 2) - .5) * .14 + (n - .5) * .15, x, y, .3); }
        case 'water': if (ruhig) { // stehendes Wasser: waagrechte Bänder, darin das Schloss auf dem Kopf, ohne Turm
          const [cx, top] = ruhig.spiegel, q = Z - top, wob = Math.sin(y * .55) * 1.6 + Math.sin(y * .21 + 1) * 1.2, u = (X - cx) * T + wob, band = Math.sin(y * 1.25 + fbm(x / 24, y / 5, 402) * 6), v = .34 + (n - .5) * .12 + (band > .82 ? .12 : 0) + Math.max(0, .9 - q) * -.1;
          if (Math.abs(u) < 62 && q > .5 && hash(x >> 2, y, 71) > .12 && band < .9) { const yy = q * T - 12, g = Math.abs(u) < 13, dach = g ? 46 : 40; if (yy < dach) { const f = Math.abs(((u + 200) % 13) - 6.5) < 2.4 && (yy > 6 && yy < 15 || yy > 22 && yy < 32); return p.rv(FASS, f ? .14 : .47 + (g ? .08 : 0) + (n - .5) * .16 - (Math.abs(yy - 18.5) < 1 ? .14 : 0), x, y, .5); } const h = yy - dach; if (h < 17 - Math.max(0, Math.abs(u) - 48) * 1.2) return p.rv(DACH, .44 + (n - .5) * .2 - h * .008, x, y, .5); }
          return p.rv(m.r, v, x, y, .5);
        }
        { const st = fbm(x / 4 + Math.sin(y * .06) * 2, y / 26, 33), bed = fbm(x / 8, y / 8, 47); return p.rv(m.r, .36 + (n - .5) * .2 + Math.max(0, st - .56) * .7 - Math.max(0, .42 - st) * .5 + (bed > .64 ? .1 : 0) + (hash(x, y >> 2, 3) < .012 ? .4 : 0), x, y, .5); }
        case 'field': { const fur = Math.sin((y - fy) * 1.4 + Math.sin(x * .02) * 2); return p.rv(m.r, .45 + fur * .14 + (n - .5) * .25 + (h1 < .05 ? .2 : 0), x, y, .4); }
        case 'stubble': { const row = mod(y - fy + Math.sin(x * .013) * 6 | 0, 7), st = hash(x >> 1, Math.floor((y - fy + Math.sin(x * .013) * 6) / 7), 14); if (row < 3 && st < .55) return p.rv(m.r, [.95, .72, .5][row] - (x & 1) * .16, x, y, .3); if (row === 3) return p.rv(R('#7a5a3e', 8), .3 + h1 * .16, x, y, .4); return p.rv(R('#94703f', 8), .46 + (n - .5) * .4 + (h1 < .12 ? .26 : h1 > .93 ? -.2 : 0), x, y, .5); }
      }
      return [255, 0, 255];
    });
    if (kind) banks(p, kind, W, H, ruhig);
    // Karrenspuren entlang einer Linie
    for (const tr of d.tracks || []) { const er = MAT.e.r; for (const [x, z, nx, nz] of curve(tr, 1.5 / T)) for (const s of [-1, 1]) { const px = room.sx(x) + nx * s * 8, py = room.sy(z) + nz * s * 7, w = fbm(px / 13, py / 13, 23); if (w < .36) continue; for (let i = -2; i <= 2; i++) { const X = Math.round(px + nx * i), Y = Math.round(py + nz * i), q = kind ? String.fromCharCode(kind[Y * W + X] || 0) : ''; if (q === 'w') continue; p.set(X, Y, er[Math.abs(i) < 2 ? 2 + (hash(X, Y, 4) < .4 ? 1 : 0) : i < 0 ? 3 : 7], Math.abs(i) < 2 ? 170 : 90); } } }
    // Gleise: Schwellen und zwei Schienen
    const wd = R('#5a4436', 7), st = R('#8a8a90', 7);
    for (const [x0, x1, z] of d.rails || []) {
      const a = Math.round(room.sx(x0)), b = Math.round(room.sx(x1)), y0 = Math.round(room.sy(z));
      for (let x = a; x < b; x += 9) { const jit = hash(x, y0, 6) * 2 | 0; p.rect(x, y0 - 1 + jit, 5, 20, (i, j) => p.rv(wd, .55 - (j - y0) * .012 + (i === x ? .12 : 0) + (hash(i, j >> 1, 8) - .5) * .3, i, j, .4)); for (const q of [3, 14]) p.set(x + 1, y0 + q + 2, [150, 140, 140]); p.rect(x, y0 + 19 + jit, 5, 1, wd[0], 140); }
      for (const ry of [y0 + 3, y0 + 14]) { p.rect(a, ry - 1, b - a, 1, st[1], 150); p.rect(a, ry, b - a, 1, st[6]); p.rect(a, ry + 1, b - a, 1, st[3]); p.rect(a, ry + 2, b - a, 1, st[1]); p.rect(a, ry + 3, b - a, 1, [30, 24, 22], 120); }
    }
    // Laub, vom Wald herübergeweht: dicht an den Gleisen, spärlich zur Straße hin
    if (d.leaves) { const g = G.rng(9137), lc = [R('#c8702c', 7), R('#d8a040', 7), R('#a84c2a', 7), R('#8a7a34', 7)]; for (let k = 0; k < W * H / 60; k++) { const x = g() * W | 0, y = g() * H | 0, Z = (y - fy) / T; if (fbm(x / 21, y / 13, 71) - Math.max(0, Z) * .018 < .5 + g() * .1) continue; const c = lc[g() * 4 | 0], v = 2 + (g() * 4 | 0); p.set(x, y, c[v]); p.set(x + 1, y, c[v]); if (g() < .5) p.set(x + (g() * 2 | 0), y - 1, c[Math.min(6, v + 1)]); p.set(x + 1, y + 1, [54, 36, 44], 120); } }
    const kAt = (x, z) => kind ? String.fromCharCode(kind[Math.max(0, Math.min(H - 1, Math.round(room.sy(z)))) * W + Math.max(0, Math.min(W - 1, Math.round(room.sx(x))))]) : at(Math.floor(x), Math.floor(z));
    if (kind) { room.wet = (x, z) => kAt(x, z) === 'w' && !(d.dry || []).some(([a, b, w, h]) => x >= a && x <= a + w && z >= b && z <= b + h); room.flow = flowPts(room, kind);
      if (ruhig) { const g = G.rng(43), P = []; for (let k = 0; k < 9000 && P.length < 90; k++) { const x = g() * W | 0, y = g() * H | 0, L = 3 + g() * 8 | 0, w = 119; if (kind[y * W + x] !== w || kind[y * W + x + L] !== w || kind[Math.max(0, y - 7) * W + x] !== w || kind[Math.max(0, y - 7) * W + x + L] !== w) continue; P.push([x, y, L, g() * 6.28, .5 + g() * .9]); } room.schimmer = P; } }
    return { c: p.canvas(), surfAt: (x, z) => (d.dry || []).some(([a, b, w, h]) => x >= a && x <= a + w && z >= b && z <= b + h) ? 'boards' : MAT[kAt(x, z)].surf };
  };

  /* ---------- kleine Schrift für Schilder (3x5) ---------- */
  const FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111101101101', N: '110101101101101', O: '111101101101111', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', '0': '010101101101010', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100110101010', '7': '111001010010010', '8': '010101010101010', '9': '010101011001110', ' ': '000000000000000', '.': '000000000000010', ',': '000000000010100', ':': '000010000010000', '-': '000000111000000', "'": '010010000000000', '/': '001001010100100', '?': '110001010000010', Ł: '100110100100111', Ä: '101010101111101', Ö: '101010101101010', Ü: '101000101101111', Ó: '010111101101111' };
  const text = (p, s, x, y, col, sc = 1) => { for (const ch of s.toUpperCase()) { const g = FONT[ch] || FONT[' ']; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') p.rect(x + i * sc, y + j * sc, sc, sc, col); x += 4 * sc; } };
  G.PX.text = text;

})();
