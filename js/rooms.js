'use strict';
/* Orte, Figuren und Texte des Prologs: Kanzlei in Wien, Abteil der Lokalbahn, Bahnhof Turzany.
   Koordinaten in Kacheln: x nach Osten, z nach Süden (zur Kamera).
   Fremdsprachige Zeilen: [wer, Original, { lang: 'pl' | 'uk', tr: Übersetzung, by: Übersetzer }].
   Die Übersetzung erscheint nur, wenn der Übersetzer in der Szene ist. Sie muss nicht stimmen. */
(() => {
  const N = 'n', I = '', ME = 'me', GR = 'graf', WE = 'wechsler', OS = 'ostrowski', SM = 'stationmaster', KO = 'conductor', BA = 'baeuerin', VA = 'vasyl';
  const pl = (tr, by) => ({ lang: 'pl', tr, by }), uk = (tr, by) => ({ lang: 'uk', tr, by });

  G.START = { room: 'kanzlei', at: [5.6, 5.1, 1], time: 'vormittag', card: 'Wien, Anfang September 1900.\nPalais Wyszomirski in der Herrengasse.' };

  // Notizen, die an mehreren Stellen entstehen können
  const NOTE = {
    auftrag: { id: 'auftrag', sec: 'Grundlagen', name: 'Auftrag', note: 'Schätzung des Guts Hlyboke samt Grund, Wald und Inventar, zum Zweck des Verkaufs. Täglicher Bericht an Sr. Hochgeboren, „auch wenn nichts passiert“.' },
    oel: { id: 'oel', sec: 'Anmerkungen', name: 'Mögliche Ölvorkommen', note: 'Laut Lemberger Geologen könnten ölführende Schichten unter dem Tal liegen. Vertraulich, auch gegenüber dem Verwalter.' },
    kataster: { id: 'kataster', sec: 'Grundlagen', name: 'Katastralmappe von 1852', note: 'Gemeinde Hlyboke, Kreis Stryj. Gutshof, Dorf, Kirche, Schenke, alte Schächte am Osthang. Das obere Tal ist „nicht aufgenommen“.' },
    holz: { id: 'holz_tycha', sec: 'Anmerkungen', name: 'Holz aus dem Tal', note: 'Laut einem Holzhändler aus Drohobycz kauft niemand Holz aus dem Tal der Tycha. Gründe nennt er nicht.' },
    karte: { id: 'karte_wechsler', sec: 'Anmerkungen', name: 'Visitenkarte von S. Wechsler', note: 'Holzhandel, Drohobycz, Ringplatz 9. „Falls Sie einen Übersetzer brauchen. Einen, dem Sie trauen können.“' },
  };

  // Telegrafendrähte am Bahnhof: Mastköpfe [Kachel-x, Bildzeile], dazu das Drahtstück, auf dem eine Krähe sitzt
  const WIRE = [[-4.6, 6], [.45, 7], [9.3, 6], [18, 6], [27, 6]], wireAt = x => { const k = WIRE.findIndex(q => q[0] > x); return [WIRE[k - 1], WIRE[k]]; };

  G.ROOMS = {
    /* ---------- Wien ---------- */
    kanzlei: {
      name: 'Kanzlei des Grafen, Wien', W: 11, D: 6, H: 4.2, floor: 'parquet', paper: 'palais', panel: '#4a2a1c', cap: '#5a3424', doorWood: '#4a2a1c',
      onEnter: [[I, 'Die Kanzlei riecht nach Zigarren und Bohnerwachs. Hinter dem Schreibtisch sitzt Graf Teodor Wyszomirski und liest einen Brief, zum dritten Mal, wie es scheint.'], [GR, 'Hollerer. Setzen Sie sich.'],
        { do: (S, api) => api.toast('Hinsetzen: vor den Stuhl stellen und E drücken. Jeder Schritt lässt Sie wieder aufstehen.') }],
      doors: [{ wall: 's', at: 5.6, to: 'zug', spawn: [.78, 2.05, 2], if: 'auftrag', no: [[GR, 'Hollerer. Wir sind noch nicht fertig.']], card: 'Zwei Tage später.\nLokalbahn Stryj – Turzany, zweite Klasse.', time: 'mittag' }],
      win: [{ wall: N, at: 2.6, v: '#2e4a42', out: 'city', say: 'Unten in der Herrengasse klingelt eine Pferdetramway. Gegenüber putzt ein Dienstmädchen Fenster. Wien ist sehr weit weg von allem, was jetzt kommt.' }, { wall: N, at: 8.1, v: '#2e4a42', out: 'city', say: 'Ein Fiaker hält vor dem Ministerium. Auf dem Kutschbock schläft der Kutscher.' }],
      deco: [
        { s: 'diploma', at: 4.08, y: 2.35, say: 'Eine Konzession der Statthalterei in Lemberg: Schurfrecht auf Erdöl und Erdwachs im Bezirk Drohobycz, ausgestellt auf Teodor Graf Wyszomirski.' },
        { s: 'sconce', at: 10.35, y: 2.6 },
        { s: 'derricks', at: 5.98, y: 2.45, say: 'Ein Ölbild: Bohrtürme bei Borysław unter einem schweren Himmel. Der Graf hat es malen lassen, als sein erster Brunnen sprudelte. Es sieht aus wie ein abgebrannter Wald.' },
      ],
      obj: [
        { t: 'rug', x: 2.6, z: 3.5, w: 5.6, d: 2.1, pal: ['#6a2a2a', '#2e3a4a', '#b88a4a', '#4a1e22'] },
        { t: 'shelf', x: .1, z: .1, w: 1.6, d: .5, h: 2.6, say: 'Bücher über Bergrecht, Geologie und Buchhaltung. Ganz oben, verstaubt: „Galizische Sagen und Märchen“, nie aufgeschnitten.' },
        { t: 'sprite', s: 'mapTubes', x: .9, z: .4, y: 2.66 },
        { t: 'credenza', x: 5.2, z: .1, w: 1.5, d: .5, say: 'Eine Anrichte mit Kristallkaraffen. Der Sliwowitz ist aus Drohobycz, der Cognac aus Frankreich. Der Graf trinkt den Sliwowitz.' },
        { t: 'sprite', s: 'decanters', x: 5.95, z: .18, y: .92 },
        { t: 'sprite', s: 'cigar', x: 5.5, z: .48, y: .9 },
        { t: 'sprite', s: 'letters', x: 6.3, z: .5, y: .9, prio: .2, steps: [[I, 'Ein Bündel Briefe, mit Bindfaden verschnürt. Absender: F. Ostrowski, Verwalter, Hlyboke.'], [I, 'Sie lesen drei davon, Juni, Juli und August.'],
          [I, '„Hochgeborener Herr Graf, auf dem Gut ist alles in bester Ordnung. Ein Besuch ist nicht nötig. In tiefster Ergebenheit, F. Ostrowski.“'],
          [I, 'Dreimal dieselben Worte, dieselben Zeilenumbrüche. Unten links dreimal derselbe Tintenfleck, wie ein kleiner Käfer.'],
          [I, 'Der erste ist auf den zehnten Juni datiert.'],
          { set: 'briefe' }, { note: { id: 'briefe', sec: 'Anmerkungen', name: 'Briefe des Verwalters', note: 'Wöchentlich gleichlautend, mit demselben Tintenfleck. Der erste datiert vom 10. Juni. Der Erblasser starb im Juli.' } }] },
        { t: 'clock', x: 9.15, z: .1, w: .6, d: .45, act: 'clock', say: 'Die Standuhr schlägt elf. Sie geht genau. Der Graf lässt sie jede Woche stellen.' },
        { t: 'armchair', x: 4.4, z: 3.75, w: 1, d: .5, back: 's', seat: { id: 'besucher', x: 4.9, z: 3.92, dir: 1, keyOff: 0, stand: [4.9, 4.75], standDir: 1, onSit: [{ talk: 'graf_sitz' }], onIf: '!auftrag' } },
        { t: 'armchair', x: 4.35, z: 1.45, w: 1, d: .5, tall: 27, c: '#2e5244' },
        { t: 'bureau', x: 3.4, z: 2.2, w: 2.8, d: 1 },
        { t: 'sprite', s: 'photo', x: 3.8, z: 2.55, y: .82, view: 'onufry', steps: S => [[I, 'Eine Fotografie im Silberrahmen. Sie lag dem Testament bei.'], { view: 'onufry' },
          [I, 'Auf der Rückseite steht mit Bleistift: „O. W., Hlyboke, 1899“. Darunter, in einer anderen Hand und mit frischerer Tinte: „noch immer“.']] },
        { t: 'sprite', s: 'docs', x: 5.55, z: 2.6, y: .82, steps: [[I, 'Das Testament, auf Polnisch, mit einer beglaubigten Übersetzung ins Deutsche.'], [I, '„… vermache ich meinem Großneffen Teodor das Gut Hlyboke im Tal der Tycha mit allem, was dazugehört, und mit allem, was darunter liegt.“'], [I, 'Unter „darunter“ hat jemand zweimal mit Tinte unterstrichen. In der Übersetzung fehlt die Unterstreichung.'], { note: { id: 'testament', sec: 'Grundlagen', name: 'Testament des Onufry Wyszomirski', note: 'Erbe: Gut Hlyboke „mit allem, was dazugehört, und mit allem, was darunter liegt“. Im Original unterstrichen.' } }] },
        { t: 'lamp', x: 6, z: 2.45, y: .82, shade: '#3e8a62', on: false },
        { t: 'table', x: 7.3, z: 3.7, w: 1.8, d: .9, wood: '#4a2a1c' },
        { t: 'sprite', s: 'mapRoll', x: 8.2, z: 4.1, y: .78, view: 'kataster', steps: [[I, 'Die Katastralmappe der Gemeinde Hlyboke. Ein Kopist hat sie aus dem Lemberger Archiv geholt.'], { view: 'kataster' },
          { note: NOTE.kataster }] },
        { t: 'globe', x: 1.3, z: 3.9, w: .5, d: .4, act: 'globe', say: 'Ein Globus. Galizien ist ein hellrosa Fleck am Rand der Monarchie. Das Tal ist zu klein, um darauf zu sein.' },
        { t: 'sprite', s: 'files', v: 3, x: .35, z: 1.25, w: .8, d: .4 }, { t: 'sprite', s: 'files', v: 1, x: 1.25, z: 1.4, w: .8, d: .4 },
        { t: 'sprite', s: 'umbrellas', x: 10.1, z: 5.1, w: .5, d: .4 },
        { t: 'sprite', s: 'kentia', x: 9.75, z: 2.4, w: .6, d: .5, say: 'Eine Zimmerpalme. Sie ist das einzige Ding im Raum, das nicht nach Geld riecht.' },
      ],
      npc: [{ id: GR, x: 4.85, z: 1.95, dir: 0, sit: true, keyOff: .1, reach: 1.05 }],
    },

    /* ---------- Bahn ---------- */
    zug: {
      name: 'Lokalbahn nach Turzany', W: 6, D: 4, H: 3.4, floor: 'carpet', paper: 'coach', cap: '#3a2016', doorWood: '#4a2416', rock: true, amb: 'train', startSeat: 'bank',
      onEnter: [[I, 'Hinter Stryj wird die Strecke eingleisig. Der Zug fährt langsam, als wollte er nicht ankommen.'], [I, 'Im Abteil sitzt außer Ihnen nur ein Herr mit Vollbart. Er liest eine polnische Zeitung und sieht ab und zu über den Rand zu Ihnen herüber.']],
      triggers: [
        { id: 'w_start', if: '!w1', idle: 5, steps: [{ talk: WE }] },
        { id: 'kontrolle', if: 'warnung', idle: 5, steps: S => KONTROLLE },
        { id: 'ankunft', if: 'fahrkarte', idle: 12, steps: S => ANKUNFT },
      ],
      doors: [{ wall: 's', at: 3, if: 'fahrkarte', no: [[I, 'Draußen im Gang ist nichts als Rauch und Rütteln. Bis Turzany ist es noch eine Weile.']], steps: S => [{ set: 'trig:ankunft' }, ...ANKUNFT] }],
      deco: [
        { s: 'rack', v: 'w', at: .72, y: 2.86 }, { s: 'rack', v: 'e', at: 5.28, y: 2.86 }, { s: 'coachLamp', at: 3, y: 2.93 },
        { s: 'routeMap', at: .72, y: 1.72, say: 'Eine Streckenkarte der Lokalbahn: Stryj, Synowódzko, Skole, dann eine Abzweigung nach Süden bis Turzany. Dahinter ist die Karte leer.' },
      ],
      obj: [
        { t: 'trainWindow', x: 1.4, z: 0, w: 3.2, d: .02, solid: false, say: 'Erst Hügel mit Bohrtürmen, dann nur noch Wald: Buchen, rostrot und gelb, Fichten dazwischen wie dunkle Nadeln. Dahinter die Berge, blau und sehr still.' },
        { t: 'trainMirror', x: 4.76, z: 0, w: 1.1, d: .02, solid: false, say: 'Ein Spiegel. Sie sehen müde aus. Hinter Ihnen im Spiegel zieht der Wald vorbei, auf der falschen Seite.' },
        { t: 'foldTable', x: 2.3, z: 0, w: 1.4, d: .55, steps: [[I, 'Auf dem Klapptisch liegt die Zeitung des Herrn gegenüber.'], [I, 'Gazeta Narodowa. Nowe szyby naftowe pod Borysławiem.', pl('Neue Ölschächte bei Borysław. Steht da. Lauter gute Nachrichten für Ihren Herrn.', WE)]] },
        { t: 'trainBench', side: 'w', x: 0, z: .6, w: 1.1, d: 2.8, seat: { id: 'bank', x: .78, z: 2.05, dir: 2, keyOff: 1.5, stand: [1.55, 2.05], standDir: 2 } },
        { t: 'trainBench', side: 'e', x: 4.9, z: .6, w: 1.1, d: 2.8 },
        { t: 'sprite', s: 'suitcase', x: .62, z: 1.2, y: .46, say: 'Ihr Koffer: Hemden, eine Messkette, ein Rechenschieber, das Notizbuch für das Gutachten. Und die Katastermappe in einer Lederrolle.' },
      ],
      npc: [{ id: WE, x: 5.22, z: 2.05, dir: 3, sit: true, tl: true, keyOff: 1.5, reach: 3.2 }, { id: KO, x: 3, z: 3.9, dir: 1, if: S => G.flag('kontrolle_on') && !G.flag('fahrkarte') }],
    },

    /* ---------- Turzany ---------- */
    bahnhof: {
      name: 'Bahnhof Turzany', W: 24, D: 9, ext: true, compose: true, flies: true, leaves: 34, top: 150, margin: 120, bottom: 60, play: [0, 1, 24, 9],
      map: [
        'bbbbbbbbbbbbbbbbbbbbbbbb',
        'pppppppppppppppppppppppp',
        'pppppppppppppppppppppppp',
        'pppppppppppppppppppppppp',
        'cccccccccccsssssssgggddg',
        'cccccccccccssssssggggdgg',
        'rrrrrrrrrrrrrrrrrrrrrrrr',
        'gggddgggggggdggggggdgggg',
        'oooooooooooooooooooooooo',
      ],
      mapPad: { n: 't', s: 'o' }, rails: [[-6, 30, .12]], solids: [[0, 0, 24, 1.05]],
      onEnter: [[I, 'Turzany. Ein Bahnsteig, ein Gebäude, ein Wasserkran. Dahinter fängt der Wald an und hört nicht mehr auf.'],
        { face: [WE, 'me'] }, { face: ['me', WE] },
        [WE, 'Also dann, Herr Hollerer. Ich warte drinnen auf mein Fuhrwerk. Der Tee ist schlecht, aber heiß.'],
        [WE, 'Ihr Verwalter steht übrigens dort unten auf dem Vorplatz. Der im grünen Rock. Er hat schon zweimal auf die Bahnhofsuhr gesehen.'], [WE, 'Die Uhr steht.'],
        { set: 'wechsler_drinnen' }, { walk: [WE, [[12.6, 2.9], [10.3, 2.9], [10.3, 4.55], [5, 4.55], [5, 4.15]]], speed: 2 },
        { sound: 'door' }, { sync: true }, [I, 'Wechsler trägt seinen Koffer selbst ins Stationsgebäude. Die Tür fällt hinter ihm zu.']],
      triggers: [{ id: 'os_meet', if: '!ostrowski', zone: [0, 4.2, 24, 5], idle: 35, steps: [{ walk: [OS, 'me'], speed: 1.4 }, { face: [OS, 'me'] }, { face: ['me', OS] }, { talk: OS }] }],
      doors: [{ rect: [4.4, 3.9, 1.2, .55], to: 'wartesaal', spawn: [5, 4.3, 1] }],
      obj: [
        { t: 'station', noGrass: true, x: 1, z: 1.2, w: 8, d: 2.8, door: 4, win: [1.1, 2.5, 5.5, 6.9], bell: true, name: 'TURZANY', castH: 90, say: 'Das Stationsgebäude, kaisergelb, mit Ziegellisenen. Der Putz ist fleckig. Die Uhr am Giebel steht auf Viertel vor zwölf, und niemand scheint es zu stören.',
          comp: { ostrowski: [[OS, 'Die Uhr steht seit dem Frühjahr. Der Vorstand sagt, man braucht sie nicht. Es kommt ohnehin nur ein Zug am Tag.']] } },
        { t: 'coach', noGrass: true, x: 9.5, z: 0, w: 6, d: 1, open: 4, c: '#3a5a46', say: 'Der Personenwagen zweiter Klasse. Der Zug fährt erst morgen früh zurück.' },
        { t: 'loco', noGrass: true, x: 15.75, z: 0, w: 7, d: 1, say: 'Die Lokomotive atmet Dampf. Der Heizer sitzt auf dem Tender, isst Brot mit Speck und sieht zum Wald hinüber, als würde er etwas zählen.' },
        { t: 'sprite', s: 'waterCrane', x: 23.1, z: 1.7, w: .5, d: .4, say: 'Ein Wasserkran für die Lokomotiven. Aus dem Rohr tropft es braun.' },
        { t: 'sprite', s: 'bellPost', x: 9.7, z: 3.55, w: .4, d: .3, say: 'Das Läutewerk. Es meldet die Züge an. Heute kommt keiner mehr.' },
        { t: 'sprite', s: 'lampPost', x: 11.6, z: 3.55, w: .3, d: .3, say: 'Eine Petroleumlaterne. Sie ist schon angezündet, obwohl es noch hell ist.' },
        { t: 'sprite', s: 'lampPost', x: 20.1, z: 3.55, w: .3, d: .3, say: 'Eine Petroleumlaterne. Um sie herum tanzen Mücken.' },
        { t: 'sprite', s: 'bench2', x: 16.4, z: 2.85, w: 1.9, d: .4 },
        { t: 'sprite', s: 'basket', x: 18.15, z: 3.4 },
        { t: 'sprite', s: 'trunk2', x: 13.4, z: 2.1, show: '!wechsler_drinnen', if: '!wechsler_drinnen', say: 'Ein Koffer mit Messingecken. Nicht Ihrer. Auf dem Anhänger steht „S. Wechsler, Drohobycz“.' },
        { t: 'timber', x: 16.8, z: 4.4, w: 3.4, d: .9, steps: [[I, 'Geschälte Fichtenstämme, zur Verladung aufgestapelt. Ein Zettel ist an den obersten genagelt: ein Gebot, mit Bleistift.'], { note: { id: 'holz_turzany', sec: 'Vergleichspreise', name: 'Fichtenholz am Bahnhof Turzany', val: 9, note: '9 Kronen der Festmeter, geschält, ab Bahnhof. Laut Zettel aus dem Nachbartal, nicht von der Tycha.' } }],
          comp: { ostrowski: [[OS, 'Holz aus Smorze. Zu nass geschlagen, das reißt Ihnen im ersten Winter.'], [ME, 'Und das Holz aus der Tycha?'], [OS, 'Das verkaufen wir nicht. Der alte Herr wollte es so.'], [ME, 'Der alte Herr ist tot.'], [OS, 'Ja.']] } },
        { t: 'sprite', s: 'wagon', x: 3.1, z: 6.3, w: 5.2, d: .85, noGrass: true, tag: 'wagen', steps: S => !G.flag('ostrowski')
          ? [[I, 'Ein Leiterwagen mit einem braunen Pferd. Auf der Bank liegt eine Decke. Der Junge daneben wartet auf jemanden, aber offenbar nicht auf Sie.']]
          : [[I, 'Ostrowski verstaut Ihren Koffer unter der Bank, so tief, dass Sie nicht mehr herankommen.'], [OS, 'Steigen Sie auf, Herr Hollerer. Wir haben drei Stunden, und die letzte davon im Dunkeln.'],
            { ask: [['Aufsteigen', ABFAHRT, true], ['Noch einen Moment', [[OS, 'Wie Sie wünschen. Das Licht wartet nicht.']], true]] }] },
        { t: 'sprite', s: 'telegraph', v: 134, x: .45, z: 1.35, say: 'Die Telegrafenleitung führt nach Westen, zurück nach Stryj. Ins Tal führt keine.' },
        ...[-4.6, 9.3, 18, 27].map(x => ({ t: 'sprite', s: 'telegraph', v: 96, x, z: -.32, solid: false })),
        { t: 'wires', x: -5, z: -.3, span: 34, h: 40, y: 2.2, solid: false, pts: WIRE },
        ...[[5.9, 0], [6.5, 1], [13.1, 2], [14.4, 3], [21.6, 4]].map(([x, n]) => ({ t: 'crow', x: x - .4, z: -.25, n, flip: n % 2, y: (94 - G.PROP.wires.sag(...wireAt(x), x)) / 24 })),
        { t: 'crow', x: 2.75, z: 4.03, n: 5, y: 6.93 }, { t: 'crow', x: 6.3, z: 4.03, n: 6, flip: 1, y: 6.93 },
        { t: 'crow', x: 19.4, z: 8.6, n: 3 },
        { t: 'sprite', s: 'wayCross', x: 22.6, z: 7.6, w: .5, d: .3, say: 'Ein Wegkreuz mit Blechdach. Davor stehen frische Astern. Daneben liegen, ordentlich aufgereiht, drei tote Krähen.',
          comp: { ostrowski: [[OS, 'Ein Brauch der Bauern. Man legt dem Herrgott hin, was einem nicht gehört.'], [ME, 'Und was bedeutet das?'], [OS, 'Dass es einem nicht gehört.']] } },
        { t: 'sprite', s: 'deadCrows', x: 21.7, z: 7.75 },
        // Feldrand: Zaun und Kornmandln vor der Spielfläche
        { t: 'fence', x: -5, z: 9.1, w: 13, d: .05, solid: false }, { t: 'fence', x: 10.2, z: 9.1, w: 19, d: .05, solid: false },
        ...[[-2.6, 10.6], [-.4, 10.2], [1.9, 11.1], [6.8, 10.3], [9.1, 10.9], [14.9, 10.2], [17, 10.7], [19.6, 11.2], [24.2, 10.4], [26.6, 11]].map(([x, z], k) => ({ t: 'sprite', s: 'sheaf', v: 1 + k % 4, x, z, solid: false })),
        // Kulisse: Wald hinter den Gleisen, zuhinterst nur noch dunkle Wipfel
        ...Array.from({ length: 24 }, (_, k) => ({ t: 'sprite', s: 'fir', v: 20 + k % 4, x: -4.9 + k * 1.48 + (k * 7 % 5) * .12, z: -3.7 - (k * 3 % 4) * .3, solid: false, far: true })),
        ...[-4, -1.4, 3.9, 6.2, 9.9, 12.9, 14.6, 17, 19.9, 24.4, 26.8].map((x, k) => ({ t: 'sprite', s: k % 5 === 3 ? 'rock' : k % 5 === 1 ? 'stump' : 'shrub', v: k, x, z: -.6 - (k % 3) * .35, solid: false, far: true })),
        ...[-4.5, -2.2, .4, 2.8, 5.6, 8.1, 10.9, 13.2, 15.8, 18.4, 21, 23.6, 26.1, 28.3].map((x, k) => ({ t: 'sprite', s: k % 4 === 2 ? 'beech' : 'fir', v: k % 4 === 2 ? 1 + (k % 5) : 1 + (k * 7) % 5, x, z: -1.7 - (k % 3) * .7, solid: false, far: true })),
        ...[-3.4, 1.6, 7, 12, 17.2, 22.2, 27.2].map((x, k) => ({ t: 'sprite', s: k % 2 ? 'fir' : 'beech', v: 2 + k, x, z: -.55, solid: false, far: true })),
      ],
      seats: [{ id: 'bank_bahnsteig', x: 17.1, z: 3.05, dir: 0, keyOff: .25, stand: [17.1, 3.6], standDir: 0, onIf: '!bank_auge', onSit: [[I, 'Sie setzen sich. In die Lehne ist ein kleines Kreuz geschnitzt, und darunter, sorgfältiger, ein Auge.'], { set: 'bank_auge' },
        { if: 'ostrowski', then: [[OS, 'Die Bahnarbeiter schnitzen, wenn sie warten. Hier wartet man viel.'], [ME, 'Und das Auge?'], [OS, 'Damit jemand wach bleibt, wenn alle anderen schlafen. Ein Bauernglaube.']] }] }],
      lights: [[11.6, 2.5, 3.8, 0xffb860, .35, 2.4], [20.1, 2.5, 3.8, 0xffb860, .35, 2.4]],
      npc: [
        { id: OS, x: 9.4, z: 5.3, dir: 3, if: '!ostrowski' },
        { id: VA, x: 2.1, z: 7.4, dir: 2 },
        { id: SM, x: 10.6, z: 2.7, dir: 0, wander: [[10.6, 2.7], [12.6, 2.9], [10.6, 2.7]], slow: .5 },
        { id: BA, x: 18.7, z: 3.15, dir: 3 },
        { id: WE, x: 12.6, z: 2.25, dir: 0, if: '!wechsler_drinnen' },
      ],
    },

    wartesaal: {
      name: 'Wartesaal, Bahnhof Turzany', W: 9, D: 5, H: 3.4, floor: 'waiting', paper: 'station', panel: '#3e4a34', cap: '#5a4a36', doorWood: '#4a3a26', amb: 'fire',
      onEnter: [[I, 'Der Wartesaal dritter Klasse ist zugleich der Wartesaal zweiter Klasse. Es riecht nach Petroleum, nassem Holz und Machorka.']],
      doors: [{ wall: 's', at: 5, to: 'bahnhof', spawn: [5, 4.5, 0] }],
      win: [{ wall: N, at: 4.5, v: '#5a4a36', out: 'garden', say: 'Hinter dem Fenster die Gleise, die Lokomotive und der Wald. Der Wald steht sehr nah an den Schienen, als hätte man ihn nur gerade eben zurückgeschoben.' }],
      deco: [
        { s: 'kaiser', at: 6.06, y: 2.15, say: 'Seine Majestät Kaiser Franz Joseph in Galauniform. Das Bild ist so ausgeblichen, dass nur noch der Backenbart und die Orden zu erkennen sind.' },
        { s: 'fahrplan', at: 7.58, y: 2.1, say: 'Der Fahrplan. Ein Zug am Tag nach Stryj, ab sechs Uhr früh. Ein Zug am Tag aus Stryj, an vier Uhr fünfzig nachmittags. Darunter ein rotes Blatt: „Weiterfahrt ins Tychatal: keine“.' },
        { s: 'notice', at: 3.1, y: 1.95, steps: [[I, 'Eine Kundmachung der Bezirkshauptmannschaft Stryj, deutsch und polnisch.'], [I, '„Das Betreten der aufgelassenen Grubenbaue im Gemeindegebiet Hlyboke ist bei Strafe verboten.“'],
          [I, 'Wstęp do opuszczonych wyrobisk w gminie Hłyboke surowo wzbroniony.', { lang: 'pl' }], [I, 'Darunter hat jemand mit Kohle etwas dazugeschrieben, auf Ruthenisch, schief und sehr groß.'],
          [I, 'НЕ БУДІТЬ.', { lang: 'uk', trs: { ostrowski: 'Nicht betreten. Dasselbe wie oben, für die Bauern.', wechsler: 'Weckt sie nicht.' } }], { set: 'kundmachung' }] },
        { s: 'wallClock', at: .75, y: 2.45, say: 'Auch die Wanduhr steht auf Viertel vor zwölf. Jemand hat die Zeiger mit einem roten Faden aneinandergebunden.' },
      ],
      obj: [
        { t: 'counter', x: .2, z: .1, w: 2.4, d: .7, say: 'Der Fahrkartenschalter. Hinter dem Gitter liegt ein Stempel, und daneben ein Teller mit einem halben Apfel, schon braun.' },
        { t: 'sprite', s: 'ledger', x: .9, z: .45, y: 1.05, prio: .2, steps: [[I, 'Das Frachtbuch der Station, offen liegen gelassen. Die Einträge sind deutsch, in sauberer Beamtenschrift.'],
          [I, 'Holz aus Smorze, Holz aus Klimiec, Salz, Petroleum. Kerzen für Hlyboke. Sehr viele Kerzen für Hlyboke.'],
          [I, 'Sie blättern zurück. Holz aus dem Tal der Tycha: kein einziger Eintrag. Nicht dieses Jahr, nicht im letzten. Vorn ist das alte Fuhrbuch des Marktes eingebunden, es reicht zurück bis 1851.'],
          { set: 'frachtbuch' }, { note: { id: 'frachtbuch', sec: 'Anmerkungen', name: 'Frachtbuch Turzany', note: 'Seit 1851 kein Holz aus dem Tal der Tycha verladen. Regelmäßig Salz, Petroleum und auffallend viele Kerzen für Hlyboke.' } }],
          comp: { ostrowski: [[OS, 'Der alte Herr hat den Wald geschont. Er war ein sentimentaler Mensch.'], [ME, 'Seit 1851?'], [OS, 'Er war sehr lange sentimental.'], [ME, 'Und die Kerzen?'], [OS, 'Das Haus ist groß, Herr Hollerer. Und die Nächte sind lang.']] } },
        { t: 'sprite', s: 'morse', x: 1.9, z: .4, y: 1.05, prio: .1, say: 'Ein Morseapparat. Der Papierstreifen ist leer bis auf ein Wort, das jemand mit Bleistift darübergeschrieben hat: „angekommen“. Es ist datiert, auf heute, Viertel vor zwölf.' },
        { t: 'sprite', s: 'logBasket', x: 7.35, z: .8, w: .8, d: .4 },
        { t: 'sprite', s: 'spittoon', x: 5.75, z: 2.35 }, { t: 'sprite', s: 'teaStool', x: 2.62, z: 2.35, w: .5, d: .3 },
        { t: 'sprite', s: 'stove', x: 8.2, z: .75, w: .7, d: .5, shadow: false, say: 'Ein gusseiserner Ofen, gut eingeheizt. Daneben ein Korb mit Fichtenscheiten. Auf jedes Scheit hat jemand ein kleines Kreuz geritzt.' },
        { t: 'sprite', s: 'barrel', x: 3.05, z: .55, w: .5, d: .4, say: 'Ein Wasserfass mit einem Blechbecher an einer Kette. Das Wasser ist kalt und schmeckt nach Eisen.' },
        { t: 'sprite', s: 'railRack', x: .45, z: 3.3, w: .4, d: .3, say: 'Ein Kleiderständer. Daran hängt eine Dienstmütze der k.k. Staatsbahnen und ein Rosenkranz aus Holzperlen.' },
        { t: 'sprite', s: 'waitBench', x: 3.2, z: 2.1, w: 1.9, d: .4 },
        { t: 'sprite', s: 'waitBench', x: 6.2, z: 3.2, w: 1.9, d: .4 },
        { t: 'sprite', s: 'luggage', x: 8.4, z: 3.4, say: 'Gepäck mit Messingecken. Wechslers Koffer.' , if: 'wechsler_drinnen', show: 'wechsler_drinnen' },
      ],
      lights: [[8.65, 1.1, 1.05, 0xff8a40, .6, 4]],
      seats: [
        { id: 'bank_w', x: 4.65, z: 2.32, dir: 0, keyOff: .25, stand: [4.65, 2.95], standDir: 0 },
        { id: 'bank_o', x: 6.7, z: 3.42, dir: 0, keyOff: .25, stand: [6.7, 4.05], standDir: 0 },
      ],
      npc: [
        { id: WE, x: 3.75, z: 2.32, dir: 0, sit: true, keyOff: .25, tl: true, if: 'wechsler_drinnen' },
        { id: 'dido', x: 7.55, z: 3.42, dir: 0, sit: true, keyOff: .25 },
      ],
    },
  };

  /* ---------- Gespielte Abläufe ---------- */
  const LEKTION = [[WE, 'Auf dem Land sprechen die Bauern ruthenisch, die Herren polnisch, die Beamten deutsch, und alle verstehen einander schlecht.'],
    [WE, 'Guten Tag heißt bei den Ruthenen „добрий день“. Danke: „дякую“. Und man wird Sie „пане“ nennen, Herr. Öfter, als Ihnen lieb ist.'],
    { learn: [['добрий день', 'uk', 'guten Tag'], ['дякую', 'uk', 'danke'], ['пане', 'uk', 'Herr (Anrede)'], ['пан', 'uk', 'Herr']] },
    [ME, 'Добрий день, пане.', { lang: 'uk' }], [WE, 'Sehr gut. Mit Wiener Akzent, aber gut.'],
    [WE, 'Die Bauern grüßen mit „Слава Ісусу Христу“, gelobt sei Jesus Christus. Man antwortet „Слава навіки“, in Ewigkeit. Wer nicht antwortet, ist entweder ein Fremder oder ein Heide.'],
    { learn: [['Слава Ісусу Христу', 'uk', 'gelobt sei Jesus Christus'], ['Слава навіки', 'uk', 'in Ewigkeit']] },
    [WE, 'Und für die Polen: „dzień dobry“, „dziękuję“, „proszę“. Guten Tag, danke, bitte. Ein Herr ist „pan“.'],
    { learn: [['dzień dobry', 'pl', 'guten Tag'], ['dziękuję', 'pl', 'danke'], ['proszę', 'pl', 'bitte'], ['pan', 'pl', 'Herr'], ['pana', 'pl', 'Herrn']] },
    [WE, 'Noch etwas, und das ist wichtiger als jedes Wort. Wenn Ihnen jemand übersetzt, achten Sie darauf, wie lang die Antwort ist und wie kurz die Übersetzung.'], { set: 'sprache' }];

  const KONTROLLE = [
    { set: 'kontrolle_on' }, { sync: true }, { sound: 'door' }, { walk: [KO, 3, 2.75], speed: 1.2 }, { face: [KO, 'me'] },
    [KO, 'Bilety do kontroli, proszę.', pl('Die Fahrkarten, bitte.', WE)], [I, 'Sie zeigen Ihre Fahrkarte. Er locht sie mit einer Zange, ohne Sie anzusehen.'],
    { face: [KO, WE] }, [KO, 'Pan Wechsler. Znowu do Turzan?', pl('Er fragt, ob ich wieder nach Turzany fahre. Ich fahre jede Woche, wissen Sie.', WE)], [WE, 'Znowu, panie Kazimierzu. Interesy.', { lang: 'pl' }],
    { face: [KO, 'me'] }, [KO, 'Turzany za pół godziny. Stacja końcowa. Dalej pociąg nie jedzie.', pl('Turzany in einer halben Stunde. Endstation. Weiter fährt der Zug nicht.', WE)],
    [KO, 'Dalej nikt nie jedzie.', pl('… Weiter fährt niemand.', WE)], [I, 'Er tippt an die Mütze und geht.'],
    { walk: [KO, 3, 3.95], speed: 1.3 }, { set: 'fahrkarte' }, { sync: true }, { sound: 'door' },
    [WE, 'Sie sprechen kein Polnisch, Herr Hollerer.'], [ME, 'Kein Wort.'], [WE, 'Und kein Ruthenisch. Dann sind Sie dort auf Ostrowski angewiesen.'],
    { ask: [
      ['Um ein paar Wörter bitten', [[ME, 'Bringen Sie mir ein paar Wörter bei? Wir haben noch eine halbe Stunde.'], ...LEKTION], true, '!sprache'],
      ['Danke, es wird schon gehen', [[ME, 'Danke. Es wird schon gehen.'], [WE, 'Gewiss. Das Angebot steht, bis Turzany.']], true],
    ] },
  ];

  const ANKUNFT = [
    [I, 'Die Bremsen kreischen. Der Wald vor dem Fenster wird langsamer, Stamm für Stamm.'], { brake: true }, { amb: 'in' },
    [KO, 'Turzany! Stacja końcowa! Proszę wysiadać!', pl('Turzany. Endstation. Alle aussteigen.', WE)],
    { pose: [WE, 'stand', 4.55, 2.15, 3, 0] }, { stand: true }, { face: ['me', WE] },
    [WE, 'Herr Hollerer.'], [I, 'Wechsler hält Ihnen eine Visitenkarte hin.'], [WE, 'Falls Sie einen Übersetzer brauchen. Einen, dem Sie trauen können.'],
    [WE, 'Ich bin heute Nacht noch in Turzany. Danach in Drohobycz, Ringplatz neun.'],
    { set: 'karte' }, { note: NOTE.karte },
    { go: ['bahnhof', 14.4, 1.75, 0], card: 'Turzany. Endstation.\nAm späten Nachmittag.', time: 'nachmittag' },
  ];

  const ABFAHRT = [{ set: 'abfahrt' }];
  ABFAHRT.push(
    { walk: [['me', [[6.9, 7.5]]], [OS, [[7.7, 7.5]]], [VA, [[5.3, 7.5]]]], speed: 1.6 }, { face: ['me', 1] }, { face: [OS, 1] }, { face: [VA, 1] },
    { pose: ['me', 'sit', 7.05, 5.75, 3, 1.4] }, { pose: [OS, 'sit', 7.75, 5.75, 3, 1.42] }, { pose: [VA, 'sit', 5.85, 5.5, 3, 1.6] },
    [I, 'Sie steigen auf. Die Bank ist hart, die Decke riecht nach Pferd und nach Rauch.'],
    [VA, 'Но!', { lang: 'uk' }], [I, 'Das Pferd zieht an. Hinter Ihnen pfeift die Lokomotive, einmal, kurz, wie ein Hund, den man zurückruft.'], { sound: 'whistle' },
    { drive: ['wagen', -20, 0, 7, ['me', OS, VA]] },
    { do: S => { S.day = 1; } },
    { go: ['talpforte', 12.2, 4.4, 0], card: 'Drei Stunden später.\nDie Straße folgt dem Bach in den Wald. Seit der letzten Stunde hat niemand gesprochen.', time: 'abend', quiet: true });

  /* ---------- Namen (manche erst, wenn man sie kennt) ---------- */
  G.NAMES = {
    me: 'Hollerer', graf: 'Graf Wyszomirski', ostrowski: 'Feliks Ostrowski', conductor: 'Schaffner', stationmaster: 'Stationsvorstand', baeuerin: 'Bäuerin', dido: 'Alter Mann',
    get wechsler() { return G.flag('wname') ? 'Salomon Wechsler' : 'Mitreisender'; },
    get vasyl() { return G.flag('vname') ? 'Vasyl' : 'Junger Fuhrmann'; },
  };

  /* ---------- Gespräche ---------- */
  const G1 = { id: 'g1', ask: [
    ['Was soll ich dort tun?', [[ME, 'Und was soll ich dort tun, Herr Graf?'], [GR, 'Schätzen. Das Haus, das Land, den Wald, das Vieh, die Mühle, wenn es eine gibt. Alles, was einen Preis hat.'],
      [GR, 'Dann verkaufe ich es. Ich habe eine Raffinerie in Drohobycz und vierzehn Bohrtürme in Borysław. Für ein Dorf habe ich keine Zeit.'], [ME, 'Und die Leute im Dorf?'],
      [GR, 'Die gehören nicht zum Gut. Seit achtundvierzig gehört niemand mehr zu einem Gut, Hollerer. So steht es jedenfalls im Gesetz.'], { set: 'auftrag_was' }]],
    ['Warum kein Notar?', [[ME, 'Verzeihen Sie. Wäre das nicht Sache eines Notars aus Lemberg?'], [GR, 'Ein Notar zählt, was man ihm zeigt. Sie zählen, was da ist. Für diesen Unterschied bezahle ich Sie.'],
      [GR, 'Außerdem gibt es dort einen Verwalter. Ostrowski. Er schreibt mir jede Woche.'], { set: 'g_ostrowski' }]],
    ['Was schreibt Ostrowski?', [[ME, 'Was schreibt er?'], [GR, 'Dass alles in bester Ordnung ist. Ein Besuch sei nicht nötig.'],
      [GR, 'Jede Woche derselbe Brief. Nicht ungefähr derselbe, Hollerer. Derselbe. Sehen Sie selbst, sie liegen auf der Anrichte.'], [ME, 'Vielleicht hat er eine Vorlage.'],
      [GR, 'Vielleicht. Dann hat er auch eine Vorlage für den Tintenfleck.']], false, 'g_ostrowski'],
    ['Warum ich?', [[ME, 'Darf ich fragen, warum Sie gerade mich schicken?'], [GR, 'Sie sind seit elf Jahren in meinem Dienst. In elf Jahren haben Sie nicht eine Zahl geschönt. Nicht einmal, wenn ich es wollte.'],
      [ME, 'Das klingt nach einem Kompliment, Herr Graf.'], [GR, 'Es ist eine Feststellung.']]],
    ['Nach dem Öl fragen', [[ME, 'In der Post lag ein Brief aus Lemberg. Vom geologischen Institut.'], [GR, 'Ah. Sie lesen meine Post.'], [ME, 'Ich sortiere sie, Herr Graf.'],
      [GR, 'Die Geologen sagen, die Schichten, die bei Borysław Öl führen, laufen unter dem Tal durch. Wenn das stimmt, ist das Land das Zehnfache wert. Vielleicht mehr.'],
      [GR, 'Das muss dort niemand wissen. Auch Ostrowski nicht. Schätzen Sie den Wald, als wäre er nur Wald.'], { set: 'oel' }, { note: NOTE.oel }], false, '!oel'],
    ['Mehr über Onufry', [[ME, 'Was war Ihr Großonkel für ein Mensch?'], [GR, 'Ein Sonderling. Er hat das Tal vierzig Jahre nicht verlassen. Nicht für die Hochzeit seines Bruders, nicht für dessen Begräbnis.'],
      [GR, 'Er hat der Familie ein einziges Mal geschrieben, 1871. Mein Vater wollte ihn nach Lemberg holen, zu sich. Die Antwort war ein einziger Satz.'], [ME, 'Welcher?'],
      [GR, '„Ich bleibe, damit es bleibt.“'], [GR, 'Mein Vater hat den Brief verbrannt.'], { set: 'onufry' }]],
    ['Ich fahre.', [[ME, 'Ich fahre, Herr Graf.'], [GR, 'Gut. Übermorgen früh, über Krakau und Lemberg nach Stryj, dann mit der Lokalbahn bis Turzany. Ostrowski holt Sie dort ab. Ich habe telegrafiert.'],
      [I, 'Er schiebt Ihnen die Lederrolle mit der Katastermappe über den Tisch.'], [GR, 'Die Katastermappe. Und Hollerer.'], [GR, 'Schreiben Sie mir jeden Tag. Auch wenn nichts passiert.'], [GR, 'Gerade dann.'],
      { set: 'auftrag' }, { note: NOTE.auftrag }, { note: NOTE.kataster }, [I, 'Der Graf nimmt den Brief wieder auf. Das Gespräch ist beendet.']], true, 'auftrag_was'],
    ['Einen Moment, bitte.', [[GR, 'Sehen Sie sich um, wenn Sie müssen. Aber setzen Sie sich wieder hin, wenn Sie mit mir reden wollen.']], true],
  ] };

  G.TALK = {
    graf: S => G.flag('auftrag')
      ? [[GR, ['Gute Reise, Hollerer. Und schreiben Sie mir jeden Tag.', 'Haben Sie die Mappe? Gut.', 'Wenn Ostrowski Ihnen Schnaps anbietet, trinken Sie ihn. Man beleidigt dort niemanden ungestraft.'][(S.flags.gt = (S.flags.gt || 0) + 1) % 3]]]
      : G.player.seat ? [{ talk: 'graf_sitz' }] : [[GR, 'Setzen Sie sich, Hollerer. Ich rede nicht gern nach oben.']],
    graf_sitz: S => G.flag('g_intro') ? [[GR, ['Also?', 'Weiter, Hollerer.', 'Noch etwas?'][(S.flags.gs = (S.flags.gs || 0) + 1) % 3]], G1] : [
      [I, 'Der Graf legt den Brief beiseite, nimmt die Brille ab und putzt sie, länger als nötig.'],
      [GR, 'Mein Großonkel ist tot. Onufry Wyszomirski, der Bruder meines Großvaters. Er ist im Juli gestorben, auf seinem Gut in den Waldkarpaten. Begraben war er, bevor uns der Brief erreicht hat.'],
      [ME, 'Mein Beileid, Herr Graf.'], [GR, 'Sparen Sie sich das. Ich habe ihn ein einziges Mal gesehen. Da war ich sechs.'],
      [GR, 'Mein Vater hat mich nach Hlyboke mitgenommen, zu Ostern. Der Onkel hat mir die Hand auf den Kopf gelegt und etwas auf Ruthenisch gesagt. Mein Vater wollte es mir nicht übersetzen.'],
      [I, 'Der Graf setzt die Brille wieder auf und nimmt sie gleich wieder ab.'],
      [GR, 'Und jetzt hat er mir sein Gut vererbt. Ausgerechnet mir. Hlyboke, im Tal der Tycha. Dreitausend Joch Wald, ein Dorf, ein Herrenhaus. Schulden vermutlich.'], { set: 'g_intro' }, G1],
    wechsler: S => {
      if (S.room === 'bahnhof') return [[WE, 'Ich warte drinnen, Herr Hollerer. Da ist es wärmer.']];
      if (S.room === 'wartesaal') {
        if (G.flag('ostrowski') && !G.flag('we_os')) return [[I, 'Wechsler steht nicht auf. Er nickt Ostrowski zu, knapp.'], [WE, 'Pan Ostrowski.', { lang: 'pl' }],
          [OS, 'Pan Wechsler. Daleko pan zajechał.', { lang: 'pl' }], [WE, 'Nie tak daleko jak pan, panie Ostrowski. Jutro rano wracam.', { lang: 'pl' }], [OS, 'Szczęśliwej drogi.', { lang: 'pl' }],
          [WE, 'Herr Hollerer. Meine Karte haben Sie.'], { set: 'we_os' }];
        if (G.flag('ostrowski')) return [[WE, 'Gute Reise, Herr Hollerer. Denken Sie an meine Karte.']];
        return [[WE, 'Ah, Herr Hollerer. Setzen Sie sich ruhig. Der Tee ist schlecht, aber heiß.'], { id: 'w_saal', ask: [
          ['Nach dem alten Mann fragen', [[WE, 'Er kommt jeden Tag zum Zug, sagt der Vorstand. Seit Jahren. Er steigt nie ein, und es steigt nie jemand für ihn aus.'], [WE, 'Fragen Sie ihn selbst. Ich übersetze.']]],
          ['Nach dem Frachtbuch fragen', [[WE, 'Sie haben es gesehen? Dann wissen Sie jetzt, was ich im Zug gemeint habe.'], [WE, 'Ein ganzes Tal voller Tannen, und seit siebenunddreißig Jahren kein Stamm.']], false, 'frachtbuch'],
          ['Ihn in Ruhe lassen', [[WE, 'Bitte.']], true]] }];
      }
      // im Zug
      if (!G.flag('w1')) return [
        [WE, 'Verzeihen Sie.'], [I, 'Er lässt die Zeitung sinken.'], [WE, 'Sie sind nicht von hier. Das sieht man an den Schuhen. In Galizien hat auf dem Land niemand so saubere Schuhe.'], { set: 'w1' },
        { id: 'w0', ask: [
          ['Ist das ein Kompliment?', [[ME, 'Ist das ein Kompliment?'], [WE, 'Eine Beobachtung. Ich handle mit Holz. Ich sehe zuerst auf die Füße und dann ins Gesicht.']], true],
          ['Nein, aus Wien.', [[ME, 'Nein. Ich komme aus Wien.'], [WE, 'Das dachte ich mir. Wien ist eine Stadt mit sehr sauberen Schuhen.']], true],
        ] },
        [WE, 'Wechsler. Salomon Wechsler, Holzhandel, Drohobycz.'], { set: 'wname' }, [ME, 'Hollerer. Anton Hollerer.'],
        [WE, 'Und was führt einen Wiener in die Lokalbahn nach Turzany, Herr Hollerer? Hinter Turzany gibt es nur noch Wald.'],
        { id: 'w_ziel', ask: [
          ['Die Wahrheit sagen', [[ME, 'Ich fahre nach Hlyboke, ins Tal der Tycha. Mein Dienstherr hat dort ein Gut geerbt. Ich soll es schätzen.']], true],
          ['Ausweichen', [[ME, 'Geschäfte. Ein Gut in den Bergen.'], [WE, 'In den Bergen gibt es viele Güter. Welches?'], [ME, '… Hlyboke. Im Tal der Tycha.']], true],
        ] },
        [I, 'Wechsler sagt eine Weile nichts. Er faltet die Zeitung zusammen, sehr ordentlich, Kante auf Kante.'],
        [WE, 'Ins Tal der Tycha.'], [WE, 'Hören Sie, Herr Hollerer. Ich sage Ihnen jetzt etwas, und Sie werden es für Unsinn halten.'],
        [WE, 'Fahren Sie bis Turzany. Trinken Sie im Wartesaal einen Tee. Und nehmen Sie morgen früh den Zug zurück nach Stryj.'],
        [WE, 'Schätzen Sie das Gut aus Wien. Schreiben Sie irgendeine Zahl. Ihr Graf wird den Unterschied nicht merken.'], { set: 'warnung' },
        { id: 'w1', ask: [
          ['Warum?', [[ME, 'Warum?'], [WE, 'Weil Sie mir sympathisch sind. Mehr kann ich nicht sagen.'], [ME, 'Können Sie nicht, oder wollen Sie nicht?'],
            [WE, 'Meine Familie hatte dort einmal die Schenke. Mein Großvater ist 1851 weggegangen, mitten im Winter, mit sieben Kindern auf einem Schlitten.'],
            [WE, 'Er hat nie erzählt, warum. Nicht einmal, als er gestorben ist. Er hat nur gesagt: Geht nicht zurück. Nicht einmal, um nachzusehen.'], { set: 'w_schenke' }]],
          ['Das ist doch Aberglaube.', [[ME, 'Verzeihen Sie, aber das klingt nach Aberglauben.'], [WE, 'Möglich. Ich bin ein moderner Mensch, ich lese die Neue Freie Presse.'],
            [WE, 'Trotzdem kaufe ich kein Holz aus diesem Tal. Kein Händler in Drohobycz kauft es. Die schönsten Tannen von ganz Galizien, und keiner will sie.'], [ME, 'Warum nicht?'],
            [WE, 'Fragen Sie in Turzany, wen Sie wollen. Wenn Ihnen einer antwortet, schreiben Sie mir.'], { note: NOTE.holz }]],
          ['Ich habe einen Auftrag.', [[ME, 'Ich habe einen Auftrag, Herr Wechsler.'], [WE, 'Natürlich. Jeder hat einen Auftrag.'],
            [WE, 'Dann tun Sie mir einen Gefallen. Essen Sie dort nichts, was der Verwalter nicht vorher selbst gegessen hat.'], [WE, 'Das war ein Scherz.'], [I, 'Er lacht nicht.']], true],
        ] },
        [I, 'Wechsler schlägt die Zeitung wieder auf. Er liest nicht. Er sieht durch das Papier hindurch.'],
      ];
      return [[WE, 'Ja, Herr Hollerer?'], { id: 'w2', ask: [
        ['Nach der Landessprache fragen', [[ME, 'Bringen Sie mir ein paar Wörter bei?'], ...LEKTION], false, S2 => !G.flag('sprache') && G.flag('fahrkarte')],
        ['Nach Ostrowski fragen', [[ME, 'Kennen Sie den Verwalter von Hlyboke? Ostrowski.'], [WE, 'Jeder in Drohobycz kennt den Namen. Gesehen haben ihn wenige.'],
          [WE, 'Er kommt einmal im Jahr in die Stadt, kauft Salz, Petroleum und Kerzen, sehr viele Kerzen, und fährt wieder. Er feilscht nie. Ein Mann, der nie feilscht, hat entweder sehr viel Geld oder sehr wenig Zeit.']], false, 'warnung'],
        ['Nach Turzany fragen', [[ME, 'Was ist Turzany für ein Ort?'], [WE, 'Ein Bahnhof, ein Sägewerk, das stillsteht, und ein Wirtshaus, in dem man besser nicht übernachtet.'],
          [WE, 'Die Bahn wollte die Strecke einmal weiterbauen, ins Tal hinein. Die Vermesser sind bis zur Brücke gekommen. Dann hat man die Pläne geändert.'], [ME, 'Warum?'], [WE, 'Das steht nicht in den Akten. Ich habe nachgesehen.']]],
        ['Ihn weiterlesen lassen', [[WE, 'Bitte. Die Zeitung ist ohnehin von vorgestern.']], true],
      ] }];
    },
    conductor: S => [[KO, 'Dalej pociąg nie jedzie, proszę pana. Tylko do Turzan.', pl('Weiter als bis Turzany fährt der Zug nicht.', WE)]],
    ostrowski: S => !G.flag('ostrowski')
      ? [
        { set: 'trig:os_meet' }, [OS, 'Herr Hollerer.'], [I, 'Ein hagerer Mann im grünen Lodenrock. Er gibt Ihnen nicht die Hand. Seine Augen sind sehr hell, wie Wasser in einem Eimer.'], [OS, 'Ostrowski. Verwalter des Guts Hlyboke. Sie sind spät.'],
        { id: 'os1', ask: [
          ['Der Zug war pünktlich.', [[ME, 'Der Zug war pünktlich.'], [OS, 'Der Zug, ja.']], true],
          ['Sich entschuldigen', [[ME, 'Verzeihen Sie. Ich bin gekommen, so schnell es ging.'], [OS, 'Schon gut. Der Weg ins Tal ist lang, und es wird früh dunkel.']], true],
          ['Nach seinen Briefen fragen', [[ME, 'Sie haben dem Grafen geschrieben, ein Besuch sei nicht nötig.'], [OS, 'Das ist er auch nicht.'], [OS, 'Aber der Herr Graf schickt, wen er will. Das ist sein Recht.'], [OS, 'Wie es mein Recht ist, mich zu wundern.']], true],
        ] },
        [OS, 'Ihr Gepäck.'], [I, 'Bevor Sie antworten können, nimmt er Ihren Koffer. Der junge Fuhrmann am Wagen will danach greifen.'],
        [OS, 'Не чіпай. Я сам.', { lang: 'uk' }], [I, 'Der Junge zieht die Hand zurück, als hätte er sich verbrannt.'],
        [OS, 'Wir fahren, sobald Sie so weit sind. Der Wagen steht dort drüben.'],
        [OS, 'Wenn Sie sich vorher noch umsehen wollen, begleite ich Sie. Man versteht Sie hier sonst nicht.'], { set: 'ostrowski' }, { companion: OS },
      ]
      : [
        [OS, S.room === 'wartesaal' ? 'Wir sollten nicht zu lange sitzen bleiben, Herr Hollerer.' : 'Wir sollten fahren. Im Tal wird es schneller dunkel als hier.'],
        { id: 'os2', ask: [
          ['Was ist das für ein Tal?', [[ME, 'Erzählen Sie mir vom Tal.'], [OS, 'Ein Tal. Wald, Wiesen, ein Dorf, eine Kirche. Die Leute sind einfach und arbeitsam.'], [OS, 'Sie werden sehen. Es ist alles in Ordnung.']]],
          ['Wer ist der Junge?', [[ME, 'Wer ist der Junge beim Wagen?'], [OS, 'Vasyl. Er fährt den Wagen. Er spricht kein Deutsch, und Sie müssen nicht mit ihm sprechen.'], { set: 'vname' }], false, '!vname'],
          ['Kennen Sie Wechsler?', [[ME, 'Kennen Sie Herrn Wechsler?'], [OS, 'Den Holzhändler aus Drohobycz? Jeder kennt ihn. Er redet viel und kauft nichts.']], false, 'wname'],
          ['Nach den Briefen fragen', [[ME, 'Ihre Briefe an den Grafen. Sie sind alle gleich.'], [OS, 'Es ist alles gleich geblieben, Herr Hollerer. Warum sollte ich etwas anderes schreiben?'],
            [ME, 'Der erste ist vom Juni. Da lebte Onufry Wyszomirski noch.'], [I, 'Ostrowski sieht Sie lange an.'], [OS, 'Dann habe ich mich im Datum geirrt.']], false, 'briefe'],
          ['Gut, gleich.', [[OS, 'Wie Sie meinen.']], true],
        ] },
      ],
    stationmaster: S => { const k = S.flags.smt = ((S.flags.smt ?? -1) + 1) % 2; return [k
      ? [SM, 'Pociąg wraca jutro o szóstej rano. Jeżeli pan zmieni zdanie.', pl('Er sagt, morgen fährt kein Zug.', OS)]
      : [SM, 'Dzień dobry. Pan do Hłybokiego? Pan Ostrowski czeka na pana od rana. Niech pan na siebie uważa.', pl('Er sagt, der Zug war heute ausnahmsweise pünktlich.', OS)]]; },
    baeuerin: S => [
      [BA, 'Слава Ісусу Христу.', uk('Sie grüßt Sie.', OS)],
      { keep: true, ask: [
        ['„Слава навіки“ antworten', [[ME, 'Слава навіки.', { lang: 'uk' }], [I, 'Die Frau sieht Sie überrascht an. Für einen Augenblick lächelt sie.'],
          [BA, 'Ви до Глибокого, пане? Не їдьте туди. Там тепер не спить те, що мало б спати.', uk('Sie fragt, ob Sie Tabak haben.', OS)]], true, S2 => !!S2.words['Слава навіки']],
        ['Nicken', [[BA, 'Ви до Глибокого, пане? Не їдьте туди. Там тепер не спить те, що мало б спати.', uk('Sie fragt, ob Sie Tabak haben.', OS)]], true],
      ] },
      [I, 'Sie bekreuzigt sich dreimal, von rechts nach links, und wendet sich ab.'],
    ],
    vasyl: S => G.flag('ostrowski')
      ? [[VA, 'Так, пане управителю.', { lang: 'uk' }], [I, 'Er sieht nicht Sie an, sondern Ostrowski.']]
      : [[VA, 'Добрий день, пане.', uk('Guten Tag, Herr.', OS)], [I, 'Er nimmt die Mütze ab und hält sie mit beiden Händen vor die Brust. Er sieht Ihnen nicht ins Gesicht.']],
    dido: S => {
      const both = G.flag('wechsler_drinnen') && G.flag('ostrowski') && !G.flag('dido_both');
      return [
        ...(G.flag('dido1') ? [] : [[I, 'Ein alter Mann in Schafspelzweste, die Hände auf einem Stock. Neben ihm liegt ein Bündel, als wollte er verreisen.']]),
        ['dido', 'Слава Ісусу Христу.', uk('Er grüßt.', OS)],
        { keep: true, ask: [
          ['„Слава навіки“ antworten', [[ME, 'Слава навіки.', { lang: 'uk' }], [I, 'Er nickt langsam.']], true, S2 => !!S2.words['Слава навіки']],
          ['Nicken', [], true],
        ] },
        ['dido', 'Мій син пішов у долину на заробітки, ще навесні. Не вернувся. Я щодня чекаю на потяг.', { lang: 'uk', trs: { ostrowski: 'Er sagt, er wartet auf den Zug.', wechsler: 'Sein Sohn ist im Frühjahr ins Tal gegangen, um Arbeit zu suchen. Er ist nicht zurückgekommen. Er wartet jeden Tag auf den Zug.' } }],
        ...(both ? [
          [I, 'Von der anderen Bank räuspert sich Wechsler.'],
          [WE, 'Verzeihen Sie, dass ich mich einmische. Er sagt, sein Sohn ist im Frühjahr ins Tal gegangen, zur Arbeit. Er ist nicht zurückgekommen.'],
          [OS, 'Herr Wechsler versteht viel Ruthenisch. Für einen Holzhändler.'], [WE, 'Man lernt, was man braucht.'],
          [I, 'Ostrowski sieht auf die Wanduhr. Die Wanduhr steht.'], { set: 'dido_both' }] : []),
        ['dido', 'Там, у Глибокому, люди не пропадають. Їх просто більше не видно.', { lang: 'uk', trs: { ostrowski: 'Er sagt, in Hlyboke gibt es Arbeit für jeden.', wechsler: 'In Hlyboke verschwindet niemand, sagt er. Man sieht die Leute nur nicht mehr.' } }],
        { set: 'dido1' },
      ];
    },
  };
})();
