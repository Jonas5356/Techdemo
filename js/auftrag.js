'use strict';
/* Der Auftrag: Posten des Gutachtens, Ostrowskis Rundgang, Themen der Abendbriefe und die Antworten aus Wien. Nur Daten und Abfragen, keine Szenen. */
(() => {
  // Posten, die beim Untersuchen ins Gutachten kommen. val: null heißt: lässt sich nicht schätzen
  const P = (sec, name, val, note) => ({ sec, name, val, note });
  G.POSTEN = {
    schloss: P('Gebäude', 'Herrenhaus Hlyboke', 62000, 'Zwei Geschosse und Dachboden, über dem Portal die Jahreszahl 1667. Etliche Fenster nur aufgemalt, Putz schadhaft. 62.000 Kronen.'),
    hof: P('Gebäude', 'Stallungen mit Kutsche', 5400, 'Platz für zwanzig Pferde, belegt ist eine Box. Dazu eine Reisekutsche, Polster verdorben. 5.400 Kronen.'),
    turm: P('Gebäude', 'Turm im Herrenhaus', null, 'Steht zur Hälfte im Speisesaal. Keine Tür gefunden, keine Fuge im Stein. Nicht schätzbar.'),
    muehle: P('Gebäude', 'Mühle an der Tycha', 4800, 'Einstöckiger Blockbau mit unterschlächtigem Rad, ein Mahlgang. Gehört zum Gut. Rad in Ordnung, seit Längerem nicht gemahlen. 4.800 Kronen.'),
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

  // Themen des Abendbriefs: offen geschrieben, vorsichtig geschrieben, Antwort auf die offene Fassung
  const war = r => S => !!S.seen[r], T = (id, wenn, kurz, offen, mild, antwort) => ({ id, wenn, kurz, offen, mild, antwort });
  G.THEMEN = [
    T('platz', S => S.flags.rundgang_tag, 'Der Platz am Tisch', 'Man hält mich hier für den neuen Herrn.', 'Die Leute sind höflich und zuvorkommend.', 'LASSEN SIE DIE LEUTE DABEI WENN ES DIE ARBEIT ERLEICHTERT'),
    T('zettel', S => S.flags.rundgang_tag, 'Ostrowskis Zettel', 'Auf Ostrowskis Zettel ist eine Zeile unleserlich gemacht.', 'Ostrowski hat mir einen Rundgang vorbereitet.', 'WAS STAND IN DER ZEILE'),
    T('turm', () => G.hat('turm'), 'Der Turm im Speisesaal', 'In das Haus ist ein Turm eingebaut, der keine Tür hat.', 'Das Haus hat einen alten Turm.', 'TUERME HEBEN DEN PREIS'),
    T('keller', () => G.flag('view:haende') || G.flag('view:haenden'), 'Die Hände im Keller', 'Unter dem Haus sind Abdrücke von Händen in der Mauer.', 'Der Keller ist geräumig.', 'VERMUTLICH STEINMETZE'),
    T('gepaeck', war('st_holz'), 'Das Gepäck im Stollen', 'Im Stollen stehen neun Koffer. Niemand hat sie abgeholt.', 'Im Stollen liegt noch altes Gerät.', 'WELCHE GESELLSCHAFT NAMEN MELDEN'),
    T('felder', war('felder'), 'Die Arbeit auf den Feldern', 'Auf den Feldern wird gearbeitet wie vor 1848.', 'Die Felder sind in Ordnung.', 'DAS IST SACHE DER BEHOERDE NICHT DES GUTACHTENS'),
    T('ringe', () => G.hat('wald'), 'Die Jahresringe', 'Jede Fichte hat einhundertzwölf Ringe. Ich habe nachgezählt.', 'Der Wald ist gleichmäßig gewachsen.', 'GLEICHMAESSIGER WUCHS IST EIN VORZUG'),
    T('schafe', war('alm'), 'Die Schafe', 'Die Schafe stehen in Reihen und sehen alle zum selben Berg.', 'Die Alm ist bewirtschaftet.', 'SCHAFE INTERESSIEREN KEINEN KAEUFER'),
    T('mahlen', () => G.hat('mahlgang'), 'Die Mühle', 'Das Mühlrad dreht sich, aber es treibt nichts an.', 'Die Mühle steht zurzeit still.', 'KOSTEN DER REPARATUR ANGEBEN'),
    T('schaechte', war('minen'), 'Die Schächte', 'Am Osthang ist gebohrt worden. Der Boden ist dort eingebrochen.', 'Am Osthang gibt es alte Schächte.', 'SOFORT MELDEN OB OEL ZU SEHEN IST'),
    T('skizze', () => G.flag('view:wegskizze'), 'Die Wegskizze', 'Jemand aus dem Tal hat den Ölsuchern den Weg gezeichnet.', 'In den Stollen liegen alte Papiere.', 'WER HAT GEZEICHNET NAMEN MELDEN'),
    T('gaeste', () => G.flag('view:fremdenbuch'), 'Das Fremdenbuch', 'In der alten Schenke fehlt bei fünf Gästen der Tag der Abreise.', 'Die Schenke ist verfallen.', 'EIN FREMDENBUCH IST KEIN INVENTAR'),
    T('nichts', () => true, 'Dass nichts passiert ist', 'Heute ist nichts passiert.', null, 'GERADE DANN GENAUER HINSEHEN'),
  ];
  const thema = id => G.THEMEN.find(t => t.id === id), geschrieben = S => S.briefe.flatMap(b => b.themen.map(t => t.id));
  G.themenOffen = S => { const alt = geschrieben(S), jetzt = S.entwurf ? S.entwurf.themen.map(t => t.id) : []; return G.THEMEN.filter(t => t.wenn(S) && !jetzt.includes(t.id) && (t.id === 'nichts' ? !jetzt.length : !alt.includes(t.id))); };
  G.briefHeute = S => S.briefe.some(b => b.tag === S.day);
  G.briefText = b => ['Hlyboke, im September 1900', '', 'Hochgeborener Herr Graf!', '', ...b.themen.map(t => thema(t.id)[t.offen ? 'offen' : 'mild']), b.summe == null ? 'Eine Zahl kann ich noch nicht nennen.' : `Die Schätzung steht bei ${G.zahl(b.summe)} Kronen.`, '', 'Ihr ergebener', 'Anton Hollerer'];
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
