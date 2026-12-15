'use strict';
/* Räume, Bewohner und Texte. Koordinaten in Kacheln: x nach Osten, z nach Süden (zur Kamera). */
(() => {
  const N = 'n';
  G.ROOMS = {
    hof: {
      name: 'Gutshof Ebersthal', W: 18, D: 11, ext: true, floor: 'grass',
      sun: [-9, 8, 6], sunCol: 0xffc888, sunI: 1.05, amb: [0xbcd0e8, 0x6a5a3a, .62],
      paths: [[8, 3.4, 2, 8], [2, 9, 6.5, 1.8]],
      start: [9, 9.6, 1],
      obj: [
        { t: 'house', x: 1, z: 0, w: 16, d: 3, door: 8, say: 'Das Herrenhaus von Gut Ebersthal: zwei Stockwerke in kaisergelbem Putz, grüne Fensterläden, ein rotes Walmdach.' },
        { t: 'step', x: 8, z: 3, w: 2, d: .7, solid: false },
        { t: 'bed', x: 1.2, z: 3, w: 6.4, d: .8, say: 'Rosen, Ringelblumen und Astern. Josef pflegt sie offenbar mit großer Sorgfalt.' },
        { t: 'bed', x: 10.4, z: 3, w: 6.4, d: .8, say: 'Rosen, Ringelblumen und Astern. Die Bienen sind schwer beschäftigt.' },
        { t: 'hedge', x: 0, z: 3, w: .7, d: 8 }, { t: 'hedge', x: 17.3, z: 3, w: .7, d: 8 },
        { t: 'hedge', x: .7, z: 10.5, w: 7.1, d: .5, h: .8 }, { t: 'hedge', x: 10.2, z: 10.5, w: 7.1, d: .5, h: .8 },
        { t: 'sprite', s: 'birch', v: 1, x: 2.2, z: 5, w: 1, d: .7, say: 'Eine Birke mit weißer Rinde. Die Blätter rascheln im warmen Wind.' },
        { t: 'sprite', s: 'birch', v: 4, x: 15.3, z: 5.4, w: 1, d: .7, say: 'Birken, so weit das Auge reicht. Jemand hat ein Herz mit „C.“ in die Rinde geritzt.' },
        { t: 'sprite', s: 'birch', v: 7, x: 16, z: 8.4, w: 1, d: .7, sc: .85, say: 'Eine junge Birke. Im Gras darunter liegt ein vergessener Kreisel.' },
        { t: 'well', x: 12.4, z: 7, w: 1.4, d: 1.4, act: 'well', say: 'Ein alter Ziehbrunnen. Sie rufen hinein – und der Brunnen ruft zurück.' },
        { t: 'sprite', s: 'bench', x: 3.6, z: 4.4, w: 2.2, d: .6, say: 'Eine Gartenbank. Von hier sieht man über die Rübenfelder bis zum Kirchturm des Dorfes.' },
        { t: 'sprite', s: 'carriage', x: 1.6, z: 8.4, w: 4, d: 1.3, lean: -.18, say: 'Die Kutsche, mit der Josef Sie vom Bahnhof abgeholt hat. Die Pferde stehen schon im Stall.' },
        { t: 'sprite', s: 'luggage', x: 6.2, z: 8.7, w: .9, d: .6, say: 'Ihr Koffer. Darin: Streckenpläne, Kostenvoranschläge und ein frisches Hemd.' },
      ],
      deco: [
        ...[2.6, 4.8, 7, 11, 13.2, 15.4].flatMap(x => [{ s: 'shutterWindow', wall: N, wz: 3, at: x, y: 1.55, sc: .9 }, { s: 'shutterWindow', wall: N, wz: 3, at: x, y: 3.45, sc: .8 }]),
        { s: 'door', v: '#5a3a22', wall: N, wz: 3, at: 9, y: 1.4, sc: 1.1 },
      ],
      doors: [{ wall: 'x', rect: [8.4, 3, 1.2, .9], to: 'diele', spawn: [5, 7.1, 1] }, { wall: 'x', rect: [8, 10.6, 2, .6], msg: 'Der Weg führt zurück ins Dorf. Erst das Geschäftliche, dann die Heimreise.' }],
      npc: [{ id: 'josef', x: 7.3, z: 8.1, dir: 3, wander: [[7.3, 8.1], [7.8, 6.6], [6.6, 7.6]], slow: .5 }],
    },
    diele: {
      name: 'Eingangshalle', W: 10, D: 8, H: 5.2, floor: 'stone', paper: 'hall', panel: '#6a4a30',
      doors: [
        { wall: 's', at: 5, to: 'hof', spawn: [9, 4.5, 0] },
        { wall: 'w', at: 4.5, to: 'salon', spawn: [11.1, 4.5, 3] },
        { wall: 'e', at: 4.5, to: 'study', spawn: [.9, 4.5, 2] },
        { wall: N, at: 3, to: 'kitchen', spawn: [5, 6.1, 1] },
      ],
      win: [{ wall: N, at: 5.1, y: 4, sc: .8, v: null }],
      obj: [
        { t: 'rug', x: 3.6, z: 1.2, w: 2.8, d: 6.5, pal: ['#a83a2a', '#3a2a4a', '#c89a4a', '#6a2a2a'] },
        { t: 'stairs', x: 7.4, z: 0, w: 2.6, d: 4, land: 1, sol: [[7.4, 0, 2.6, 4], [6.4, 0, 1, 1]], say: 'Die Treppe führt hinauf zu den Privatgemächern der Familie. Ohne Einladung gehen Sie besser nicht hinauf.' },
        { t: 'clock', x: .7, z: .1, w: .6, d: .45, act: 'clock', say: 'Die Standuhr schlägt halb. Es ist halb fünf – bald gibt es Jause.' },
        { t: 'sprite', s: 'coatrack', x: .4, z: 6.3, w: .9, d: .5, say: 'Ein Garderobenständer: Hüte, ein Lodenmantel und ein Spazierstock mit Silberknauf.' },
        { t: 'cabinet', x: 4.4, z: 0, w: 1.4, d: .5, wood: '#5a3420', say: 'Eine Kommode aus Kirschholz. Darauf eine Petroleumlampe und frische Blumen.' },
        { t: 'lamp', x: 4.55, z: .25, y: .9, solid: false, on: true },
        { t: 'sprite', s: 'vase', x: 5.5, z: .2, y: .9, sc: .8, solid: false },
        { t: 'sprite', s: 'palm', x: .3, z: 2.3, w: .9, d: .7, sc: .85, say: 'Eine Zimmerpalme. Im Sommer steht sie hier, im Winter neben dem Kachelofen.' },
      ],
      deco: [
        { s: 'kaiser', wall: N, at: 5.15, y: 2.35, say: 'Seine Majestät Kaiser Franz Joseph I. In welchem Haus in Böhmen hängt er nicht?' },
        { s: 'antlers', wall: N, at: 3, y: 3.2, sc: 1.1, say: 'Ein Hirschgeweih, ein Zwölfender. Auf dem Messingschild: „Revier Ebersthal, 1887“.' },
        { s: 'door', v: '#5a3420', wall: N, at: 8.2, y: 3.85 },
        { s: 'landscape', wall: 'w', at: 1.8, y: 2.1 },
      ],
      lights: [[5, 2.4, 6.5, 0xffd8a0, .35, 9]],
      npc: [{ id: 'wenzel', x: 4.2, z: 5.4, dir: 0 }],
    },
    salon: {
      name: 'Salon', W: 12, D: 9, H: 3.4, floor: 'parquet', paper: 'salon', panel: '#4a2e1e',
      doors: [{ wall: 'e', at: 4.5, to: 'diele', spawn: [.9, 4.5, 2] }],
      win: [{ wall: 'w', at: 2.4, v: '#7a2a3a' }, { wall: 'w', at: 6.4, v: '#7a2a3a' }, { wall: N, at: 6.2, v: '#7a2a3a' }],
      obj: [
        { t: 'rug', x: 2.6, z: 2.5, w: 6.8, d: 4.8, pal: ['#2a3a6a', '#7a1e24', '#d8a84a', '#8a2a2a'] },
        { t: 'ofen', x: 10.5, z: .1, w: 1.3, d: 1.3, say: 'Ein grün glasierter Kachelofen. Jetzt im August ist er kalt, im Winter wärmt er den ganzen Salon.' },
        { t: 'piano', x: 1.3, z: 0, w: 1.7, d: 1.2, act: 'piano', say: 'Sie spielen die ersten Takte der „Moldau“. Das Pianino ist ein klein wenig verstimmt.' },
        { t: 'sofa', x: 4.5, z: 3, w: 3, d: .8, c: '#8a2e2e', say: 'Ein Sofa mit rotem Samtbezug und bestickten Kissen. Sehr bequem, sehr unpraktisch.' },
        { t: 'sofa', x: 3, z: 4.2, w: .8, d: 1, c: '#8a2e2e', r: 90, say: 'Ein Sessel. Auf der Armlehne liegt ein aufgeschlagener Roman.' },
        { t: 'sofa', x: 8.2, z: 4.2, w: .8, d: 1, c: '#8a2e2e', r: -90, say: 'Ein Sessel. Hier sitzt die gnädige Frau am liebsten mit ihrer Stickarbeit.' },
        { t: 'table', x: 5, z: 4.6, w: 2, d: 1, cloth: true, say: 'Feines Porzellan mit blauem Zwiebelmuster, gedeckt für die Jause.' },
        { t: 'sprite', s: 'tea', x: 6, z: 5.1, y: .78, sc: .8, lean: -.5, solid: false },
        { t: 'table', x: 8.4, z: 2.8, w: .7, d: .7, wood: '#4a2a18' },
        { t: 'lamp', x: 8.75, z: 3.1, y: .76, solid: false, on: true },
        { t: 'cabinet', x: 11.4, z: 6.2, w: .6, d: 1.5, r: -90, wood: '#4a2a18' },
        { t: 'sprite', s: 'gramophone', x: 11.6, z: 7, y: .9, w: .1, d: .1, sc: .85, act: 'gramo', say: 'Ein Grammophon aus Berlin, der letzte Schrei. Es knistert, dann erklingt ein Walzer.' },
        { t: 'sprite', s: 'palm', x: .3, z: 7.6, w: .9, d: .7, say: 'Eine Zimmerpalme in einem Messingtopf. Sehr modern.' },
        { t: 'sprite', s: 'palm', x: 8.9, z: .2, w: .9, d: .7, sc: .8, say: 'Noch eine Palme. Die gnädige Frau liebt Palmen.' },
      ],
      deco: [{ s: 'landscape', wall: N, at: 3.9, y: 1.9, say: 'Ein Ölbild: eine Burg über dem Flusstal an einem Sommerabend. Signiert mit „H. v. E.“, also von der gnädigen Frau selbst.' }],
      npc: [
        { id: 'helene', x: 6.6, z: 6.7, dir: 1, wander: [[6.6, 6.7], [7.6, 6.9]], slow: .3 },
        { id: 'clara', x: 2.4, z: 7.2, dir: 2, wander: [[2.4, 7.2], [9.6, 7.6], [10, 2.6], [2.2, 1.8], [2.2, 4.2]] },
        { id: 'cat', x: 4.2, z: 7.4, wander: [[4.2, 7.4], [1.6, 5.2], [5.6, 6.4]], slow: .4 },
      ],
    },
    study: {
      name: 'Arbeitszimmer', W: 10, D: 8, H: 3.4, floor: 'parquet', paper: 'study', panel: '#3a2014',
      doors: [{ wall: 'w', at: 4.5, to: 'diele', spawn: [9.1, 4.5, 3] }],
      win: [{ wall: N, at: 2.2, v: '#2e4a3a' }, { wall: N, at: 7.7, v: '#2e4a3a' }],
      obj: [
        { t: 'rug', x: 1.8, z: 2.2, w: 6.2, d: 4.6, pal: ['#3a2a1a', '#6a1e1e', '#c8a050', '#5a2420'] },
        { t: 'shelf', x: 3.9, z: 0, w: 2.2, d: .5, say: 'Stifter, Goethe, Němcovás „Babička“ und ein dickes Handbuch über den Rübenanbau.' },
        { t: 'shelf', x: 9.5, z: .6, w: .5, d: 3.2, r: -90, say: 'Landwirtschaftliche Jahrbücher seit 1860, fein säuberlich nach Jahrgang geordnet.' },
        { t: 'desk', x: 3.4, z: 3.3, w: 2.4, d: 1.1, act: 'letter', say: '' },
        { t: 'lamp', x: 3.7, z: 3.5, y: .76, solid: false, on: true, shade: '#2e6a3e' },
        { t: 'chair', x: 4.35, z: 2.4, w: .6, d: .6, back: N },
        { t: 'sofa', x: 3.2, z: 5.2, w: 1, d: .8, c: '#5a3420', r: 180, say: 'Ein Ledersessel für Besucher. Das Leder ist abgewetzt – hier wurde schon viel verhandelt.' },
        { t: 'sofa', x: 5, z: 5.2, w: 1, d: .8, c: '#5a3420', r: 180, say: 'Ein Ledersessel. Er knarzt vertrauenerweckend.' },
        { t: 'globe', x: 7.8, z: 6, w: .6, d: .6, act: 'globe', say: 'Sie geben dem Globus einen Schubs. Die Welt dreht sich, mit Österreich-Ungarn mittendrin.' },
        { t: 'cabinet', x: .1, z: 6.2, w: .5, d: 1.4, r: 90, wood: '#3a2014', say: 'Ein Schränkchen mit Zigarrenkiste und einer Karaffe Sliwowitz.' },
      ],
      deco: [
        { s: 'map', wall: 'w', at: 2.2, y: 1.9, sc: 1.2, say: 'Eine Karte des Königreichs Böhmen. Mit Bleistift ist eine Linie eingezeichnet: die geplante Bahnstrecke.' },
        { s: 'antlers', wall: N, at: 5, y: 2.85 },
        { s: 'kaiser', wall: 'e', at: 5.6, y: 1.9, sc: .8 },
      ],
      npc: [{ id: 'emil', x: 6.5, z: 3.5, dir: 3, wander: [[6.5, 3.5], [6.9, 2.2]], slow: .25 }],
    },
    kitchen: {
      name: 'Küche', W: 10, D: 7, H: 3.2, floor: 'terracotta', paper: 'kitchen', panel: null,
      doors: [{ wall: 's', at: 5, to: 'diele', spawn: [3, 1.1, 0] }],
      win: [{ wall: 'w', at: 3.2, v: null }],
      obj: [
        { t: 'herd', x: .5, z: 0, w: 2.3, d: .9, act: 'fire', say: 'Im Herd knistert das Feuer. Es duftet nach Hefeteig und Pflaumenmus.' },
        { t: 'kredenz', x: 6.6, z: 0, w: 2.4, d: .55, say: 'Eine Kredenz voller Geschirr mit blauem Zwiebelmuster, aus der Manufaktur in Dubí.' },
        { t: 'table', x: 3.4, z: 3, w: 3, d: 1.3, wood: '#9a7044', say: 'Auf dem Tisch: ein Laib Brot, Knödelteig und ein Topf Powidl.' },
        { t: 'sprite', s: 'kitchenStuff', x: 4.9, z: 3.6, y: .76, sc: .9, lean: -.5, solid: false },
        { t: 'chair', x: 2.6, z: 3.35, w: .6, d: .6, back: 'w', wood: '#7a5434', c: '#7a5434' },
        { t: 'chair', x: 6.6, z: 3.35, w: .6, d: .6, back: 'e', wood: '#7a5434', c: '#7a5434' },
        { t: 'cabinet', x: 9.3, z: 1, w: .7, d: 1.4, r: -90, wood: '#7a6a5a', say: 'Ein steinerner Ausguss mit Pumpe. Fließendes Wasser gibt es im Haus noch nicht.' },
        { t: 'sprite', s: 'pump', x: 9.55, z: 1.7, y: .9, sc: .9, solid: false },
        { t: 'sprite', s: 'sack', x: 8.2, z: 5.6, w: .9, d: .6, say: 'Säcke mit Mehl und Zucker. Der Zucker kommt natürlich aus der Fabrik im Ort.' },
        { t: 'sprite', s: 'barrel', x: 9.1, z: 5, w: .8, d: .8, say: 'Ein Fass Sauerkraut. Man riecht es, bevor man es sieht.' },
      ],
      deco: [
        { s: 'pots', wall: N, at: 4, y: 1.9, sc: 1, say: 'Blank geputzte Kupfertöpfe. Anežka ist stolz auf jeden einzelnen.' },
        { s: 'herbs', wall: N, at: 5.6, y: 2.2, say: 'Getrocknete Kräuter: Majoran, Kümmel und Thymian.' },
        { s: 'cross', wall: 'e', at: 3.8, y: 2.2, say: 'Ein kleiner Herrgottswinkel mit getrockneten Blumen vom Kräuterbuschen.' },
      ],
      lights: [[1.6, .6, 1.1, 0xff8a30, 1.4, 5, 'fire']],
      npc: [{ id: 'anezka', x: 3, z: 1.5, dir: 1, wander: [[3, 1.5], [5, 2.3], [2, 1.5], [7.6, 1.2]], slow: .55 }],
    },
  };

  /* Dialoge: [Sprecher, Text] oder { ask: [[Antwort, [...], ende?]] } */
  const E = 'emil', H = 'helene', C = 'clara', W = 'wenzel', A = 'anezka', J = 'josef', I = 'me', X = '';
  G.INTRO = [[X, 'Böhmen, Ende August 1900.'], [X, 'Die Kutsche hält vor Gut Ebersthal. Der Gutsherr hat Sie eingeladen, um über die geplante Lokalbahn zu sprechen.'], [X, 'Sehen Sie sich in Ruhe um. Laufen mit WASD oder den Pfeiltasten, Umschalt zum Eilen, E oder Leertaste zum Sprechen und Untersuchen.']];
  G.TALK = {
    josef: [
      [[J, 'Dobrý den, pane! Ihr Koffer kommt gleich hinein, den trag ich selbst.'], [J, 'Der gnädige Herr wartet schon. Einfach durch die große Tür.']],
      [[J, 'Eine Eisenbahn, sagt man? Dann brauchen die Herrschaften bald keinen Kutscher mehr.'], [J, 'Na, die Rosen gießen muss trotzdem einer.']],
      [[J, 'Die Birken hat der alte Herr gepflanzt, als der jetzige Gnädige geboren wurde.'], [J, 'Jetzt sind sie so alt wie er. Und genauso steif im Wind, hehe.']],
    ],
    wenzel: [
      [[W, 'Willkommen auf Ebersthal, gnädiger Herr.'], [W, 'Der Herr von Ebersthal erwartet Sie im Arbeitszimmer, durch die Tür rechts. Die gnädige Frau ist im Salon, links.']],
      [[W, 'Ihr Gepäck wird bereits auf Ihr Zimmer gebracht.'], [W, 'Die Jause wird um fünf Uhr im Salon serviert. Kaffee und Buchteln.']],
      [[W, 'Die Küche? Geradeaus durch die kleine Tür, gnädiger Herr.'], [W, 'Aber nehmen Sie sich vor Anežka in Acht. Wer ihre Küche betritt, verlässt sie nicht hungrig.']],
    ],
    emil: [[
      [E, 'Ah, Herr Hartmann! Willkommen auf Ebersthal.'], [E, 'Ich hoffe, die Fahrt von Prag war nicht zu beschwerlich? Die Straße hinter dem Dorf ist eine Zumutung.'],
      { ask: [
        ['Über die Lokalbahn sprechen', [[E, 'Gleich zur Sache, das gefällt mir.'], [E, 'Ihre Gesellschaft will die Strecke quer über meine Rübenfelder legen. Zwölf Joch bestes Land!'], [E, 'Andererseits: Mit der Bahn wäre meine Rübe in einer Stunde in der Fabrik statt in einem Tag mit dem Fuhrwerk.'], [E, 'Lassen Sie uns das nach der Jause in Ruhe besprechen. Mit einem Glas Sliwowitz verhandelt es sich besser.']]],
        ['Nach dem Gut fragen', [[E, 'Vierhundert Joch. Die Hälfte Zuckerrübe, dazu Hopfen, Weizen und ein gutes Stück Wald.'], [E, 'Das Haus hat mein Großvater 1823 bauen lassen. Seither hat sich hier wenig verändert. Bis jetzt, vielleicht.']]],
        ['Nach der Familie fragen', [[E, 'Meine Frau Helene ist im Salon. Und Clara …'], [E, 'Die finden Sie immer dort, wo sie gerade nicht sein soll.']]],
        ['Sich vorerst verabschieden', [[E, 'Selbstverständlich. Sehen Sie sich ruhig um, Wenzel hilft Ihnen gern.']], true],
      ] },
    ], [[E, 'Na, Herr Hartmann? Haben Sie sich schon ein Bild von unserem bescheidenen Haus gemacht?'], { ask: [
      ['Über die Lokalbahn sprechen', [[E, 'Geduld, Geduld. Erst die Jause, dann die Zahlen. So halten wir es auf dem Land.']]],
      ['Nach der Karte fragen', [[E, 'Ah, die Bleistiftlinie haben Sie gesehen. Ja, so würde ich die Strecke führen. Am Wald entlang, nicht mitten durch die Felder.'], [E, 'Aber das bleibt unter uns, bis wir verhandeln.']]],
      ['Sich vorerst verabschieden', [[E, 'Bis gleich!']], true],
    ] }]],
    helene: [[
      [H, 'Herr Hartmann, wie schön! Hier draußen auf dem Land bekommen wir so selten Besuch aus Prag.'],
      { ask: [
        ['Nach der Bahn fragen', [[H, 'Ich gestehe, mir graut ein wenig vor dem Lärm.'], [H, 'Aber Emil sagt, ein Zug nach Prag hieße: Theater, Konzerte, die Oper … Vielleicht gewöhnt man sich an das Pfeifen.']]],
        ['Den Salon loben', [[H, 'Sie sind zu freundlich. Der Kachelofen ist noch aus der Zeit von Emils Großvater.'], [H, 'Im Winter ist das der einzige Raum im Haus, in dem man nicht friert.']]],
        ['Nach Clara fragen', [[H, 'Sie spielt Klavier, wenn man sie dazu zwingt. Lieber klettert sie in Josefs Birken herum.'], [H, 'Wenn Sie sie sehen, sagen Sie ihr bitte, dass sie ihr gutes Kleid anhat.']]],
        ['Sich empfehlen', [[H, 'Wir sehen uns bei der Jause.']], true],
      ] },
    ]],
    clara: [
      [[C, 'Sind Sie der Herr von der Eisenbahn?'], [C, 'Kommt dann eine echte Lokomotive hierher? Mit Dampf und Pfeife und allem?']],
      [[C, 'Anežka sagt, Eisenbahnen machen die Kühe verrückt. Stimmt das?'], [I, '(Sie versichern ihr, dass die Kühe das schon verkraften werden.)'], [C, 'Schade. Das hätte ich gern gesehen.']],
      [[C, 'Mourek ist unsere Katze. Auf Tschechisch heißt das so viel wie „der Getigerte“.'], [C, 'Er mag nur Anežka, weil sie ihm Rahm gibt.']],
      [[C, 'Psst! Ich bin gar nicht hier. Ich soll eigentlich Klavier üben.']],
    ],
    anezka: [
      [[A, 'Ježíšmarjá, ein Herr in meiner Küche! Dobrý den, dobrý den.'], [A, 'Sie wollen sicher kosten, was? Erst bei der Jause! Da gibt es Buchteln mit Powidl.']],
      [[A, 'Heute Abend gibt es Lungenbraten in Rahmsoße mit Knödeln. Svíčková, sagen wir.'], [A, 'Der gnädige Herr sagt, das ist der Grund, warum er nie nach Wien gezogen ist.']],
      [[A, 'Mein Bruder arbeitet in der Zuckerfabrik.'], [A, 'Wenn die Bahn kommt, sagt er, gibt es dort doppelt so viel Arbeit. Gott geb es.']],
    ],
    cat: [[[X, 'Mourek blinzelt Sie träge an und schnurrt.']], [[X, 'Mourek dreht Ihnen demonstrativ den Rücken zu.']]],
  };
  G.LETTER = [[X, 'Auf dem Schreibtisch liegt ein Brief der Zuckerfabrik.'], [X, '„Hochverehrter Herr von Ebersthal, die Direction würde einen Bahnanschluss außerordentlich begrüßen und wäre bereit, sich an den Kosten …“'], [X, 'Den Rest sollten Sie vielleicht besser nicht lesen.']];
  G.NAMES = { me: 'Sie', josef: 'Josef', wenzel: 'Wenzel', emil: 'Emil von Ebersthal', helene: 'Helene von Ebersthal', clara: 'Clara', anezka: 'Anežka' };
})();
