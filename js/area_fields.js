'use strict';
/* Die Felder südlich des Dorfs. Alle Äcker folgen demselben Furchenverlauf (furrow): Er läuft in Ringen um eine Steinplatte,
   weicht einem Baum, einem Stein und einer leeren Stelle aus und ergibt erst von oben ein Bild. Noch ohne Handlung. */
(() => {
  const { spr, deko, forest, rows, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', tag = S => S.time !== 'nacht';
  const MITTE = [32.5, 25.5], wirbel = [[45.6, 18.6, 9], [22.4, 31.4, 7.4], [10.4, 7.4, 24], [54.4, 30.6, 17]];
  const dist = (x, z, a, b) => Math.hypot(x - a, (z - b) * 1.35), smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; };
  const furrow = (x, z) => { let d = dist(x, z, ...MITTE) + Math.atan2((z - MITTE[1]) * 1.35, x - MITTE[0]) / 6.2832 * .42; for (const [a, b, o] of wirbel) d = smin(d, dist(x, z, a, b) + o, 2.6); return d; };
  // Vogelscheuchen: tagsüber über das Feld verteilt, nachts im Kreis um die Platte
  const STEHT = [[22, 18.2, 1], [27.4, 16.6, 2], [38.4, 17, 3], [49.4, 21.4, 1], [48.6, 27.6, 2], [44.4, 33.2, 3], [37.4, 34.6, 1], [28.6, 35, 3], [20.6, 26.4, 2], [27.6, 22.8, 4], [40.4, 25.4, 1]];
  const scheuchen = STEHT.flatMap(([x, z, v], k) => { const a = k / 11 * 6.283 + .3, nx = MITTE[0] + Math.cos(a) * 4.4, nz = MITTE[1] + Math.sin(a) * 3.1;
    return [spr('scare', x, z, { v, solid: false, show: tag, if: tag, w: .5, d: .3, x: x - .25, noGrass: true, say: v === 4 ? 'Diese Vogelscheuche trägt einen Stadtmantel und einen steifen Hut. Der Mantel hat Ihre Größe.' : k === 0 ? 'Eine Vogelscheuche. Auf dem Feld steht noch eine, und dahinter noch eine. Sie zählen elf. Vögel zählen Sie keine.' : undefined }),
      spr('scare', nx, nz, { v, solid: false, show: nacht, if: nacht, w: .5, d: .3, x: nx - .25, noGrass: true, say: k === 9 ? 'Der Stadtmantel ist feucht vom Tau. Die Ärmel zeigen auf die Platte.' : 'Die Vogelscheuchen stehen im Kreis. In der Erde sind keine Fußspuren, nur Löcher von den Stangen.' })]; });
  const sheaf = (x, z, v, say) => spr('sheaf', x, z, { v, x: x - .7, w: 1.4, d: .4, ...(say ? { say } : {}) }), rye = (x, z, w, d) => ({ t: 'rye', x, z, w, d, castH: 30, noGrass: true, noShade: true });
  const garben = Array.from({ length: 11 }, (_, k) => k).filter(k => k !== 3).map(k => { const a = k / 11 * 6.283; return sheaf(10.4 + Math.cos(a) * 4.6, 7.4 + Math.sin(a) * 2.9, 1 + k % 4, k === 1 ? 'Zehn Kornmandln, im Kreis aufgestellt. In der Mitte hat niemand gemäht, weil dort nichts gewachsen ist.' : ''); });
  const graeber = [[3.4, 19.8], [5.6, 19.5], [7.8, 19.2], [10, 18.9]], saemann = [53.2, 54.8, 56.4];

  G.ROOMS.felder = {
    name: 'Die Felder', valley: 'felder', W: 60, D: 42, ext: true, compose: true, leaves: 18, top: 130, margin: 60, bottom: 40, play: [-3, -3, 63, 44], amb: 'tal', furrow,
    map: rows(42, 60, 'g'), mapPad: {},
    strokes: [
      { ch: 'd', box: [-4, 34.6, 26, 5], rag: 16 }, { ch: 't', box: [-4, -8, 70, 6.4], rag: 14 }, { ch: 't', box: [-4, 40, 70, 8], rag: 14 }, { ch: 'n', box: [-4, 42.4, 70, 8], rag: 14 }, { ch: 'd', box: [42, 11.2, 9, 2.4], rag: 14 },
      { ch: 'h', poly: [[-5, 1.6], [12, .9], [25, 1.5], [24.3, 7], [24.9, 11.4], [14, 12.2], [5, 13.4], [-5, 14]], rag: 7 }, { ch: 'h', poly: [[29.2, 1.2], [42, .9], [41.4, 5], [41.8, 10.2], [36, 10.6], [29.4, 11.2]], rag: 6 }, { ch: 'u', poly: [[43.2, .8], [54, 1.4], [66, 1], [66, 13.4], [57, 12.2], [50.6, 10.9], [42.8, 10.6]], rag: 8 },
      { ch: 'a', poly: [[17.6, 15.6], [27, 14.4], [37, 13.6], [45, 14.8], [50.2, 15.9], [50.3, 26], [50.5, 35], [44, 36.9], [33, 37.2], [22.6, 36.7], [15.8, 34.6], [16.2, 27], [17, 20]], rag: 10 }, { ch: 'v', poly: [[-5, 17.4], [6, 16.6], [13.9, 15.6], [14, 20], [13.3, 25.6], [6, 26.2], [-5, 26.6]], rag: 7 }, { ch: 'j', poly: [[52.3, 16.6], [58, 17.6], [66, 17.8], [66, 37], [59, 36.6], [54.6, 35.6], [52.2, 35.4]], rag: 8 },
      // leere Stellen: um die Platte, unter dem Birnbaum, um den Stein, im Stoppelfeld
      { ch: 'd', pts: [[31.5, 25.5], [33.5, 25.5]], w: 3.8 }, { ch: 'g', pts: [[44.6, 18.6], [46.6, 18.6]], w: 3 }, { ch: 'g', pts: [[22.2, 31.4], [22.7, 31.4]], w: 2 }, { ch: 'e', pts: [[9.7, 7.4], [11.1, 7.4]], w: 2.4 },
      { ch: 'e', pts: [[27, -7], [27.1, 0], [26.8, 6], [27.4, 12.6]], w: 1.9 }, { ch: 'e', pts: [[-5, 15.8], [6, 15], [16, 13.6], [27, 12.8], [36, 12], [45, 13.2], [54, 15.2], [66, 16]], w: 1.9 },
      { ch: 'e', pts: [[15.6, 13.8], [15.4, 20], [14.6, 26], [13.4, 32], [14, 35.6]], w: 1.5 }, { ch: 'e', box: [1.6, 33, 13, 3], rag: 14 }, { ch: 'e', pts: [[14, 35.8], [22, 38], [34, 38.4], [46, 38], [51.4, 35.6], [51.3, 26], [51.2, 16]], w: 1.1 },
      // ein Pfad quer durch die Furchen bis zur Platte, viel begangen
      { ch: 'e', pts: [[33.4, 13], [34.6, 16.6], [33.2, 20.4], [32.6, 23.4]], w: .7 },
      { ch: 'w', pts: [[64, 37.6], [54, 40.4], [44, 40.2], [33, 41], [21, 40.2], [10, 41], [-6, 40]], w: 1.1, back: [.2, .3] }],
    tracks: [[[27, -7], [27.1, 0], [26.8, 6], [27.4, 12.6]], [[-5, 15.8], [6, 15], [16, 13.6], [27, 12.8], [36, 12], [45, 13.2], [54, 15.2], [66, 16]], [[15.6, 13.8], [15.4, 20], [14.6, 26], [13.4, 32]]],
    arrive: { dorf: [27.1, 1.6, 0], klause: [1.4, 15.4, 2], minen: [58.6, 15.6, 3], any: [27.1, 1.6, 0] },
    doors: [{ rect: [25.4, 0, 3.4, .5], map: true }, { rect: [0, 13.6, .5, 3.6], map: true }, { rect: [59.5, 14, .5, 3.4], map: true }],
    obj: [
      // Scheunen
      { t: 'barn', x: 1.6, z: 30.6, w: 10, d: 2.6, gate: 5, open: 1, tally: 1, seed: 2, noGrass: true, noShade: true, castH: 60, steps: [[I, 'Die Tenne des Guts. Das Stroh liegt bis unter das Dach.'], [I, 'Neben dem Tor hängen Kerbhölzer, dreiundzwanzig Stück, eines für jeden Hof. Die obersten Kerben sind frisch. Die untersten sind älter als das Holz der Scheune.']], note: G.posten('tenne') },
      { t: 'barn', x: 46, z: 36.4, w: 7.6, d: 2, seed: 5, sag: 16, holes: 4, moss: 40, noGrass: true, noShade: true, castH: 60, say: 'Ein alter Schober. Vor das Tor ist ein Balken gelegt, und er liegt außen.' },
      spr('cart2', 11.4, 34.2, { x: 10.6, w: 2.4, d: .5 }), spr('harrow', 1.8, 35.4, { x: .9, w: 2.2, d: .4 }), spr('barrel', 12.3, 32.6, { w: .6, d: .4 }),
      // der große Acker
      { t: 'stoneLid', x: 30.9, z: 24.3, w: 3.2, d: 2.3, low: true, sol: [], noGrass: true, shadow: false, steps: S => S.time === 'nacht' ? [[I, 'Die Platte ist warm wie eine Ofenbank.']] : [[I, 'Eine Steinplatte, rund, bündig mit dem Boden. Alle Furchen laufen um sie herum. Auf dem Stein liegt kein Krümel Erde.']] },
      { t: 'oxTeam', x: 34.2, z: 29.2, w: 5.8, d: .8, noGrass: true, castH: 40, say: 'Zwei Ochsen vor dem Pflug. Man hat ihnen die Augen verbunden.' },
      spr('pear', 45.6, 18.4, { x: 45, w: 1.2, d: .5, noShade: true, say: 'Ein alter Feldbirnbaum. Darunter liegt das Fallobst vom Vorjahr und vom Jahr davor. Es ist nicht verfault.' }),
      spr('monolith', 22.4, 31.3, { v: 3, x: 21.9, w: 1, d: .4, noShade: true, say: 'Ein dunkler Stein, glatt und ohne Moos. Der Pflug ist um ihn herumgeführt worden, so eng, dass die Schar ihn berührt haben muss. Er hat keinen Kratzer.' }),
      ...scheuchen,
      // Stoppelfeld und stehendes Korn
      ...garben, sheaf(3.4, 3.4, 2), sheaf(20.4, 3.2, 3), sheaf(21.6, 9.6, 1), sheaf(3, 11.2, 4), sheaf(18.6, 11.2, 2),
      rye(31.4, 2.6, 8.6, 1), rye(30.6, 3.6, 10, 1), rye(30.9, 4.6, 9.5, 1), rye(30.3, 5.6, 4.1, 1), rye(37.4, 5.6, 3.3, 1), rye(30.7, 6.6, 3.6, 1), rye(37.6, 6.6, 2.7, 1), rye(30.4, 7.6, 4.7, 1), rye(36.4, 7.6, 4.2, 1), rye(31.2, 8.6, 3.3, .8), rye(36.8, 8.6, 2.8, .8),
      spr('beard', 35.8, 6.1, { x: 35.3, w: 1, d: .3, noGrass: true, say: 'Die letzten Halme, zu einem Zopf gebunden. Darunter liegt Brot auf einem Tuch. Eines der Brote ist angebissen, der Abdruck ist sehr klein.' }),
      ...Array.from({ length: 9 }, (_, k) => deko('shrub', 44 + k * 1.8, 11.3 + k * .16 + (k % 3) * .2, 2 + k)),
      // Kartoffelacker
      { t: 'potFire', x: 9.6, z: 22.6, w: 2, d: .7, noGrass: true, shadow: false, say: 'Ein Kartoffelfeuer. In der Asche liegen Erdäpfel, mehr als die Leute hier essen können.' },
      ...[[2.4, 21.8, 1], [4.9, 22.2, 2], [7.2, 21.6, 1], [12.4, 21, 2], [2.6, 24.3, 2]].map(([x, z, v]) => spr('potHeap', x, z, { v, w: .9, d: .3, x: x - .45, noGrass: true })), spr('basket', 4.3, 19.7, { solid: false }), spr('basket', 8.8, 18.9, { solid: false }),
      // Vermessung
      spr('trig', 48.4, 12.6, { x: 47, w: 2.8, d: .5, noShade: true, castH: 40, say: 'Ein Vermessungssignal aus Latten, wie man sie überall in der Monarchie sieht. Das Lot in der Mitte hängt nicht senkrecht. Es zeigt auf den Acker.' }),
      spr('kkStone', 17.4, 14.9, { w: .5, d: .3, x: 17.2, say: 'Ein Grenzstein des Katasters, KK 51. Drei Schritte weiter steckt derselbe Stein noch einmal, mit derselben Zahl.', note: G.posten('aecker') }), spr('kkStone', 18.9, 15.1, { w: .5, d: .3, x: 18.7, say: 'Ein Grenzstein des Katasters, KK 51. Drei Schritte daneben steht er noch einmal.', note: G.posten('aecker') }), spr('kkStone', 50.9, 37.4, { w: .5, d: .3, x: 50.7 }),
      spr('wayCross', 25, 11.2, { x: 24.7, w: .6, d: .3, say: 'Ein Feldkreuz. Die Astern davor sind frisch. Im Topf sind weder Wasser noch Erde.' }),
      spr('bench2', 43.4, 20.7, { x: 42.4, w: 1.9, d: .4, noGrass: true }),
      // Heuwiese und Graben mit Kopfweiden
      ...[[17.6, 37, 1], [20.6, 35.8, 2], [3.4, 37.6, 3], [7, 36.8, 1], [10.6, 38, 2]].map(([x, z, v]) => spr('haycock', x, z, { v, x: x - .8, w: 1.6, d: .4 })), spr('oborih', 24.6, 38.6, { v: 1, x: 23.4, w: 2.4, d: .6 }),
      ...[[2.4, 40], [8.6, 40.1], [14.8, 39.6], [29.4, 40], [36.6, 39.7], [42.4, 39.4], [57.2, 38.2]].map(([x, z], k) => spr('pollard', x, z, { v: 1 + k, x: x - .35, w: .7, d: .3 })), ...[[5, 39.8], [12, 39.9], [18, 39.4], [27, 39.8], [33, 39.9], [39, 39.4], [46.4, 39.5], [55, 39.3]].map(([x, z], k) => deko('reeds', x, z, 1 + k)),
      ...forest(77, Array.from({ length: 26 }, (_, k) => [-2 + k * 2.5 + (k * 7 % 5) * .2, 42.6 + (k * 3 % 4) * .5])),
      // Nordrand: Hecke und Bäume zwischen den Äckern und dem Dorf
      ...Array.from({ length: 30 }, (_, k) => [-2 + k * 2.15, -1.5 - (k * 5 % 3) * .5]).filter(([x]) => Math.abs(x - 27) > 2).map(([x, z], k) => deko(['shrub', 'beech', 'shrub', 'birch', 'shrub', 'appleTree'][k % 6], x, z, 1 + k % 5, { far: true })),
      ...Array.from({ length: 34 }, (_, k) => [-2.4 + k * 1.9, -3 - (k % 3) * .3]).filter(([x]) => Math.abs(x - 27) > 1.6).map(([x, z], k) => deko('fir', x, z, 20 + k % 4, { far: true })),
      ...[[13.2, 16.6], [16.9, 21], [16.6, 27.6], [51.9, 12.4], [57.6, 13], [30, 10.6], [24.8, 13.9], [.9, 27.4], [12.6, 28], [2, 14], [41.4, 10.4], [16.4, 34]].map(([x, z], k) => deko(k % 4 === 3 ? 'rock' : 'shrub', x, z, 1 + k)), spr('birch', 17.2, 24.3, { v: 2, w: .5, d: .3 }), spr('birch', 56.8, 12.2, { v: 3, w: .5, d: .3 }), spr('beech', .9, 30, { v: 2, w: .5, d: .3, x: .6, z: 29 }), spr('beech', 58.6, 37.6, { v: 1, w: .5, d: .3 }),
    ],
    seats: [{ id: 'bank_feld', x: 43.1, z: 20.9, dir: 0, keyOff: .25, stand: [43.1, 21.5], standDir: 0, onSit: warten('In einer Stunde hat niemand auf dem Acker getrunken, niemand gerastet, niemand geredet.', 'Es wird Abend. Niemand auf dem Feld macht Feierabend.', 'Es ist dunkel. Sie haben niemanden heimgehen sehen.', 'Der Morgen ist grau. Die Vogelscheuchen stehen, wo sie gestern standen. An den Stangen klebt frische Erde.') }],
    lights: [],
    npc: [
      { id: 'bauer', x: 34.7, z: 30.6, dir: 2, if: tag, gaze: 3.4 }, { id: 'aufseher', x: 16.6, z: 17.4, dir: 2, if: tag, gaze: 5 },
      ...graeber.map(([x, z], k) => ({ id: k % 2 ? 'baeuerin2' : 'baeuerin', key: 'grab' + k, x, z, dir: 0, if: tag, gaze: 3 })),
      ...saemann.map((x, k) => ({ id: k === 1 ? 'bauer' : 'bauer2', key: 'saat' + k, x, z: 19.6, dir: 0, if: tag, wander: [[x, 34], [x, 19.6]], pause: 3, slow: .4, gaze: 2.6, grp: 'saat' })),
      { id: 'baeuerin2', key: 'garbe', x: 18, z: 6.4, dir: 3, if: tag, wander: [[18, 6.4], [18, 9.6]], slow: .4, gaze: 3 }, { id: 'baeuerin', key: 'tenne', x: 10.2, z: 34.4, dir: 1, if: tag, gaze: 2.6 }],
  };
})();
