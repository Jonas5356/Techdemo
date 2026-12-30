# Fassung für das SNES (im Bau)

Eine ROM für das Super Nintendo, die aus dem normalen Spiel gebaut wird. Im Titelbild stehen zwei Wege zur Wahl:

- **Neues Spiel:** die Kanzlei in Wien mit allem, was man dort untersuchen kann, und das ganze Gespräch mit dem Grafen samt Porträts und Nahansichten. Danach endet die Handlung vorerst.
- **Rundgang durchs Tal:** frei begehbar und zu allen sechs Tageszeiten, nachts und im Keller mit Laterne. Die Leute stehen an ihren Plätzen oder gehen ihre Wege, Tiere, Räder, Feuer, Wasser und Rauch bewegen sich. Noch ohne Handlung: Ansprechen und untersuchen kann man hier nichts.
  - Das Dorf Hlyboke, die Kirche mit dem Altarraum, die Schenke mit der Stube, Mühle, Schmiede und vier Häuser
  - Das Schloss mit Hof und Park, Erdgeschoss, Obergeschoss, Dachboden, beiden Kellern und der Kapelle
  - Oberdorf, Felder, Holzlager, Klause mit der Zelle, Alm, Talpforte und die Schächte mit allen Stollen
  - Bahnhof, Wartesaal und Zugabteil. Dorthin führt die Straße an der Talpforte, der Weg dauert drei Stunden
  - Die gezeichnete Talkarte: Am Rand eines Bereichs oder mit X geht sie auf. Man sieht, wie lange der Weg dauert und zu welcher Tageszeit man ankommt, und beim Gehen läuft die Uhr mit

Noch nicht enthalten: Untersuchen und Gespräche außerhalb der Kanzlei, die Handlung samt der Menge bei der Ankunft, Ton, Speichern und das Notizbuch zum Nachlesen.

**Steuerung:** Steuerkreuz laufen, B halten eilen, A untersuchen, hinsetzen, weiterlesen und wählen. B überspringt das Tippen. Im Rundgang öffnet X draußen im Tal die Karte, SELECT wechselt die Tageszeit, START führt zurück zum Titel. Auf der Karte: Steuerkreuz wählt den Ort, A geht hin, B bleibt.

## Bauen

Nötig sind Node mit Playwright, Python mit numpy und Pillow, `cc65` und die Schriften aus `xfonts-75dpi` (Debian/Ubuntu). Einmal `npm install` in diesem Ordner, dann:

```bash
./bauen.sh
```

Das Ergebnis ist `bau/tycha.sfc` (6 MB, ExHiROM, NTSC).

| Datei | Aufgabe |
|---|---|
| `ausgabe.js` | startet das Spiel im Browser und speichert Figuren, Porträts, Nahansichten und die Dinge zum Untersuchen |
| `raeume.js` | speichert alle begehbaren Räume zu jeder Tageszeit: Bild, Umrisse, Hindernisse, Türen, Sitzplätze, dazu Leute mit ihren Wegen, Rauch und alles, was sich an Ort und Stelle bewegt, als Bildfolge. Neue Räume kommen in die Liste `RAEUME` |
| `karte.js` | speichert das Papier der Talkarte und rechnet Wege, Gehzeiten und die Auswahl mit dem Steuerkreuz aus |
| `schrift.py` | holt die Pixelschrift |
| `handlung.js` | übersetzt Gespräche und Bedingungen aus `js/rooms.js` in Befehle für die ROM und bricht die Texte um |
| `raum_rechnen.py` | rechnet einen Raum in allen Tageszeiten auf Kacheln, Farbtabellen und Umrisse um |
| `leute_rechnen.py` | zerlegt Leute, Rauch und Umrisse in Teile zu 16×16 Punkten und verteilt sie auf den Bildspeicher |
| `sparen.py` | legt Kacheln zusammen, die sich kaum unterscheiden |
| `licht.py` | bestimmt Form und Farbe des Laternenscheins aus Lichtproben des Originals |
| `umrechnen.py` | rechnet Figuren und Schrift um und packt alles in ROM-Bänke |
| `spiel.s`, `raum.s`, `leute.s`, `karte.s`, `rom.cfg` | das Programm selbst (65816-Assembler), darin `raum.s` für das mitlaufende Bild, das Verdecken und die Laterne, `leute.s` für Leute, Rauch und alles Bewegte, `karte.s` für die Talkarte, und die Aufteilung der ROM |
| `pruefsumme.py` | trägt Größe und Prüfsumme ein |

## Wie große Räume auf den Schirm kommen

Das Dorf hat fast 9000 verschiedene Kacheln, in den Bildspeicher passen rund 1000. Deshalb liegt dort nur der sichtbare Ausschnitt als Ring aus 34 mal 29 Kacheln, und beim Gehen kommt immer die nächste Reihe dazu. Was vor der Figur steht, wird Bild für Bild als Umriss aus denselben Kacheln geschnitten und auf eine zweite Ebene gelegt. Verschwindet sie ganz hinter einem Haus oder Baum, scheint sie gerastert durch. Die Tageszeiten unterscheiden sich vor allem in der Farbtabelle; nur wo Licht oder Dinge anders sind, gibt es eigene Kacheln. Sechs der sieben Farbtabellen gelten für alle Tageszeiten gemeinsam, die siebte gehört jeder Tageszeit allein und nimmt vor allem Lichthöfe und helle Fenster auf.

