'use strict';
/* Schritt 4, Teil 4: ein Beweis genügt. Mit der Wegskizze oder der Quittung aus der Uhr spricht man Ostrowski am Abend an; am nächsten Tag erzählt er bei den Schächten, was 1891 war.
   Vom Pakt weiß er nichts. Danach übersetzt er, was gesagt wird, und aus Wien kommt die Nachricht vom Käufer. */
(() => {
  const I = '', ME = 'me', OS = 'ostrowski', IO = 'ioann', RO = G.ROOMS, T = G.TALK, F = G.flag, mit = S => S.companion === OS, hell = S => S.time !== 'abend' && S.time !== 'nacht';
  const treffen = S => F('os_beweis') && !F('gestanden') && S.day > S.flags.beweis_tag, dort = S => treffen(S) && hell(S), BEWEIS = ['skizze', 'quittung'];

  /* ---------- Der Beweis am Abend ---------- */
  G.neuesThema('quittung', () => F('quittung'), 'Die Quittung in der Uhr', 'Im Deckel einer alten Taschenuhr steckt eine Quittung über 400 Gulden, gezeichnet F. O.', 'Ich habe eine alte Taschenuhr gesehen.', 'WER IST F O', () => [{ talk: 'beweis_quittung' }], [[OS, 'Sie sammeln Uhren, Herr Hollerer?'], [ME, 'Nur eine.']]);
  G.thema('skizze').os = () => [{ talk: 'beweis_skizze' }];
  const kto = S => { const e = S.schrift && S.schrift['Kto im pokazał drogę?']; return e && e.f.ioann; };
  const beweis = quittung => S => { const mehr = [
      [quittung ? F('view:wegskizze') : F('quittung'), quittung ? [[ME, 'Die Wegskizze aus dem Stollen ist von derselben Hand.'], [OS, 'Ich habe mir Mühe gegeben damit.']] : [[ME, 'Und eine Quittung. 400 Gulden.'], [OS, 'Er wollte unbedingt eine Quittung.']]],
      [kto(S), [[ME, 'Der alte Herr hat gefragt, wer ihnen den Weg gezeigt hat.'], [OS, 'Mich hat er nicht gefragt.']]], [S.seen.st_holz, [[ME, 'Im Stollen stehen neun Koffer.'], [OS, 'Ich weiß, wie viele es sind.']]], [F('view:gesuch'), [[ME, 'Er hat jede Bohrung abgelehnt.'], [OS, 'Die Absagen habe ich geschrieben. Mit derselben Feder.']]]].filter(m => m[0]).slice(0, 2).flatMap(m => m[1]);
    return [[I, quittung ? 'Sie falten die Quittung auf. Darüber halten Sie seinen Zettel vom Rundgang.' : 'Sie falten die Skizze aus dem Stollen auf. Darüber halten Sie seinen Zettel vom Rundgang.'], { view: quittung ? 'vergleichq' : 'vergleich' }, [I, 'Ostrowski beugt sich nicht vor. Er sieht auf Ihre Hände.'], ...mehr, [OS, 'Wer weiß davon?'],
      { ask: [['„Niemand.“', [[ME, 'Niemand.'], [OS, 'Das hätten Sie nicht sagen sollen, Herr Hollerer. Zu keinem hier.']], true], ['„Morgen der Graf.“', [[ME, 'Morgen der Graf.'], [OS, 'Der Brief geht drei Tage. So lange kann ich warten.']], true], ['Nichts sagen', [[I, 'Die Uhr in der Halle schlägt nicht. Beide warten darauf.']], true]] },
      [OS, 'Nicht hier im Haus.'], [OS, 'Morgen. Bei den Schächten. Bei Tag.'], { do: s => { s.flags.os_beweis = 1; s.flags.beweis_tag = s.day; for (const b of BEWEIS) s.flags['os:' + b] = 1; } }]; };
  T.beweis_skizze = beweis(false); T.beweis_quittung = beweis(true);
  { const alt = G.gespraech; G.gespraech = S => { const a = alt(S).filter(t => !BEWEIS.includes(t.id) && !(F('gestanden') && t.id === 'uebersetzt')); return F('os_beweis') ? a : [...G.THEMEN.filter(t => BEWEIS.includes(t.id) && t.wenn(S)), ...a].slice(0, 5); };
    const frage = T.abend_frage; T.abend_frage = S => F('os_beweis') && S.flags.beweis_tag === S.day ? [] : frage(S);
    const abend = T.abend; T.abend = S => { const a = abend(S); if (treffen(S)) return [a[0], [OS, 'Ich habe bei den Schächten gewartet, Herr Hollerer.'], [ME, 'Heute ging es nicht.'], [OS, 'Dann morgen. Ich habe es nicht eilig.'], { talk: 'abend_frage' }];
      return F('gestanden') && !F('os_brief') ? [a[0], { set: 'os_brief' }, [OS, 'Vasyl nimmt Ihren Brief in der Früh mit. Ich lese ihn nicht mehr.'], [ME, 'Und die bisherigen?'], [OS, 'Sie schreiben sauber, Herr Hollerer.'], { talk: 'abend_frage' }] : a; }; }
  { const w = G.wort; G.wort = (t, art, S = G.S) => art === 'os' && F('gestanden') && EHR[t.id] ? EHR[t.id] : art === 'rueg' && F('gestanden') ? [] : w(t, art, S); for (const t of G.THEMEN) if (t.rueg) { const r = t.rueg; Object.defineProperty(t, 'rueg', { get: () => F('gestanden') ? null : r }); } }

  /* ---------- Bei den Schächten ---------- */
  const M = RO.minen; M.npc.push({ id: OS, key: 'os_m', x: 37.6, z: 16.6, dir: 0, tl: true, starr: true, if: S => dort(S) });
  M.triggers = [...(M.triggers || []), { id: 'os_wartet', taeglich: true, if: S => dort(S), idle: .7, steps: [[I, 'Beim Bohrturm steht Ostrowski und wartet. Er hat den Mantel bis oben zugeknöpft.']] }];
  for (const [raum, n] of Object.entries(RO).flatMap(([r, d]) => (d.npc || []).map(q => [r, q]))) if (raum === 'dorf' && n.id === OS && n.key === 'os2') { const c = n.if; n.if = S => c(S) && !treffen(S); }
  G.osSchaechte = S => S.room === 'minen' && dort(S); G.BAR.ostrowski = G.osSchaechte;
  const FRAGEN = { id: 'gestaendnis', ask: [
    ['„Warum neun Paar Stiefel?“', [[ME, 'Warum stehen dort neun Paar Stiefel?'], [OS, 'Ich habe gehofft, das sagen Sie mir.']], false, S => !!S.seen.st_holz],
    ['„Was haben Sie den Leuten in meinem Namen gesagt?“', [[ME, 'Was haben Sie den Leuten in meinem Namen gesagt?'], [OS, 'Was der alte Herr gesagt hätte. Es hat bisher jedes Mal gestimmt.']]],
    ['Ihm von 1851 erzählen', [[ME, '1851 sind vierzehn Menschen in diesen Berg gegangen. Vater Ioann war dabei.'], [OS, 'Das erzählt man den Kindern.'], [ME, 'Und neunundvierzig Jahre davor war es genauso.'], [I, 'Ostrowski zählt etwas an den Fingern ab. Er fängt noch einmal von vorn an.'], [OS, 'Das wäre heuer.'], [ME, 'Ja.'], [I, 'Er sieht zum Dorf hinunter. Dann knöpft er den Mantel zu, bis oben.'], { set: 'os_weiss' }], false, S => F('io_1851') && !F('os_weiss')],
    ['„Der Graf erfährt es.“', [[ME, 'Der Graf erfährt es.'], [OS, 'Schreiben Sie dazu, wie viel es war. Danach fragt er zuerst.'], { do: S => { S.flags.os_schuld = 'graf'; } }], true],
    ['„Das bleibt zwischen uns.“', [[ME, 'Das bleibt zwischen uns.'], { hut: [OS, 1] }, [I, 'Er setzt die Mütze auf. Sie sitzt schief, und er lässt sie so.'], { do: S => { S.flags.os_schuld = 'still'; } }], true],
    ['„Darüber muss ich nachdenken.“', [[ME, 'Darüber muss ich nachdenken.'], [OS, 'Neun Jahre, Herr Hollerer. Auf ein paar Tage kommt es nicht an.'], { do: S => { S.flags.os_schuld = 'offen'; } }], true]] };
  const GESTAENDNIS = S => [...(S.companion === IO ? [[OS, 'Er soll drüben warten.'], [IO, 'Ich setze mich in die Sonne.'], { do: s => { s.flags.io_wartet = s.day; } }, { companion: null }] : []),
    [I, 'Ostrowski steht mit dem Rücken zum Stollen. Die Mütze hält er in der Hand.'], { face: [OS, 'me'] }, [OS, 'Vierhundert Gulden.'], [ME, 'Wofür?'], [OS, 'Für eine Zeichnung. Neun Herren wollten über den Berg, ohne dass man sie im Dorf sieht.'],
    [OS, 'In Lemberg gab es eine Wohnung mit Gaslicht. Ich habe sie mir zweimal angesehen.'], [ME, 'Und dann?'], [OS, 'Dann war September, und ich habe von hier unten keinen Rauch mehr gesehen.'], [ME, 'Sie sind nachsehen gegangen.'], [OS, 'Einmal. Bis zu den Koffern.'],
    [I, 'Er zieht seine Uhr auf. Er zieht weiter, als sie schon voll ist. Etwas darin springt.'], { sound: 'click' }, { wait: .8 }, [OS, 'Am selben Abend hat mich der alte Herr gefragt, ob die Wege trocken sind. Ich habe gesagt: ja.'],
    [OS, 'Das Geld liegt noch im Schreibtisch. Gulden. Seit Neujahr rechnet man in Kronen.'], FRAGEN, [ME, 'Ab heute übersetzen Sie, was gesagt wird.'], [OS, 'Wort für Wort. Es wird Ihnen nicht gefallen.'], { do: s => { s.flags.gestanden = 1; s.flags.gestanden_tag = s.day; } },
    { note: { id: 'gestaendnis', sec: 'Anmerkungen', name: 'Aussage des Verwalters F. Ostrowski', note: 'Hat 1891 neun Ölsuchern gegen 400 Gulden den Weg ins Tal gezeichnet. Ihr Verschwinden nicht gemeldet.' } },
    { ask: [['Gemeinsam weitergehen', [{ companion: OS }], true], ['Allein weitergehen', [[OS, 'Sie finden mich an der Straße zum Haus.']], true]] }];
  // Im Gespräch danach: mitkommen, Mitschrift berichtigen
  const offen = S => G.schriften(S).filter(e => e.f.ostrowski && !G.SAETZE[e.o].stimmt && e.f.ostrowski !== G.SAETZE[e.o].wahr && e.f.spaeter !== G.SAETZE[e.o].wahr);
  { const alt = T.ostrowski; T.ostrowski = S => { if (G.osSchaechte(S)) return GESTAENDNIS(S); if (!F('gestanden') || !RO[S.room].valley || S.companion === IO) return alt(S); const n = offen(S).length;
      return [[OS, S.flags.gestanden_tag === S.day ? 'Herr Hollerer.' : ['Herr Hollerer. Heute hat noch niemand nach mir gefragt.', 'Man grüßt mich noch. Aus Gewohnheit.', 'Meine Uhr steht. Sagen Sie mir, wie spät es ist?'][S.day % 3]], { ask: [
        ...(n ? [['Die Mitschrift mit ihm durchgehen', [{ pass: 60, um: s => { for (const e of offen(s)) s.schrift[e.o].f.spaeter = G.SAETZE[e.o].wahr; } }, [I, n === 1 ? 'Ein Satz. Er liest ihn vor und sagt, was er heißt.' : `${n > 12 ? 'Mehr als ein Dutzend' : ['', '', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'][n]} Sätze. Er liest jeden vor und sagt, was er heißt. Beim letzten wird er leiser.`]], true]] : []),
        mit(S) ? ['Allein weitergehen', [[ME, 'Ich gehe allein weiter.'], [OS, 'Ist gut.'], { companion: null }], true] : ['Mitkommen lassen', [[ME, 'Kommen Sie mit.'], [OS, 'Wenn Sie das wollen.'], { companion: OS }], true], ['Weiter', [], true]] }]; }; }

  /* ---------- Abendgespräche, sobald er nichts mehr zu verbergen hat ---------- */
  const EHR = {
    zettel: [[ME, 'Was steht unter dem Strich auf Ihrem Zettel?'], [OS, 'Die Schächte.'], [ME, 'Warum haben Sie sie zuerst hingeschrieben?'], [OS, 'Weil ich der Reihe nach gegangen bin. Dann habe ich es gelesen.']],
    turm: [[ME, 'Wie kommt man in den Turm?'], [OS, 'Man kommt nicht hinein. Der alte Herr ist manchmal davorgestanden, mit der Hand auf dem Stein.']],
    bildnisse: [[ME, 'Die acht Herren in der Galerie sehen alle gleich aus.'], [OS, 'Den achten habe ich gekannt. Er hat nie jemandem Modell gesessen.']],
    gesuche: [[ME, 'Der alte Herr hat keine Bohrung bewilligt.'], [OS, 'Er hat immer nur ein Wort diktiert. Nach dem dritten Gesuch habe ich nicht mehr hinaufgehen müssen.']],
    schafzahl: [[ME, 'In der Nacht fehlen auf der Alm zwei Schafe.'], [OS, 'Danylo hat es mir im Juni gemeldet. Ich habe geschrieben, dass er trinkt.'], [ME, 'Trinkt er?'], [OS, 'Buttermilch.']],
    muster: [[ME, 'Um die Schächte sind die Bäume violett.'], [OS, 'Im ersten Jahr waren es drei. Ich habe sie umschneiden lassen.'], [ME, 'Und dann?'], [OS, 'Dann waren es elf.']],
    schaechte: [[ME, 'Ich war noch einmal bei den Schächten.'], [OS, 'Dann waren Sie öfter dort als ich.']],
    gepaeck: [[ME, 'Im Stollen stehen neun Koffer.'], [OS, 'Einen davon habe ich hinaufgetragen. Der Herr hat sich bedankt.']],
    mauer: [[ME, 'Hinter dem Stollen steht eine Mauer von 1655.'], [OS, 'So weit bin ich nicht gekommen.']],
    oel: [[ME, 'Unter dem Bohrturm steht Öl.'], [OS, 'Ja.'], [ME, 'Das ist alles?'], [OS, 'Ich habe es mir auch einmal anders vorgestellt.']],
    buch: [[ME, 'Im Wörterbuch sind Wörter durchgestrichen.'], [OS, 'Das war er. Rufen, antworten, wecken. Ich habe es für ein Steckenpferd gehalten.']],
    fahrgeld: [[ME, 'Fedir will fort.'], [OS, 'Im Frühjahr hat er mich gefragt, ob man in Wien Leute wie ihn nimmt. Ich habe nein gesagt.'], [ME, 'Warum?'], [OS, 'Neunzehn Bäume am Tag, Herr Hollerer. Man rechnet.']],
  };
  G.neuesThema('gestaendnis', () => F('gestanden'), 'Was Ostrowski getan hat', 'Ostrowski hat 1891 neun Ölsuchern den Weg ins Tal verkauft. Keiner kam zurück.', 'Mit Ostrowski habe ich mich ausgesprochen.', 'OSTROWSKI BLEIBT BIS ZUM VERKAUF');

  /* ---------- Die Depesche vom Käufer. Sie setzt keine Frist ---------- */
  { const alt = G.depesche, text = G.depeschenText; G.depesche = S => F('gestanden') && !F('kaeufer') && S.day > S.flags.gestanden_tag ? { kaeufer: true } : alt(S);
    G.depeschenText = (S, b) => b.kaeufer ? ['KAEUFER GEFUNDEN', 'OELGESELLSCHAFT AUS TRIEST', 'HERREN KOMMEN SELBST', 'STOLLEN BIS DAHIN OFFEN HALTEN'] : text(S, b); }
  G.neuesThema('kaeufer', () => F('kaeufer'), 'Die Käufer aus Triest', 'Ich rate von dem Verkauf ab. Hier ist schon einmal gebohrt worden.', 'Die Herren aus Triest werden erwartet.', 'RAT NICHT VERLANGT', [[ME, 'Der Graf hat einen Käufer. Eine Ölgesellschaft aus Triest.'], [OS, 'Wie viele Herren kommen?'], [ME, 'Das steht nicht da.'], [OS, 'Beim letzten Mal war es auch nicht wichtig.']]);
})();
