'use strict';
/* Nahansichten im Pixelstil: Fotografie und Katastermappe, gemalt mit G.Pix wie die Ölbilder an den Wänden.
   Jede Ansicht hat paint() → Canvas, eine Bildunterschrift und pixel: true (ganzzahlig vergrößert, ohne Glättung). */
(() => {
  const R = G.ramp, rng = G.rng, { hash, fbm } = G.noise, text = (...a) => G.PX.text(...a);

  /* ---------- Fotografie: Onufry Wyszomirski, Kabinettkarte ---------- */
  function onufry() {
    const W = 104, H = 138, PW = 84, PH = 108, PX = 10, PY = 9, p = new G.Pix(W, H), r = rng(19);
    const sep = R('#94785a', 11, 1.25, .9), card = R('#e2d2ae', 7), ink = [86, 64, 44];
    // Bild in Helligkeitswerten v (0 dunkel … 1 hell) aufbauen, dann sepia gerastert setzen
    const V = new Float32Array(PW * PH).fill(.5), at = (x, y) => y * PW + x;
    const put = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PW && y < PH) V[at(x, y)] = v; };
    const mix = (x, y, v, a) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PW && y < PH) V[at(x, y)] = V[at(x, y)] * (1 - a) + v * a; };
    const box = (x0, y0, w, h, f) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(x, y, typeof f === 'function' ? f(x, y) : f); };
    const oval = (cx, cy, rx, ry, f, a = 1) => { for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1) mix(x, y, typeof f === 'function' ? f(x, y, d) : f, a); } };
    const quad = (pts, f) => { const ys = pts.map(q => q[1]), y0 = Math.min(...ys) | 0, y1 = Math.max(...ys) | 0; for (let y = y0; y <= y1; y++) { const xs = []; for (let k = 0; k < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % pts.length]; if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, typeof f === 'function' ? f(x, y) : f); } };
    const ln = (x0, y0, x1, y1, v, a = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) mix(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, a); };
    // Wand mit Täfelung, Licht von links
    box(0, 0, PW, PH, (x, y) => .56 - x * .0022 + Math.sin(y * .5 + x * .1) * .012);
    box(0, 64, PW, 44, (x, y) => .34 - x * .0015); for (let k = 0; k < 5; k++) { box(4 + k * 17, 68, 13, 24, .4); box(4 + k * 17, 68, 13, 1, .26); box(4 + k * 17, 68, 1, 24, .27); }
    box(0, 63, PW, 1, .62);
    // Türöffnung links, dahinter Dunkel; darin, verwischt, eine sehr große Gestalt
    box(5, 8, 20, 58, .08); box(3, 6, 2, 60, .6); box(25, 6, 2, 60, .48); box(3, 5, 24, 2, .62);
    oval(15, 18, 4, 5, .46, .55); quad([[10, 23], [20, 23], [23, 64], [7, 64]], x => .22 + (x - 7) * .004); for (let y = 23; y < 64; y += 2) mix(15 + Math.sin(y) * 2, y, .34, .5);
    put(13, 17, .9); put(17, 17, .86); // Augen
    // Geweih über dem Stuhl, mit zu vielen Enden
    oval(56, 14, 3, 2, .62);
    const branch = (x, y, a, len, d) => { if (d > 4 || len < 2) return; const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len; ln(x, y, x1, y1, .8 - d * .05); branch(x1, y1, a - .5, len * .7, d + 1); if (r() < .92) branch(x1, y1, a + .4, len * .62, d + 1); };
    branch(54, 13, -2.4, 7, 0); branch(58, 13, -.75, 7, 0);
    // Lehnstuhl mit hoher, geschnitzter Lehne, Armlehnen und Sitzkante
    quad([[33, 24], [63, 24], [64, 84], [32, 84]], .15); for (let k = 0; k < 5; k++) box(37 + k * 5, 27, 2, 20, .25);
    oval(48, 24, 15, 3, .21); oval(33, 23, 2, 2, .44); oval(63, 23, 2, 2, .44);
    box(29, 68, 9, 3, .3); box(58, 68, 9, 3, .28); box(29, 68, 9, 1, .46); box(58, 68, 9, 1, .42); // Armlehnen
    box(30, 71, 3, 31, .14); box(63, 71, 3, 31, .13); box(33, 83, 30, 3, .27); // vordere Pfosten, Sitzkante
    // Körper: langer dunkler Kontusz mit gestreifter Schärpe, sitzend
    quad([[40, 49], [56, 49], [58, 70], [38, 70]], (x, y) => .12 + (x < 43 ? .07 : 0) + (x > 54 ? -.03 : 0) + Math.sin(x * 1.3 + y * .2) * .01);
    for (let x = 39; x < 58; x++) for (let y = 65; y < 69; y++) put(x, y, (x + y) % 2 ? .6 : .36);
    for (let y = 51; y < 64; y += 3) put(48, y, .6);
    quad([[37, 70], [59, 70], [60, 80], [36, 80]], (x, y) => .2 + (y < 73 ? .06 : 0) + (x < 42 ? .05 : 0)); // Schoß, Oberschenkel im Licht
    quad([[38, 80], [58, 80], [59, 95], [37, 95]], (x, y) => .1 + (Math.abs(x - 48) < 1 ? -.05 : 0) + (x < 41 ? .04 : 0)); // Rockschoß bis zur Wade
    box(40, 95, 5, 8, .07); box(51, 95, 5, 8, .07); oval(42, 103, 4, 1.5, .05); oval(54, 103, 4, 1.5, .05);
    // Kopf: hager, kahl, lange herabhängende Schnurrbartspitzen; Licht von links
    quad([[45, 44], [51, 44], [51, 49], [45, 49]], .42); box(44, 48, 9, 2, .78); // Hals, Kragen
    oval(48, 37, 7, 9, (x, y, d) => .64 + (x < 46 ? .08 : 0) - (x > 51 ? .14 : 0) - d * .1);
    oval(45, 31, 3, 2, .84, .7); // Glatze im Licht
    put(41, 38, .5); put(41, 39, .48); put(55, 38, .36); put(55, 39, .34); // Ohren
    oval(45, 38, 1.6, 1.1, .2); oval(51, 38, 1.6, 1.1, .16); put(44, 38, .93); put(50, 38, .9); // tiefe Augenhöhlen, Blick knapp vorbei
    ln(44, 35, 46, 35, .4); ln(50, 35, 52, 35, .34); // Brauen
    ln(48, 39, 48, 42, .78); put(49, 41, .44); put(49, 42, .44); // Nase
    oval(44, 42, 1.2, 2, .46, .55); oval(52, 42, 1.2, 2, .38, .6); // hohle Wangen
    ln(47, 44, 43, 51, .72); ln(49, 44, 53, 51, .68); ln(46, 44, 42, 50, .56, .7); ln(50, 44, 54, 50, .52, .7); // Schnurrbart
    // Hände: die Finger sind zu lang
    ln(65, 64, 66, 104, .28); oval(65, 63, 1.5, 1.2, .6);
    oval(63, 67, 2, 1.6, .7); for (let k = 0; k < 4; k++) ln(62 + k, 68, 61.5 + k * 1.2, 79 + k * .6, .66);
    oval(33, 68, 2, 1.6, .72); for (let k = 0; k < 4; k++) ln(31 + k, 69, 30.5 + k * 1.1, 80 + k * .7, .64);
    // Hund zu seinen Füßen; der Kopf hat sich bewegt und ist verwischt
    oval(70, 101, 10, 4, .44); oval(78, 99, 4, 3, .4);
    for (let k = 0; k < 3; k++) oval(60 + k * 2, 98 - k, 4, 3, .62, .35);
    box(0, 104, PW, 4, x => .2 + Math.sin(x) * .02);
    // Tonung: Vignette, Körnung, Kratzer, Stockflecken
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const dx = (x - PW / 2) / (PW / 2), dy = (y - PH / 2) / (PH / 2), vig = Math.max(0, 1 - (dx * dx * .55 + dy * dy * .5) * .75); V[at(x, y)] = V[at(x, y)] * (.55 + vig * .45) + (1 - vig) * .12 + (hash(x, y, 7) - .5) * .05; }
    for (let k = 0; k < 6; k++) { const x0 = r() * PW, y0 = r() * PH, dx = (r() - .5) * 18, dy = r() * 14; ln(x0, y0, x0 + dx, y0 + dy, .9, .5); }
    // Karton mit Goldkante und Atelieraufdruck
    p.rect(0, 0, W, H, (i, j) => { const e = Math.min(i, j, W - 1 - i, H - 1 - j); return p.rv(card, e < 1 ? .2 : e < 2 ? .5 : .74 - (j / H) * .1 + (hash(i >> 1, j >> 1, 3) - .5) * .06, i, j); });
    p.rect(PX - 2, PY - 2, PW + 4, PH + 4, (i, j) => p.rv(R('#b08a40', 6), Math.min(i - PX + 2, j - PY + 2, PX + PW + 1 - i, PY + PH + 1 - j) === 0 ? .8 : .4, i, j));
    p.rect(PX, PY, PW, PH, (i, j) => p.rv(sep, V[at(i - PX, j - PY)], i, j, .55));
    for (let k = 0; k < 9; k++) { const x = PX + r() * PW | 0, y = PY + r() * PH | 0; p.set(x, y, G.shade(p.get(x, y) || ink, .7)); p.set(x + 1, y, G.shade(p.get(x + 1, y) || ink, .78)); }
    text(p, 'ATELIER J. KRAUS', 20, PY + PH + 6, ink); text(p, 'STRYJ', 42, PY + PH + 14, [130, 100, 60]);
    for (let k = 0; k < 14; k++) { const x = r() * W | 0, y = r() * H | 0; if (x > PX - 2 && x < PX + PW + 2 && y > PY - 2 && y < PY + PH + 2) continue; p.set(x, y, G.shade(card[3], .85)); }
    return p.canvas();
  }

  /* ---------- Katastermappe der Gemeinde Hlyboke, 1852 ---------- */
  function kataster() {
    const W = 200, H = 140, p = new G.Pix(W, H), r = rng(52);
    const par = R('#e6d4a8', 8), ink = [46, 34, 28], red = R('#c0484a', 6), grn = R('#7a9a5a', 6), ochre = R('#d8b866', 6), blu = R('#5a86b8', 6), pen = [96, 96, 108];
    // Papier mit Flecken und Faltkanten
    p.rect(0, 0, W, H, (i, j) => { const st = fbm(i / 30, j / 30, 3); return p.rv(par, .62 - (st > .62 ? (st - .62) * 1.4 : 0) - (Math.abs(i - W / 2) < 1 || Math.abs(j - H / 2) < 1 ? .12 : 0) + (hash(i, j, 5) - .5) * .05, i, j, .5); });
    const frameR = (x, y, w, h, c) => { p.rect(x, y, w, 1, c); p.rect(x, y + h - 1, w, 1, c); p.rect(x, y, 1, h, c); p.rect(x + w - 1, y, 1, h, c); };
    frameR(4, 4, W - 8, H - 8, ink); frameR(6, 6, W - 12, H - 12, [110, 90, 70]);
    // Fluss Tycha von Norden nach Süden
    const rx = y => W * .52 + Math.sin(y * .05) * 12 + Math.sin(y * .13) * 4;
    const TOP = 40;
    // Waldhänge mit Baumsignaturen
    for (let k = 0; k < 520; k++) { const y = TOP + 4 + r() * (H - TOP - 14), side = r() < .5 ? -1 : 1, d = 42 + r() * 60, x = rx(y) + side * d; if (x < 9 || x > W - 9) continue; p.set(x, y, grn[2]); p.set(x - 1, y + 1, grn[3]); p.set(x + 1, y + 1, grn[3]); }
    // Streifenfluren quer zum Fluss
    for (let y = TOP + 4; y < H - 12; y += 4) for (const side of [-1, 1]) {
      const a = rx(y) + side * 6, b = rx(y) + side * (28 + r() * 14), x0 = Math.round(Math.min(a, b)), x1 = Math.round(Math.max(a, b)), col = [ochre, grn, par][r() * 3 | 0];
      p.rect(x0, y, x1 - x0, 3, (i, j) => p.rv(col, .55, i, j)); p.rect(x0, y + 3, x1 - x0, 1, [120, 96, 70]);
    }
    // Fluss darüber
    for (let y = 7; y < H - 7; y++) { const x = Math.round(rx(y)); p.rect(x - 2, y, 5, 1, (i, j) => p.rv(blu, i === x - 2 || i === x + 2 ? .25 : .6, i, j)); }
    // Weg am Westufer
    for (let y = TOP; y < H - 7; y += 1) { const x = Math.round(rx(y) - 9); if (y % 3) p.set(x, y, [130, 90, 50]); }
    // Dorf: rote Häuser am Weg, Kirche mit Kreuz, Schenke
    for (let k = 0; k < 16; k++) { const y = 80 + k * 3.2 + r() * 2 | 0, x = Math.round(rx(y) - 15 - r() * 10); p.rect(x, y, 3, 2, red[3]); p.set(x, y + 2, ink); }
    const cx = Math.round(rx(84) - 30), cy = 82; p.rect(cx, cy, 4, 5, red[2]); p.rect(cx + 1, cy - 3, 1, 3, ink); p.rect(cx, cy - 2, 3, 1, ink);
    const kx = Math.round(rx(98) - 6), ky = 97; p.rect(kx, ky, 5, 3, red[3]); p.set(kx + 5, ky + 3, ink);
    // Hof mit Park am Ostufer
    const hx = Math.round(rx(60) + 9), hy = 56; p.rect(hx, hy, 12, 5, red[2]); p.rect(hx + 1, hy + 6, 3, 2, red[3]); p.rect(hx + 8, hy + 6, 3, 2, red[3]); frameR(hx - 1, hy - 1, 14, 7, ink);
    p.rect(hx + 15, hy - 3, 16, 12, (i, j) => p.rv(grn, .7, i, j)); for (let k = 0; k < 10; k++) p.set(hx + 16 + (k % 5) * 3, hy - 1 + (k / 5 | 0) * 5, grn[1]);
    // alte Schächte am Osthang: gekreuzte Schlägel
    const mines = [[rx(96) + 48, 96], [rx(110) + 60, 110], [rx(86) + 66, 86]];
    for (const [mx, my] of mines) { p.line(mx - 2, my - 2, mx + 2, my + 2, ink); p.line(mx - 2, my + 2, mx + 2, my - 2, ink); p.set(mx - 3, my - 3, ink); p.set(mx + 3, my - 3, ink); }
    // Beschriftung in Tinte
    text(p, 'HOF HLYBOKE', hx - 4, hy - 8, ink);
    text(p, 'CERKIEW', cx - 30, cy + 1, ink);
    text(p, 'KARCZMA', kx - 34, ky - 1, ink);
    text(p, 'TYCHA', Math.round(rx(124)) + 5, 122, [40, 60, 110]);
    text(p, 'ALTE SCHACHTE', Math.round(rx(118)) + 26, 116, ink); p.set(Math.round(rx(118)) + 46, 114, ink); p.set(Math.round(rx(118)) + 48, 114, ink);
    // oberes Tal: nicht aufgenommen, gestrichelte Grenze
    for (let x = 8; x < W - 8; x++) if (x % 4 < 2) p.set(x, Math.round(TOP + Math.sin(x * .09) * 2), ink);
    text(p, 'NICHT AUFGENOMMEN', 12, 30, ink);
    // Bleistift, viel später: Kreis um das leere obere Tal, Fragezeichen, ein Satz
    for (let a = 0; a < 6.1; a += .02) { const x = W / 2 + 12 + Math.cos(a) * 30, y = 18 + Math.sin(a) * 8; if (hash(a * 50 | 0, 1, 2) < .85) p.set(x, y, pen); }
    text(p, '?', W / 2 + 44, 8, pen);
    text(p, 'HIER NICHT WEITER', W / 2 + 18, 28, pen); text(p, 'O.W. 1871', W / 2 + 50, 34, pen);
    // Titelkartusche
    p.rect(9, H - 33, 74, 24, (i, j) => p.rv(par, .82, i, j)); frameR(9, H - 33, 74, 24, ink); frameR(11, H - 31, 70, 20, [110, 90, 70]);
    text(p, 'GEMEINDE', 30, H - 30, ink); text(p, 'HLYBOKE', 32, H - 24, ink); text(p, 'KREIS STRYJ 1852', 14, H - 18, [90, 70, 56]);
    // Nordpfeil
    p.poly([[W - 18, 12], [W - 21, 24], [W - 15, 24]], R('#3a2a22', 4)); text(p, 'N', W - 19, 26, ink);
    p.outline(.15);
    return p.canvas();
  }

  G.VIEWS = {
    onufry: { paint: onufry, pixel: true, cap: 'Onufry Wyszomirski, ein Jahr vor seinem Tod. Er sieht nicht in die Kamera, sondern knapp daran vorbei, auf etwas hinter dem Fotografen.' },
    kataster: { paint: kataster, pixel: true, cap: 'Die Katastralmappe der Gemeinde Hlyboke von 1852. Das obere Tal ist leer gelassen. Jemand hat später mit Bleistift etwas dazugeschrieben.' },
  };
})();
