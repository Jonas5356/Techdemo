'use strict';
/* Bilder und Gegenstände für den Morgen danach und die neun Epiloge: Zeitung, Ostrowskis Brief, die Einberufung, Namenstafel der Gesellschaft, die geschlossene Mauer */
(() => {
  const R = G.ramp, { hash, fbm } = G.noise, { sprite } = G.PX, S = G.SPRITES, f = (...a) => G.schrift(...a), tisch = G.malTisch, blatt = G.malBlatt;
  const BLATT = R('#d8d2c0', 9), PAP = R('#e4d6b4', 9), DRUCK = [[40, 36, 44], [70, 64, 72]], BRAUN = [[82, 52, 38], [118, 82, 60]], ZIEGEL = R('#a4928a', 9), MOERTEL = R('#c8c0b0', 7);
  const mitte = (p, t, y, W, T) => { const w = G.schrift.lang(t); f(p, t, Math.round((W - w) / 2), y, T); };

  // Eine Wiener Zeitung im Frühjahr 1901
  const zeitung = () => { const W = 244, H = 176, p = new G.Pix(W, H); tisch(p, W, H); blatt(p, 12, 6, 220, 176, 3720, BLATT); mitte(p, 'Neue Freie Presse', 12, W, DRUCK); for (const y of [25, 28]) p.rect(20, y, 204, 1, DRUCK[1]);
    mitte(p, 'Unglück in den Karpathen', 34, W, DRUCK); p.rect(56, 46, 132, 1, DRUCK[0]);
    G.schrift.umbruch('Stryj. Beim Abteufen eines Schachtes in Hlyboke werden seit Montag siebzehn Arbeiter vermißt. Die Pumpen liefen noch. Im Dorfe wurde niemand angetroffen, den man hätte befragen können.', 124).forEach((z, k) => f(p, z, 22, 54 + k * 12, DRUCK, { seed: k }));
    p.rect(150, 52, 1, 122, DRUCK[1]); for (let k = 0; k < 22; k++) { const y = 54 + k * 5.4 | 0; let x = 156; while (x < 222) { const w = 4 + hash(x, k, 3721) * 13 | 0; if (k % 7 !== 6 || x < 180) p.rect(x, y, Math.min(w, 224 - x), 2, i => DRUCK[hash(i, k, 3722) > .3 ? 1 : 0]); x += w + 3; } }
    p.ell(206, 150, 17, 15, R('#8a6440', 6), { v: .4, alpha: 60 }); p.ell(206, 150, 14.6, 12.8, BLATT, { v: .8 }); return p.canvas(); };

  // Derselbe Brief wie im Bündel der Kanzlei: dieselben Worte, derselbe Fleck. Mit Prüfer steht ein Satz mehr darin
  const briefos = () => { const W = 230, H = 160, p = new G.Pix(W, H), m = (G.S.stich || {}).pruefer; tisch(p, W, H); blatt(p, 9, 5, 210, 148, 3730); p.rect(14, 74, 200, 1, PAP[5]);
    ['Hochgeborener Herr Graf,', ...G.schrift.umbruch('auf dem Gut ist alles in bester Ordnung. Ein Besuch ist nicht nötig.', 184), ...(m ? G.schrift.umbruch('Der Herr, den Sie geschickt haben, bleibt länger.', 184) : []), '', 'In tiefster Ergebenheit,', 'F. Ostrowski'].forEach((z, k) => f(p, z, 26 + (k > 0 && z === 'F. Ostrowski' ? 60 : 0), 18 + k * 14, BRAUN, { seed: k }));
    p.ell(32, 136, 4, 2.6, BRAUN, { v: .1, flat: true }); for (const [a, b] of [[-5, -3], [-6, 0], [-5, 3], [5, -3], [6, 0], [5, 3]]) p.line(32 + a * .5, 136 + b * .5, 32 + a, 136 + b, BRAUN[0]); return p.canvas(); };

  // Am Kirchentor, August 1914
  const stellung = () => { const W = 190, H = 184, p = new G.Pix(W, H); p.rect(0, 0, W, H, (i, j) => p.rv(R('#5a4234', 9), .4 + (fbm(i / 3, j / 40, 3740) - .5) * .5 - (i % 38 < 2 ? .25 : 0), i, j)); blatt(p, 26, 10, 138, 164, 3741, R('#dcc890', 9)); for (const [x, y] of [[32, 15], [157, 15], [32, 167], [157, 167]]) p.ell(x, y, 2, 2, R('#5a5660', 5), { v: .6 });
    p.ell(95, 25, 8, 9, R('#4a4038', 6), { v: .3 }); p.rect(94, 17, 3, 17, [214, 190, 130]); p.rect(88, 23, 15, 2, [214, 190, 130]); mitte(p, 'Einberufung', 38, W, DRUCK); p.rect(56, 50, 78, 1, DRUCK[0]); mitte(p, 'Hlyboke', 55, W, DRUCK);
    ['Danylo', 'Fedir', 'Mykyta', 'Oleksa', 'Petro', 'Vasyl'].forEach((n, k) => { f(p, n, 46, 72 + k * 13, BRAUN, { seed: k }); p.rect(46, 83 + k * 13, 98, 1, [176, 150, 100]); f(p, String(k + 1), 34, 72 + k * 13, DRUCK); }); f(p, 'Franz Joseph', 88, 155, DRUCK); return p.canvas(); };

  for (const [k, paint] of Object.entries({ zeitung, briefos, stellung })) G.VIEWS[k] = { paint, pixel: true, cap: '', frisch: k === 'briefos' };

  // Die Namenstafel über dem Portal
  S.gesellschaft = () => sprite(64, 22, p => { p.pid++; p.rect(1, 1, 62, 20, (i, j) => p.rv(R('#3a4a6a', 8), .5 + (fbm(i / 12, j / 3, 3750) - .5) * .2 + (j < 3 ? .2 : 0), i, j)); f(p, 'Tycha-Naphta', 32 - G.schrift.lang('Tycha-Naphta') / 2 | 0, 6, [[232, 224, 200], [190, 184, 170]]); });
  // Der Durchbruch in der Mauer von 1655, von innen geschlossen: hellere Ziegel, der Mörtel quillt heraus. v: Höhe der Arbeit, 1 bis 3
  G.PROP.mauerzu = o => { const n = o.v || 3, bis = [112, 88, 52][n - 1]; return { c: G.pix(134, 132, p => { const C = 70, rand = (x, y) => Math.hypot((x - C) / (24 + (hash(y / 9 | 0, x > C ? 1 : 0, 3420) - .5) * 9), Math.min(0, (y - 88) / 34));
    p.rect(0, 0, 134, 132, (x, y) => { if (y <= Math.max(53, bis) || rand(x, y) >= 1) return null; const r = Math.floor(y / 11), a = x + (r & 1) * 9 + hash(r, 0, 3751) * 6, s = ((a % 19) + 19) % 19, v = y % 11, id = hash(Math.floor(a / 19), r, 3752); if (v < 2 || s < 2) return p.rv(MOERTEL, .5 + (fbm(x / 3, y / 2, 3753) - .5) * .5, x, y); return p.rv(ZIEGEL, .52 + (id - .5) * .3 + (v < 4 ? .14 : v > 9 ? -.12 : 0) + (fbm(x / 5, y / 4, 3754) - .5) * .24, x, y, .5); }); }), ox: o.ox || 0, oy: o.oy || 0 }; };
})();
