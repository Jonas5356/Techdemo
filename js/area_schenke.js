'use strict';
/* Die leere Schenke in Hlyboke. Noch ohne Handlung. Wechslers Großvater ist 1851 mit sieben Kindern fortgegangen, nach dem Herbst, in dem fünf Gäste nicht abgereist sind.
   Ostrowski lässt Hollerer nicht hinein, man muss allein kommen. */
(() => {
  const { spr, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', hell = S => !nacht(S), abend = S => S.time === 'abend', tag = S => hell(S) && !abend(S), ZEIT = [tag, abend, nacht], satz = (...s) => s.map(q => [I, q]), je = (f, ...a) => ZEIT.map((q, k) => ({ ...f(k, ...a), show: q, if: q }));
  const boden = { low: true, solid: false, shadow: false, noShade: true }, wand = { solid: false, shadow: false, noShade: true }, innen = o => ({ valley: 'dorf', amb: 'dach', cap: '#33261f', doorWood: '#5a3e2c', ...o });
  G.ROOMS.schenke = innen({
    name: 'Schenke', W: 17, D: 9, H: 6.6, floor: 'schankboden', paper: 'schankwand', amb2: { hell: [128, 116, 124], abend: [100, 78, 90], nacht: [42, 44, 74] },
    deco: [{ s: 'flaschenbord', at: 3, y: 3.6 }, { s: 'kreidetafel', at: 7.7, y: 2.9, steps: [{ view: 'schulden' }, ...satz('Die Schulden der Häuser. Jemand hat sie alle mit einem Strich erlassen.')] }, { s: 'stubentuer', at: 15, y: 1.66, nacht: 'licht' }],
    doors: [{ wall: 's', at: 8.5, to: 'dorf', spawn: [13.5, 12.3, 0] }, { rect: [14.45, 0, 1.1, .5], to: 'schenke_stube', spawn: [2.2, 6.8, 1] }],
    solids: [[0, 0, 5.8, 1.8]],
    obj: [
      { t: 'schank', x: .3, z: 1.7, w: 5.5, d: .8, say: 'Der Ausschank. Die Maßkannen stehen noch der Größe nach.' },
      spr('fremdenbuch', 4.35, 2.3, { y: 1.7, prio: .4, w: 1.1, d: .2, shadow: false, solid: false, steps: [{ view: 'fremdenbuch' }, ...satz('Das Fremdenbuch der Schenke. Name, gekommen, gegangen. Nach dem Oktober 1851 hat niemand mehr etwas eingetragen.')] }),
      ...je(k => ({ t: 'dachloch', z3: k, x: 10, z: 0, w: 2.8, d: .1, y: 4.55, ...wand, if: () => false })), ...je(k => ({ t: 'dachlicht', prio: -.9, z3: k, x: 9.1, z: 3.8, w: 4, d: 2.6, hoch: 226, von: 8, ...boden, keyZ: .02, steps: satz(k === 2 ? 'Mondlicht. Jemand steht im Weg.' : 'Durch das Dach ist Laub gefallen, viele Jahre lang.') })),
      { t: 'birkling', x: 11.6, z: 4.3, w: .8, d: .4, say: 'Eine Birke. Sie wächst zwischen den Dielen.' },
      { t: 'wirtstisch', x: .7, z: 4.6, w: 3.8, d: .9 }, { t: 'wirtstisch', v: 1, x: 3.4, z: 7, w: 3.4, d: .9 }, { t: 'wandbank', x: .5, z: 8.1, w: 2.4, d: .4 },
      spr('barrel', 16.1, 4, { w: .8, d: .5 }), spr('barrel', 16.3, 4.8, { w: .8, d: .5 }), spr('barrel', 15.4, 4.5, { w: .8, d: .5 }), { t: 'trunk', x: 14.8, z: 7.6, w: 1.6, d: .6 }, spr('hocker', 12.4, 7.6, { w: .7, d: .4 }),
    ],
    lights: [[11.2, .3, 5.1, 0xe8dcc0, 1, 7, 'tag', 1], [11.2, .3, 5.1, 0xf09a60, .9, 7, 'abend', 1], [15, 1.2, .4, 0xffb060, .7, 5, 1, 1]],
  });
  G.ROOMS.schenke_stube = innen({
    name: 'Stube', W: 12.5, D: 8.5, H: 6, floor: 'stubenboden', paper: 'stubenwand', amb2: { hell: [140, 128, 132], abend: [106, 84, 94], nacht: [48, 46, 72] },
    deco: [{ s: 'kinderbilder', at: 6.7, y: 2.5, steps: [{ view: 'kinderbilder' }, ...satz('Kinderzeichnungen. Jemand hat mit der untersten angefangen.')] }],
    doors: [{ wall: 's', at: 2.2, to: 'schenke', spawn: [15, 1.25, 0] }],
    obj: [
      ...[0, 1].map(k => ({ t: 'fremdenmaentel', nass: k, x: .3, z: .05, w: 3.5, d: .3, H: 4, y: 1.1, ...wand, show: k ? nacht : hell, if: () => false })),
      ...[0, 1].map(k => ({ t: 'fremdengepaeck', nass: k, x: .35, z: .3, w: 3.45, d: .5, show: k ? nacht : hell, if: k ? nacht : hell, say: k ? 'Aus den Mänteln tropft es auf das Gepäck. Der Staub auf den Schultern ist fort.' : 'Fünf Mäntel und das Gepäck dazu. An jedem Stück hängt ein Zettel, auf allen steht Oktober 1851.' })),
      { t: 'messpfosten', x: 3.9, z: 0, w: 5.2, d: .1, H: 5.9, ...wand, if: () => false },
      { t: 'schlafofen', x: 9.2, z: 0, w: 3.1, d: 1.5, H: 2.6, noShade: true, say: 'Auf dem Ofen liegen sieben Kissen.' }, { t: 'ofenbank', x: 9.4, z: 1.7, w: 2.7, d: .4 },
      ...je(k => ({ t: 'schabbestisch', z3: k, x: 3.3, z: 3.4, w: 6.2, d: 1.5, noShade: true, say: ['Es ist für neun gedeckt. Auf den Tellern liegt Staub.', 'Es ist für neun gedeckt. Auf den Tellern liegt Staub.', 'Die Kerzen brennen. Der Staub um die Leuchter ist unberührt.'][k] })),
      { t: 'packtruhe', x: 8.6, z: 6.9, w: 2.6, d: .7, say: 'Eine Truhe, halb gepackt. Obenauf liegt ein Leuchter.' },
    ],
    seats: [{ id: 'ofenbank', x: 10.7, z: 1.86, dir: 0, keyOff: .35, reach: .4, stand: [10.7, 2.6], standDir: 0, onSit: warten('Eine Stunde ist vergangen. Durch das Dach geht der Wind.', 'Das Licht ist rot geworden. Es ist niemand gekommen.', 'Auf dem Tisch brennen zwei Kerzen. Von den Mänteln tropft es.', 'Es ist hell. Die Kerzen sind aus, und auf den Mänteln liegt Staub.') }],
    lights: [[2.4, 2.4, 6.6, 0xd8d0c4, .8, 7, 'tag', 1], [10.9, 1.4, 4.6, 0xffb060, 1, 7, 'abend', 1]],
  });
  G.ROOMS.schenke_stube.obj.push({ t: 'griff', x: 3.95, z: 0, w: .95, d: .3, ...wand, steps: [{ view: 'kerbpfosten' }, ...satz('An diesem Pfosten sind Kinder gemessen worden. Alle Reihen hören bei 51 auf.')] });
  G.PROP.griff = () => ({ c: G.cv(1, 1)[0], ox: 0, oy: 0 });
})();
