'use strict';
/* Die Handlung im fertigen Tal. Schritt 1: der zweite Tag im Schloss, Ostrowskis Rundgang, der Abendbrief und die Depeschen.
   Die Räume selbst stehen in den area_*-Dateien; hier kommen nur Szenen, Figuren und Gespräche dazu. */
(() => {
  const I = '', ME = 'me', OS = 'ostrowski', DI = 'diener', SM = 'stubenmagd', KO = 'koechin', RO = G.ROOMS, T = G.TALK;
  const uk = os => os ? { lang: 'uk', trs: { ostrowski: os } } : { lang: 'uk' }, F = G.flag;
  const tag = S => S.time !== 'nacht', dunkel = S => S.time === 'abend' || S.time === 'nacht', mit = S => S.companion === OS, satz = (...s) => s.map(q => [I, q]);
  Object.assign(G.NAMES, { diener: 'Diener', stubenmagd: 'Stubenmagd', koechin: 'Köchin' });
  const dazu = (raum, feld, ...neu) => { RO[raum][feld] = [...(RO[raum][feld] || []), ...neu]; };

  /* ---------- Der zweite Morgen: bis zum Frühstück bleibt Hollerer im Haus ---------- */
  const frueh = S => F('nacht1') && !F('rundgang'), wartet = () => F('os_saal') ? 'Im Speisesaal wartet man auf Sie.' : 'Unten wartet man auf Sie.';
  G.haltImHaus = S => frueh(S) && tag(S) && !RO[S.room].ext ? wartet() : null;
  { const p = RO.s_halle.doors[0], alt = p.no; p.if = S => tag(S) && !frueh(S); p.no = S => tag(S) ? satz(wartet()) : satz(alt); }

  // Gästezimmer: der Diener kommt an die Tür
  const DI_W = S => frueh(S) && F('weckt') && !F('geweckt');
  dazu('o_gast', 'npc', { id: DI, key: 'di_w', x: 1, z: 5, dir: 2, if: DI_W });
  dazu('o_gast', 'triggers', { id: 'wecken', if: S => frueh(S) && S.time === 'morgen', idle: .9, steps: [
    { sound: 'knock' }, { wait: 1 }, { set: 'weckt' }, { sound: 'door' }, { sync: true }, { walk: [DI, [[3, 5]]], speed: 1.1 }, { face: ['me', DI] },
    [DI, 'Пан управитель чекає внизу, вельможний пане.', uk()], [I, 'Er zeigt auf den Boden, dann auf Sie, und verbeugt sich.'],
    { walk: [DI, [[1, 5]]], speed: 1.3 }, { sound: 'door' }, { set: 'geweckt' }, { sync: true }] });

  // Halle: Ostrowski holt Hollerer ab
  dazu('s_halle', 'npc', { id: OS, key: 'os_h', x: 11, z: 6.7, dir: 3, tl: true, if: S => frueh(S) && !F('os_saal') && tag(S) });
  dazu('s_halle', 'triggers', { id: 'halle_os', if: S => frueh(S) && tag(S), zone: [0, 3.9, 18, 8], steps: S => [
    { face: ['me', OS] }, { face: [OS, 'me'] }, [OS, S.time === 'morgen' ? 'Guten Morgen, Herr Hollerer. Man hat für Sie gedeckt.' : 'Herr Hollerer. Man hat für Sie gedeckt.'],
    { walk: [OS, [[15, 6.7], [17.2, 6.7]]], speed: 1.8 }, { set: 'os_saal' }, { sync: true }] });

  /* ---------- Frühstück im Speisesaal ---------- */
  const PLATZ = 13.9, DANEBEN = 12.6, imSaal = S => frueh(S) && tag(S), gedeckt = S => tag(S) && S.time !== 'abend' && (frueh(S) || (S.flags.rundgang_tag === S.day && S.time === 'morgen'));
  const teller = (x, show) => ({ t: 'gedeck', x: 3.6, z: 4.6, w: 11.4, d: 2, y: .9, pl: [[x - 3.6, .45]], solid: false, show, keyZ: 6.61, shadow: false });
  dazu('s_speise', 'obj', teller(PLATZ, S => gedeckt(S) && !F('platz_neben')), teller(DANEBEN + .38, S => gedeckt(S) && F('platz_neben')));
  dazu('s_speise', 'npc', { id: OS, key: 'os_f', x: 16, z: 4.7, dir: 3, tl: true, if: imSaal }, { id: SM, key: 'sm_f', x: 12.2, z: 3.2, dir: 2, if: S => imSaal(S) && !F('magd_fort') });
  { const m = RO.s_salon.npc[0], c = m.if; m.if = S => c(S) && !frueh(S); }
  const FRAGEN = { id: 'fruehstueck', ask: [
    ['Nach den Schächten fragen', [[ME, 'In der Katastermappe sind am Osthang Schächte eingezeichnet. Auf Ihrem Zettel fehlen sie.'], [OS, 'Dort gibt es nichts zu schätzen.'], [ME, 'Das sehe ich mir selbst an.'], [OS, 'Gewiss, Herr Hollerer. Dann bei Tag.'], { set: 'schaechte_gefragt' }]],
    ['Nach der Abreise fragen', [[ME, 'Am sechsten Tag steht hier „Abreise“.'], [OS, 'Im Herbst wird die Straße schlecht.'], [ME, 'Es ist Anfang September.'], [OS, 'Sie wird hier früh schlecht.']]],
    ['Nach der Post fragen', [[ME, 'Ich muss dem Grafen jeden Abend schreiben. Wie kommt der Brief hinaus?'], [OS, 'Lassen Sie ihn auf dem Schreibtisch liegen. Vasyl fährt in der Früh nach Turzany.'], [ME, 'Und wer holt ihn aus meinem Zimmer?'], [OS, 'Jemand vom Haus.']]],
    ['Nach den vielen Stühlen fragen', [[ME, 'Vierzehn Stühle. Hat der alte Herr nicht allein gelebt?'], [OS, 'Das Haus hatte früher Gäste.'], [ME, 'Wann zuletzt?'], [OS, 'Vor meiner Zeit.']]],
    ['Aufstehen', [[ME, 'Dann fange ich mit dem Haus an.'], [OS, 'Soll ich Sie begleiten?'], { ask: [
      ['Mitkommen lassen', [[ME, 'Kommen Sie mit. Sie kennen die Räume.'], [OS, 'Gewiss.'], { stand: true }, { companion: OS }], true],
      ['Allein gehen', [[ME, 'Danke. Ich sehe mich allein um.'], [OS, 'Dann finden Sie mich im Dorf. Vor der Dunkelheit wird abgesperrt.'], { stand: true }, { walk: [OS, [[17.2, 5.6]]], speed: 1.8 }, { sync: true }], true]] }], true]] };
  G.FRUEHSTUECK_FRAGEN = FRAGEN.ask;
  const FRUEHSTUECK = [
    { face: [SM, 2] }, [SM, 'Пане, не сідайте там, де він сидів.', uk('Sie wünscht Ihnen einen guten Appetit.')], [ME, 'Sagen Sie ihr danke.'], [OS, 'Досить. Іди до кухні.', uk()],
    { walk: [SM, [[12.2, 3], [15.4, 3], [17.2, 5.6]]], speed: 1.9 }, { set: 'magd_fort' }, { sync: true },
    [ME, 'Wer hat hier gesessen?'], [OS, 'Der Herr des Hauses.'],
    { ask: [['Sitzen bleiben', [{ herr: 1 }, { set: 'platz_herr' }, [I, 'Ostrowski rückt Ihnen den Teller gerade.']], true],
      ['Einen Platz weiterrücken', [{ set: 'platz_neben' }, { pose: ['me', 'sit', DANEBEN, null, 0] }, [OS, 'Wie Sie wünschen.'], [I, 'Den leeren Stuhl lässt er stehen, wie er steht.']], true]] },
    [OS, 'Ich habe Ihnen einen Rundgang aufgeschrieben. Fünf Tage, dann ist alles geschätzt.'], { view: 'rundgang' }, [ME, 'Eine Zeile ist durchgestrichen.'], [OS, 'Ich habe mich verschrieben.'],
    { set: 'rundgang' }, { do: (S, api) => { S.flags.rundgang_tag = S.day; api.toast('Der Rundgang steht jetzt im Notizbuch (N).'); } }, FRAGEN];
  dazu('s_speise', 'seats', { id: 'fruehstueck', x: PLATZ, z: 4.1, dir: 0, keyOff: .4, reach: .5, stand: [PLATZ, 3.4], standDir: 1, if: imSaal, onSit: FRUEHSTUECK });

  /* ---------- Das Personal: kurze Sätze, die Ostrowski anders wiedergibt ---------- */
  T.diener = () => [[DI, 'Тихше, пане. Він ще спить.', uk('Er fragt, ob Sie etwas brauchen.')], [I, 'Er sieht beim Reden zu den Bildern hinauf.']];
  T.stubenmagd = S => S.room === 's_speise' ? frueh(S) ? [[I, 'Sie rückt den Stuhl zurecht und sieht dabei zum Turm.']] : [[SM, 'На скількох накривати, пане?', uk('Sie fragt, ob Ihnen warm genug ist.')]]
    : [[SM, 'Не знімайте полотна, пане. Там сидять.', uk('Sie bittet Sie, wegen des Staubs die Tücher liegen zu lassen.')]];
  T.koechin = () => [[KO, 'Чотирнадцять тарілок. Щовечора чотирнадцять.', uk('Sie fragt, ob Ihnen die Suppe schmeckt.')], [I, 'Sie sieht nicht vom Topf auf.']];

  /* ---------- Ostrowski: zuerst im Haus, dann im Dorf; wenn alles geschätzt ist, will er anspannen ---------- */
  { const n = RO.dorf.npc.find(q => q.key === 'os2'), c = n.if; n.if = S => c(S) && F('rundgang'); }
  const os = T.ostrowski;
  T.ostrowski = S => {
    if (S.room === 's_speise' && frueh(S)) return [[OS, 'Setzen Sie sich, Herr Hollerer. Es ist gedeckt.']];
    if (F('rundgang') && G.rundgangFertig() && !F('os_fertig')) return [[OS, 'Auf dem Zettel ist alles abgehakt, Herr Hollerer. Vasyl kann morgen anspannen.'], [ME, 'Ich bin noch nicht fertig.'], [OS, 'Was fehlt Ihnen noch?'],
      { ask: [['„Die durchgestrichene Zeile.“', [[ME, 'Die durchgestrichene Zeile.'], [I, 'Ostrowski faltet den Zettel zusammen und steckt ihn ein.'], { set: 'os_zeile' }], true], ['„Das sage ich Ihnen, wenn ich es weiß.“', [[ME, 'Das sage ich Ihnen, wenn ich es weiß.'], [OS, 'Wie Sie wünschen.']], true]] }, { set: 'os_fertig' }];
    return os(S);
  };

  /* ---------- Der Abendbrief ---------- */
  const GEHT = { if: S => mit(S), then: [{ if: S => G.abendOffen(S), then: [{ talk: 'abend' }], else: [[OS, 'Gute Nacht, Herr Hollerer.']] }, { walk: [OS, [[2.4, 5], [1, 5]]], speed: 1.9 }, { sound: 'door' }, { companion: null }] };
  const nimm = (id, offen) => [{ do: S => { S.entwurf.themen.push({ id, offen, text: G.wort(G.thema(id), offen ? 'offen' : 'mild') }); } }, { sound: 'feder' }, { talk: 'brief' }];
  // Zuerst steht zur Wahl, was heute war; was von früher noch offen ist, kommt über „Etwas anderes“
  T.brief = S => {
    const n = S.entwurf.themen.length, alle = G.themenOffen(S), heute = alle.filter(t => t.id === 'nichts' || G.heute(S, t)), je = 6; let ab = S.entwurf.ab || 0; if (ab >= alle.length) ab = 0;
    const wahl = ab ? alle.slice(ab, ab + je) : (heute.length ? heute : alle).slice(0, je), weiter = (ab + wahl.length) % alle.length;
    if (n >= 3 || (n && S.entwurf.themen[0].id === 'nichts') || !wahl.length) return [{ talk: 'brief_schluss' }];
    return [[I, ['„Hochgeborener Herr Graf!“ Auf den Bogen passen drei Dinge.', 'Zwei haben noch Platz.', 'Eines hat noch Platz.'][n]], { ask: [
      ...wahl.map(t => { const o = G.wort(t, 'offen'), m = t.mild && G.wort(t, 'mild'); return [t.kurz, m ? [{ ask: [[`„${o}“`, nimm(t.id, true), true], [`„${m}“`, nimm(t.id, false), true], ['Doch nicht davon', [{ talk: 'brief' }], true]] }] : nimm(t.id, true), true]; }),
      ...(alle.length > wahl.length ? [[ab || heute.length ? 'Etwas anderes' : 'Etwas von früher', [{ do: s => { s.entwurf.ab = weiter; } }, { talk: 'brief' }], true]] : []),
      ...(n ? [['Zum Schluss kommen', [{ talk: 'brief_schluss' }], true]] : [])] }];
  };
  T.brief_schluss = () => [{ ask: [
    [`Die Summe nennen: ${G.kronen(G.total())}`, [{ do: S => { S.entwurf.summe = G.total(); } }], true, () => G.total() > 0], ['Keine Zahl nennen', [{ do: S => { S.entwurf.summe = null; } }], true]] },
    { sound: 'feder' }, { view: 'abendbrief' }, { ask: [
      ['Den Brief verschließen', [{ do: S => { S.briefe.push(Object.assign({ tag: S.day }, S.entwurf, { ab: undefined })); S.entwurf = null; } }, { stand: true }, [I, 'Sie lassen den Brief auf dem Schreibtisch liegen.']], true],
      ['Einen neuen Bogen nehmen', [{ do: S => { S.entwurf = { themen: [], summe: null, orte: G.wege(S).orte.slice() }; } }, { talk: 'brief' }], true]] }];
  const SCHREIBEN = [GEHT, { do: S => { S.entwurf = { themen: [], summe: null, orte: G.wege(S).orte.slice() }; } }, { sit: 'schreibtisch' }, { talk: 'brief' }];
  { const g = RO.o_gast, tisch = g.obj.find(o => o.t === 'lesetisch'), alt = tisch.say, bett = g.obj.find(o => o.t === 'bedstead'), schlaf = bett.steps; delete tisch.say;
    const depesche = S => [{ do: q => { q.post = G.depesche(q); } }, { view: 'depesche' }, { do: q => { if (q.post) { if (q.post.kaeufer) q.flags.kaeufer = 1; else if (q.post.mahnung) q.flags.gemahnt = 1; else { q.post.gelesen = true; q.post.antwort = G.depeschenText(q, q.post); } } q.post = null; } }];
    tisch.steps = S => [...(G.depesche(S) ? depesche(S) : []), ...(!F('rundgang') || !dunkel(S) ? G.depesche(S) ? [] : satz(alt) : G.briefHeute(S) ? satz('Der Brief an den Grafen liegt verschlossen auf dem Tisch.') : [{ ask: [['Dem Grafen schreiben', SCHREIBEN, true], ['Später', [], true]] }])];
    bett.steps = S => { const s = schlaf(S); return dunkel(S) ? [GEHT, ...(F('rundgang') && !G.briefHeute(S) ? satz('Der Bogen auf dem Schreibtisch ist noch leer.') : []), ...s] : s; };
    g.obj.push({ t: 'sprite', s: 'briefzu', x: 5.1, z: 5.32, y: 1, w: .8, d: .1, solid: false, shadow: false, keyZ: 5.83, show: S => G.briefHeute(S) }, { t: 'sprite', s: 'depesche', x: 6.2, z: 5.32, y: 1, w: .8, d: .1, solid: false, shadow: false, keyZ: 5.84, show: S => !!G.depesche(S) });
    dazu('o_gast', 'seats', { id: 'schreibtisch', x: 5.55, z: 6.3, dir: 1, keyOff: .1, stand: [5.55, 7.2], standDir: 1, if: () => false }); }

  /* ---------- Was Ostrowski im Haus dazu sagt ---------- */
  const sagt = (raum, wo, wer) => { const o = [...(RO[raum].obj || []), ...(RO[raum].deco || [])].find(wo); if (!o) throw new Error('Kein Gegenstand für Ostrowski: ' + raum); o.comp = { ostrowski: wer }; };
  sagt('s_speise', o => o.t === 'turmbauch', [[ME, 'Wo ist die Tür zum Turm?'], [OS, 'Der Turm hat keine.']]);
  sagt('s_salon', o => o.art === 'spiegel', [[ME, 'Warum ist das Tuch festgebunden?'], [OS, 'Wegen der Zugluft.']]);
  sagt('s_kueche', o => o.s === 'muehlsteine', [[ME, 'Wozu gehören die Mühlsteine?'], [OS, 'Die Klappe schließt schlecht.']]);
  sagt('o_galerie', o => o.s === 'ahne' && o.v === 9, [[ME, 'Für wen ist der Rahmen?'], [OS, 'Der Tischler hat einen zu viel gemacht.']]);
  sagt('o_arbeit', o => o.t === 'schreibwerk', [[ME, 'Was zeichnet das Gerät auf?'], [OS, 'Das Wetter.'], [ME, 'Der Draht führt in den Boden.'], [OS, 'Der alte Herr hatte seine Eigenheiten.']]);
  sagt('o_schlaf', o => o.s === 'riegeltuer', [[ME, 'Wohin führt diese Tür?'], [OS, 'Auf einen Balkon. Er ist abgetragen worden.'], [ME, 'Und die fünf Riegel?'], [OS, 'Es war ein schöner Balkon.']]);
})();
