'use strict';
/* Bilder zur Sprache: das ruthenisch-deutsche Handwörterbuch, dazu Seil, Korb und Brot an der Klause */
(() => {
  const R = G.ramp, { hash, fbm } = G.noise, { sprite } = G.PX, S = G.SPRITES, T = G.T;
  /* ---------- Druckschrift: kyrillische Kleinbuchstaben, sieben Zeilen hoch, Grundlinie in Zeile 5 ---------- */
  const y = (...r) => ['', '', ...r], K = {
    а: y('.11.', '..11', '1.11', '.111'), б: ['.111', '1...', '111.', '1..1', '1..1', '.11.'], в: y('111.', '111.', '1..1', '111.'), г: y('111', '1..', '1..', '1..'), д: y('.11.', '.11.', '.11.', '1111', '1..1'), е: y('.11.', '1111', '1...', '.111'),
    ж: y('1.1.1', '.111.', '.111.', '1.1.1'), з: y('111.', '.11.', '...1', '111.'), и: y('1..1', '1.11', '11.1', '1..1'), і: ['1', '', '1', '1', '1', '1'], й: ['.11.', '', '1..1', '1.11', '11.1', '1..1'], к: y('1.1', '11.', '11.', '1.1'), л: y('.11', '1.1', '1.1', '1.1'),
    м: y('1...1', '11.11', '1.1.1', '1...1'), н: y('1..1', '1111', '1..1', '1..1'), о: y('.11.', '1..1', '1..1', '.11.'), п: y('1111', '1..1', '1..1', '1..1'), р: y('111.', '1..1', '1..1', '111.', '1...'), с: y('.111', '1...', '1...', '.111'), т: y('111', '.1.', '.1.', '.1.'), у: y('1..1', '1..1', '.111', '...1', '.11.'),
    х: y('1.1', '.1.', '.1.', '1.1'), ц: y('1..1.', '1..1.', '1..1.', '11111', '....1'), ч: y('1..1', '1..1', '.111', '...1'), ш: y('1.1.1', '1.1.1', '1.1.1', '11111'), ь: y('1..', '11.', '1.1', '11.'), я: y('.111', '1..1', '.111', '1..1'), ї: ['1.1', '', '.1.', '.1.', '.1.', '.1.'], '’': ['1', '1'], '-': y('', '11'), ',': y('', '', '', '1', '1'), ' ': ['..'],
  };
  const druck = (p, s, x, b, ink) => { for (const c of s) { const g = K[c] || K[' ']; g.forEach((r, j) => [...r].forEach((q, i) => { if (q === '1') p.set(x + i, b + j, ink[hash(x + i, b + j, 1001) > .82 ? 1 : 0]); })); x += Math.max(...g.map(r => r.length)) + 1; } return x; };
  G.druckFehlt = s => [...s].filter(c => !K[c]);
  const SCHWARZ = [[44, 36, 40], [92, 80, 78]], BRAUN = [[96, 54, 34], [132, 84, 56]], PAP = R('#dcccA6', 9), LED = R('#5a3426', 8);
  // Aufgeschlagen bei B, K und O. null: Stichwort ohne Bedeutung
  const SEITEN = [[['боятися', 'fürchten'], ['брат', 'Bruder'], ['будити', 'wecken', 1], ['буря', 'Sturm'], ['вікно', 'Fenster'], ['внизу', null], ['вночі', 'nachts'], ['вода', 'Wasser'], ['ворота', 'Tor']], [['камінь', 'Stein'], ['кликати', 'rufen', 1], ['ключ', 'Schlüssel'], ['коза', 'Ziege'], ['криниця', 'Brunnen'], ['озиватися', '', 1], ['олія', 'Öl'], ['орати', 'pflügen'], ['осінь', 'Herbst']]];
  K.ю = y('1.11.', '111.1', '1.1.1', '1.11.');
  G.VIEWS.woerterbuch = { pixel: true, cap: '', paint() {
    const W = 236, H = 164, p = new G.Pix(W, H); p.rect(0, 0, W, H, (i, j) => p.rv(R('#4a2e24', 8), .42 + (fbm(i / 34, j / 3, 905) - .5) * .5, i, j));
    p.rect(11, 11, 220, 147, [30, 20, 22]); p.rect(7, 7, 222, 148, (i, j) => p.rv(LED, .5 + (fbm(i / 6, j / 6, 1002) - .5) * .3, i, j));
    for (const a of [10, 118]) p.rect(a, 9, 108, 143, (i, j) => { const u = a < 100 ? 117 - i : i - 118, e = Math.min(j - 9, 151 - j, a < 100 ? i - 10 : 225 - i); return p.rv(PAP, .8 + (fbm(i / 17, j / 14, 1003 + a) - .5) * .2 - (u < 9 ? (9 - u) * .045 : 0) - (e < 1 ? .25 : 0) - (fbm(i / 40, j / 40, 1004) > .62 ? .07 : 0), i, j, .5); });
    SEITEN.forEach((z, s) => { const a = s ? 128 : 17; druck(p, s ? 'к - о' : 'б - в', a + 36, 13, SCHWARZ); p.rect(a, 22, 92, 1, SCHWARZ[1]);
      z.forEach(([k, de, weg], n) => { const b = 27 + n * 13.4 | 0, x = druck(p, k, a, b, SCHWARZ); if (de) G.schrift(p, de, Math.max(x + 5, a + 46), b - 1, SCHWARZ, { seed: 3 });
        if (weg) for (let r = 0; r < 3; r++) for (let i = r === 1 ? 0 : k.length * 4.6 | 0; i < 88; i++) { const v = b + 1.4 + r * 1.7 + Math.sin(i / 7 + r * 2 + n) * .9 + (hash(i >> 2, r + n, 1005) - .5); p.set(a - 2 + i, v, BRAUN[hash(i, r, 1006) > .7 ? 1 : 0]); }
        if (de === null) for (let i = 0; i < 38; i++) for (let j = 0; j < 8; j++) if (hash(i, j, 1007) > .35) p.set(a + 46 + i, b - 1 + j, PAP[hash(i, j, 1008) > .5 ? 8 : 5]); }); });
    G.schrift(p, 'Nie mówić.', 172, 143, BRAUN, { seed: 5 }); return p.canvas(); } };

  /* ---------- Das Buch auf dem Lesetisch ---------- */
  S.woerterbuch = () => sprite(18, 13, p => { p.pid++; p.poly([[1, 4], [13, 2], [16, 8], [4, 11]], LED, { v: .62 }); p.poly([[4, 11], [16, 8], [16, 11], [4, 13]], PAP, { v: .7 }); p.line(4, 12, 16, 9, PAP[4]); p.line(5, 6, 11, 5, [196, 160, 96]); p.line(6, 8, 10, 7, [196, 160, 96]); });

  /* ---------- Klause: Pflock mit dem Seil, der Korb oben, das Brot auf der Mauer ---------- */
  const HO = R('#7a5638', 8), SE = [[186, 156, 104], [128, 100, 66]], KO = R('#a87c46', 8), BR = R('#b07a42', 8);
  S.seilpflock = (v = 1) => sprite(26, 30, p => { p.pid++; for (let j = 0; j < 24; j++) p.rect(9, 3 + j, 7, 1, i => p.rv(HO, .82 - (i - 9) * .1 + (hash(i, j >> 1, 1010) - .5) * .16, i, j)); p.ell(12.5, 3.4, 3.6, 1.6, HO, { v: .92 }); for (let r = 0; r < (v === 1 ? 2 : 6); r++) for (let i = -5; i <= 5; i++) { const q = 12 + r * 2 + Math.round((1 - (i / 5) ** 2) * 1.6); p.set(12.5 + i, q, SE[(i + r) & 1]); p.set(12.5 + i, q + 1, SE[1]); } if (v === 1) for (let j = 0; j < 14; j++) p.set(17 + (j > 5 ? 1 : 0), 15 + j, SE[j & 1]); else p.line(17, 20, 22, 27, SE[0]); });
  S.korboben = () => sprite(30, 28, p => { p.line(15, 3, 5, 14, KO[6]); p.line(15, 3, 25, 14, KO[3]); p.pid++; p.poly([[3, 14], [27, 14], [23, 26], [7, 26]], KO, { sh: (x, z) => .66 - (x - 15) * .018 + (((x >> 1) + (z >> 1)) % 2 ? .1 : -.12) }); p.rect(3, 13, 25, 2, (i) => KO[i & 1 ? 6 : 4]); });
  S.brot = () => sprite(18, 11, p => { p.pid++; p.ell(9, 6, 8, 4.4, BR, { rim: .24 }); for (const q of [-3, 1, 5]) p.line(8 + q, 3, 6 + q, 7, [232, 196, 130]); });
})();
