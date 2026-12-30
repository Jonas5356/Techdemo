'use strict';
/* Die vier Bauernhäuser in Hlyboke. Noch ohne Handlung. Bei Tag und am Abend offen; die Besitzer sind dann draußen oder in der Kirche.
   Nachts sind sie daheim und verriegeln. Wer dann drinnen ist, bleibt bis zum Morgen. */
(() => {
  const { spr, warten } = G.VAL, I = '', ME = 'me', OS = 'ostrowski', HR = 'hryts', PA = 'paraska', OL = 'olena', MY = 'mychajlo', nacht = S => S.time === 'nacht', hell = S => !nacht(S), abend = S => S.time === 'abend', morgen = S => S.time === 'morgen', satz = (...s) => s.map(q => [I, q]);
  const wand = { solid: false, shadow: false, noShade: true }, boden = { ...wand, low: true }, uk = os => ({ lang: 'uk', ...(os ? { trs: { ostrowski: os } } : {}) }), je = (a, b, f) => [[a, 0], [b, 1]].map(([q, k]) => ({ ...f(k), show: q, if: q }));
  const haus = o => ({ valley: 'dorf', cap: '#33261f', doorWood: '#5a3e2c', D: 7.5, H: 5.4, amb: 'fire', amb2: { hell: [150, 134, 134], abend: [112, 88, 94], nacht: [54, 48, 72] }, ...o });
  const tuer = (at, spawn, wer, text) => ({ wall: 's', at, to: 'dorf', spawn, if: hell, no: [{ face: [wer, 0] }, ...satz(text)] }), fenster = at => ({ wall: 'n', at, s: 'huette', y: 3, say: null }), tag = at => [at + 1.2, 1.6, 1.6, 0xe8dcc0, .8, 7, 'tag', 1];

  G.HAUS = { haus, fenster, tag, je };

  // Hryts: neun Herren, neun Brote
  G.ROOMS.h_hryts = haus({
    name: 'Haus des Dorfältesten', W: 12.5, floor: 'lehm_hryts', paper: 'hrytswand', klopf: [6, 7, 16, 'knock'],
    win: [fenster(4.6)], deco: [{ s: 'ikonenecke', at: 11.3, y: 3.5 }], doors: [tuer(6, [4.3, 12.15, 0], HR, 'Hryts schüttelt den Kopf. Er zeigt auf die Bank.')],
    obj: [
      { t: 'lehmofen', x: .2, z: 0, w: 3.2, d: 1.5, H: 3.4, noShade: true },
      ...[0, 1].map(k => { const q = () => !!G.flag('brot_salz') === !!k; return { t: 'brotbord', an: k, x: 5.75, z: 0, w: 4.25, d: .1, y: 1.75, ...wand, show: q, if: q, steps: [{ view: k ? 'broteg' : 'brote' }, ...satz(k ? 'Neun Brote. Aus jedem ist ein Stück gebrochen. Das letzte Stück haben Sie gegessen.' : 'Neun Brote. Aus acht ist ein Stück gebrochen. Das neunte ist das, das man Ihnen auf dem Platz gereicht hat.')], comp: { ostrowski: [[OS, 'Brot wirft man hier nicht weg, Herr Hollerer.']] } }; }),
      { t: 'bauerntisch', v: 'abgaben', tuch: 1, x: 8, z: 2.7, w: 3.8, d: .8, say: 'Auf dem Tisch liegen zehn Häufchen, jedes neben einem Hauszeichen. Eier, Kerzen, Korn, Wolle, Münzen.', comp: { ostrowski: [[OS, 'Die Abgaben. Sie sind immer pünktlich.'], [ME, 'An wen?'], [OS, 'An das Haus.']] } },
      { t: 'kerzenrahmen', x: .5, z: 4, w: 2.9, d: .6, say: 'Frisch gezogene Kerzen. Darunter steht das Wachs für die nächsten.' },
      { t: 'skrynia', x: 10.4, z: .6, w: 1.8, d: .5 }, { t: 'bauernbett', x: 8.9, z: 6.1, w: 3.2, d: .9 }, { t: 'wandbank', x: .5, z: 6.2, w: 3.2, d: .5 }, ...je(hell, nacht, k => spr('hocker', k ? 7.4 : 7.2, k ? 5.7 : 3.3, { w: .7, d: .4, sol: [[k ? 7.05 : 6.85, k ? 5.5 : 3.1, .7, .4, k ? nacht : hell]] })),
    ],
    seats: [{ id: 'hrytsbank', x: 2.1, z: 6.4, dir: 0, keyOff: .3, reach: .4, stand: [2.1, 7.05], standDir: 0, onSit: warten('Eine Stunde ist vergangen. Im Ofen ist ein Scheit umgefallen.', 'Es wird dunkel. Das Haus ist noch leer.', 'Hryts ist heimgekommen. Er hat den Riegel vorgelegt und den Hocker vor die Tür gestellt.', 'Es ist hell. Der Riegel ist offen. Hryts ist schon draußen.') }],
    lights: [tag(4.6)], npc: [{ id: HR, key: 'hr_h', x: 7.4, z: 5.82, dir: 3, sit: true, keyOff: .3, if: S => nacht(S) && G.flag('nacht1') }],
  });

  // Der Kantor: ein Lied, das niemand hören soll
  G.ROOMS.h_kantor = haus({
    name: 'Haus des Kantors', W: 11.5, floor: 'lehm_kantor', paper: 'kantorwand', ambNacht: 'summ',
    win: [fenster(2.8)], deco: [{ s: 'drehleier', at: 6.9, y: 3.2, steps: satz('Eine Drehleier. Die Saiten sind abgenommen und hängen daneben.') }], doors: [tuer(2.8, [5, 22.15, 0], MY, 'Der Kantor dreht sich um und schüttelt den Kopf. Er zeigt auf die Bank.')],
    obj: [
      { t: 'sims3', x: 1.84, z: 0, w: 1.9, d: .1, y: 1.8, ...wand, if: () => false }, { t: 'lehmofen', x: 8.1, z: 0, w: 3.2, d: 1.5, H: 3.4, farbe: '#3e5a7a', decke: '#4a4a5a', noShade: true },
      ...je(hell, nacht, k => ({ t: 'notenpult', n: k, x: 5.1, z: 1.9, w: 1.8, d: .5, steps: [{ view: k ? 'chorbuchn' : 'chorbuch' }, ...satz(k ? 'Wo Pausen waren, stehen jetzt Noten. Die Tinte ist nass. Es ist nicht die Schrift des Kantors.' : 'Ein Chorbuch. Von Zeile zu Zeile werden die Noten weniger. Am Ende stehen nur noch Pausen.')], comp: { ostrowski: [[ME, 'Was singt man danach?'], [OS, 'Ein stilles Lied.']] } })),
      { t: 'bauerntisch', v: 'wachs', x: .5, z: 3, w: 3, d: .8, say: 'Pfropfen aus Wachs, immer zwei und zwei.' },
      { t: 'wandbank', x: 4.6, z: 4, w: 2.8, d: .4 }, { t: 'wandbank', x: 4.6, z: 5.2, w: 2.8, d: .4 },
      { t: 'glockenbank', x: 8.2, z: 3.4, w: 2.9, d: .5, say: 'Vier Handglocken. Um jeden Klöppel ist Wolle gebunden.' }, { t: 'bauernbett', kissen: 1, x: 8.2, z: 6.1, w: 3, d: .9 },
    ],
    seats: [{ id: 'kantorbank', x: 6, z: 5.36, dir: 1, keyOff: .3, reach: .4, stand: [6, 6.1], standDir: 1, onSit: warten('Eine Stunde ist vergangen. Es war kein Laut zu hören.', 'Hinter dem Fenster wird es dunkel. Jemand hat die drei Kerzen angezündet.', 'Der Kantor ist heimgekommen und steht am Pult. Seine Lippen bewegen sich. Das Summen kommt von unten.', 'Es ist hell. Das Summen hat aufgehört. Der Kantor hat das Haus verlassen.') }],
    lights: [tag(2.8)], npc: [{ id: MY, key: 'my_h', x: 6, z: 3.1, dir: 1, if: S => nacht(S) && G.flag('nacht1') }],
  });

  // Paraska: das Tuch, und wer davor steht. Wem das Haus gehört, weiß Hollerer erst, wenn sie ihn zur Tür geführt hat oder nachts daheim ist
  G.paraskasHaus = () => G.flag('paraska_allein') || G.flag('paraska_heim') || G.S.room === 'h_paraska' && nacht(G.S);
  const rufe = ['Draußen sagt jemand: „Ho … Hol …“', 'Draußen sagt jemand: „Hol … le … rer.“', 'Draußen sagt jemand: „Herr Hollerer.“'];
  G.ROOMS.h_paraska = haus({
    name: 'Paraskas Haus', W: 11.5, floor: 'lehm_paraska', paper: 'paraskawand', ambNacht: 'dach', amb2: { hell: [128, 112, 116], abend: [102, 78, 86], nacht: [50, 44, 68] },
    deco: [{ s: 'stopffenster', at: 4.4, y: 2.9, steps: S => nacht(S) ? [{ sound: 'stimme' }, ...satz(rufe[Math.min(2, S.flags.stimme_n || 0)]), { do: () => { G.S.flags.stimme_n = (G.S.flags.stimme_n || 0) + 1; } }] : satz('Das Fenster ist mit Kissen und Wolle verstopft. Die Ränder sind mit Wachs verstrichen.') }, { s: 'ikonenecke', at: 10.3, y: 3.5 }, { s: 'kraeuter', at: 7.4, y: 4.7 }],
    doors: [tuer(4.2, [14.5, 21.85, 0], PA, 'Paraska dreht sich um und schüttelt den Kopf. Sie zeigt auf die Bank.')],
    obj: [
      { t: 'lehmofen', x: .2, z: 0, w: 3, d: 1.5, H: 3.4, farbe: '#4a3a3a', decke: '#3e3a4c', noShade: true },
      { t: 'webstuhl', x: 5.7, z: .3, w: 3.9, d: .8, steps: [{ view: 'webtuch' }, ...satz('In jedem Feld steht jemand hinter einem Fenster. Unten hat sie angefangen.')], comp: { ostrowski: [[ME, 'Was webt sie da?'], [OS, 'Männer, Herr Hollerer. Ein altes Muster.']] } },
      { t: 'spinnrad', x: 9.5, z: 2.3, w: 1.7, d: .5 }, { t: 'bauerntisch', v: 'stube', x: .6, z: 3.2, w: 2.5, d: .8 }, spr('sack', 10.8, 4.4, { w: .7, d: .4 }), { t: 'skrynia', farbe: '#5a3a3e', x: .5, z: 5.9, w: 1.8, d: .5 },
      { t: 'bauernbett', kissen: 1, x: 8, z: 6.1, w: 3.1, d: .9, say: 'Das Bett steht so weit vom Fenster entfernt, wie es der Raum erlaubt.' }, { t: 'wandbank', x: 5.2, z: 3.9, w: 2.6, d: .4 },
    ],
    seats: [{ id: 'paraskabank', x: 6.5, z: 4.06, dir: 0, keyOff: .3, reach: .4, stand: [6.5, 4.85], standDir: 0, onSit: warten('Eine Stunde ist vergangen. Durch das Fenster dringt kein Laut.', 'Durch den Türspalt fällt kein Licht mehr. Paraska ist noch nicht da.', 'Paraska ist heimgekommen. Sie steht vor dem Fenster und horcht.', 'Es ist hell. Paraska hat die Tür aufgemacht und ist hinausgegangen.') }],
    lights: [[4.2, 1, 6.8, 0xe0dcd0, .8, 6, 'tag', 1]], npc: [{ id: PA, key: 'pa_h', x: 5.35, z: 1.9, dir: 3, if: S => nacht(S) && G.flag('nacht1') }],
  });

  // Olena: drei Kinder, jede Nacht ein Stück weiter nach Osten
  const ost = S => nacht(S) || morgen(S), daheim = S => !ost(S);
  G.ROOMS.h_olena = haus({
    name: 'Olenas Haus', W: 12.5, floor: 'lehm_olena', paper: 'olenawand', ambNacht: 'dach',
    win: [fenster(4.8)], deco: [{ s: 'topfbord', at: 7.2, y: 3.2 }, { s: 'ikonenecke', at: 11.2, y: 3.5 }], doors: [tuer(4.4, [27.5, 22.15, 0], OL, 'Beide Riegel sind vorgelegt. Die Frau schüttelt den Kopf und zeigt auf die Bank.')],
    obj: [
      { t: 'lehmofen', x: .2, z: 0, w: 3.2, d: 1.5, H: 3.4, farbe: '#a8584a', decke: '#5a4048', noShade: true },
      { t: 'bettspur', prio: -.9, x: 5.2, z: 2.75, w: 7.1, d: 1.1, ...boden, keyZ: .01, say: 'Rillen im Lehm. Sie führen vom Pflock bis zur Ostwand.' },
      ...[daheim, ost].map((q, k) => ({ t: 'bettpflock', k: k ? 2 : 0, x: 4.4, z: 3.1, w: k ? 5.2 : 1.2, d: .3, sol: [[4.4, 3.1, .5, .3]], noShade: true, show: q, if: () => false })),
      ...[[S => daheim(S) && !abend(S), 0, 5.6, 'Drei Kissen, drei Stricke. Die Stricke sind an einen Pflock gebunden.'], [abend, 1, 5.6, 'Die Kinder schlafen. Jedes ist mit einem Strick am Pflock angebunden.'], [nacht, 2, 9.5, 'Das Bett steht an der Ostwand. Die Kinder sitzen aufrecht und haben die Augen offen.'], [morgen, 0, 9.5, 'Das Bett steht an der Ostwand. Es ist leer.']].map(([q, k, x, say]) => ({ t: 'kinderbett', k, x, z: 2.8, w: 2.8, d: 1, sol: [[x, 2.8, 2.8, 1, q]], show: q, if: q, say, noShade: true })),
      ...[0, 1].map(k => { const q = S => (nacht(S) || abend(S)) === !k; return { t: 'kieselspiel', prio: k ? 0 : -.9, kinder: k, x: 7.6, z: 4.7, w: 3.6, d: 1.6, low: !k, solid: false, sol: k ? [[7.8, 4.9, 3.2, 1.3, q]] : [], shadow: false, noShade: true, show: q, if: q, say: k ? 'Drei Kinder legen Ringe aus Kieseln. In die Mitte legt keines einen Stein.' : 'Ringe aus Kieseln. Die Mitte ist leer.' }; }),
      { t: 'bauerntisch', v: 'naehen', x: 5.9, z: .7, w: 2.9, d: .7, steps: [{ view: 'saum' }, ...satz('Der Saum eines Kinderhemds, voll mit Kieseln. Darunter ist eine zweite Reihe angefangen.')], comp: { ostrowski: [[ME, 'Wozu näht sie Steine in die Hemden?'], [OS, 'Damit sie auf der Leine nicht flattern.']] } },
      { t: 'skrynia', farbe: '#7a3a36', x: 10.3, z: .6, w: 1.8, d: .5 }, { t: 'bauernbett', x: .4, z: 3.1, w: 2.9, d: .9 }, { t: 'wandbank', x: .4, z: 6.2, w: 2.8, d: .5 },
    ],
    seats: [{ id: 'olenabank', x: 1.8, z: 6.4, dir: 0, keyOff: .3, reach: .4, stand: [1.8, 7.05], standDir: 0, onSit: warten('Eine Stunde ist vergangen. Die Kinder haben nicht ein Wort gesprochen.', 'Die Kinder haben sich ohne ein Wort hingelegt. Den Strick hat sich jedes selbst umgebunden.', 'Olena ist heimgekommen. Dann hat das Bett angefangen zu rutschen.', 'Es ist hell. Die Kinder sitzen wieder am Boden und legen Steine.') }],
    lights: [tag(4.8)], npc: [{ id: OL, key: 'ol_h', x: 8.8, z: 3.5, dir: 2, if: S => nacht(S) && G.flag('nacht1') }],
  });

  const TK = G.TALK, drin = (id, raum, st) => { const alt = TK[id]; TK[id] = S => S.room === raum ? st(S) : alt(S); };
  drin(HR, 'h_hryts', () => [[HR, 'Дев’ятий пан. Дай Боже, останній.', uk('Er wünscht Ihnen eine gute Nacht.')], [I, 'Es klopft an der Tür, dreimal. Er rührt sich nicht.']]);
  drin(MY, 'h_kantor', () => satz('Seine Lippen bewegen sich ohne Ton. Er schiebt Ihnen zwei Pfropfen aus Wachs hin.'));
  Object.defineProperty(G.ROOMS.h_paraska, 'name', { enumerable: true, get: () => G.paraskasHaus() ? 'Paraskas Haus' : 'Haus mit dem Webstuhl' });
  drin(PA, 'h_paraska', () => [[PA, 'Вчора він уже сказав ваше ім’я.', uk('Sie sagt, es zieht.')], [I, 'Sie flüstert. Dann legt sie den Finger auf Ihre Lippen.'], { set: 'paraska_heim' }]);
  drin(OL, 'h_olena', () => [[OL, 'Їх не кличуть. Вони самі йдуть.', uk('Sie sagt, die Kinder schlafen schlecht.')], [I, 'Sie nimmt einen Kiesel aus der Schürze und legt ihn dem jüngsten Kind in den Schoß.'], { set: 'name:' + OL }]);
})();
