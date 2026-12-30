'use strict';
/* Der Auftrag: Posten des Gutachtens, Ostrowskis Rundgang, Themen der Abendbriefe und die Antworten aus Wien. Nur Daten und Abfragen, keine Szenen. */
(() => {
  // Posten, die beim Untersuchen ins Gutachten kommen. val: null heißt: lässt sich nicht schätzen
  const P = (sec, name, val, note) => ({ sec, name, val, note });
  G.POSTEN = {
    schloss: P('Gebäude', 'Herrenhaus Hlyboke', 62000, 'Zwei Geschosse und Dachboden, über dem Portal die Jahreszahl 1667. Etliche Fenster nur aufgemalt, Putz schadhaft. 62.000 Kronen.'),
    hof: P('Gebäude', 'Stallungen mit Kutsche', 5400, 'Platz für zwanzig Pferde, belegt ist eine Box. Dazu eine Reisekutsche, Polster verdorben. 5.400 Kronen.'),
    turm: P('Gebäude', 'Turm im Herrenhaus', null, 'Steht zur Hälfte im Speisesaal. Keine Tür gefunden, keine Fuge im Stein. Nicht schätzbar.'),
    muehle: P('Gebäude', 'Mühle an der Tycha', 4800, 'Einstöckiger Blockbau mit unterschlächtigem Rad, ein Mahlgang. Rad in Ordnung, seit Längerem nicht gemahlen. 4.800 Kronen.'),
    tenne: P('Gebäude', 'Tenne des Guts', 1900, 'Gefüllt bis unter das Dach. Kerbhölzer für dreiundzwanzig Höfe. 1.900 Kronen.'),
    aecker: P('Grund und Boden', 'Äcker', 37800, 'Grenzstein KK 51 steht zweimal, drei Schritte auseinander. Fläche daher vorerst nach der Mappe: 210 Joch zu 180 Kronen.'),
    wald: P('Grund und Boden', 'Fichtenwald', null, 'Dreitausend Joch, nach Angabe des Herrn Grafen. Jahresringe gezählt: 112, an jedem Stumpf. Bestand noch nicht schätzbar.'),
    alm: P('Grund und Boden', 'Alm mit Hütte', 3600, 'Hochweide, neunzig Joch zu 40 Kronen, bewirtschaftet.'),
    silber: P('Bewegliches', 'Tafelsilber', 3200, 'Für vierzig Personen, vollständig und geputzt. 3.200 Kronen nach Gewicht.'),
    buecher: P('Bewegliches', 'Bibliothek', 1400, 'Rund zweitausend Bände in Leder. 1.400 Kronen.'),
    salon: P('Bewegliches', 'Einrichtung des Salons', 900, 'Flügel, Harfe und Sitzmöbel, alles unter Tüchern. 900 Kronen.'),
    bilder: P('Bewegliches', 'Gemälde der Galerie', 1100, 'Acht Bildnisse, fünf Jagdstücke, ein leerer Rahmen. Maler unbekannt. 1.100 Kronen.'),
    holzstapel: P('Bewegliches', 'Geschlagenes Holz', 360, 'Geschälte Fichten, etwa vierzig Festmeter. Nach dem Preis in Turzany 360 Kronen.'),
    schafe: P('Bewegliches', 'Schafe', 350, 'Fünfundzwanzig Tiere, darunter ein Widder. 14 Kronen das Stück.'),
    schafen: P('Bewegliches', 'Schafe', 322, 'Dreiundzwanzig Tiere, darunter ein Widder. 14 Kronen das Stück.'), // nachts gezählt
    mahlgang: P('Bewegliches', 'Mahlstein', 60, 'Die Rillen sind geschlossene Ringe, das Mehl käme nirgends heraus. Als Stein 60 Kronen.'),
  };
  G.posten = (k, id) => Object.assign({ id: id || k }, G.POSTEN[k]);

  // Der Rundgang nach Ostrowskis Zettel
  G.RUNDGANG = [
    { id: 'haus', name: 'Das Haus', was: ['schloss', 'hof', 'silber', 'salon', 'buecher', 'bilder'] },
    { id: 'felder', name: 'Die Felder', was: ['aecker', 'tenne'] },
    { id: 'wald', name: 'Der Wald', was: ['wald', 'holzstapel'] },
    { id: 'alm', name: 'Die Alm', was: ['alm', 'schafe'] },
    { id: 'muehle', name: 'Die Mühle', was: ['muehle', 'mahlgang'] },
  ];
  G.hat = id => G.S.notes.some(n => n.id === id);
  G.erledigt = r => r.was.every(G.hat);
  G.rundgangFertig = () => G.RUNDGANG.every(G.erledigt);
  // Zusatz zur Meldung, wenn mit diesem Posten ein Punkt des Rundgangs abgeschlossen ist
  G.abgehakt = id => { const r = G.flag('rundgang') && G.RUNDGANG.find(q => q.was.includes(id)); return r && G.erledigt(r) ? `. ${r.name}: abgehakt` : ''; };

  // Posten nachträglich ändern, etwa nach einer Vermessung
  G.aendern = (id, neu) => { const n = G.S.notes.find(q => q.id === id); if (n) Object.assign(n, neu); else G.note(Object.assign(G.posten(id), neu)); };

  // Tagwerk: wo Hollerer heute war (in der Reihenfolge der Wege) und wann er was zum ersten Mal gesehen hat
  const ORT = { dorf: 'im Dorf', oberdorf: 'im Oberdorf', felder: 'auf den Feldern', lager: 'im Wald', alm: 'auf der Alm', klause: 'bei der Klause', minen: 'bei den Schächten', schloss: 'im Haus', pforte: 'am Tor des Tals' };
  G.wege = S => { if (!S.wege || S.wege.tag !== S.day) S.wege = { tag: S.day, orte: [], raeume: {} }; return S.wege; };
  G.betreten = (S, raum) => { const w = G.wege(S), o = G.ROOMS[raum] && G.ROOMS[raum].valley; w.raeume[raum] = 1; if (o) w.orte = w.orte.filter(q => q !== o).concat(o); G.merke(S); };
  G.merke = S => { S.neu = S.neu || {}; for (const t of G.THEMEN) if (t.id !== 'nichts' && !S.neu[t.id] && t.wenn(S)) S.neu[t.id] = [S.day, Object.keys(S.neu).length]; };
  const draussen = S => G.wege(S).orte.filter(o => o !== 'schloss');
  G.zuletzt = S => { const d = draussen(S); return d[d.length - 1] || 'schloss'; };

  // Themen für Abendgespräch und Abendbrief: offen geschrieben, vorsichtig geschrieben, Antwort des Grafen auf die offene Fassung.
  // os: was Ostrowski dazu sagt, wenn man ihn darauf anspricht. rueg: was er sagt, wenn es offen im Brief gestanden ist, ohne dass man es ihm erzählt hat
  const ME = 'me', OS = 'ostrowski', war = r => S => !!S.seen[r], sah = v => () => G.flag('view:' + v), T = (id, wenn, kurz, offen, mild, antwort, os, rueg) => ({ id, wenn, kurz, offen, mild, antwort, os, rueg });
  // Zwei Themen zur selben Sache: das jüngere löst das ältere ab, solange über das ältere noch nichts gesagt oder geschrieben ist
  const erledigt = G.themaErledigt = (S, id) => S.briefe.some(b => b.themen.some(t => t.id === id));
  G.THEMEN = [
    // Das Haus
    T('platz', S => S.flags.rundgang_tag, 'Der Platz am Tisch', 'Man hält mich hier für den neuen Herrn.', 'Die Leute sind höflich und zuvorkommend.', 'LASSEN SIE DIE LEUTE DABEI WENN ES DIE ARBEIT ERLEICHTERT', [[ME, 'Man hat mich heute früh auf den Platz des Hausherrn gesetzt.'], [OS, 'Es war der einzige, der gedeckt war.'], [ME, 'Und wer hat gedeckt?'], [OS, 'Das Mädchen. Sie deckt immer dort.']]),
    T('zettel', S => S.flags.rundgang_tag, 'Ostrowskis Zettel', 'Auf Ostrowskis Zettel ist eine Zeile unleserlich gemacht.', 'Ostrowski hat mir einen Rundgang vorbereitet.', 'WAS STAND IN DER ZEILE', [[ME, 'Was steht unter dem Strich auf Ihrem Zettel?'], [OS, 'Ein Schreibfehler.'], [ME, 'Er ist so lang wie „Die Schächte“.'], [OS, 'Dann war es ein langer Schreibfehler.']], [[OS, 'Der Zettel war für Sie gedacht, Herr Hollerer. Nicht für Wien.']]),
    T('turm', () => G.hat('turm'), 'Der Turm im Speisesaal', 'In das Haus ist ein Turm eingebaut, der keine Tür hat.', 'Das Haus hat einen alten Turm.', 'TUERME HEBEN DEN PREIS', [[ME, 'Wie kommt man in den Turm?'], [OS, 'Gar nicht. Man geht um ihn herum.'], [ME, 'Und Ihr alter Herr?'], [OS, 'Der auch.']]),
    T('bildnisse', war('o_galerie'), 'Die Bildnisse', 'In der Galerie hängen acht Herren mit demselben Gesicht. Der neunte Rahmen ist leer.', 'Die Galerie zeigt die früheren Herren.', 'FAMILIENAEHNLICHKEIT IST KEIN MANGEL', [[ME, 'Die acht Herren in der Galerie sehen alle gleich aus.'], [OS, 'Es ist eine alte Familie.'], [ME, 'Der Graf sieht anders aus.'], [OS, 'Der Graf ist auch nie hier gewesen.']]),
    T('gesuche', sah('gesuch'), 'Die Gesuche', 'Ihr Großonkel hat jedes Ansuchen um eine Bohrung abgelehnt, immer mit demselben Wort.', 'Im Arbeitszimmer liegt der Schriftverkehr geordnet.', 'ALSO GIBT ES INTERESSENTEN NAMEN MELDEN', S => [[ME, 'Der alte Herr hat keine einzige Bohrung bewilligt.'], [OS, 'Nein. Darin war er eigen.'], ...(S.seen.minen ? [[ME, 'Am Osthang steht trotzdem ein Bohrturm.'], [OS, 'Man hat ihn nicht gefragt.']] : [[ME, 'Hat er gesagt, warum?'], [OS, 'Er hat Nein gesagt. Das hat ihm genügt.']])], [[OS, 'Die Gesuche im Arbeitszimmer sind abgelegt, Herr Hollerer. Erledigt.']]),
    T('boden', war('d_boden'), 'Der Dachboden', 'Ihr Großonkel hat zuletzt auf dem Dachboden geschlafen, auf Stroh, neben einem Fernrohr.', 'Der Dachboden ist trocken.', 'ZUSTAND DER BALKEN ANGEBEN', [[ME, 'Wer hat auf dem Dachboden geschlafen?'], [OS, 'Der alte Herr. Unten war es ihm zu laut.'], [ME, 'Er hat allein gelebt.'], [OS, 'Ja.']]),
    T('keller', () => G.flag('view:haende') || G.flag('view:haenden'), 'Die Hände im Keller', 'Unter dem Haus sind Abdrücke von Händen in der Mauer.', 'Der Keller ist geräumig.', 'VERMUTLICH STEINMETZE', [[ME, 'Wer hat die Hände in die Mauer unter dem Haus gedrückt?'], [OS, 'Sie waren im Keller?'], [ME, 'Die Klappe war offen.'], [OS, 'Am Abend wird sie zugemacht. Das hat der alte Herr so eingeführt.']]),
    T('kapelle', war('h_kapelle'), 'Die Kapelle', 'In der Schlosskapelle stehen die Bänke mit dem Rücken zum Altar.', 'Zum Haus gehört eine Kapelle mit Orgel.', 'ORGEL GESONDERT ANBIETEN', [[ME, 'Die Bänke in der Kapelle stehen verkehrt.'], [OS, 'Man wollte die Tür im Auge behalten.'], [ME, 'Weswegen?'], [OS, 'Es zieht herein.']]),
    // Dorf und Oberdorf
    T('dorf', S => !!(S.neu && S.neu.dorf) || (S.flags.rundgang_tag && G.wege(S).raeume.dorf), 'Das Dorf', 'Am Abend sperren sich die Leute im Dorf ein, jeder hinter einen schweren Riegel.', 'Das Dorf ist sauber und still.', 'STILLE IST KEIN SCHADEN WEITER', [[ME, 'Im Dorf wartet man auf etwas von mir.'], [OS, 'Auf eine Rede, vermutlich.'], [ME, 'Dann sagen Sie ihnen, wer ich bin.'], [OS, 'Das wissen sie, Herr Hollerer.']]),
    T('brote', war('h_hryts'), 'Die Brote des Ältesten', 'Der Dorfälteste hebt neun Brote auf. Das letzte hat er mir bei der Ankunft hingehalten.', 'Der Dorfälteste führt ein ordentliches Haus.', 'BROT IST KEIN VERMOEGEN', [[ME, 'Der Dorfälteste hebt das Brot von meiner Ankunft auf.'], [OS, 'Brot wirft man hier nicht weg.'], [ME, 'Daneben liegen acht andere.'], [OS, 'Sparsame Leute.']]),
    T('noten', war('h_kantor'), 'Das Haus des Kantors', 'Der Kantor hat allen Glocken Wolle um die Klöppel gebunden. Im Dorf singt niemand.', 'Der Kantor besitzt ein altes Chorbuch.', 'RUHIGE LAGE IST EIN VORZUG', [[ME, 'Warum bindet der Kantor Wolle um seine Glocken?'], [OS, 'Der alte Herr war geräuschempfindlich.'], [ME, 'Er ist tot.'], [OS, 'Man gewöhnt sich an die Ruhe.']]),
    T('webtuch', sah('webtuch'), 'Das Tuch auf dem Webstuhl', 'Eine alte Frau webt, was nachts vor ihrem Fenster steht. Auf dem letzten Bild trägt es meinen Hut.', 'Die Frauen im Dorf weben schöne Tücher.', 'HAUSINDUSTRIE ERWAEHNEN', [[ME, 'Eine alte Frau hat meinen Hut in ihr Tuch gewebt.'], [OS, 'Paraska. Sie sieht schlecht.'], [ME, 'Den Hut hat sie gut getroffen.'], [OS, 'Fremde Hüte sieht man hier selten.']]),
    T('kinder', war('h_olena'), 'Die stummen Kinder', 'Drei Kinder im Dorf sprechen nicht. Ihre Mutter bindet nachts das Bett an.', 'Im Dorf gibt es Kinder.', 'GIBT ES EINE SCHULE', [[ME, 'Im Dorf gibt es drei Kinder, die nicht sprechen.'], [OS, 'Olenas Kinder. Sie sind schüchtern.'], [ME, 'Das Bett ist an einen Pflock gebunden.'], [OS, 'Der Boden ist schief.']]),
    T('riegel', war('schmiede'), 'Die Riegel des Schmieds', 'Der Schmied macht nur noch Riegel. Auf einem ist mein Hut eingezeichnet.', 'Die Schmiede ist gut beschäftigt.', 'EISENPREIS ANGEBEN', [[ME, 'Beim Schmied hängt ein Riegel mit einem Hut darauf.'], [OS, 'Für Ihre Zimmertür. Eine Aufmerksamkeit.'], [ME, 'Wogegen?'], [OS, 'Gegen das Klappern.']]),
    T('mahlen', () => G.hat('mahlgang'), 'Die Mühle', 'Das Mühlrad dreht sich, aber es treibt nichts an.', 'Die Mühle steht zurzeit still.', 'KOSTEN DER REPARATUR ANGEBEN', [[ME, 'In der Mühle fehlt ein Zwischenstück. Sie kann nicht mahlen.'], [OS, 'Der Müller weiß Bescheid.'], [ME, 'Ich habe keinen Müller gesehen.'], [OS, 'Er kommt spät.']]),
    T('gaeste', sah('fremdenbuch'), 'Das Fremdenbuch', 'In der alten Schenke fehlt bei fünf Gästen der Tag der Abreise.', 'Die Schenke ist verfallen.', 'EIN FREMDENBUCH IST KEIN INVENTAR', S => [[ME, 'Ich war in der alten Schenke.'], [OS, 'Das Dach ist nicht sicher.' + (S.flags.os_schenke ? ' Ich hatte Sie gebeten.' : '')], [ME, 'Im Oktober 1851 sind fünf Gäste nicht abgereist.'], [OS, 'Da war ich noch nicht hier.']], [[OS, 'In die Schenke geht man nicht, Herr Hollerer. Wegen des Dachs.']]),
    T('kirche', () => G.flag('view:gericht') || G.flag('view:fluesterer'), 'Die Bilder in der Kirche', 'In der Kirche ist ein Dämon gemalt, so genau wie nach dem Leben.', 'Die Kirche ist innen reich bemalt.', 'KIRCHENKUNST NICHT SCHAETZEN', [[ME, 'Wer hat die großen Tafeln in der Kirche gemalt?'], [OS, 'Der Kirchenmaler.'], [ME, 'Die Heiligen sind von einer anderen Hand.'], [OS, 'Für die Heiligen hatte er kein Modell.']]),
    T('grenzstein', war('oberdorf'), 'Der Grenzstein im Oberdorf', 'Im Oberdorf hat jemand einen Grenzstein versetzt. Zwei Nachbarn erwarten, dass ich entscheide.', 'Über der Kirche stehen noch zehn Höfe.', 'GRENZEN NACH DER MAPPE', [[ME, 'Im Oberdorf stehen zwei vor einem Grenzstein und warten.'], [OS, 'Auf den Herrn. Er hat solche Sachen entschieden.'], [ME, 'Und jetzt?'], [OS, 'Jetzt warten sie.']]),
    T('figuren', sah('figuren'), 'Stepans Figuren', 'Ein alter Mann schnitzt Figuren, vierzehn in jeder Reihe. In der letzten fehlen noch fünf.', 'Im Oberdorf wird geschnitzt.', 'SPIELZEUG FUEHRT ZU NICHTS', [[ME, 'Im Oberdorf schnitzt ein alter Mann Figuren, vierzehn in jeder Reihe.'], [OS, 'Stepan. Die Winter sind lang.'], [ME, 'An der letzten Reihe arbeitet er noch.'], [OS, 'Er wird sie wohl nicht fertig bekommen.']]),
    // Felder
    T('felder', war('felder'), 'Die Arbeit auf den Feldern', 'Auf den Feldern arbeitet das halbe Dorf für das Haus, und niemand wird dafür bezahlt.', 'Die Felder sind in Ordnung.', 'DAS IST SACHE DER BEHOERDE NICHT DES GUTACHTENS', [[ME, 'Die Leute auf den Feldern arbeiten ohne Lohn.'], [OS, 'Sie arbeiten für das Haus.'], [ME, 'Und was bekommen sie dafür?'], [OS, 'Es hat sich niemand beschwert.']]),
    T('vermessung', S => !!(S.mess && S.mess.quer), 'Die Vermessung', S => `Ich habe den Acker nachgemessen. Quer ist er um ${S.mess.quer[1] * 10 - 150} Klafter länger als in der Mappe.`, 'Ich habe die Äcker nachgemessen.', 'MEHR LAND IST MEHR WERT WEITERMESSEN', S => [[ME, `Quer über den Acker sind es ${S.mess.quer[0] * 10} Klafter. In der Mappe stehen hundertfünfzig.`], [OS, 'Eine alte Kette dehnt sich.'], [ME, 'An den Rändern stimmt sie.'], [OS, 'Dann nehmen Sie die Ränder, Herr Hollerer.']]),
    // Wald und Klause
    T('holzer', war('lager'), 'Die Holzfäller', 'Die Holzfäller schlagen alle im selben Takt, auch wenn sie einander nicht sehen.', 'Im Wald wird fleißig gearbeitet.', 'FLEISS IST ERFREULICH', [[ME, 'Die Holzfäller schlagen alle zugleich zu.'], [OS, 'Eingespielte Leute.'], [ME, 'Sie stehen hundert Schritte auseinander.'], [OS, 'Sehr eingespielt.']]),
    T('ringe', () => G.hat('wald'), 'Die Jahresringe', 'Jede Fichte hat einhundertzwölf Ringe. Ich habe nachgezählt.', 'Der Wald ist gleichmäßig gewachsen.', 'GLEICHMAESSIGER WUCHS IST EIN VORZUG', [[ME, 'Die gefällten Bäume sind alle gleich alt.'], [OS, 'Man wird sie zugleich gepflanzt haben.'], [ME, 'Dreitausend Joch?'], [OS, 'Es waren mehr Leute hier, früher.']]),
    T('klause', S => G.flag('zelle_haken') || !!S.seen.zelle, 'Die Haken an der Zelle', 'An der Zelle des Einsiedlers sitzen die Haken für den Balken außen.', 'Oberhalb der Felder lebt ein Einsiedler.', 'ZAHLT ER PACHT', [[ME, 'Der Einsiedler hat seinen Riegel außen an der Tür.'], [OS, 'Er will es so.'], [ME, 'Wer schließt hinter ihm zu?'], [OS, 'Mit dem Mann reden Sie besser nicht, Herr Hollerer. Er ist wirr.']]),
    // Alm
    T('schafe', war('alm'), 'Die Schafe', 'Die Schafe stehen in Reihen und sehen alle zum selben Berg.', 'Die Alm ist bewirtschaftet.', 'SCHAFE INTERESSIEREN KEINEN KAEUFER', [[ME, 'Die Schafe auf der Alm stehen in Reihen.'], [OS, 'Der Wind kommt von dort.'], [ME, 'Es war windstill.'], [OS, 'Dann kommt er noch.']]),
    T('schafzahl', () => G.flag('schafe25') && G.flag('schafe23'), 'Die Zahl der Schafe', 'Bei Tag sind es fünfundzwanzig Schafe, in der Nacht dreiundzwanzig. In der Früh sind wieder alle da.', 'Die Herde ist gezählt.', 'WELCHE ZAHL GILT', [[ME, 'In der Nacht fehlen auf der Alm zwei Schafe.'], [OS, 'Der Hirte ist ein Trinker.'], [ME, 'Ich habe selbst gezählt.'], [OS, 'In der Nacht zählt man keine Schafe, Herr Hollerer.']]),
    T('muster', sah('furchenbild'), 'Das Bild der Furchen', 'Von der Alm aus sieht man, dass alle Furchen Ringe bilden. Um die Schächte läuft ein zweiter Kreis.', 'Von der Alm aus hat man einen schönen Blick.', 'WAS LIEGT IN DER MITTE', [[ME, 'Die Äcker sind in Ringen gepflügt. Man sieht es von der Alm.'], [OS, 'Der Pflug geht, wo der Boden ihn lässt.'], [ME, 'Und die violetten Bäume um die Schächte?'], [OS, 'Rost, Herr Hollerer. Eine Baumkrankheit.']], [[OS, 'Sie zeichnen, höre ich. Von der Alm aus.'], [ME, 'Von wem hören Sie das?'], [OS, 'Man sieht dort oben jeden.']]),
    // Schächte und Stollen
    T('schaechte', war('minen'), 'Die Schächte', 'Am Osthang ist gebohrt worden. Der Boden ist dort eingebrochen.', 'Am Osthang gibt es alte Schächte.', 'SOFORT MELDEN OB OEL ZU SEHEN IST', [[ME, 'Ich war bei den Schächten.'], [OS, 'Dort gibt es nichts zu schätzen.'], [ME, 'Einen Bohrturm und eine Dampfmaschine.'], [OS, 'Alteisen.']], [[OS, 'Der Osthang steht nicht auf dem Zettel, Herr Hollerer.'], [ME, 'Doch. Unter dem Strich.']]),
    T('gepaeck', war('st_holz'), 'Das Gepäck im Stollen', 'Im Stollen stehen neun Koffer. Niemand hat sie abgeholt.', 'Im Stollen liegt noch altes Gerät.', 'WELCHE GESELLSCHAFT NAMEN MELDEN', [[ME, 'Im Stollen stehen neun Koffer.'], ['', 'Ostrowski rückt die Uhr an seiner Weste gerade.'], [OS, 'Die Herren sind damals eilig abgereist.'], [ME, 'Ohne Stiefel.']], [[OS, 'Sie waren im Stollen.'], [ME, 'Wer sagt das?'], [OS, 'Das Holz dort ist morsch. Ich bitte Sie, das nicht wieder zu tun.']]),
    T('skizze', sah('wegskizze'), 'Die Wegskizze', 'Jemand aus dem Tal hat den Ölsuchern den Weg gezeichnet.', 'In den Stollen liegen alte Papiere.', 'WER HAT GEZEICHNET NAMEN MELDEN', [[ME, 'Jemand hat den Ölsuchern den Weg über den Berg gezeichnet.'], [OS, 'So?'], [ME, 'Jemand, der das Tal gut kennt.'], [OS, 'Es ist spät, Herr Hollerer.']], [[OS, 'Haben Sie die Skizze aus dem Stollen bei sich?'], [ME, 'Welche Skizze?'], ['', 'Ostrowski schweigt.']]),
    T('mauer', war('st_alt'), 'Der alte Bau', 'Hinter dem Stollen liegt ein viel älterer Bau. Er ist 1655 zugemauert worden.', 'Hinter dem Stollen geht es noch weiter.', 'ALSO GIBT ES ERZ', [[ME, 'Hinter dem Stollen steht eine Mauer von 1655.'], [OS, 'Davon weiß ich nichts.'], [ME, 'Jemand hat sie durchgebrochen.'], [OS, 'Davon weiß ich auch nichts.']]),
    T('oel', war('st_ring'), 'Das Öl', 'Unter dem Bohrturm steht Öl. Der Spiegel steigt und sinkt.', 'Unter dem Bohrturm ist es feucht.', 'OEL GENUEGT MIR TAEGLICH DRAHTEN', [[ME, 'Unter dem Bohrturm steht Öl.'], [OS, 'Das ist Wasser mit einem Rand.'], [ME, 'Ich habe es an den Händen.'], ['', 'Ostrowski sieht Ihre Hände an, dann die Tür zum Keller.']], [[OS, 'Öl hat hier noch keinem Glück gebracht.'], [ME, 'Habe ich Ihnen von Öl erzählt?'], [OS, 'Man riecht es an Ihrem Mantel.']]),
    // Onufrys Heft: die Szene dazu steht in js/messen.js
    T('heft', () => G.flag('heft'), 'Das Heft des alten Herrn', S => S.mess && S.mess.quer ? 'Ihr Großonkel hat denselben Acker jedes Jahr gemessen. Meine Zahl setzt seine fort.' : 'Ihr Großonkel hat fünfzig Jahre lang denselben Acker gemessen. In seinem Heft wird er größer.', 'Ihr Großonkel hat Aufzeichnungen über die Äcker hinterlassen.', 'HEFT SICHERN UND MITBRINGEN', () => [{ talk: 'heft_zeigen' }], [{ talk: 'heft_rueg' }]),
    // Wörterbuch, Ioann und die Übersetzungen: Szenen in js/ioann.js
    T('buch', () => G.flag('wb'), 'Das Wörterbuch', 'Im ruthenischen Wörterbuch hat jemand Wörter durchgestrichen.', 'Die Bibliothek enthält auch Nützliches.', 'SPRACHKURS NICHT AUF MEINE KOSTEN', [[ME, 'In der Bibliothek gibt es ein ruthenisches Wörterbuch.'], [OS, 'Ein altes.'], [ME, 'Es war verkehrt herum eingestellt. Und jemand hat darin gestrichen.'], [OS, 'Der alte Herr mochte manche Wörter nicht.']], [[OS, 'Sie lesen Wörterbücher, Herr Hollerer. Ich hoffe, ich war nicht undeutlich.']]),
    T('ioann', S => G.flag('io_da') && (!G.flag('io_mit') || erledigt(S, 'ioann')), 'Vater Ioann spricht Deutsch', 'Der Einsiedler spricht Deutsch. Er war Feldkaplan. Ostrowski hat mir davon nichts gesagt.', 'Der Einsiedler ist ein gebildeter Mann.', 'FELDKAPLAENE SIND ZUVERLAESSIG', [[ME, 'Der Einsiedler spricht Deutsch.'], [OS, 'So?'], [ME, 'Das haben Sie nicht erwähnt.'], [OS, 'Er spricht mit niemandem. Das kommt auf dasselbe heraus.']], [[OS, 'Der Mann in der Klause ist krank, Herr Hollerer. Man muss nicht alles nach Wien schreiben, was er sagt.']]),
    T('jahr51', S => G.flag('io_1851') && (!G.flag('bericht') || erledigt(S, 'jahr51')), 'Was 1851 war', 'Der Einsiedler sagt, 1851 sind vierzehn Leute in den Berg gegangen. Nur er kam zurück.', 'Der Einsiedler kennt das Tal seit seiner Jugend.', 'UNGLUECKE IM BERGBAU KOMMEN VOR', [[ME, 'Was ist hier 1851 geschehen?'], [OS, 'Da war ich noch nicht auf der Welt.'], [ME, 'Und was hat man Ihnen erzählt?'], [OS, 'Was man Kindern erzählt, damit sie abends hereinkommen.']]),
    T('uebersetzt', S => G.flag('os_ertappt') || G.vorhaltbar(S).length > 0, 'Eine Übersetzung', 'Ostrowski übersetzt mir nicht, was die Leute wirklich sagen.', 'Die Verständigung mit den Leuten ist schwierig.', 'ER IST BILLIG BEHALTEN SIE IHN', () => [{ talk: 'vorhalten' }], [{ talk: 'vorhalten_rueg' }]),
    T('nichts', () => true, 'Dass nichts passiert ist', 'Heute ist nichts passiert.', null, 'GERADE DANN GENAUER HINSEHEN'),
  ];
  const thema = id => G.THEMEN.find(t => t.id === id), geschrieben = S => S.briefe.flatMap(b => b.themen.map(t => t.id)), je = (f, S) => typeof f === 'function' ? f(S) : f, alter = (S, t) => S.neu[t.id] || [0, 0], juengste = S => (a, b) => alter(S, b)[1] - alter(S, a)[1];
  G.thema = thema; G.wort = (t, art, S = G.S) => je(t[art], S);
  G.heute = (S, t) => alter(S, t)[0] === S.day;
  // Offene Themen: zuerst die von heute, das jüngste voran, danach was von früher noch nicht geschrieben ist. „Nichts passiert“ nur, wenn von heute nichts da ist
  G.themenOffen = S => { G.merke(S); const alt = geschrieben(S), jetzt = S.entwurf ? S.entwurf.themen.map(t => t.id) : [], frei = G.THEMEN.filter(t => t.id !== 'nichts' && t.wenn(S) && !jetzt.includes(t.id) && !alt.includes(t.id)).sort(juengste(S)), neu = frei.filter(t => G.heute(S, t)); return [...neu, ...(!neu.length && !jetzt.length ? [thema('nichts')] : []), ...frei.filter(t => !G.heute(S, t))]; };
  // Worüber man heute mit Ostrowski reden kann: was neu ist und was man ihm noch nicht gesagt hat. Eine falsche Übersetzung kann man ihm auch später noch vorhalten
  G.gespraech = S => { G.merke(S); return G.THEMEN.filter(t => t.os && t.wenn(S) && (G.heute(S, t) || t.id === 'uebersetzt') && !S.flags['os:' + t.id]).sort(juengste(S)).sort((a, b) => (b.id === 'uebersetzt') - (a.id === 'uebersetzt')).slice(0, 5); };
  G.briefHeute = S => S.briefe.some(b => b.tag === S.day);
  // Der erste Satz sagt, wo Hollerer war. Die Schächte nennt er nur, wenn er auch offen darüber schreibt
  const OST = ['schaechte', 'gepaeck', 'skizze', 'mauer', 'oel'], und = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
  const ortsatz = b => { if (b.themen.some(t => t.id === 'nichts') || !b.orte) return []; const o = b.orte.filter(q => q !== 'schloss' && (q !== 'minen' || b.themen.some(t => t.offen && OST.includes(t.id)))); return [o.length > 3 ? 'Ich bin heute weit herumgekommen.' : o.length ? `Ich war heute ${und(o.map(q => ORT[q]))}.` : b.orte.includes('minen') ? 'Ich war heute im Tal unterwegs.' : 'Ich war heute nur im Haus.']; };
  G.briefKopf = 5;
  G.briefText = b => { const o = ortsatz(b); return ['Hlyboke, im September 1900', '', 'Hochgeborener Herr Graf!', '', o[0] || null, ...b.themen.map(t => t.text || G.wort(thema(t.id), t.offen ? 'offen' : 'mild')), b.summe == null ? 'Eine Zahl kann ich noch nicht nennen.' : `Die Schätzung steht bei ${G.zahl(b.summe)} Kronen.`, '', 'Ihr ergebener', 'Anton Hollerer']; };
  G.briefKurz = b => b.themen.map(t => thema(t.id).kurz).join(', ');

  // Antwort des Grafen: eine Depesche, drei Tage nach dem Brief. Bleiben Briefe aus, mahnt er einmal
  const WEG = 3;
  G.depesche = S => {
    const b = S.briefe.find(q => !q.gelesen && S.day >= q.tag + WEG); if (b) return b;
    const t = S.flags.rundgang_tag; return t && !S.flags.gemahnt && S.day >= t + WEG && !S.briefe.some(q => q.tag <= t + 1) ? { mahnung: true } : null;
  };
  G.depeschenText = (S, b) => {
    if (b.mahnung) return ['KEIN BRIEF VON IHNEN', 'ICH SAGTE JEDEN TAG'];
    const a = b.themen.filter(t => t.offen).map(t => thema(t.id).antwort).slice(0, 2);
    return [...(S.briefe[0] === b ? ['IHR BRIEF KAM OFFEN AN'] : []), ...a, b.summe == null ? 'ERWARTE ZAHLEN' : 'SUMME NOTIERT WEITERMACHEN'];
  };
})();
