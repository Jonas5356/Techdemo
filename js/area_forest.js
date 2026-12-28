'use strict';
/* Holzfällerlager: Lichtung, Schlag, Köhlerei, dichter Wald. Noch ohne Handlung.
   Neunzehn Stämme fallen jeden Tag. Nachts stehen sie wieder. */
(() => {
  const { spr, deko, rows, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', tag = S => S.time !== 'nacht', abend = S => S.time === 'abend', arbeit = S => tag(S) && !abend(S);
  // Der Schlag: [x, z, liegt ein Stamm daneben (Versatz, Länge, gespiegelt)]
  const SCHLAG = [[4.4, 15.6, [.6, 5.2]], [8.2, 14.4], [11.6, 15.8, [.7, 4.4]], [14.6, 13.8], [3.2, 18.6], [6.4, 18, [.8, 5.6, 1]], [13.4, 18.4], [16.6, 17.2], [4.6, 21.8, [.6, 4.8]], [10.6, 21], [14.8, 21.6], [3, 24.8], [7.4, 24.6, [.7, 5]], [12.6, 24.8], [16.4, 24.6], [5, 28], [9.4, 28.4, [-5, 4.4, 1]], [13.2, 28.2], [16.2, 28.8]];
  const steht = (k, baum) => S => (nacht(S) || (k === 17 && G.fedirFort(S))) === baum;
  const schlag = SCHLAG.flatMap(([x, z, l], k) => [
    spr('freshStump', x, z, { v: 1 + k % 4, x: x - .5, w: 1, d: .4, sol: [[x - .45, z, .9, .4, steht(k, false)]], show: steht(k, false), if: steht(k, false), noGrass: true, note: k === 9 || k === 12 ? G.posten('wald') : undefined, say: k === 9 ? 'Ein frischer Stumpf. Sie zählen die Jahresringe und kommen auf einhundertzwölf.' : k === 12 ? 'Noch ein Stumpf. Wieder einhundertzwölf Ringe. Sie fangen beim nächsten nicht mehr an zu zählen.' : k === 4 ? 'Das Harz ist noch flüssig. Neben dem Stumpf liegt kein altes Holz, kein graues Reisig, nur das von heute.' : undefined }),
    spr('fir', x, z + .1, { v: 1 + (k * 3) % 5, x: x - .3, w: .6, d: .4, sol: [[x - .35, z, .7, .4, steht(k, true)]], show: steht(k, true), if: steht(k, true), noGrass: true, say: k === 17 ? 'Eine Fichte mitten im Schlag. Heute hat sie niemand gefällt.' : k === 9 ? 'Eine Fichte. Auf Kniehöhe läuft ringsum eine feine, helle Linie durch die Rinde.' : undefined }),
    ...(l ? [{ t: 'fallen', x: l[0] < 0 ? x + l[0] : x + l[0], z: z + .5, w: l[1], d: .4, flip: l[2], show: tag, sol: [[x + l[0], z + .5, l[1], .4, tag]], noGrass: true }] : [])]);
  // Wald auf einem verrückten Raster überall dort, wo nichts anderes ist
  const FREI = [[1.4, 11.6, 17.4, 21.4], [16, 6.8, 24.4, 31], [36, 14.6, 25, 8.6], [38.8, 22.6, 17.8, 12.6], [41, 7, 14, 9], [27, 34, 6.6, 12]];
  const wald = []; for (let j = 0; j < 27; j++) for (let i = 0; i < 38; i++) { const h = G.noise.hash(i, j, 201), k = G.noise.hash(i, j, 202), x = -3 + i * 1.72 + (j % 2) * .86 + (h - .5) * .7, z = 1.2 + j * 1.62 + (k - .5) * .6; if (FREI.some(([a, b, w, d]) => x > a - .1 && x < a + w + .1 && z > b && z < b + d + .5)) continue; const s = h > .93 ? 'beech' : h < .04 && z > 6 && !(x > 28 && x < 38 && z < 11) ? 'birch' : 'fir'; wald.push(spr(s, x, z, { v: 1 + (k * 5 | 0), x: x - .6, w: 1.2, d: .7 })); }
  const pilz = [[1.9, 13], [18.6, 9.4], [37.4, 14.9], [58, 21.8], [40, 34.6], [54.6, 15.4], [26.8, 34.6], [18, 34.6], [33.6, 35.4], [41.6, 15.2], [55.8, 24], [17.6, 12.4]];

  G.ROOMS.lager = {
    name: 'Holzfällerlager', valley: 'lager', W: 60, D: 42, ext: true, compose: true, leaves: 30, top: 170, margin: 60, bottom: 40, play: [-3, -3, 63, 44], amb: 'tal',
    map: rows(42, 60, 'n'), mapPad: {},
    strokes: [{ ch: 't', poly: [[1, 11], [16, 10.6], [18, 7], [40, 6.8], [41, 13], [56, 15], [62, 17], [62, 23.6], [56, 24.6], [57, 35], [38, 35.6], [33, 36], [18, 36], [2, 31]], rag: 16 }, { ch: 't', poly: [[42, 6], [55, 6], [56, 17], [42, 17]], rag: 14 },
      { ch: 'd', poly: [[2.4, 14.4], [9, 13.2], [15, 12.4], [18.6, 15.4], [17.4, 19], [18.8, 23], [17.6, 28], [18.2, 30.6], [10, 31], [4, 29.6], [1.6, 25], [2.8, 19]], rag: 16 }, { ch: 'g', box: [19, 9.8, 18, 4], rag: 14 },
      { ch: 'x', poly: [[20.6, 22.8], [28, 22], [36, 23.4], [36.8, 27], [35, 33], [28, 32.4], [21.4, 33.4], [18.4, 30.4], [19.6, 26]], rag: 16 }, { ch: 'x', poly: [[8, 16.4], [13, 17.4], [14.4, 21], [12.6, 26.6], [8.6, 26.8], [7.4, 21.8]], rag: 14 }, { ch: 'e', poly: [[20.4, 14], [27, 13.2], [34.4, 13.4], [36.8, 16.4], [37, 21.2], [31, 22.4], [24, 21.8], [19.6, 22.6], [18, 19], [19.4, 16.4]], rag: 16 }, { ch: 'q', poly: [[41, 24.6], [55, 24], [56, 33.6], [48, 34.8], [40.4, 33.6]], rag: 14 },
      { ch: 'e', pts: [[27, 21], [28, 27], [29.6, 33], [30, 48]], w: 1.8 }, { ch: 'e', pts: [[1.8, 20], [10, 19.4], [20, 18.6]], w: 1.3 }, { ch: 'e', pts: [[47.6, 20], [47.2, 25]], w: 1.4 }, { ch: 'n', pts: [[48.4, 18.6], [48.8, 15], [48.4, 13]], w: 1.6 }, { ch: 'n', pts: [[46.6, 12.6], [50.6, 12.6]], w: 6 },
      { ch: 'z', pts: [[66, 20.4], [56, 20.2], [48, 19.6], [36, 19.4]], w: 1.9 },
      { ch: 'w', pts: [[39.6, -7], [39, 0], [40.2, 8], [38.6, 14], [39.2, 20], [37.4, 26], [36.4, 33], [37.2, 40], [36, 50]], w: 1.4, back: [.44, .5] }],
    dry: [[36.8, 18.2, 4.2, 2.5]],
    arrive: { dorf: [58.4, 20.3, 3], klause: [30, 40.2, 1], any: [58.4, 20.3, 3] },
    doors: [{ rect: [59.5, 18.6, .5, 3.4], map: true }, { rect: [28.4, 41.5, 3.4, .5], map: true }],
    solids: [[0, 0, 41, 6.2], [0, 6.2, 16, 4.4], [55, 0, 5, 18]],
    obj: [
      ...wald, ...schlag,
      // Hütten
      { t: 'hut', x: 19.4, z: 9.8, w: 8.6, d: 2.6, seed: 14, door: 4.2, win: [1.2, 2.6, 6, 7.4], roof: 'shingle', old: 1, moss: 34, cross: true, candle: false, noGrass: true, noShade: true, steps: [[I, 'Die Schlafhütte. Durch das Fenster sehen Sie sieben Pritschen.'], [I, 'Alle Fenster gehen auf die Lichtung. An der Waldseite waren einmal zwei. Man hat sie mit Balken verschlossen, von innen.']] },
      { t: 'hut', x: 30.2, z: 9.4, w: 6, d: 2.4, seed: 27, door: 3, win: [1.2, 4.7], roof: 'shingle', chimney: 4.6, moss: 20, noGrass: true, noShade: true, say: 'Die Kochhütte. Es riecht nach Harz und Kohlsuppe. Auf dem Bord stehen mehr Teller, als hier Leute sind.' },
      spr('boots', 22.2, 13.2, { x: 20.1, w: 4.1, d: .2, noGrass: true, shadow: false, steps: S => [[I, G.fedirFort(S) ? 'Zehn Paar Stiefel, der Größe nach geordnet. Nach dem siebenten ist ein Platz frei.' : 'Elf Paar Stiefel, der Größe nach geordnet. Vier davon sind weiß vom Staub.']] }), spr('tally', 28.9, 13, { x: 28.3, w: 1.2, d: .3, steps: S => [[I, 'Eine Schiefertafel mit sechs Zahlen, eine für jeden Werktag. Heute steht auch schon da.'], ...(G.fedirFort(S) ? [[I, 'Hinter der letzten 19 ist ein Kreidestrich. Darunter steht 18.']] : [])] }),
      spr('woodpile', 36.2, 12.6, { x: 35.2, w: 2, d: .4 }), spr('barrel', 29.6, 11.9, { x: 29.3, w: .6, d: .4 }), spr('block', 33.6, 14.6, { v: 2, x: 33.1, w: 1, d: .4, show: arbeit, if: arbeit, sol: [], solid: false }), spr('block', 33.6, 14.6, { x: 33.1, w: 1, d: .4, show: S => !arbeit(S), if: S => !arbeit(S), say: 'Ein Hackstock. Die Axt steckt bis zum Öhr.' }), spr('grind', 19.4, 15.2, { x: 18.8, w: 1.2, d: .4, say: 'Ein Schleifstein. Er ist beinahe bis zur Achse abgeschliffen.' }),
      { t: 'campfire', x: 26.2, z: 16.4, w: 2.4, d: 1, noGrass: true, shadow: false, sol: [[26.6, 16.6, 1.6, .8]], steps: S => S.time === 'nacht' ? [[I, 'Die Asche ist kalt. So kalt, als hätte hier lange niemand mehr Feuer gemacht.']] : [[I, 'Ein Kessel über dem Feuer. Das Wasser kocht. Sonst ist nichts darin.']] },
      { t: 'logSeat', x: 23.2, z: 15.9, w: 2.2, d: .4, noGrass: true }, { t: 'logSeat', x: 29.3, z: 15.9, w: 2.2, d: .4, noGrass: true }, { t: 'logSeat', x: 26.3, z: 14.2, w: 2.2, d: .4, noGrass: true },
      // Holzplatz
      { t: 'slide', x: 16.9, z: -10, w: 1.9, d: 20.6, low: true, noGrass: true, shadow: false, sol: [[16.9, 0, 1.9, 10.8]] },
      { t: 'timber', x: 19.6, z: 29.4, w: 6, d: 2, noGrass: true, castH: 26, say: 'Geschälte Fichten, zum Abtransport gestapelt. Sie sehen die Stirnseiten an. Die Ringe sind bei jedem Stamm gleich.', note: G.posten('holzstapel') }, { t: 'timber', x: 19.4, z: 24.8, w: 5.4, d: 1.6, noGrass: true, castH: 26 },
      { t: 'sawpit', x: 30.6, z: 24.6, w: 5.2, d: 1.6, noGrass: true, castH: 40, sol: [[30.6, 24, 5.2, 2.2]], steps: S => arbeit(S) ? [[I, 'Eine Sägegrube. Oben zieht einer, der untere Griff geht auf und ab.'], [I, 'Unten steht niemand.']] : [[I, 'Eine Sägegrube. Die Säge steckt im Stamm, der untere Griff hängt über dem Sägemehl. Fußspuren sind dort unten keine.']] }, { t: 'boards', x: 31.4, z: 29.2, w: 3.2, d: .6, noGrass: true }, { t: 'boards', x: 32, z: 31.2, w: 2.8, d: .6, noGrass: true },
      spr('sawhorse', 25.6, 23.2, { x: 24.6, w: 2, d: .4, noGrass: true }), spr('sled', 22.2, 20.6, { x: 20.6, w: 3.2, d: .5, say: 'Ein Holzschlitten. Die Kufen sind blank, dabei hat es noch nicht geschneit.' }),
      { t: 'bridge', x: 36.8, z: 18.4, w: 4.2, d: 2.1, sol: [[36.8, 18.15, 4.2, .2]], low: true, noGrass: true, shadow: false, castH: 2 }, { t: 'railing', x: 36.8, z: 20.5, w: 4.2, d: .2, noGrass: true, castH: 8 },
      // Köhlerei
      { t: 'kiln', x: 41.2, z: 25.8, w: 4.6, d: 1.9, ladder: 1, seed: 1, noGrass: true, noShade: true, steps: S => S.time === 'nacht' ? [[I, 'Der Meiler glimmt durch die Ritzen. Die Glut wird heller und dunkler, langsam und gleichmäßig.'], [I, 'Sie merken, dass Sie im selben Takt atmen.']] : [[I, 'Ein Meiler, mit Erde und Rasen abgedeckt. Vierzehn Tage muss das Holz darin schwelen, ohne zu brennen.']] },
      { t: 'kiln', x: 49.8, z: 26.4, w: 4.2, d: 1.8, seed: 5, h: 46, noGrass: true, noShade: true, say: 'Der zweite Meiler. Der Rauch riecht süßlich, nicht nach Holz.' },
      { t: 'kiln', x: 44.8, z: 31, w: 4.2, d: 1.8, seed: 3, open: 1, h: 44, noGrass: true, noShade: true, say: 'Ein geöffneter Meiler. Die Scheite sind zu Kohle geworden und stehen noch, wie sie geschichtet wurden.' },
      spr('koete', 53.2, 32.2, { x: 51.5, w: 3.4, d: .6, noShade: true, say: 'Die Köhlerhütte, aus Stangen und Rinde. Innen liegt ein Lager aus Reisig, und die Wände sind bis oben voll mit Rußstrichen.' }), spr('coalSacks', 50.2, 32.8, { x: 49.2, w: 2, d: .4 }),
      // die Tanne
      spr('oldFir', 48.6, 12, { x: 45.7, w: 5.8, d: .8, sol: [[45.6, 11, 6, 1.9]], noShade: true, castH: 120, steps: [[I, 'Eine Tanne, so breit wie eine Hütte. In der Rinde stecken Äxte, siebzehn Stück. Die jüngsten glänzen noch. Von den ältesten sieht man nur das Ende des Stiels.'], [I, 'Rundherum liegt kein einziger Span.']] }),
      ...pilz.map(([x, z], k) => deko(k % 4 === 3 ? 'rock' : 'shrub', x, z, 1 + k)), ...[[37.8, 9], [41.2, 12.4], [40.6, 16.6], [35.4, 28], [38.6, 30], [35.6, 35]].map(([x, z], k) => deko('reeds', x, z, 1 + k)),
      ...Array.from({ length: 38 }, (_, k) => deko('fir', -2.4 + k * 1.72 + (k * 7 % 5) * .12, -.6 - (k * 3 % 4) * .3, 20 + k % 4, { far: true })).filter(o => Math.abs(o.x - 17.8) > 1.3), ...Array.from({ length: 38 }, (_, k) => deko('fir', -1.6 + k * 1.72, -2.4 - (k * 3 % 4) * .3, 20 + (k + 2) % 4, { far: true })).filter(o => Math.abs(o.x - 17.8) > 1.1),
    ],
    seats: [{ id: 'bank_lager', x: 27.4, z: 14.35, dir: 0, keyOff: .3, stand: [27.4, 14.95], standDir: 0, onSit: warten('Vom Schlag her hört man Äxte. Sie treffen alle zugleich.', 'Die Männer kommen aus dem Schlag und setzen sich ans Feuer. Alle vier sehen in dieselbe Richtung.', 'Das Feuer ist aus. Von der Hütte hören Sie den Riegel. Die Lichtung kommt Ihnen kleiner vor als vorhin.', 'Der Schlag liegt frisch da. Sie haben die ganze Nacht keine Axt gehört.') }],
    npc: [
      { id: 'holzknecht', key: 'h1', x: 6.8, z: 16.85, dir: 2, chop: 1, if: arbeit, gaze: 2.6 }, { id: 'holzknecht2', key: 'h2', x: 13.4, z: 17.05, dir: 2, chop: 1, if: arbeit, gaze: 2.6 }, { id: 'holzknecht3', key: 'h3', x: 8.4, z: 23.05, dir: 3, chop: 1, if: arbeit, gaze: 2.6 }, { id: 'holzknecht4', key: 'h7', x: 9.4, z: 25.85, dir: 2, chop: 1, if: arbeit, gaze: 2.6 }, { id: 'holzknecht', key: 'h4', x: 17.8, z: 19.6, dir: 3, if: arbeit, wander: [[17.8, 19.4], [21.6, 22.8]], slow: .5, gaze: 2.6 },
      { id: 'holzknecht3', key: 'h5', x: 32.77, z: 26.6, dir: 0, hub: 63, werk: 'saegen', if: arbeit, gaze: 2.6 }, { id: 'holzknecht4', key: 'h6', x: 32.6, z: 15.2, dir: 2, chop: 1, if: arbeit, gaze: 2.6 },
      { id: 'holzknecht', key: 'a1', x: 23.8, z: 16, dir: 0, sit: true, keyOff: .3, if: abend }, { id: 'holzknecht2', key: 'a2', x: 24.8, z: 16, dir: 0, sit: true, keyOff: .3, if: abend }, { id: 'holzknecht3', key: 'a3', x: 30, z: 16, dir: 0, sit: true, keyOff: .3, if: abend }, { id: 'holzknecht4', key: 'a4', x: 31, z: 16, dir: 0, sit: true, keyOff: .3, if: abend },
      { id: 'koehler', x: 47.4, z: 28.4, dir: 0, wander: [[47.4, 28.4], [43.6, 28.6], [47.4, 28.4], [51.6, 29]], slow: .35, gaze: 3 }],
  };
})();
