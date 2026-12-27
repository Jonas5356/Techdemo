'use strict';
/* Talkarte: gezeichnete Übersicht im Stil einer kolorierten Handzeichnung. Orte, Wege mit Gehzeiten, Wegsuche.
   open: Bedingung, unter der ein Ort betreten werden kann; room: Bereich in G.ROOMS. */
(() => {
  const R = G.ramp, { hash, fbm } = G.noise, W = 256, H = 168; G.MAPW = W; G.MAPH = H;
  // Am ersten Abend führt der Weg nur ins Dorf und zum Schloss, danach überallhin
  const WEIT = () => G.flag('frei') && G.flag('nacht1');
  G.PLACES = {
    pforte: { name: 'Talpforte', x: 122, y: 24, room: 'talpforte', open: WEIT, lab: [12, -3] },
    dorf: { name: 'Hlyboke', x: 118, y: 74, room: 'dorf', open: 'im_dorf', lab: [-15, 13] },
    oberdorf: { name: 'Oberdorf', x: 97, y: 51, room: 'oberdorf', open: WEIT, lab: [-16, 9] },
    felder: { name: 'Die Felder', label: 'FELDER', x: 96, y: 104, room: 'felder', open: WEIT, lab: [-12, 11] },
    schloss: { name: 'Das Schloss', label: 'SCHLOSS', x: 166, y: 82, room: 'schloss', open: 'frei', lab: [-14, 13] },
    lager: { name: 'Holzfällerlager', label: 'HOLZLAGER', x: 50, y: 62, room: 'lager', open: WEIT, lab: [-18, 12] },
    alm: { name: 'Die Alm', label: 'ALM', x: 218, y: 56, room: 'alm', open: WEIT, lab: [-6, 11] },
    klause: { name: 'Die Klause', label: 'KLAUSE', x: 38, y: 126, room: 'klause', open: WEIT, lab: [-12, 12] },
    minen: { name: 'Die Schächte', label: 'SCHÄCHTE', x: 158, y: 136, room: 'minen', open: WEIT, lab: [-16, 12] },
  };
  // Wege: von, nach, Minuten zu Fuß, Stützpunkte
  const WAYS = [
    ['pforte', 'dorf', 50, [[122, 24], [116, 38], [124, 54], [118, 74]]],
    ['dorf', 'oberdorf', 10, [[118, 74], [110, 68], [104, 58], [97, 51]]],
    ['dorf', 'schloss', 25, [[118, 74], [134, 78], [150, 74], [166, 82]]],
    ['dorf', 'felder', 15, [[118, 74], [112, 88], [96, 104]]],
    ['dorf', 'lager', 70, [[118, 74], [96, 76], [74, 62], [50, 62]]],
    ['schloss', 'alm', 110, [[166, 82], [186, 82], [198, 64], [218, 56]]],
    ['schloss', 'minen', 80, [[166, 82], [174, 102], [160, 118], [158, 136]]],
    ['felder', 'minen', 75, [[96, 104], [114, 120], [136, 122], [158, 136]]],
    ['lager', 'klause', 100, [[50, 62], [36, 80], [46, 102], [38, 126]]],
    ['felder', 'klause', 90, [[96, 104], [74, 112], [58, 124], [38, 126]]],
  ];
  G.route = (a, b) => { // kürzester Weg nach Minuten
    const best = { [a]: { min: 0, pts: [] } }, todo = [a];
    while (todo.length) { todo.sort((p, q) => best[p].min - best[q].min); const c = todo.shift(); for (const [p, q, m, pts] of WAYS) { if (p !== c && q !== c) continue; const n = p === c ? q : p, line = G.curve(pts, 1).map(v => [v[0], v[1]]), min = best[c].min + m; if (!best[n] || min < best[n].min) { best[n] = { min, pts: best[c].pts.concat(p === c ? line : line.slice().reverse()) }; todo.push(n); } } }
    return best[b];
  };

  let base = null;
  const paint = () => {
    const p = new G.Pix(W, H), g = G.rng(83), par = R('#d8c294', 9, .8, .9), ink = [74, 52, 44], inkL = [122, 94, 74], text = G.PX.text;
    // Papier mit Lasuren: Wald grünlich, Berge ockergrau
    p.rect(0, 0, W, H, (x, y) => p.rv(par, .72 + (fbm(x / 30, y / 24, 3) - .5) * .34 + (hash(x, y, 2) - .5) * .06 - Math.pow(Math.max(Math.abs(x / W - .5), Math.abs(y / H - .5)) * 2, 6) * .4, x, y, .5));
    const valley = (x, y) => { const cx = 124 + Math.sin(y / 23) * 10, w = y < 40 ? 10 + (y - 14) * .9 : 58 + Math.sin(y / 17) * 8 - Math.max(0, y - 112) * .5; return Math.abs(x - cx) / Math.max(6, w); }; // 0 Talmitte, 1 Hangfuß
    const gr = R('#9aa062', 8, .8, .85), fo = R('#74865a', 8, .8, .85), ro = R('#b09a84', 8, .8, .8);
    p.rect(7, 7, W - 14, H - 14, (x, y) => { const v = valley(x, y) + (fbm(x / 13, y / 11, 9) - .5) * .5, n = fbm(x / 9, y / 8, 4); return p.rv(v < .75 ? gr : v < 1.5 ? fo : ro, (v < .75 ? .74 : v < 1.5 ? .62 : .66) + (n - .5) * .3, x, y, .7); });
    // Berge als Tuschebuckel mit Schattenseite, von hinten nach vorn
    const near = (x, y, r) => Object.values(G.PLACES).some(q => Math.hypot(q.x - x, (q.y - y) * 1.2) < r), ways = WAYS.flatMap(w => G.curve(w[3], 2)), onWay = (x, y, r) => ways.some(q => Math.abs(q[0] - x) < r && Math.abs(q[1] - y) < r);
    const hills = []; for (let k = 0; k < 420; k++) { const x = 12 + g() * (W - 24), y = 18 + g() * (H - 28), v = valley(x, y); if (v < 1.42 || near(x, y - 4, 17) || hills.some(h => Math.abs(h[0] - x) < 12 && Math.abs(h[1] - y) < 7)) continue; hills.push([x, y, 7 + Math.min(9, (v - 1.3) * 7) + g() * 3]); }
    hills.sort((a, b) => a[1] - b[1]); for (const [x, y, h] of hills) { const w = h * .95, pk = (g() - .5) * 3; for (let i = -w; i <= w; i++) { const u = i / w, top = y - h * Math.pow(1 - Math.abs(u), .8 + hash(i | 0, x | 0, 3) * .15); for (let j = top; j < y; j++) p.set(x + pk * (y - j) / h + i, j, p.rv(ro, i < 0 ? .78 : .42 + ((j + (i | 0)) % 3 === 0 ? -.2 : 0), x + i | 0, j | 0, .5)); p.set(x + pk * (y - top) / h + i, top, ink); } }
    // Bach Tycha mit zwei Quellarmen
    const wa = R('#5e86a0', 7), brook = (pts, w0, w1) => { const c = G.curve(pts, .5); c.forEach(([x, y, , , u]) => { const w = w0 + (w1 - w0) * u; for (let i = -w; i <= w; i++) p.set(x + i, y, wa[Math.abs(i) > w - .8 ? 2 : 5]); }); };
    brook([[176, 162], [170, 146], [146, 128], [140, 108], [132, 92], [130, 74], [134, 54], [128, 38], [132, 22], [128, 4]], .8, 1.9); brook([[14, 92], [30, 92], [48, 76], [66, 78], [92, 88], [116, 96], [136, 100]], .6, 1.3);
    // Äcker in Streifen, ihr Muster ergibt aus der Nähe keinen Sinn
    for (let k = 0; k < 9; k++) { const x = 78 + (k % 3) * 13, y = 93 + (k / 3 | 0) * 8, c = R(['#c0a050', '#8a6a48', '#a8a058'][(k * 2 + (k / 3 | 0)) % 3], 6); p.poly([[x, y], [x + 11, y - 1], [x + 12, y + 6], [x + 1, y + 7]], c, { sh: (i, j) => .55 + (((i + j * (k % 2 ? 1 : 2)) % 3) ? .12 : -.2) }); }
    // Wald: kleine Tannen und Laubbäume
    const tr = []; for (let k = 0; k < 2600; k++) { const x = 11 + g() * (W - 22), y = 14 + g() * (H - 24), v = valley(x, y); if (v < .72 || v > 1.62 || near(x, y, 13) || onWay(x, y, 4) || tr.some(t => Math.abs(t[0] - x) < 4 && Math.abs(t[1] - y) < 3)) continue; const q = p.get(x | 0, y | 0); if (q && q[2] > q[0] + 10) continue; tr.push([x | 0, y | 0]); }
    tr.sort((a, b) => a[1] - b[1]); const dk = R('#46603c', 7), au = R('#b8803a', 6); for (const [x, y] of tr) { if (hash(x, y, 6) < .16) { p.ell(x + .5, y - 3, 2.3, 2.2, au, { rim: .3 }); p.set(x, y, ink); } else { for (let j = 0; j < 7; j++) { const w = j * .42; for (let i = -Math.round(w); i <= w; i++) p.set(x + i, y - 7 + j, dk[i < 0 ? 5 : i > 0 ? 2 : 3]); } p.set(x, y, ink); } }
    // leere Stelle im Süden: hier hat der Zeichner aufgehört
    for (let y = 141; y < H - 8; y++) for (let x = 66; x < 142; x++) { const e = Math.hypot((x - 104) / 38, (y - 158) / 16) + (fbm(x / 7, y / 6, 8) - .5) * .5; if (e < 1 && (e < .75 || hash(x, y, 4) > (e - .75) * 4)) p.set(x, y, p.rv(par, .74 + (fbm(x / 30, y / 24, 3) - .5) * .3, x, y, .5)); }
    // Wege gestrichelt
    for (const w of WAYS) G.curve(w[3], 1).forEach(([x, y], i) => { if (i % 4 < 2) { p.set(x, y, [120, 58, 44]); p.set(x, y + 1, [232, 214, 170], 120); } });
    // Ortszeichen
    const wall = R('#e8d8b4', 5), red = R('#a04a3a', 5), str = R('#b08c4a', 5), gy = R('#7a7078', 6), house = (x, y, w, c = str) => { p.poly([[x - 1, y], [x + w + 1, y], [x + w - 1, y - 4], [x + 1, y - 4]], c); p.rect(x, y, w, 3, wall[3]); p.rect(x + (w >> 1), y + 1, 1, 2, ink); };
    { const { x, y } = G.PLACES.pforte; for (const s of [-1, 1]) { p.poly([[x + s * 5, y + 5], [x + s * 15, y + 5], [x + s * 11, y - 9], [x + s * 7, y - 5]], gy); } p.rect(x - 4, y - 3, 1, 8, ink); p.rect(x + 4, y - 3, 1, 8, ink); p.rect(x - 5, y - 4, 11, 1, ink); }
    { const { x, y } = G.PLACES.dorf; house(x - 13, y - 2, 6); house(x - 9, y + 5, 7); house(x + 3, y + 5, 6); house(x + 6, y - 3, 5); p.rect(x - 3, y - 3, 6, 5, R('#8a6a50', 5)[3]); p.poly([[x - 5, y - 3], [x + 4, y - 3], [x, y - 10]], gy); p.rect(x, y - 15, 1, 5, ink); p.rect(x - 1, y - 13, 3, 1, ink); }
    { const { x, y } = G.PLACES.oberdorf; house(x - 11, y + 2, 6); house(x - 2, y + 3, 6); house(x + 6, y - 1, 5); house(x - 6, y - 5, 5); house(x + 2, y - 7, 5); }
    { const { x, y } = G.PLACES.schloss; p.ell(x, y + 5, 15, 4, gr, { v: .5 }); p.rect(x - 11, y - 5, 22, 9, (i, j) => wall[(i - x + 11) % 4 === 1 && (j - y + 5) % 4 === 1 ? 0 : 3]); p.poly([[x - 13, y - 5], [x + 13, y - 5], [x + 9, y - 10], [x - 9, y - 10]], red); for (const s of [-12, 9]) { p.rect(x + s, y - 8, 4, 12, wall[2]); p.poly([[x + s - 1, y - 8], [x + s + 5, y - 8], [x + s + 2, y - 15]], red); } p.rect(x - 1, y, 3, 4, ink); }
    { const { x, y } = G.PLACES.lager; house(x - 7, y - 1, 6, R('#8a6a48', 5)); for (let k = 0; k < 5; k++) p.ell(x + 4 + (k % 3) * 3 + (k > 2 ? 1.5 : 0), y + 2 - (k > 2 ? 3 : 0), 1.7, 1.7, R('#c09a68', 5), { rim: .4 }); }
    { const { x, y } = G.PLACES.alm; house(x - 3, y, 6, R('#8a6a48', 5)); for (const [a, b] of [[-9, 3], [-7, 0], [6, 3], [9, 1]]) { p.rect(x + a, y + b, 3, 2, [238, 232, 214]); p.set(x + a + 3, y + b, ink); } }
    { const { x, y } = G.PLACES.klause; p.poly([[x - 8, y + 4], [x + 8, y + 4], [x + 3, y - 8], [x - 4, y - 6]], gy); p.rect(x - 2, y - 1, 4, 5, ink); p.rect(x + 6, y - 7, 1, 11, ink); p.rect(x + 4, y - 5, 5, 1, ink); }
    { const { x, y } = G.PLACES.minen; p.line(x - 5, y + 4, x, y - 13, ink); p.line(x + 5, y + 4, x, y - 13, ink); for (let k = 0; k < 4; k++) p.rect(x - 4 + k, y + 1 - k * 4, 8 - k * 2 + 1, 1, ink); p.ell(x + 10, y + 3, 4, 2.4, [[26, 18, 26], [40, 28, 36]], { v: 0 }); }
    // Rahmen, Titel, Windrose
    for (const [q, c] of [[4, ink], [6, inkL]]) { p.rect(q, q, W - q * 2, 1, c); p.rect(q, H - q - 1, W - q * 2, 1, c); p.rect(q, q, 1, H - q * 2, c); p.rect(W - q - 1, q, 1, H - q * 2, c); }
    p.rect(10, 10, 66, 22, (i, j) => p.rv(par, .84, i, j)); for (const [a, b, c, d] of [[10, 10, 66, 1], [10, 31, 66, 1], [10, 10, 1, 22], [75, 10, 1, 22]]) p.rect(a, b, c, d, ink); text(p, 'DAS TAL', 29, 14, ink); text(p, 'DER TYCHA', 25, 21, ink);
    p.ell(W - 20, 22, 11, 13, par, { v: .82 }); p.poly([[W - 20, 12], [W - 24, 26], [W - 20, 23]], [ink, inkL], { v: 1 }); p.poly([[W - 20, 12], [W - 20, 23], [W - 16, 26]], [ink, inkL], { v: 0 }); text(p, 'N', W - 21, 28, ink);
    for (const q of Object.values(G.PLACES)) { const s = q.label || q.name.toUpperCase(), x = q.x + q.lab[0], y = q.y + q.lab[1]; q.tag = [x, y, s.length * 4 - 1]; p.rect(x - 2, y - 2, s.length * 4 + 3, 9, par[7]); p.rect(x - 2, y + 7, s.length * 4 + 3, 1, inkL); text(p, s, x, y, ink); }
    return p.canvas();
  };
  // eine Ebene je Bild: Papier, dann Auswahl, Standort und Wanderer
  G.drawMap = (c, t, here, sel, trip) => {
    if (!base) base = paint(); c.imageSmoothingEnabled = false; c.drawImage(base, 0, 0); const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const mark = (x, y) => { const b = Math.round(Math.abs(Math.sin(t * 3)) * 2); px(x - 3, y - 25 - b, 7, 5, '#fdf0d0'); px(x - 2, y - 24 - b, 5, 3, '#a8323e'); px(x - 1, y - 20 - b, 3, 1, '#a8323e'); px(x, y - 19 - b, 1, 2, '#a8323e'); px(x, y - 25 - b, 1, 1, '#fdf0d0'); };
    if (trip) { const L = trip.r.pts, n = Math.floor(trip.u * (L.length - 1)); for (let i = 0; i <= n; i++) if (i % 4 < 3) px(L[i][0], L[i][1], 2, 2, '#c02a36'); const q = L[n]; px(q[0] - 2, q[1] - 7 + (n >> 1) % 2, 4, 6, '#2a1c20'); px(q[0] - 1, q[1] - 6 + (n >> 1) % 2, 2, 2, '#e8c49a'); px(q[0] - 1, q[1] - 4 + (n >> 1) % 2, 2, 3, '#a8323e'); return; }
    const s = G.PLACES[sel], [x, y, w] = s.tag, a = '#a8323e'; if (Math.sin(t * 5) > -.6) for (const [i, j, p, q] of [[x - 3, y - 3, w + 6, 1], [x - 3, y + 7, w + 6, 1], [x - 3, y - 3, 1, 11], [x + w + 2, y - 3, 1, 11]]) px(i, j, p, q, a);
    if (sel !== here) { const L = G.route(here, sel).pts; L.forEach((q, i) => { if ((i + (t * 9 | 0)) % 6 < 3) px(q[0], q[1], 1, 1, a); }); }
    const h = G.PLACES[here]; mark(h.x, h.y);
  };
})();
