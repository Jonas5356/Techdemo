'use strict';
/* Mühle und Schmiede in Hlyboke. Noch ohne Handlung. Beide Türen sind Tag und Nacht offen; ein Riegel ist an keiner von beiden. */
(() => {
  const { spr, warten } = G.VAL, I = '', ME = 'me', OS = 'ostrowski', KV = 'kovalj', OL = 'olena', nacht = S => S.time === 'nacht', hell = S => !nacht(S), abend = S => S.time === 'abend', satz = (...s) => s.map(q => [I, q]), da = f => S => f(S) && G.flag('nacht1');
  const boden = { low: true, solid: false, shadow: false, noShade: true }, innen = o => ({ valley: 'dorf', zuWenn: () => false, ...o });
  G.ROOMS.muehle = innen({
    name: 'Mühle', W: 15, D: 8.5, H: 6.8, floor: 'muehlboden', paper: 'muehlwand', cap: '#4a3426', doorWood: '#6a4a30', amb: 'rad', ambNacht: 'mahl', amb2: { hell: [146, 132, 130], abend: [116, 90, 94], nacht: [46, 48, 76] },
    win: [{ wall: 'n', at: 11.2, s: 'kirche', y: 4.2, say: null }],
    deco: [{ s: 'kerbtafel', at: 13.4, y: 3, steps: [{ view: 'kerbtafel' }, ...satz('Kerbhölzer, eines für jedes Haus. Jede zehnte Kerbe ist rot. Auf dem untersten Holz gibt es nur rote.')] }],
    doors: [{ wall: 's', at: 11.4, to: 'dorf', spawn: [41.2, 11.75, 0] }],
    obj: [
      ...[0, 1].map(k => ({ t: 'mehlringe', nacht: k, x: 0, z: 0, w: 15, d: 8.5, ...boden, keyZ: .005, show: k ? nacht : hell })),
      ...[0, 1].map(k => ({ t: 'kammrad', steht: k, x: .15, z: 0, w: 4.8, d: .9, shadow: false, noShade: true, show: k ? nacht : hell, if: k ? nacht : hell, steps: satz(k ? 'Das Kammrad steht. Der Stein daneben dreht sich.' : 'Das Kammrad dreht sich und greift ins Leere. Das Zwischenstück, das es mit dem Stein verbinden würde, hängt an einem Haken.') })),
      { t: 'drilling', x: 4.4, z: .6, w: 1.4, d: .2, y: 2.9, solid: false, shadow: false, noShade: true },
      ...[0, 1].map(k => ({ t: 'mahlgang', nacht: k, x: 5.6, z: .5, w: 4.5, d: 1.5, noShade: true, show: k ? nacht : hell, if: k ? nacht : hell, steps: [{ view: k ? 'laeufersteinn' : 'laeuferstein' }, ...satz(k ? 'Der Stein dreht sich. Der Trichter ist schon leer, und es kommt noch immer Mehl.' : 'Der Mahlstein. Zwischen ihm und dem Trichter hängt ein Spinnennetz. Die Rillen sind Ringe, sie führen nirgends nach außen.')], note: G.posten('mahlgang') })),
      { t: 'mehlkasten', x: 12.4, z: 5.4, w: 2.4, d: .7, say: 'Ein Mehlkasten ohne Boden. Unter ihm ist ein Schacht.' },
      ...[0, 1].map(k => ({ t: 'kornsaecke', v: k, x: .5, z: 4.5, w: 3, d: .9, show: S => k === (S.time === 'morgen' ? 1 : 0), if: S => k === (S.time === 'morgen' ? 1 : 0), say: k ? 'Säcke mit Mehl, zugebunden. Auf jedem ist ein Hauszeichen.' : 'Säcke mit Korn. Auf jedem ist ein Hauszeichen.' })),
      { t: 'schrotwaage', x: 5, z: 5.7, w: 2, d: .5 }, spr('mehlsieb', 13.9, 3.6, { w: 1, d: .4 }), { t: 'wandbank', x: .5, z: 7, w: 3, d: .5 }, spr('sack', 9.2, 5.8, { w: .8, d: .5 }), spr('barrel', 13.9, 7.2, { w: .8, d: .5 }),
      { t: 'stummel', v: 1, x: 10.4, z: 1.6, w: .4, d: .3, solid: false, shadow: false },
    ],
    seats: [{ id: 'muehlbank', x: 2, z: 7.2, dir: 0, keyOff: .3, reach: .4, stand: [2, 7.95], standDir: 0, onSit: warten('Eine Stunde ist vergangen. Niemand hat ein Wort gesagt.', 'Eine junge Frau ist gekommen und hat ihren Sack in den Trichter geleert.', 'Das Rad ist stehen geblieben. Danach hat der Stein angefangen.', 'Das Rad dreht sich wieder, der Stein steht. Zwischen ihm und dem Trichter hängt ein Spinnennetz. Die Säcke sind voll Mehl.') }],
    lights: [[11.2, 3, 2, 0xe8e0c8, .7, 8, 'tag', 1], [10.6, 1.4, 2, 0xffb060, .8, 7, 'abend']],
    npc: [{ id: OL, key: 'ol_m', x: 11.2, z: 2.5, dir: 3, if: da(abend) }],
  });
  G.ROOMS.schmiede = innen({
    name: 'Schmiede', W: 14, D: 8, H: 6.4, floor: 'stampf', paper: 'russwand', cap: '#2e2220', doorWood: '#5a3826', amb: 'fire', ambNacht: 'in', klopf: [6.6, 4.2, 16], amb2: { hell: [128, 108, 108], abend: [108, 80, 80], nacht: [48, 46, 70] },
    deco: [{ s: 'werkzeug', at: 2.1, y: 3.5 }, { s: 'riegelwand', at: 11.2, y: 3.2, steps: S => satz(G.flag('riegel') ? 'Riegel, jeder mit einem Hauszeichen in Kreide. Unter dem Zeichen mit dem Hut ist der Haken leer.' : 'Riegel, jeder mit einem Zeichen in Kreide. Die meisten sind Hauszeichen. Eines ist ein Hut.') }],
    doors: [{ wall: 's', at: 11.6, to: 'dorf', spawn: [27.4, 12.15, 0] }],
    obj: [
      { t: 'esse', x: 4.3, z: 0, w: 3.6, d: 1.4, H: 6.2, noShade: true, shadow: false, steps: S => satz(nacht(S) ? 'In der Esse ist noch Glut.' : 'Die Esse. In der Glut liegt nichts.') },
      { t: 'blasebalg', x: 1.1, z: 1, w: 3, d: .6 }, { t: 'kohlen', x: .4, z: 3, w: 2.4, d: .7 },
      { t: 'amboss', x: 5.6, z: 3.7, w: 2.2, d: .6, noShade: true, steps: S => satz(nacht(S) ? 'Es klopft. Dreimal, von unten, gegen das Eisen. Dann ist es still, und dann klopft es wieder.' : 'Der Amboss. Der Block darunter ist tief in den Boden eingelassen.') },
      { t: 'loeschtrog', x: 8.4, z: 3.9, w: 2.4, d: .5 }, { t: 'schreibpult', x: 8.2, z: .5, w: 1.4, d: .5, view: 'auftragsbuch' },
      { t: 'hutriegel', x: 12.86, z: .05, w: .5, d: .05, y: 1.97, solid: false, shadow: false, noShade: true, show: () => !G.flag('riegel'), if: () => false },
      { t: 'alteisen', x: 11.5, z: .7, w: 2.1, d: .6, say: 'Hufeisen, eine Sichel, eine Pflugschar. Alles, was nicht für Türen ist, liegt beim Alteisen.' },
      { t: 'grossriegel', x: .5, z: 6.1, w: 9, d: .5, say: 'Ein Riegel, so lang wie ein Fuhrwerk mit Pferd. Das Zeichen darauf gehört zu keinem der Häuser.' }, spr('barrel', 13.2, 5.9, { w: .8, d: .5 }), spr('hocker', 3.6, 4.4, { w: .7, d: .4 }), spr('hocker', 12, 4, { w: .7, d: .4 }),
    ],
    seats: [{ id: 'schmiedhocker', x: 12, z: 4.12, dir: 3, keyOff: .3, reach: .4, stand: [12, 4.9], standDir: 1, onSit: warten('Eine Stunde lang ist nichts geschmiedet worden.', 'Die Glut wird dunkler. Der Schmied ist nicht da.', 'Der Schmied ist zurückgekommen und hat sich vor den Amboss gesetzt.', 'Es ist hell. Der Hocker vor dem Amboss ist leer.') }],
    lights: [[6.1, 1.8, 1.2, 0xff9040, 1.2, 8, undefined], [11.6, 1, 7.6, 0xe0dcd0, .7, 7, 'tag', 1]],
    npc: [{ id: KV, key: 'kv_s', x: 5, z: 4.3, dir: 2, if: da(S => S.time === 'nachmittag') }, { id: KV, key: 'kv_n', x: 3.6, z: 4.52, dir: 2, sit: true, keyOff: .3, if: da(nacht) }],
  });

  const TK = G.TALK, uk = os => os ? { lang: 'uk', trs: { ostrowski: os } } : { lang: 'uk' }, mit = S => S.companion === OS, drin = (id, raum, st) => { const alt = TK[id]; TK[id] = S => S.room === raum ? st(S) : alt(S); };
  drin(OL, 'muehle', S => [[OL, 'До ранку змелеться.', uk('Sie sagt, der Müller kommt morgen.')], ...(mit(S) ? [[ME, 'Welcher Müller?'], [OS, 'Der Müller, Herr Hollerer.']] : satz('Sie zeigt auf den Stein. Dann legt sie die Wange auf die Hand und schließt die Augen.')), { set: 'name:' + OL }]);
  drin(KV, 'schmiede', S => nacht(S) ? [[KV, 'Не відповідайте.', uk('Er bittet um Ruhe.')], [I, 'Er lässt den Amboss nicht aus den Augen.']] : [[KV, 'Один є. Треба три.', uk('Er sagt, die Arbeit geht gut voran.')], [I, 'Er legt die Hand auf den großen Riegel. Dann zeigt er durch die Wand, nach Osten.']]);
})();