## Leute und Bewegung

Jede Figur besteht aus Teilen zu 16×16 Punkten, die sich viele Bilder und Leute teilen. Je Raum und Tageszeit hat jeder feste Plätze im Bildspeicher, übertragen wird nur, was sich ändert. Für Farben gibt es sechs freie Farbtabellen: Wer ins Bild kommt, bekommt eine, wer geht, gibt sie zurück. Leute vor und hinter Hollerer, hinter Zäunen und hinter Rauch werden Bild für Bild nach Tiefe geordnet. Was vor ihnen steht, deckt sie als unsichtbarer Umriss ab.

Tiere, Mühlrad, Feuer und Wasser sind Kacheln des Raums, die im Takt des Originals getauscht werden. Flackerndes Licht sind drei Stufen der Farbtabelle. Wird ein Bild knapp, warten zuerst diese Bewegungen und holen die Zeit danach auf, nie Hollerer.

## Die Laterne

Nachts und im Keller trägt Hollerer eine Laterne. Ihr Schein ist ein rundes Muster in fünf Stufen auf der Textebene, das der Bildchip zu Raum und Figur dazuzählt. Text und Schein teilen sich also eine Ebene. Steht oben ein Hinweis, schaltet eine Unterbrechung unterhalb des Kastens von Text auf Schein um. Während eines Gesprächs geht der Schein derzeit aus.

## Platz

Obergrenze sind 6 MB, so viel wie bei den größten Spielen der Zeit. Belegt sind rund 5,4 MB, davon gut 4,9 MB Räume und eine halbe für Leute und Bewegung. Zwei Dinge halten den Platz klein:

- **Ähnliche Kacheln:** Wiese, Fels und Dachschindeln wiederholen sich fast, aber nie genau. `sparen.py` ersetzt Kacheln, deren Unterschied man kaum sieht, durch eine gemeinsame. Aus rund 150.000 Kacheln werden so 107.000. Im Dunkeln der Stollen und Keller ist weniger erlaubt, sonst gingen dort schwache Linien verloren. Gesichter, Schrift, dünne Streben und alles, was als Ding im Raum steht, wird strenger behandelt, die Kanzlei gar nicht angefasst. `zwischen/vorschau_<raum>.png` zeigt das Ergebnis.
- **Muster statt Karten:** Räume bestehen aus Blöcken zu 4×4 Kacheln, Hindernisse aus Mustern je Raumkachel. Gleiche Blöcke und Muster liegen nur einmal in der ROM.

Bis 4 MB baut `umrechnen.py` eine gewöhnliche HiROM, darüber von selbst eine ExHiROM. Dann liegen die ersten 4 MB ab `$C0`, der Rest ab `$40`, und der Kopf der ROM steht bei `$40FFC0`. Bank 0 zeigt in diesem Format auf den hinteren Teil: Das Programm darf seine Tabellen nur über Bank `$80` lesen.

Texte und Bilder werden nur im Hauptspiel geändert. Beim nächsten Bau kommen sie von selbst in die ROM.

## Prüfen

`vorlage.js` spielt das Original mit zufälligen Entscheidungen und schreibt mit. `pruefen.py` spielt dieselben Entscheidungen in der ROM nach, in einem Emulator ohne Fenster (`libretro-bsnes-mercury-accuracy` und `libretro-snes9x`), und vergleicht Texte, Antworten und Einträge ins Gutachten:

```bash
node vorlage.js
```

```bash
python3 pruefen.py nachspielen bsnes_mercury_accuracy 0 16
```

`laufen` und `reichweite` vergleichen Hindernisse, Tempo und was von wo aus untersucht werden kann.

`pruefen_raeume.py` prüft die Räume des Rundgangs. `bild` setzt das Bild unabhängig von der ROM aus den Daten zusammen und vergleicht jeden Bildpunkt, `leute` prüft, ob alle zu sehen sind, auf ihrem Weg bleiben und herschauen, wenn man nahe kommt, `wege` irrt umher und achtet auf Hindernisse, Tempo und verspätete Bilder (mit `SAAT=1` davor auf anderen Wegen), `tueren` geht durch jede Tür und setzt sich auf jeden Platz, `karte` wandert von einem Ort zu jedem anderen und prüft Auswahl, Dauer, Uhr und Ankunft (Orte 0 bis 8):

```bash
python3 pruefen_raeume.py bild bsnes_mercury_accuracy dorf,kirche
```

```bash
python3 pruefen_raeume.py karte snes9x 1
```

Auf einem echten SNES ist die ROM nicht erprobt.

## Schrift

Adobe Times in der Bitmap-Fassung von X.Org, Lizenz in `SCHRIFT-LIZENZ.txt`. Der Titel ist in Cormorant SC gesetzt (OFL, siehe `windows/schrift/`).
