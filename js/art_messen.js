'use strict';
/* Bilder zur Vermessung: Feldskizze, Zeichnung von der Alm, Onufrys Heft und die Lücke im Regal; dazu Messkette und Stäbchen auf dem Acker */
(() => {
  const R = G.ramp, { hash, fbm } = G.noise, { sprite } = G.PX, S = G.SPRITES, T = G.T, schrift = (...a) => G.schrift(...a);
  const TINTE = [[52, 44, 74], [84, 74, 104]], BRAUN = [[82, 52, 38], [118, 82, 60]], BLEI = [[92, 88, 104], [128, 122, 134]], ROT = [[156, 52, 56], [186, 84, 80]], BLAU = [[44, 66, 120], [78, 100, 150]], VIO = [[116, 70, 136], [150, 104, 166]], PAP = R('#e4d6b4', 9), ALT = R('#d6c298', 9);
  const tisch = (p, W, H) => p.rect(0, 0, W, H, (i, j) => p.rv(R('#4a2e24', 8), .42 + (fbm(i / 34, j / 3, 905) - .5) * .5, i, j));
  const blatt = (p, a, b, w, h, seed, r = PAP) => { p.rect(a + 3, b + 3, w, h, [34, 22, 22]); p.rect(a, b, w, h, (i, j) => { const e = Math.min(i - a, j - b, a + w - 1 - i, b + h - 1 - j); return p.rv(r, .78 + (fbm(i / 16, j / 13, seed) - .5) * .22 - (e < 1 ? .3 : e < 2 ? .1 : 0), i, j, .5); }); };
  // Strich mit schwankendem Druck; luecke: gestrichelt
  const strich = (p, x0, y0, x1, y1, c, o = {}) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L); for (let k = 0; k <= n; k++) { if (o.luecke && k % 6 > 2) continue; if (o.rauh && hash(k, x0 | 0, 951) < o.rauh) continue; const u = k / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(k / 9 + x0) * .3; p.set(x, y, c[hash(k >> 1, y0 | 0, 952) > .6 ? 1 : 0]); if (o.dick) p.set(x, y + 1, c[1]); } };

  /* ---------- Feldskizze: ein Dreieck, dessen lange Seite nicht mehr zwischen die beiden anderen passt ---------- */
  // Mappe 12, 9 und 15 Ketten; a: Punkt im Nordwesten, b: Nordosten, c: Südosten
  function feldskizze() {
    const W = 232, H = 156, p = new G.Pix(W, H), m = G.S.mess || {}; tisch(p, W, H); blatt(p, 8, 6, 214, 142, 953); for (let k = 0; k < 8; k++) p.rect(9, 20 + k * 16, 212, 1, (i, j) => PAP[hash(i, j, 954) > .3 ? 6 : 7]);
    const E = 8.4, a = [26, 32], b = [26 + 12 * E, 32], c = [26 + 12 * E, 32 + 9 * E], zahl = (n, x, y, ink) => schrift(p, String(n), x, y, ink), punkt = ([x, y]) => { p.rect(x - 2, y - 2, 5, 5, TINTE[0]); p.rect(x - 1, y - 1, 3, 3, PAP[7]); };
    strich(p, ...a, ...b, m.nord ? TINTE : BLEI, { luecke: !m.nord, dick: !!m.nord }); strich(p, ...b, ...c, m.ost ? TINTE : BLEI, { luecke: !m.ost, dick: !!m.ost }); strich(p, ...c, ...a, BLEI, { luecke: true });
    if (m.nord) zahl(m.nord * 10, 70, 19, TINTE); if (m.ost) zahl(m.ost * 10, b[0] + 6, 66, TINTE);
    // dieselbe Richtung, aber mit der gemessenen Länge: der Strich schießt über den ersten Punkt hinaus
    if (m.quer) { const n = m.quer[0], u = n / 15, q = [c[0] + (a[0] - c[0]) * u, c[1] + (a[1] - c[1]) * u], x = Math.max(12, q[0]), y = c[1] + (x - c[0]) * (a[1] - c[1]) / (a[0] - c[0]); strich(p, c[0], c[1] + 3, x, y + 3, TINTE, { dick: true }); for (let k = 0; k <= n; k++) { const v = k / n, X = c[0] + (q[0] - c[0]) * v, Y = c[1] + 3 + (q[1] - c[1]) * v; if (X > 11) { p.set(X + 1, Y - 2, TINTE[0]); p.set(X + 1, Y - 1, TINTE[0]); p.set(X - 1, Y + 3, TINTE[0]); } } zahl(n * 10, 50, 78, TINTE); schrift(p, '?', 14, 38, ROT); }
    [a, b, c].forEach(punkt);
    // die Platte dort, wo der Querstrich darüber läuft
    p.ell(77, 71, 5, 3, R('#9a94a0', 6), { v: .5, flat: true }); p.ell(77, 71, 3, 1.6, PAP, { v: .8, flat: true });
    // rechts: Mappe und Kette nebeneinander, darunter jeder Tag einzeln
    p.rect(148, 14, 1, 128, PAP[4]); schrift(p, 'Mappe', 153, 14, BRAUN); schrift(p, 'Kette', 188, 14, BRAUN); p.rect(152, 25, 64, 1, BRAUN[1]);
    [['nord', 120], ['ost', 90], ['quer', 150]].forEach(([k, soll], i) => { zahl(soll, 156, 30 + i * 13, BRAUN); const v = m[k]; if (v) zahl((k === 'quer' ? v[0] : v) * 10, 191, 30 + i * 13, k === 'quer' ? ROT : TINTE); });
    if (m.tage && m.tage.length) { p.rect(152, 72, 64, 1, PAP[4]); m.tage.slice(-5).forEach(([t, h, z], i) => { schrift(p, `Tag ${t}:`, 153, 77 + i * 12, BLEI); schrift(p, `${h * 10} / ${z * 10}`, 182, 77 + i * 12, ROT); }); }
    return p.canvas();
  }

  /* ---------- Von der Kante der Alm gezeichnet: Furchen um die Platte, violette Bäume in Bögen um die Schächte ---------- */
  let fb = null; const furchenbild = () => fb || (fb = (() => {
    const W = 240, H = 156, p = new G.Pix(W, H), f = G.ROOMS.felder.furrow, FX = 88, FY = 84, s = 1.75, X0 = 10, Y0 = 6, BW = 218, BH = 142, MX = 190, MY = 112; tisch(p, W, H); blatt(p, 8, 5, 222, 144, 955);
    const FELD = G.ROOMS.felder.strokes.filter(q => q.poly && 'ahujv'.includes(q.ch)).map(q => q.poly.map(([X, Z]) => [FX + (X - 32.5) * s, FY + (Z - 25.5) * s])), drin = (x, y) => FELD.some(q => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [a, b] = q[i], [d, e] = q[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; });
    const mod = (a, b) => ((a % b) + b) % b;
    for (let y = Y0 + 2; y < Y0 + BH - 2; y++) for (let x = X0 + 2; x < X0 + BW - 2; x++) { const X = 32.5 + (x - FX) / s, Z = 25.5 + (y - FY) / s, d = f(X, Z), feld = drin(x, y), per = feld ? 2.9 : 6.4, g = mod(d, per), dm = Math.hypot(x - MX, (y - MY) * 1.25); if (dm < 58 && !feld) continue; if (g < .62 && hash(x, y, 956) > (feld ? .14 : .62)) p.set(x, y, BLEI[feld && d < 14 ? 0 : 1]); }
    // Bäume um die Schächte: jeder Bogen ein Stück weiter
    for (let r = 0; r < 4; r++) { const q = 15 + r * 11, n = Math.round(q * 1.05); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r * .4, x = MX + Math.cos(a) * q, y = MY + Math.sin(a) * q * .8; if (x > X0 + BW - 6 || y > Y0 + BH - 6 || x < X0 + 4 || drin(x, y) || hash(k, r, 957) < .16) continue; for (let j = 0; j < 5; j++) for (let i = -(j >> 1); i <= j >> 1; i++) p.set(x + i, y - 5 + j, VIO[(i + j) & 1]); p.set(x, y, VIO[0]); } }
    // Platte, Bohrturm, Dorf, Schloss
    p.ell(FX, FY, 4.6, 3, BLEI, { v: .2, flat: true }); p.ell(FX, FY, 2.4, 1.4, PAP, { v: .8, flat: true });
    for (const q of [-1, 1]) p.line(MX + q * 5, MY + 4, MX + q, MY - 11, TINTE[0]); for (const [j, b] of [[2, 4], [-3, 3], [-8, 2]]) p.line(MX - b, MY + j, MX + b, MY + j, TINTE[0]);
    for (let k = 0; k < 9; k++) { const x = Math.round(112 + (k % 5) * 10 + (k > 4 ? 5 : 0) + hash(k, 1, 958) * 3), y = Math.round(17 + (k > 4 ? 10 : 0) + hash(k, 2, 958) * 3); p.rect(x, y, 4, 3, TINTE[1]); p.line(x - 1, y - 1, x + 2, y - 3, TINTE[0]); p.line(x + 2, y - 3, x + 5, y - 1, TINTE[0]); }
    p.rect(182, 24, 17, 6, TINTE[1]); p.rect(181, 22, 19, 2, TINTE[0]); p.rect(188, 16, 4, 7, TINTE[0]);
    return p; })());
  const furchenview = () => { const q = furchenbild(), c = q.canvas(), m = G.S.mess; if (!m || !(m.nord || m.ost || m.quer)) return c; const p = new G.Pix(c.width, c.height), s = 1.75, at = (X, Z) => [88 + (X - 32.5) * s, 84 + (Z - 25.5) * s], [a, b, d] = [at(19.2, 15.4), at(50.4, 16), at(50.4, 37)]; if (m.nord) strich(p, ...a, ...b, ROT, { dick: true }); if (m.ost) strich(p, ...b, ...d, ROT, { dick: true }); if (m.quer) strich(p, ...d, ...a, ROT, { dick: true }); const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0); x.drawImage(p.canvas(), 0, 0); return o; }; // was schon gemessen ist, rot darüber

  /* ---------- Onufrys Heft: kariertes Papier, braune Tinte. Zahlen in Klaftern ---------- */
  const heftseite = (seed, fn) => { const W = 208, H = 160, p = new G.Pix(W, H); tisch(p, W, H); p.rect(9, 9, 194, 146, [30, 20, 22]); p.rect(6, 6, 194, 146, (i, j) => R('#4a4a44', 6)[(hash(i >> 1, j >> 1, seed) * 2 | 0) + 1]); for (const a of [9, 104]) blatt(p, a, 9, 93, 139, seed + a, ALT); for (let k = 0; k < 5; k++) p.rect(99 + k, 10, 1, 137, (i, j) => p.rv(ALT, .7 - k * .06, i, j)); fn(p); return p.canvas(); };
  const turm = (p, x, y) => { p.line(x - 3, y + 6, x, y - 2, BRAUN[0]); p.line(x + 3, y + 6, x, y - 2, BRAUN[0]); p.line(x - 2, y + 3, x + 2, y + 3, BRAUN[0]); };
  const reihe = (p, a, von, zeilen) => zeilen.forEach(([j, z, t, c = BRAUN], k) => { const y = von + k * 12; schrift(p, String(j), a, y, c); if (z) schrift(p, String(z), a + 44, y, c); if (t) turm(p, a + 33, y); });
  function heft1() { return heftseite(960, p => {
    const a = [22, 40], b = [84, 40], c = [84, 86]; strich(p, ...a, ...b, BRAUN); strich(p, ...b, ...c, BRAUN); strich(p, ...c, ...a, BRAUN); for (const [x, y] of [a, b, c]) p.rect(x - 1, y - 1, 3, 3, BRAUN[0]); p.ell(47, 61, 3, 2, BRAUN, { v: 0, flat: true }); schrift(p, '120', 46, 28, BRAUN); schrift(p, '90', 88, 60, BRAUN); schrift(p, '150', 34, 70, BRAUN); schrift(p, '1851', 18, 14, BRAUN);
    reihe(p, 116, 16, [1851, 1852, 1853, 1854, 1855, 1856, 1857].map(j => [j, 150])); for (let k = 0; k < 3; k++) p.set(124, 104 + k * 4, BRAUN[0]); reihe(p, 116, 120, [[1872, 150], [1873, 150]]); }); }
  function heft2() { return heftseite(970, p => { const m = G.S.mess, neu = m && m.tage ? m.tage.slice(-3) : [];
    reihe(p, 18, 16, [[1874, 152, 1], [1875, 152], [1878, 152], [1879, 154, 1], [1880, 154], [1884, 154], [1885, 157, 1], [1886, 157], [1890, 157], [1891, 161, 1]]);
    reihe(p, 116, 16, [[1892, 161], [1893, 161], [1898, 161], [1899, 161], [1900, 161]]); p.rect(114, 77, 74, 1, BRAUN[1]); neu.forEach(([t, h], k) => { schrift(p, `Tag ${t}`, 116, 82 + k * 12, BLAU); schrift(p, String(h * 10), 160, 82 + k * 12, BLAU); }); }); }
  function heft3() { return heftseite(980, p => {
    const satz = (j, s, a, y) => { schrift(p, j, a, y, BRAUN); G.schrift.umbruch(s, 80).forEach((z, k) => schrift(p, z, a, y + 12 + k * 12, BRAUN, { seed: y + k })); };
    satz('1874', 'Kopią. Nie ja.', 16, 16); satz('1885', 'Dolina rośnie.', 16, 58); satz('1891', 'Kto im pokazał drogę?', 112, 16); p.rect(111, 52, 62, 1, BRAUN[0]); p.rect(112, 54, 58, 1, BRAUN[1]); satz('1900', 'Kto będzie mierzył po mnie?', 112, 74); }); }

  /* ---------- Die Reihe der Hefte im Arbeitszimmer: gleiche Rücken, dazwischen eine Lücke ---------- */
  function hefte() { const W = 190, H = 96, p = new G.Pix(W, H), HO = R('#5a3a28', 8), RU = R('#5c5a50', 8); p.rect(0, 0, W, H, (i, j) => p.rv(HO, .22 + (fbm(i / 20, j / 3, 990) - .5) * .2, i, j)); let x = 8; for (let k = 0; k < 20; k++) { const w = 7 + (hash(k, 1, 991) * 3 | 0), h = 58 + (hash(k, 2, 991) * 4 | 0); if (k === 11) { p.rect(x, 18, w + 1, 60, [20, 13, 15]); p.rect(x, 75, w + 1, 3, (i) => HO[i % 3 ? 5 : 6]); x += w + 1; continue; } if (x + w > W - 6) break; p.rect(x, 78 - h, w, h, (i, j) => p.rv(RU, .56 + (i === x ? .2 : i === x + w - 1 ? -.3 : 0) + (fbm(i / 3, j / 9, 992 + k) - .5) * .2, i, j)); p.rect(x + 1, 78 - h + 9, w - 2, 1, RU[1]); p.rect(x + 1, 68, w - 2, 1, RU[1]); x += w; }
    p.rect(0, 78, W, 7, (i, j) => p.rv(HO, .8 - (j - 78) * .09 + (fbm(i / 18, j / 2, 993) - .5) * .2, i, j)); p.rect(0, 85, W, 11, (i, j) => p.rv(HO, .16, i, j)); p.rect(0, 0, W, 9, (i, j) => p.rv(HO, .5 - j * .05, i, j)); for (let i = 0; i < W; i++) if (hash(i, 0, 994) > .3 && !(i > 100 && i < 110)) p.set(i, 77 + (hash(i, 1, 994) * 2 | 0), [176, 160, 136], 150); return p.canvas(); }

  const V = { feldskizze: [feldskizze, 1], furchenbild: [furchenview, 1], heft1: [heft1], heft2: [heft2, 1], heft3: [heft3], hefte: [hefte] };
  for (const [k, [paint, frisch]] of Object.entries(V)) G.VIEWS[k] = { paint, pixel: true, cap: '', frisch: !!frisch };

  /* ---------- Auf dem Acker: Stäbchen und Kette, abhängig davon, wie weit Vasyl gekommen ist ---------- */
  G.PROP.messung = o => { const c = document.createElement('canvas'); c.width = c.height = 1; return { c, ox: 0, oy: 1, luft: (x, t, X, Y) => { const m = G.messung; if (!m) return; const px = a => Math.round(X + a * T), pz = a => Math.round(Y + a * T);
    for (let k = 0; k <= m.n; k++) { if (m.zurueck ? k * m.L / m.n > m.s - .2 : k > m.da) continue; const [a, b] = G.aufWeg(m, k * m.L / m.n), u = px(a), v = pz(b); x.fillStyle = 'rgba(30,18,26,.4)'; x.fillRect(u, v, 6, 1); x.fillStyle = '#e8d8b0'; x.fillRect(u, v - 9, 1, 9); x.fillStyle = '#a8845a'; x.fillRect(u + 1, v - 9, 1, 9); x.fillStyle = '#c0403c'; x.fillRect(u - 1, v - 11, 4, 3); }
    const [a, b] = [G.player, m.wer]; if (!b || b.hidden) return; const x0 = px(a.x), y0 = pz(a.z) - 13, x1 = px(b.x), y1 = pz(b.z) - 13, n = Math.max(6, Math.hypot(x1 - x0, y1 - y0) / 2 | 0); for (let k = 0; k <= n; k++) { const u = k / n; const X1 = Math.round(x0 + (x1 - x0) * u), Y1 = Math.round(y0 + (y1 - y0) * u + Math.sin(u * 3.1416) * 7); x.fillStyle = '#2c2836'; x.fillRect(X1, Y1 + 1, 2, 1); x.fillStyle = k & 1 ? '#c8c6d0' : '#eeecf4'; x.fillRect(X1, Y1, 2, 1); } } }; };
  // Unter dem Strohsack schaut eine Ecke hervor
  S.heftecke = () => sprite(14, 9, p => { p.pid++; p.poly([[1, 3], [10, 1], [12, 6], [3, 8]], R('#5c5a50', 7), { v: .62 }); p.line(3, 8, 12, 6, ALT[6]); p.line(3, 7, 12, 5, ALT[4]); });
})();
