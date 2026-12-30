# Fassung für das SNES (im Bau)

Eine ROM für das Super Nintendo, die aus dem normalen Spiel gebaut wird. Im Titelbild stehen zwei Wege zur Wahl:

- **Neues Spiel:** die Kanzlei in Wien mit allem, was man dort untersuchen kann, und das ganze Gespräch mit dem Grafen samt Porträts und Nahansichten. Danach endet die Handlung vorerst.
- **Rundgang durchs Dorf:** das Dorf Hlyboke, die Kirche mit dem Altarraum, die Schenke mit der Stube, Mühle, Schmiede und vier Häuser, frei begehbar und zu allen sechs Tageszeiten. Noch ohne Leute, ohne Bewegtes und ohne Handlung.

Noch nicht enthalten: das Schloss, das übrige Tal, die Karte, Ton, Speichern und das Notizbuch zum Nachlesen.

**Steuerung:** Steuerkreuz laufen, B halten eilen, A untersuchen, hinsetzen, weiterlesen und wählen. B überspringt das Tippen. Im Rundgang wechselt SELECT die Tageszeit, START führt zurück zum Titel.

## Bauen

Nötig sind Node mit Playwright, Python mit numpy und Pillow, `cc65` und die Schriften aus `xfonts-75dpi` (Debian/Ubuntu). Einmal `npm install` in diesem Ordner, dann:

```bash
./bauen.sh
```

Das Ergebnis ist `bau/tycha.sfc` (2 MB, HiROM, NTSC).

| Datei | Aufgabe |
|---|---|
| `ausgabe.js` | startet das Spiel im Browser und speichert Figuren, Porträts, Nahansichten und die Dinge zum Untersuchen |
| `raeume.js` | speichert alle begehbaren Räume zu jeder Tageszeit: Bild, Umrisse, Hindernisse, Türen, Sitzplätze. Neue Räume kommen in die Liste `RAEUME` |
| `schrift.py` | holt die Pixelschrift |
| `handlung.js` | übersetzt Gespräche und Bedingungen aus `js/rooms.js` in Befehle für die ROM und bricht die Texte um |
| `raum_rechnen.py` | rechnet einen Raum in allen Tageszeiten auf Kacheln, Farbtabellen und Umrisse um |
| `umrechnen.py` | rechnet Figuren und Schrift um und packt alles in ROM-Bänke |
| `spiel.s`, `raum.s`, `rom.cfg` | das Programm selbst (65816-Assembler), darin `raum.s` für das mitlaufende Bild und das Verdecken, und die Aufteilung der ROM |
| `pruefsumme.py` | trägt die Prüfsumme ein |

## Wie große Räume auf den Schirm kommen

Das Dorf hat fast 9000 verschiedene Kacheln, in den Bildspeicher passen rund 1000. Deshalb liegt dort nur der sichtbare Ausschnitt als Ring aus 34 mal 29 Kacheln, und beim Gehen kommt immer die nächste Reihe dazu. Was vor der Figur steht, wird Bild für Bild als Umriss aus denselben Kacheln geschnitten und auf eine zweite Ebene gelegt. Verschwindet sie ganz hinter einem Haus oder Baum, scheint sie gerastert durch. Die Tageszeiten unterscheiden sich vor allem in der Farbtabelle; nur wo Licht oder Dinge anders sind, gibt es eigene Kacheln.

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

`pruefen_raeume.py` prüft die Räume des Rundgangs. `bild` setzt das Bild unabhängig von der ROM aus den Daten zusammen und vergleicht jeden Bildpunkt, `wege` irrt umher und achtet auf Hindernisse, Tempo und verspätete Bilder, `tueren` geht durch jede Tür und setzt sich auf jeden Platz:

```bash
python3 pruefen_raeume.py bild bsnes_mercury_accuracy dorf,kirche
```

 Auf einem echten SNES ist die ROM nicht erprobt.

## Schrift

Adobe Times in der Bitmap-Fassung von X.Org, Lizenz in `SCHRIFT-LIZENZ.txt`. Der Titel ist in Cormorant SC gesetzt (OFL, siehe `windows/schrift/`).
