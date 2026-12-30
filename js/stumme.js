'use strict';
/* Die übrigen Leute im Tal: vierundzwanzig Namenlose auf Feldern, Wegen, im Hof, im Wald und auf der Alm.
   Wer sie anspricht, bekommt eine kurze Geste, je nach Ort, Tageszeit und danach, ob sie in ihm den Herrn sehen. Acht sagen dazu einen Satz.
   Bei der Ankunft sagt niemand etwas. Am Stichtag und danach haben sie keine eigenen Gesten. */
(() => {
  const I = '', OS = 'ostrowski', IO = 'ioann', RO = G.ROOMS, T = G.TALK, F = G.flag, s = G.neuerSatz, abend = S => S.time === 'abend' || S.time === 'nacht', satz = t => [I, t];
  Object.assign(G.NAMES, { dorfw4: 'Frau an der Wäscheleine', dorfm5: 'Mann an der Mühle', bauer: 'Pflüger', aufseher: 'Aufseher', magd: 'Magd', gaertner: 'Gärtner', koehler: 'Köhler', watah: 'Senn' });

  /* ---------- Acht Sätze: was gesagt wird, was es heißt, was Ostrowski daraus macht, und was die Hände dazu tun, wenn niemand übersetzt ---------- */
  const SATZ = {
    dorfw4: ['До вечора знімаю. Бо вранці вони висять інакше.', 'Vor dem Abend nehme ich sie ab. Sonst hängen sie in der Früh anders.', 'Sie sagt, das Wetter hält.', 'Sie zeigt auf die Sonne, dann auf die Hemden. Sie dreht die flache Hand um, einmal hin und einmal her.'],
    dorfm5: ['Млин меле і без зерна, пане.', 'Die Mühle mahlt auch ohne Korn, Herr.', 'Er sagt, die Mühle wird bald repariert.', 'Er dreht die Hand im Kreis. Dann hält er sie Ihnen offen hin. Sie ist leer.'],
    bauer: ['Прямо не виходить. Воли йдуть самі.', 'Gerade geht es nicht. Die Ochsen gehen von selbst.', 'Er sagt, die Ochsen sind noch jung.', 'Er zieht mit dem Finger eine gerade Linie in die Luft. Am Ende biegt die Hand ab.'],
    aufseher: ['Я їх не підганяю. Вони самі не стають.', 'Ich treibe sie nicht an. Sie hören von selbst nicht auf.', 'Er sagt, die Leute sind heuer fleißig.', 'Er zeigt Ihnen seine Hände. Er trägt keine Peitsche und keinen Stock.'],
    magd: ['Щоранку замітаю двір. Слідів щоразу більше.', 'Jeden Morgen kehre ich den Hof. Es sind jedes Mal mehr Spuren.', 'Sie entschuldigt sich für den Staub.', 'Sie zeigt auf den Kies vor dem Portal. Dann geht sie mit zwei Fingern über ihre Hand.'],
    gaertner: ['Рівняю живопліт щодня. Рівним він не лишається.', 'Ich schneide die Hecke jeden Tag gerade. Gerade bleibt sie nicht.', 'Er sagt, heuer wächst alles gut.', 'Er hält die Schere waagrecht an die Hecke. Es geht sich an keiner Stelle aus.'],
    koehler: ['Гаснути не сміє. Як згасне, стане тихо.', 'Ausgehen darf es nicht. Wenn es ausgeht, wird es still.', 'Er sagt, die Kohle ist für das Haus.', 'Er legt die Hand an die Kruste des Meilers und dann an sein Ohr.'],
    watah: ['Двох не доїмо. То не наші вівці.', 'Zwei melken wir nicht. Das sind nicht unsere Schafe.', 'Er sagt, zwei Schafe sind krank.', 'Er hebt zwei Finger und zeigt auf die Herde. Auf welche Tiere, sieht man nicht.'],
  };
  for (const [o, wahr] of Object.values(SATZ)) s(o, wahr);

  /* ---------- Gesten nach Stelle. a: beim ersten Mal, k: danach, h: wenn das Tal ihn als Herrn ansieht, ab: am Abend und in der Nacht.
     hut: nimmt ihn bei h wirklich ab ---------- */
  const G1 = {
    // Dorf und Oberdorf
    'dorf dorfm1': { a: 'Der Mann geht langsamer, bis Sie vorbei sind.', k: 'Er tippt an den Hut.', h: 'Er bleibt stehen, nimmt den Hut ab und wartet, bis Sie weitergehen.', hut: 1 },
    'dorf dorfw4': { a: 'Sie zieht den Ärmel des mittleren Hemdes gerade und tritt dann zurück, damit Sie es sehen können.', k: 'Sie streicht über einen Saum. Es klappert leise.', h: 'Sie trocknet sich die Hände an der Schürze ab und macht einen Knicks.' },
    'dorf dorfm5': { a: 'Er steht mit dem Ohr an der Wand der Mühle. Als er Sie bemerkt, tritt er zurück.', k: 'Er horcht schon wieder.', h: 'Er rückt ein Stück, damit an der Wand Platz für Sie ist.' },
    'oberdorf dorfw2': { a: 'Sie stellt sich vor ihren Kohl, bis Sie vorbei sind.', k: 'Sie zählt ihre Kohlköpfe.', h: 'Sie zeigt auf den größten Kohlkopf, dann auf Sie. Sie nickt, als wäre es abgemacht.' },
    'oberdorf dorfm3': { a: 'Der Alte grüßt, bevor er sieht, wer es ist. Dann sieht er es und grüßt noch einmal, tiefer.', k: 'Er hebt zwei Finger an den Hut.', h: 'Er legt Ihnen kurz die Hand auf den Arm, wie man das Holz eines Baumes prüft, und nickt.' },
    // Nachts am Brunnen, wenn das Dorf wach ist
    'dorf n_m2': { a: 'Er steht mitten in der Nacht am Brunnen und wirkt nicht erschrocken. Er nickt Ihnen zu.', k: 'Er nickt noch einmal.' },
    'dorf n_w3': { a: 'Sie zeigt auf die Fenster ringsum. In jedem brennt Licht.', k: 'Sie sieht von einem Fenster zum nächsten.' },
    'dorf n_m4': { a: 'Er zeigt auf den Boden und legt die Hand ans Ohr. Zu hören ist nichts. Das scheint ihm zu gefallen.', k: 'Er horcht. Es ist noch immer nichts zu hören.' },
    // Felder
    'felder bauer': { a: 'Er hält die Ochsen an. Sie drehen die Köpfe zu Ihnen, mit verbundenen Augen.', k: 'Er hebt die Hand vom Pflug und legt sie gleich wieder hin.', h: 'Er hält die Ochsen an und verbeugt sich über den Pflug.', ab: 'Es ist fast dunkel. Er sieht die Furche nicht mehr, aber die Ochsen gehen weiter.' },
    'felder aufseher': { a: 'An seinen Stiefeln klebt als Einzigem keine Erde.', k: 'Er sieht wieder über das Feld.', h: 'Er knöpft sich den Rock zu, bevor Sie bei ihm sind.', ab: 'Er müsste längst heimgehen. Er sieht zu den anderen, und die gehen auch nicht.' },
    'felder dorfw1': { a: 'Sie klaubt weiter. Ihre Hände finden die Erdäpfel, ohne dass sie hinsieht.', k: 'Sie hebt den Korb an und stellt ihn eine Handbreit weiter wieder ab.', h: 'Sie reibt den schönsten Erdapfel an der Schürze blank und legt ihn obenauf.' },
    'felder baeuerin2': { a: 'Sie richtet sich halb auf, eine Hand im Kreuz. Dann bückt sie sich wieder.', k: 'Sie schüttelt den Kopf, ohne aufzusehen.', h: 'Sie richtet sich ganz auf. Man sieht, was es sie kostet.', ab: 'Sie tastet die Erde ab. Zum Sehen ist es zu dunkel.' },
    'felder dorfw3': { a: 'Sie sieht zuerst zum Aufseher und dann zu Ihnen.', k: 'Sie lächelt kurz in ihren Korb hinein.', h: 'Sie macht einen Knicks, mitten in der Furche.' },
    'felder bauer2': { a: 'Er lässt die Hand im Sätuch, bis Sie weitergehen.', k: 'Er wartet, die Faust voll Korn.', h: 'Er streut eine Handvoll vor Ihre Füße und sieht nach, wie sie liegt.', ab: 'Er sät im Dunkeln. An seinen Schritten hört man, dass er zählt.' },
    'felder dorfm2': { a: 'Er greift ins Tuch und hält Ihnen das Saatgut hin. Es ist trocken und sauber.', k: 'Er zeigt Ihnen noch einmal das Korn.', h: 'Er zieht die Mütze und behält sie in der Hand.', hut: 1 },
    'felder dorfw5': { a: 'Sie zieht den Knoten einer Garbe mit den Zähnen fest. Reden kann sie so nicht.', k: 'Sie klopft sich das Stroh von der Schürze.', h: 'Sie stellt die Garbe auf, dass sie gerade steht, und wartet auf ein Nicken.' },
    'felder dorfm4': { a: 'Er hat ein Kerbholz in der Hand. Als Sie näher kommen, legt er den Daumen über die letzte Kerbe.', k: 'Er steckt das Kerbholz in den Rock.', h: 'Er hält Ihnen das Kerbholz hin, damit Sie nachzählen können.' },
    // Schloss
    'schloss magd': { a: 'Sie macht einen Knicks und tritt vom Kies ins Gras.', k: 'Sie macht wieder einen Knicks, einen kleineren.', h: 'Sie macht einen Knicks und bleibt so, bis Sie vorbei sind.' },
    'schloss knecht': { a: 'Er stellt sich zwischen Sie und die Kutsche und wischt mit dem Ärmel über das Wappen.', k: 'Er haucht das Wappen an und wischt noch einmal.', h: 'Er macht Ihnen den Wagenschlag auf und wartet. Es ist nicht angespannt.', ab: 'Er schiebt einen Keil unter das Hinterrad der Kutsche. Dann einen zweiten.' },
    'schloss gaertner': { a: 'Er schneidet einen Zweig ab, tritt zurück und schüttelt den Kopf.', k: 'Er schneidet weiter.', h: 'Er nimmt den Hut ab. Mit der Schere in der Hand zeigt er auf die Hecke, als schuldete er Ihnen eine Erklärung.', hut: 1, ab: 'Er schneidet nach dem Gefühl. Das Licht reicht dafür nicht mehr.' },
    'h_kapelle magd': { a: 'Ihre Lippen bewegen sich, man hört nichts. Sie sieht zur Tür.', k: 'Sie betet weiter.', h: 'Sie rückt auf der Bank, bis neben ihr Platz ist.' },
    // Holzlager
    'lager h1': { a: 'Er schlägt zu, ohne hinzusehen. Weiter hinten fällt im selben Augenblick ein zweiter Schlag.', k: 'Er holt schon wieder aus.', h: 'Er wartet mit erhobener Axt, bis Sie zurückgetreten sind.' },
    'lager h2': { a: 'Er nickt Ihnen zwischen zwei Schlägen zu. Ein zweites Mal geht sich nicht aus.', k: 'Für ein Nicken ist keine Zeit.', h: 'Er nickt Ihnen zu, bei jedem Schlag einmal.' },
    'lager h3': { a: 'Er schiebt Sie mit dem Unterarm einen Schritt zurück. Dann spuckt er in die Hände.', k: 'Er zeigt auf den Boden neben Ihnen. Dort sollen Sie bleiben.', h: 'Er klopft Ihnen einen Span vom Ärmel.' },
    'lager h4': { a: 'Er zählt im Gehen halblaut vor sich hin und hebt die Hand, damit Sie ihn nicht unterbrechen.', k: 'Er zählt noch immer.', h: 'Er bleibt stehen, zeigt auf die Stämme und hält Ihnen neunzehn Finger hin, in zwei Portionen.' },
    'lager h5': { a: 'Er zieht die Säge herauf. Hinunter geht sie von allein.', k: 'Er sieht nicht in die Grube.', h: 'Er sieht von Ihnen zur Grube und wieder zu Ihnen, als könnten Sie etwas dazu sagen.' },
    'lager h6': { a: 'Er sieht Sie an und schlägt trotzdem im Takt weiter.', k: 'Er blinzelt bei jedem Schlag.', h: 'Er schlägt fester zu, solange Sie zusehen.' },
    'lager h7': { a: 'Er wischt sich mit dem Ärmel die Stirn. Der Ärmel ist trocken.', k: 'Er schlägt weiter.', h: 'Er dreht die Axt um und zeigt Ihnen die Schneide. Sie ist wie neu.' },
    'lager a1': { a: 'Als Sie ans Feuer treten, wird es still. Er sieht weiter in den Wald.', k: 'Er wartet, bis Sie gehen.', h: 'Er rückt, bis neben ihm ein Platz frei ist.' },
    'lager a2': { a: 'Er hält den Löffel in der Hand und isst nicht.', k: 'Die Suppe ist kalt geworden.', h: 'Er wischt seinen Löffel am Hemd ab und hält ihn Ihnen hin.' },
    'lager a3': { a: 'Er hat die Hände offen auf den Knien liegen. Die Finger sind noch um den Axtstiel gekrümmt.', k: 'Er versucht, die Finger gerade zu biegen.', h: 'Er versteckt die Hände unter den Armen, als er Ihren Blick bemerkt.' },
    'lager a4': { a: 'Er nickt Ihnen zu. Sein Fuß klopft auf den Boden, im selben Takt wie bei Tag die Äxte.', k: 'Der Fuß klopft weiter.', h: 'Er hält mit der Hand sein Knie fest, bis der Fuß Ruhe gibt.' },
    'lager koehler': { a: 'Er ist schwarz bis an die Augen. Zum Gruß hebt er die Hand, und die ist auch schwarz.', k: 'Er geht weiter um seine Meiler.', h: 'Er wischt sich das Gesicht ab, bevor er grüßt. Es wird davon nicht heller.', ab: 'Von seinem Gesicht sieht man nur die Augen. Sie sehen zum Meiler.' },
    // Alm
    'alm w1': { a: 'Er rührt weiter und grüßt mit dem Kinn.', k: 'Er rührt.', h: 'Er schöpft einen Becher Milch und stellt ihn vor Sie hin. Dann schiebt er ihn noch ein Stück näher.', ab: 'Er rührt noch immer, obwohl das Feuer schon klein ist.' },
    'alm j1': { a: 'Er legt den Finger an die Lippen und zeigt auf die Schafe. Sie schlafen nicht.', k: 'Er legt wieder den Finger an die Lippen.', h: 'Er geht einen Schritt zur Seite, damit die Herde Sie sieht.' },
    'alm j2': { a: 'Er steht mit dem Rücken zum Hang, auf dem die Schafe sind.', k: 'Er dreht sich nicht zum Hang um.', h: 'Er sieht zur Hütte, dann zu Ihnen, und wartet, dass Sie zuerst hineingehen.' },
    // Kirche am Abend
    'kirche dorfw1': { a: 'Sie rückt zur Seite, bis neben ihr ein Platz frei ist.', k: 'Der Platz neben ihr ist noch frei.' },
    'kirche dorfw2': { a: 'Die Alte hat die Faust geschlossen. Zwischen den Fingern kommt Wachs heraus.', k: 'Sie macht die Faust fester zu.' },
    'kirche dorfw3': { a: 'Sie hat die Augen offen. Die Frauen neben ihr haben sie zu.', k: 'Sie schließt schnell die Augen.' },
    'kirche dorfw4': { a: 'Sie sieht nach, ob hinter Ihnen die Tür zu ist.', k: 'Sie sieht wieder zur Tür.' },
    'kirche dorfw5': { a: 'In ihrem Haar hängt noch Stroh vom Feld. Sie steht ganz gerade.', k: 'Sie rührt sich nicht.' },
    'kirche dorfm1': { a: 'Er öffnet den Mund, als wollte er singen. Er singt nicht.', k: 'Er schließt den Mund.' },
    'kirche dorfm2': { a: 'Er schläft im Stehen. Er schwankt nicht einmal.', k: 'Er schläft weiter.' },
    'kirche dorfm3': { a: 'Der Alte nickt Ihnen zu und zeigt auf den Boden neben sich. Dort ist das Holz ganz glatt getreten.', k: 'Er zeigt noch einmal auf die Stelle.' },
    'kirche dorfm4': { a: 'Er bewegt die Finger einen nach dem anderen und fängt immer wieder von vorn an.', k: 'Er ist beim vierten Finger.' },
    'kirche dorfm5': { a: 'Er hat dem Mann vor ihm die Hand auf die Schulter gelegt.', k: 'Die Hand liegt noch dort.' },
  };
  const HERR_KIRCHE = { m: 'Er macht einen Schritt zurück. Jetzt ist vor ihm Platz für Sie, eine Reihe weiter vorn.', w: 'Sie senkt den Kopf, nicht zum Altar hin, sondern zu Ihnen.' };
  // Bei der Ankunft: Niemand spricht
  const STILL = {
    dorfw1: 'Sie tritt einen halben Schritt zurück. Die Frauen hinter ihr auch.', dorfw2: 'Die Alte hat die Hände unter der Schürze.', dorfw3: 'Sie sieht auf Ihre Mappe.', dorfw4: 'Sie hält sich ein Tuch vor den Mund.', dorfw5: 'Sie sieht zum Himmel. Es wird bald dunkel.',
    dorfm1: 'Er macht den Mund auf und sieht zu Hryts. Dann macht er ihn wieder zu.', dorfm2: 'Er tritt von einem Fuß auf den anderen.', dorfm3: 'Der Alte mustert Sie von den Schuhen aufwärts. Beim Gesicht hört er auf.', dorfm4: 'Er hat die Arme verschränkt und rührt sich nicht.', dorfm5: 'Er sieht an Ihnen vorbei zum Fuhrwerk, als müsste dort noch jemand sitzen.',
    bauer: 'Er hat den Hut tief in der Stirn. Man sieht nur, dass er schluckt.', bauer2: 'Er weicht Ihrem Blick aus. Der Mann neben ihm auch.', baeuerin2: 'Sie macht das Kreuzzeichen, klein und schnell, auf Höhe des Gürtels.',
  };

  const IDS = ['dorfw1', 'dorfw2', 'dorfw3', 'dorfw4', 'dorfw5', 'dorfm1', 'dorfm2', 'dorfm3', 'dorfm4', 'dorfm5', 'bauer', 'bauer2', 'baeuerin2', 'aufseher', 'magd', 'knecht', 'gaertner', 'holzknecht', 'holzknecht2', 'holzknecht3', 'holzknecht4', 'koehler', 'watah', 'juhas'];
  const frau = id => /^dorfw|^bae|^magd/.test(id), stelle = (S, n) => { const k = n.def.key; return G1[S.room + ' ' + k] ? S.room + ' ' + k : S.room + ' ' + n.id; };
  G.STUMME = { IDS, G1, SATZ, stelle };
  // Der Satz fällt beim ersten Mal, und wieder, sobald jemand dabei ist, dessen Fassung noch fehlt
  const neueFassung = (S, o) => { const e = (S.schrift || {})[o]; if (!e) return true; const c = S.companion; return c === IO ? !e.f.ioann : c === OS ? !e.f.ostrowski && !F('os_ertappt') || F('gestanden') && !e.f.spaeter && e.f.ostrowski !== G.SAETZE[o].wahr : false; };
  const antwort = (S, n) => {
    const id = n.id, w = frau(id) ? 'w' : 'm';
    if (!F('nacht1') && S.room === 'dorf') return [satz(STILL[id])];
    const st = stelle(S, n), g = G1[st]; if (!g) return [satz(w === 'w' ? 'Sie sieht zu Boden.' : 'Er nickt Ihnen zu.')];
    const kh = 'st:kirche:' + w, vorn = S.room === 'kirche' && G.mitHerrn(S) && (!S.flags[kh] || S.flags[kh] === n.id); if (vorn) S.flags[kh] = id; // In der Kirche macht ihm eine Frau und ein Mann den Anfang, die anderen bleiben bei sich
    const herr = G.mitHerrn(S) && (g.h || vorn && HERR_KIRCHE[w]), spaet = g.ab && abend(S), lage = 'st:' + st + (spaet ? ':ab' : '') + (herr ? ':h' : ''), zuerst = !S.flags[lage]; S.flags[lage] = 1;
    const hut = zuerst && herr && g.hut && !spaet, geste = satz(zuerst ? spaet ? g.ab : herr || g.a : g.k), q = S.room !== 'kirche' && S.room !== 'h_kapelle' && SATZ[id];
    if (!q || !neueFassung(S, q[0])) return hut ? [{ hut: [id, 0] }, geste, { hut: [id, 1] }] : [geste];
    const allein = S.companion !== OS && S.companion !== IO;
    return [...(hut ? [{ hut: [id, 0] }] : []), geste, [id, q[0], { lang: 'uk', trs: { ostrowski: q[2] } }], ...(allein ? [satz(q[3])] : []), ...(hut ? [{ hut: [id, 1] }] : [])];
  };
  for (const id of IDS) { if (T[id]) throw new Error('Spricht schon: ' + id); T[id] = antwort; }
  // Am Stichtag und danach spricht man sie nicht an
  G.schweigt = n => !!G.S.stich && IDS.includes(n.id);
  // In der Kirche dreht sich niemand um. Und wer am Abend in der Kapelle betet, steht nicht zugleich im Hof
  for (const n of RO.kirche.npc) if (IDS.includes(n.id)) n.starr = true;
  for (const n of RO.schloss.npc) if (n.id === 'magd') { const c = n.if; n.if = S => c(S) && S.time !== 'abend'; }
})();
