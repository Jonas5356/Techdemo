# Das Tal der Tycha

Erzählspiel in Pixel-Art im Stil klassischer Rollenspiele, Galizien im Herbst 1900. Der Wiener Verwalter Anton Hollerer soll für seinen Dienstherrn, Graf Teodor Wyszomirski, ein ererbtes Gut in einem abgelegenen Karpatental schätzen. Er spricht weder Polnisch noch Ruthenisch und ist auf Übersetzer angewiesen, denen nicht immer zu trauen ist. Story, Figuren und Planung stehen in [`docs/EXPOSE.md`](docs/EXPOSE.md). Alle fremden Sätze mit ihrer Bedeutung stehen in [`docs/SAETZE.md`](docs/SAETZE.md).

Spielbar sind der Prolog, die neun Bereiche des Tals und die Handlung bis zum Stichtag mit neun Epilogen. Dazu gehören: der erste Abend, die erste Nacht und der zweite Morgen im Schloss, Ostrowskis Rundgang, die Vermessung der Äcker, das Muster von der Alm aus, das erste Heft des alten Herrn, das Wörterbuch in der Bibliothek, Vater Ioann in der Klause, die Gespräche am Abend, der Brief an den Grafen und seine Antworten. Prolog: das Gespräch mit dem Grafen in seiner Wiener Kanzlei, die Fahrt mit der Lokalbahn samt Fahrkartenkontrolle und Ankunft, der Bahnhof Turzany mit begehbarem Wartesaal und die Abfahrt ins Tal. Danach folgen die Talpforte und das Dorf Hlyboke mit der Ankunft am ersten Abend, ab dem zweiten Tag frei begehbar über die Talkarte. Das Schloss ist von außen gebaut (Ehrenhof, Stallungen, Kapelle, Gesindehaus, verwilderter Park), und innen sind beide Wohngeschosse, der Dachboden und der Keller begehbar: unten Eingangshalle, Salon, Bibliothek, Speisesaal, Küche und Gesindestube, oben die Ahnengalerie mit fünf Jagdbildern, Arbeits- und Schlafzimmer des Großonkels und Hollerers Gästezimmer, in dem man bis zum Morgen schlafen kann, darüber der Dachboden mit dem Gepäck der fremden Ölsucher, unter der Küche der Keller. Seine Falltür ist nur bei Tag offen. Auch die Kapelle im Hof ist begehbar. In Hlyboke ist die Holzkirche offen: abends immer, bei Tag, wenn man den Kantor allein ein zweites Mal anspricht. Mühle und Schmiede sind ab dem zweiten Tag zu jeder Tageszeit offen, ebenso die verfallene Schenke, allerdings nur ohne Ostrowski. Die vier Bauernhäuser stehen vom Morgen bis zum Abend offen; wer nachts noch drinnen ist, bleibt bis zum Morgen. Hinter den Schächten kann man in die Stollen gehen, bei Tag und bei Nacht, aber nur allein. Ebenso die Felder südlich des Dorfs (Acker, Stoppelfeld, Kartoffelacker, Scheunen), das Holzfällerlager im Westen (Schlag, Hütten, Sägegrube, Köhlerei), die Klause im Südwesten (Kreuzweg über drei Felsstufen, begehbare Zelle, Quelle), die Alm im Nordosten (Hochweide, Sennhütte, See, Blick über das ganze Tal) und die Schächte im Südosten (Bohrturm über einem Einbruch, Handschächte, Stollen, Ölgrube). „Tal erkunden“ im Startmenü überspringt den Prolog und öffnet alle fertigen Bereiche; der eigene Spielstand bleibt dabei unberührt. Die frühere Techdemo „Ein Nachmittag auf Gut Ebersthal“ liegt auf dem Branch `ebersthal-demo`.

## Starten

Keine Abhängigkeiten, kein Build. `index.html` im Browser öffnen, oder einen beliebigen statischen Server im Ordner starten:

```bash
python3 -m http.server 8000
```

Steuerung: WASD oder Pfeiltasten laufen, Umschalt eilen, E oder Leertaste sprechen, untersuchen und sich setzen (jeder Schritt lässt einen wieder aufstehen), N Notizbuch (Rundgang, Gutachten, Skizzen, Mitschrift und Wörterbuch), K Talkarte (sobald man im Tal ist), Tab Effekte und Testschalter, M Ton. Der Spielstand wird im Browser gespeichert.

