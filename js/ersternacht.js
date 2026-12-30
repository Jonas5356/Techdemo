'use strict';
/* Der erste Abend und die erste Nacht im Schloss. Ostrowski führt vom Ehrenhof bis ins Gästezimmer, alles andere bleibt zu.
   In der Nacht sitzt jemand an Hollerers Bett und geht, sobald er wach wird. Wer aufsteht, kann durch das dunkle Haus gehen; wer weiterschläft, versäumt nichts, was er nicht später erfahren kann.
   Es war Hafia (js/naechte.js): Der alte Herr hat geantwortet, als er gerufen wurde. Beim neuen sitzt sie. */
(() => {
  const I = '', ME = 'me', OS = 'ostrowski', VA = 'vasyl', DI = 'diener', SM = 'stubenmagd', KO = 'koechin', HF = 'hafia', RO = G.ROOMS, T = G.TALK, F = G.flag, uk = { lang: 'uk' }, satz = (...a) => a.map(q => [I, q]);
  const erst = () => F('e_ankunft') && !F('nacht1'), nacht = S => S.time === 'nacht', abends = S => erst() && !nacht(S), nachts = S => erst() && nacht(S), da = S => abends(S) && !F('e_allein');
  const dazu = (raum, feld, ...neu) => { RO[raum][feld] = [...(RO[raum][feld] || []), ...neu]; }, fn = c => typeof c === 'function' ? c : c === undefined ? () => true : typeof c === 'string' ? S => G.cond(c, S) : () => c;
  // wer sonst abends oder nachts hier steht, ist an diesem einen Tag noch nicht da
  const ohneErst = (raum, id) => { for (const n of RO[raum].npc) if (n.id === id) { const c = fn(n.if); n.if = S => c(S) && !erst(); } };
  const MORGEN_LICHT = [OS, 'Morgen, Herr Hollerer. Bei Licht.'], zu = [I, 'Die Tür ist abgesperrt.'];
  const sperr = (raum, to, wenn, no) => { const d = RO[raum].doors.find(q => q.to === to), c = fn(d.if), alt = d.no; d.if = S => c(S) && !wenn(S); d.no = S => wenn(S) ? no(S) : typeof alt === 'function' ? alt(S) : typeof alt === 'string' ? satz(alt) : alt || []; };
  const heuteZu = () => F('e_licht') ? [zu] : [zu, MORGEN_LICHT, { set: 'e_licht' }];

  /* ---------- Ankunft im Ehrenhof ---------- */
  ohneErst('schloss', 'magd');
  const WX = 15.1, WZ = 16.3;
  dazu('schloss', 'obj', { t: 'sprite', s: 'wagon', x: WX, z: WZ, w: 5.2, d: .85, solid: false, noGrass: true, tag: 'wagen', show: S => abends(S) && !F('e_wagen'), if: () => false });
  dazu('schloss', 'npc', { id: OS, key: 'e_os', x: 20.8, z: 17.3, dir: 1, tl: true, if: da }, { id: VA, key: 'e_va', x: WX + 2.75, z: WZ - .8, dir: 3, sit: true, keyOff: 1.6, starr: true, if: S => abends(S) && !F('e_wagen') },
    { id: DI, key: 'e_di', x: 26, z: 11.7, dir: 0, starr: true, if: abends }, { id: SM, key: 'e_sm', x: 30, z: 11.7, dir: 0, starr: true, if: abends }, { id: KO, key: 'e_ko', x: 31, z: 12, dir: 0, starr: true, if: abends });
  G.ERSTE_ANKUNFT = [21.9, 17.7, 1];
  dazu('schloss', 'triggers', { id: 'e_hof', if: abends, idle: .5, steps: [
    [VA, 'Но!', uk], { drive: ['wagen', -23, 0, 5.5, [VA]], nowait: true }, { wait: 1.6 }, { face: ['me', 3] }, [I, 'Vasyl hat gewendet, bevor Ihre Stiefel am Boden waren.'],
    { face: [OS, 'me'] }, { face: ['me', OS] }, [OS, 'Das Herrenhaus, Herr Hollerer.'], { face: ['me', 1] }, [ME, 'Es ist größer als auf dem Plan.'], [OS, 'Der Plan ist alt.'],
    { walk: [[OS, [[23.8, 14.4], [28.4, 13.1]]], ['me', [[23.2, 14.8], [27.2, 13.6]]]], speed: 2.3 }, { set: 'e_wagen' }, { hide: VA }, { face: ['me', 1] }, { face: [OS, 1] },
    [I, 'Vor dem Portal stehen drei Leute. Sie verbeugen sich und bleiben unten.'], [ME, 'Guten Abend.'], { wait: .7 }, { face: ['me', OS] }, { face: [OS, 'me'] }, [OS, 'Der Diener, die Stubenmagd, die Köchin.'], [ME, 'Drei Leute, für so ein Haus?'], [OS, 'Man ist es gewohnt.'],
    { walk: [OS, [[28, 11.2]]], speed: 1.6 }, { face: [OS, 1] }, { face: ['me', 1] }, { sound: 'click' }, { wait: .5 }, [I, 'Ostrowski sperrt auf. Den Schlüssel lässt er außen stecken.'],
    { walk: [OS, [[28, 10.5]]], speed: 1.5 }, { sound: 'door' }, { hide: OS }, { walk: ['me', [[28, 12], [28, 10.8]]], speed: 1.7 }, { go: ['s_halle', 9, 10.3, 1], quiet: true }] });

  /* ---------- Halle und Galerie: Ostrowski geht voraus ---------- */
  dazu('s_halle', 'npc', { id: OS, key: 'e_os_h', x: 9, z: 6.4, dir: 0, tl: true, if: S => da(S) && !F('e_oben') });
  dazu('s_halle', 'triggers', { id: 'e_halle', if: da, idle: .3, steps: [{ face: [OS, 'me'] }, [OS, 'Ihr Zimmer ist oben. Man hat eingeheizt.'], { walk: [OS, [[9, 4.6], [9, .9]]], speed: 1.9 }, { hide: OS }, { set: 'e_oben' }, { sync: true }] });
  { const p = RO.s_halle.doors[0], c = p.if, alt = p.no; p.if = S => c(S) && !erst(); p.no = S => abends(S) ? [[I, 'Das Portal ist schon wieder zu.']] : alt(S); }
  for (const to of ['s_salon', 's_speise', 's_gesinde', 's_kueche']) sperr('s_halle', to, abends, heuteZu);
  ohneErst('o_galerie', DI);
  dazu('o_galerie', 'npc', { id: OS, key: 'e_os_g', x: 19.4, z: 3.4, dir: 3, tl: true, if: da });
  dazu('o_galerie', 'triggers', { id: 'e_galerie', if: da, idle: .3, steps: [{ face: [OS, 'me'] }, [OS, 'Hier entlang. Die letzte Tür.'], { walk: [OS, [[20.4, 4.4], [34.7, 3.9]]], speed: 2.5, nowait: true }] },
    { id: 'e_schlag', if: S => nachts(S) && !F('e_klappe'), idle: .9, steps: [{ do: () => schlag(1) }, { wait: .9 }, [I, 'Unten im Haus schlägt etwas gegen Holz. Einmal.']] });
  sperr('o_galerie', 'o_arbeit', erst, S => nacht(S) ? [zu] : heuteZu()); sperr('o_galerie', 'd_boden', erst, S => nacht(S) ? [zu] : heuteZu());
  sperr('o_galerie', 's_halle', abends, () => [[OS, 'Ihr Zimmer ist am anderen Ende, Herr Hollerer.']]);

  /* ---------- Gästezimmer am Abend ---------- */
  const G1 = RO.o_gast;
  dazu('o_gast', 'npc', { id: OS, key: 'e_os_z', x: 3, z: 5.7, dir: 3, tl: true, if: da });
  dazu('o_gast', 'triggers', { id: 'e_zimmer', if: da, idle: .3, steps: [
    { walk: ['me', [[2.2, 4.4], [4.6, 4.2]]], speed: 1.6 }, { face: ['me', OS] }, { face: [OS, 'me'] }, [OS, 'Man hat Ihnen etwas hinaufgestellt. Ihr Koffer steht beim Bett.'], [ME, 'Wer schläft noch auf diesem Gang?'], [OS, 'Niemand, Herr Hollerer.'],
    [ME, 'Und Sie?'], [OS, 'Ich wohne im Dorf.'], [I, 'Er sieht an Ihnen vorbei zum Fenster.'], [OS, 'Gute Nacht, Herr Hollerer. Lassen Sie nachts das Fenster zu.'],
    { walk: [OS, [[1, 5]]], speed: 1.8 }, { sound: 'door' }, { do: S => { S.flags.e_allein = S.flags.abend_n = 1; } }, { sync: true }, { wait: 1.6 }, { sound: 'click' }, { wait: .5 }, { sound: 'click' }, [I, 'Unten dreht sich ein Schlüssel. Zweimal.']] });
  sperr('o_gast', 'o_galerie', abends, () => [[I, 'Auf dem Gang ist kein Licht mehr.']]);

  // Das Tablett auf dem Schreibtisch
  const tab = (v, show) => ({ t: 'sprite', s: 'tablett', v, x: 4.75, z: 5.32, y: 1, w: 1.7, d: .1, solid: false, shadow: false, show, if: () => false });
  G1.obj.push(tab(1, S => erst() && !F('e_suppe')), tab(2, S => erst() && F('e_suppe')));
  { const t = G1.obj.find(o => o.t === 'lesetisch'), alt = t.steps; t.steps = S => !erst() ? alt(S) : F('e_suppe') ? satz('Der Teller ist leer. Unter der Suppe ist eine Jagd aufgemalt. Man sieht nur die Hunde.') : nacht(S) ? satz('Die Suppe ist kalt. Vom Brot fehlt ein Stück.')
    : [[I, 'Suppe, Brot und ein Glas Wein.'], { ask: [['Essen', [{ sit: 'schreibtisch' }, { wait: 1.6 }, { set: 'e_suppe' }, [I, 'Die Suppe schmeckt nach Dill und Rauch.'], { stand: true }, [I, 'Auf den Boden des Tellers ist eine Jagd gemalt. Man sieht nur die Hunde.']], true], ['Stehen lassen', [], true]] }]; }

  // Das Fenster: offen oder zu. Am Morgen sieht man beides
  const spur = (s, x, w, y, show) => ({ t: 'sprite', s, x: x - w / 2, w, z: 0, d: .1, y, vorn: .02, solid: false, shadow: false, show, if: () => false }), tag2 = S => F('nacht1') && S.day === 2 && S.time !== 'abend' && !nacht(S);
  G1.obj.push(spur('fensterauf', 6.6, 2.4, 1, () => erst() && F('e_fenster')), spur('handspur', 6.86, 1.2, 1.66, S => tag2(S) && F('e_hand')), spur('nassbrett', 6.6, 1.9, -.12, S => tag2(S) && F('e_fenster')));
  { const w = G1.win[0], alt = w.steps, auf = [{ sound: 'creak' }, { set: 'e_fenster' }], schliessen = [{ do: S => { delete S.flags.e_fenster; } }, { sound: 'click' }];
    w.steps = S => {
      if (abends(S) && !da(S)) return F('e_fenster') ? [[I, 'Das Fenster steht offen. Man hört den Bach und sonst nichts.'], { ask: [['Das Fenster schließen', schliessen, true], ['Offen lassen', [], true]] }]
        : [[I, 'Unten geht Ostrowski mit der Laterne über den Hof. Er sieht sich nicht um.'], { ask: [['Das Fenster öffnen', [...auf, [I, 'Die Luft riecht nach nasser Erde. Es hat nicht geregnet.']], true], ['Zu lassen', [], true]] }];
      if (nachts(S)) return [...alt(S), ...(F('e_fenster') ? satz('Das Fenster steht noch offen.') : [])];
      if (tag2(S) && F('e_hand')) return satz('Auf der Scheibe ist eine Hand abgedrückt, vom Ballen bis zu den Fingerspitzen fast so lang wie Ihr Unterarm.', 'Sie wischen darüber. Der Abdruck ist außen.');
      if (tag2(S) && F('e_fenster')) return satz('Das Fenster ist geschlossen und verriegelt. Das Fensterbrett ist nass, der Kies unten trocken.');
      return alt(S); }; }

  /* ---------- Die Nacht ---------- */
  const schlag = v => { G.au.stein(); G.au.tief(.4 * v); };
  // Was er in dieser Nacht gesehen hat, zählt für Gespräch und Brief zum nächsten Tag (e_neu)
  const AUFWACHEN = [{ do: S => { if (!F('e_fenster')) S.flags.e_hand = 1; G.merke(S); G.sleep(); S.flags.nacht1 = 1; for (const q of Object.values(S.neu)) if (q[1] >= S.flags.e_neu) q[0] = S.day; } }, { sync: true },
    { pass: 1, um: (S, api) => { const p = G.player; p.x = 7.3; p.z = 4.6; api.face(p, 0); } }, [I, 'Es ist Morgen. Der Stuhl steht wieder am Schreibtisch.']];
  const ERSTE = [{ blende: (S, api) => { S.flags.e_neu = Object.keys(S.neu || {}).length; G.setTime('nacht'); const p = G.player; p.x = 8.1; p.z = 4.1; api.face(p, 3); api.sync(); } }, { sound: 'creak' }, { card: 'Mitten in der Nacht.\nEin Stuhl knarrt, wie wenn jemand aufsteht.' },
    { wait: .5 }, { sound: 'door' }, { wait: .9 }, [I, 'Auf dem Gang entfernen sich Schritte. Sie sind leise und haben es nicht eilig.'], { wait: .6 }, [I, 'Der Stuhl vom Schreibtisch steht neben Ihrem Bett.'], { ask: [['Weiterschlafen', AUFWACHEN, true], ['Aufstehen', [], true]] }];
  { const alt = G.schlafen; G.schlafen = S => erst() ? nacht(S) ? AUFWACHEN : ERSTE : alt(S); }
  // Der Stuhl steht jede Nacht dort, und jedes Mal war sie gerade erst weg
  { const st = G1.obj.find(o => o.s === 'saalstuhlseite'); delete st.say; st.steps = () => [[I, 'Der Stuhl steht neben dem Bett, dem Kissen zugewandt.'], [I, 'Der Sitz ist noch warm. Ein grauer Wollfaden ist daran hängen geblieben.'], { set: 'wollfaden' }];
    G1.obj.push({ t: 'sprite', s: 'wollfaden', x: 6.9, z: 2.7, w: .8, d: .5, y: .94, vorn: 3.12, solid: false, shadow: false, show: nacht, if: () => false }); }
  // Bibliothek und Keller bleiben auch in der Nacht zu
  sperr('s_salon', 's_biblio', nachts, () => [zu]);
  { const alt = G.betreten; G.betreten = (S, raum) => { alt(S, raum); if (nachts(S)) { if (raum === 's_speise') S.flags.e_tafel = 1; if (raum === 's_gesinde') S.flags.e_betten = 1; } }; }

  // Küche: Die Mühlsteine liegen einzeln auf der Klappe, damit sie rücken können
  const K = RO.s_kueche, falle = K.obj.find(o => o.t === 'falltuer'), FA = fn(falle.show);
  falle.show = S => FA(S) && !nachts(S);
  K.obj.push({ t: 'falltuer', leer: 1, x: 10.6, z: 3.6, w: 2.4, d: 1.7, keyZ: .03, low: true, shadow: false, solid: false, show: nachts, if: () => false }, { t: 'mahlsteine', x: 10.6, z: 3.6, w: 2.4, d: 1.7, keyZ: 3.8, shadow: false, sol: [[10.7, 3.7, 2.2, 1.2, nachts]], tag: 'mahl', show: nachts, if: () => false });
  const ruck = (dx, v) => [{ do: () => schlag(v) }, { drive: ['mahl', dx, -.13, .1] }, { drive: ['mahl', dx, .13, .12] }];
  dazu('s_halle', 'triggers', { id: 'e_schlag2', if: S => nachts(S) && !F('e_klappe'), idle: 1.4, steps: [{ do: () => schlag(1) }, { wait: .8 }, [I, 'Es kommt aus der Küche.']] });
  dazu('s_kueche', 'triggers', { id: 'e_klappe', if: nachts, zone: [6.4, 2, 9, 6.5], steps: [{ face: ['me', 2] }, { wait: .7 }, ...ruck(.04, 1), { wait: 1.5 }, ...ruck(.05, 1), { wait: .4 }, ...ruck(0, .6), { wait: 1.2 }, [I, 'Die Mühlsteine sind gerückt, einen Fingerbreit.'], { wait: .8 }, [I, 'Dann ist es still.'], { set: 'e_klappe' }] });

  /* ---------- Karte und Weggehen ---------- */
  { const alt = G.haltImHaus; G.haltImHaus = S => erst() ? nacht(S) ? 'Das Portal ist abgesperrt. Der Schlüssel steckt außen.' : 'Für heute sind Sie weit genug gereist.' : alt(S); }
  { const alt = T.ostrowski; T.ostrowski = S => da(S) ? [[OS, S.room === 's_halle' ? 'Hinauf, Herr Hollerer.' : 'Die letzte Tür, Herr Hollerer.']] : alt(S); }
  for (const id of [DI, SM, KO]) { const alt = T[id]; T[id] = S => abends(S) ? satz('Der Kopf bleibt gesenkt.') : alt(S); }

  /* ---------- Beim Frühstück: Ostrowski hat für alles eine Erklärung ---------- */
  G.FRUEHSTUECK_FRAGEN.splice(-1, 0,
    ['Nach dem Stuhl am Bett fragen', [[ME, 'In der Nacht ist mein Schreibtischstuhl neben dem Bett gestanden.'], [OS, 'Der Boden ist schief, Herr Hollerer. Die Stühle wandern.']], false, () => F('e_stand')],
    ['Nach der Tafel fragen', [[ME, 'Heute Nacht war hier für vierzehn gedeckt.'], [OS, 'Die Köchin deckt am Abend ein. Dann hat sie es in der Früh leichter.'], [ME, 'Und für wen räumt sie wieder ab?'], [OS, 'Für Sie, Herr Hollerer. Sie sollten Platz haben.']], false, () => F('e_tafel')],
    ['Nach den Mühlsteinen fragen', [[ME, 'In der Küche liegen zwei Mühlsteine auf der Falltür. In der Nacht haben sie sich bewegt.'], [OS, 'Das Holz arbeitet.'], [ME, 'Das sind vier Zentner.'], [OS, 'Es ist gutes Holz.']], false, () => F('e_klappe')],
    ['Nach den leeren Betten fragen', [[ME, 'In der Gesindestube hat niemand geschlafen.'], [OS, 'Man steht hier früh auf.'], [ME, 'Es war mitten in der Nacht.'], [OS, 'Sehr früh.']], false, () => F('e_betten')],
    ['Nach dem Fenster fragen', [[ME, 'Ich habe das Fenster offen gelassen. Jetzt ist es verriegelt.'], [OS, 'Man hat es gut mit Ihnen gemeint.'], [ME, 'Ich habe niemanden gehört.'], [OS, 'Das Personal ist angehalten, leise zu sein.']], false, () => F('e_fenster')],
    ['Nach dem Handabdruck fragen', [[ME, 'Auf meiner Fensterscheibe ist eine Hand abgedrückt. Von außen.'], [OS, 'Man hat die Scheiben für Sie geputzt.'], [ME, 'Im ersten Stock?'], [OS, 'Es gibt eine Leiter.']], false, () => F('e_hand') && F('e_handgesehen')]);
  { const w = G1.win[0], alt = w.steps; w.steps = S => tag2(S) && F('e_hand') ? [{ set: 'e_handgesehen' }, ...alt(S)] : alt(S); }
  ERSTE.splice(-1, 0, { set: 'e_stand' });

  /* ---------- Hafia: auf ihr Tuch zeigen ---------- */
  G.neuerSatz('Старий пан озвався. Біля тебе я сиджу.', 'Der alte Herr hat geantwortet. Bei dir sitze ich.');
  { const alt = T.hafia; T.hafia = S => { const st = alt(S), frage = st[st.length - 1]; if (F('wollfaden')) frage.ask.splice(-1, 0, ['Auf ihr Tuch zeigen', [[I, 'Ihr Kopftuch ist aus grauer Wolle. Am Rand hat sich ein Faden gelöst.'], { face: [HF, 'me'] }, [I, 'Sie legt Ihnen den Finger auf den Mund.'], [HF, 'Старий пан озвався. Біля тебе я сиджу.', uk], [I, 'Dann zeigt sie zur Treppe hinauf und legt die Wange auf die Hand.'], { set: 'hafia_stuhl' }], true]); return st; }; }
  G.neuesThema('stuhl', () => F('wollfaden'), 'Der Stuhl neben dem Bett', 'Nachts sitzt jemand an meinem Bett und geht, sobald ich aufwache.', 'Man kümmert sich hier sehr um den Gast.', 'KEIN TRINKGELD', [[ME, 'Nachts sitzt jemand auf dem Stuhl neben meinem Bett.'], [OS, 'Der Diener sagt, Sie schlafen gut.'], [ME, 'Woher weiß er das?'], [OS, 'Man hört es im Haus.']]);

  /* ---------- Der Raum unter dem Haus: Am zweiten Tag ist die Gittertür noch abgesperrt. Ab der zweiten Nacht hängt das Schloss offen am Haken ---------- */
  const offen = S => S.day > 2 || nacht(S), GI = v => ({ t: 'sprite', s: 'kellergitter', v, x: 21.8, z: 0, w: 1.4, d: .1, y: .16, vorn: .01, solid: false, shadow: false, show: S => offen(S) === (v === 'auf'), if: () => false });
  RO.k_keller.obj.push(GI('zu'), GI('auf'), { t: 'sprite', s: 'nichts', x: 23.5, z: .1, w: .7, d: .5, solid: false, shadow: false, if: offen, say: 'Das Schloss hängt offen an einem Haken.', comp: { ostrowski: [[ME, 'Sie haben den Schlüssel gefunden.'], [OS, 'Nein, Herr Hollerer.']] } });
  { const d = RO.k_keller.doors.find(q => q.to === 'k_tief'), mit = S => S.companion === OS; d.if = offen; d.no = S => [[I, 'Ein Gitter aus Schmiedeeisen. Das Schloss daran ist versperrt und frisch geölt.'], ...(mit(S) ? [[ME, 'Was ist dahinter?'], [OS, 'Die Fundamente. Den Schlüssel hatte der alte Herr. Wir suchen ihn noch.']] : [])]; }
})();
