'use strict';
/* Schloss Hlyboke, Obergeschoss: Ahnengalerie, Arbeitszimmer und Schlafzimmer des Großonkels, Hollerers Gästezimmer. Noch ohne Handlung. */
(() => {
  const { spr, warten } = G.VAL, I = '', tag = S => S.time !== 'nacht', nacht = S => S.time === 'nacht', abend = S => S.time === 'abend', hell = S => S.time !== 'nacht' && S.time !== 'abend', dunkel = S => S.time === 'nacht' || S.time === 'abend';
  const ZU = 'Das Portal ist abgesperrt. Der Schlüssel steckt außen.', innen = o => ({ valley: 'schloss', zu: ZU, amb: 'in', ...o }), satz = (...s) => s.map(q => [I, q]), bild = (v, ...s) => [{ view: v }, ...satz(...s)];
  const wald = S => satz(S.time === 'nacht' ? 'Vor der Scheibe stehen Stämme. Sie sind näher als am Tag.' : 'Die Fichten reichen bis an das Fenster, auch hier oben.');

  /* ---------- Ahnengalerie: links beginnt sie um 1660, rechts drückt der Turm herein ---------- */
  const paar = (at, a, b, iz) => [{ s: 'ahne', v: a, nacht: a + 'u', at, y: 5.02 }, { s: 'ahne', v: b, nacht: b + 'u', at, y: 2.42, iz: iz || 0, steps: S => S.time === 'nacht' ? bild('ahnenn') : bild('ahnen'), note: G.posten('bilder') }];
  G.ROOMS.o_galerie = innen({
    name: 'Ahnengalerie', W: 36.5, D: 7.5, H: 7, floor: 'galerieboden', paper: 'galerie', cap: '#5a3c34', doorWood: '#54321f',
    win: [7.7, 26].map(at => ({ wall: 'n', at, s: 'saal', v: '#6a3a36', y: 3.3, steps: wald })),
    deco: [{ s: 'jagd', v: 1, at: 2.6, y: 3.4, view: 'jagd1', note: G.posten('bilder') }, ...paar(5.55, 1, 2), { s: 'jagd', v: 2, at: 10.8, y: 3.4, view: 'jagd2', note: G.posten('bilder') }, ...paar(13.75, 3, 4), { s: 'jagd', v: 3, at: 16.75, y: 3.4, view: 'jagd3', note: G.posten('bilder') }, ...paar(19.75, 5, 6), { s: 'jagd', v: 4, at: 22.75, y: 3.4, view: 'jagd4', note: G.posten('bilder') }, ...paar(28.15, 7, 8), { s: 'ahne', v: 9, at: 35.2, y: 3.4, say: 'Ein leerer Rahmen. Das Messingschild ist schon angeschraubt und noch glatt.' }],
    doors: [{ wall: 's', at: 16.75, stein: true, to: 's_halle', spawn: [9, 1.55, 0] }, { wall: 'w', at: 4.5, to: 'o_arbeit', spawn: [13, 5, 3] }, { wall: 'e', at: 4.5, to: 'o_gast', spawn: [1, 5, 2] }, { wall: 's', at: 32, to: 'd_boden', spawn: [2.75, 8.6, 0] }],
    obj: [
      { t: 'turmbauch', x: 29.4, z: 0, w: 4.7, d: 1.1, H: 7, noShade: true, shadow: false },
      { t: 'wandbild', v: 5, r: 2.35, tief: 1.1, x: 29.92, z: 1.1, w: 3.67, d: .05, y: 2.2, solid: false, shadow: false, show: tag, if: tag, view: 'jagd5', note: G.posten('bilder') }, { t: 'wandbild', v: 6, r: 2.35, tief: 1.1, x: 29.92, z: 1.1, w: 3.67, d: .05, y: 2.2, solid: false, shadow: false, show: nacht, if: nacht, view: 'jagd5n', note: G.posten('bilder') },
      { t: 'rug', x: 1.6, z: 3.5, w: 33.2, d: 2, pal: ['#5a2428', '#2e2c3c', '#a8844a', '#7a3430'] },
      { t: 'sprite', s: 'waitBench', x: 8.6, z: 6.2, w: 1.9, d: .4 }, { t: 'laken', art: 'haufen', x: 21.6, z: 6.4, w: 2, d: .8, solid: false, low: true }, { t: 'laken', art: 'sessel', x: 24.6, z: 5.9, w: 1.5, d: .8 }, { t: 'laken', art: 'sessel', x: 4, z: 5.9, w: 1.5, d: .8, show: tag }, { t: 'laken', art: 'gast', x: 29.8, z: 5.9, w: 1.5, d: .8, show: nacht, if: nacht, say: 'Unter dem Laken zeichnen sich Knie ab. Es ist nur der Sessel von drüben.' },
    ],
    seats: [{ id: 'bank_galerie', x: 9.55, z: 6.42, dir: 1, keyOff: -.3, stand: [9.55, 5.4], standDir: 1, onSit: warten('Das Licht ist ein Bild weitergewandert.', 'Unten wird die Tür zur Halle geschlossen. Die Rahmen glänzen noch eine Weile.', 'Es ist dunkel. Sie sehen die Bilder nicht mehr, nur noch die Rahmen.', 'Sie wachen auf der Bank auf. Alle acht sehen Sie an.') }],
    npc: [{ id: 'diener', x: 12, z: 2.2, dir: 1, if: hell, wander: [[12, 2.2], [14, 1.4], [18.6, 1.4], [21, 2.2], [14, 1.4]], slow: .4, gaze: 3 }, { id: 'diener', x: 24.8, z: 1.7, dir: 3, if: abend }],
  });

  /* ---------- Arbeitszimmer ---------- */
  G.ROOMS.o_arbeit = innen({
    name: 'Arbeitszimmer', W: 14, D: 9.5, H: 5.4, floor: 'buchboden', paper: 'arbeit', cap: '#5a3c28', doorWood: '#54321f', amb: 'clock',
    win: [{ wall: 'n', at: 7.1, s: 'hof', v: '#5e5038', y: 2.65, steps: S => S.time === 'nacht' ? satz('Im Hof steht jemand mit einer Laterne und sieht herauf.') : satz('Vor dem Fenster liegt der Ehrenhof mit dem Brunnenbecken.') }],
    deco: [{ s: 'schnitt', at: 10.3, y: 2.95, iz: .95, view: 'schnitt' }],
    doors: [{ wall: 'e', at: 5, to: 'o_galerie', spawn: [1, 4.8, 2] }, { wall: 'w', at: 6.2, to: 'o_schlaf', spawn: [11, 5.2, 3] }],
    obj: [
      { t: 'buecherwand', x: 1.6, z: 0, w: 3.6, d: .5, h: 4.4, n: 2, say: 'Vermessungskunde, Orgelbau, Atemlehre. Eine ganze Reihe Hefte ohne Titel.' }, { t: 'fayence', x: 12, z: .1, w: 1.9, d: .8, steps: S => S.time === 'abend' ? satz('Der Ofen ist warm.') : satz('Der Ofen ist kalt. In der Asche liegen Papierstreifen.') },
      { t: 'rug', x: .9, z: 4.7, w: 5.4, d: 3.6, pal: ['#4a3a2c', '#5a2a28', '#a8844a', '#3a4a44'] },
      { t: 'bureau', x: 1.8, z: 5.3, w: 3, d: 1, steps: S => satz('Auf dem Schreibtisch liegt ein Heft voller Uhrzeiten. Sie beginnen 1851 und gehen in derselben Handschrift durch bis zur letzten Zeile.', S.time === 'nacht' ? 'Die letzte Zeile ist von heute.' : 'Die letzte Zeile ist von gestern.') },
      { t: 'armchair', x: 2.7, z: 4.3, w: 1.2, d: .6, tall: 30, c: '#4a3630', show: tag }, spr('lamp', 4.5, 5.6, { y: .95, w: .3, d: .1, solid: false, keyZ: 6.32, shadow: false }),
      { t: 'schreibwerk', x: 6.9, z: 3.1, w: 2.33, d: .7, steps: S => satz('Eine Trommel mit Papier. Die Nadel geht langsam auf und ab. Vom Gestell führt ein Draht in den Boden.', ...(S.time === 'nacht' ? ['Der Ausschlag ist jetzt fast doppelt so groß.'] : [])) }, { t: 'streifen', x: 9.1, z: 3.4, w: 1.8, d: .5, solid: false, shadow: false },
      { t: 'fernrohr', x: 8.4, z: 6.4, w: 3.5, d: .9, sol: [[8.6, 6.5, 1.7, .7], [10.4, 6.7, 1, .5]], shadow: false, steps: S => S.time === 'nacht' ? bild('fernrohrn') : bild('fernrohr', 'Darunter müsste der Salon liegen.') }, { t: 'laeufer', x: 11.4, z: 7.9, w: 2.2, d: 1, haufen: 1, low: true, solid: false, shadow: false, keyZ: .01 },
      { t: 'armchair', x: 10.6, z: 5.4, w: 1.2, d: .6, tall: 30, c: '#4a3630', show: nacht, solid: false, if: nacht, say: 'Der Schreibtischstuhl steht jetzt beim Fernrohr.' },
      { t: 'gesuche', x: 8.7, z: .4, w: 3.1, d: .5, steps: bild('gesuch', 'Das Regal ist voll davon, nach Jahren geordnet. Quer über jedem Brief steht dasselbe Wort.') }, spr('mapTubes', 5.6, .5, { w: 1, d: .4 }), spr('files', 13, 7.2, { w: .8, d: .5 }), spr('files', .5, 7.9, { w: .8, d: .5 }), spr('files', 1.3, 8.3, { w: .8, d: .5 }),
    ],
    lights: [[4.7, 1.8, 6.1, 0xffc070, .7, 4, 'abend'], [12.9, .8, 1.4, 0xff9040, .5, 3, 'abend']],
  });

  /* ---------- Schlafzimmer ---------- */
  const RING = Array.from({ length: 15 }, (_, k) => { const a = k / 15 * 6.283 + .1; return [6.1 + Math.cos(a) * 2.5, 5.05 + Math.sin(a) * 2.45]; });
  G.ROOMS.o_schlaf = innen({
    name: 'Schlafzimmer', W: 12, D: 9, H: 5, floor: 'dielen', paper: 'schlaf', cap: '#5a4a44', doorWood: '#54321f',
    win: [{ wall: 'n', at: 6.1, s: 'saal', v: '#4a4450', y: 2.55, steps: wald }],
    deco: [{ s: 'riegeltuer', v: 'zu', nacht: 'auf', at: 9.6, y: 1.92, steps: S => S.time === 'nacht' ? satz('Alle fünf Riegel sind zurückgeschoben. Die Tür steht einen Spalt offen.', 'Dahinter ist es schwarz. Es zieht warm heraus.') : satz('Eine zweite Tür. Sie hat fünf Riegel, alle auf dieser Seite.', 'Hier hört das Haus auf. Dahinter kommt nur noch die Außenmauer.') }],
    doors: [{ wall: 'e', at: 5.2, to: 'o_arbeit', spawn: [1, 6.2, 2] }],
    obj: [
      { t: 'greisenbett', x: 5, z: 3.5, w: 2.25, d: 3, show: tag, if: tag, sol: [[5, 3.5, 2.25, 3.2]], say: 'Das Bett steht mitten im Zimmer. Auf der Matratze ist noch die Mulde zu sehen.' }, { t: 'greisenbett', x: 5, z: 3.5, w: 2.25, d: 3, gemacht: 1, show: nacht, if: nacht, solid: false, say: 'Das Bett ist gemacht. Das Kissen ist eingedrückt und warm.' },
      ...RING.map(([x, z], k) => ({ t: 'stummel', x: x - .15, z: z - .1, v: k + 1, w: .3, d: .2, solid: false, shadow: false, ...(k === 4 ? { steps: S => S.time === 'nacht' ? satz('Fünfzehn Kerzen brennen rund um das Bett.') : satz('Rund um das Bett sind Kerzenstummel auf die Dielen gesetzt.') } : {}) })),
      spr('schlapfen', 7.4, 4.4, { w: .8, d: .4, solid: false, show: tag, shadow: false }), spr('schlapfen', 9.2, .95, { w: .8, d: .4, solid: false, show: nacht, shadow: false }),
      { t: 'wardrobe', x: 1.2, z: .1, w: 1.9, d: .6, say: 'Im Schrank hängen Röcke aus zwei Jahrhunderten. Sie haben alle dieselbe Größe.' }, { t: 'laken', art: 'spiegel', x: .3, z: 3.3, w: 1.5, d: .8, say: 'Ein Spiegel. Das Tuch ist am Rahmen festgenagelt.' }, { t: 'washstand', x: .3, z: 5.9, w: 1.2, d: .5 }, spr('saalstuhlseite', 10.5, 7.5, { v: 2, w: .8, d: .5 }),
    ],
  });

  /* ---------- Gästezimmer ---------- */
  const SCHLAFEN = [{ do: () => G.sleep() }, { sync: true }, { pass: 1 }, [I, 'Es ist Morgen. Jemand hat frisches Wasser gebracht und den Stuhl an den Tisch zurückgestellt.']];
  G.ROOMS.o_gast = innen({
    name: 'Gästezimmer', W: 11, D: 8.5, H: 4.8, floor: 'dielen', paper: 'gast', cap: '#8a7458', doorWood: '#6e4a30', amb: 'fire',
    win: [{ wall: 'n', at: 6.6, s: 'hof', v: '#a86a5e', y: 2.55, steps: S => S.time === 'nacht' ? satz('Im Hof steht jemand mit einer Laterne und sieht herauf.') : satz('Unten liegt der Ehrenhof. Der Kies vor dem Portal ist frisch geharkt.') }],
    deco: [{ s: 'landscape', v: 1, at: 3.6, y: 2.9, say: 'Das Tal im Abendlicht. Auf dem Hügel steht nur der Turm.' }],
    doors: [{ wall: 'w', at: 5, to: 'o_galerie', spawn: [35.5, 4.8, 3] }],
    obj: [
      { t: 'rug', x: 3.4, z: 3.6, w: 4.6, d: 3, pal: ['#6a4a3a', '#3e5a5a', '#c8a868', '#a85a4a'] },
      { t: 'bedstead', x: 8.6, z: .9, w: 1.7, d: 2.8, steps: S => S.time === 'nacht' || S.time === 'abend' ? [{ ask: [['Schlafen gehen', () => G.schlafen ? G.schlafen(G.S) : SCHLAFEN, true], ['Noch wach bleiben', [], true]] }] : satz('Das Bett ist frisch bezogen. Auf dem Kissen liegt ein Zweig Fichte.') },
      { t: 'stubenlicht', x: 7.9, z: 1.3, y: .8, keyZ: 1.5, shadow: false, solid: false }, { t: 'cabinet', x: 7.4, z: .7, w: 1.05, d: .5 },
      { t: 'fayence', x: .4, z: .3, w: 1.9, d: .8, say: 'Der Ofen ist warm.' }, spr('logBasket', 2.4, .7, { w: .8, d: .4 }), { t: 'washstand', x: 4.5, z: .1, w: 1.2, d: .5, say: 'Wasser, Seife und ein gebügeltes Handtuch.' },
      { t: 'wardrobe', x: .3, z: 6.2, w: 1.5, d: .6, say: 'Der Schrank ist leer bis auf einen Rock. Er ist neu, und er hat Ihre Größe.' }, spr('suitcase', 9.3, 5.3, { w: .9, d: .5, say: 'Ihr Koffer. Die Schnallen sind anders geschlossen, als Sie es tun.' }),
      { t: 'lesetisch', x: 4.4, z: 5, w: 2.4, d: .8, say: 'Papier, Tinte und eine Feder. Auf den Bogen ist schon das Wappen gedruckt.' }, spr('saalstuhl', 5.1, 6.1, { v: 2, w: .9, d: .4, show: tag, solid: false }), spr('saalstuhlseite', 6.9, 2.7, { v: 1, w: .8, d: .5, show: nacht, solid: false, if: nacht, say: 'Der Stuhl steht neben dem Bett, dem Kissen zugewandt.' }),
    ],
    lights: [[8.2, 1.6, 1.7, 0xffb868, .8, 5, 1], [1.3, .8, 1.5, 0xff9040, .5, 3, 1]],
  });
})();
