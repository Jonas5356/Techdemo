'use strict';
/* Schritt 4, Teil 3: die Nächte. Solange das Tal keinen Herrn hat, klopft es von Tür zu Tür, jemand ruft Hollerers Namen und Olenas Kinder gehen nach Osten.
   Hat es einen, brennt im Dorf wieder Licht. Nachts geht Hafia durch das Schloss und sperrt zu. */
(() => {
  const I = '', ME = 'me', HF = 'hafia', OL = 'olena', IO = 'ioann', RO = G.ROOMS, T = G.TALK, F = G.flag, { spr } = G.VAL, s = G.neuerSatz, uk = { lang: 'uk' }, satz = (...a) => a.map(q => [I, q]);
  const nacht = S => S.time === 'nacht', tag = S => !nacht(S), herr = S => G.mitHerrn(S), unruhig = S => F('rundgang') && !herr(S), heute = (S, k) => S.flags[k] === S.day;
  Object.defineProperty(G.NAMES, HF, { enumerable: true, get: () => F('hafia_name') ? 'Hafia' : 'Alte Frau mit Schlüsseln' });
  s('Не стукай. Я чую.', 'Klopf nicht. Ich höre dich.'); s('Новий ще малий. Не руш його.', 'Der Neue ist noch klein. Rühr ihn nicht an.');
  s('Він тобі руки не подав.', 'Er hat dir die Hand nicht gegeben.'); s('Подав руку. Тепер спи.', 'Er hat die Hand gegeben. Schlaf jetzt.');
  s('Я сорок дев’ять років замикаю.', 'Ich sperre seit neunundvierzig Jahren zu.', { dazu: () => G.flag('io_1851') ? [[I, 'Ioann rechnet nicht nach.'], [IO, 'Sie hat uns damals aufgesperrt.']] : [[ME, 'Neunundvierzig Jahre?'], [IO, 'Sie wird es wissen.']] }); s('Теплий.', 'Warm.'); s('Гафія.', 'Hafia.');

  /* ---------- Schlafen: unruhige Nächte ---------- */
  const spaet = [{ if: S => !nacht(S), then: [{ pass: 'nacht' }] }], MORGEN = [{ do: () => G.sleep() }, { sync: true }, { pass: 1 }, [I, 'Es ist Morgen. Jemand hat frisches Wasser gebracht und den Stuhl an den Tisch zurückgestellt.']];
  const AUF = [{ ask: [['Weiterschlafen', MORGEN, true], ['Aufstehen', [], true]] }], fenster = [{ blende: (S, api) => { const p = G.player; p.x = 7; p.z = 1.75; api.face(p, 1); } }, { wait: .4 }];
  const klopft = [{ sound: 'knock' }, { wait: 1.2 }, [I, 'Etwas hat Sie geweckt. Draußen klopft es, weit weg.'], { sound: 'knock' }, { wait: 1 }, { set: 'n_klopfen' }, { ask: [
    ['Ans Fenster gehen', [...fenster, [I, 'Im Dorf ist kein Licht. Es klopft an einer Tür. Dann an der Tür daneben.'], { sound: 'knock' }, { wait: .9 }, [I, 'Niemand macht auf. Es klopft an der nächsten.']], true],
    ['Liegen bleiben', [{ sound: 'knock' }, { wait: 1 }, [I, 'Es klopft siebenmal, jedes Mal ein Stück näher. Dann ist es still.'], { wait: 1.2 }, { sound: 'knock' }, [I, 'Das war das Portal.']], true]] }];
  const stimme = [{ wait: .6 }, { sound: 'stimme' }, { wait: 1.4 }, [I, '„Hollerer.“'], [I, 'Jemand steht unter Ihrem Fenster. Er betont die falsche Silbe.'], { set: 'n_stimme' }, { ask: [
    ['Antworten', [[ME, 'Wer ist da?'], { wait: 1.2 }, { sound: 'stimme' }, [I, '„Wer ist da?“'], [I, 'Es ist Ihre Stimme.'], { set: 'geantwortet' }], true],
    ['Still bleiben', [{ wait: .8 }, { sound: 'stimme' }, [I, '„Hollerer.“'], { wait: .8 }, { sound: 'stimme' }, [I, '„Hollerer.“'], [I, 'Beim dritten Mal stimmt die Betonung.']], true]] }];
  const SPAETER = [
    S => F('geantwortet') ? [{ sound: 'stimme' }, { wait: 1 }, ...satz('Unter dem Fenster redet jemand mit Ihrer Stimme. Er übt die Namen der Dorfleute, einen nach dem anderen.')] : [{ sound: 'knock' }, { wait: 1 }, ...satz('Es klopft. Diesmal kommt es aus der Wand hinter dem Bett.')],
    () => [{ sound: 'creak' }, { wait: 1.2 }, ...satz('Auf der Galerie geht jemand. Vor jeder Tür bleibt er stehen.', 'Vor Ihrer am längsten.')],
    () => [{ wait: .8 }, ...fenster, ...satz('Im Hof steht jemand mit einer Laterne. Als Sie ans Glas treten, löscht er sie nicht aus. Er deckt sie nur zu.')]];
  G.schlafen = S => {
    if (!F('rundgang')) return MORGEN;
    if (herr(S)) return F('ruhig1') ? MORGEN : [...spaet, { set: 'ruhig1' }, ...fenster, [I, 'Sie sind aufgewacht, weil nichts klopft. Im Dorf brennt in jedem Fenster Licht.'], ...MORGEN];
    const k = S.flags.unruhe || 0; if (heute(S, 'geweckt_n')) return MORGEN;
    return [...spaet, { do: q => { q.flags.unruhe = k + 1; q.flags.geweckt_n = q.day; } }, ...(k === 0 ? klopft : k === 1 ? stimme : SPAETER[k % 3](S)), ...AUF]; };

  /* ---------- Das Dorf bei Nacht ---------- */
  const D = RO.dorf, dN = S => nacht(S) && F('rundgang');
  D.tuerklopf = { if: S => dN(S) && !herr(S), pts: [[4.6, 12], [12.6, 12], [28.6, 12], [40.6, 11], [4.6, 22], [14.6, 22], [27.5, 22]], r: 22 };
  const unterwegs = S => dN(S) && !herr(S) && !heute(S, 'kinder_heim'), WEG = [[33.4, 13.9], [44.3, 13.9]];
  const KIND = ['kindn1', 'kindn2', 'kindn3']; KIND.forEach((id, k) => { const [b, c] = WEG, p = [[b[0] + 1.2 + k * .9, b[1]], [c[0] - (2 - k) * .9, c[1]]].map(([x, z]) => [x, z + (k === 1 ? .22 : 0)]); D.npc.push({ id, key: 'n_' + id, x: p[0][0], z: p[0][1], dir: 2, if: unterwegs, wander: [p[1], p[0]], slow: 1, pause: 0, frei: true, starr: true }); });
  D.npc.push({ id: OL, key: 'ol_t', x: 27.5, z: 22.35, dir: 0, if: S => dN(S) && heute(S, 'olena_tuer') });
  const KIN = () => [[I, 'Das Kind hat die Augen offen. Es ist barfuß.'], { set: 'n_kinder' }, { ask: [
    ['Die drei an der Hand nehmen und umkehren', [[I, 'Die Hände sind eiskalt. Die drei gehen mit, aber sie gehen rückwärts.'], { pass: 15, um: (S, api) => { S.flags.kinder_heim = S.flags.olena_tuer = S.day; const p = G.player; p.x = 27.5; p.z = 23.4; api.face(p, 1); } }, { face: [OL, 'me'] }, [OL, 'Дякую, пане.', uk], [I, 'Sie zählt die Köpfe zweimal. Dann hört man zwei Riegel.'], { do: S => { delete S.flags.olena_tuer; S.flags.kinder_n = (S.flags.kinder_n || 0) + 1; } }, { sound: 'door' }, { sync: true }], true],
    ['Gehen lassen', [[I, 'Das Kind geht um Sie herum und schließt zu den anderen auf.'], { set: 'kinder_gelassen' }], true]] }];
  for (const id of KIND) T[id] = KIN;
  { const O = RO.h_olena, b = O.obj.find(o => o.t === 'kinderbett' && o.k === 2), alt = b.show, da = S => alt(S) && !unterwegs(S), fort = S => alt(S) && unterwegs(S), l = O.obj.push({ ...b, k: 0, show: fort, if: fort, sol: [[b.x, 2.8, 2.8, 1, fort]], say: 'Das Bett steht an der Ostwand. Es ist leer. Die Stricke sind nicht gerissen, sondern aufgeknotet.' }); b.show = b.if = da; b.sol = [[b.x, 2.8, 2.8, 1, da]]; void l; }
  // Mit Herrn: Licht in den Fenstern (js/render.js), Leute am Brunnen
  const wach = S => dN(S) && herr(S); D.npc.push({ id: 'dorfm2', key: 'n_m2', x: 21.6, z: 18.3, dir: 2, if: wach }, { id: 'dorfw3', key: 'n_w3', x: 24.6, z: 18.4, dir: 3, if: wach }, { id: 'dorfm4', key: 'n_m4', x: 22.1, z: 19.9, dir: 1, if: wach });
  D.obj.push(spr('laterneboden', 23.2, 18.9, { x: 22.9, w: .6, d: .3, show: wach, if: wach, say: 'Eine Laterne. Die Leute rücken zusammen, damit Sie auch im Licht stehen.' })); D.lights.push([23.2, .5, 18.9, 0xffb050, 1, 7, 1, 0, wach]);

  /* ---------- Hafia: sperrt jede Nacht zu und redet mit dem Haus ---------- */
  const H = S => nacht(S) && F('rundgang');
  RO.s_halle.npc = [...(RO.s_halle.npc || []), { id: HF, key: 'hf_h', x: 11.7, z: 8.6, dir: 0, starr: true, if: S => H(S) && !heute(S, 'klappe') }];
  RO.s_kueche.npc = [...(RO.s_kueche.npc || []), { id: HF, key: 'hf_k', x: 9.8, z: 5.6, dir: 2, starr: true, if: S => H(S) && heute(S, 'klappe') }];
  T.hafia = S => { const kueche = S.room === 's_kueche', erst = !F('hafia');
    const haus = () => [[I, 'Sie legt das Ohr an die Wand und hebt den Finger.'], [HF, F('mulde') ? 'Подав руку. Тепер спи.' : (G.S.flags.hafia_h || 0) % 2 ? 'Він тобі руки не подав.' : 'Новий ще малий. Не руш його.', uk], [I, 'Sie sagt es nicht zu Ihnen.'], { do: q => { q.flags.hafia_h = (q.flags.hafia_h || 0) + 1; } }];
    return [...(erst ? [[I, 'Eine alte Frau geht die Wand entlang. An ihrem Gürtel hängen Schlüssel, und keiner davon klirrt.'], [HF, 'Не стукай. Я чую.', uk], [I, 'Sie haben nicht geklopft. Sie hat Sie auch noch nicht bemerkt.'], { face: [HF, 'me'] }, [I, 'Sie nimmt Ihre Hand und dreht die Fläche nach oben.'], [HF, 'Теплий.', uk], { set: 'hafia' }] : [{ face: [HF, 'me'] }]),
      { ask: [
        ...(kueche || heute(S, 'portal') ? [] : [['Auf das Portal zeigen', [{ walk: [HF, [[9.6, 10.2]]], speed: 1.5 }, { face: [HF, 0] }, { sound: 'knock' }, { wait: 1 }, [I, 'Sie klopft dreimal. Draußen dreht jemand den Schlüssel um.'], { sound: 'click' }, { do: q => { q.flags.portal = q.day; } }, ...(F('hafia_49') ? [] : [[HF, 'Я сорок дев’ять років замикаю.', uk], { set: 'hafia_49' }]), [I, 'Sie lässt die Tür angelehnt.'], { walk: [HF, [[11.7, 8.6]]], speed: 1.5 }], true]]),
        ...(kueche ? [] : [['Auf die Küche zeigen', [[I, 'Sie sieht Ihre Hand noch einmal an. Dann geht sie voraus.'], { do: q => { q.flags.klappe = q.day; } }, { walk: [HF, [[12.6, 7], [16.6, 6.7]]], speed: 1.6 }, { sync: true }], true]]),
        ['An die Wand horchen', [...haus()], true], ...(F('hafia_name') ? [] : [['Auf sich zeigen: „Hollerer.“', [[ME, 'Hollerer.'], [I, 'Sie liest es Ihnen von den Lippen ab, zweimal. Dann zeigt sie auf sich.'], [HF, 'Гафія.', uk], { set: 'hafia_name' }], true]]), ['Weitergehen', [], true]] }]; };
  // Das Portal lässt sie in dieser Nacht offen, die Klappe in der Küche auch
  { const auf = S => heute(S, 'portal') && nacht(S), p = RO.s_halle.doors[0], a = p.if; p.if = S => a(S) || auf(S); const c = RO.schloss.doors.find(d => d.to === 's_halle'), b = c.if; c.if = S => (typeof b === 'function' ? b(S) : F(b)) || auf(S); }
  { const auf = S => heute(S, 'klappe') && nacht(S), K = RO.s_kueche, oder = (o, f) => { const a = o.show; o.show = o.if = f(a); }, d = K.doors.find(q => q.to === 'k_keller'), a = d.if; d.if = S => a(S) || auf(S); const z = RO.k_keller.doors.find(q => q.to === 's_kueche'), b = z.if; z.if = S => b(S) || auf(S);
    for (const o of K.obj) { if (o.t === 'klappeauf' || o.s === 'muehlsteine') oder(o, x => S => x(S) || auf(S)); if (o.t === 'falltuer') oder(o, x => S => x(S) && !auf(S)); } }

  /* ---------- Unter dem Haus: die neunte Mulde ---------- */
  { const k = RO.k_tief, m = k.obj.find(o => o.t === 'turmsteg'), alt = m.steps; k.pulsWenn = () => !F('mulde');
    m.steps = S => F('mulde') ? nacht(S) ? [{ view: 'haenden' }, ...satz('Ihre Hand passt noch immer. Die Mulde ist warm.')] : [{ view: 'haenden' }, ...satz('Neun Mulden. Die letzte ist auch bei Tag da.')] : nacht(S) && F('rundgang') ? [...alt(S), { ask: [['Die Hand hineinlegen', [{ sound: 'tief' }, { wait: 1.2 }, [I, 'Der Stein gibt ein wenig nach, wie Teig.'], { wait: .8 }, [I, 'Von der anderen Seite drückt etwas dagegen. Genau so fest wie Sie.'], { sound: 'tief' }, { wait: 1.6 }, { set: 'mulde' }, [I, 'Dann hört das Klopfen auf. Im ganzen Haus.']], true], ['Weitergehen', [], true]] }] : alt(S); }

  /* ---------- Der Dachboden: das Bildnis kommt voran, je mehr das Tal Hollerer als Herrn sieht ---------- */
  { const d = RO.d_boden, [a, b] = d.obj.filter(o => o.t === 'staffelei'), stufe = S => !F('rundgang') ? 0 : herr(S) ? 2 : G.herrschaft(S) >= 2 ? 1 : 0, z = (o, f) => { o.show = o.if = f; }; z(a, S => tag(S) && stufe(S) === 0); z(b, S => stufe(S) < 2 && (nacht(S) || stufe(S) === 1)); delete b.solid; const f = S => stufe(S) === 2; d.obj.push({ ...b, v: 12, view: 'bildnis3', show: f, if: f }); G.bildnisStufe = stufe; }

  /* ---------- Themen für Abend und Brief ---------- */
  const TH = G.neuesThema, OS = 'ostrowski';
  TH('klopfen', () => F('n_klopfen'), 'Das Klopfen in der Nacht', 'In der Nacht klopft es im Dorf an jede Tür. Niemand macht auf.', 'Das Haus ist nachts recht hellhörig.', 'VERMUTLICH DER WIND', () => F('gestanden') ? [[ME, 'In der Nacht klopft es im Dorf.'], [OS, 'Seit Juni. Vorher habe ich hier gut geschlafen.']] : [[ME, 'In der Nacht hat es im Dorf geklopft.'], [OS, 'Die Fensterläden, Herr Hollerer.'], [ME, 'Nacheinander, an jedem Haus?'], [OS, 'Der Wind geht hier auch nacheinander.']]);
  TH('stimme', () => F('n_stimme'), 'Die Stimme unter dem Fenster', 'Heute Nacht hat jemand unter meinem Fenster meinen Namen gerufen.', 'Ich schlafe noch unruhig.', 'NEHMEN SIE BALDRIAN', () => [[ME, 'Jemand hat in der Nacht meinen Namen gerufen.'], [OS, 'Haben Sie geantwortet?'], ...(F('geantwortet') ? [[ME, 'Ja.'], [I, 'Ostrowski geht zum Portal und prüft, ob es versperrt ist. Es ist versperrt.']] : [[ME, 'Nein.'], [OS, 'Dann bleiben Sie dabei.']])]);
  TH('kindernacht', () => F('n_kinder'), 'Die Kinder auf der Brücke', 'Drei Kinder gehen in der Nacht aus dem Dorf, barfuß und mit offenen Augen, immer nach Osten.', 'Die Kinder im Dorf schlafen schlecht.', 'DAS IST SACHE DER MUTTER', () => [[ME, 'Olenas Kinder waren heute Nacht auf der Brücke.'], [OS, 'Kinder schlafwandeln.'], [ME, 'Alle drei?'], [OS, F('gestanden') ? 'Seit Juni jede Nacht. Olena hat mich um einen Riegel gebeten. Ich habe ihr einen zweiten geschickt.' : 'Sie bindet sie an. Mehr kann man nicht tun.']]);
  TH('mulde', () => F('mulde'), 'Die Mulde im Stein', 'Unter dem Haus ist eine Mulde im Stein, die zu meiner Hand passt.', 'Der Keller ist tief und trocken.', 'KELLER MIT VERKAUFEN', () => [[ME, 'Ich war in der Nacht im Keller.'], [OS, 'Der alte Herr ist auch hinuntergegangen. Ich habe es für Aberglauben gehalten.'], [ME, 'Und jetzt?'], [OS, 'Jetzt gehen Sie.']]);
  TH('neuntes', S => F('view:bildnis3') || (F('view:bildnisn') && G.bildnisStufe(S) === 1), 'Das Bild auf der Staffelei', () => F('view:bildnis3') ? 'Auf dem Dachboden steht ein Bildnis von mir. Ich habe niemandem Modell gesessen.' : 'Auf dem Dachboden steht ein Bildnis. Es trägt meine Krawatte.', 'Auf dem Dachboden steht ein unfertiges Gemälde.', 'WAS IST DER MALER WERT', [[ME, 'Wer malt auf dem Dachboden?'], [OS, 'Niemand. Dort oben wohnt keiner.'], [ME, 'Die Farbe war frisch.'], [OS, 'Dann war ich heute noch nicht oben.'], [ME, 'Sie gehen dort hinauf?'], [OS, 'Nein.']]);
  TH('hafia', () => F('hafia'), 'Die alte Frau mit den Schlüsseln', 'Nachts sperrt eine alte Frau das Haus zu und redet mit den Wänden.', 'Das Personal ist auch nachts zuverlässig.', 'PERSONAL ABBAUEN', [[ME, 'Wer ist die alte Frau, die nachts zusperrt?'], [OS, 'Die Hafia. Sie hört nichts mehr. Sie redet nur.'], [ME, 'Mit wem?'], [OS, 'Mit dem Haus. Es widerspricht nicht.']]);
})();
