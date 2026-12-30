# Fassung für das SNES (Probe)

Eine ROM für das Super Nintendo, die aus dem normalen Spiel gebaut wird. Bisher enthalten: Titelbild, die Kanzlei in Wien mit allem, was man dort untersuchen kann, und das ganze Gespräch mit dem Grafen samt Porträts und Nahansichten. Danach endet die Probe.

Noch nicht enthalten: Ton, Speichern, das Notizbuch zum Nachlesen und alle weiteren Orte.

**Steuerung:** Steuerkreuz laufen, B halten eilen, A untersuchen, weiterlesen und wählen. B überspringt das Tippen.

## Bauen

Nötig sind Node mit Playwright, Python mit numpy und Pillow, `cc65` und die Schriften aus `xfonts-75dpi` (Debian/Ubuntu). Einmal `npm install` in diesem Ordner, dann:

```bash
./bauen.sh
```

Das Ergebnis ist `bau/tycha.sfc` (256 KB, HiROM, NTSC).

| Datei | Aufgabe |
|---|---|
| `ausgabe.js` | startet das Spiel im Browser und speichert Raum, Umrisse, Figuren, Porträts und Raumdaten |
| `schrift.py` | holt die Pixelschrift |
| `handlung.js` | übersetzt Gespräche und Bedingungen aus `js/rooms.js` in Befehle für die ROM und bricht die Texte um |
| `umrechnen.py` | rechnet Bilder auf Kacheln und Farbpaletten um und packt alles in ROM-Bänke |
| `spiel.s`, `rom.cfg` | das Programm selbst (65816-Assembler) und die Aufteilung der ROM |
| `pruefsumme.py` | trägt die Prüfsumme ein |

Texte und Bilder werden nur im Hauptspiel geändert. Beim nächsten Bau kommen sie von selbst in die ROM.

## Prüfen

`vorlage.js` spielt das Original mit zufälligen Entscheidungen und schreibt mit. `pruefen.py` spielt dieselben Entscheidungen in der ROM nach, in einem Emulator ohne Fenster (`libretro-bsnes-mercury-accuracy` und `libretro-snes9x`), und vergleicht Texte, Antworten und Einträge ins Gutachten:

```bash
node vorlage.js
```

```bash
python3 pruefen.py nachspielen bsnes_mercury_accuracy 0 16
```

`laufen` und `reichweite` vergleichen Hindernisse, Tempo und was von wo aus untersucht werden kann. Auf einem echten SNES ist die ROM nicht erprobt.

## Schrift

Adobe Times in der Bitmap-Fassung von X.Org, Lizenz in `SCHRIFT-LIZENZ.txt`. Der Titel ist in Cormorant SC gesetzt (OFL, siehe `windows/schrift/`).
