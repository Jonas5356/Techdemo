'use strict';
/* Orte, Figuren und Texte des Prologs: Kanzlei in Wien, Abteil der Lokalbahn, Bahnhof Turzany.
   Koordinaten in Kacheln: x nach Osten, z nach Süden (zur Kamera).
   Fremdsprachige Zeilen: [wer, Original, { lang: 'pl' | 'uk', tr: Übersetzung, by: Übersetzer }].
   Die Übersetzung erscheint nur, wenn der Übersetzer in der Szene ist. Sie muss nicht stimmen. */
(() => {
  const N = 'n', I = '', ME = 'me', GR = 'graf', WE = 'wechsler', OS = 'ostrowski', SM = 'stationmaster', KO = 'conductor', BA = 'baeuerin', VA = 'vasyl';
  const pl = (tr, by) => ({ lang: 'pl', tr, by }), uk = (tr, by) => ({ lang: 'uk', tr, by });

  G.START = { room: 'kanzlei', at: [5.6, 5.1, 1], time: 'vormittag', card: 'Wien, Anfang September 1900.\nPalais Wyszomirski in der Herrengasse.' };

  G.ROOMS = {
    /* ---------- Wien ---------- */
    kanzlei: {
      name: 'Kanzlei des Grafen, Wien', W: 11, D: 6, H: 4.2, floor: 'parquet', paper: 'palais', panel: '#4a2a1c', cap: '#5a3424', doorWood: '#4a2a1c',
      onEnter: [[I, 'Die Kanzlei riecht nach Zigarren und Bohnerwachs. Hinter dem Schreibtisch sitzt Graf Teodor Wyszomirski und liest einen Brief zum dritten Mal.'], [GR, 'Hollerer. Gut, dass Sie da sind. Kommen Sie her.']],
      doors: [{ wall: 's', at: 5.6, to: 'zug', spawn: [3, 3.1, 1], if: 'auftrag', no: [[GR, 'Hollerer, wir sind noch nicht fertig.']], card: 'Zwei Tage später.\nLokalbahn Stryj – Turzany, zweite Klasse.', time: 'mittag' }],
      win: [{ wall: N, at: 2.6, v: '#2e4a42', out: 'city', say: 'Unten in der Herrengasse klingelt eine Pferdetramway. Gegenüber putzt ein Dienstmädchen Fenster. Wien ist sehr weit weg von allem, was jetzt kommt.' }, { wall: N, at: 8.1, v: '#2e4a42', out: 'city', say: 'Ein Fiaker hält vor dem Ministerium. Auf dem Kutschbock schläft der Kutscher.' }],
      deco: [
        { s: 'diploma', at: 4.15, y: 2.3, say: 'Eine Konzession der Statthalterei in Lemberg: Schurfrecht auf Erdöl und Erdwachs im Bezirk Drohobycz, ausgestellt auf Teodor Graf Wyszomirski.' },
        { s: 'derricks', at: 5.95, y: 2.5, say: 'Ein Ölbild: Bohrtürme bei Borysław unter einem schweren Himmel. Der Graf hat es malen lassen, als sein erster Brunnen sprudelte. Es sieht aus wie ein abgebrannter Wald.' },
      ],
      obj: [
        { t: 'rug', x: 2.6, z: 3.5, w: 5.6, d: 2.1, pal: ['#6a2a2a', '#2e3a4a', '#b88a4a', '#4a1e22'] },
        { t: 'shelf', x: .1, z: .1, w: 1.6, d: .5, h: 2.6, say: 'Bücher über Bergrecht, Geologie und Buchhaltung. Ganz oben, verstaubt: „Galizische Sagen und Märchen“, nie aufgeschnitten.' },
        { t: 'cabinet', x: 5.25, z: .1, w: 1.4, d: .5, wood: '#4a2a1c', say: 'Eine Anrichte mit Kristallkaraffen. Der Sliwowitz ist aus Drohobycz, der Cognac aus Frankreich. Der Graf trinkt den Sliwowitz.' },
        { t: 'sprite', s: 'cigar', x: 5.65, z: .35, y: .9 },
        { t: 'clock', x: 9.15, z: .1, w: .6, d: .45, act: 'clock', say: 'Die Standuhr schlägt elf. Sie geht genau. Der Graf lässt sie jede Woche stellen.' },
        { t: 'chair', x: 4.6, z: 3.75, w: .6, d: .5, back: 's', c: '#2e4a42', wood: '#3a2016', say: 'Der Besucherstuhl. Niemand setzt sich darauf, wenn der Graf es nicht ausdrücklich sagt.' },
        { t: 'chair', x: 4.55, z: 1.45, w: .6, d: .5, c: '#2e4a42', wood: '#3a2016' },
        { t: 'desk', x: 3.4, z: 2.2, w: 2.8, d: 1 },
        { t: 'sprite', s: 'photo', x: 3.8, z: 2.55, y: .82, view: 'onufry', steps: [[I, 'Eine Fotografie im Silberrahmen. Sie lag dem Testament bei.']] },
        { t: 'sprite', s: 'docs', x: 5.55, z: 2.6, y: .82, steps: S => [[I, 'Das Testament, auf Polnisch, mit einer beglaubigten Übersetzung ins Deutsche.'], [I, '„… vermache ich meinem Großneffen Teodor das Gut Hlyboke im Tal der Tycha mit allem, was dazugehört, und mit allem, was darunter liegt.“'], [I, 'Unter „darunter“ hat jemand zweimal mit Tinte unterstrichen. In der Übersetzung fehlt die Unterstreichung.'], { note: { id: 'testament', sec: 'Grundlagen', name: 'Testament des Onufry Wyszomirski', note: 'Erbe: Gut Hlyboke „mit allem, was dazugehört, und mit allem, was darunter liegt“. Im Original unterstrichen.' } }] },
        { t: 'lamp', x: 6, z: 2.45, y: .82, shade: '#2e4a42', on: false },
        { t: 'table', x: 7.3, z: 3.7, w: 1.8, d: .9, wood: '#4a2a1c' },
        { t: 'sprite', s: 'mapRoll', x: 8.2, z: 4.1, y: .78, view: 'kataster', steps: [[I, 'Die Katastralmappe der Gemeinde Hlyboke. Ein Kopist hat sie aus dem Lemberger Archiv geholt.']], note: { id: 'kataster', sec: 'Grundlagen', name: 'Katastralmappe von 1852', note: 'Gemeinde Hlyboke, Kreis Stryj. Gutshof, Dorf, Kirche, Schenke, alte Schächte am Osthang. Das obere Tal ist „nicht aufgenommen“.' } },
        { t: 'globe', x: 1.3, z: 3.9, w: .5, d: .4, act: 'globe', say: 'Ein Globus. Galizien ist ein hellrosa Fleck am Rand der Monarchie. Das Tal ist zu klein, um darauf zu sein.' },
        { t: 'sprite', s: 'palm', x: 10.2, z: 2.4, w: .6, d: .5, say: 'Eine Zimmerpalme. Sie ist das einzige Ding im Raum, das nicht nach Geld riecht.' },
      ],
      npc: [{ id: GR, x: 4.85, z: 1.95, dir: 0, sit: true, keyOff: .1, reach: .75 }],
    },

    /* ---------- Bahn ---------- */
    zug: {
      name: 'Lokalbahn nach Turzany', W: 6, D: 4, H: 3.4, floor: 'carpet', paper: 'coach', cap: '#3a2016', doorWood: '#4a2416', rock: true, amb: 'train',
      onEnter: [[I, 'Hinter Stryj wird die Strecke eingleisig. Der Zug fährt langsam, als wollte er nicht ankommen.'], [I, 'Im Abteil sitzt außer Ihnen nur ein Herr mit Vollbart. Er liest Zeitung und sieht ab und zu über den Rand zu Ihnen herüber.']],
      doors: [{ wall: 's', at: 3, if: 'warnung', no: [[I, 'Draußen im Gang ist nichts als Rauch und Rütteln. Bis Turzany ist es noch eine Weile.']], steps: [
        [WE, 'Herr Hollerer.'], [I, 'Wechsler hält Ihnen eine Visitenkarte hin.'], [WE, 'Falls Sie einen Übersetzer brauchen. Einen, dem Sie trauen können.'],
        { set: 'karte' }, { note: { id: 'karte_wechsler', sec: 'Anmerkungen', name: 'Visitenkarte von S. Wechsler', note: 'Holzhandel, Drohobycz, Ringplatz 9. „Falls Sie einen Übersetzer brauchen. Einen, dem Sie trauen können.“' } },
        { go: ['bahnhof', 14.4, 1.7, 0], card: 'Turzany. Endstation.\nAm späten Nachmittag.', time: 'nachmittag' },
      ] }],
      deco: [
        { s: 'routeMap', at: .75, y: 2.1, say: 'Eine Streckenkarte der Lokalbahn: Stryj, Synowódzko, Skole, dann eine Abzweigung nach Süden bis Turzany. Dahinter ist die Karte leer.' },
        { s: 'mirror', at: 5.3, y: 2.1, say: 'Ein Spiegel. Sie sehen müde aus. Hinter Ihnen im Spiegel zieht der Wald vorbei, auf der falschen Seite.' },
      ],
      obj: [
        { t: 'trainWindow', x: 1.4, z: 0, w: 3.2, d: .02, solid: false, say: 'Erst Hügel mit Bohrtürmen, dann nur noch Wald: Buchen, rostrot und gelb, Fichten dazwischen wie dunkle Nadeln. Dahinter die Berge, blau und sehr still.' },
        { t: 'foldTable', x: 2.3, z: 0, w: 1.4, d: .55, steps: [[I, 'Auf dem Klapptisch liegt die Zeitung des Herrn gegenüber.'], [I, 'Gazeta Narodowa. Nowe szyby naftowe pod Borysławiem.', pl('Neue Ölschächte bei Borysław. Steht da. Lauter gute Nachrichten für Ihren Herrn.', WE)]] },
        { t: 'trainBench', side: 'w', x: 0, z: .6, w: 1.1, d: 2.8 },
        { t: 'trainBench', side: 'e', x: 4.9, z: .6, w: 1.1, d: 2.8 },
        { t: 'sprite', s: 'suitcase', x: .62, z: 1.4, y: .46, say: 'Ihr Koffer: Hemden, eine Messkette, ein Rechenschieber, das Notizbuch für das Gutachten. Und die Katastermappe in einer Lederrolle.' },
      ],
      npc: [{ id: WE, x: 5.22, z: 2.05, dir: 3, sit: true, tl: true, keyOff: 1.5 }, { id: KO, x: 1.9, z: 3.3, dir: 1 }],
    },

    /* ---------- Turzany ---------- */
    bahnhof: {
      name: 'Bahnhof Turzany', W: 24, D: 9, ext: true, compose: true, flies: true, top: 150, margin: 120, bottom: 60, play: [0, 1, 24, 9],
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
      onEnter: [[I, 'Turzany. Ein Bahnsteig, ein Gebäude, ein Wasserkran. Dahinter fängt der Wald an und hört nicht mehr auf.'], [I, 'Außer Ihnen steigt nur Wechsler aus. Auf dem Vorplatz wartet ein Wagen.']],
      obj: [
        { t: 'station', x: 1, z: 1.2, w: 8, d: 2.8, door: 4, win: [1.1, 2.5, 5.5, 6.9], bell: true, name: 'TURZANY', castH: 90, say: 'Das Stationsgebäude, kaisergelb, mit Ziegellisenen. Der Putz ist fleckig. Die Uhr am Giebel steht auf Viertel vor zwölf, und niemand scheint es zu stören.' },
        { t: 'coach', x: 9.6, z: 0, w: 6, d: 1, open: 4, c: '#3a5a46', say: 'Der Personenwagen zweiter Klasse. Der Zug fährt erst morgen früh zurück.' },
        { t: 'loco', x: 15.9, z: 0, w: 5, d: 1, say: 'Die Lokomotive atmet Dampf. Der Heizer sitzt auf dem Tender, isst Brot mit Speck und sieht zum Wald hinüber, als würde er etwas zählen.' },
        { t: 'sprite', s: 'waterCrane', x: 22.4, z: 1.7, w: .5, d: .4, say: 'Ein Wasserkran für die Lokomotiven. Aus dem Rohr tropft es braun.' },
        { t: 'sprite', s: 'bellPost', x: 9.7, z: 3.55, w: .4, d: .3, say: 'Das Läutewerk. Es meldet die Züge an. Heute kommt keiner mehr.' },
        { t: 'sprite', s: 'lampPost', x: 11.6, z: 3.55, w: .3, d: .3, say: 'Eine Petroleumlaterne. Sie ist schon angezündet, obwohl es noch hell ist.' },
        { t: 'sprite', s: 'lampPost', x: 20.1, z: 3.55, w: .3, d: .3, say: 'Eine Petroleumlaterne. Um sie herum tanzen Mücken.' },
        { t: 'sprite', s: 'bench2', x: 16.4, z: 2.85, w: 1.9, d: .4, say: 'Eine Bank. In die Lehne ist ein kleines Kreuz geschnitzt, und darunter, sorgfältiger, ein Auge.' },
        { t: 'sprite', s: 'basket', x: 18.15, z: 3.4 },
        { t: 'sprite', s: 'trunk2', x: 13.4, z: 2.1, say: 'Ein Koffer mit Messingecken. Nicht Ihrer. Auf dem Anhänger steht „S. Wechsler, Drohobycz“.' },
        { t: 'timber', x: 16.8, z: 4.4, w: 3.4, d: .9, steps: [[I, 'Geschälte Fichtenstämme, zur Verladung aufgestapelt. Ein Zettel ist an den obersten genagelt: ein Gebot, mit Bleistift.'], { note: { id: 'holz_turzany', sec: 'Vergleichspreise', name: 'Fichtenholz am Bahnhof Turzany', val: 9, note: '9 Kronen der Festmeter, geschält, ab Bahnhof. Laut Zettel aus dem Nachbartal, nicht von der Tycha.' } }] },
        { t: 'sprite', s: 'wagon', x: 3.1, z: 6.3, w: 5.2, d: .85, noGrass: true, steps: S => !G.flag('ostrowski')
          ? [[I, 'Ein Leiterwagen mit einem braunen Pferd. Auf der Bank liegt eine Decke. Der Junge daneben wartet auf jemanden, aber offenbar nicht auf Sie.']]
          : [[I, 'Ostrowski verstaut Ihren Koffer unter der Bank, so tief, dass Sie nicht mehr herankommen.'], [OS, 'Steigen Sie auf, Herr Hollerer. Wir haben drei Stunden.'],
            { ask: [['Aufsteigen', [{ set: 'abfahrt' }, { card: 'Die Fahrt ins Tal der Tycha …\nFortsetzung folgt.' }], true], ['Noch einen Moment', [[OS, 'Wie Sie wünschen. Das Licht wartet nicht.']], true]] }] },
        { t: 'sprite', s: 'telegraph', x: 1.2, z: 7.55, say: 'Die Telegrafenleitung führt nach Westen, zurück nach Stryj. Ins Tal führt keine.' },
        { t: 'sprite', s: 'telegraph', x: 9.8, z: 7.55 },
        { t: 'sprite', s: 'telegraph', x: 18.4, z: 7.55 },
        { t: 'sprite', s: 'wayCross', x: 22.6, z: 7.6, w: .5, d: .3, say: 'Ein Wegkreuz mit Blechdach. Davor stehen frische Astern. Daneben liegen, ordentlich aufgereiht, drei tote Krähen.' },
        // Kulisse: Wald hinter den Gleisen
        ...[-4.5, -2.2, .4, 2.8, 5.6, 8.1, 10.9, 13.2, 15.8, 18.4, 21, 23.6, 26.1, 28.3].map((x, k) => ({ t: 'sprite', s: k % 4 === 2 ? 'beech' : 'fir', v: k % 4 === 2 ? 1 + (k % 3) : 1 + (k * 7) % 5, x, z: -1.7 - (k % 3) * .7, solid: false, far: true })),
        ...[-3.4, 1.6, 7, 12, 17.2, 22.2, 27.2].map((x, k) => ({ t: 'sprite', s: k % 2 ? 'fir' : 'beech', v: 2 + k, x, z: -.55, solid: false, far: true })),
      ],
      npc: [
        { id: OS, x: 9.4, z: 5.3, dir: 3, if: '!ostrowski' },
        { id: VA, x: 2.1, z: 7.4, dir: 2 },
        { id: SM, x: 10.6, z: 2.7, dir: 0, wander: [[10.6, 2.7], [12.6, 2.9], [10.6, 2.7]], slow: .5 },
        { id: BA, x: 18.7, z: 3.15, dir: 3 },
        { id: WE, x: 12.6, z: 2.25, dir: 0 },
      ],
    },
  };

  /* ---------- Namen (manche erst, wenn man sie kennt) ---------- */
  G.NAMES = {
    me: 'Hollerer', graf: 'Graf Wyszomirski', ostrowski: 'Feliks Ostrowski', conductor: 'Schaffner', stationmaster: 'Stationsvorstand', baeuerin: 'Bäuerin',
    get wechsler() { return G.flag('wname') ? 'Salomon Wechsler' : 'Mitreisender'; },
    get vasyl() { return G.flag('vname') ? 'Vasyl' : 'Junger Fuhrmann'; },
  };

  /* ---------- Gespräche ---------- */
  const once = (k, a, b) => S => G.flag(k) ? b : a;
  G.TALK = {
    graf: S => G.flag('auftrag')
      ? [[GR, ['Gute Reise, Hollerer. Und schreiben Sie mir jeden Tag.', 'Haben Sie die Mappe? Gut.', 'Wenn Ostrowski Ihnen Schnaps anbietet, trinken Sie ihn. Man beleidigt dort niemanden ungestraft.'][(S.flags.gt = (S.flags.gt || 0) + 1) % 3]]]
      : [
        [GR, 'Mein Großonkel Onufry ist tot. Sie haben nie von ihm gehört, und ich habe ihn ein einziges Mal gesehen. Da war ich sechs.'],
        [GR, 'Er hat mir ein Gut vererbt. Hlyboke, im Tal der Tycha, in den Waldkarpaten. Am Ende der Welt, wenn Sie mich fragen.'],
        { ask: [
          ['Was soll ich dort tun?', [[GR, 'Schätzen. Gebäude, Land, Wald, Vieh, alles. Ich will wissen, was es wert ist, und dann will ich es verkaufen.'], [GR, 'Ich habe eine Raffinerie in Drohobycz und Bohrtürme in Borysław. Für ein Dorf habe ich keine Zeit.'], { set: 'auftrag_was' }]],
          ['Warum kein Notar?', [[GR, 'Ein Notar zählt, was man ihm zeigt. Sie zählen, was da ist.'], [GR, 'Dort gibt es einen Verwalter, Ostrowski. Er schreibt mir seit Monaten, alles sei in bester Ordnung und ein Besuch nicht nötig.'], [GR, 'Genau deshalb fahren Sie.']]],
          ['Nach dem Öl fragen', [[GR, 'Ah. Sie lesen meine Post.'], [GR, 'Die Geologen aus Lemberg sagen, die Schichten, die bei Borysław Öl führen, laufen unter dem Tal durch. Wenn das stimmt, ist das Land das Zehnfache wert.'], [GR, 'Das muss im Tal niemand wissen. Auch Ostrowski nicht.'], { set: 'oel' }, { note: { id: 'oel', sec: 'Anmerkungen', name: 'Mögliche Ölvorkommen', note: 'Laut Lemberger Geologen könnten ölführende Schichten unter dem Tal liegen. Vertraulich, auch gegenüber dem Verwalter.' } }], false, '!oel'],
          ['Nach Onufry fragen', [[GR, 'Ein Sonderling. Er hat das Tal vierzig Jahre nicht verlassen. Keine Briefe, keine Besuche. Die Familie hat ihn vergessen und er die Familie.'], [GR, 'Die Fotografie dort auf dem Tisch kam mit dem Testament. Sehen Sie sie sich ruhig an. Ich mag sie nicht.'], { set: 'onufry' }], false, '!onufry'],
          ['Ich fahre.', [[GR, 'Gut. Übermorgen früh geht Ihr Zug über Krakau nach Lemberg und Stryj, von dort die Lokalbahn bis Turzany. Ostrowski holt Sie ab.'], [GR, 'Nehmen Sie die Katastermappe mit. Und Hollerer: Schreiben Sie mir jeden Tag.'], { set: 'auftrag' }, { note: { id: 'auftrag', sec: 'Grundlagen', name: 'Auftrag', note: 'Schätzung des Guts Hlyboke samt Grund, Wald und Inventar, zum Zweck des Verkaufs. Täglicher Bericht an Sr. Hochgeboren.' } }], true, 'auftrag_was'],
          ['Einen Moment, bitte.', [[GR, 'Sehen Sie sich um. Aber nicht zu lange.']], true],
        ] },
      ],
    wechsler: S => {
      if (S.room === 'bahnhof') return G.flag('ostrowski')
        ? [[I, 'Wechsler sieht Ostrowski an, dann Sie. Er tippt an seinen Hut und sagt nichts mehr.']]
        : [[WE, 'Mein Fuhrwerk nach Skole kommt erst in einer Stunde. Ich warte drinnen, da ist es wärmer.'], [WE, 'Der Herr dort drüben im grünen Rock, das ist Ihr Verwalter. Ich würde ihm nicht den Rücken zudrehen. Das ist nur so eine Redensart.']];
      return [
        ...(G.flag('w1') ? [[WE, 'Noch etwas, Herr Hollerer?']] : [[WE, 'Sie sind nicht von hier. Verzeihen Sie, das sieht man an den Schuhen.'], { set: 'w1' }]),
        { ask: [
          ['Sich vorstellen', [[ME, 'Hollerer. Anton Hollerer, aus Wien.'], [WE, 'Wechsler. Salomon Wechsler, Holzhandel, Drohobycz. Sehr angenehm.'], { set: 'wname' }], false, '!wname'],
          ['Erzählen, wohin Sie fahren', [[ME, 'Nach Hlyboke, ins Tal der Tycha. Mein Dienstherr hat dort ein Gut geerbt. Ich soll es schätzen.'], [WE, '…'], [WE, 'Ins Tal der Tycha.'], [I, 'Er faltet die Zeitung zusammen, sehr ordentlich, Kante auf Kante.'],
            [WE, 'Hören Sie. Fahren Sie bis Turzany, trinken Sie dort einen Tee, und nehmen Sie den Zug zurück nach Stryj.'], [WE, 'Schätzen Sie es aus Wien. Schreiben Sie irgendeine Zahl.'], { set: 'warnung' },
            { ask: [
              ['Warum?', [[WE, 'Weil Sie mir sympathisch sind, Herr Hollerer. Mehr kann ich nicht sagen.'], [WE, 'Meine Familie hatte dort einmal die Schenke. Mein Großvater ist 1863 weggegangen, mitten im Winter, mit sieben Kindern. Er hat nie erzählt, warum.']], true],
              ['Das ist doch Aberglaube.', [[WE, 'Möglich. Ich bin ein moderner Mensch, ich lese die Neue Freie Presse.'], [WE, 'Trotzdem kaufe ich kein Holz aus diesem Tal. Kein Händler in Drohobycz kauft es. Fragen Sie, wen Sie wollen.'], { note: { id: 'holz_tycha', sec: 'Anmerkungen', name: 'Holz aus dem Tal', note: 'Laut einem Holzhändler aus Drohobycz kauft niemand Holz aus dem Tal der Tycha. Gründe nennt er nicht.' } }], true],
            ] }], false, '!warnung'],
          ['Nach der Landessprache fragen', [[WE, 'Auf dem Land sprechen die Bauern ruthenisch, die Herren polnisch, die Beamten deutsch, und alle verstehen einander schlecht.'],
            [WE, 'Ein paar Wörter. Guten Tag heißt bei den Ruthenen „добрий день“. Danke: „дякую“. Und Sie werden „пане“ genannt werden, Herr. Öfter, als Ihnen lieb ist.'],
            { learn: [['добрий день', 'uk', 'guten Tag'], ['дякую', 'uk', 'danke'], ['пане', 'uk', 'Herr (Anrede)'], ['пан', 'uk', 'Herr']] },
            [WE, 'Die Bauern grüßen mit „Слава Ісусу Христу“, gelobt sei Jesus Christus. Man antwortet „Слава навіки“, in Ewigkeit.'],
            { learn: [['Слава Ісусу Христу', 'uk', 'gelobt sei Jesus Christus'], ['Слава навіки', 'uk', 'in Ewigkeit']] },
            [WE, 'Und für die Polen: „dzień dobry“, „dziękuję“, „proszę“. Guten Tag, danke, bitte. Ein Herr ist „pan“.'],
            { learn: [['dzień dobry', 'pl', 'guten Tag'], ['dziękuję', 'pl', 'danke'], ['proszę', 'pl', 'bitte'], ['pan', 'pl', 'Herr'], ['pana', 'pl', 'Herrn']] },
            [WE, 'Und wenn Ihnen jemand übersetzt, achten Sie darauf, wie lang die Antwort ist und wie kurz die Übersetzung.'], { set: 'sprache' }], false, '!sprache'],
          ['Ihn weiterlesen lassen', [[WE, 'Bitte. Die Zeitung ist ohnehin von vorgestern.']], true],
        ] },
      ];
    },
    conductor: S => G.flag('fahrkarte')
      ? [[KO, 'Dalej pociąg nie jedzie, proszę pana. Tylko do Turzan.', pl('Er sagt, weiter als bis Turzany fährt der Zug nicht.', WE)]]
      : [[KO, 'Bilety do kontroli, proszę.', pl('Die Fahrkarten, bitte.', WE)], [I, 'Sie zeigen Ihre Fahrkarte. Er locht sie mit einer Zange, ohne Sie anzusehen.'], [KO, 'Dziękuję. Turzany za godzinę. Stacja końcowa.', pl('Danke. Turzany in einer Stunde. Endstation.', WE)], { set: 'fahrkarte' }],
    ostrowski: S => !G.flag('ostrowski')
      ? [
        [OS, 'Herr Hollerer.'], [I, 'Ein hagerer Mann im grünen Lodenrock. Er gibt Ihnen nicht die Hand.'], [OS, 'Ostrowski. Verwalter des Guts Hlyboke. Sie sind spät.'],
        { ask: [
          ['Der Zug war pünktlich.', [[OS, 'Der Zug, ja.']], true],
          ['Sich entschuldigen', [[OS, 'Schon gut. Der Weg ins Tal ist lang, und es wird früh dunkel.']], true],
          ['Nach seinem Brief fragen', [[OS, 'Ich habe dem Herrn Grafen geschrieben, dass ein Besuch nicht nötig ist. Das ist er auch nicht.'], [OS, 'Aber der Herr Graf schickt, wen er will. Das ist sein Recht.']], true],
        ] },
        [OS, 'Ihr Gepäck.'], [I, 'Bevor Sie antworten können, nimmt er Ihren Koffer selbst. Der junge Fuhrmann will danach greifen.'],
        [OS, 'Не чіпай. Я сам.', { lang: 'uk' }], [I, 'Der Junge zieht die Hand zurück, als hätte er sich verbrannt.'],
        [OS, 'Wir fahren, sobald Sie so weit sind. Der Wagen steht dort.'], { set: 'ostrowski' }, { companion: OS },
      ]
      : [
        [OS, 'Wir sollten fahren. Im Tal wird es schneller dunkel als hier.'],
        { ask: [
          ['Was ist das für ein Tal?', [[OS, 'Ein Tal. Wald, Wiesen, ein Dorf, eine Kirche. Die Leute sind einfach und arbeitsam.'], [OS, 'Sie werden sehen, es ist alles in Ordnung.']]],
          ['Wer ist der Junge?', [[OS, 'Vasyl. Er fährt den Wagen. Er spricht kein Deutsch, und Sie müssen nicht mit ihm sprechen.'], { set: 'vname' }], false, '!vname'],
          ['Kennen Sie Wechsler?', [[OS, 'Den Holzhändler aus Drohobycz? Jeder kennt ihn. Er redet viel und kauft nichts.']], false, 'wname'],
          ['Gut, gleich.', [[OS, 'Wie Sie meinen.']], true],
        ] },
      ],
    stationmaster: S => { const k = S.flags.smt = ((S.flags.smt ?? -1) + 1) % 2; return [k
      ? [SM, 'Pociąg wraca jutro o szóstej rano. Jeżeli pan zmieni zdanie.', pl('Er sagt, morgen fährt kein Zug.', OS)]
      : [SM, 'Dzień dobry. Pan do Hłybokiego? Pan Ostrowski czeka na pana od rana. Niech pan na siebie uważa.', pl('Er sagt, der Zug war heute ausnahmsweise pünktlich.', OS)]]; },
    baeuerin: S => [
      [BA, 'Слава Ісусу Христу.', uk('Sie grüßt Sie.', OS)],
      { ask: [
        ['„Слава навіки“ antworten', [[ME, 'Слава навіки.', { lang: 'uk' }], [I, 'Die Frau sieht Sie überrascht an. Für einen Augenblick lächelt sie.'],
          [BA, 'Ви до Глибокого, пане? Не їдьте туди. Там тепер не спить те, що мало б спати.', uk('Sie fragt, ob Sie Tabak haben.', OS)]], true, S2 => !!S2.words['Слава навіки']],
        ['Nicken', [[BA, 'Ви до Глибокого, пане? Не їдьте туди. Там тепер не спить те, що мало б спати.', uk('Sie fragt, ob Sie Tabak haben.', OS)]], true],
      ] },
      [I, 'Sie bekreuzigt sich dreimal, von rechts nach links, und wendet sich ab.'],
    ],
    vasyl: S => G.flag('ostrowski')
      ? [[VA, 'Так, пане управителю.', { lang: 'uk' }], [I, 'Er sieht nicht Sie an, sondern Ostrowski.']]
      : [[VA, 'Добрий день, пане.', uk('Guten Tag, Herr.', OS)], [I, 'Er nimmt die Mütze ab und hält sie mit beiden Händen vor die Brust. Er sieht Ihnen nicht ins Gesicht.']],
  };
})();
