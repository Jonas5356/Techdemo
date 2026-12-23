'use strict';
/* Schloss Hlyboke, Keller. Noch ohne Handlung. Der Vorratskeller liegt unter der Küche, dahinter beginnt der ältere Teil.
   Bei Tag steht die Falltür offen. Abends werden die Mühlsteine daraufgelegt; wer dann noch unten ist, bleibt bis zum Morgen. */
(() => {
  const { spr, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', tag = S => S.time !== 'nacht', dunkel = S => S.time === 'nacht' || S.time === 'abend', hell = S => !dunkel(S), satz = (...s) => s.map(q => [I, q]);
  const ZU = 'Die Klappe lässt sich nicht heben. Es liegt etwas Schweres darauf.', unten = o => ({ valley: 'schloss', zu: ZU, zuWenn: dunkel, laterne: true, amb: 'keller', cap: '#2e2630', doorWood: '#4a2e20', ...o });
  G.ROOMS.k_keller = unten({
    name: 'Vorratskeller', W: 25, D: 8.5, H: 4.8, floor: 'stampf', paper: 'gewoelbe', amb2: { hell: [128, 114, 122], abend: [100, 80, 96], nacht: [50, 48, 76] },
    win: [{ wall: 'n', at: 7.5, s: 'keller', y: 3.45, say: null }],
    deco: [{ s: 'riss', at: 12.5, y: 1.95, view: 'gips' }, { s: 'durchgang', at: 22.5, y: 1.92 }],
    doors: [{ rect: [1.75, .35, 1.5, .5], to: 's_kueche', spawn: [11.8, 6, 0], if: hell, no: ZU }, { rect: [21.8, .3, 1.4, .5], to: 'k_tief', spawn: [2.6, 8.6, 1] }],
    obj: [
      ...[1, 0].map(k => ({ t: 'kellerstiege', offen: k, x: 1.3, z: 0, w: 2.4, d: 1, H: 4.8, noShade: true, shadow: false, show: k ? hell : dunkel, sol: [[1.3, 0, 2.4, .3], [1.2, 0, .3, 1], [3.5, 0, .3, 1]] })),
      { t: 'weinfass', x: 4.3, z: .1, w: 6.3, d: .8, say: 'Weinfässer, mit Kreide beschriftet. Das jüngste ist von 1802.' },
      { t: 'glasregal', x: 15.9, z: 0, w: 3.2, d: .5, steps: S => satz(nacht(S) ? 'In allen Gläsern steht die Lake schief. Sie neigt sich, und dann neigt sie sich zurück.' : 'Eingemachtes: Kirschen, Gurken, Zwetschken. Es reicht für ein großes Haus.') },
      { t: 'salz', x: 21, z: 1.35, w: 3, d: .35, low: true, solid: false, shadow: false, noShade: true, keyZ: .02, show: tag, if: tag, say: 'Vor dem Durchgang ist Salz gestreut, von einer Seite zur anderen.' }, { t: 'salz', weg: 1, x: 21, z: 1.35, w: 3, d: .35, low: true, solid: false, shadow: false, noShade: true, keyZ: .02, show: nacht, if: nacht, say: 'In der Mitte ist das Salz fort.' },
      ...[10.85, 14.5].map(x => ({ t: 'ziegelpfeiler', x, z: 4.9, w: 1, d: .5, H: 9.7, noShade: true })),
      { t: 'erdaepfel', x: 1, z: 6.2, w: 1.9, d: .7, say: 'Erdäpfel. Die Keime zeigen alle in dieselbe Richtung.' }, spr('barrel', 5, 6.8, { w: .8, d: .5 }), spr('barrel', 5.9, 7, { w: .8, d: .5 }), spr('sack', 12, 7.2, { w: .8, d: .5 }), spr('sack', 12.8, 6.9, { w: .8, d: .5 }), spr('logBasket', 18.2, 6.6, { w: .9, d: .5 }), spr('hocker', 7.8, 5.6, { w: .7, d: .4 }), { t: 'trunk', x: 19.8, z: 6.4, w: 1.6, d: .6 },
    ],
    lights: [[2.5, 3.6, .5, 0xffd090, 1.3, 8, 'tag', 1]],
  });
  G.ROOMS.k_tief = unten({
    name: 'Unter dem Haus', W: 23, D: 10, H: 6.5, floor: 'ringstein', paper: 'urstein', cap: '#22242c', puls: [9, 4, 20], amb2: { hell: [104, 106, 128], abend: [88, 78, 104], nacht: [46, 50, 80] },
    doors: [{ wall: 's', at: 2.6, stein: true, to: 'k_keller', spawn: [22.5, 2.3, 0] }],
    obj: [
      { t: 'turmtief', x: 4.6, z: 0, w: 8.8, d: 5.2, H: 6.5, noShade: true, shadow: false, keyZ: 4.12, sol: [[4.6, 0, 8.8, 3.55], [5.1, 3.55, 7.8, .5], [5.6, 4.05, 2.8, .65], [9.6, 4.05, 2.8, .65], [6.9, 4.7, 1.5, .45], [9.6, 4.7, 1.5, .45]], say: 'Zwischen dem Boden und dem Turm ist ein Spalt. Der Turm geht darin weiter, so weit das Licht reicht.' },
      { t: 'turmsteg', x: 8.4, z: 4.1, w: 1.2, d: 1.3, low: true, solid: false, shadow: false, noShade: true, keyZ: 4.13, prio: 1, steps: S => nacht(S) ? [{ view: 'haenden' }, ...satz('Neun Mulden im Stein, jede in der Form einer Hand. Ihre passt in die letzte.')] : [{ view: 'haende' }, ...satz('Der Steg endet an der Mauer. Im Stein sind acht Mulden, jede in der Form einer Hand.')] },
      { t: 'seilwinde', x: 3.4, z: 4.2, w: 1.5, d: .5, shadow: false, steps: S => satz(nacht(S) ? 'Das Seil ist gespannt. Es ruckt.' : 'Eine Seilwinde. Das Seil ist ganz abgewickelt und hängt lose in den Spalt.') },
      { t: 'stockreihe', x: .5, z: .2, w: 3.1, d: .5, say: 'Acht Gehstöcke in einem Block aus Stein. Das neunte Loch ist leer.' },
      { t: 'steinsitz', x: 8.3, z: 7, w: 1.4, d: .5 },
      ...[['tag', hell], ['abend', S => S.time === 'abend'], ['nacht', nacht]].map(([v, show]) => ({ t: 'riesentreppe', v, x: 16.4, z: 0, w: 5.2, d: 1.6, H: 6.5, noShade: true, shadow: false, show, if: show, say: v === 'nacht' ? 'Auf den Stufen ist es nass, bis ganz nach oben.' : 'Eine Treppe, jede Stufe so hoch wie ein Tisch. Ganz oben sieht man ein Stück Himmel.' })),
      { t: 'neunspuren', x: 11, z: 1.4, w: 11, d: 5, low: true, solid: false, shadow: false, noShade: true, keyZ: .01, show: nacht },
      { t: 'eis', x: 18.8, z: 6, w: 3.2, d: .8, say: 'Eisblöcke, in Stroh gepackt. Es ist warm hier unten, aber das Stroh ist trocken.' },
    ],
    seats: [{ id: 'steinsitz', x: 9, z: 7.16, dir: 1, keyOff: .4, reach: .4, stand: [9, 8.2], standDir: 1, onSit: warten('Eine Stunde lang haben Sie auf die Mauer gesehen. Ihre Füße stehen in den Mulden.', 'Über Ihnen wird etwas Schweres über den Küchenboden gezogen. Dann noch etwas.', 'Auf der Treppe ist kein Licht mehr. Zwischen dem Spalt und den Stufen ist der Boden nass.', 'Auf den Stufen liegt Tageslicht. Über Ihnen rollt jemand die Steine fort.') }],
    lights: [[19, 5.4, 1, 0xd0e0f0, 1.5, 13, 'tag', 1], [18.4, .4, 3, 0xd0e0f0, .7, 8, 'tag', 1], [19, 5, 1, 0xff9a60, 1, 10, 'abend', 1]],
  });
})();
