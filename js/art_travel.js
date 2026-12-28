'use strict';
/* Innenräume des Prologs: Kanzlei im Palais, Abteil zweiter Klasse mit vorbeiziehender Landschaft, Wartesaal in Turzany */
(() => {
  const { T, VH, ramp: R, rng } = G, A = G.ART, S = G.SPRITES, P = G.PROP, { mk, sprite, blk, woodBlk, shadow, gold, brass, text } = G.PX, { hash, fbm } = G.noise;
  const DK = [[20, 12, 10], [20, 12, 10]], ground = (p, x, y, rx, ry, a = 80) => p.ell(x, y, rx, ry, DK, { v: 0, alpha: a });
  const goldFrame = (p, w, h, k = 3) => p.rect(0, 0, w, h, (i, j) => { const e = Math.min(i, j, w - 1 - i, h - 1 - j); return p.rv(gold, e === 0 ? .2 : e === 1 ? .9 : e === k - 1 ? .25 : .6 + Math.sin((i + j) * .9) * .12, i, j); });
  // Kassette mit Lichtkante oben links und Schattenkante unten rechts
  const panel = (p, x, y, w, h, r, v = .48, sunk = true) => p.rect(x, y, w, h, (i, j) => { const tl = i === x || j === y, br = i === x + w - 1 || j === y + h - 1; return p.rv(r, tl ? (sunk ? v - .26 : v + .28) : br ? (sunk ? v + .26 : v - .24) : v + Math.sin(i * 1.3 + Math.sin(j * .4) * 1.5) * .04, i, j); });

  /* ---------- Tapeten ---------- */
  // Seidendamast mit Granatapfelmotiv, Ton in Ton, einzelne Goldfäden; darüber Stuckfries
  const DAMASK = ['          #', '         ##', '         ##', '        ###', '       ## #', '      ##  #', '     ##  ##', '    ##  ## ', '   ##  ##  ', '  ##  ##  #', ' ##  ##  ##', ' #  ##  ###', '##  #  ## #', '##  #  ## #', ' #  ##  ###', ' ##  ##  ##', '  ##  ##  #', '   ##   ###', '#   ## ####', '##   ######', ' ##   #####', '  ## ## ###', '   ###   ##', '    #    ##', '         ##', '        ###', '       ## #', '        ###', '         ##', '          #'];
  A.PAPER.palais = { base: '#2c5046', mot: '#c8a45a', pat: 'none', fn: (p, w, h, top, br) => {
    const hi = R('#4a7462', 7), gd = R('#a08a50', 6);
    p.rect(0, top, w, h - top, (i, j) => { // Fadenstruktur und Motiv
      const col = Math.floor(i / 26), u = i % 26, jj = j - top + (col % 2) * 18, v = jj % 36, x = u <= 10 ? u : u <= 20 ? 20 - u : -1, on = x >= 0 && DAMASK[v] && DAMASK[v][x] === '#', up = x >= 0 && DAMASK[v - 1] && DAMASK[v - 1][x] === '#';
      if (on) return (x === 10 && v > 8 && v < 24 && v % 3 === 0) ? gd[4] : p.rv(hi, .5 + (up ? 0 : .16) + (i % 2) * .05, i, j, .3); if (up) return br[2];
      return p.rv(br, .47 + (i % 2) * .04 + (j % 3 === 0 ? -.03 : 0), i, j, .3);
    });
  }, post: (p, w, h, top) => {
    const st = R('#e8dcc0', 8); p.rect(0, top, w, 9, (i, j) => p.rv(st, [.35, .6, .66, .66, .66, .66, .6, .8, .3][j - top], i, j, .2));
    for (let x = 4; x < w; x += 9) { p.ell(x, top + 4, 2.4, 2.8, st, { v: .92, rim: .3 }); p.set(x + 4, top + 3, st[2]); p.set(x + 4, top + 4, st[2]); p.set(x + 4, top + 5, st[3]); }
    for (let x = 1; x < w; x += 4) p.rect(x, 4, 2, 2, st[2]); for (let j = 0; j < 4; j++) p.rect(0, top + 9 + j, w, 1, [16, 14, 30], 110 - j * 26);
  } };
  // Abteil: Mahagonitäfelung mit Einlegearbeit, oben geprägtes Leder
  A.PAPER.coach = { base: '#5a2a22', mot: '#a87a3a', pat: 'none', cornice: '#b08a5a', noBase: true, fn: (p, w, h, top) => {
    const mh = R('#74402a', 9), le = R('#6e3028', 8), y1 = top + 18, inl = R('#d8b070', 5);
    p.rect(0, top, w, y1 - top, (i, j) => { const u = ((i + 2) % 16) - 8, v = ((j - top) % 16) - 8, m = Math.abs(u) + Math.abs(v), q = Math.hypot(u, v); return p.rv(le, .46 + (m === 7 ? .2 : m === 8 ? -.18 : 0) + (q < 1.6 ? .26 : Math.abs(q - 3.6) < .5 && Math.abs(u * v) > 1 ? .14 : 0) + (hash(i, j, 2) - .5) * .08, i, j, .3); });
    p.rect(0, y1, w, 2, brass[4]); p.rect(0, y1 + 2, w, 1, brass[1]); A.wood(p, 0, y1 + 3, w, h - y1 - 3, mh, 11, true, .44);
    for (let x = 3; x < w - 20; x += 46) { const pw = Math.min(42, w - x - 3); p.rect(x, y1 + 7, pw, h - y1 - 14, (i, j) => { const e = Math.min(i - x, j - y1 - 7, x + pw - 1 - i, h - 8 - j); return e === 0 ? mh[(i === x || j === y1 + 7) ? 1 : 7] : e === 3 ? inl[(i + j) % 3 === 0 ? 1 : 3] : e < 3 ? p.rv(mh, .38, i, j) : p.rv(mh, .56 + Math.sin((i - x) * .8 + Math.sin(j * .22) * 2.2) * .12, i, j); }); }
    p.rect(0, h - 5, w, 5, (i, j) => p.rv(mh, [.72, .4, .3, .2, .12][j - h + 5], i, j));
  } };
  // Wartesaal: kaisergelber Kalkanstrich mit Wasserflecken und Ruß über dunkelgrünem Lambris
  A.PAPER.station = { base: '#cfae62', mot: '#a88a4a', pat: 'none', cornice: '#d8ccac', fn: (p, w, h, top, br) => {
    const g = rng(23); p.rect(0, top, w, h - top, (i, j) => p.rv(br, .54 + (fbm(i / 16, j / 12, 3) - .5) * .4 - (j - top < 6 ? .06 : 0), i, j, .5));
    for (let k = 0; k < 9; k++) { const x0 = g() * w | 0, len = 12 + g() * 28 | 0; for (let y = top; y < top + len; y++) for (let x = x0 - 2; x < x0 + 3 + (y - top) / 6; x++) { const c = p.get(x, y); if (c && g() < .8) p.set(x, y, G.shade(c, y > top + len - 3 ? .8 : .92)); } }
    for (const [x, y, n] of [[48, 30, 13], [136, 14, 16], [172, 40, 9]]) { let cx = x, cy = top + y; for (let k = 0; k < n; k++) { p.set(cx, cy, br[1]); p.set(cx + 1, cy, br[6]); cx += (g() - .4) * 2; cy += 1; } } // Risse
    p.rect(0, top + 22, w, 1, br[2]); p.rect(0, top + 24, w, 1, br[5]);
    const sx = 207; for (let y = top; y < h; y++) for (let x = sx - 46; x < w; x++) { const d = Math.abs(x - sx) / (12 + (h - y) * .5), v = Math.max(0, 1 - d) * .62; if (v > .04 && hash(x, y, 7) < .5 + v) { const c = p.get(x, y); if (c) p.set(x, y, [c[0] * (1 - v) + 30 * v, c[1] * (1 - v) + 24 * v, c[2] * (1 - v) + 30 * v]); } } // Ruß über dem Ofen
  } };

  /* ---------- Böden ---------- */
  A.floor.carpet = (W, D) => { // Läufer im Abteil: dunkelrot, Medaillons, Bordüre an den Bänken
    const w = W * T, h = D * T, p = new G.Pix(w, h), r = R('#6e242c', 8), m = R('#b0803e', 7), b = R('#2e3a4a', 6);
    p.rect(0, 0, w, h, (i, j) => {
      const e = Math.min(i - 30, w - 31 - i); if (e >= 0 && e < 6) return e === 0 || e === 5 ? m[3] : (i + j) % 4 < 2 ? b[2] : e === 2 || e === 3 ? m[(i + j) % 4 === 2 ? 4 : 2] : b[2];
      const row = Math.floor(j / 14), u = Math.abs((i + (row % 2) * 7) % 14 - 7), v = Math.abs(j % 14 - 7), d = u + v; const o = d === 5 ? .16 : d === 0 ? 2 : d === 2 ? -.14 : 0;
      return o === 2 ? m[4] : p.rv(r, .44 + o + (hash(i, j, 3) - .5) * .14 + (i % 2) * .03, i, j, .4);
    });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = 1 - Math.hypot((x - w / 2) / 26, (y - h * .8) / 34); if (q > 0 && hash(x, y, 5) < q * .55) { const c = p.get(x, y); p.set(x, y, G.shade(c, 1.09)); } } // abgetreten vor der Tür
    return p.canvas();
  };
  A.floor.waiting = (W, D) => { // breite Dielen, abgetreten zwischen Tür, Schalter und Ofen
    const w = W * T, h = D * T, p = new G.Pix(w, h), g = rng(17), r = R('#a87c52', 9);
    for (let y = 0; y < h; y += 8) { let x = -(g() * 60 | 0); while (x < w) { const L = 60 + (g() * 70 | 0), x0 = Math.max(0, x), n = Math.min(w, x + L) - x0; A.wood(p, x0, y, n, 8, r, g() * 1e5, false, .42 + g() * .14); p.rect(x0, y, n, 1, r[6], 120); p.rect(x0, y + 7, n, 1, r[1]); if (x > 0) p.rect(x, y, 1, 7, r[1]); for (const nx of [x + 3, x + L - 4]) if (nx > 0 && nx < w) for (const q of [2, 5]) p.set(nx, y + q, [58, 44, 48]); if (g() < .5) { const kx = x0 + g() * n; p.ell(kx, y + 4, 2.6, 1.6, r, { v: .24 }); p.ell(kx, y + 4, 1.2, .8, r, { v: .1 }); } x += L; } }
    const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, (y - a[1] - dy * t) * 1.2); }, door = [120, h], ways = [[door, [50, 26]], [door, [195, 40]], [door, [118, 60]]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = p.get(x, y); if (!c) continue; const d = Math.min(...ways.map(q => seg(x, y, q[0], q[1]))), v = Math.max(0, 1 - d / 22) + (fbm(x / 9, y / 7, 6) - .5) * .5; if (v > .25) p.set(x, y, c.map((q, i) => i > 2 ? q : q + ([206, 186, 154][i] - q) * Math.min(.34, v * .4))); else if (fbm(x / 14, y / 10, 12) > .66) p.set(x, y, G.shade(c, .86)); }
    p.rect(190, 14, 26, 24, (i, j) => p.rv(R('#5c5a60', 7), i === 190 || j === 37 ? .75 : .42 + (hash(i, j, 3) - .5) * .14, i, j)); for (const [x, y] of [[192, 16], [192, 35], [213, 35]]) p.set(x, y, [190, 186, 190]); // Ofenblech
    for (let k = 0; k < 40; k++) p.set(172 + g() * 44, 30 + g() * 22, [48, 38, 42], 190); // Asche und Späne
    for (let k = 0; k < 9; k++) { const x = 116 + (k % 2) * 6 - k * 2.2, y = h - 6 - k * 8; p.ell(x, y, 2, 2.6, [[70, 52, 50], [70, 52, 50]], { v: 0, alpha: 70 }); } // nasse Tritte
    return p.canvas();
  };

  /* ---------- Wandschmuck ---------- */
  Object.assign(A.deco, {
    derricks() { // Ölgemälde: Bohrtürme bei Borysław unter schwerem Himmel
      const w = 58, h = 40; return G.pix(w, h, p => {
        goldFrame(p, w, h);
        p.rect(3, 3, w - 6, h - 6, (i, j) => p.rv(R('#7a6a62', 7), .65 - (j - 3) / 30 + Math.sin(i * .3 + j * .2) * .05, i, j, .8));
        for (let x = 3; x < w - 3; x++) { const y1 = 26 + Math.sin(x * .2) * 2; for (let y = y1 | 0; y < h - 3; y++) p.set(x, y, p.rv(R('#4a3a2a', 6), .45 - (y - y1) * .03, x, y)); }
        for (const [cx, s] of [[14, 1], [30, .8], [44, 1.1], [22, .6]]) { const top = 26 - 16 * s; p.line(cx - 4 * s, 27, cx, top, [40, 30, 26]); p.line(cx + 4 * s, 27, cx, top, [40, 30, 26]); for (let k = 1; k < 4; k++) p.line(cx - 4 * s * (1 - k / 4), 27 - 16 * s * k / 4, cx + 4 * s * (1 - k / 4), 27 - 16 * s * k / 4, [60, 44, 36]); }
        for (let k = 0; k < 12; k++) p.set(36 + k, 10 + Math.sin(k) * 1.5, [50, 44, 46]);
        p.rect(48, 22, 2, 5, [200, 120, 60]);
      });
    },
    diploma() { // gerahmte Konzessionsurkunde
      const w = 26, h = 32; return G.pix(w, h, p => { p.rect(0, 0, w, h, (i, j) => p.rv(R('#2a1a14', 5), Math.min(i, j, w - 1 - i, h - 1 - j) < 2 ? .4 : .2, i, j)); p.rect(3, 3, w - 6, h - 6, (i, j) => p.rv(R('#ece0bc', 5), .8, i, j)); for (let y = 10; y < h - 8; y += 2) p.rect(6, y, w - 12 - (y % 3), 1, [120, 100, 90]); p.rect(8, 5, w - 16, 2, [60, 50, 60]); p.ell(w / 2, h - 7, 3, 3, R('#b83030', 5), { spec: .6 }); });
    },
    routeMap() { // Streckenkarte der k.k. Staatsbahnen; hinter Turzany nichts mehr
      const w = 34, h = 34; return G.pix(w, h, p => {
        p.rect(0, 0, w, h, (i, j) => { const e = Math.min(i, j, w - 1 - i, h - 1 - j); return p.rv(R('#4a2a1c', 6), e === 0 ? .15 : i === 1 || j === 1 ? .85 : .5, i, j); }); const pa = R('#ece0bc', 6), ink = [58, 40, 54];
        p.rect(2, 2, w - 4, h - 4, (i, j) => p.rv(pa, .8 + (fbm(i / 6, j / 5, 4) - .5) * .3, i, j));
        text(p, 'STRYJ', 11, 4, ink); text(p, 'TURZANY', 4, 26, ink);
        for (const [x, y] of [[21, 14], [24, 13], [26, 16], [23, 17], [27, 20]]) { p.line(x - 2, y + 2, x, y, [150, 120, 90]); p.line(x, y, x + 2, y + 2, [120, 92, 80]); } p.line(28, 9, 24, 11, [110, 150, 180]); p.line(24, 11, 19, 10, [110, 150, 180]);
        const pts = [[6, 6], [8, 10], [12, 12], [14, 16], [13, 19], [17, 23]]; for (let k = 1; k < pts.length; k++) p.line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], [40, 30, 44]); for (const [x, y] of pts) p.rect(x - 1, y - 1, 2, 2, [176, 40, 44]); p.rect(16, 22, 3, 3, [200, 40, 40]); p.set(17, 23, [250, 236, 210]);
      });
    },
    sconce() { // zweiarmige Gaslampe mit Milchglas
      const w = 24, h = 26; return G.pix(w, h, p => { p.ell(12, 19, 3.4, 5, brass, { spec: 1, rim: .1 }); p.ell(12, 19, 1.4, 2, brass, { v: .3 }); for (const s of [-1, 1]) { p.cap(12, 20, 12 + s * 5, 22, 1, .9, brass); p.cap(12 + s * 5, 22, 12 + s * 8, 17, .9, .9, brass); p.ell(12 + s * 8, 16, 2.6, 1.2, brass, { spec: 1 }); p.ell(12 + s * 8, 10, 3.8, 5.4, R('#f4ecd4', 6), { spec: .8, rim: .12, clip: (x, y) => y > 5 }); p.rect(12 + s * 8 - 2, 5, 4, 1, R('#f4ecd4', 6)[2]); } p.outline(.3); });
    },
    rack(v) { // Gepäcknetz an Messingstangen, darin Handtasche oder Hutschachtel
      const w = 33, h = 21; return G.pix(w, h, p => {
        if (v === 'w') { const le = R('#7a4a30', 8); blk(p, 6, 3, 21, 3, 9, le); p.rect(6, 9, 21, 1, le[1]); p.rect(14, 7, 5, 3, brass[4]); p.cap(13, 3, 20, 3, 1, 1, le); p.rect(9, 4, 2, 10, le[1]); p.rect(22, 4, 2, 10, le[1]); }
        else { const bx = R('#b06a5a', 7); p.rect(4, 4, 14, 10, (i, j) => p.rv(bx, .3 + Math.sin((i - 3) / 16 * Math.PI) * .4 + (i % 4 === 0 ? .1 : 0), i, j)); p.ell(11, 4, 8, 2, bx, { v: .8, rim: .2 }); p.rect(10, 4, 2, 10, R('#e0c8a0', 5)[3]); p.cap(20, 13, 30, 9, 1.3, .8, R('#2a3a34', 6)); p.cap(30, 9, 31, 6, .8, .8, R('#a87a4a', 5)); }
        for (let i = 1; i < w - 1; i++) { const s = Math.sin(i / w * Math.PI) * 3; for (let j = 11; j < 16 + s; j++) if ((i + j) % 4 === 0 || (i - j + 40) % 4 === 0) p.set(i, j, [214, 190, 142]); }
        p.rect(0, 10, w, 2, (i, j) => p.rv(brass, j === 10 ? .95 : .35, i, j)); for (const x of [1, w - 3]) { p.rect(x, 8, 2, 11, (i, j) => p.rv(brass, i === x ? .8 : .35, i, j)); p.ell(x + 1, 19, 1.6, 1.6, brass, { spec: 1 }); } p.ell(1, 11, 1.6, 1.8, brass, { spec: 1 }); p.ell(w - 2, 11, 1.6, 1.8, brass, { spec: 1 });
      });
    },
    coachLamp() { return G.pix(16, 13, p => { p.rect(6, 0, 4, 3, brass[3]); p.ell(8, 4, 7, 2.4, brass, { spec: 1, rim: .15 }); p.ell(8, 6, 5.4, 6, R('#f4d898', 6), { spec: 1, clip: (x, y) => y > 4, rim: .12 }); p.rect(7, 11, 2, 2, brass[4]); }); },
    fahrplan() { // Fahrplan der Lokalbahn, ein Zug am Tag
      const w = 38, h = 30; return G.pix(w, h, p => {
        p.rect(0, 0, w, h, (i, j) => p.rv(R('#3a2a20', 5), Math.min(i, j, w - 1 - i, h - 1 - j) === 0 ? .2 : .5, i, j));
        p.rect(2, 2, w - 4, h - 4, (i, j) => p.rv(R('#efe6c8', 5), .82 - (j - 2) * .005, i, j));
        G.PX.text(p, 'FAHRPLAN', 4, 4, [40, 34, 50], 1); p.rect(3, 10, w - 6, 1, [120, 100, 90]);
        for (let y = 12; y < 22; y += 2) { p.rect(4, y, 9, 1, [90, 80, 80]); p.rect(17, y, 6, 1, [110, 96, 90]); p.rect(26, y, 8, 1, [110, 96, 90]); }
        p.rect(3, 23, w - 6, 4, (i, j) => p.rv(R('#c84a3a', 4), .55, i, j)); p.rect(5, 24, w - 10, 1, [250, 230, 210]); // „Weiterfahrt: keine“
      });
    },
    notice() { // Kundmachung, zweisprachig, mit Kohle beschmiert
      const w = 22, h = 28; return G.pix(w, h, p => {
        p.poly([[0, 1], [21, 0], [21, 27], [1, 27]], R('#e8dcb4', 5), { v: .75 });
        p.rect(4, 2, 14, 3, [60, 50, 60]); p.ell(11, 7, 2, 2, R('#3a3a3a', 4), { v: .5 });
        for (let y = 11; y < 18; y += 2) p.rect(3, y, 15 - (y % 3), 1, [120, 104, 96]);
        p.line(3, 21, 17, 20, [30, 26, 30]); p.line(4, 23, 12, 24, [30, 26, 30]); p.line(13, 24, 18, 22, [30, 26, 30]); // Kohleschrift
        p.set(1, 1, [150, 150, 150]); p.set(20, 1, [150, 150, 150]);
      });
    },
    wallClock(v) { // runde Wanduhr: am Tag der Ankunft drei Uhr, in der Nacht der Abreise zehn
      const w = 24, h = 24; return G.pix(w, h, p => {
        p.ell(12, 12, 11.5, 11.5, R('#54382a', 7), { spec: .5, rim: .15 }); p.ell(12, 12, 9.4, 9.4, brass, { v: .5 }); p.ell(12, 12, 8.6, 8.6, R('#f2ead4', 5), { v: .85 });
        for (let k = 0; k < 12; k++) p.set(Math.round(11.5 + Math.cos(k / 12 * 6.283) * 7), Math.round(11.5 + Math.sin(k / 12 * 6.283) * 7), k % 3 ? [130, 112, 104] : [40, 32, 40]);
        const ink = [30, 24, 32]; if (v === 'spaet') { p.line(11, 12, 11, 5, ink); p.line(11, 12, 8, 10, ink); p.line(11, 13, 8, 11, ink); } else { p.line(11, 12, 11, 5, ink); p.line(12, 12, 16, 12, ink); p.line(12, 13, 15, 13, ink); } p.rect(11, 12, 2, 2, brass[5]);
      });
    },
  });

  /* ---------- Kanzlei ---------- */
  S.docs = () => sprite(26, 12, p => { // Testament, Tintenfass, Feder
    p.poly([[2, 5], [16, 4], [18, 10], [3, 11]], R('#f2ead4', 5), { v: .85 }); for (let y = 6; y < 10; y++) p.line(5, y, 15, y - .3, [140, 120, 110]); p.ell(15, 9, 1.6, 1.4, R('#b83030', 4), { spec: .6 });
    p.ell(22, 8, 3, 2.4, R('#2a2a40', 5), { spec: 1 }); p.rect(20, 4, 4, 3, R('#3a3a4a', 4)[3]); p.cap(23, 6, 25, 0, .5, .5, R('#ece6da', 4));
  }, 13);
  S.photo = () => sprite(14, 18, p => { // Fotografie im silbernen Rahmen, aufgestellt
    p.rect(1, 1, 12, 15, (i, j) => p.rv(R('#c8c8d0', 6), Math.min(i - 1, j - 1, 12 - i, 15 - j) < 1 ? .9 : .5, i, j));
    p.rect(3, 3, 8, 11, (i, j) => p.rv(R('#a88a64', 5), .55 - (j - 3) * .02, i, j)); p.ell(7, 6.5, 1.6, 2, R('#e8d4b4', 4), { v: .7 }); p.rect(5, 9, 4, 5, [70, 52, 40]); p.set(6, 6, [250, 250, 250]); p.set(8, 6, [250, 250, 250]);
    p.line(7, 16, 10, 17, [120, 120, 130]);
  }, 7);
  S.mapRoll = () => sprite(42, 24, p => { // Katastermappe, von Messingkugeln gehalten, mit Zirkel, Lineal und Lupe
    p.poly([[3, 6], [38, 5], [40, 18], [2, 19]], R('#e4d4aa', 7), { sh: (x, y) => .78 + (fbm(x / 6, y / 4, 3) - .5) * .3 }); p.cap(3, 7, 2.5, 18, 2, 2, R('#d8c494', 6)); p.cap(39, 6, 40, 17, 2, 2, R('#d8c494', 6));
    const g = rng(4); for (const [x, y, w, h, c] of [[7, 7, 7, 4, '#b8c890'], [15, 7, 5, 3, '#d8b088'], [8, 12, 6, 4, '#a8bc88'], [26, 8, 8, 4, '#a0b480'], [28, 13, 7, 4, '#d0c088'], [16, 13, 5, 4, '#c8c890']]) { p.rect(x, y, w, h, R(c, 4)[2]); p.rect(x, y, w, 1, [140, 116, 96]); p.rect(x, y, 1, h, [140, 116, 96]); } for (let k = 0; k < 9; k++) p.set(8 + g() * 26, 8 + g() * 8, [170, 70, 60]);
    let y = 6; for (let x = 20; x < 27; x += .5) { p.set(x, y, [92, 134, 172]); p.set(x + 1, y, [92, 134, 172]); y += .85 + Math.sin(x) * .3; }
    p.ell(7, 18, 2, 1.8, brass, { spec: 1 }); p.ell(36, 6, 2, 1.8, brass, { spec: 1 }); p.line(12, 21, 36, 20, R('#b88a50', 5)[3]); p.line(12, 22, 36, 21, R('#b88a50', 5)[1]); p.line(30, 9, 33, 16, [196, 190, 180]); p.line(30, 9, 27, 15, [150, 146, 150]); p.ell(30, 9, 1.4, 1.4, brass, { spec: 1 });
  }, 21);
  S.cigar = () => sprite(14, 8, p => { p.ell(7, 5, 6, 2.4, R('#c8c0b4', 5), { v: .7 }); p.ell(7, 5, 4, 1.4, R('#5a5050', 4), { v: .3 }); p.cap(5, 4, 11, 3, .8, .8, R('#7a4a2a', 5)); p.set(11, 3, [230, 120, 50]); });
  S.decanters = () => sprite(26, 18, p => { // Kristallkaraffen auf dem Silbertablett
    p.ell(13, 15, 12, 2.6, R('#b8b8c4', 6), { v: .7, rim: .3 }); const gl = R('#cfe0e4', 6);
    for (const [x, c, fl] of [[6, '#b8c8c0', 9], [14, '#b0602a', 8]]) { p.ell(x, 11, 3.6, 4, gl, { spec: 1, rim: .2 }); p.rect(x - 3, fl + 1, 6, 5, (i, j) => Math.hypot(i + .5 - x, (j - 10.5) * .9) < 3.3 ? p.rv(R(c, 5), .5 + (i < x ? .2 : -.1), i, j) : null); p.rect(x - 1, 4, 2, 4, gl[4]); p.ell(x, 3, 1.8, 1.8, gl, { spec: 1 }); p.set(x - 2, 9, [255, 255, 255]); }
    for (const x of [20, 24]) { p.rect(x - 1, 10, 3, 4, (i, j) => p.rv(gl, .7 + (i === x - 1 ? .25 : 0), i, j)); }
  }, 13);
  S.files = (v = 1) => { const g = rng(v * 31); return sprite(24, 14 + v * 5, p => { // Aktenstoß, verschnürt
    const n = 2 + v * 2, H = 14 + v * 5; ground(p, 12, H - 3, 11, 2.4, 60); for (let k = 0; k < n; k++) { const y = H - 6 - k * 3, x = 2 + (g() * 3 | 0), c = R(['#d8c8a0', '#b89a70', '#8a6a5a', '#7a8a80'][g() * 4 | 0], 6); p.rect(x, y, 19, 3, (i, j) => p.rv(c, .7 - (j - y) * .2, i, j)); if (k % 2) p.rect(x + 1, y + 1, 18, 1, [240, 232, 210]); if (k === n - 1) { p.rect(x, y - 5, 19, 5, (i, j) => p.rv(c, .8 + (fbm(i / 4, j / 3, v) - .5) * .2, i, j)); p.rect(x + 8, y - 5, 1, 8, [150, 50, 50]); p.rect(x, y - 3, 19, 1, [150, 50, 50]); p.rect(x + 11, y - 4, 6, 3, [246, 240, 222]); } }
  }, 12); };
  S.mapTubes = () => sprite(40, 18, p => { // eingerollte Pläne oben auf dem Regal, dazu eine kleine Büste
    const pa = R('#d8c494', 7); for (const [x, y, L] of [[2, 14, 24], [4, 11, 22], [1, 8, 20]]) { p.cap(x + 2, y, x + L, y - 1, 2, 2, pa); p.ell(x + 2, y, 1.4, 1.8, pa, { v: .3 }); p.rect(x + 11, y - 2, 2, 4, [150, 50, 50]); }
    const mb = R('#d8d4cc', 7); p.rect(29, 13, 8, 4, (i, j) => p.rv(mb, .6 - (j - 13) * .1, i, j)); p.poly([[28, 13], [38, 13], [35, 8], [31, 8]], mb, { sh: 'cyl' }); p.ell(33, 5, 3, 4, mb, { spec: .3 }); p.set(32, 5, mb[1]); p.set(34, 5, mb[1]); p.rect(31, 1, 4, 1, mb[4]);
  }, 20);
  S.umbrellas = () => sprite(18, 40, p => { const br = R('#a8743a', 7); ground(p, 9, 37, 7, 2.2); p.cap(7, 30, 5, 8, 1.6, 1.4, R('#2a2a38', 6)); p.cap(5, 8, 7, 4, 1, 1, R('#7a4a2a', 5)); p.cap(11, 30, 13, 10, .9, .9, R('#5a3a24', 6)); p.ell(13, 9, 1.8, 1.8, R('#d8d8e0', 5), { spec: 1 }); p.rect(3, 22, 12, 15, (i, j) => p.rv(br, .3 + Math.sin((i - 2) / 14 * Math.PI) * .45 + ((j - 22) % 6 === 0 ? .15 : 0) + (((i + j) % 5 === 0) ? -.14 : 0), i, j)); p.ell(9, 22, 6, 1.6, br, { v: .25 }); p.rect(3, 22, 12, 1, br[6]); }, 9);
  S.kentia = () => sprite(64, 84, p => { // Zimmerpalme: gefiederte Wedel, Majolikatopf auf Holzständer
    const lf = R('#4a7a3e', 9), g = rng(5), pot = R('#3a6a7a', 8), wd = R('#5a3420', 7); ground(p, 32, 80, 14, 3.6);
    const fr = (a, L, dr) => { let px = 32, py = 56; for (let t = 1; t <= L; t++) { const u = t / L, x = 32 + Math.cos(a) * t, y = 56 + Math.sin(a) * t + u * u * dr; p.line(px, py, x, y, lf[3]); if (u > .3 && t % 2 === 0) { const q = Math.sin((u - .2) / .8 * Math.PI) * 9 + 2, dx = x - px, dy = y - py; for (const s of [-1, 1]) for (let k = 0; k < q; k++) { const lx = x + dx * k * .5 - dy * s * k * .55, ly = y + dy * k * .5 + dx * s * k * .55 + k * k * .06; p.set(lx, ly, lf[Math.max(1, Math.min(8, (s < 0 ? 5 : 3) + (k > q - 2 ? 1 : 0) - (Math.sin(a) > -.5 ? 2 : 0)))]); } } px = x; py = y; } };
    for (const [a, L, d] of [[-.25, 30, 14], [-2.9, 30, 14], [-.6, 36, 16], [-2.5, 36, 16], [-1.0, 42, 12], [-2.1, 42, 12], [-1.35, 46, 4], [-1.75, 47, 4]]) fr(a, L, d); for (const x of [30, 32, 34]) p.cap(x, 60, 32 + (x - 32) * .5, 48, 1.1, .8, R('#7a6a3a', 6));
    p.poly([[22, 59], [42, 59], [39, 73], [25, 73]], pot, { sh: 'cyl', rim: .1, spec: .5 }); p.ell(32, 59, 10.5, 2.6, pot, { v: .8 }); p.ell(32, 59, 8.4, 1.8, R('#3a2818', 4), { v: .3 }); for (let x = 25; x < 40; x += 4) { p.set(x, 65, gold[5]); p.set(x + 1, 66, gold[4]); p.set(x + 2, 65, gold[5]); } p.rect(24, 70, 16, 1, gold[4]);
    p.rect(23, 73, 18, 3, (i, j) => p.rv(wd, .75 - (j - 73) * .2, i, j)); for (const x of [24, 38]) p.rect(x, 76, 2, 5, wd[2]);
  }, 32);
  // Armsessel mit Lederbezug und Ziernägeln; back: 'n' (Blick zum Betrachter) oder 's' (Rücken zum Betrachter)
  P.armchair = o => {
    const w = 24, sd = 12, sh = 11, bh = o.tall || 20, wr = R(o.wood || '#5a3420', 8), le = R(o.c || '#6a2e28', 8), W = Math.round(o.w * T), tuft = (i, j) => (i % 6 === 3 && j % 6 === 3 ? -.3 : ((i + j) % 6 === 0 || (i - j + 60) % 6 === 0) ? -.08 : .04);
    return mk(W, sd + sh + bh, (p, X0, Y) => {
      const X = X0 + (W - w >> 1), y = Y + bh; shadow(p, X - 1, y + sd + sh - 6, w + 2, 9, 80);
      const back = yy => { p.poly([[X + 1, yy + bh], [X + 1, yy + 5], [X + 6, yy + 1], [X + w - 6, yy + 1], [X + w - 1, yy + 5], [X + w - 1, yy + bh]], wr, { sh: (x, q, u, t) => .72 - t * .25 - (u > .85 ? .2 : 0) }); p.poly([[X + 4, yy + bh - 1], [X + 4, yy + 6], [X + 8, yy + 3], [X + w - 8, yy + 3], [X + w - 4, yy + 6], [X + w - 4, yy + bh - 1]], le, { sh: (x, q, u, t) => .54 - t * .12 + tuft(x - X, q - yy | 0) }); p.ell(X + w / 2, yy + 1, 4, 2, wr, { spec: .5 }); for (let j = 6; j < bh - 1; j += 3) { p.set(X + 3, yy + j, brass[6]); p.set(X + w - 4, yy + j, brass[5]); } for (let i = 8; i < w - 7; i += 3) p.set(X + i, yy + 2, brass[6]); };
      if ((o.back || 'n') === 'n') back(Y);
      for (const lx of [X + 1, X + w - 4]) p.rect(lx, y + sd + 2, 3, sh - 2, (i, j) => p.rv(wr, .6 - (i - lx) * .15, i, j));
      blk(p, X + 2, y, w - 4, sd, 5, le, { top: .68, tf: (i, j) => -Math.hypot((i - w / 2) / 1.6, j - sd / 2) * .03, front: .5 }); p.rect(X + 2, y + sd + 5, w - 4, 2, wr[4]);
      for (const ax of [X - 1, X + w - 4]) { blk(p, ax, y - 5, 5, sd + 2, 3, wr, { top: .8 }); p.rect(ax + 1, y - 4, 3, sd - 1, (i, j) => p.rv(le, .72, i, j)); p.rect(ax + 1, y + sd, 3, 8, (i, j) => p.rv(wr, .55, i, j)); }
      if (o.back === 's') back(y + sd - bh + 3);
    });
  };
  // Diplomatenschreibtisch: geschnitzte Front, Pilaster mit Messingkapitellen, Lederplatte mit Goldprägung
  P.bureau = o => {
    const w = o.w * T | 0, d = o.d * T, h = Math.round(.82 * VH), wr = R('#623622', 9), le = R('#2e5e44', 8);
    return mk(w + 4, d + h + 10, (p, X0, Y0) => {
      const X = X0 + 2, y = Y0 + 10; shadow(p, X - 3, y + d + h - 8, w + 6, 13, 100);
      woodBlk(p, X - 2, y, w + 4, d, 3, '#6a3a24', 4); p.rect(X + 2, y + 3, w - 4, d - 5, (i, j) => { const e = Math.min(i - X - 2, j - y - 3, X + w - 3 - i, y + d - 3 - j); return e === 1 ? gold[(i + j) % 3 ? 4 : 2] : p.rv(le, .52 + (fbm(i / 7, j / 5, 2) - .5) * .2 + (e === 0 ? -.2 : 0), i, j); });
      // Front
      const fy = y + d + 3; p.rect(X, fy, w, h - 3, (i, j) => p.rv(wr, .46 - (j - fy) * .012, i, j)); p.rect(X, fy, w, 1, wr[1]);
      const n = 3, iw = w - 12; for (let k = 0; k < n; k++) { const x = X + 6 + Math.round(k * iw / n) + 1, pw = Math.round(iw / n) - 3; panel(p, x, fy + 2, pw, h - 8, wr, .5); const cx = x + pw / 2, cy = fy + 2 + (h - 8) / 2; if (k === 1) { p.poly([[cx - 4, cy - 4], [cx + 4, cy - 4], [cx + 3.4, cy + 1], [cx, cy + 5], [cx - 3.4, cy + 1]], brass, { sh: 'cyl', rim: .2 }); p.line(cx - 1, cy - 2, cx - 1, cy + 2, brass[1]); p.line(cx - 3, cy, cx + 2, cy, brass[1]); } else { for (let a = 0; a < 6.28; a += 1.047) p.ell(cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 2.2, 1.6, 1.4, wr, { v: .78 }); p.ell(cx, cy, 1.2, 1.2, wr, { v: .3 }); } }
      for (const px of [X, X + w - 6]) { p.rect(px, fy, 6, h - 4, (i, j) => p.rv(wr, [.75, .4, .66, .36, .6, .3][i - px], i, j)); p.rect(px - 1, fy, 8, 2, (i, j) => p.rv(brass, j === fy ? .9 : .4, i, j)); p.rect(px - 1, fy + h - 6, 8, 3, (i, j) => p.rv(wr, .7 - (j - fy - h + 6) * .15, i, j)); }
      p.rect(X - 1, fy + h - 5, w + 2, 2, wr[6]); for (const px of [X, X + w - 5]) p.ell(px + 2.5, fy + h - 1, 3, 2, wr, { spec: .4 });
      // Auf der Platte: Brief, Schreibunterlage, Doppeltintenfass, Akten, Tischglocke
      const pa = R('#f2ead6', 6); p.poly([[X + 19, y + 9], [X + 34, y + 8], [X + 35, y + 20], [X + 20, y + 21]], pa, { v: .86 }); p.rect(X + 22, y + 10, 5, 1, [90, 74, 96]); for (let k = 0; k < 4; k++) p.line(X + 22, y + 12 + k * 2, X + 31 - (k === 3 ? 5 : 0), y + 11.6 + k * 2, [150, 134, 132]); p.line(X + 20, y + 15, X + 35, y + 14, pa[3]);
      p.rect(X + 33, y + 3, 14, 3, (i, j) => p.rv(brass, .8 - (j - y - 3) * .2, i, j)); for (const x of [X + 36, X + 43]) { p.ell(x, y + 2, 2.4, 2, R('#28283c', 5), { spec: 1.2 }); p.rect(x - 1, y - 1, 3, 1, brass[5]); } p.line(X + 40, y + 2, X + 46, y - 7, [244, 238, 226]); p.line(X + 41, y + 1, X + 47, y - 6, [206, 200, 196]);
      for (let k = 0; k < 4; k++) p.rect(X + 19 + k % 2, y - 1 - k * 2, 13, 3, (i, j) => p.rv(R(['#d8c8a0', '#a8886a', '#e0d4b0', '#8a5a4a'][k], 5), .75 - (j - y + 1 + k * 2) * .18, i, j)); p.rect(X + 25, y - 8, 1, 9, [160, 50, 50]);
      p.ell(X + 53, y + 18, 3, 2.2, brass, { spec: 1 }); p.set(X + 53, y + 15, brass[6]);
    });
  };
  P.credenza = o => { // Anrichte: Marmorplatte, zwei Türen mit Einlegearbeit
    const w = o.w * T | 0, d = o.d * T, h = Math.round(.9 * VH), wr = R('#6a3a26', 9), mb = R('#d8ccc0', 7), inl = R('#d0a868', 5);
    return mk(w + 2, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 5, 10, 90); blk(p, X, Y, w + 2, d, 3, mb, { top: .74, front: .6, tf: (i, j) => fbm(i / 6 + j / 5, j / 7, 5) > .62 ? -.2 : 0 });
      const y = Y + d + 3, dw = (w - 4) / 2; p.rect(X + 1, y, w, h - 3, (i, j) => p.rv(wr, .44 - (j - y) * .008, i, j)); p.rect(X + 1, y, w, 1, wr[0]);
      for (const k of [0, 1]) { const x = X + 2 + Math.round(k * dw) + (k ? 1 : 0), ww = Math.round(dw) - 1; panel(p, x, y + 2, ww, h - 8, wr, .54, false); p.rect(x + 2, y + 4, ww - 4, 1, inl[2]); p.rect(x + 2, y + h - 9, ww - 4, 1, inl[2]); p.rect(x + 2, y + 4, 1, h - 12, inl[2]); p.rect(x + ww - 3, y + 4, 1, h - 12, inl[2]); const cx = x + ww / 2, cy = y + (h - 6) / 2; for (const [u, v] of [[0, -3], [0, 3], [-3, 0], [3, 0]]) p.ell(cx + u, cy + v, 1.4, 1.4, inl, { v: .7 }); p.set(k ? x + 1 : x + ww - 2, cy, brass[6]); }
      p.rect(X, y + h - 6, w + 2, 3, (i, j) => p.rv(wr, .7 - (j - y - h + 6) * .22, i, j));
    });
  };
  S.letters = () => sprite(18, 10, p => { // Ostrowskis Briefe, verschnürt, mit Tintenfleck
    for (let k = 0; k < 4; k++) p.poly([[1 + k, 2 + k * .6], [15 + k * .4, 1 + k * .6], [16 + k * .4, 7 + k * .5], [2 + k, 8 + k * .5]], R('#ece2c8', 5), { v: .62 + k * .07 });
    p.line(2, 5, 17, 4, R('#b08a5a', 4)[2]); p.line(9, 2, 10, 9, R('#b08a5a', 4)[2]); p.set(6, 7, [40, 34, 60]); p.set(7, 7, [40, 34, 60]);
  }, 9);

  /* ---------- Abteil ---------- */
  // Polsterbank an der Seitenwand: gehefteter Plüsch, Spitzendeckchen an den Kopfstützen, Armlehnen
  P.trainBench = o => {
    const w = o.w * T | 0, d = o.d * T | 0, h = 32, sh = 11, bw = 9, pl = R(o.c || '#456250', 9), wd = R('#6a3622', 8), lc = R('#ece4d0', 6);
    const quilt = (i, j, s) => { const u = (i + s) % s, v = (j + s) % s, a = Math.abs(((i + j) % s) - s / 2) , b = Math.abs(((i - j + s * 20) % s) - s / 2), m = Math.min(s / 2 - a, s / 2 - b); return m < .6 ? -.2 : m < 1.6 ? .08 : .03; };
    const r = mk(w, d + h, (p, X, Y) => {
      shadow(p, X, Y + h + d - 10, w, 12, 80);
      // Lehne von oben, Wulst zum Sitz hin
      p.rect(X, Y, bw, d, (i, j) => p.rv(pl, i === X ? .2 : i < X + 3 ? .4 : i === X + bw - 1 ? .78 : .6 + (j % 8 === 0 ? -.16 : j % 8 === 1 ? .08 : 0), i, j)); p.rect(X, Y, 2, d, (i, j) => p.rv(wd, i === X ? .75 : .45, i, j));
      p.rect(X, Y + d, bw, h, (i, j) => p.rv(wd, .52 - (j - Y - d) * .006 + (i === X + bw - 1 ? -.2 : 0) + Math.sin(j * .5 + i) * .03, i, j)); panel(p, X + 2, Y + d + 3, bw - 4, h - 9, wd, .5);
      // Sitz
      const sx = X + bw, sy = Y + h - sh; p.rect(sx, sy, w - bw, d, (i, j) => p.rv(pl, .66 + quilt(i - sx, j - sy, 8) - (i === sx ? .3 : i === sx + 1 ? .14 : 0) + (i > X + w - 3 ? .1 : 0), i, j));
      for (let j = 4; j < d; j += 8) for (let i = 4; i < w - bw; i += 8) { p.set(sx + i, sy + j, pl[1]); p.set(sx + i, sy + j - 1, pl[8]); } p.rect(sx, sy + d, w - bw, sh, (i, j) => p.rv(j < sy + d + 5 ? pl : wd, j < sy + d + 5 ? .46 - (j - sy - d) * .04 : .5 - (j - sy - d) * .02, i, j)); p.rect(sx, sy + d + 5, w - bw, 1, brass[4]); for (let i = 1; i < w - bw; i += 3) p.set(sx + i, sy + d + 4, brass[6]);
      // Deckchen
      for (const z of [d * .16, d * .56]) { const y0 = Y + (z | 0); p.rect(X + 2, y0, bw + 2, 17, (i, j) => { const e = j === y0 || j === y0 + 16 || i === X + bw + 3; if (e && (i + j) % 2) return null; return p.rv(lc, (i === X + bw ? .5 : .82) + ((i - X) % 3 === 1 && (j - y0) % 3 === 1 ? -.3 : 0), i, j); }); }
      // Armlehnen mit Polster
      for (const az of [0, Math.round(d / 2) - 3, d - 6]) { blk(p, sx, sy - 7 + az, w - bw - 1, 6, 7, wd, { top: .8, front: .46 }); p.rect(sx + 2, sy - 6 + az, w - bw - 6, 4, (i, j) => p.rv(pl, .7 - (j - sy + 6 - az) * .06, i, j)); p.ell(X + w - 2, sy - 3 + az, 1.6, 2.6, brass, { spec: 1 }); }
    });
    if (o.side === 'e') r.c = G.flipX(r.c);
    return r;
  };
  P.foldTable = o => {
    const w = o.w * T | 0, d = o.d * T | 0, h = Math.round(.75 * VH);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X + 2, Y + d + h - 8, w - 4, 8, 60); const ir = R('#4a4a52', 6);
      p.cap(X + w / 2, Y + d + 2, X + w / 2, Y + d + h - 2, 1.6, 1.6, ir); p.cap(X + w / 2, Y + d + 4, X + 5, Y + d + 3, 1, 1, brass); p.cap(X + w / 2, Y + d + 4, X + w - 5, Y + d + 3, 1, 1, brass); p.ell(X + w / 2, Y + d + h - 2, 6, 2, ir, { v: .6 });
      woodBlk(p, X, Y, w, d, 3, '#7a4028', 4); p.rect(X + 1, Y + 1, w - 2, 1, brass[5]); p.rect(X + 1, Y + d - 2, w - 2, 1, brass[3]);
      // Teeglas im Metallhalter, Zeitung, Aschenbecher
      p.rect(X + 4, Y + 1, 5, 6, (i, j) => p.rv(R('#c8743a', 6), .5 + (i === X + 5 ? .35 : 0), i, j)); p.rect(X + 4, Y, 5, 1, [236, 240, 236]); p.rect(X + 4, Y + 4, 5, 4, (i, j) => (i + j) % 2 ? p.rv(R('#b8b8c0', 5), .7, i, j) : null); p.cap(X + 9, Y + 5, X + 11, Y + 6, .8, .8, R('#b8b8c0', 5)); p.ell(X + 6.5, Y + 9, 4, 1.4, R('#d8d4c8', 5), { v: .75 });
      const np = R('#e8e0c8', 6); p.poly([[X + 13, Y + 2], [X + w - 2, Y + 1], [X + w - 1, Y + d], [X + 14, Y + d + 1]], np, { v: .82 }); p.rect(X + 16, Y + 3, w - 20, 2, [64, 54, 66]); for (let y = Y + 6; y < Y + d - 1; y += 2) { p.rect(X + 16, y, 6, 1, [160, 148, 140]); p.rect(X + 24, y, 6, 1, [160, 148, 140]); } p.rect(X + 24, Y + 6, 6, 3, [128, 116, 116]); p.line(X + 13, Y + 7, X + w - 2, Y + 6, np[2]);
    });
  };

  /* ---------- Landschaft hinter den Fenstern ---------- */
  // Endloses Band aus Stücken: erst Hügel mit Dörfern und Bohrtürmen, im Lauf der Fahrt immer mehr Wald
  const wood = () => { const F = G.S.flags; return F.fahrkarte ? 1 : F.warnung ? .7 : F.w1 ? .4 : .08; };
  const strips = new Map(), HL = 40; // HL: gemalte Höhe, Horizont bei etwa 18
  const tree = (p, x, y, s, k) => { if (k < 2) { const c = R(['#2e4e38', '#3a5a3c'][k], 7); for (let j = 0; j < s; j++) { const st = Math.max(3, s / 4 | 0), hw = j * .2 + .3 + (j % st) / st * (1.2 + s * .07); for (let i = -Math.ceil(hw); i <= hw; i++) if (Math.abs(i) <= hw + (hash(i, j, s | 0) - .5) * .8) p.set(x + i, y - s + j, p.rv(c, (i < 0 ? .56 : .36) - (j % st) / st * .22 + (hash(i, j, x | 0) - .5) * .2, x + i | 0, j)); } p.rect(x, y, 1, Math.max(1, s / 8), [74, 56, 48]); } else { const c = R(['#b85e2c', '#d09a3a', '#8a8a3a'][k - 2], 7), rr = s * .33; p.rect(x, y - s * .4, Math.max(1, s / 14), s * .4 + 1, [112, 98, 96]); for (let q = 0; q < s * 5; q++) { const a = hash(q, x | 0, 3) * 6.283, d = Math.sqrt(hash(q, x | 0, 4)); p.ell(x + Math.cos(a) * d * rr, y - s * .66 + Math.sin(a) * d * rr * .85, 1 + s / 40, .9 + s / 50, c, { v: .5 - Math.sin(a) * d * .3 - Math.cos(a) * d * .1 + (hash(q, x | 0, 8) - .5) * .4 }); } } };
  const mid = (k, F, dir) => { const W = 96; return G.palCanvas(G.pix(W, HL, p => {
    const hy = X => 23 - fbm(X / 26, 0, 5) * 11, gr = R('#5e7a42', 8), forest = hash(k, 1, 3) < F, hx = i => hy(k * W + i);
    for (let i = 0; i < W; i++) { const y0 = hx(i), f = Math.floor((k * W + i + 6) / 17), c = forest ? gr : [gr, R('#b0964a', 7), gr, R('#7e9048', 7), R('#8a6a48', 7)][f % 5 < 0 ? 0 : f % 5]; for (let y = Math.floor(y0); y < HL; y++) p.set(i, y, p.rv(c, .66 - (y - y0) * .02 + (Math.floor(y - y0) === 0 ? .14 : 0) + (!forest && (y + (i >> 2)) % 3 === 0 ? -.08 : 0), i, y, .5)); }
    if (forest) { for (let row = 0; row < 3; row++) for (let i = 1; i < W; i += 3) { const s = 5 + hash(k * 40 + i, row, 6) * 4; tree(p, i + hash(i, row, k) * 2, hx(i) + 1 + row * 3.4, s, hash(i, k, row + 9) < .72 ? row % 2 : 2 + (i % 3)); } return; }
    for (let q = 0; q < 6; q++) { const i = hash(k, q, 11) * W; tree(p, i, hx(i | 0) + 2 + hash(q, k, 2) * 4, 4 + hash(k, q, 12) * 3, hash(k, q, 13) * 5 | 0); }
    const kind = hash(k, 5, 8);
    if (kind < .5) { // Dorf: weiße Hütten mit Strohdach, dazwischen die Holzkirche
      const x0 = 20 + hash(k, 2, 2) * 30; for (let q = 0; q < 5; q++) { const x = x0 + q * 9 + hash(q, k, 3) * 3 | 0, y = hx(x) + 2 + (q % 2) * 3 | 0; p.rect(x, y, 6, 3, (i) => i > x + 3 ? [206, 194, 172] : [240, 230, 206]); p.set(x + 1, y + 1, [70, 60, 80]); p.poly([[x - 1, y], [x + 7, y], [x + 5, y - 3], [x + 1, y - 3]], R('#9a7a48', 6), { sh: (a, b, u, t) => .8 - t * .4 }); if (q === 3) { p.set(x + 4, y - 4, [220, 216, 220]); p.set(x + 5, y - 6, [210, 206, 214]); } }
      if (kind < .3) { const x = x0 + 46, y = hx(Math.min(95, x)) + 3 | 0, w1 = R('#7a5a44', 6); p.rect(x - 3, y - 4, 7, 5, w1[3]); p.poly([[x - 4, y - 4], [x + 5, y - 4], [x, y - 8]], w1, { v: .35 }); p.ell(x + .5, y - 9.5, 2, 1.8, R('#5a7a74', 6), { spec: .8 }); p.rect(x, y - 13, 1, 3, [220, 180, 90]); }
    } else if (kind < .82 && F < .5) { for (const [x, s] of [[24, 13], [38, 10], [62, 14]]) { const y = hx(x) + 2 | 0, c = [66, 48, 50]; p.line(x - s * .26, y, x, y - s, c); p.line(x + s * .26, y, x, y - s, c); for (let j = 2; j < s; j += 3) p.line(x - s * .26 * (1 - j / s), y - j, x + s * .26 * (1 - j / s), y - j, c); p.rect(x + 3, y - 2, 4, 3, [110, 82, 66]); p.rect(x - 1, y - s - 1, 3, 1, c); if (s > 12) for (let j = 0; j < 7; j++) p.set(x + 2 + j, y - s - 1 - j * .5, [120, 112, 124], 170); } }
    else for (let q = 0; q < 5; q++) { const x = 12 + q * 17, y = hx(x) + 5; p.poly([[x - 2, y], [x + 3, y], [x + 1, y - 5], [x, y - 5]], R('#c8a450', 6), { sh: 'cyl' }); } // Heuschober
  })); };
  const near = (k, F) => { const W = 132; return G.palCanvas(G.pix(W, HL, p => {
    const hy = X => 33 - fbm(X / 30, 3, 9) * 4, forest = hash(k, 7, 3) < F * 1.05 - .05, m = R(hash(k, 3, 3) < .35 ? '#b09a48' : '#7c9644', 8);
    if (forest) for (let i = 0; i < W; i += 4) tree(p, i + hash(i, k, 1) * 3, hy(k * W + i) - 2, 10 + hash(i, k, 2) * 7, hash(i, k, 3) < .75 ? 0 : 2 + (i % 3));
    for (let i = 0; i < W; i++) { const y0 = hy(k * W + i); for (let y = Math.floor(y0); y < HL; y++) p.set(i, y, p.rv(m, .62 - (y - y0) * .05 + (hash(k * W + i, y, 4) - .5) * .3 - (forest ? .16 : 0), i, y, .5)); }
    if (forest) { for (let i = 3; i < W; i += 8) tree(p, i + hash(i, k, 5) * 7, hy(k * W + i) + 4, 13 + hash(i, k, 6) * 12, hash(i, k, 7) < .6 ? 1 : 2 + (i % 2)); return; }
    const y1 = i => hy(k * W + i) + 2; for (let q = 0; q < 2; q++) { const i = 14 + hash(k, q, 21) * 100; tree(p, i, y1(i) + 1, 13 + hash(k, q, 22) * 7, 1 + hash(k, q, 23) * 4 | 0); }
    if (hash(k, 9, 9) < .5) for (let i = 20; i < 96; i++) { const y = y1(i) | 0; if (i % 9 === 0) p.rect(i, y - 3, 1, 5, [96, 74, 60]); p.set(i, y - 2, [150, 120, 92]); p.set(i, y, [118, 92, 74]); }
    else if (hash(k, 9, 9) < .75) for (const x of [50, 66]) { const y = y1(x) + 1; p.ell(x, y - 3, 4.4, 2.6, R('#d8c8b0', 6)); p.rect(x - 3, y - 1, 1, 3, [90, 70, 64]); p.rect(x + 3, y - 1, 1, 3, [90, 70, 64]); p.ell(x - 5, y - 3, 1.6, 1.4, R('#8a5a44', 5)); p.ell(x + 1, y - 4, 2, 1.4, R('#8a5a44', 5)); } // Kühe
  })); };
  const strip = (name, k, make, dir) => { const id = name + k; let c = strips.get(id); if (!c) { if (strips.size > 60) strips.clear(); strips.set(id, c = make(k, wood(), dir)); } return c; };
  const [lb, lx2] = G.cv(16, 16);
  // malt die Landschaft in ein Fenster; dir -1: gespiegelt
  G.landscape = (ctx, x0, y0, W, H, t, dir = 1) => {
    if (lb.width !== W || lb.height !== H) { lb.width = W; lb.height = H; } const x = lx2, oy = H - HL; x.setTransform(1, 0, 0, 1, 0, 0); if (dir < 0) x.setTransform(-1, 0, 0, 1, W, 0);
    const warm = G.S.time === 'nachmittag' || G.S.time === 'abend', sky = warm ? ['#ecceaa', '#eedab8', '#f2e4c8'] : ['#a4c4d8', '#bcd4dc', '#d8e2da']; for (let j = 0; j < H; j++) { const q = Math.min(1.99, j / H * 3.4), n = q | 0; x.fillStyle = sky[n + (q - n > .5 ? 1 : 0)]; x.fillRect(0, j, W, 1); if (Math.abs(q - n - .5) < .14) { x.fillStyle = sky[n + (q - n > .5 ? 0 : 1)]; for (let i = j % 2; i < W; i += 2) x.fillRect(i, j, 1, 1); } }
    for (let i = 0; i < W; i++) { const X = Math.floor(t * 1.1) + i; for (const [a, th, c] of [[4, .56, '#f2ece0'], [6, .62, '#fbf6ec']]) { const v = fbm(X / 17, a, 33); if (v > th) { x.fillStyle = c; x.fillRect(i, a - (v - th) * 14, 1, (v - th) * 22 + 1); } } }
    for (let i = 0; i < W; i++) { const X = Math.floor(t * 2) + i, h1 = oy + 17 - fbm(X / 24, 0, 2) * 13, h2 = oy + 20 - fbm(X / 15, 1, 6) * 9; x.fillStyle = '#9aa0ba'; x.fillRect(i, Math.round(h1), 1, H); x.fillStyle = '#b4b6c8'; if (fbm((X - 1) / 24, 0, 2) < fbm(X / 24, 0, 2)) x.fillRect(i, Math.round(h1), 1, 2); x.fillStyle = '#6e8292'; x.fillRect(i, Math.round(h2), 1, H); }
    for (const [name, make, sp, w] of [['m', mid, 9, 96], ['n', near, 34, 132]]) { const o = Math.floor(t * sp); for (let k = Math.floor(o / w); k * w < o + W; k++) x.drawImage(strip(name, k, make), k * w - o, oy); }
    // Telegrafenmasten und Drähte, ganz nah
    const sp = 110, off = ((Math.floor(t * 70)) % sp + sp) % sp; x.fillStyle = '#42342e'; for (let px = -off; px < W + sp; px += sp) if (px > -2 && px < W) { x.fillRect(px, 1, 2, H); x.fillRect(px - 3, 4, 8, 1); x.fillRect(px - 2, 8, 6, 1); }
    x.fillStyle = 'rgba(50,40,52,.75)'; for (let i = 0; i < W; i++) { const sg = Math.sin(((i + off) % sp) / sp * Math.PI) * 4; x.fillRect(i, 3 + sg | 0, 1, 1); x.fillRect(i, 7 + sg | 0, 1, 1); }
    if ((G.trainV ?? 1) > .05) for (let k = 0; k < 6; k++) { const ph = (t * .45 + k / 6) % 1, px = W - ph * (W + 26); x.fillStyle = `rgba(250,246,240,${.55 * (1 - ph)})`; const r = 2 + ph * 4; x.fillRect(px | 0, 2 + (k % 3) - r / 2 | 0, 9 + ph * 8 | 0, r | 0); x.fillRect(px + 3 | 0, 1 + (k % 3) - r / 2 | 0, 4 + ph * 6 | 0, r + 2 | 0); }
    ctx.drawImage(lb, x0, y0);
  };
  // Abteilfenster mit Samtvorhängen, Messingstange und Ledergurt
  P.trainWindow = o => {
    const w = o.w * T | 0, h = 48, gx = 7, gy = 6, gw = w - 14, gh = h - 16, mh = R('#6a3422', 9), vl = R('#8a2e34', 8);
    const r = mk(w, h, (p, X, Y) => {
      p.rect(X, Y, w, h, (i, j) => { const ii = i - X, jj = j - Y; if (ii >= gx && ii < gx + gw && jj >= gy && jj < gy + gh) return null; const e = Math.min(ii, jj, w - 1 - ii, h - 1 - jj); return p.rv(mh, (e === 0 ? .2 : e === 1 ? .8 : .52 + Math.sin(ii * .5 + jj) * .04) - (jj > gy + gh ? .06 : 0), i, j); });
      p.rect(X + gx - 1, Y + gy - 1, gw + 2, 1, brass[2]); p.rect(X + gx - 1, Y + gy + gh, gw + 2, 1, brass[6]); p.rect(X + gx - 1, Y + gy, 1, gh, brass[3]); p.rect(X + gx + gw, Y + gy, 1, gh, brass[5]);
      for (let k = 0; k < 11; k++) { p.set(X + gx + 14 + k, Y + gy + 16 - k, [255, 255, 255], 54); p.set(X + gx + 15 + k, Y + gy + 16 - k, [255, 255, 255], 54); p.set(X + gx + 19 + k, Y + gy + 17 - k, [255, 255, 255], 36); }
      for (const s of [0, 1]) for (let j = 0; j < gh + 3; j++) { const u = j / gh, ww = u < .62 ? 12 - u * 9 : 6 + (u - .62) * 6; for (let i = 0; i < ww; i++) p.set(s ? X + w - 5 - i : X + 4 + i, Y + 4 + j, p.rv(vl, .54 + Math.sin(i * 1.5 + u * 1.4) * .22 - i * .012, i, j)); if (Math.abs(u - .62) < .04) for (let i = 0; i < ww + 1; i++) p.set(s ? X + w - 5 - i : X + 4 + i, Y + 4 + j, gold[i % 2 ? 5 : 3]); }
      for (let i = 0; i < w - 8; i++) { const L = 4 + Math.abs(Math.sin(i / 8 * Math.PI)) * 2; for (let j = 0; j < L; j++) p.set(X + 4 + i, Y + 3 + j, p.rv(vl, .7 - j * .06 + (i % 8 === 0 ? -.2 : 0), i, j)); p.set(X + 4 + i, Y + 3 + L, gold[i % 2 ? 5 : 3]); }
      p.rect(X + 1, Y + 2, w - 2, 1, brass[6]); p.ell(X + 1, Y + 2.5, 2, 2, brass, { spec: 1 }); p.ell(X + w - 1, Y + 2.5, 2, 2, brass, { spec: 1 });
      p.rect(X + 2, Y + h - 6, w - 4, 2, (i, j) => p.rv(brass, j === Y + h - 6 ? .92 : .35, i, j)); for (const x of [6, w - 8]) p.rect(X + x, Y + h - 7, 2, 4, brass[3]);
      const gu = R('#4a2c1e', 6); p.rect(X + w / 2 - 2 | 0, Y + gy + gh - 2, 5, 12, (i) => p.rv(gu, i === (X + w / 2 - 2 | 0) ? .8 : .5, i, 0)); for (let k = 0; k < 3; k++) p.set(X + w / 2, Y + gy + gh + 1 + k * 3, [24, 16, 18]);
    }, 2);
    r.oy = 2 - Math.round(.78 * VH); r.under = (ctx, t0, x, y) => G.landscape(ctx, x + 2 + gx, y + 2 + gy, gw, gh, G.trainPos ?? t0); return r;
  };
  // Spiegelbilder der Figuren im Raum: nur wer davorsteht, ist zu sehen. Vorn und hinten sind vertauscht,
  // je weiter weg vom Spiegel, desto tiefer sinkt das Bild; seitlich gleitet es aus dem Rahmen (mx, my: Spiegelmitte)
  G.reflect = (ctx, mx, my) => { const { room, actors } = G.scene || {}; if (!room) return;
    for (const a of actors.slice().sort((p, q) => q.z - p.z)) { if (a.cat || a.z > 3.2) continue; const d = room.sx(a.x) - mx, dx = Math.round(d * .2 + Math.sign(d) * Math.max(0, Math.abs(d) - 18) * 1.3), row = [1, 0, 2, 3][a.dir], y = my - 14 + Math.round(Math.max(0, a.z - .9) * 7); if (Math.abs(dx) < 30) ctx.drawImage(a.sheet, a.sx, row * G.FH, G.FW, G.FH, mx + dx - 20, y, G.FW, G.FH); }
  };
  // Spiegel im Mahagonirahmen. Er hängt neben dem Fenster und zeigt, was ihm gegenüberliegt: die Wand zum Gang und die Schiebetür
  let GANG; const gang = () => GANG || (GANG = G.pix(21, 32, p => { const wd = R('#6a4030', 8), tp = R('#8a6a4a', 7), gl = R('#8a9698', 6);
    p.rect(0, 0, 21, 32, (i, j) => i < 8 ? (i > 6 ? wd[1] : i < 5 && j > 4 && j < 20 ? p.rv(gl, .62 - j * .012 + (i - j + 14 === 0 || i - j + 13 === 0 ? .2 : 0), i, j) : p.rv(wd, i === 5 || j === 4 ? .75 : .46, i, j)) : j < 17 ? p.rv(tp, .5 + ((i * 2 + j) % 7 === 0 ? .14 : 0) - (i - 8) * .008, i, j) : j === 17 ? wd[6] : p.rv(wd, .42 + (i % 5 === 0 ? -.16 : 0), i, j)); }));
  P.trainMirror = o => {
    const w = 26, h = 36, fr = R('#7a4430', 8), si = R('#2e2430', 7); const r = mk(w, h, (p, X, Y) => {
      const inn = (i, j) => { const u = i - X - w / 2 + .5, v = j - Y; return Math.abs(u) < 9.5 && v < h - 5 && (v > 12 || Math.hypot(u, v - 13) < 9.6); }, out = (i, j) => { const u = i - X - w / 2 + .5, v = j - Y; return v > 13 || Math.hypot(u, v - 13) < 13; };
      p.rect(X, Y, w, h, (i, j) => inn(i, j) || !out(i, j) ? null : (inn(i - 1, j) || inn(i + 1, j) || inn(i, j - 1) || inn(i, j + 1)) ? brass[i < X + w / 2 ? 3 : 6] : p.rv(fr, (!out(i - 1, j) || !out(i, j - 1)) ? .85 : .5 + Math.sin(j * .6 + i) * .05, i, j)); p.ell(X + w / 2, Y + 1, 4, 2.2, brass, { spec: 1 });
      p.rect(X + 3, Y + 24, 20, 8, (i, j) => inn(i, j) ? p.rv(R('#5e2a2c', 6), .4 + ((i + j) % 6 === 0 ? .15 : 0), i, j) : null); // Lehne gegenüber
      for (let k = 0; k < 9; k++) if (inn(X + 5 + k, Y + 16 - k)) { p.set(X + 5 + k, Y + 16 - k, [255, 255, 255], 70); p.set(X + 6 + k, Y + 16 - k, [255, 255, 255], 50); }
    }, 2);
    r.oy = 2 - Math.round(.98 * VH); r.under = (ctx, t0, x, y) => { ctx.save(); ctx.beginPath(); ctx.arc(x + 15, y + 15, 9.5, Math.PI, 0); ctx.rect(x + 6, y + 15, 19, 20); ctx.clip(); ctx.drawImage(gang(), x + 5, y + 4); G.reflect(ctx, x + 15, y + 17); ctx.fillStyle = 'rgba(60,40,70,.22)'; ctx.fillRect(x + 5, y + 4, 21, 32); ctx.restore(); }; return r;
  };
  S.suitcase = () => sprite(26, 20, p => { const le = R('#7a4a2a', 8); blk(p, 1, 4, 24, 5, 10, le); p.rect(1, 11, 24, 1, le[2]); for (const x of [6, 19]) p.rect(x, 4, 2, 15, R('#4a2a18', 5)[2]); p.rect(11, 1, 4, 4, brass[4]); p.rect(12, 2, 2, 1, [40, 30, 20]); p.rect(2, 13, 6, 3, R('#ece2c8', 4)[3]); }, 13);
  S.hat = () => sprite(16, 10, p => { const h = R('#1a1618', 6); p.ell(8, 7, 7, 2, h, { v: .6 }); p.ell(8, 4.5, 4.4, 3.4, h, { spec: .8, clip: (x, y) => y < 7 }); });

  /* ---------- Wartesaal ---------- */
  P.counter = o => { // Schalter: Holztresen, Kassengitter, dahinter Stempel und ein Teller mit halbem Apfel
    const w = o.w * T | 0, d = o.d * T | 0, h = Math.round(1.05 * VH), wd = R('#66422c', 9), up = 24;
    return mk(w, d + h + up, (p, X, Y) => {
      shadow(p, X, Y + up + d + h - 8, w + 2, 11, 80); woodBlk(p, X, Y + up, w, d, h, '#66422c', 3); p.rect(X, Y + up + d, w, 2, wd[7]); p.rect(X, Y + up + d + 2, w, 1, wd[1]);
      const n = 3, pw = Math.floor((w - 4) / n); for (let k = 0; k < n; k++) panel(p, X + 3 + k * pw, Y + up + d + 5, pw - 2, h - 10, wd, .46); for (let k = 0; k < n; k++) panel(p, X + 6 + k * pw, Y + up + d + 8, pw - 8, h - 16, wd, .56, false); p.rect(X, Y + up + d + h - 4, w, 4, (i, j) => p.rv(wd, [.75, .4, .3, .2][j - Y - up - d - h + 4], i, j));
      for (let k = 0; k < 16; k++) p.set(X + 4 + hash(k, 1, 2) * (w - 8), Y + up + d + h - 6 - hash(k, 2, 2) * 6, wd[1]); // Stiefelspuren
      const gx = X + w - 33, y = Y + up + 4; p.rect(gx, Y + 2, 31, up + 2, (i, j) => { const u = i - gx, v = j - Y - 2, arch = Math.hypot(u - 15, v - 18) < 7 && v < 19 || (Math.abs(u - 15) < 7 && v >= 18); if (u < 2 || u > 28 || v < 3) return p.rv(wd, v < 1 || u === 0 ? .85 : .5, i, j); if (arch) return null; if (Math.abs(Math.hypot(u - 15, v - 18) - 7.5) < .7 && v < 18) return brass[5]; return u % 3 === 0 ? brass[v % 6 === 3 ? 6 : 3] : v % 9 === 7 ? brass[4] : null; }); p.rect(gx - 1, Y, 33, 2, wd[7]);
      p.ell(X + 29, y + 5, 4.4, 2.2, R('#e8e4dc', 5), { v: .8, rim: .25 }); p.ell(X + 29, y + 3.6, 2.4, 2, R('#c8a068', 5), { v: .75 }); p.rect(X + 27, y + 2, 5, 1, [176, 60, 48]); p.set(X + 29, y + 4, [70, 46, 40]); p.rect(X + w - 12, y + 7, 3, 3, [54, 44, 60]); p.ell(X + w - 10.5, y + 6, 1.8, 1.4, R('#7a4a2a', 5), { spec: .5 });
    });
  };
  // Kanonenofen: Krone, Feuertür mit flackernder Glut, Rohr bis in die Wand
  S.stove = () => {
    const ir = R('#46404a', 9), br = R('#b88040', 6), make = f => sprite(34, 104, p => {
      ground(p, 17, 101, 15, 3); p.rect(14, 8, 7, 58, (i, j) => p.rv(ir, [.4, .7, .62, .5, .4, .3, .2][i - 14] - ((j - 8) % 19 === 0 ? .25 : (j - 8) % 19 === 1 ? -.2 : 0), i, j)); p.ell(17.5, 8, 7, 6, ir, { spec: .4, rim: .1 }); p.ell(17.5, 7, 4, 3.4, ir, { v: .22 }); p.rect(13, 46, 9, 2, br[3]); p.rect(20, 50, 6, 1, br[4]); // Drosselklappe
      for (const x of [7, 27]) { p.cap(x, 93, x + (x < 17 ? -2 : 2), 100, 1.8, 1.4, ir); p.ell(x + (x < 17 ? -2 : 2), 100, 2.2, 1.2, ir, { v: .7 }); }
      p.cap(17, 92, 17, 72, 12.5, 11, ir, { spec: .7, rim: .12 }); for (const y of [72, 90]) { p.rect(5, y, 25, 3, (i, j) => p.rv(br, .35 + Math.sin((i - 4) / 27 * Math.PI) * .45 - (j - y) * .15, i, j)); } for (let x = 7; x < 28; x += 4) { p.set(x, 87, ir[7]); p.set(x + 1, 86, ir[7]); p.set(x + 2, 87, ir[7]); }
      p.ell(17, 67, 10.5, 3.4, ir, { spec: .6, rim: .1 }); p.ell(17, 65.5, 7.4, 2.4, br, { spec: .8, v: .62 }); p.ell(17, 65, 5, 1.4, ir, { v: .3 });
      p.rect(10, 76, 14, 10, (i, j) => p.rv(ir, i === 10 || j === 76 ? .8 : i === 23 || j === 85 ? .08 : .3, i, j)); const fl = R('#f07a2c', 7); p.rect(12, 78, 10, 6, (i, j) => p.rv(fl, .42 + (j - 78) * .06 + (hash(i, j + f * 3, f + 2) - .4) * .5, i, j, .5)); for (let x = 13; x < 22; x += 3) p.rect(x, 78, 1, 6, ir[1]); p.rect(22, 80, 3, 1, br[5]); p.rect(12, 88, 10, 2, ir[1]); p.rect(13, 88, 8, 1, fl[2 + (f % 3)]);
    }, 17);
    const fr = [0, 1, 2, 3].map(make); fr[0].frames = [0, 1, 2, 1, 3, 0, 2, 3, 1].map(k => fr[k]); fr[0].idle = 7; return fr[0];
  };
  S.logBasket = () => sprite(26, 24, p => { // Fichtenscheite, jedes mit einem Kreuz
    const wk = R('#9a7440', 8), wd = R('#d0a870', 8), bk = R('#6a4a36', 6); ground(p, 13, 21, 12, 2.6); const lg = [[7, 9, 4], [14, 8, 4], [20, 10, 3.6], [10, 4, 3.8], [17, 3.6, 3.6]]; for (const [x, y, s] of lg) { p.ell(x, y, s, s, bk, { v: .4 }); p.ell(x, y, s - 1, s - 1, wd, { v: .8 }); p.rect(x - .5, y - 2, 1, 4, [84, 46, 40]); p.rect(x - 2, y - 1, 4, 1, [84, 46, 40]); }
    p.poly([[2, 11], [24, 11], [21, 22], [5, 22]], wk, { sh: (x, y, u) => .56 - Math.abs(u) * .2 + (((x >> 1) + (y >> 1)) % 2 ? .12 : -.12) }); p.rect(1, 11, 24, 2, wk[6]); p.cap(2, 12, 1, 6, 1, 1, wk); p.cap(24, 12, 25, 6, 1, 1, wk);
  }, 13);
  S.spittoon = () => sprite(16, 12, p => { ground(p, 8, 10, 7, 1.8); p.ell(8, 8, 5.4, 3.4, brass, { spec: .6, rim: .1 }); p.ell(8, 4.5, 7, 2, brass, { v: .75, rim: .2 }); p.ell(8, 4.5, 3, 1, DK, { v: 0 }); }, 8);
  S.teaStool = () => sprite(18, 28, p => { // Schemel mit Teeglas
    const wd = R('#8a6040', 8); ground(p, 9, 25, 8, 2.2); for (const x of [4, 13]) p.cap(x, 15, x + (x < 9 ? -1 : 1), 25, 1.1, 1, wd); p.cap(9, 16, 9, 22, 1, 1, wd, { v: .3 }); p.ell(9, 14, 8, 3, wd, { v: .4 }); p.ell(9, 12.6, 8, 3, wd, { v: .74, rim: .15 });
    p.ell(9, 12.6, 4.4, 1.6, R('#d8d4c8', 5), { v: .8, rim: .2 }); p.rect(7, 5, 5, 7, (i, j) => p.rv(R('#c06a30', 6), .55 + (i === 8 ? .35 : i === 11 ? -.2 : 0), i, j)); p.rect(7, 4, 5, 1, [240, 240, 232]); p.rect(6, 8, 7, 4, (i, j) => (i + j) % 2 ? p.rv(R('#b0b0bc', 5), .75, i, j) : null); p.cap(12, 9, 15, 10, .8, .8, R('#b0b0bc', 5));
  }, 9);
  S.waitBench = () => sprite(54, 40, p => { // Wartebank: gebogene Lehne mit Sprossen, Sitz blank gesessen
    const wd = R('#7c5234', 9); ground(p, 27, 37, 25, 3); for (const x of [5, 47]) { p.cap(x, 36, x, 4, 1.7, 1.5, wd); p.ell(x, 3, 2.4, 2.2, wd, { spec: .6 }); p.ell(x, 30, 2.4, 1.6, wd, { v: .6 }); }
    p.rect(6, 5, 42, 6, (i, j) => p.rv(wd, .76 - (j - 5) * .07 + Math.sin(i * .35 + Math.sin(i * .09) * 3) * .05, i, j)); for (const x of [14, 27, 40]) { p.ell(x, 8, 2.4, 1.8, wd, { v: .3 }); p.ell(x, 8, 1, .8, wd, { v: .85 }); } for (let x = 9; x < 47; x += 5) p.rect(x, 11, 2, 11, (i, j) => p.rv(wd, i === x ? .66 : .28, i, j));
    p.rect(2, 21, 50, 6, (i, j) => p.rv(wd, .82 - (j === 23 || j === 25 ? .16 : 0) + Math.max(0, .14 - Math.min(Math.abs(i - 15), Math.abs(i - 38)) * .014) + Math.sin(i * .5 + j) * .03, i, j)); p.rect(2, 27, 50, 3, (i, j) => p.rv(wd, .42 - (j - 27) * .1, i, j)); p.cap(6, 34, 47, 34, 1, 1, wd, { v: .3 });
  }, 27);
  S.railRack = () => sprite(34, 70, p => { // Kleiderständer: Lodenmantel, Dienstmütze, Rosenkranz
    const wr = R('#5a3a26', 8), lo = R('#4a5440', 8), bl = R('#2e3a5a', 7); ground(p, 17, 67, 10, 2.8); p.cap(17, 8, 17, 64, 1.5, 1.8, wr); for (const s of [-1, 1]) { p.cap(17, 60, 17 + s * 9, 66, 1.3, 1, wr); p.cap(17, 12, 17 + s * 8, 8, 1, .9, wr); p.ell(17 + s * 8, 7, 1.5, 1.5, wr, { spec: .6 }); } p.ell(17, 7, 2, 2.4, wr, { spec: .6 });
    p.poly([[4, 14], [9, 10], [13, 13], [15, 46], [2, 48]], lo, { sh: (x, y, u, t) => .5 + Math.sin((x - 2) * .9 + t) * .16 - u * .1 - t * .08, rim: .1 }); p.line(9, 11, 10, 46, lo[1]); for (let y = 18; y < 40; y += 6) p.set(8, y, brass[5]); p.poly([[5, 13], [9, 10], [12, 14], [8, 17]], lo, { v: .75 });
    p.ell(25, 5, 6.5, 3.6, bl, { spec: .4, rim: .1, clip: (x, y) => y < 7 }); p.rect(19, 6, 13, 2, [176, 52, 48]); p.ell(25, 5, 1.4, 1.4, brass, { spec: 1 }); p.ell(25, 8.6, 5.6, 1.4, DK, { v: 0 });
    for (let k = 0; k < 17; k++) { const a = k / 17 * 6.283, x = 24 + Math.sin(a) * 2.8, y = 19 - Math.cos(a) * 9; p.rect(x, y, k % 5 ? 1 : 2, k % 5 ? 1 : 2, R('#a86a3a', 5)[k % 2 ? 3 : 2]); } p.rect(24, 28, 1, 7, R('#a86a3a', 5)[3]); p.rect(22, 30, 5, 1, R('#a86a3a', 5)[3]);
  }, 17);
  S.ledger = () => sprite(22, 10, p => { // aufgeschlagenes Frachtbuch
    p.poly([[1, 3], [11, 2], [11, 9], [2, 9]], R('#f2ead4', 5), { v: .85 }); p.poly([[11, 2], [21, 3], [20, 9], [11, 9]], R('#ece2c8', 5), { v: .78 });
    for (let y = 4; y < 9; y++) { p.line(3, y, 9, y - .2, [140, 124, 120]); p.line(13, y, 19, y + .1, [140, 124, 120]); } p.rect(10, 2, 2, 8, R('#6a2a24', 4)[2]);
  }, 11);
  S.morse = () => sprite(18, 12, p => { // Morseapparat mit Papierstreifen
    blk(p, 2, 4, 12, 4, 4, R('#5a3a26', 6)); p.ell(6, 4, 2.4, 2, brass, { spec: 1 }); p.rect(9, 2, 4, 1, brass[4]); p.cap(12, 2, 14, 0, .6, .6, R('#2a2a2a', 4));
    p.rect(13, 7, 5, 1, [240, 234, 214]); p.rect(15, 8, 3, 1, [240, 234, 214]);
  }, 9);
})();
