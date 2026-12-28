'use strict';
/* Die Alm: offene Hochweide zwischen dem Berg im Nordosten und der Kante im Süden, unter der das ganze Tal liegt.
   Von hier sieht man das Furchenmuster als Ganzes. Noch ohne Handlung. */
(() => {
  const { spr, deko, rows, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', tag = S => S.time !== 'nacht', abend = S => S.time === 'abend', arbeit = S => tag(S) && !abend(S), { hash } = G.noise, L = (p, x) => G.kante(p, x);
  const KANTE = [[-3, 29.6], [6, 29.2], [13, 29.9], [21, 30.6], [29, 30.2], [36, 29.2], [44, 28.6], [52, 27.4], [63, 26.6]], FUSS = KANTE.map(([x, z], k) => [x, z + 2.2 + (k % 3) * .35]);
  const WEG = [[-3, 17.6], [4, 17.2], [10, 18.4], [16, 17], [22, 14.6], [27, 13.4], [33, 14.4]], ABZW = [[16, 17.2], [18.4, 21], [20.4, 25], [21.4, 28]], SEE = [[33, 14.4], [40, 15.4], [46, 13.8], [49.6, 12.8]], HOCH = [[46.2, 13.8], [46.6, 10], [46, 6.4], [47.4, 3]];
  const nah = (x, z, pts) => { let m = 99; for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [c, d] = pts[k], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - u * (c - a), z - b - u * (d - b))); } return m; };
  // Schafe: am Tag in Reihen, nachts nebeneinander oben auf der Kuppe
  const herde = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { if ((r === 3 && k > 4) || (r === 0 && k < 1)) continue; const n = r * 7 + k, x = 33.4 + k * 2.05 + r * .55, z = 18.8 + r * 1.75 + Math.pow(k - 3, 2) * .07;
    herde.push(spr(n === 9 ? 'widder' : n % 11 === 5 ? 'ringschaf' : 'sheep', x, z, { v: 1 + n % 9, x: x - .45, w: .9, d: .4, sol: [[x - .45, z, .9, .4, tag]], show: tag, if: tag, noGrass: true, ...(n === 9 ? { say: 'Ein Widder. Seine Hörner haben elf Windungen. Auch er sieht zum Berg.', note: G.posten('schafe') } : n === 16 ? { say: 'Ein Schaf. Seine Wolle wächst in Ringen, wie Holz.', note: G.posten('schafe') } : n === 24 ? { say: 'Schafe. Sie stehen in Reihen, wie in einer Kirche. Alle sehen zum Berg.', note: G.posten('schafe') } : {}) })); }
  const nachts = Array.from({ length: 23 }, (_, k) => { const x = 29.6 + k * 1.16; return spr(k === 11 ? 'widder' : 'sheep', x, 1.36 + (k % 2) * .12, { v: 1 + k % 9, x: x - .45, w: .9, d: .3, sol: [[x - .45, 1.2, .9, .5, nacht]], show: nacht, if: nacht, noGrass: true, ...(k % 5 === 1 ? { say: 'Die Schafe stehen auf der Kuppe, eines neben dem anderen. Keines liegt.', note: G.posten('schafen', 'schafe') } : {}) }); });
  // Bewuchs: Latschen und Steine an den Rändern, die Mitte bleibt offen
  const OBJ = [[27.4, 10.4, 6.4], [40.6, 8, 6.6], [52.6, 13, 6.6], [40, 22, 9.6], [21.4, 28.6, 4.4], [15.2, 10.4, 2.4]], wuchs = [];
  for (let j = 0; j < 17; j++) for (let i = 0; i < 30; i++) { const h = hash(i, j, 411), k = hash(i, j, 412), q = hash(i, j, 413), x = -2 + i * 2.1 + (h - .5) * 1.4, z = 2.6 + j * 1.6 + (k - .5) * .9; if (z > L(KANTE, x) - 1.6 || nah(x, z, WEG) < 1.8 || nah(x, z, ABZW) < 1.6 || nah(x, z, SEE) < 1.7 || nah(x, z, HOCH) < 1.7 || (z < 6 && x > 40 && x < 56) || OBJ.some(([a, b, r]) => Math.hypot(a - x, (b - z) * 1.2) < r)) continue;
    const rand = Math.max(0, 1 - Math.min(x + 2, 62 - x, z - 1) / 7), de = .05 + rand * .24; if (q > de + .1) continue; if (q < de * .6) wuchs.push(spr('latsche', x, z, { v: 1 + (k * 6 | 0), x: x - 1, w: 2, d: .5 })); else if (q < de) wuchs.push(spr('boulder', x, z, { v: 1 + (k * 8 | 0), x: x - .8, w: 1.6, d: .6 })); else wuchs.push(deko(q < de + .05 ? 'rock' : 'shrub', x, z, 1 + (k * 5 | 0))); }

  G.ROOMS.alm = {
    name: 'Die Alm', valley: 'alm', W: 60, D: 33, ext: true, compose: true, leaves: 0, top: 150, margin: 60, bottom: 300, play: [-3, -8, 63, 60], amb: 'tal', blick: { z: [24.5, 29.4], dy: 158, nz: [9, 4.6], ndy: -84 },
    map: rows(33, 60, 'm'), mapPad: {},
    strokes: [{ ch: 'B', poly: [[0, 3], [9, 2.4], [12, 6], [7, 9.6], [-1, 9]], rag: 18 }, { ch: 'B', poly: [[3, 22], [10, 21.4], [13, 25], [8, 27.6], [1, 27]], rag: 18 }, { ch: 'B', poly: [[52, 20], [60, 18], [62, 24], [54, 25]], rag: 18 }, { ch: 'B', poly: [[17, 3], [23, 2.6], [22, 5.4], [16, 5.6]], rag: 16 }, { ch: 'B', poly: [[26, 25], [33, 26.4], [32, 28.4], [27, 28]], rag: 16 },
      { ch: 'i', poly: [[-4, 11], [1, 11.4], [3, 14], [-4, 14.8]], rag: 16 }, { ch: 'i', poly: [[55, 2], [63, 2], [63, 9], [58, 8]], rag: 18 },
      { ch: 'e', pts: WEG, w: 1.5 }, { ch: 'e', pts: ABZW, w: 1 }, { ch: 'e', pts: SEE, w: .9 }, { ch: 'e', pts: HOCH, w: .9 }, { ch: 'e', poly: [[22, 10.6], [34, 10.6], [35.4, 14.6], [28, 15.8], [21.4, 14.6]], rag: 14 }, { ch: 'e', poly: [[36.8, 6.6], [44, 6.4], [45, 10], [40.6, 11.4], [36.6, 10]], rag: 10 }, { ch: 'e', poly: [[38.8, 10], [42, 10], [42.4, 14.8], [38.4, 14.8]], rag: 10 }, { ch: 'l', poly: [[18, 27.6], [26, 27.4], [27, 31], [16, 31]], rag: 14 }],
    arrive: { schloss: [1.4, 17.3, 2], any: [1.4, 17.3, 2] },
    doors: [{ rect: [0, 15.6, .5, 3.4], map: true }],
    solids: Array.from({ length: 64 }, (_, k) => [k - 2, L(KANTE, k - 1.5) - .2, 1, 5]).concat([[-3, -2, 66, 3.1]]),
    obj: [
      { t: 'fernblick', x: -2.5, z: 0, w: 65, d: .9, h: 172, berg: 47.5, keyZ: -6, low: true, noGrass: true, shadow: false, sol: [], solid: false },
      { t: 'talblick', x: -2.5, z: 29.5, w: 65, d: 16, eigen: true, keyZ: 26.2, low: true, noGrass: true, shadow: false, solid: false, sol: [], mitte: [574, 206], kante: KANTE, fuss: FUSS, orte: [['dorf', 856, 152, 92], ['schloss', 1070, 146, 78], ['minen', 1030, 288, 66], ['klause', 96, 206, 74], ['lager', 210, 152, 52]] },
      { t: 'cliff', x: -2.5, z: 26, w: 65, d: 8, seed: 14, top: KANTE, bot: FUSS, keyZ: 26.3, low: true, noGrass: true, shadow: false, solid: false, sol: [], alt: [[33, 31.6, 3.4, 1.6]] },
      ...wuchs, ...herde, ...nachts,
      { t: 'staja', x: 23.4, z: 9, w: 8.4, d: 2.2, door: 2.6, noGrass: true, noShade: true, castH: 60, steps: S => nacht(S) ? [[I, 'Die Tür ist zu. Durch die Ritzen fällt Feuerschein.'], [I, 'Drinnen spricht jemand leise vor sich hin, immer dieselben paar Worte.']] : [[I, 'Die Hütte der Hirten. Auf dem Dach liegen Steine gegen den Wind, der Rauch zieht durch den First ab.'], [I, 'Auf dem Brett an der Wand reifen Käselaibe.']], note: G.posten('alm') },
      { t: 'koshara', x: 36.8, z: 6.2, w: 8, d: 4.6, noGrass: true, noShade: true, castH: 20, keyZ: 8.2, sol: [[36.9, 6, 7.8, .5], [36.6, 6.4, .8, 3.6], [44, 6.4, .8, 3.6]], shadow: false }, { t: 'koshara', x: 36.8, z: 6.2, w: 8, d: 4.6, vorn: true, noGrass: true, noShade: true, castH: 20, sol: [[37.2, 9.7, 2.4, .7], [41.8, 9.7, 2.4, .7]], shadow: false, say: 'Ein Pferch. Der Eingang steht offen. Die Schafe stehen woanders.' },
      { t: 'almsee', x: 47.6, z: 9.4, w: 10, d: 6.6, low: true, noGrass: true, shadow: false, sol: [[49.6, 10.2, 6, 5], [48.4, 11.3, 8.4, 2.8]], steps: S => nacht(S) ? [[I, 'Der See ist schwarz. Oben ist der Himmel voller Sterne.']] : [[I, 'Ein kleiner See, ganz still. Im Wasser stehen Sterne.'], [I, 'Sie sehen nach oben. Es ist heller Tag.']].slice(0, abend(S) ? 1 : 2) },
      { t: 'kessel', x: 20.4, z: 12.6, w: 2.4, d: .7, noGrass: true, steps: S => nacht(S) ? [[I, 'Das Feuer ist aus. Der Kessel ist noch voll.']] : [[I, 'Ein Kupferkessel voll Milch über dem Feuer.']] }, spr('kannen', 33.2, 11.8, { x: 32.3, w: 1.8, d: .4, noGrass: true }), spr('woodpile', 22, 10.4, { x: 21, w: 2, d: .4 }),
      spr('trembita', 14.4, 10.8, { x: 13, w: 3.6, d: .4, noGrass: true, noShade: true, say: 'Ein Holzhorn, länger als ein Mann. Es liegt auf zwei Gabeln. Der Trichter zeigt auf den Berg.' }),
      spr('salz', 31.4, 22.6, { x: 30.7, w: 1.4, d: .5, say: 'Ein Salzstein. Die Zungen der Schafe haben Ringe hineingeleckt.' }),
      spr('hund', 28.6, 14.9, { x: 27.9, w: 1.4, d: .4, noGrass: true, say: 'Ein Hirtenhund. Er liegt mit dem Rücken zur Herde.' }),
      ...[[7.4, 15.6, 1], [13.2, 20, 2], [23.6, 24.6, 4], [44.4, 16.8, 3], [49.4, 3.2, 5]].map(([x, z, v], k) => spr('steinmann', x, z, { v, x: x - .5, w: 1, d: .4, ...(k === 4 ? { say: 'Der oberste Steinmann. Dahinter sieht man den Berg, zu dem die Schafe schauen. Oben ist er flach wie ein Tisch.' } : k === 0 ? { say: 'Ein Steinmann, damit man den Weg im Nebel findet.' } : {}) })),
      { t: 'steinbank', x: 20.2, z: 28.2, w: 2.4, d: .4, noGrass: true },
    ],
    seats: [{ id: 'bank_alm', x: 21.4, z: 28.35, dir: 0, keyOff: .3, stand: [21.4, 29.1], standDir: 0, onSit: warten('Die Wolken ziehen unter Ihnen durch.', 'Unten im Dorf gehen die Lichter an, eines nach dem anderen.', 'Unten ist alles dunkel, bis auf die runde Platte in der Mitte der Felder.', 'Die Schafe stehen wieder in ihren Reihen.') }],
    triggers: [],
    npc: [{ id: 'watah', key: 'w1', x: 22.52, z: 12.45, dir: 3, werk: 'ruehren', if: tag, gaze: 4 }, { id: 'juhas', key: 'j1', x: 46.6, z: 24.4, dir: 2, if: arbeit, gaze: 3.4 }, { id: 'juhas', key: 'j2', x: 23.6, z: 13.9, dir: 3, if: abend, gaze: 3.4 }],
  };
})();
