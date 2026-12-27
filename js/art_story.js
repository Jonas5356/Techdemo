'use strict';
/* Bilder zur Handlung: Handschrift in Pixeln, Ostrowskis Zettel, der Abendbrief, Depeschen, Zeichen für den Rundgang */
(() => {
  const R = G.ramp, { hash, fbm } = G.noise, { sprite } = G.PX, S = G.SPRITES;
  /* ---------- Handschrift: neun Zeilen hoch, Grundlinie in Zeile 6, schräg gestellt ---------- */
  const x = (...r) => ['', '', '', ...r], Z = {
    a: x('.11', '1.1', '1.1', '.11'), b: ['1..', '1..', '1..', '11.', '1.1', '1.1', '11.'], c: x('.11', '1..', '1..', '.11'), d: ['..1', '..1', '..1', '.11', '1.1', '1.1', '.11'], e: x('.1.', '1.1', '11.', '.11'),
    f: ['.11', '1..', '1..', '11.', '1..', '1..', '1..', '1..'], g: x('.11', '1.1', '1.1', '.11', '..1', '11.'), h: ['1..', '1..', '1..', '11.', '1.1', '1.1', '1.1'], i: ['', '1', '', '1', '1', '1', '1'], j: ['', '.1', '', '.1', '.1', '.1', '.1', '.1', '1.'],
    k: ['1..', '1..', '1..', '1.1', '11.', '11.', '1.1'], l: ['1', '1', '1', '1', '1', '1', '1'], m: x('1111.', '1.1.1', '1.1.1', '1.1.1'), n: x('11.', '1.1', '1.1', '1.1'), o: x('.1.', '1.1', '1.1', '.1.'), p: x('11.', '1.1', '1.1', '11.', '1..', '1..'),
    q: x('.11', '1.1', '1.1', '.11', '..1', '..1'), r: x('1.1', '11.', '1..', '1..'), s: x('.11', '11.', '..1', '11.'), t: ['', '.1.', '.1.', '111', '.1.', '.1.', '.11'], u: x('1.1', '1.1', '1.1', '.11'), v: x('1.1', '1.1', '1.1', '.1.'), w: x('1.1.1', '1.1.1', '1.1.1', '.1.1.'),
    x: x('1.1', '.1.', '.1.', '1.1'), y: x('1.1', '1.1', '1.1', '.11', '..1', '11.'), z: x('111', '..1', '.1.', '111'), ß: ['.1.', '1.1', '1.1', '11.', '1.1', '1.1', '11.', '1..'], ä: ['', '1.1', '', '.11', '1.1', '1.1', '.11'], ö: ['', '1.1', '', '.1.', '1.1', '1.1', '.1.'], ü: ['', '1.1', '', '1.1', '1.1', '1.1', '.11'],
    A: ['.11.', '1..1', '1..1', '1111', '1..1', '1..1', '1..1'], B: ['111.', '1..1', '1..1', '111.', '1..1', '1..1', '111.'], C: ['.111', '1...', '1...', '1...', '1...', '1...', '.111'], D: ['111.', '1..1', '1..1', '1..1', '1..1', '1..1', '111.'], E: ['1111', '1...', '1...', '111.', '1...', '1...', '1111'], F: ['1111', '1...', '1...', '111.', '1...', '1...', '1...'],
    G: ['.111', '1...', '1...', '1.11', '1..1', '1..1', '.111'], H: ['1..1', '1..1', '1..1', '1111', '1..1', '1..1', '1..1'], I: ['111', '.1.', '.1.', '.1.', '.1.', '.1.', '111'], J: ['..11', '...1', '...1', '...1', '...1', '1..1', '.11.'], K: ['1..1', '1..1', '1.1.', '11..', '1.1.', '1..1', '1..1'], L: ['1...', '1...', '1...', '1...', '1...', '1...', '1111'],
    M: ['1...1', '11.11', '1.1.1', '1.1.1', '1...1', '1...1', '1...1'], N: ['1..1', '11.1', '11.1', '1.11', '1.11', '1..1', '1..1'], O: ['.11.', '1..1', '1..1', '1..1', '1..1', '1..1', '.11.'], P: ['111.', '1..1', '1..1', '111.', '1...', '1...', '1...'], R: ['111.', '1..1', '1..1', '111.', '1.1.', '1..1', '1..1'], S: ['.111', '1...', '1...', '.11.', '...1', '...1', '111.'],
    T: ['11111', '..1..', '..1..', '..1..', '..1..', '..1..', '..1..'], U: ['1..1', '1..1', '1..1', '1..1', '1..1', '1..1', '.11.'], V: ['1...1', '1...1', '1...1', '1...1', '.1.1.', '.1.1.', '..1..'], W: ['1...1', '1...1', '1...1', '1.1.1', '1.1.1', '11.11', '1...1'], Z: ['1111', '...1', '..1.', '..1.', '.1..', '1...', '1111'],
    0: ['', '.1.', '1.1', '1.1', '1.1', '1.1', '.1.'], 1: ['', '.1', '11', '.1', '.1', '.1', '.1'], 2: ['', '11.', '..1', '..1', '.1.', '1..', '111'], 3: ['', '11.', '..1', '.1.', '..1', '..1', '11.'], 4: ['', '1.1', '1.1', '1.1', '111', '..1', '..1'], 5: ['', '111', '1..', '11.', '..1', '..1', '11.'], 6: ['', '.11', '1..', '11.', '1.1', '1.1', '.1.'], 7: ['', '111', '..1', '..1', '.1.', '.1.', '.1.'], 8: ['', '.1.', '1.1', '.1.', '1.1', '1.1', '.1.'], 9: ['', '.1.', '1.1', '1.1', '.11', '..1', '11.'],
    Q: ['.11.', '1..1', '1..1', '1..1', '1..1', '1.1.', '.1.1'], Ä: ['1..1', '.11.', '1..1', '1111', '1..1', '1..1', '1..1'], Ö: ['1..1', '.11.', '1..1', '1..1', '1..1', '1..1', '.11.'], Ü: ['1..1', '....', '1..1', '1..1', '1..1', '1..1', '.11.'],
    è: ['1.', '.1', '', '.1.', '1.1', '11.', '.11'], ą: x('.11', '1.1', '1.1', '.11', '..1', '..1'), ę: x('.1.', '1.1', '11.', '.11', '..1', '..1'), ó: ['.1', '1.', '', '.1.', '1.1', '1.1', '.1.'], ł: ['.1.', '.1.', '.11', '11.', '.1.', '.1.', '.1.'], ż: ['', '.1.', '', '111', '..1', '.1.', '111'], ź: ['..1', '.1.', '', '111', '..1', '.1.', '111'], ć: ['..1', '.1.', '', '.11', '1..', '1..', '.11'], ś: ['..1', '.1.', '', '.11', '11.', '..1', '11.'], ń: ['..1', '.1.', '', '11.', '1.1', '1.1', '1.1'], '?': ['11.', '..1', '..1', '.1.', '.1.', '', '.1.'], '/': ['..1', '..1', '.1.', '.1.', '.1.', '1..', '1..'], '=': ['', '', '', '111', '', '111'],
    '.': ['', '', '', '', '', '', '1'], ',': ['', '', '', '', '', '', '.1', '1.'], '!': ['1', '1', '1', '1', '1', '', '1'], ':': ['', '', '', '', '1', '', '1'], '-': ['', '', '', '', '11'], ' ': ['', '', ''],
  };
  const breite = c => c === ' ' ? 2 : Math.max(...(Z[c] || Z[' ']).map(r => r.length)), lang = s => [...s].reduce((a, c) => a + breite(c) + 1, 0);
  // Text mit leicht unruhiger Grundlinie und schwankendem Tintenauftrag
  const schrift = (p, s, x0, y0, ink, o = {}) => { let q = x0; [...s].forEach((c, k) => { const g = Z[c]; if (g) { const dy = Math.round((hash(k >> 2, y0, 90 + (o.seed || 0)) - .5) * 1.2); g.forEach((r, j) => { const sl = /[A-ZÄÖÜ0-9li!]/.test(c) ? 0 : j < 3 ? 1 : j > 6 ? -1 : 0; [...r].forEach((b, i) => { if (b === '1') p.set(q + i + sl, y0 + j + dy, ink[hash(q >> 2, y0, 91) > .55 ? 1 : 0]); }); }); } q += breite(c) + 1; }); return q; };
  const umbruch = (s, w) => { const out = []; let z = ''; for (const wort of s.split(' ')) { const n = z ? z + ' ' + wort : wort; if (lang(n) > w && z) { out.push(z); z = wort; } else z = n; } out.push(z); return out; };
  G.schrift = schrift; G.schrift.fehlt = s => [...s].filter(c => !Z[c]); G.schrift.umbruch = umbruch; G.schrift.lang = lang;

  const TINTE = [[52, 44, 74], [84, 74, 104]], BRAUN = [[82, 52, 38], [118, 82, 60]], PAP = R('#e4d6b4', 9), blatt = (p, a, b, w, h, seed) => p.rect(a, b, w, h, (i, j) => { const e = Math.min(i - a, j - b, a + w - 1 - i, b + h - 1 - j); return p.rv(PAP, .78 + (fbm(i / 16, j / 13, seed) - .5) * .22 - (e < 1 ? .3 : e < 2 ? .1 : 0), i, j, .5); }), tisch = (p, W, H) => p.rect(0, 0, W, H, (i, j) => p.rv(R('#4a2e24', 8), .42 + (fbm(i / 34, j / 3, 905) - .5) * .5, i, j));

  /* ---------- Zeichen für die fünf Punkte des Rundgangs, 24×16 ---------- */
  const DACH = R('#a04a3a', 6), HELL = R('#e0cfa6', 6), HOLZ = R('#8a6240', 6), GRUEN = R('#6a7f48', 6), TANNE = R('#3f5a3c', 6), GELB = R('#caa04c', 6), WAS = R('#5e86a0', 6), GRAU = R('#8a8290', 6), INK = [54, 34, 34];
  const tanne = (p, a, b, h) => { for (let j = 0; j < h; j++) { const w = Math.floor(j * .42 + (j % 3) * .4); for (let i = -w; i <= w; i++) p.set(a + i, b - h + j, TANNE[i < 0 ? 4 : i === w ? 1 : 2]); } p.set(a, b, HOLZ[1]); };
  const wiese = p => p.rect(1, 13, 22, 2, (i, j) => GRUEN[(i * 3 + j) % 4 ? 3 : 4]);
  const BILD = {
    haus: p => { wiese(p); p.rect(3, 6, 18, 7, HELL[4]); p.rect(3, 12, 18, 1, HELL[2]); for (let k = 0; k < 5; k++) for (const j of [7, 10]) if (!(k === 2 && j === 10)) p.rect(5 + k * 3, j, 1, 2, INK); p.rect(11, 10, 2, 3, HOLZ[1]); for (let j = 0; j < 4; j++) p.rect(2 + j, 5 - j, 20 - j * 2, 1, DACH[4 - j]); p.rect(19, 1, 3, 12, (i) => GRAU[i === 19 ? 3 : 1]); },
    felder: p => { for (let k = 0; k < 6; k++) for (let i = 1; i < 23; i++) { const j = 5 + k * 2 - Math.round(Math.sin(i / 7) * (2 - k * .2)); p.set(i, j, k % 2 ? HOLZ[2] : GELB[4]); p.set(i, j + 1, k % 2 ? HOLZ[1] : GELB[2]); } for (const [a, b] of [[6, 7], [15, 10]]) { p.rect(a, b - 3, 1, 5, HOLZ[1]); p.rect(a - 1, b - 2, 3, 3, GELB[5]); } },
    wald: p => { wiese(p); for (const [a, b, h] of [[4, 13, 9], [19, 13, 10], [8, 13, 12], [15, 13, 12]]) tanne(p, a, b, h); p.rect(10, 11, 5, 3, HOLZ[2]); p.ell(12, 11, 2.6, 1.4, GELB, { v: .8, flat: true }); p.set(12, 11, HOLZ[1]); },
    alm: p => { p.poly([[1, 13], [9, 2], [14, 6], [18, 4], [23, 13]], GRAU, { v: .6 }); wiese(p); p.rect(1, 11, 22, 3, GRUEN[3]); p.rect(4, 8, 6, 4, HOLZ[3]); for (let j = 0; j < 3; j++) p.rect(3 + j, 7 - j, 8 - j * 2, 1, HOLZ[1]); p.rect(6, 10, 2, 2, INK); for (const [a, b] of [[14, 11], [18, 12], [16, 9]]) { p.rect(a, b, 3, 2, [238, 230, 212]); p.set(a + 3, b, INK); } },
    muehle: p => { p.rect(1, 12, 22, 3, (i, j) => WAS[(i + j * 2) % 5 ? 3 : 5]); p.rect(9, 5, 12, 7, (i, j) => HOLZ[j % 2 ? 2 : 3]); for (let j = 0; j < 4; j++) p.rect(8 + j, 4 - j, 14 - j * 2, 1, DACH[3 - (j >> 1)]); p.rect(15, 7, 2, 2, HELL[5]); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; p.set(6 + Math.cos(a) * 5, 9 + Math.sin(a) * 5, HOLZ[1]); } for (let k = 0; k < 4; k++) { const a = k / 4 * 3.1416; p.line(6 - Math.cos(a) * 4, 9 - Math.sin(a) * 4, 6 + Math.cos(a) * 4, 9 + Math.sin(a) * 4, HOLZ[3]); } },
  };
  const bild = (p, id, a, b) => { const q = new G.Pix(24, 16); BILD[id](q); for (let j = 0; j < 16; j++) for (let i = 0; i < 24; i++) { const c = q.get(i, j); if (c) p.set(a + i, b + j, c); } };
  const URL = {}; G.rundgangBild = id => URL[id] || (URL[id] = (() => { const p = new G.Pix(24, 16); BILD[id](p); return p.canvas().toDataURL(); })());

  /* ---------- Ostrowskis Zettel: fünf Tage, eine unleserliche Zeile, dann die Abreise ---------- */
  function zettel() {
    const W = 176, H = 176, p = new G.Pix(W, H); tisch(p, W, H); p.rect(18, 8, 144, 164, [34, 22, 22]); blatt(p, 16, 5, 144, 164, 911);
    for (const y of [59, 114]) p.rect(17, y, 142, 1, (i) => PAP[hash(i, y, 912) > .4 ? 4 : 5]); p.rect(88, 6, 1, 162, (i, j) => PAP[hash(i, j, 913) > .5 ? 4 : 5]);
    schrift(p, 'Rundgang', 28, 14, BRAUN); p.rect(27, 25, 44, 1, BRAUN[1]);
    const Z1 = [['1. Tag', 'Das Haus', 'haus'], ['2. Tag', 'Die Felder', 'felder'], ['3. Tag', 'Der Wald', 'wald'], ['4. Tag', 'Die Alm', 'alm'], null, ['5. Tag', 'Die Mühle', 'muehle'], ['6. Tag', 'Abreise', null]];
    Z1.forEach((z, k) => { const y = 34 + k * 18; if (!z) { schrift(p, 'Die Schä te', 62, y, BRAUN); for (let n = 0; n < 5; n++) { const b = y - 1 + n * 2; p.line(59 + n % 2, b + 1, 112 - n % 3, b - 1 + n % 2, BRAUN[n % 2 ? 0 : 1]); } let a0 = 58, b0 = y + 7; for (let n = 1; n < 30; n++) { const a = 58 + n * 1.85, b = n % 2 ? y - 2 + n * 7 % 3 : y + 8 - n * 5 % 3; p.line(a0 | 0, b0 | 0, a | 0, b | 0, BRAUN[0]); a0 = a; b0 = b; } return; } schrift(p, z[0], 28, y, BRAUN); schrift(p, z[1], 62, y, BRAUN); if (z[2]) bild(p, z[2], 124, y - 6); else p.rect(61, y + 9, 36, 1, BRAUN[0]); });
    return p.canvas();
  }

  /* ---------- Der Abendbrief: gefalteter Bogen, links das Wappen ---------- */
  function wappen(p, a, b) { const G1 = R('#a8843e', 6), RO = R('#8a2e34', 6); p.poly([[a - 7, b], [a + 7, b], [a + 7, b + 8], [a, b + 15], [a - 7, b + 8]], G1, { v: .7 }); p.poly([[a - 5, b + 2], [a + 5, b + 2], [a + 5, b + 7], [a, b + 12], [a - 5, b + 7]], RO, { v: .6 }); p.rect(a - 1, b + 4, 3, 6, G1[5]); for (const s of [-2, 0, 2]) p.set(a + s, b + 3, G1[5]); p.rect(a - 2, b + 4, 5, 1, G1[5]); p.rect(a - 2, b + 10, 5, 1, G1[4]); for (const s of [-5, 0, 5]) { p.rect(a + s, b - 4, 1, 3, G1[4]); p.set(a + s, b - 5, G1[5]); } p.rect(a - 6, b - 2, 13, 2, G1[3]); }
  function brief() {
    const W = 312, H = 176, SP = 128, p = new G.Pix(W, H), b = G.S.entwurf || G.S.briefe[G.S.briefe.length - 1] || { themen: [], summe: null }; tisch(p, W, H);
    p.rect(12, 8, 290, 164, [34, 22, 22]); blatt(p, 9, 5, 146, 164, 921); blatt(p, 155, 5, 146, 164, 922); for (let k = 0; k < 6; k++) p.rect(149 + k, 6, 1, 162, (i, j) => p.rv(PAP, .74 - k * .05, i, j)); p.rect(155, 6, 1, 162, PAP[8]);
    wappen(p, 82, 16);
    const text = G.briefText(b), n = b.themen.length, u = t => t.flatMap(q => q === null ? [] : q ? umbruch(q, SP) : ['']), oben = u(text.slice(0, G.briefKopf + n)), unten = u(text.slice(G.briefKopf + n)), links = 11, rest = oben.slice(links); // links Anrede und Bericht, rechts Zahl und Unterschrift
    oben.slice(0, links).forEach((z, k) => schrift(p, z, 18, 38 + k * 12, TINTE, { seed: k })); [...rest, ...(rest.length ? [''] : []), ...unten].forEach((z, k) => schrift(p, z, 164, (rest.length ? 18 : 42) + k * 12, TINTE, { seed: 20 + k }));
    // der Tintenfleck dort, wo die Feder zuletzt gelegen ist
    p.ell(286, 157, 2.6, 2.2, TINTE, { v: 0, flat: true }); p.set(290, 154, TINTE[1]); p.set(282, 160, TINTE[0]);
    return p.canvas();
  }

  /* ---------- Depesche der k. k. Telegrafenstation ---------- */
  function depesche() {
    const W = 220, H = 150, p = new G.Pix(W, H), F = R('#d8c088', 9), D = [92, 60, 44], b = G.S.post || { mahnung: true }; tisch(p, W, H);
    p.rect(13, 9, 200, 136, [34, 22, 22]); p.rect(10, 6, 200, 136, (i, j) => p.rv(F, .72 + (fbm(i / 15, j / 12, 931) - .5) * .24 - (Math.min(i - 10, j - 6, 209 - i, 141 - j) < 1 ? .3 : 0), i, j, .5));
    const t = (s, x0, y0, c = D) => G.PX.text(p, s, x0, y0, c); t('K. K. TELEGRAPHENSTATION TURZANY', 46, 13); p.rect(16, 21, 188, 1, D); p.rect(16, 23, 188, 1, D); t('AUFGEGEBEN IN: WIEN', 18, 28); t('AN: HOLLERER, HLYBOKE', 18, 36); p.rect(16, 44, 188, 1, D); for (let k = 0; k < 7; k++) p.rect(16, 58 + k * 11, 188, 1, (i) => F[i % 3 ? 5 : 4]);
    const worte = G.depeschenText(G.S, b).map(s => s + ' STOP').join(' ').concat(' WYSZOMIRSKI').split(' '), z = ['']; for (const w of worte) { const n = z[z.length - 1] ? z[z.length - 1] + ' ' + w : w; if (n.length > 45) z.push(w); else z[z.length - 1] = n; }
    z.forEach((s, k) => t(s, 18, 51 + k * 11, [44, 38, 58]));
    p.pid++; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283; if (hash(k, 3, 932) > .2) { p.set(184 + Math.cos(a) * 11, 126 + Math.sin(a) * 11, [120, 58, 70]); p.set(184 + Math.cos(a) * 8, 126 + Math.sin(a) * 8, [140, 80, 88]); } } t('TURZANY', 171, 124, [120, 58, 70]);
    return p.canvas();
  }
  Object.assign(G.VIEWS, { rundgang: { paint: zettel }, abendbrief: { paint: brief, frisch: true }, depesche: { paint: depesche, frisch: true } }); for (const k of ['rundgang', 'abendbrief', 'depesche']) Object.assign(G.VIEWS[k], { pixel: true, cap: '' });

  /* ---------- Auf dem Schreibtisch ---------- */
  S.briefzu = () => sprite(20, 12, p => { p.pid++; p.poly([[1, 4], [17, 2], [19, 9], [3, 11]], PAP, { v: .84 }); p.line(2, 4, 11, 7, PAP[3]); p.line(17, 3, 11, 7, PAP[3]); p.ell(11, 7, 1.8, 1.6, R('#a02c34', 6), { v: .6 }); });
  S.depesche = () => sprite(20, 12, p => { p.pid++; p.poly([[2, 2], [16, 3], [18, 10], [1, 10]], R('#d8c088', 8), { v: .7 }); for (let k = 0; k < 3; k++) p.rect(4 + (k & 1), 5 + k * 2, 9, 1, [92, 60, 44]); });
})();