### Als Programm für Windows

Der Installer liegt auf GitHub unter [Releases](https://github.com/Jonas5356/Techdemo/releases). Er richtet das Spiel für den angemeldeten Benutzer ein (Windows 10 oder 11, 64 Bit), mit Eintrag im Startmenü und auf dem Desktop. Der Installer ist nicht signiert, deshalb warnt Windows beim ersten Start: „Weitere Informationen“, dann „Trotzdem ausführen“.

Das Programm braucht weder Browser noch Internet. F11 wechselt zwischen Vollbild und Fenster, „Beenden“ steht im Startmenü des Spiels und oben rechts. Die Spielstände liegen in `%APPDATA%\Das Tal der Tycha` und bleiben erhalten, wenn man eine neue Version darüber installiert. Sie sind von denen im Browser getrennt.

Neue Version bauen: `version` in `windows/package.json` erhöhen und auf `main` pushen. GitHub baut den Installer dann auf einem Windows-Rechner, installiert ihn dort, prüft das Programm mit `windows/pruefen.js` und legt ihn als Entwurf unter Releases ab. Selbst starten, ohne Installer:

```bash
cd windows && npm install && npm start
```

## Spielsysteme

- **Übersetzung:** Polnische und ruthenische Sätze erscheinen im Original. Eine Übersetzung steht nur darunter, wenn ein Übersetzer in der Szene ist, und sie muss nicht stimmen. Gelernte Wörter werden im Original markiert.
- **Gutachten:** Untersuchte Dinge landen mit Schätzwert im Notizbuch, gegliedert nach Grundlagen, Gebäuden, Grund und Boden, Beweglichem, Vergleichspreisen und Anmerkungen.
- **Rundgang:** Ostrowskis Zettel steht als eigene Seite im Notizbuch und hakt sich ab, sobald die zugehörigen Posten im Gutachten stehen.
- **Freie Reihenfolge:** Das Spiel führt für jeden Tag Buch, wo man war und was man gefunden hat. Danach richten sich Ostrowskis Fragen am Abend und die Themen des Briefs.
- **Vermessung:** Auf den Feldern misst man mit Vasyl drei Strecken nach. Feldskizze, Zeichnung von der Alm und das Heft des alten Herrn stehen im Notizbuch unter „Skizzen“.
- **Mitschrift und Wörterbuch:** Wichtige fremde Sätze sammelt das Notizbuch, mit jeder Fassung und dem Namen dessen, der übersetzt hat. Mit dem Handwörterbuch aus der Bibliothek schlägt man am Lesetisch einzelne Wörter nach. Vater Ioann übersetzt ehrlich, aber nur, wenn man allein kommt. Mit seiner Fassung oder den Wörtern aus dem Buch kann man Ostrowski am Abend zur Rede stellen.
- **Die Rolle des Herrn:** Sieben Leute im Tal haben eine Bitte an Hollerer. Allein versteht man sie an den Händen, Ostrowski übersetzt Bitte und Antwort falsch, mit Vater Ioann als Begleiter stimmt beides. Jede Entscheidung bleibt im Tal sichtbar.
- **Leute im Tal:** Jeder reagiert, wenn man ihn anspricht. Die Namenlosen antworten mit einer Geste, je nach Ort, Tageszeit und danach, ob sie in Hollerer den Herrn sehen. Acht von ihnen sagen einen Satz.
- **Erster Abend:** Ostrowski führt Hollerer durch das Schloss ins Gästezimmer. In der Nacht kann man weiterschlafen oder durch das dunkle Haus gehen. Frei erkunden lässt sich das Tal ab dem zweiten Tag.
- **Nächte:** Solange das Tal keinen Herrn hat, klopft es von Tür zu Tür. Gilt Hollerer als Herr, brennt im Dorf wieder Licht. Im Schloss sperrt nachts Hafia zu.
- **Ostrowskis Geständnis:** Mit einem einzigen Beweis kommt es am nächsten Tag bei den Schächten dazu. Danach übersetzt er ehrlich, und aus Wien kommt eine Depesche vom Käufer.
- **Stichtag und Ende:** Der Stichtag beginnt nur, wenn man es will: bei Hryts, bei Vasyl oder bei Vater Ioann. Vorher legt das Spiel einen zweiten Spielstand an („Vor den Stichtag“ im Startmenü). Danach schreibt man das Gutachten: eine Zahl, „wertlos“ oder die Wahrheit. Aus beidem ergibt sich einer von neun Epilogen.
- **Abendbrief und Depesche:** Abends schreibt man am Schreibtisch dem Grafen, einmal pro Tag. Man wählt bis zu drei Themen, je offen oder beschönigt. Zur Wahl steht zuerst, was man an diesem Tag gesehen hat, dann was von früher noch offen ist. Nach drei Tagen kommt die Antwort, ohne Briefe eine Mahnung.
- **Mehrere Übersetzer:** Es übersetzt immer nur einer, der Begleiter zuerst. Widerspricht ein anderer, geschieht das ausdrücklich im Gespräch.
- **Gesprächsfluss:** Hollerer spricht seine Fragen selbst aus. Bereits gestellte Fragen verschwinden aus der Auswahl, Abschlussantworten bleiben.
- **Szenen:** Figuren können gehen, sich umdrehen, setzen, aufstehen und verschwinden; Requisiten wie der Leiterwagen können fahren. Auslöser starten Szenen, wenn man einen Bereich betritt oder eine Weile untätig ist (Wechsler spricht einen an, der Schaffner kommt, der Zug bremst, Ostrowski kommt auf einen zu).
- **Sitzen:** Stühle und Bänke sind Sitzplätze; im Sitzen reicht man weiter. Manche Plätze starten ein Gespräch (der Besucherstuhl beim Grafen).
- **Bemerkungen des Begleiters:** Gegenstände können einen eigenen Kommentar des Begleiters haben, einmalig.
- **Nahansichten:** Dokumente und Bilder (Fotografie, Katastermappe) im Pixelstil, ganzzahlig vergrößert.
- **Tageszeiten und Laterne:** Morgen bis Nacht mit eigener Licht- und Farbstimmung; nachts trägt man eine Laterne.
- **Begleiter:** Eine Figur kann mitgehen, folgt dem Spieler und übersetzt.
- **Talkarte und Uhr:** Das Tal besteht aus getrennten Bereichen. Am Rand eines Bereichs oder mit K öffnet sich die Karte; jeder Weg kostet Zeit. Die Uhr läuft nicht von selbst, nur Wege, Warten (auf den Bänken im Dorf, beim Schloss, auf den Feldern, im Holzfällerlager, bei der Klause, auf der Alm und bei den Schächten, in der Eingangshalle und im Lesesessel der Bibliothek) und Schlaf bewegen sie. In den Innenräumen des Schlosses folgen Fenster und einfallendes Licht der Uhr; nachts ist das Portal von beiden Seiten zu.
- **Allein oder begleitet:** Ab dem zweiten Tag kann man Ostrowski mitnehmen oder nicht. Die Dorfbewohner verhalten sich danach verschieden.
- **Karten-Baukasten:** Außenorte werden aus Zeichenrastern gebaut (Gras, Weg, Pflaster, Bahnsteig, Schotter, Feld, Wasser) mit ausgefransten Übergängen und Gleisen. Wege, Bäche und Beete lassen sich als geschwungene Linien und freie Flächen darüberlegen (`strokes`).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/core.js` | Farbrampen, Dithering und ein Pixel-Maler mit schattierten Grundformen |
| `js/state.js` | Spielzustand, Merker, Tageszeiten, Gutachten, Wörterbuch, Speichern |
| `js/auftrag.js` | Posten des Gutachtens, Rundgang, Themen und Text des Abendbriefs, Antworten des Grafen |
| `js/chars.js` | Figuren (40×68 Pixel, gut fünf Köpfe hoch, 4 Richtungen, Lauf- und Atembilder, Sitzhaltung, eigene Haltung je Figur) und Besetzung; dazu Arbeitshaltungen (`werk: 'klauben'`, `'saegen'`, `'ruehren'`, `'schnitzen'`, `'pfluegen'` und `saat: 1` in der Personenliste eines Raums): Wer angesprochen oder angesehen wird, hält inne |
| `js/portraits.js` | Dialog-Porträts (96×112 Pixel) mit Sprech- und Blinzelbild, entpackt aus `js/portraits_data.js` |
| `js/portraits_data.js` | Fertig gemalte Porträts als Palette und Lauflängen, erzeugt mit `tools/portraits/bake.js` |
| `js/art_room.js` | Böden, Wände, Teppiche, Wandschmuck |
| `js/art_props.js` | Möbel und Requisiten in 3/4-Sicht |
| `js/art_upstairs.js` | Aus der Ebersthal-Demo, als Bibliothek erhalten: Möbel und Spielzeug im Obergeschoss, Treppenschacht, Betten, Waschtisch, Schaukelpferd, Spielzeugeisenbahn |
| `js/art_garden.js` | Aus der Ebersthal-Demo: Barockgarten, Fassade, Bäume, Gartenschmuck |
| `js/art_map.js` | Karten-Baukasten für Außenorte: Gras, Wege, Pflaster, Acker, Gleisbett, Laub, Pfützen, Pixelschrift |
| `js/art_station.js` | Bahnhof Turzany: Gebäude, Lokomotive, Waggon, Telegrafen, Krähen, Leiterwagen, Karpatenwald, Wegkreuz |
| `js/art_travel.js` | Kanzlei in Wien (Damast, Schreibtisch, Anrichte), Abteil mit Landschaft hinter Fenster und Spiegel (`G.landscape`, der Wald wird mit dem Fortgang der Fahrt dichter), Wartesaal |
| `js/art_village.js` | Dorf und Talpforte: Bojkenhäuser, Holzkirche, Glockenturm, Mühlrad, Brücke, Brunnen, Heuschober, Flechtzäune, Felsen, Schafe |
| `js/art_castle.js` | Schloss: Barockfront, Nebengebäude, Park und der ältere Stein (`G.kyk`) |
| `js/art_fields.js` | Felder: Ackerböden nach Furchenverlauf, Scheunen, Ochsengespann, Korn, Vogelscheuchen |
| `js/art_forest.js` | Holzfällerlager: Stümpfe, Stämme, Holzriese, Sägegrube, Meiler, die alte Tanne |
| `js/art_klause.js` | Nahansichten der fünfzehn Tafeln am Kreuzweg, Felswand in der Zelle |
| `js/art_nacht.js` | Tablett, Wollfaden, offenes Fenster und Spuren am Morgen, Gittertür im Keller |
| `js/art_rock.js` | Klause: Felswände, Felstreppen, Lärchen, Kreuzwegstationen, Zelle, Spalt, Quelle |
| `js/art_alm.js` | Alm: Horizont mit dem Berg und ziehenden Wolken (`G.wolke`), das Tal von oben mit den beleuchteten Furchen, Sennhütte, Pferch, See, Kessel |
| `js/art_mine.js` | Schächte: Einbruch, Bohrturm, Handschächte, Stollen, Halden, Ölgrube; alles bewegt sich im selben Takt (`G.atem`) |
| `js/art_manor.js` | Schloss innen: Wände, Böden, Prunktreppe, Turmwölbung, Staublaken, Bücherwände, Tafel, Küche, Fenster je Tageszeit (`G.ART.fenster`) |
| `js/worldmap.js` | Talkarte: Orte, Wege mit Gehzeiten, Wegsuche und die gezeichnete Karte |
| `js/valley.js` | Talpforte und Dorf mit Figuren und Texten |
| `js/area_castle.js` | Schloss Hlyboke außen |
| `js/area_house.js` | Schloss innen: die sechs Räume des Erdgeschosses |
| `js/art_hunt.js` | Ahnengalerie: fünf Jagdbilder und acht Bildnisse, je mit Nachtfassung, als Wandbild und als Nahansicht |
| `js/art_upper.js` | Schloss innen, Obergeschoss: Wände, Fernrohr, Schreibwerk mit lebender Nadel, Greisenbett, Riegeltür, Querschnitt durch das Tal |
| `js/art_attic.js` | Dachboden: Dachstuhl, Luke, Staffelei, Hausrat; dazu, was die Ölsucher hinterlassen haben: Schurftafel, Gesuche |
| `js/area_attic.js` | Schloss innen: der Dachboden |
| `js/art_cellar.js` | Keller: Ziegelgewölbe, Stiege, Vorräte, Riss mit Gipsmarken; dahinter der Turm im Spalt, Handmulden, Treppe zum Hof |
| `js/art_chapel.js` | Kapelle: Hochaltar mit Altarbild, Bänke, Beichtstuhl, Orgel, Gruftplatte |
| `js/area_chapel.js` | Die Kapelle im Schlosshof |
| `js/plastik.js` | Plastische Malerei: beleuchtete Körper in Pixeln, nur für das Wesen auf den Bildern der Holzkirche |
| `js/art_church.js` | Holzkirche innen: Tafelbilder, Bilderwand, Altarraum |
| `js/area_church.js` | Kirchenschiff und Altarraum, Gespräche darin |
| `js/art_werk.js` | Mühle und Schmiede innen: Kammrad, Mahlgang, Esse, Riegel, Hauszeichen, Auftragsbuch |
| `js/area_werk.js` | Mühle und Schmiede, Gespräche darin |
| `js/art_schenke.js` | Leere Schenke innen: Schankraum mit Loch im Dach, Stube, Fremdenbuch, Mäntel und Gepäck, Kerbpfosten, Kinderzeichnungen |
| `js/area_schenke.js` | Schankraum und Stube |
| `js/art_huetten.js` | Bauernhäuser innen: Ofen, Bett, Ikonenecke, neun Brote, Chorbuch, Webtuch, Kinderbett |
| `js/area_huetten.js` | Die Häuser von Hryts, Kantor, Paraska und Olena, Gespräche darin |
| `js/art_oberdorf.js` | Oberdorf: Hangmauern, Grenzstein, Tücher, Stepans Figuren und Schnitzbank |
| `js/area_oberdorf.js` | Das Oberdorf und Stepans Haus |
| `js/leute.js` | Acht Bewohner mit Namen und Anliegen, die übrigen Dorfleute und wer wann wo ist |
| `js/art_tal.js` | Verfärbte Bäume, seltsame Tiere, Onufrys Fernrohr, Wegskizze |
| `js/natur.js` | Wie stark sich die Bäume je Bereich verfärben |
| `js/art_stollen.js` | Stollen: Zimmerung, Mauer und alter Bau von 1655 mit Relief, runder Gang, Steinring mit Ölspiegel, Schichtbuch, Fernrohr, Kreiderechnung |
| `js/area_stollen.js` | Der Stollen, der alte Bau, der runde Gang (dreimal) und der Raum unter dem Einbruch |
| `js/art_story.js` | Pixel-Handschrift, Ostrowskis Zettel, Abendbrief, Depesche, Bildchen im Notizbuch |
| `js/art_messen.js` | Feldskizze, Zeichnung von der Alm, Onufrys Heft, Messkette und Stäbchen |
| `js/messen.js` | Vermessung mit Vasyl, Zeichnen und Zählen auf der Alm, das Heft auf dem Dachboden |
| `js/art_buch.js` | Seite des Handwörterbuchs mit kyrillischer Druckschrift, Seil, Korb und Brot an der Klause |
| `js/sprache.js` | Fremde Sätze mit ihrer richtigen Bedeutung, Mitschrift, Wortschatz des Handwörterbuchs |
| `js/art_herr.js` | Uhr, Quittung, Handschriftenvergleich, Zählstab, Körbe, Kerbholz und Kranz |
| `js/bitten.js` | Bitten der Leute und ihre sichtbaren Folgen, wie sehr Hollerer als Herr gilt |
| `js/begleiter.js` | Vater Ioann als Begleiter |
| `js/naechte.js` | Unruhige und ruhige Nächte, Olenas Kinder, Hafia, die neunte Mulde, das Bildnis |
| `js/gestaendnis.js` | Beweis am Abend, Geständnis bei den Schächten, ehrliche Gespräche, Depesche vom Käufer |
| `js/ioann.js` | Fund des Wörterbuchs, Nachschlagen, Vater Ioann, Ostrowski einen Satz vorhalten |
| `js/art_ende.js` | Bilder und Dinge für den Schluss: Figuren, Hefte, die drei Finger, der letzte Stein, das Gutachten, der erste Vogel |
| `js/art_epilog.js` | Zeitung, Brief und Einberufung in den Epilogen, die zugemauerte Wand |
| `js/frist.js` | Vor dem Stichtag: die fünf Figuren, die Absage, Ioanns Bericht, die letzten Hefte, der Durchbruch |
| `js/stichtag.js` | Der Stichtag mit seinen drei Wegen und den gesperrten Türen |
| `js/epilog.js` | Der Morgen danach, das Gutachten, die neun Epiloge und ihre Figuren |
| `js/ersternacht.js` | Der erste Abend und die erste Nacht im Schloss, Fragen beim Frühstück, Hafias Satz, das Gitter im Keller |
| `js/stumme.js` | Die vierundzwanzig Namenlosen: Gesten nach Ort und Tageszeit, acht Sätze |
| `js/abend.js` | Ostrowskis Fragen am Abend, abhängig vom Tag |
| `js/story.js` | Die Handlung im Tal: Szenen des zweiten Morgens, Personal, Brief, Bemerkungen Ostrowskis im Haus |
| `js/area_cellar.js` | Schloss innen: Vorratskeller und der ältere Teil darunter |
| `js/area_upper.js` | Schloss innen: die vier Räume des Obergeschosses |
| `js/area_fields.js` | Die Felder, mit dem Furchenverlauf `furrow` |
| `js/area_forest.js` | Holzfällerlager, mit Schlag bei Tag und Wald bei Nacht |
| `js/area_rock.js` | Die Klause, mit den Kanten der Felsstufen und dem Kreuzweg, und die Zelle von innen |
| `js/area_alm.js` | Die Alm, mit Herde und Aussicht (`blick` verschiebt die Kamera an der Kante) |
| `js/area_mine.js` | Die Schächte, menschenleer |
| `js/views.js` | Nahansichten im Pixelstil: Fotografie des Onufry, Katastermappe von 1852 |
| `js/compose.js` | Szenen-Guss: gemeinsame Palette, Schlagschatten, Kontaktschatten, Grashalme und Dunst über ein ganzes Bild. Dinge, die sich auf der Stelle bewegen (`G.PX.folge`: Schafe, Weiden, Wäsche, Ochsen), werfen ihren Schatten ebenfalls hier; was weit weg liegt (`eigen: true`), behält seine eigenen Töne |
| `js/rooms.js` | Orte, Figuren und alle Texte des Prologs |
| `js/render.js` | Raumaufbau, Tiefensortierung, Lichtkarte, Tageszeit, Laterne, Lichtstrahlen, Staub |
| `js/game.js` | Steuerung, Kollision, Sitzen, Begleiter, Dialoge mit Übersetzung, gespielte Szenen und Auslöser, Notizbuch, Nahansicht, Spielschleife |
| `js/audio.js` | Synthetisierter Klang über Web Audio |
| `windows/main.js`, `preload.js` | Hülle für das Windows-Programm: Fenster, Vollbild, Speichern vor dem Schließen, kein Zugriff aufs Internet |
| `windows/programm.js` | „Beenden“ und der Hinweis auf F11, nur im Windows-Programm |
| `windows/kopieren.js` | Stellt das Spiel für das Programm zusammen und tauscht die Schriften aus dem Internet gegen die aus `windows/schrift/` |
| `.github/workflows/windows.yml` | Bau und Prüfung auf einem Windows-Rechner bei GitHub |
| `snes/` | Fassung für das Super Nintendo, im Bau: der Prolog von Wien bis zur Abfahrt in Turzany und ein Rundgang durchs ganze Tal mit seinen Leuten und der Talkarte als ROM, siehe [snes/README.md](snes/README.md) |
| `tools/preview.html` | Vorschau aller Figuren-Sprites |
| `tools/portraits.html` | Vorschau aller Porträts |
| `tools/portraits/` | Malt die Porträts: `relief.js` (Gesichtszüge je Figur), `tusche.js` (gezeichneter Stil und Farben), `bake.js` (`node tools/portraits/bake.js [Figur …]`) |

Alle Grafiken und Klänge entstehen im Code; es gibt keine Bilddateien. Nur die Porträts sind vorab gemalt, weil das einige Sekunden je Figur dauert. Jeder Sprite lässt sich später durch eine eigene Grafik ersetzen.
