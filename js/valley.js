'use strict';
/* Das Tal der Tycha: getrennte Bereiche, verbunden über die Talkarte (worldmap.js).
   valley: Kennung auf der Karte; arrive: Ankunftspunkte je nach Herkunft; doors mit map: true öffnen am Rand die Karte.
   Ohne Übersetzer versteht man die Leute nicht, dafür zeigen sie einem manches. */
(() => {
  const I = '', ME = 'me', OS = 'ostrowski', VA = 'vasyl', HR = 'hryts', PA = 'paraska', OL = 'olena', MY = 'mychajlo', KV = 'kovalj';
  const uk = os => os ? { lang: 'uk', trs: { ostrowski: os } } : { lang: 'uk' }, mit = S => S.companion === OS && !G.flag('gestanden'), day = S => S.time !== 'nacht', day2 = S => G.flag('nacht1') && day(S);
  const spr = (s, x, z, o) => Object.assign({ t: 'sprite', s, x, z }, o), deko = (s, x, z, v, o) => spr(s, x, z, Object.assign({ v, solid: false }, o)), rows = (n, w, c) => Array.from({ length: n }, () => c.repeat(w));
  const forest = (seed, list, o) => list.map(([x, z, s], k) => { const g = G.rng(seed + k * 13), a = s || (g() < .72 ? 'fir' : 'beech'); return deko(a, x, z, 1 + (g() * 5 | 0), o); });
  Object.defineProperties(G.NAMES, Object.fromEntries([[HR, 'Hryts', 'Dorfältester'], [PA, 'Paraska', 'Alte Frau'], [OL, 'Olena', 'Junge Frau'], [MY, 'Mychajlo', 'Mann im schwarzen Rock'], [KV, 'Schmied', 'Schmied']].map(([id, a, b]) => [id, { enumerable: true, get: () => G.flag('name:' + id) ? a : b }])));

  /* ---------- Talpforte ---------- */
  const KLOPFEN = [{ set: 'geklopft' }, { face: ['me', 1] }, { sound: 'knock' }, { wait: .8 }, [I, 'Sie klopfen dreimal an den Pfosten. Das Holz ist an dieser Stelle glatt und dunkel, eine Mulde, so groß wie eine Faust.']];
  G.ROOMS.talpforte = {
    name: 'Talpforte', valley: 'pforte', W: 24, D: 15, ext: true, compose: true, leaves: 26, top: 130, margin: 70, bottom: 40, play: [-3, -.6, 27, 17], amb: 'out',
    map: rows(15, 24, 'n'), mapPad: { n: 'n', s: 'n', w: 'n', e: 'n' },
    strokes: [{ ch: 't', box: [6, 9.6, 14, 8], rag: 14 }, { ch: 'g', box: [7, 11, 9, 8], rag: 14 },
      { ch: 'w', pts: [[4.6, 18], [5.4, 14], [4.9, 10], [5.5, 6], [4.6, 2], [3.4, -2], [2, -6]], w: 1.9, back: [.34, .62] },
      { ch: 'e', pts: [[30, 2.9], [22, 3.2], [16, 3.4], [12.4, 4.2], [10.8, 6.2], [10.5, 9], [10.2, 12], [10.9, 18]], w: 2.4 }],
    tracks: [[[30, 2.9], [22, 3.2], [16, 3.4], [12.4, 4.2], [10.8, 6.2], [10.5, 9], [10.2, 12], [10.9, 18]]],
    arrive: { any: [10.4, 13.4, 1] },
    solids: [[-2, 6.9, 6.2, 1.9], [6.4, 7.5, 1.7, .9], [13, 7.6, 12, 1.9], [0, 0, 24, 1.2]],
    doors: [
      { rect: [6.5, 14.5, 10, .5], map: true, if: 'im_dorf', no: [{ set: 'im_dorf' }, { go: ['dorf', 33.1, 2.7, 0], card: 'Eine Stunde später.\nDas Tal öffnet sich.', time: 'abend', quiet: true }] },
      { rect: [23.5, 1, .5, 5], hinaus: true, msg: 'Bis Turzany sind es drei Stunden. Nicht heute.' }],
    onEnter: [[I, 'Das Pferd bleibt stehen, bevor jemand am Zügel zieht. Vor Ihnen, zwischen den Felsen, stehen zwei Pfosten mit einem Balken darüber.'],
      [OS, 'Ab hier ein Stück zu Fuß, Herr Hollerer. Der Wagen kommt nach.'], { walk: [VA, [[12.6, 4.7], [11.2, 6.2], [9.2, 7.3], [8.7, 7.7]]], speed: 1.7 }, { face: [VA, 0] }, { sound: 'knock' }, { wait: .9 },
      { hut: [VA, 0] }, [I, 'Der junge Fuhrmann hat die Mütze abgenommen. Er klopft dreimal an den Pfosten, wartet, den Kopf schief, und nickt.'], [ME, 'Was macht er da?'], [OS, 'Er klopft an.'], [ME, 'Bei wem?'], [OS, 'Kommen Sie. Es wird dunkel.'],
      { walk: [VA, [[9.4, 8.6], [8.4, 11.6]]], speed: 1.6, nowait: true }],
    triggers: [
      { id: 'pforte_durch', zone: [6.5, 9.7, 10, 1.5], steps: S => [{ amb: 'tal' }, [I, 'Hinter dem Tor ist kein Vogel mehr zu hören.'],
        ...(G.flag('geklopft') ? [[I, 'Ostrowski sieht auf Ihre Hand, die eben noch am Pfosten lag. Er sagt nichts dazu.']] : [[I, 'Der junge Fuhrmann schaut zurück zum Pfosten, dann zu Ihnen. Er bekreuzigt sich, schnell, damit Ostrowski es nicht sieht.']])] }],
    obj: [
      { t: 'gateBeam', x: 8, z: 7.6, w: 5, d: .5, sol: [[8, 7.6, .55, .5], [12.45, 7.6, .55, .5]], noGrass: true, castH: 60 },
      { t: 'sprite', s: 'candles3', x: 8.3, z: 8.35, shadow: false, steps: S => G.flag('geklopft') ? [[I, 'In die Pfosten sind Augen geschnitzt, vier auf jeder Seite. Alle sehen talaufwärts.']]
        : [[I, 'In die Pfosten sind Augen geschnitzt, vier auf jeder Seite. Sie sehen nicht zur Straße. Sie sehen talaufwärts.'], [I, 'Vom Balken hängen kleine Knochen an Schnüren. Sie bewegen sich nicht, obwohl der Wind geht.'], { ask: [['Anklopfen', KLOPFEN, true], ['Weitergehen', [], true]] }] },
      spr('wagon', 13.9, 2.9, { w: 5.2, d: .85, noGrass: true, tag: 'wagen', if: '!nacht1', show: S => !G.flag('nacht1') || (S.stich && S.stich.weg === 'g' && S.stich.teil === 'abend'), say: 'Das Pferd steht mit angelegten Ohren. Es hat den Kopf zur Seite gedreht, weg vom Tor.' }),
      deko('crag', 1, 8.7, 1, { noGrass: true, castH: 22 }), deko('crag', -2.4, 7.4, 2, { noGrass: true, castH: 22 }), deko('crag', 15.8, 9.3, 1, { noGrass: true, castH: 22 }), deko('crag', 20, 9.7, 3, { noGrass: true, castH: 22 }), deko('crag', 24.4, 9.2, 5, { noGrass: true, castH: 22 }),
      deko('rock', 7.2, 8.2, 2), deko('rock', 6.8, 7.8, 4), deko('rock', 13.6, 8.9, 1), deko('shrub', 13.7, 9.6, 3), deko('shrub', 7, 9.2, 1),
      spr('wayCross', 7.4, 5.2, { w: .5, d: .3, say: 'Ein Wegkreuz. Es steht mit dem Rücken zum Tal.', comp: { ostrowski: [[OS, 'Der Pfosten hat sich im Frost gedreht.']] } }),
      spr('stump', 19.6, 5.4, { w: .8, d: .4, say: 'Ein Baumstumpf. Jemand hat ihn mit Lehm bestrichen, sorgfältig, bis zum Rand.' }),
      deko('reeds', 6.7, 5.9, 1), deko('reeds', 3.6, 4.4, 2), deko('reeds', 6.6, 12.4, 3), deko('reeds', 3.9, 13.4, 4),
      ...Array.from({ length: 19 }, (_, k) => deko('fir', -2.4 + k * 1.55 + (k * 7 % 5) * .12, -1.5 - (k * 3 % 4) * .3, 20 + k % 4, { far: true })),
      ...forest(31, [[-1.6, .3], [.6, -.4], [6.6, .2], [8.4, -.3], [10.4, .4], [12.8, -.2], [15, .3], [17.4, -.3], [19.6, .4], [22, -.2], [24.6, .4]], { far: true }),
      ...[[7.8, 1.2, 1], [11.6, 1.3, 2], [14.2, 1.1, 5], [18.6, 1.2, 3], [21.4, 1.2, 4]].map(([x, z, v]) => deko('shrub', x, z, v)),
      ...forest(77, [[18.4, 12], [21, 13], [23.8, 12.2], [17.6, 14.4], [.4, 11.6], [2, 14.2], [-1.6, 13.4], [21.4, 6.4]]),
      deko('birch', 15.8, 13.4, 2), deko('shrub', 16.4, 12.8, 2), deko('shrub', 2.6, 10.6, 4),
    ],
    lights: [[8.6, .3, 8.4, 0xffb050, .5, 2, 1]],
    npc: [{ id: VA, x: 12.9, z: 4.3, dir: 3, if: '!nacht1' }],
  };

  /* ---------- Hlyboke ---------- */
  // Bank zum Warten: Texte für eine Stunde, Abend, Nacht und Morgen
  const warten = (t1, tA, tN, tM) => [{ if: () => G.flag('nacht1') && G.flag('rundgang') && !G.S.stich, then: [{ ask: [['Eine Stunde sitzen bleiben', [{ pass: 60 }, [I, t1]], true], ['Bis zum Abend bleiben', [{ pass: 'abend' }, [I, tA]], true, S => S.clock < 1050 && S.clock >= 300], ['Warten, bis es Nacht ist', [{ pass: 'nacht' }, [I, tN]], true, S => S.time !== 'nacht'], ['Bis zum Morgen bleiben', [{ do: () => G.sleep() }, { sync: true }, { pass: 1 }, [I, tM]], true, S => S.time === 'nacht'], ['Nur kurz rasten', [], true]] }] }];
  G.VAL = { spr, deko, forest, rows, warten, GEMUESE: (...a) => GEMUESE(...a) };
  const SITZEN = warten('Die Schatten sind weitergewandert. Sonst hat sich nichts bewegt.', 'Hinter den Fenstern werden Lichter angezündet, eines nach dem anderen, von Osten nach Westen.', 'Die Lichter gehen aus, alle zugleich. Auf jeder Schwelle brennt jetzt eine Kerze.', 'Sie müssen eingeschlafen sein. Jemand hat Ihnen eine Decke über die Schultern gelegt.');
  const ANKUNFT = [
    { walk: ['me', [[27.4, 13.6]]], speed: 1.6 }, { face: ['me', 3] }, { face: [OS, 3] }, [I, 'Der Platz ist voller Leute. Niemand hat gerufen, und niemand spricht.'],
    { walk: [HR, [[26.1, 13.6]]], speed: 1 }, { face: [HR, 2] }, [I, 'Ein alter Mann tritt vor. Er hat den Hut abgenommen und hält Ihnen auf einem bestickten Tuch ein Brot hin, darauf ein Häufchen Salz.'],
    [HR, 'Вітаємо вас, вельможний пане. Хліб-сіль.', uk('Der Dorfälteste, Hryts. Er begrüßt den neuen Herrn.')], { set: 'name:' + HR },
    [ME, 'Sagen Sie ihm, dass ich nicht der Herr bin. Ich bin hier, um zu schätzen.'], [OS, 'Пан дякує.', uk()], [I, 'Hryts beugt sich über Ihre Hand und küsst sie, bevor Sie sie zurückziehen können.'],
    { ask: [['Brot und Salz nehmen', [{ set: 'brot_salz' }, [I, 'Sie brechen ein Stück ab und tauchen es ins Salz. Das Brot ist noch warm. Durch die Reihe geht ein Atemzug, als hätten alle die Luft angehalten.']], true],
      ['Dankend ablehnen', [[ME, 'Danke. Nicht jetzt.'], [I, 'Hryts versteht die Geste. Er lässt das Brot sinken. In der zweiten Reihe beginnt ein Kind zu weinen und wird zum Schweigen gebracht.']], true]] },
    { walk: [PA, [[25.7, 14.4], [26.4, 14.5]]], speed: 1.3 }, { face: [PA, 2] }, [I, 'Eine alte Frau drängt sich an Hryts vorbei. Sie packt Ihren Ärmel und redet leise, sehr schnell, die Augen auf Ostrowski.'],
    [PA, 'Пане, не лишайте на ніч вікна відчиненим. І не озивайтеся, як вас покличуть на ім’я. Старий пан озвався.', uk('Sie sagt, Sie sind willkommen.')], { set: 'name:' + PA },
    [ME, 'Das war ein langer Satz.'], [OS, 'Paraska ist eine höfliche Frau.'], [OS, 'Досить, Параско.', uk()], [I, 'Sie lässt Ihren Ärmel los. In Ihrer Hand liegt ein Kerzenstumpf.'], { set: 'kerzenstumpf' },
    { walk: [[PA, [[25.2, 14.6], [21.4, 14.4]]], [HR, [[24.2, 13.5]]]], speed: 1.4 }, { face: [HR, 2] },
    [OS, 'Das Haus liegt eine halbe Stunde das Tal hinauf, über die Brücke und nach Osten. Wir sollten vor der Dunkelheit dort sein.'], { set: 'frei' }];

  const GEMUESE = (x, z, n, m) => Array.from({ length: n * m }, (_, k) => deko('cabbage', x + (k % n) * .95 + (k * 7 % 3) * .06, z + (k / n | 0) * .85, 1 + (k * 5 % 7), { shadow: false }));
  // Der Kantor sperrt bei Tag auf, wenn man ihn zweimal fragt. Abends sind alle drin
  const kircheAuf = S => G.flag('nacht1') && day(S) && (S.time === 'abend' || G.flag('kirche_offen')), tag2 = S => day2(S) && S.time !== 'abend';
  const KERZEN = [[4.3, 11.55], [28, 11.55], [41.2, 11.05], [5, 21.55], [14.5, 21.25], [27.5, 21.55]];
  G.ROOMS.dorf = {
    name: 'Hlyboke', valley: 'dorf', W: 46, D: 30, ext: true, compose: true, leaves: 40, top: 150, margin: 60, bottom: 40, play: [-3, -.6, 49, 32], amb: 'tal',
    map: rows(30, 46, 'g'), mapPad: { n: 'n' },
    strokes: [{ ch: 't', box: [-4, -6, 54, 8], rag: 14 }, { ch: 'n', box: [-4, -8, 54, 8.6], rag: 14 }, { ch: 'd', box: [38.5, 16.5, 9, 11], rag: 14 },
      { ch: 'o', box: [-4, 27.4, 22, 6], rag: 5 }, { ch: 'k', box: [24.6, 27.6, 10, 5], rag: 5 }, { ch: 'k', box: [1.6, 22.9, 5.6, 2.6], rag: 5 }, { ch: 'k', box: [11.8, 22.8, 5, 2.6], rag: 5 }, { ch: 'k', box: [25.4, 23, 5.4, 2.4], rag: 5 },
      { ch: 'w', pts: [[36.6, 35], [36.2, 29], [36.9, 24], [35.4, 19], [36, 14], [35.7, 9], [36.6, 4], [38.4, -1], [39, -7]], w: 2, back: [.5, .72] },
      { ch: 'e', pts: [[-5, 13.2], [5, 13.4], [14, 13.6], [24, 13.7], [33, 13.5], [42, 13.5], [51, 13.9]], w: 2.6 }, { ch: 'e', box: [17.8, 11.6, 9.4, 5.2], rag: 14 },
      { ch: 'e', pts: [[33.2, -7], [33, 0], [33.4, 6], [32.9, 13]], w: 1.7 }, { ch: 'e', pts: [[21.2, 6.6], [21.4, 9], [22.4, 13]], w: 1.5 }, { ch: 'e', pts: [[16.6, 5.6], [18.4, 7.6], [21.2, 8.4]], w: 1 },
      { ch: 'e', pts: [[21.6, 15], [21, 20], [21.6, 25], [21.2, 36]], w: 1.7 }, { ch: 'e', pts: [[21, 21.9], [14, 22.1], [5, 22.2]], w: 1.1 }, { ch: 'e', pts: [[21.2, 22], [28, 22.2]], w: 1.1 }, { ch: 'e', pts: [[41.2, 11.2], [41.2, 13.4]], w: 1.5 }],
    tracks: [[[-5, 13.2], [5, 13.4], [14, 13.6], [24, 13.7], [33, 13.5]], [[38, 13.5], [42, 13.5], [51, 13.9]], [[33.2, -7], [33, 0], [33.4, 6], [32.9, 13]]],
    dry: [[33.9, 12.2, 4.2, 2.5]],
    arrive: { pforte: [33.1, 2.7, 0], schloss: [43.8, 13.7, 3], lager: [1.6, 13.4, 2], felder: [21.3, 28.2, 1], any: [33.1, 2.7, 0] },
    solids: [[0, 0, 31.9, 1.1], [34.4, 0, 12, 1.1]],
    doors: [
      { rect: [20.1, 5.75, 1, .4], to: 'kirche', spawn: [11, 10.3, 1], if: kircheAuf, no: S => [[I, S.time === 'nacht' ? 'Die Tür gibt nicht nach.' : 'Die Tür ist abgesperrt.']] },
      { rect: [13, 11.15, 1, .4], to: 'schenke', spawn: [8.5, 7.8, 1], if: S => G.flag('nacht1') && !mit(S), no: S => G.flag('nacht1') ? [[OS, 'Das Dach ist morsch, Herr Hollerer. Da kann ich Sie nicht hineingehen lassen.'], { set: 'os_schenke' }] : [[I, 'Die Tür ist zu.']] },
      { rect: [40.7, 10.55, 1, .4], to: 'muehle', spawn: [11.4, 7.4, 1], if: 'nacht1', no: [[I, 'Die Tür ist verriegelt.']] }, { rect: [26.9, 10.95, 1, .4], to: 'schmiede', spawn: [11.6, 6.9, 1], if: 'nacht1', no: [[I, 'Die Tür ist verriegelt.']] },
      ...[[3.8, 10.95, 'h_hryts', 6, 6.4], [4.5, 20.95, 'h_kantor', 2.8, 6.4], [14, 20.65, 'h_paraska', 4.2, 6.4], [27, 20.95, 'h_olena', 4.4, 6.4]].map(([x, z, to, a, b]) => ({ rect: [x, z, 1, .4], to, spawn: [a, b, 1], if: S => G.flag('nacht1') && S.time !== 'nacht', no: S => [[I, S.time === 'nacht' ? 'Innen wird ein Riegel vorgeschoben.' : 'Die Tür ist zu.']] })),
      { rect: [31.5, 1, 3.4, .55], map: true, if: 'nacht1', no: [[OS, 'Dort sind wir hergekommen, Herr Hollerer.']] },
      { rect: [45.5, 11.5, .5, 5], map: true, if: 'frei', no: [[OS, 'Zuerst der Platz. Man wartet auf Sie.']] },
      { rect: [0, 11.8, .5, 3.4], map: true, if: 'nacht1', no: [[OS, 'Dort geht es nur in den Wald.']] },
      { rect: [19.6, 29.5, 3.6, .5], map: true, if: 'nacht1', no: [[OS, 'Dort sind nur Äcker.']] }],
    onEnter: [[I, 'Unter Ihnen liegt Hlyboke. Strohdächer, eine Holzkirche, ein Bach. Auf den Hängen färbt sich der Wald.'], [OS, 'Hinunter zum Platz, Herr Hollerer. Man hat sich vorbereitet.']],
    triggers: [
      { id: 'ankunft_dorf', if: '!nacht1', zone: [27.2, 9.6, 6.6, 7], steps: ANKUNFT }],
    obj: [
      // Nordseite
      { t: 'hut', x: 1.6, z: 9, w: 6, d: 2.4, sol: [[1.6, 9, 2.1, 2.4], [4.9, 9, 2.7, 2.4], [3.7, 9, 1.2, 1.6]], seed: 1, door: 2.7, win: [.9, 4, 5.2], white: [3.4, 2.5], porch: [1.7, 1.9], smoke: 1, noGrass: true, castH: 60, say: 'Das Haus des Dorfältesten. Auf die Tür ist mit Kreide ein Kreuz gezeichnet, frisch, über den Resten vieler älterer.' },
      { t: 'hut', x: 9.6, z: 8.8, w: 7.6, d: 2.8, sol: [[9.6, 8.8, 3.3, 2.8], [14.1, 8.8, 3.1, 2.8], [12.9, 8.8, 1.2, 2]], seed: 4, door: 3.9, win: [1.1, 2.5, 5.4, 6.7], roof: 'shingle', old: 1, boarded: 1, sag: 7, holes: 4, candle: false, cross: false, moss: 18, mark: 1, noGrass: true, castH: 60,
        steps: S => S.time === 'nacht' ? [[I, 'Die Schenke. Zwischen den Brettern vor den Fenstern ist Licht.']] : [[I, 'Das größte Haus im Dorf, und das einzige, das verfällt. Über der Tür ein leerer Haken für ein Schild. Die Fenster sind vernagelt, von außen.'], [I, 'Am rechten Türpfosten, schräg, eine helle Stelle im Holz, so lang wie ein Finger. Zwei Nagellöcher.'], { note: { id: 'schenke', sec: 'Gebäude', name: 'Schenke in Hlyboke', val: 650, note: 'Blockbau mit Schindeldach, laut Mappe zum Gut gehörig. Leer, vernagelt, Dach schadhaft. Grund und Holz: 650 Kronen.' } }],
        comp: { ostrowski: [[OS, 'Die Schenke. Der Pächter ist fortgezogen, mit der ganzen Familie.'], [ME, 'Wann?'], [OS, 'Im Winter.'], [ME, 'Im Winter? Über den Pass?'], [OS, 'Er hatte es eilig.']] } }, { t: 'ritzen', x: 14.6, z: 11.5, w: 2.4, d: .12, solid: false, shadow: false, noShade: true, noGrass: true, show: S => S.time === 'nacht' },
      { t: 'church', x: 19.2, z: 3.2, w: 9, d: 3, sol: [[19.2, 3.2, .85, 3], [21.15, 3.2, 7.05, 3], [20.05, 3.2, 1.1, 2.2]], noGrass: true, castH: 44, steps: S => kircheAuf(S) ? [[I, 'Drei Türme aus Holz, Schindeln bis fast zum Boden. Kein einziger Nagel. Die Tür ist offen.']] : [[I, S.time === 'nacht' ? 'Die Kirche ist dunkel. Hinter der Tür steht jemand. Sie hören, dass er aufgehört hat zu atmen.' : 'Drei Türme aus Holz, Schindeln bis fast zum Boden. Kein einziger Nagel. Die Tür ist abgesperrt.'], ...(S.time === 'nacht' ? [] : [[I, 'Durch das Schlüsselloch riecht es nach Wachs. An der Schwelle sind Kratzer im Holz, innen, soweit Sie es durch den Spalt sehen.'], { note: { id: 'kirche', sec: 'Gebäude', name: 'Kirche von Hlyboke', note: 'Holzkirche, drei Türme. Innen noch nicht besichtigt.' } }])] },
      { t: 'belfry', x: 29.2, z: 4, w: 2.4, d: 1.4, noGrass: true, castH: 70, say: 'Der Glockenturm. Um die Klöppel beider Glocken ist Stoff gewickelt, dick wie ein Verband.', comp: { ostrowski: [[OS, 'Wegen der Risse. Man schont sie.']] } },
      { t: 'hut', x: 26.4, z: 9, w: 5.2, d: 2.4, sol: [[26.4, 9, .4, 2.4], [28, 9, 3.6, 2.4], [26.8, 9, 1.2, 1.6]], seed: 6, door: 1, win: [], forge: [2.1, 2.7], chimney: 3.7, noGrass: true, castH: 60, steps: S => S.time === 'nacht' ? [[I, 'Die Schmiede. An dieser Tür ist kein Riegel.']] : [[I, 'Die Schmiede. An der Wand hängen keine Hufeisen und keine Sensen. Nur Riegel, Haken und Bänder für Türen.']] },
      // Mühle
      { t: 'hut', x: 38.4, z: 8.2, w: 5.6, d: 2.8, sol: [[38.4, 8.2, 2.2, 2.8], [41.8, 8.2, 2.2, 2.8], [40.6, 8.2, 1.2, 2]], h: 2.3, seed: 9, door: 2.8, win: [1.2, 4.6], roof: 'shingle', noGrass: true, castH: 60, moss: 14, frame: '#8a5a4a', steps: S => S.time === 'nacht' ? [[I, 'Die Mühle. Das Rad steht. Drinnen wird gemahlen.']] : [[I, 'Die Mühle. Das Rad dreht sich, aber Sie hören kein Mahlwerk. Durch das Fenster sehen Sie den Stein: Er steht still, eine Spinne hat ihn mit dem Trichter verbunden.'], { note: G.posten('muehle') }],
        comp: { ostrowski: [[ME, 'Wo lassen die Leute mahlen?'], [OS, 'Hier.'], [ME, 'Der Stein steht.'], [OS, 'Heute.']] } },
      { t: 'sprite', s: 'wheel', x: 37.35, z: 10.1, solid: false, noGrass: true, castH: 20, show: day }, { t: 'sprite', s: 'wheel', v: 'steht', x: 37.35, z: 10.1, solid: false, noGrass: true, castH: 20, show: S => !day(S) },
      // Brücke
      { t: 'bridge', x: 33.9, z: 12.3, w: 4.2, d: 2.3, sol: [[33.9, 12.05, 4.2, .2]], low: true, noGrass: true, shadow: false, castH: 2 }, { t: 'railing', x: 33.9, z: 14.5, w: 4.2, d: .2, noGrass: true, castH: 8 },
      { t: 'sprite', s: 'candles3', x: 33.5, z: 14.95, shadow: false, steps: [[I, 'Die Tycha. Das Wasser ist klar und sehr kalt.'], [I, 'Oberhalb der Brücke treiben Blätter bachab, zur Brücke hin. Unterhalb der Brücke treiben sie auch zur Brücke hin.']], comp: { ostrowski: [[OS, 'Eine Gegenströmung. Das machen die Steine.']] } },
      // Platz
      spr('sweep', 23.4, 16.6, { sol: [[22.7, 16.1, 1.6, .6], [21.7, 16.3, .3, .3]], say: 'Der Ziehbrunnen. Auf dem Rand steht ein Becher aus Zinn. Das Wasser unten ist schwarz und glatt, und es dauert zu lange, bis Sie Ihr Gesicht darin finden.' }),
      spr('trough', 19.4, 16.7, { w: 1.9, d: .4, say: 'Eine Tränke für Pferde. Trocken bis auf eine Pfütze.' }),
      spr('oddTree', 32.6, 19.4, { w: .8, d: .5, sol: [[32.3, 19.2, 1.3, .6]], say: 'Ein Baum mit heller, gedrehter Rinde. Überall auf den Wegen liegt schon Laub. Unter diesem Baum liegt kein einziges Blatt. Sie kennen die Art nicht.', comp: { ostrowski: [[ME, 'Was ist das für ein Baum?'], [OS, 'Ein Baum, Herr Hollerer.']] } }),
      spr('bench2', 9.3, 11.75, { x: 6.9, w: 1.9, d: .4 }),
      // Friedhof
      ...[[10.4, 2.4], [12, 2.2], [13.7, 2.5], [15.3, 2.2], [11.2, 3.7], [12.9, 3.9], [14.6, 3.6]].map(([x, z], k) => spr('graves', x, z, { v: k + 1, w: .7, d: .3, ...(k === 4 ? { steps: [[I, 'Ein frisches Grab, die Erde noch dunkel. Auf dem Kreuz steht kein Name. Jemand hat Platz dafür gelassen.']], comp: { ostrowski: [[ME, 'Wer liegt hier?'], [OS, 'Niemand. Man gräbt im Herbst, solange der Boden weich ist. Für den Winter.']] } } : k === 1 ? { say: 'Alte Holzkreuze. Alle Gräber liegen mit dem Fußende zum Berg.' } : {}) })),
      { t: 'wattle', x: 9.4, z: 4.7, w: 6.6, d: .15, pots: 0 }, { t: 'wattle', x: 9.4, z: 1.4, w: 7.6, d: .1, pots: 0 },
      // Südseite
      { t: 'hut', x: 2, z: 19, w: 6.2, d: 2.4, sol: [[2, 19, 2.4, 2.4], [5.6, 19, 2.6, 2.4], [4.4, 19, 1.2, 1.6]], seed: 11, door: 3, win: [1.1, 4.4, 5.4], white: [0, 6.2], smoke: 1, frame: '#4a7a5a', noGrass: true, castH: 60, say: 'Ein Bauernhaus. Im Fenster steht eine Kerze, daneben noch eine, daneben noch eine.' },
      { t: 'hut', x: 11.6, z: 18.7, w: 5.8, d: 2.4, sol: [[11.6, 18.7, 2.3, 2.4], [15.1, 18.7, 2.3, 2.4], [13.9, 18.7, 1.2, 1.6]], seed: 23, door: 2.9, win: [1.2, 4.6], porch: [2, 1.8], smoke: 1, noGrass: true, castH: 60, steps: () => [[I, `${G.paraskasHaus() ? 'Paraskas Haus.' : 'Ein Bauernhaus.'} Das Kreuz an der Tür ist so oft nachgezogen worden, dass das Holz eine Rinne hat. In der Rinne steckt Wachs.`]] },
      { t: 'hut', x: 24.6, z: 19, w: 5.8, d: 2.4, sol: [[24.6, 19, 2.3, 2.4], [28.1, 19, 2.3, 2.4], [26.9, 19, 1.2, 1.6]], seed: 31, door: 2.9, win: [1.1, 4.7], white: [3.4, 2.4], smoke: 1, frame: '#a8584a', noGrass: true, castH: 60, say: 'Ein Bauernhaus. Der Riegel ist außen an der Tür. Innen, durch den Spalt, sehen Sie noch einen.' },
      ...GEMUESE(2.2, 23.5, 5, 3), ...GEMUESE(12.4, 23.4, 4, 3), ...GEMUESE(26, 23.5, 5, 2),
      { t: 'wattle', x: 1, z: 25.9, w: 7, d: .15, pots: .3 }, { t: 'wattle', x: 11.2, z: 25.9, w: 6.4, d: .15, pots: .15 }, { t: 'wattle', x: 24.8, z: 25.8, w: 6.6, d: .15, pots: .3 },
      ...[[1.2, 22.9], [7.6, 23.4], [7.8, 24.4], [17.3, 23], [31.2, 23.2], [31.4, 24.3]].map(([x, z], k) => deko('sunflower', x, z, 1 + k)),
      spr('hive', 9.4, 23.2, { v: 1, w: .8, d: .4, say: 'Bienenstöcke aus ausgehöhlten Stämmen. Sie legen das Ohr daran. Nichts.' }), spr('hive', 10.4, 23.8, { v: 2, w: .8, d: .4 }), spr('hive', 9.6, 24.7, { v: 3, w: .8, d: .4 }),
      spr('laundry', 28.4, 26.9, { w: 4, d: .2, say: 'Drei Hemden auf der Leine, bestickt, frisch gebügelt. Am Saum sind Kieselsteine eingenäht.' }),
      spr('scarecrow', 29.6, 28.9, { w: .5, d: .3, say: 'Eine Vogelscheuche. Sie steht mit dem Rücken zum Acker, das Gesicht zum Dorf.' }),
      spr('woodpile', 8.6, 20.9, { w: 2.2, d: .5, say: 'Buchenscheite. Genug für drei Winter.' }), spr('woodpile', 30.8, 20.7, { w: 2.2, d: .5 }), spr('woodpile', 44.5, 10.4, { w: 2.2, d: .5 }),
      spr('oborih', 3.2, 5.6, { v: 1, w: 2.4, d: .8, say: 'Ein Heuschober. Das Dach lässt sich an den Stangen verschieben, je nachdem, wie viel Heu noch da ist.' }), spr('oborih', 7, 4.4, { v: 2, w: 2.4, d: .8 }), spr('oborih', 43.4, 19.2, { v: 4, w: 2.4, d: .8 }),
      spr('cart2', 17.2, 11.9, { x: 17.4, z: 10.6, w: 2.4, d: .5, say: 'Ein Heuwagen. Ein Rad fehlt an der Seite zur Wand.' }),
      deko('futter', 39, 16.24, 1, { if: 'frei', show: 'frei', noGrass: true }), spr('wagon', 39, 15.3, { w: 5.2, d: .85, noGrass: true, if: 'frei', show: 'frei', say: 'Das Fuhrwerk des Guts. Jemand hat dem Pferd Heu hingelegt. Es hat nichts davon angerührt.' }),
      ...[[39.4, 21, 1], [41.2, 22.4, 2], [42, 21, 3], [42.2, 24.2, 4], [44.4, 23.4, 6], [40, 24.8, 7], [44, 26, 8], [41.4, 26.4, 5]].map(([x, z, v], k) => spr('sheep', x, z, { v, w: .9, d: .4, ...(k === 1 || k === 0 ? { say: 'Schafe. Sie grasen nicht. Alle sehen in dieselbe Richtung, zum Berg im Osten.' } : {}) })),
      { t: 'fence', x: 38.4, z: 17.2, w: 9, d: .1 }, { t: 'fence', x: 38.4, z: 28, w: 9, d: .1 },
      // Bäume im Dorf und am Bach
      ...[[8.9, 7.4, 1], [17.9, 19.6, 2], [9.4, 27.2, 3], [32.6, 26.2, 5]].map(([x, z, v]) => spr('appleTree', x, z, { v, w: .5, d: .3 })), spr('willow', 33.6, 28.4, { w: .7, d: .4 }), spr('willow', 38.7, 6.6, { w: .7, d: .4, solid: false }), spr('birch', 45, 7.4, { v: 2, w: .5, d: .3 }), spr('birch', 23.4, 25.6, { v: 3, w: .5, d: .3 }), spr('birch', 18.4, 9, { v: 1, w: .4, d: .3 }), spr('beech', .6, 17.8, { v: 3, w: .6, d: .4 }), spr('beech', 45.4, 28.9, { v: 2, w: .5, d: .3 }),
      ...[[34.4, 17.4], [37.4, 18.4], [34.5, 21], [38.1, 25.6], [34.9, 27.4], [34.4, 8.4], [37.9, 4.4], [35, 3.4]].map(([x, z], k) => deko('reeds', x, z, 1 + k)),
      ...[[.8, 11.7], [8.6, 11.3], [18, 6.9], [28.4, 7.1], [32, 8.8], [44.6, 11.5], [9.6, 15.6], [18.8, 20.7], [23.6, 21.2], [31.6, 16], [.7, 25.4], [18.6, 27.6], [45.2, 16.8]].map(([x, z], k) => deko(k % 4 === 3 ? 'rock' : 'shrub', x, z, 1 + k)),
      ...[[1.5, 28.4], [4, 28.9], [6.6, 28.3], [12, 28.6], [14.6, 28.2], [16.8, 29]].map(([x, z], k) => deko('sheaf', x, z, 1 + k % 4)), deko('candles3', 13.6, 4.2, 0, { shadow: false }), deko('candles3', 21, 6.75, 0, { shadow: false }),
      // Waldrand
      ...Array.from({ length: 34 }, (_, k) => deko('fir', -2.4 + k * 1.52 + (k * 7 % 5) * .12, -2.3 - (k * 3 % 4) * .3, 20 + k % 4, { far: true })).filter(o => Math.abs(o.x - 33.1) > 1.1),
      ...forest(51, [-1.6, .8, 3.2, 5.4, 7.9, 10.4, 12.7, 15.2, 17.6, 20, 22.6, 25, 27.4, 29.8, 36, 40.6, 43, 45.4, 47.6].map((x, k) => [x, -.2 - (k % 3) * .6]), { far: true }), ...[1.8, 6.4, 11.6, 16.4, 30.6, 35.4, 41.6, 44.2].map((x, k) => deko('shrub', x, .7, k + 1, { far: true })),
    ],
    seats: [{ id: 'bank_dorf', x: 7.6, z: 11.95, dir: 0, keyOff: .25, stand: [7.6, 12.5], standDir: 0, onSit: SITZEN }],
    lights: [...KERZEN.map(([x, z]) => [x, .25, z, 0xffb050, .55, 2, 1]), [13.8, .3, 4.2, 0xffb050, .5, 1.8, 1], [21.2, .3, 6.7, 0xffb050, .5, 1.8, 1], [33.7, .3, 14.9, 0xffb050, .5, 1.8, 1]],
    npc: [
      // Ankunft
      { id: HR, x: 24.6, z: 13.5, dir: 2, if: '!nacht1' }, { id: PA, x: 23.2, z: 14.3, dir: 2, if: '!nacht1' }, { id: OL, x: 23.6, z: 12.4, dir: 2, if: '!nacht1' }, { id: KV, x: 25, z: 12.2, dir: 2, if: '!nacht1' }, { id: MY, x: 22, z: 13, dir: 2, if: '!nacht1' }, { id: VA, x: 33.1, z: 15.4, dir: 3, if: '!nacht1' },
      // ab dem zweiten Tag
      { id: HR, key: 'hr2', x: 9.5, z: 12.5, dir: 0, if: tag2 }, { id: PA, key: 'pa2', x: 16.2, z: 21.7, dir: 0, if: tag2 }, { id: OL, key: 'ol2', x: 22.6, z: 15.6, dir: 0, if: tag2, wander: [[22.6, 15.6], [19.6, 15.8], [22.6, 15.6]], slow: .5 }, { id: KV, key: 'kv2', x: 30.2, z: 11.9, dir: 0, if: S => tag2(S) && S.time !== 'nachmittag' }, { id: MY, key: 'my2', x: 21.9, z: 7.2, dir: 0, if: tag2, wander: [[21.9, 7.2], [18.6, 7.4], [16.6, 5.6], [18.6, 7.4], [21.9, 7.2]], slow: .45 }, { id: VA, key: 'va2', x: 37.9, z: 15.9, dir: 2, if: tag2 },
      { id: OS, key: 'os2', x: 42.9, z: 12.7, dir: 3, if: day2 },
    ],
  };

  /* ---------- Gespräche ---------- */
  const T = G.TALK, alt = { ostrowski: T.ostrowski, vasyl: T.vasyl }, tal = S => G.ROOMS[S.room] && G.ROOMS[S.room].valley;
  const nth = (S, k, a) => a[(S.flags[k] = (S.flags[k] || 0) + 1) % a.length];
  T.ostrowski = S => {
    if (!tal(S)) return alt.ostrowski(S);
    if (!G.flag('nacht1')) return [[OS, S.room === 'talpforte' ? 'Durch das Tor, Herr Hollerer, und dann bergab.' : G.flag('frei') ? 'Über die Brücke, dann nach Osten. Der Wagen steht bereit.' : 'Hinunter zum Platz.']];
    if (S.companion === OS) return [[OS, nth(S, 'ot', ['Ich höre, Herr Hollerer.', 'Wohin?', 'Man sieht uns an.'])], { ask: [
      ['Nach der alten Frau fragen', [[ME, 'Die alte Frau, am ersten Abend. Was hat sie wirklich gesagt?'], [OS, 'Dass Sie willkommen sind.'], [ME, 'Sie hatte Angst.'], [OS, 'Sie ist neunundsiebzig. Sie hat vor allem Angst.']]],
      ['Warum küsst man mir die Hand?', [[ME, 'Man hält mich für den Erben.'], [OS, 'Man hält Sie für den Herrn.'], [ME, 'Dann sagen Sie den Leuten, dass das nicht stimmt.'], [OS, 'Das habe ich.']]],
      ['Allein weitergehen', [[ME, 'Ich gehe allein weiter.'], [OS, 'Wie Sie wünschen. Sie finden mich an der Straße zum Haus.'], [OS, 'Vor der Dunkelheit, Herr Hollerer.'], { companion: null }], true], ['Weiter', [], true]] }];
    return [[OS, nth(S, 'ow', ['Herr Hollerer. Soll ich Sie begleiten?', 'Sie werden mich brauchen. Hier spricht niemand Deutsch.'])], { ask: [['Mitkommen lassen', [[ME, 'Kommen Sie mit. Ich brauche Sie zum Übersetzen.'], [OS, 'Gewiss.'], { companion: OS }], true], ['Allein gehen', [[ME, 'Danke. Ich sehe mich allein um.'], [OS, 'Wie Sie meinen. Man wird Ihnen nichts sagen können.']], true]] }];
  };
  T.vasyl = S => !tal(S) ? alt.vasyl(S) : !G.flag('nacht1') ? [[I, S.room === 'dorf' ? 'Der junge Fuhrmann steht abseits. Zwischen ihm und den anderen ist Platz für drei Leute.' : 'Der junge Fuhrmann hält seine Mütze fest und sieht auf den Boden.']]
    : mit(S) ? [[VA, 'Пане… не ходіть уночі.', uk('Er wünscht Ihnen einen guten Tag.')], [I, 'Der junge Fuhrmann wird rot. Er sieht Ostrowski nicht an.']]
    : [[VA, 'Пане… не ходіть уночі.', uk()], [I, 'Er zeigt auf die Sonne, dann auf den Berg, und legt die Hand über die Augen. Dann schüttelt er den Kopf, dreimal, wie beim Klopfen am Tor.'], { set: 'vasyl_warnt' }];
  T.hryts = S => !G.flag('nacht1') ? [[HR, 'Дай Боже, пане.', uk('Er segnet Sie.')]]
    : [{ hut: [HR, 0] }, [I, 'Hryts nimmt den Hut ab, sobald er Sie sieht, und setzt ihn nicht mehr auf.'], [HR, 'Як спалося, пане? Ви нічого не чули?', uk('Er fragt, wie Sie geschlafen haben.')],
      { ask: [['„Gut“ sagen und nicken', [[I, mit(S) ? 'Ostrowski übersetzt. Hryts sieht erst ihn an, dann Sie, sehr lange.' : 'Sie nicken. Hryts atmet aus. Er nimmt Ihre Hand in seine beiden und lässt sie erst nach einer Weile los.']], true],
        ['Den Kopf schütteln', [[I, mit(S) ? 'Hryts will etwas sagen. Ostrowski räuspert sich.' : 'Hryts geht ins Haus und kommt mit einer Kerze zurück, einer ganzen, neuen. Er drückt sie Ihnen in die Hand und schließt Ihre Finger darum.'], ...(mit(S) ? [] : [{ set: 'kerze' }, [HR, 'Свічка.', uk()], { learn: [['Свічка', 'uk', 'Kerze']] }])], true]] }];
  T.paraska = S => !G.flag('nacht1') ? [[I, 'Sie sieht nur auf Ihre Hand mit dem Kerzenstumpf.']]
    : mit(S) ? [[PA, 'Добрий день, пане.', uk('Sie wünscht Ihnen einen guten Tag.')], [I, 'Mehr sagt sie nicht. Sie wartet, bis Ostrowski weitergeht.']]
    : [[I, 'Paraska sieht die Straße hinauf und hinunter. Dann führt sie Sie zu ihrer Tür und legt Ihre Hand auf das Kreuz.'], [PA, 'Хто кличе вночі, той не кличе. Він лиш вчиться говорити.', uk()], [I, 'Sie wartet, ob Sie verstanden haben. Dann legt sie den Finger auf Ihre Lippen.'], { set: 'paraska_allein' }, { note: { id: 'paraska', sec: 'Anmerkungen', name: 'Alte Frau in Hlyboke', note: 'Hat mir etwas mitgeteilt, das ihr wichtig war. „Хто кличе вночі, той не кличе. Він лиш вчиться говорити.“ Nach Gehör notiert. Übersetzen lassen, aber nicht von Ostrowski.' } }];
  T.olena = S => !G.flag('nacht1') ? [[I, 'Die junge Frau macht einen Knicks. Sie zittert.']]
    : [[OL, 'Беріть воду звідси, пане. З потоку не пийте.', uk('Sie bietet Ihnen Wasser an.')], ...(mit(S) ? [[I, 'Sie reicht Ihnen den Zinnbecher. Das Wasser schmeckt nach nichts.']] : [[I, 'Sie zeigt auf den Brunnen und nickt. Dann zeigt sie auf den Bach, zieht die Hand schnell zurück und schüttelt den Kopf.'], { learn: [['воду', 'uk', 'Wasser']] }]), { set: 'name:' + OL }];
  T.mychajlo = S => !G.flag('nacht1') ? [[I, 'Ein Mann in schwarzem Rock. Seine Lippen bewegen sich ohne Ton.']]
    : [[MY, 'Церква замкнена. До неділі.', uk('Die Kirche ist bis Sonntag geschlossen.')], ...(mit(S) ? [[ME, 'Ich möchte sie nur ansehen. Für das Gutachten.'], [OS, 'Пан хоче побачити церкву.', uk()], [MY, 'Пан? Чи ви?', uk('Er bittet um Geduld.')]] : [[I, 'Am Gürtel trägt er einen Schlüssel, so lang wie seine Hand. Er legt die Hand darüber, als er Ihren Blick bemerkt. Dann sieht er zum Friedhof und wieder zu Ihnen.']]), { set: 'name:' + MY }];
  T.kovalj = S => !G.flag('nacht1') ? [[I, 'Ein breiter Mann mit rußigen Unterarmen. Er sieht Ihnen als Einziger in die Augen.']]
    : [[KV, 'Все залізо йде на двері. На коней уже не стає.', uk('Er sagt, Eisen ist teuer geworden.')], ...(mit(S) ? [[ME, 'Fragen Sie ihn, wofür er so viele Riegel macht.'], [OS, 'Für Türen, Herr Hollerer.']] : [[I, 'Er hält einen Riegel hoch, so lang wie sein Unterarm. Er zeigt auf die Tür gegenüber, auf die nächste, auf die übernächste. Dann zeigt er auf Sie und sieht Sie fragend an.'], { ask: [['Nicken', [{ set: 'riegel' }, [I, 'Er drückt Ihnen den Riegel in die Hand. Er will kein Geld.']], true], ['Abwinken', [[I, 'Er zuckt mit den Schultern und hängt den Riegel zurück. An der Wand ist nur ein Haken frei.']], true]] }])];
})();
