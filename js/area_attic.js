'use strict';
/* Schloss Hlyboke, Dachboden. Noch ohne Handlung. Hier steht, was von den Glücksrittern übrig ist, die im Tal nach Öl gegraben haben. */
(() => {
  const { spr, warten } = G.VAL, I = '', tag = S => S.time !== 'nacht', nacht = S => S.time === 'nacht', satz = (...s) => s.map(q => [I, q]), bild = (v, ...s) => [{ view: v }, ...satz(...s)];
  const laken = (art, x, z, w, o = {}) => ({ t: 'laken', art, x, z, w, d: .8, ...o }), kx = k => 14.3 + k * .74;
  const aus = S => satz(S.time === 'nacht' ? 'Am Osthang gehen neun Lichter hintereinander.' : 'Von hier oben sieht man über die Wipfel bis zum Osthang.');
  G.ROOMS.d_boden = {
    name: 'Dachboden', valley: 'schloss', zu: 'Das Portal ist abgesperrt. Der Schlüssel steckt außen.', amb: 'in', W: 26, D: 10, H: 6, floor: 'bohlen', paper: 'dach', cap: '#3a2a20', doorWood: '#54321f',
    win: [{ wall: 'n', at: 13.2, s: 'gaube', y: 2.75, steps: aus }, { wall: 'n', at: 18.4, s: 'gaube', y: 2.75, steps: aus }],
    deco: [{ s: 'striche', at: 8.1, y: 2.5, iz: 1.5, say: 'Jemand hat Striche in den Balken geritzt.' }],
    doors: [{ rect: [2, 6.7, 1.5, .5], to: 'o_galerie', spawn: [32, 6.4, 1] }],
    obj: [
      { t: 'luke', x: 2, z: 6, w: 1.5, d: 1.5, low: true, noShade: true, shadow: false, sol: [[1.9, 5.9, 1.7, .5], [1.75, 6, .25, 1.5], [3.5, 6, .25, 1.5]], keyZ: .02 },
      { t: 'schornstein', x: 4.3, z: 0, w: 2, d: .8, H: 6, noShade: true, say: 'Der Kamin. Die Ziegel sind warm.' }, { t: 'strohlager', x: 6.6, z: .9, w: 2.9, d: .7, say: 'Ein Strohsack, eine Decke und eine Blechtasse. Vom Lager aus hat man die Luke im Blick.' },
      { t: 'altpferd', still: 1, x: 1, z: 2.6, w: 1.4, d: .6, show: tag }, { t: 'altpferd', x: 1, z: 2.6, w: 1.4, d: .6, show: nacht, solid: false, if: nacht, say: 'Das Schaukelpferd geht langsam vor und zurück.' }, { t: 'wiege', x: 2.9, z: 1.4, w: 1.8, d: .6, say: 'Eine Wiege. In den Kopfteil ist achtmal derselbe Name geschnitzt.' }, { t: 'trunk', x: .5, z: .5, w: 1.6, d: .6 },
      { t: 'staffelei', v: 10, x: 11.1, z: 3.6, w: 2.5, d: .4, show: tag, if: tag, view: 'bildnis' }, { t: 'staffelei', v: 11, x: 11.1, z: 3.6, w: 2.5, d: .4, show: nacht, if: nacht, solid: false, view: 'bildnisn' }, spr('hocker', 12.5, 5.3, { w: .7, d: .4, solid: false }), spr('lehnbild', 8.4, 3, { w: 1.8, d: .4, say: 'Ein Bildnis, das nicht in der Galerie hängt. Das Gesicht ist ausgekratzt.' }),
      ...Array.from({ length: 9 }, (_, k) => [spr('fremdkoffer', kx(k), 1.2, { v: k + 1, w: .7, d: .4, show: tag, ...(k === 4 ? { if: tag, view: 'schilder' } : {}) }), spr('fremdkoffer', kx(k), 1.2, { v: k + 10, w: .7, d: .4, show: nacht, solid: false, ...(k === 4 ? { if: nacht, say: 'Alle neun Koffer sind offen.' } : {}) }), spr('stiefel', kx(k), 2.1, { v: k + 1, w: .6, d: .2, solid: false, show: tag })]).flat(),
      { t: 'nassspuren', x: 14, z: 2, w: 8.8, d: 3.6, low: true, solid: false, shadow: false, noShade: true, keyZ: .01, show: nacht },
      { t: 'turmbauch', x: 20.9, z: 0, w: 4.7, d: 1.5, H: 6, noShade: true, shadow: false, steps: S => S.time === 'nacht' ? satz('Neun nasse Spuren führen bis an den Stein. Keine führt zurück.') : satz('Der Turm geht auch durch das Dach. Die Sparren sind um ihn herum zugeschnitten.') },
      spr('geweihhaufen', 23.4, 8.4, { w: 2.8, d: .6, say: 'Geweihe, aufgeschüttet wie Reisig.' }), laken('haufen', 6.2, 8.2, 2, { solid: false, low: true }), laken('spiegel', 24, 4.4, 1.5, { say: 'Ein Spiegel, mit dem Glas zur Wand gestellt.' }), laken('sofa', 16.4, 7.4, 3.2), { t: 'trunk', x: 20.4, z: 7.8, w: 1.6, d: .6 }, laken('tisch', 8.6, 7.2, 2.2),
      ...[4.2, 10.2, 16.2, 21.2].map((x, k) => ({ t: 'staender', v: k + 1, H: 8.1, x: x - .3, z: 5, w: .6, d: .3, noShade: true, sol: [[x - .25, 5, .5, .3]] })),
    ],
    seats: [{ id: 'hocker_boden', x: 12.5, z: 5.36, dir: 1, keyOff: .1, reach: .3, stand: [12.5, 6.2], standDir: 1, onSit: warten('Der Lichtfleck ist über die Bohlen gewandert. Die Farbe riecht noch.', 'In den Ritzen zwischen den Schindeln wird es rot.', 'Es ist dunkel. Hinter Ihnen knarrt etwas, in einem gleichmäßigen Takt.', 'Es ist hell. Die Stiefel stehen wieder vor den Koffern.') }],
  };
})();
