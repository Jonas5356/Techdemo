'use strict';
/* Das Oberdorf: zehn Häuser in drei Stufen am Hang über der Kirche. Betreten kann man Stepans Haus.
   Bei Tag sind die meisten auf den Feldern, abends in der Kirche. */
(() => {
  const { spr, deko, forest, rows, warten, GEMUESE } = G.VAL, { haus, fenster, tag: licht, je } = G.HAUS, I = '', ME = 'me', OS = 'ostrowski', ST = 'stepan', nacht = S => S.time === 'nacht', hell = S => !nacht(S), abend = S => S.time === 'abend', satz = (...s) => s.map(q => [I, q]);
  const HAEUSER = [], hof = (x, z, w, door, o) => { const d = 2.4; HAEUSER.push([x + door, z + d]); return { t: 'hut', x, z, w, d, door, sol: [[x, z, door - .6, d], [x + door + .6, z, w - door - .6, d], [x + door - .6, z, 1.2, d - .8]], noGrass: true, castH: 60, smoke: 1, ...o }; };
  const zu = 'Innen wird ein Riegel vorgeschoben.', mauer = (x, z, w) => ({ t: 'hangmauer', x, z, w, d: .5, noGrass: true, noShade: true, castH: 14 });
  const WEG = [[22.4, 42], [22.4, 34], [22.8, 30], [21.8, 25.4], [22.2, 20], [22.8, 15.6], [22.4, 13.2]];
  const obj = [
    // oben
    hof(6.4, 9.6, 6.2, 3, { seed: 41, win: [1.1, 4.8], white: [3.6, 2.6], frame: '#4a7a5a', say: 'Ein Bauernhaus. Neben der Tür stehen Kerzen.' }),
    hof(15.4, 9.4, 5.6, 2.8, { seed: 43, win: [1.1, 4.3], porch: [1.9, 1.8], say: 'Ein Bauernhaus mit einer Laube. In die Tür ist ein Kreuz geschnitzt.' }),
    hof(27.2, 9.6, 6, 2.6, { seed: 47, win: [4.6], white: [0, 6], frame: '#a8584a', say: 'Ein Bauernhaus. Als einziges hier ist es ganz geweißt.' }),
    hof(37.4, 9.4, 5.6, 2.8, { seed: 53, win: [1.1, 4.4], old: 1, boarded: 1, holes: 5, sag: 8, moss: 20, smoke: 0, candle: false, cross: false, steps: S => nacht(S) ? satz('Das leere Haus. Kein Licht.') : satz('Ein leeres Haus. Die Fenster sind vernagelt. An der Tür ist kein Kreuz.'), comp: { ostrowski: [[ME, 'Wer hat hier gewohnt?'], [OS, 'Leute, Herr Hollerer.']] } }),
    // Mitte
    hof(3.4, 19.4, 6.2, 3.1, { seed: 59, win: [1.1, 4.9], white: [0, 2.4], say: 'Ein Bauernhaus. Vom Fenster sieht man auf den Garten.' }), hof(12.4, 19.2, 5.8, 2.8, { seed: 61, win: [1.1, 4.4], frame: '#8a5a4a', say: 'Ein Bauernhaus. An der Türklinke klebt Erde.' }),
    hof(27.4, 19.4, 6, 3.4, { seed: 67, win: [4.8], porch: [2.5, 1.8], steps: S => nacht(S) ? satz('In diesem Haus schabt etwas über Holz, immer gleich lang.') : satz('Auf der Bank liegen Holzspäne, ganz frisch.') }), hof(37.6, 19.2, 5.8, 2.8, { seed: 71, win: [1.1, 4.4], white: [3.4, 2.4], frame: '#5a6a8a', say: 'Ein Bauernhaus. Die Fensterritzen sind mit Wachs verstrichen.' }),
    // unten
    hof(8.6, 29.5, 6, 2.9, { seed: 73, win: [1.1, 4.6], say: 'Ein Bauernhaus. Das Holz für den Winter liegt schon bereit.' }), hof(30.4, 28.8, 6.2, 3, { seed: 79, win: [1.1, 4.8], white: [3.6, 2.6], frame: '#4a7a5a', porch: [2.1, 1.8], say: 'Ein Bauernhaus. Im Garten davor steht nur noch eine Reihe Kohl.' }),
    mauer(-3, 16.6, 22.8), mauer(25.6, 16.6, 25.4), mauer(-3, 26.4, 22), mauer(25.4, 26.4, 25.6),
    // Der Streit um den Garten: Der Stein steht nicht mehr, wo er gestanden ist
    ...GEMUESE(3.2, 23.9, 6, 2), ...GEMUESE(12.2, 23.9, 6, 2),
    spr('grenzstein', 9.6, 24.4, { w: .6, d: .3, noGrass: true, say: 'Ein Grenzstein. Die Erde rundherum ist frisch.', comp: { ostrowski: [[ME, 'Der Stein ist versetzt worden.'], [OS, 'Das klären die beiden seit Jahren.']] } }),
    { t: 'erdloch', x: 10.7, z: 24.2, w: 1.1, d: .5, low: true, solid: false, shadow: false, noShade: true, noGrass: true, say: 'Ein Loch, so breit wie der Grenzstein.' },
    // Brunnen
    spr('sweep', 26.6, 24.4, { sol: [[25.9, 23.9, 1.6, .6], [24.9, 24.1, .3, .3]], say: 'Der Brunnen des Oberdorfs. Das Wasser steht bis an den Rand, obwohl der Brunnen am Hang liegt.' }), spr('trough', 29.6, 24.9, { w: 1.9, d: .4 }),
    spr('bench2', 28.6, 22.1, { x: 27.7, w: 1.9, d: .4 }), spr('bench2', 9.7, 32.3, { x: 8.7, w: 1.9, d: .4 }),
    spr('tuecher', 34.4, 13.4, { x: 32.6, w: 3.7, d: .2, say: 'Bestickte Tücher, immer zwei nebeneinander. Man braucht sie hier für Hochzeiten und für Begräbnisse.' }),
    spr('oborih', 3, 12.4, { v: 1, w: 2.4, d: .8 }), spr('oborih', 45, 23.4, { v: 2, w: 2.4, d: .8 }), spr('oborih', 5, 33, { v: 4, w: 2.4, d: .8 }), spr('hive', 13.2, 13, { v: 1, w: .8, d: .4 }), spr('hive', 14.2, 13.6, { v: 2, w: .8, d: .4 }),
    spr('woodpile', 35, 21.4, { w: 2.2, d: .5 }), spr('woodpile', 16.2, 30.8, { w: 2.2, d: .5 }), spr('woodpile', 4.8, 11.8, { w: 2.2, d: .5, solid: false }), spr('cart2', 36.8, 32.6, { x: 35.7, w: 2.4, d: .5 }),
    ...[[40.4, 31.8, 1], [42.4, 33.2, 3], [44.6, 31.9, 2]].map(([x, z, v], k) => spr(k === 1 ? 'ringschaf' : 'sheep', x, z, { v, w: .9, d: .4, ...(k === 1 ? { say: 'Ein Schaf. Seine Wolle wächst in Ringen, wie Holz.' } : {}) })), { t: 'fence', x: 38.8, z: 30.4, w: 8, d: .1 }, { t: 'fence', x: 38.8, z: 34.4, w: 8, d: .1 },
    { t: 'wattle', x: 2.6, z: 25.7, w: 6.4, d: .12, pots: .2 }, { t: 'wattle', x: 11.8, z: 25.7, w: 6.6, d: .12, pots: .2 }, { t: 'wattle', x: 27.2, z: 34, w: 6.8, d: .15, pots: .3 }, ...GEMUESE(27.8, 32.6, 6, 1),
    ...[[2.4, 22.9], [18.7, 23.2], [35.6, 24], [26.4, 32.4], [34.2, 32.5]].map(([x, z], k) => deko('sunflower', x, z, 1 + k)),
    ...[[19.6, 21.6, 1], [44.8, 21.2, 2], [25.4, 12.6, 3], [18.2, 32.6, 4], [3.6, 30.2, 5], [35.4, 11.6, 2]].map(([x, z, v]) => spr('appleTree', x, z, { v, w: .5, d: .3 })), spr('birch', 24.8, 20.6, { v: 2, w: .5, d: .3 }), spr('beech', 45.6, 14.4, { v: 3, w: .6, d: .4 }), spr('beech', 1, 22.6, { v: 1, w: .6, d: .4 }), spr('birch', 45.8, 27.8, { v: 1, w: .5, d: .3 }),
    ...[[2, 14.6], [12, 14.8], [19.4, 15.2], [27, 14.8], [36, 15], [43.4, 15.4], [1.6, 25], [20, 25.2], [31.6, 25.4], [38.6, 24.8], [43, 25.4], [18.6, 28.8], [26, 29.4], [38, 28.4], [1.8, 28], [14.8, 34.6], [28, 35.2], [7.6, 35]].map(([x, z], k) => deko(k % 5 === 3 ? 'rock' : 'shrub', x, z, 1 + k)),
    ...[[33, 23.6], [40, 13.8], [8, 14.4]].map(([x, z], k) => deko('sheaf', x, z, 1 + k)),
    // Wald
    ...Array.from({ length: 35 }, (_, k) => deko('fir', -2.4 + k * 1.52 + (k * 7 % 5) * .12, .9 - (k * 3 % 4) * .3, 20 + k % 4, { far: true })), ...forest(91, Array.from({ length: 21 }, (_, k) => [-1.8 + k * 2.5, 2.9 - (k % 3) * .6]), { far: true }), ...forest(97, Array.from({ length: 17 }, (_, k) => [-.8 + k * 3.1 + (k % 2) * .6, 4.9 - (k % 3) * .5])),
  ];
  const TUER = HAEUSER.map(([x, z], k) => k === 6 ? { rect: [x - .5, z - .45, 1, .4], to: 'h_stepan', spawn: [3.4, 6.4, 1], if: S => G.flag('nacht1') && hell(S), no: satz(zu) } : { rect: [x - .5, z - .45, 1, .4], to: 'oberdorf', if: () => false, no: S => satz(k === 3 ? 'Die Tür ist vernagelt.' : nacht(S) ? zu : 'Es ist niemand da.') }), KERZEN = HAEUSER.filter((_, k) => k !== 3);

  G.ROOMS.oberdorf = {
    name: 'Oberdorf', valley: 'oberdorf', W: 48, D: 36, ext: true, compose: true, leaves: 40, top: 130, margin: 60, bottom: 40, play: [-3, -.6, 51, 38], amb: 'tal', map: rows(36, 48, 'g'), mapPad: { n: 'n' },
    strokes: [{ ch: 't', box: [-4, -6, 56, 12.6], rag: 14 }, { ch: 'n', box: [-4, -8, 56, 12], rag: 14 }, { ch: 'd', box: [38.6, 30, 8.4, 5], rag: 14 }, { ch: 'k', box: [2.6, 23.2, 7, 2.3], rag: 5 }, { ch: 'k', box: [11.6, 23.2, 6.8, 2.3], rag: 5 }, { ch: 'k', box: [27.2, 32, 6.8, 1.8], rag: 5 }, { ch: 'o', box: [30, 22.9, 9, 2.8], rag: 8 },
      { ch: 'e', pts: WEG, w: 1.9 }, { ch: 'e', pts: [[2, 13], [9.4, 12.9], [18.2, 13], [30, 13], [41, 12.8]], w: 1.4 }, { ch: 'e', pts: [[3, 22.7], [10, 22.5], [22, 22.6], [31, 22.8], [42, 22.6]], w: 1.4 }, { ch: 'e', pts: [[6, 32.9], [14, 32.7], [22, 32.3], [33.4, 32.1], [37.4, 32.6]], w: 1.4 }],
    tracks: [WEG], arrive: { any: [22.4, 34.4, 1] }, solids: [[0, 0, 48, 5.4]],
    doors: [...TUER, { rect: [20.4, 35.5, 4.2, .5], map: true }],
    onEnter: S => [[I, 'Über der Kirche stehen noch einmal zehn Häuser am Hang. Von unten hat man sie nicht gesehen.'], { note: { id: 'oberdorf', sec: 'Gebäude', name: 'Oberdorf', note: 'Zehn Höfe am Hang über der Kirche, einer davon verlassen. Gehören den Bauern, nicht dem Gut.' } }],
    obj, seats: [{ id: 'bank_oberdorf', x: 9.7, z: 32.5, dir: 0, keyOff: .25, stand: [9.7, 33.1], standDir: 0, onSit: warten('Unten im Dorf ist jemand über die Brücke gegangen. Sonst hat sich nichts gerührt.', 'Die Leute gehen den Weg hinunter zur Kirche. Zwei bleiben am Brunnen stehen.', 'Alle Türen sind zu. Aus einem Haus kommt ein Schaben.', 'Es ist hell. Die Leute gehen mit ihren Hacken den Weg hinunter.') }],
    lights: KERZEN.map(([x, z]) => [x, .25, z + .15, 0xffb050, .55, 2, 1]), npc: [],
  };

  // Stepan: vier volle Reihen, die fünfte ist angefangen
  G.ROOMS.h_stepan = haus({
    name: 'Stepans Haus', valley: 'oberdorf', W: 11.5, floor: 'lehm_stepan', paper: 'stepanwand', ambNacht: 'dach', win: [fenster(4.6)], deco: [{ s: 'figurenbord', at: 8.4, y: 2.75, steps: [{ view: 'figuren' }, ...satz('Figuren aus Holz, vierzehn in jeder Reihe. In der letzten sind neun fertig.')], comp: { ostrowski: [[ME, 'Wen stellen die dar?'], [OS, 'Heilige, nehme ich an.']] } }],
    doors: [{ wall: 's', at: 3.4, to: 'oberdorf', spawn: [30.8, 22.55, 0], if: hell, no: [{ face: [ST, 0] }, ...satz('Der alte Mann schüttelt den Kopf. Er zeigt auf die Bank.')] }],
    obj: [
      { t: 'lehmofen', x: .2, z: 0, w: 3.2, d: 1.5, H: 3.4, farbe: '#5a4a3a', decke: '#6a4a3a', noShade: true }, { t: 'schnitzbank', x: 6.6, z: 3.1, w: 3.2, d: .7, say: 'Ein Messer, ein Klotz und eine halbe Figur. Es riecht nach Lindenholz.' },
      { t: 'bauernbett', kissen: 1, x: 8, z: 6.1, w: 3, d: .9, say: 'Ein schmales Bett. Das Haus hat nur dieses eine.' }, { t: 'wandbank', x: .5, z: 4.6, w: 2.4, d: .4 },
      ...je(hell, nacht, k => spr('hocker', 8.2, k ? 4.7 : 4.9, { w: .7, d: .4, sol: [[7.85, 4.6, .7, .4]] })), spr('sack', .9, 3, { w: .7, d: .4 }),
    ],
    seats: [{ id: 'stepanbank', x: 1.7, z: 4.76, dir: 0, keyOff: .3, reach: .4, stand: [1.7, 5.5], standDir: 0, onSit: warten('Eine Stunde ist vergangen. Draußen hat jemand gehustet.', 'Es wird dunkel. Das Haus ist leer.', 'Der alte Mann ist heimgekommen und hat das Messer genommen.', 'Es ist hell. Der Hocker ist leer. Unter der Bank liegen neue Späne.') }],
    lights: [licht(4.6)], npc: [{ id: ST, key: 'st_h', x: 8.2, z: 4.82, dir: 1, sit: true, keyOff: .3, if: S => nacht(S) && G.flag('nacht1') }],
  });
})();
