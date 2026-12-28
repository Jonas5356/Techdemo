'use strict';
/* Schloss Hlyboke, innen: das Erdgeschoss. Noch ohne Handlung.
   Bewohnt sind nur Bibliothek, Küche und Gesindestube, der Rest steht unter Tüchern. Der Turm drückt in Speisesaal und Küche, eine Tür hat er nicht. */
(() => {
  const { spr, warten } = G.VAL, I = '', tag = S => S.time !== 'nacht', nacht = S => S.time === 'nacht', abend = S => S.time === 'abend', hell = S => S.time !== 'nacht' && S.time !== 'abend';
  const ZU = 'Das Portal ist abgesperrt. Der Schlüssel steckt außen.', innen = o => ({ valley: 'schloss', zu: ZU, amb: 'in', ...o });
  const laken = (art, x, z, w, o = {}) => ({ t: 'laken', art, x, z, w, d: .8, ...o }), satz = (...s) => s.map(q => [I, q]);
  const WALD = 'Dahinter beginnt gleich der Hang. Die Fichten stehen dicht vor der Scheibe.', wald = S => satz(S.time === 'nacht' ? 'Vor der Scheibe stehen Stämme.' : WALD);

  G.ROOMS.s_halle = innen({
    name: 'Eingangshalle', W: 18, D: 11.5, H: 6.8, floor: 'marmor', paper: 'halle', cap: '#6e5a48', doorWood: '#54321f',
    win: [{ wall: 'n', at: 9, s: 'bogen', y: 4.72, say: null }],
    deco: [{ s: 'geweih', v: 1, at: 1.96, y: 5 }, { s: 'geweih', v: 3, at: 1.96, y: 3 }, { s: 'geweih', v: 4, at: 16.5, y: 5 }, { s: 'geweih', v: 5, at: 16.5, y: 3, iz: 0, say: 'Die Geweihe hängen der Größe nach. Das letzte hat keine Enden.' }],
    doors: [{ wall: 's', at: 9, stein: true, to: 'schloss', spawn: [28, 10.9, 0], if: tag, no: ZU }, { wall: 'w', at: 6.7, to: 's_salon', spawn: [17, 5.4, 3] }, { wall: 'e', at: 6.7, to: 's_speise', spawn: [1, 5.8, 2] },
      { rect: [4.4, .5, .9, .42], to: 's_gesinde', spawn: [8.6, 6.9, 1] }, { rect: [12.75, .5, .9, .42], to: 's_kueche', spawn: [2.6, 7.4, 1] }, { rect: [7.2, .1, 3.6, .7], to: 'o_galerie', spawn: [16.75, 6.4, 1] }],
    obj: [
      { t: 'prunktreppe', x: 3, z: 0, w: 12, d: 4.2, H: 6.8, noShade: true, sol: [[3, 0, 3.7, .5], [11.3, 0, 3.7, .5], [6.4, 0, .75, 4.2], [10.85, 0, .75, 4.2]], shadow: false, keyZ: .3 }, ...[6.46, 11.54].map(x => ({ t: 'treppenpfosten', x: x - .35, z: 3.9, w: .7, d: .3, noShade: true, shadow: false, solid: false })),
      { t: 'laeufer', x: 7.8, z: 4.3, w: 2.4, d: 7, low: true, solid: false, shadow: false, keyZ: .01, show: tag }, { t: 'laeufer', x: 7.8, z: 9.6, w: 2.4, d: 1.1, haufen: 1, low: true, solid: false, shadow: false, keyZ: .01, show: nacht, say: 'Der Läufer liegt zusammengeschoben vor der Tür.' },
      { t: 'fayence', x: .5, z: 3.1, w: 1.9, d: .8, say: 'Ein Kachelofen. Er ist kalt, und die Ofentür ist sauber.' }, { t: 'clock', x: 16.6, z: 2.4, w: .6, d: .45, say: 'Eine Standuhr. Sie geht richtig.' },
      laken('sessel', 15.6, 9.2, 1.5), spr('coatrack', 1, 9.4, { w: .8, d: .4, say: 'Am Kleiderständer hängen zwei Mäntel und zwei Hüte.' }),
      { t: 'sprite', s: 'waitBench', x: 13.4, z: 9.4, w: 1.9, d: .4 },
    ],
    seats: [{ id: 'bank_halle', x: 14.35, z: 9.62, dir: 0, keyOff: .25, stand: [14.35, 10.4], standDir: 0, onSit: warten('Die Uhr hat einmal geschlagen. Das Licht liegt jetzt auf der runden Platte.', 'Das Fenster über der Treppe färbt sich rot. In der Küche klappert ein Topfdeckel.', 'Es ist dunkel. Der Läufer lag vorhin noch gerade.', 'Sie wachen davon auf, dass sich im Portal ein Schlüssel dreht. Es riecht nach Brot.') }],
    lights: [[4.83, 1.4, .6, 0xffb060, .5, 2.6, 'abend'], [13.17, 1.4, .6, 0xffb060, .5, 2.6, 'abend'], [1.5, 2.2, 3.9, 0xffb060, .3, 2.4, 'abend']],
  });

  G.ROOMS.s_salon = innen({
    name: 'Salon', W: 18, D: 9.5, H: 5.2, floor: 'salonboden', paper: 'seide', cap: '#7a6a58', doorWood: '#6e4a30',
    win: [3.3, 5.35, 13.9, 16.4].map(at => ({ wall: 'n', at, s: 'saal', v: '#7c8a8e', y: 2.6, steps: wald })),
    deco: [{ s: 'verhaengt', at: 11.5, y: 3.2, say: 'Ein Bild unter einem Tuch.' }],
    doors: [{ wall: 'e', at: 5.4, to: 's_halle', spawn: [1, 6.7, 2] }, { wall: 'w', at: 5.4, to: 's_biblio', spawn: [15, 5.4, 3] }],
    obj: [
      laken('spiegel', 6.6, 1, 1.5, { say: 'Ein Standspiegel. Das Tuch ist mit einer Schnur festgebunden.' }), laken('fluegel', 13, 2.6, 3.4, { d: 1, say: 'Ein Flügel. Unter dem Tuch ist eine Taste gedrückt und kommt nicht wieder hoch.', note: G.posten('salon') }), laken('harfe', 11, 1.6, 1.8, { say: 'Eine Harfe. Als Sie das Tuch berühren, antwortet eine Saite.', note: G.posten('salon') }),
      { t: 'fayence', x: .3, z: 2.4, w: 1.9, d: .8 },
      laken('sofa', 6.6, 3.6, 3.4, { say: 'Ein Sofa. Der Staub auf dem Laken ist so dick, dass man darin schreiben könnte.' }), laken('tisch', 7.2, 7.2, 2.2), laken('sessel', 4.4, 6.8, 1.5),
      laken('sessel', 10.8, 7, 1.5, { show: tag, say: 'Ein Sessel. Auf diesem Laken liegt kein Staub.' }), laken('gast', 10.8, 7, 1.5, { show: nacht, if: nacht, steps: satz('Unter dem Laken sitzt etwas.', 'Sie heben eine Ecke an. Ein leerer Sessel.') }),
      laken('sofa', 13.4, 7.6, 3), laken('haufen', 1.8, 8, 2, { solid: false, low: true }), { t: 'luester', x: 8.5, z: 5.2, lang: 100, y: 4.1, keyZ: 9 },
    ],
    npc: [{ id: 'stubenmagd', x: 12.2, z: 5, dir: 0, if: hell, wander: [[12.2, 5], [4.6, 5.2], [3, 4], [4.6, 5.2]], slow: .5, gaze: 2.2 }],
  });

  G.ROOMS.s_biblio = innen({
    name: 'Bibliothek', W: 16, D: 9.5, H: 5.6, floor: 'buchboden', paper: 'buch', cap: '#5a3c28', doorWood: '#54321f', amb: 'fire',
    win: [6, 12].map(at => ({ wall: 'n', at, s: 'hof', v: '#4a5c44', y: 2.75, steps: S => S.time === 'nacht' ? satz('Im Hof steht jemand mit einer Laterne und sieht herüber.') : satz('Vor dem Fenster liegt der Ehrenhof mit dem Brunnenbecken.', 'Sie sind von dort durch das ganze Haus gegangen. Er müsste hinter Ihnen liegen.') })),
    doors: [{ wall: 'e', at: 5.4, to: 's_salon', spawn: [1, 5.4, 2] }],
    obj: [
      { t: 'buecherwand', x: .1, z: 0, w: 4.6, d: .5, h: 4.9, n: 3, show: tag, verkehrt: [1], say: 'Ein Fach ist verkehrt herum eingeräumt, die Schnitte nach vorn.', note: G.posten('buecher') }, { t: 'buecherwand', x: .1, z: 0, w: 4.6, d: .5, h: 4.9, n: 3, show: nacht, verkehrt: [0, 1, 2], if: nacht, solid: false, say: 'Alle Bücher stehen verkehrt herum.' },
      { t: 'buecherwand', x: 13.4, z: 0, w: 2.5, d: .5, h: 4.9, n: 2, stein: [46, 66, 34, 42], say: 'Hinter den Büchern ist keine Wand, sondern der dunkle Stein. Die Bretter sind nach ihm zugeschnitten.', note: G.posten('buecher') },
      { t: 'kaminalt', x: 7.3, z: 0, w: 3.4, d: .6, say: 'Der Kamin ist aus dem dunklen Stein. Die Öffnung wird nach unten schmäler.' },
      spr('buechleiter', 2.4, .6, { w: 1, d: .5 }), { t: 'armchair', x: 7.4, z: 4.1, w: 1.2, d: .6, tall: 26, c: '#4e5a40', seat: { id: 'lesesessel', reach: .5, x: 8, z: 4.42, dir: 0, keyOff: 0, stand: [6.7, 4.9], standDir: 0, onSit: warten('Sie blättern in einem Verzeichnis der Obstbäume. Hinter jeder Sorte steht eine Jahreszahl, die letzte ist 1931.', 'Jemand hat Feuer gemacht, während Sie gelesen haben.', 'Das Feuer ist aus. Die Asche ist zusammengekehrt.', 'Sie wachen über dem Tisch auf. Unter Ihrem Kopf liegt ein Kissen.') } },
      { t: 'rug', x: 4.6, z: 3.6, w: 6.8, d: 4.4, pal: ['#6a2a2a', '#2e3a4a', '#b08a4a', '#8a3a30'] },
      { t: 'lesetisch', x: 6.3, z: 4.9, w: 3.4, d: .9, say: 'Auf dem Tisch liegen ein aufgeschlagenes Buch und eine Brille. Das Buch ist in keiner Schrift gesetzt, die Sie lesen können. Am Rand stehen Zahlen, mit Bleistift, in einer alten Hand.' },
      { t: 'globe', x: 12.6, z: 3.4, w: .7, d: .6, say: 'Ein Globus. Galizien ist abgegriffen bis auf das Holz.' }, { t: 'armchair', x: 3, z: 6.6, w: 1.2, d: .6, tall: 24, c: '#5e2a28' },
      { t: 'cabinet', x: .2, z: 3.2, w: 1.25, d: .5 }, spr('lehnbild', 14, 8.6, { w: 1.9, d: .5, say: 'Ein Bildnis, gegen die Wand gelehnt. Das Gesicht ist zerkratzt. Die Kratzer sind so breit wie Fingernägel.' }),
    ],
    lights: [[9, .7, .6, 0xff9040, 1.2, 7, 'abend'], [6.9, 1.6, 5.2, 0xffb060, .5, 3, 'abend']],
  });

  const T0 = [3.6, 4.6, 11.4, 2], PL = [5.1, 6.6, 8.1, 9.6, 11.1, 12.6, 14.1 - .2], gedeck = (pl, show) => ({ t: 'gedeck', x: T0[0], z: T0[1], w: T0[2], d: T0[3], y: .9, pl, solid: false, show, keyZ: T0[1] + T0[3] + .01, shadow: false }), arm = x => ({ t: 'leuchterarm', x, z: 5.7, y: .92, keyZ: 6.62, shadow: false });
  G.ROOMS.s_speise = innen({
    name: 'Speisesaal', W: 18, D: 10, H: 5.4, floor: 'saalboden', paper: 'leder', cap: '#6a4a38', doorWood: '#54321f',
    win: [8.7].map(at => ({ wall: 'n', at, s: 'saal', v: '#7a2630', y: 2.8, steps: wald })),
    deco: [{ s: 'verhaengt', at: 11.2, y: 3.75 }, { s: 'verhaengt', at: 12.8, y: 3.75 }, { s: 'verhaengt', at: 14.4, y: 3.75 }],
    doors: [{ wall: 'w', at: 5.8, to: 's_halle', spawn: [17, 6.7, 3] }, { wall: 'n', at: 16.7, to: 's_kueche', spawn: [13.6, 7.4, 1] }],
    obj: [
      { t: 'turmbauch', x: .9, z: 0, w: 6.6, d: 2.3, H: 5.4, kreide: 1, sol: [[1, 0, 6.4, 1], [1.5, 1, 5.4, .6], [2.4, 1.6, 3.6, .6]], noShade: true, shadow: false, steps: S => S.time === 'nacht' ? satz('Der Stein ist warm.') : satz('Der Turm. Er steht zur Hälfte im Saal, und die Wand ist an ihn herangebaut.', 'Er ist mit Kreidekreuzen bedeckt. Die unteren sind verwischt, die oberen frisch.'), note: G.posten('turm') },
      { t: 'anrichte', x: 10.2, z: 0, w: 5.2, d: .6, steps: satz('Silber für vierzig Personen. Es ist geputzt.', 'Darüber hängen drei Bilder, alle unter Tüchern.'), note: G.posten('silber') },
      { t: 'festtafel', x: T0[0], z: T0[1], w: T0[2], d: T0[3], noShade: true, steps: S => S.time === 'nacht' ? satz('Es ist für vierzehn gedeckt.') : S.time === 'abend' ? satz('Es ist für eine Person gedeckt.') : satz('Eine Tafel für vierzehn. Das Tischtuch ist frisch gebügelt.') },
      gedeck([[10, .5]], abend), gedeck([...PL.map(x => [x - T0[0], .45]), ...PL.map(x => [x - T0[0], 1.5])], nacht), arm(6.4), arm(9.3), arm(12.2),
      ...PL.map(x => spr('saalstuhl', x - .5, 4.05, { v: 1, w: 1, d: .4, noShade: true })), ...PL.map((x, k) => spr('saalstuhl', x - .5, 7.05, { v: 2, w: 1, d: .4, show: k === 5 ? tag : undefined })), spr('saalstuhl', PL[5] - .3, 7.75, { v: 2, w: 1, d: .4, show: nacht, solid: false }),
      { t: 'luester', x: 8.6, z: 5.6, lang: 108, y: 4.4, keyZ: 9 }, laken('haufen', 15.6, 8.2, 1.8, { solid: false, low: true }), laken('tisch', .6, 8.2, 2.2),
    ],
    npc: [{ id: 'stubenmagd', x: 14.8, z: 3.4, dir: 3, if: abend, wander: [[14.8, 3.4], [8.4, 3.4]], slow: .45, gaze: 2.2 }],
    lights: [[6.4, 2, 6.2, 0xffb060, .6, 3.6, 'abend'], [9.3, 2, 6.2, 0xffb060, .6, 3.6, 'abend'], [12.2, 2, 6.2, 0xffb060, .6, 3.6, 'abend']],
  });

  G.ROOMS.s_kueche = innen({
    name: 'Küche', W: 16.5, D: 8.5, H: 4.6, floor: 'platten', paper: 'kalk', cap: '#6a5848', doorWood: '#6e4a30', amb: 'fire',
    win: [{ wall: 'n', at: 6.9, s: 'stube', y: 3.1, say: null }], deco: [{ s: 'pfannen', at: 12.95, y: 3.4 }],
    doors: [{ wall: 's', at: 2.6, to: 's_halle', spawn: [13.2, 1.4, 0] }, { wall: 'w', at: 5, to: 's_gesinde', spawn: [11, 4.6, 3] }, { wall: 's', at: 13.6, to: 's_speise', spawn: [16.7, 1.3, 0] }, { rect: [10.95, 4.45, 1.7, .55], to: 'k_keller', spawn: [2.5, 1.9, 0], if: hell, no: 'Auf der Falltür liegen zwei Mühlsteine.' }],
    obj: [
      { t: 'gutsherd', x: 1.2, z: 0, w: 4, d: .9, H: 4.6, steps: S => S.time === 'nacht' ? satz('Der Herd ist noch warm.') : satz('Im großen Topf kocht Suppe. Sie reicht für zwanzig.') },
      { t: 'spuelstein', x: 5.6, z: 0, w: 2.6, d: .6, steps: wald }, { t: 'anricht', x: 8.6, z: 0, w: 3, d: .6, say: 'Das Geschirr der Dienstboten. Kein Teller gleicht dem anderen.' }, { t: 'turmbauch', halb: 1, x: 14.2, z: 0, w: 2.3, d: 2.1, H: 4.6, sol: [[14.4, 0, 2.1, 1.2], [15.2, 1.2, 1.3, .8]], noShade: true, shadow: false, say: 'Wieder der Turm. Der Kalk hält nicht auf dem Stein.' },
      { t: 'table', x: 3.4, z: 3.8, w: 3.4, d: 1.4, wood: '#9a7044', say: 'Der Tisch ist gescheuert, bis die Maserung hochsteht.' }, spr('brote', 3.9, 4.2, { w: 2.6, d: .5, y: .95, solid: false, keyZ: 5.22, shadow: false, show: tag }),
      { t: 'klappeauf', x: 10.6, z: 3.6, w: 2.4, d: 1.7, low: true, shadow: false, noShade: true, keyZ: 3.75, show: hell, if: hell, sol: [[10.6, 3.6, 2.4, .5], [10.5, 3.6, .3, 1.7], [12.8, 3.6, .3, 1.7]], say: 'Die Falltür steht offen. Auf der Unterseite sind Kreuze, mit Kreide gezogen.' }, spr('muehlsteine', 8.8, 4.3, { w: 1.6, d: .4, show: hell, if: hell, say: 'Zwei Mühlsteine. Am Boden sind Schleifspuren, von hier bis zur Falltür und zurück.' }),
      { t: 'falltuer', x: 10.6, z: 3.6, w: 2.4, d: 1.7, low: true, shadow: false, solid: false, show: S => !hell(S), if: S => !hell(S), steps: S => S.time === 'nacht' ? satz('Zwei Mühlsteine liegen auf der Falltür. Der Teller daneben ist leer.') : satz('Auf der Falltür liegen zwei Mühlsteine. Jemand hat einen Teller mit Brot davorgestellt und eine Kerze dazu.') },
      spr('nachtteller', 11.4, 5.4, { v: 1, w: .8, d: .3, solid: false, show: abend, shadow: false }), spr('nachtteller', 11.4, 5.4, { v: 2, w: .8, d: .3, solid: false, show: S => S.time === 'nacht' || S.time === 'morgen', shadow: false }),
      spr('barrel', 15.4, 7.2, { w: .7, d: .5 }), spr('sack', 15.5, 6.3, { w: .7, d: .5 }), spr('logBasket', .5, 1.6, { w: .8, d: .4 }), spr('hocker', 7.1, 4.6, { w: .7, d: .4 }),
    ],
    npc: [{ id: 'koechin', x: 5.2, z: 3.1, dir: 0, if: tag, wander: [[5.2, 3.3], [3.2, 1.7], [5.2, 3.3], [9.4, 1.5]], slow: .6, gaze: 1.6 }],
    lights: [[12.1, .5, 5.8, 0xffb060, .4, 2.2, 'abend'], [5, 2, 4.6, 0xffb060, .4, 3.4, 'abend']],
  });

  G.ROOMS.s_gesinde = innen({
    name: 'Gesindestube', W: 12, D: 8, H: 4.2, floor: 'dielen', paper: 'stube', cap: '#5a4836', doorWood: '#6e4a30',
    win: [{ wall: 'n', at: 7.2, s: 'stube', y: 2.5, steps: wald }], deco: [{ s: 'haken', at: 9.6, y: 2.4, say: 'Sechs Haken, vier Kittel.' }],
    doors: [{ wall: 's', at: 8.6, to: 's_halle', spawn: [4.85, 1.4, 0] }, { wall: 'e', at: 4.6, to: 's_kueche', spawn: [1, 5, 2] }],
    obj: [
      ...[.4, 1.9, 3.4, 4.9].map((x, k) => ({ t: 'pritsche', x, z: .1, w: 1.1, d: 1.9, v: k, ...(k === 3 ? { steps: S => S.time === 'nacht' ? satz('Die Betten sind leer.') : satz('Die Decken sind glattgezogen. Auf keinem der Kissen ist ein Abdruck.') } : {}) })), ...[.4, 1.9].map((x, k) => ({ t: 'pritsche', x, z: 5.6, w: 1.1, d: 1.9, v: k + 1 })),
      { t: 'table', x: 5, z: 3.9, w: 3, d: 1.1, wood: '#8a6844' }, { t: 'stubenlicht', x: 6.4, z: 4.6, y: .95, keyZ: 5.02, shadow: false },
      ...[[4.2, 4.2], [8.2, 4.2], [5.4, 5.3], [6.9, 5.3], [5.4, 3.2], [6.9, 3.2]].map(([x, z], k) => spr('hocker', x, z, { w: .7, d: .4, show: tag, solid: false })), ...[0, 1, 2, 3, 4, 5].map(k => spr('hocker', 10.2, 1 + k * .54, { w: .7, d: .4, show: nacht, solid: false, ...(k === 2 ? { if: nacht, say: 'Die Hocker stehen in einer Reihe, dicht an der Wand zur Küche.' } : {}) })),
    ],
    lights: [[6.6, 1.6, 4.6, 0xffb060, .7, 4, 1]],
  });
})();
