'use strict';
/* Die Schächte: Bohrturm über einem Einbruch, Handschächte im Ring darum, drei Stollen in der Nordwand; zwei davon führen hinein (area_stollen.js). Menschenleer.
   Dass hier jemand war, sieht man nur an den Lampen: am Tag hängen sie da, abends brennen sie, nachts sind sie fort. Noch ohne Handlung. */
(() => {
  const { spr, deko, rows, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', abend = S => S.time === 'abend', { hash } = G.noise, L = (p, x) => G.kante(p, x);
  const OS = 'ostrowski', allein = S => S.companion !== OS, MIT = [[OS, 'Da gehe ich nicht hinein, Herr Hollerer.'], { ask: [['Allein hineingehen', [[OS, 'Dann bin ich vor der Dunkelheit im Haus. Seien Sie es auch.'], { companion: null }], true], ['Draußen bleiben', [], true]] }];
  const WAND = [[-3, 7.8], [4, 8.6], [10, 8.3], [18, 8.5], [24, 8.1], [29.6, 8.6], [35, 8.2], [39, 6.6], [42, 3], [44.6, -3], [46, -5], [59, -5]];
  const WEG = [[-3, 27], [6, 27], [14, 28.8], [22, 29.4], [30, 29], [38, 27.8], [43.6, 22.6], [46.4, 16], [48.6, 9], [48.6, 0], [48.6, -4]], QUER = [[8.4, 9], [13, 11.4], [21, 13.2], [30, 14], [38, 15.4], [45.8, 17.4]], OELWEG = [[14, 28.8], [16.4, 31.6], [18, 36]];
  const nah = (x, z, pts) => { let m = 99; for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [c, d] = pts[k], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - u * (c - a), z - b - u * (d - b))); } return m; };
  // Einbruch: Ellipse als Streifen; frei bleiben Steg und Bühne
  const M = [29.6, 22.3], loch = []; for (let z = 18.4; z < 26.4; z += .4) { const q = (z + .2 - M[1]) / 4.05; if (Math.abs(q) >= 1) continue; const h = Math.sqrt(1 - q * q) * 6.6, a = M[0] - h, b = M[0] + h, frei = z > 21.9 && z < 23.3 ? [27, 32.5] : z > 23.3 ? [27, 28.5] : null; if (frei) { if (frei[0] > a) loch.push([a, z, frei[0] - a, .4]); if (b > frei[1]) loch.push([frei[1], z, b - frei[1], .4]); } else loch.push([a, z, h * 2, .4]); }
  const SCH = [[18.6, 17.8], [15.8, 23.6], [20.4, 33], [27, 34.6], [34.6, 34], [41, 31.8], [41.4, 18.4]];
  const schaechte = SCH.map(([x, z], k) => ({ t: 'schacht', n: k + 1, x: x - 1.3, z: z - 1.2, w: 2.6, d: 1.2, noGrass: true, noShade: true, castH: 30, sol: [[x - 1.2, z - 1.2, 2.4, 1.1]], ...(k === 0 || k === 3 ? { steps: S => nacht(S) ? [[I, 'Der Schacht ist offen. Die Bretter lehnen daneben.'], [I, 'Aus der Tiefe steigt warme Luft auf. Dann hört es auf. Dann steigt sie wieder.']] : [[I, 'Ein Schacht, von Hand gegraben, gerade breit genug für einen Mann. Er ist mit Brettern und Steinen zugedeckt.']] } : {}) }));
  // Wald am Rand, nach innen kahle Stämme
  const OBJ = [[29.6, 22.6, 10.2], [9.4, 34, 6.6], [8.6, 19, 6.4], [49, 34.6, 7], [39, 11.4, 5.4], [48.6, 27, 4.4], [52.8, 12.4, 5], [35.8, 16, 3], ...SCH.map(([x, z]) => [x, z, 2.6])], wuchs = [];
  for (let j = 0; j < 32; j++) for (let i = 0; i < 34; i++) { const h = hash(i, j, 501), k = hash(i, j, 502), q = hash(i, j, 503), x = -2.4 + i * 1.8 + (j % 2) * .9 + (h - .5) * .9, z = -3 + j * 1.45 + (k - .5) * .7; if (z < L(WAND, x) + (x > 42 ? .6 : 2.4) || z > 45) continue;
    const vorn = Math.min(nah(x, z, WEG), nah(x, z - 2, WEG), nah(x, z - 3.6, WEG)), n = Math.min(nah(x, z, WEG), nah(x, z, QUER), nah(x, z, OELWEG)); if (n < 1.7 || OBJ.some(([a, b, r]) => Math.hypot(a - x, (b - z) * 1.15) < r)) continue;
    const rand = Math.min(x + 1, 57 - x, 41.4 - z, x > 43 ? z + 40 : 99) < 3.4 || (x > 43 && z < 8), mitte = !rand && z < 37; if (rand) { if (vorn < 1.7 && z < 37) continue; wuchs.push(spr(q < .1 ? 'duerr' : 'fir', x, z, { v: 1 + (k * 5 | 0), x: x - .5, w: 1, d: .5, ...(z > 41 || x < 0 || x > 56 ? { solid: false } : {}) })); } else if (mitte && q < .1 && vorn > 1.6) wuchs.push(spr('duerr', x, z, { v: 1 + (k * 7 | 0), x: x - .4, w: .8, d: .4 })); else if (q > .84 && q < .9) wuchs.push(deko('rock', x, z, 1 + (k * 5 | 0))); else if (q > .95) wuchs.push(spr('freshStump', x, z, { v: 1 + (k * 4 | 0), x: x - .5, w: 1, d: .4 })); }

  G.ROOMS.minen = {
    name: 'Die Schächte', valley: 'minen', W: 56, D: 42, ext: true, compose: true, leaves: 0, top: 96, margin: 60, bottom: 40, play: [-3, -3, 59, 44], amb: 'tal', takt: true,
    map: rows(42, 56, 'n'), mapPad: {}, oel: [[29.6, 23, 7], [9.4, 34, 5.4], [16, 34.6, 2.6], [44.8, 28.8, 2.4], [48.8, 27.8, 2.6], ...SCH.map(([x, z]) => [x, z, 2.3])],
    strokes: [{ ch: 'O', poly: [[2, 7], [42, 7], [45, 12], [47, 20], [46, 30], [40, 36], [28, 37.6], [16, 37], [4, 38.4], [1, 33], [3, 24], [1.6, 14]], rag: 26 }, { ch: 't', poly: [[42, -6], [58, -6], [58, 10], [48, 12], [44, 6]], rag: 18 }, { ch: 't', poly: [[52, 17], [56, 17], [56, 25], [52.6, 24]], rag: 20 },
      { ch: 'S', poly: [[2.6, 9], [13, 9.4], [15, 14], [14.4, 21], [8, 22.6], [2, 21]], rag: 18 }, { ch: 'S', poly: [[34, 9], [43.6, 9], [44, 13.6], [35, 13.8]], rag: 16 }, { ch: 'S', poly: [[43, 32], [55, 31.4], [55.6, 38], [44, 38]], rag: 16 }, { ch: 'S', poly: [[15.4, 8], [22, 8], [22, 10.4], [16, 10.8]], rag: 14 },
      { ch: 'e', pts: WEG, w: 1.7 }, { ch: 'e', pts: QUER, w: 1.2 }, { ch: 'e', pts: [[47.4, 13.6], [50, 14.5], [54, 14.4]], w: 1 }, { ch: 'e', pts: OELWEG, w: 1.2 }, { ch: 'y', pts: [[29.6, 7.6], [29.5, 12], [29.7, 19]], w: 2.6 }, { ch: 'y', pts: [[21.6, 20], [22.4, 24.6]], w: 1.2 }, { ch: 'y', pts: [[36.8, 24], [37.4, 21.6]], w: 1.3 }],
    arrive: { schloss: [48.6, 1.8, 0], felder: [1.4, 27, 2], any: [48.6, 1.8, 0] },
    doors: [{ rect: [47, 0, 3.2, .5], map: true }, { rect: [0, 25.4, .5, 3.2], map: true },
      { rect: [7.5, 8.5, 1.8, .55], to: 'st_holz', spawn: [2.6, 5.9, 1], if: allein, no: MIT }, { rect: [28.5, 8.7, 2.2, .65], to: 'st_gang', spawn: [8, 5.7, 1], if: allein, no: MIT }],
    solids: Array.from({ length: 98 }, (_, k) => { const x = -3 + k * .5; return [x, -3, .5, Math.max(0, L(WAND, x + .25) + 2.9)]; }).filter(r => r[3] > 0 && r[0] < 46).concat(loch),
    obj: [
      { t: 'cliff', x: -3, z: -5, w: 49, d: 15, seed: 21, top: null, bot: WAND, flat: true, deep: true, keyZ: -5, low: true, noGrass: true, shadow: false, solid: false, sol: [], alt: [[29.6, 3.6, 7, 6], [17, 5, 3, 2.4], [40, 1, 2.6, 2]] },
      { t: 'mund', x: 26, z: 1.2, w: 7.2, d: 7.6, keyZ: -4, low: true, noGrass: true, shadow: false, sol: [[27.4, 7.4, 4.4, 1.35]], steps: S => nacht(S) ? [[I, 'Tief in der Öffnung sind Lichter. Sie gehen hintereinander.']] : [[I, 'Eine Öffnung, mehr als doppelt so hoch wie ein Mann. Um sie herum laufen drei Rillen im Fels, alle gleich tief, ohne einen einzigen Absatz.'], [I, 'Der Dunst zieht langsam hinein. Dann kommt er wieder heraus.']] },
      { t: 'stollen', v: 1, x: 6.7, z: 5.4, w: 3.4, d: 3.1, keyZ: -4, low: true, noGrass: true, shadow: false, sol: [[7, 7.6, 2.8, 1]], say: 'Ein Stollen, mit Holz ausgebaut. Nach zehn Schritten sieht man nichts mehr.' },
      { t: 'stollen', v: 2, x: 16.8, z: 5.5, w: 3.4, d: 3.1, keyZ: -4, low: true, noGrass: true, shadow: false, sol: [[16.8, 7.6, 3.4, 1.1]], say: 'Ein eingestürzter Stollen. Zwischen den Brocken liegt behauener Stein.' },
      { t: 'gleis', x: 7.6, z: 8.2, w: 1.6, d: 9.6, keyZ: -3.9, low: true, noGrass: true, shadow: false, solid: false, sol: [] },
      { t: 'trichter', x: 22.6, z: 18.2, w: 14, d: 9, keyZ: -3.8, low: true, noGrass: true, shadow: false, solid: false, sol: [] },
      { t: 'steg', x: 26.9, z: 20.6, w: 5.7, d: 6.7, bw: 1.6, bd: 2.8, keyZ: -3.7, low: true, noGrass: true, shadow: false, solid: false, sol: [] },
      { t: 'bohrturm', x: 27.3, z: 21, w: 3.6, d: 1.1, noGrass: true, noShade: true, shadow: false, sol: [[27.1, 20.8, 5.4, 1.15]], steps: S => nacht(S) ? [[I, 'Der Schwengel geht auf und ab. In der Dampfmaschine drüben brennt kein Feuer.']] : [[I, 'Ein Bohrturm, auf Balken über das Loch gestellt. Das Seil läuft durch die Dielen in die Tiefe.'], [I, 'An den Balken läuft schwarzes Öl herunter.']] },
      ...wuchs, ...schaechte,
      spr('schurftafel', 45.4, 14.2, { x: 44.4, w: 2, d: .3, noGrass: true, view: 'schurf' }),
      spr('tiefen', 25.4, 28, { x: 24.6, w: 1.5, d: .3, noGrass: true, say: 'Eine Tafel mit Bohrtiefen in Klaftern. Seit dem vierten Eintrag steht dort immer dieselbe Zahl.' }),
      { t: 'logSeat', x: 34.6, z: 15.7, w: 2.6, d: .4, noGrass: true },
      { t: 'halde', x: 3.6, z: 17.6, w: 9.6, d: 3.6, h: 58, seed: 2, noGrass: true, noShade: true, castH: 40, sol: [[4, 18, 8.8, 3]] }, { t: 'halde', x: 44, z: 32.6, w: 10, d: 4, h: 66, seed: 5, first: .6, stein: true, noGrass: true, noShade: true, castH: 40, sol: [[44.4, 33, 9.2, 3.4]], say: 'Abraum aus der Tiefe. Dazwischen liegen Quader mit geraden Kanten.' }, { t: 'halde', x: 35.4, z: 9.8, w: 7.6, d: 2.8, h: 40, seed: 7, first: .4, noGrass: true, noShade: true, castH: 30, sol: [[35.8, 10.2, 6.8, 2.2]] },
      spr('hunt', 8.35, 14, { v: 1, x: 7.5, w: 1.7, d: .5, noGrass: true, say: 'Ein Grubenhund, beladen mit dunklem Stein. Die Räder sind geschmiert.' }), spr('hunt', 12.6, 13.6, { v: 2, x: 11.8, w: 1.7, d: .5 }),
      { t: 'oelteich', x: 4.6, z: 31, w: 9.6, d: 6, low: true, noGrass: true, shadow: false, sol: [[5.8, 31.7, 7.2, 4.6], [5, 32.6, 8.8, 2.8]], say: 'Eine Grube voll Öl. Der Spiegel steigt und sinkt, ganz langsam.' },
      spr('faesser', 16, 34.6, { v: 1, x: 14.7, w: 2.6, d: .5 }), spr('faesser', 3.4, 30.2, { v: 2, x: 2.4, w: 2, d: .5 }), spr('faesser', 44.8, 28.8, { v: 2, x: 43.8, w: 2, d: .5 }),
      spr('lokomobile', 48.8, 27.8, { x: 46.4, w: 4.8, d: .7, noShade: true, castH: 60, say: 'Eine Dampfmaschine, rot vom Rost. In der Feuertür wächst Moos.' }),
      { t: 'zeughuette', x: 50, z: 11.8, w: 5.4, d: 1.8, noGrass: true, noShade: true, castH: 50, steps: S => nacht(S) ? [[I, 'An der Hütte sind neun Haken. Die Lampen sind weg.']] : abend(S) ? [[I, 'Neun Grubenlampen. Alle brennen. Sie haben niemanden kommen sehen.']] : [[I, 'Eine Hütte aus Brettern, die Tür ist mit einer Eisenstange verriegelt.'], [I, 'An der Wand hängen neun Grubenlampen. Die Dochte sind frisch geschnitten.']] },
      spr('kerne', 51.4, 16.4, { x: 50, w: 2.8, d: .4, say: 'Bohrkerne, nach der Tiefe geordnet. Der unterste ist ein anderer Stein, glatt und ohne Körnung.' }),
      ...Array.from({ length: 12 }, (_, k) => deko('fir', 41.4 + k * 1.5, -1.4 - (k % 3) * .5, 20 + k % 4, { far: true })).filter(o => Math.abs(o.x - 48.6) > 1.5),
    ],
    seats: [{ id: 'bank_minen', x: 35.9, z: 15.85, dir: 0, keyOff: .3, stand: [35.9, 16.5], standDir: 0, onSit: warten('Der Dunst über dem Loch hebt sich und senkt sich.', 'Drüben an der Hütte brennen Lampen. Sie haben niemanden kommen sehen.', 'Der Schwengel hat angefangen, sich zu bewegen.', 'Der Schwengel steht still. Die Schächte sind wieder zugedeckt.') }],
    npc: [],
  };
})();
