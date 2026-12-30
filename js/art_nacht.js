'use strict';
/* Bilder zur ersten Nacht im Schloss: das Tablett auf dem Schreibtisch, der Wollfaden auf dem Stuhl, das offene Fenster und was am Morgen daran zu sehen ist,
   die Mühlsteine einzeln (damit sie rücken können) und die Gittertür vor dem Raum unter dem Haus */
(() => {
  const roh = (w, h, fn, ox) => ({ c: G.pix(w, h, fn), ox: ox ?? w / 2, oy: 2, center: true }); // ohne Umrisslinie
  const { T, ramp: R } = G, S = G.SPRITES, P = G.PROP, { mk, sprite } = G.PX, { hash, fbm } = G.noise;
  const WH = R('#dcd6c6', 8), HO = R('#8a5e3a', 8), IRON = R('#54525c', 8), ST = R('#a89c88', 8, .9), DK = [[16, 10, 14], [16, 10, 14]], WO = R('#8e8a86', 7);

  // Tablett: v 1 voll, v 2 leer gegessen
  S.tablett = (v = 1) => sprite(40, 24, p => {
    p.pid++; p.ell(19, 16, 18, 6.4, HO, { v: .4 }); p.ell(19, 15, 18, 6.4, HO, { v: .7, rim: .2 }); p.ell(19, 15.4, 15.6, 5, HO, { v: .56, flat: true });
    p.pid++; p.ell(15, 14, 8.4, 4, WH, { v: .86, rim: .2 }); p.ell(15, 13.8, 6, 2.6, v === 1 ? R('#a8703a', 7) : WH, { v: v === 1 ? .6 : .6, flat: true });
    if (v === 1) { for (const [x, y] of [[12, 13], [16, 14], [18, 13]]) p.set(x, y, [120, 140, 70]); p.pid++; p.ell(27, 16, 5, 3, R('#8a5230', 7), { spec: .2 }); }
    else { for (const [x, y] of [[12, 14], [14, 13], [17, 14], [18, 13]]) p.set(x, y, [96, 88, 110]); p.set(26, 16, [130, 90, 56]); p.set(28, 17, [130, 90, 56]); }
    p.pid++; p.rect(31, v === 1 ? 5 : 5, 4, 8, (i, j) => v === 1 && j > 5 ? [118 + (i - 31) * 12, 34, 44] : [196, 206, 210]); p.rect(32, 13, 2, 2, [196, 206, 210]); p.rect(30, 15, 6, 1, [196, 206, 210]);
    p.line(5, 15, 9, 18, WH[6]);
  }, 19);

  S.nichts = () => roh(4, 4, () => {}); // unsichtbar, nur zum Anfassen

  // Ein Faden graue Wolle auf dem Polster
  S.wollfaden = () => roh(18, 8, p => { [[2, 5], [4, 4], [6, 3], [8, 4], [10, 5], [12, 4], [13, 3], [15, 3]].forEach(([x, y], k, a) => { const n = a[k + 1]; if (n) p.line(x, y, n[0], n[1], WO[6]); p.set(x, y + 1, WO[3]); }); }, 9);

  // Zwei Fensterflügel, nach innen aufgeschlagen. Genau so groß wie das Fenster zum Hof (58 x 82)
  S.fensterauf = () => sprite(58, 82, p => { for (const s of [0, 1]) { const X = x => s ? 57 - x : x; for (let k = 0; k < 11; k++) for (let j = 6 + (k * .5 | 0); j < 74 - (k * .2 | 0) + 4; j++) { const rahmen = k < 1 || k > 9 || j < 9 + k * .5 || j > 73 || Math.abs(j - 40) < 1; p.set(X(8 + k), j, rahmen ? WH[k > 9 ? 7 : 5] : R('#5a6a86', 7)[(j + k * 3) % 23 < 5 ? 5 : 3]); } } }, 29);
  // Am Morgen, von außen: ein beschlagener Fleck, darin eine Hand. Die Finger sind zu lang
  S.handspur = () => roh(30, 40, p => {
    p.rect(0, 0, 30, 40, (i, j) => { const e = Math.hypot((i - 15) / 13, (j - 20) / 18) + (fbm(i / 5, j / 5, 1301) - .5) * .5; return e < 1 && (e < .7 || hash(i, j, 1302) > (e - .7) * 3.2) ? [214, 220, 222] : null; });
    const H = [74, 80, 92]; p.ell(15, 28, 5.4, 5.6, [H, H], { v: 0, flat: true }); for (const [x0, y0, x1, y1] of [[10.6, 26, 6, 9], [13.4, 24, 11.6, 5], [16.4, 24, 17, 4], [19.2, 25, 22.4, 8], [10.4, 30, 4, 25]]) p.cap(x0, y0, x1, y1, 1.5, 1, [H, H]);
    for (const x of [12, 17, 20]) for (let j = 33; j < 33 + (x % 5) * 1.4 + 3; j++) p.set(x, j, H); }, 15);
  S.nassbrett = () => roh(46, 34, p => { for (let k = 0; k < 9; k++) { const x = 3 + k * 4.8 + hash(k, 1, 1303) * 3 | 0; p.ell(x, 2, 3, 1.2, R('#7890a8', 6), { v: .7, flat: true }); if (k % 2) for (let j = 3; j < 6 + hash(k, 2, 1303) * 22; j++) p.set(x, j, [78, 100, 124], 230); } }, 23);

  // Die beiden Mühlsteine ohne die Klappe darunter
  P.mahlsteine = o => { const w = o.w * T, d = o.d * T; return mk(w, d, (p, X, Y) => { for (const [x, y, r] of [[.28, .5, 11], [.7, .52, 12]]) { p.pid++; const a = X + w * x, b = Y + d * y; p.ell(a, b + 4, r, r * .62, ST, { v: .3 }); p.pid++; p.ell(a, b, r, r * .62, ST, { v: .68, rim: .14 }); p.ell(a, b, 2.6, 1.7, DK, { v: 0 }); for (let k = 0; k < 6; k++) p.line(a + Math.cos(k * 1.05) * 4, b + Math.sin(k * 1.05) * 2.4, a + Math.cos(k * 1.05 + .3) * (r - 2), b + Math.sin(k * 1.05 + .3) * (r - 2) * .62, ST[3]); } }); };

  // Gittertür im Durchgang. zu: davor ein Vorhängeschloss; auf: der Flügel steht nach hinten, das Schloss hängt am Haken neben dem Bogen
  S.kellergitter = (v = 'zu') => sprite(76, 92, p => {
    const cx = 38, sp = 38, oben = x => sp - Math.sqrt(Math.max(0, 25 * 25 - (x - cx) * (x - cx)));
    if (v === 'zu') {
      for (let x = 15; x <= 61; x += 6) for (let j = Math.ceil(oben(x)); j < 91; j++) { p.set(x, j, IRON[5]); p.set(x + 1, j, IRON[2]); }
      p.pid++; for (const y of [40, 62, 86]) p.rect(13, y, 50, 3, (i, j) => IRON[j === y ? 7 : j === y + 1 ? 5 : 2]);
      p.pid++; p.rect(55, 58, 8, 11, (i, j) => IRON[4 - (i > 60 ? 1 : 0)]);
      const GE = R('#a8843c', 7); p.pid++; for (const x of [56, 61]) p.rect(x, 62, 1, 5, IRON[7]); p.rect(56, 61, 6, 1, IRON[7]); p.rect(54, 66, 10, 8, (i, j) => p.rv(GE, .84 - (i - 54) * .05 - (j - 66) * .04, i, j)); p.rect(58, 69, 2, 3, [20, 14, 18]);
    } else {
      for (let j = 26; j < 91; j++) { p.set(14, j, IRON[4]); p.set(17, j, IRON[5]); p.set(20, j, IRON[3]); } for (const y of [40, 62, 86]) p.rect(13, y, 9, 2, (i, j) => IRON[j === y ? 6 : 3]);
      const GE = R('#a8843c', 7); p.pid++; p.rect(68, 47, 3, 2, IRON[7]); p.rect(69, 48, 1, 5, IRON[6]); p.rect(66, 52, 1, 4, IRON[7]); p.rect(66, 51, 6, 1, IRON[7]); p.rect(71, 52, 1, 6, IRON[7]); p.pid++; p.rect(64, 58, 9, 8, (i, j) => p.rv(GE, .84 - (i - 64) * .05 - (j - 58) * .04, i, j)); p.rect(68, 61, 2, 3, [20, 14, 18]);
    } }, 38);
})();
