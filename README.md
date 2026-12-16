# Das Tal der Tycha

Erzählspiel in Pixel-Art im Stil klassischer Rollenspiele, Galizien im Herbst 1900. Der Wiener Verwalter Anton Hollerer soll für seinen Dienstherrn, Graf Teodor Wyszomirski, ein ererbtes Gut in einem abgelegenen Karpatental schätzen. Er spricht weder Polnisch noch Ruthenisch und ist auf Übersetzer angewiesen, denen nicht immer zu trauen ist. Story, Figuren und Planung stehen in [`docs/EXPOSE.md`](docs/EXPOSE.md).

Spielbar ist bisher der Prolog: die Kanzlei des Grafen in Wien, die Fahrt mit der Lokalbahn und die Ankunft am Bahnhof Turzany. Die frühere Techdemo „Ein Nachmittag auf Gut Ebersthal“ liegt auf dem Branch `ebersthal-demo`.

## Starten

Keine Abhängigkeiten, kein Build. `index.html` im Browser öffnen, oder einen beliebigen statischen Server im Ordner starten:

```bash
python3 -m http.server 8000
```

Steuerung: WASD oder Pfeiltasten laufen, Umschalt eilen, E oder Leertaste sprechen und untersuchen, N Notizbuch (Gutachten und Wörterbuch), Tab Effekte und Testschalter, M Ton. Der Spielstand wird im Browser gespeichert.

## Spielsysteme

- **Übersetzung:** Polnische und ruthenische Sätze erscheinen im Original. Eine Übersetzung steht nur darunter, wenn ein Übersetzer in der Szene ist, und sie muss nicht stimmen. Gelernte Wörter werden im Original markiert.
- **Gutachten:** Untersuchte Dinge landen mit Schätzwert im Notizbuch, gegliedert nach Grundlagen, Gebäuden, Grund und Boden, Beweglichem, Vergleichspreisen und Anmerkungen.
- **Nahansichten:** Dokumente und Bilder (Fotografie, Katastermappe) werden realistisch und ohne Pixelpalette gezeigt.
- **Tageszeiten und Laterne:** Morgen bis Nacht mit eigener Licht- und Farbstimmung; nachts trägt man eine Laterne.
- **Begleiter:** Eine Figur kann mitgehen, folgt dem Spieler und übersetzt.
- **Karten-Baukasten:** Außenorte werden aus Zeichenrastern gebaut (Gras, Weg, Pflaster, Bahnsteig, Schotter, Feld, Wasser) mit ausgefransten Übergängen und Gleisen.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/core.js` | Farbrampen, Dithering und ein Pixel-Maler mit schattierten Grundformen |
| `js/state.js` | Spielzustand, Merker, Tageszeiten, Gutachten, Wörterbuch, Speichern |
| `js/chars.js` | Figuren (40×68 Pixel, 4 Richtungen, Lauf- und Atembilder, Sitzhaltung) und Besetzung |
| `js/portraits.js` | Dialog-Porträts (64×72 Pixel) mit Sprech- und Blinzelbild |
| `js/art_room.js` | Böden, Wände, Teppiche, Wandschmuck |
| `js/art_props.js` | Möbel und Requisiten in 3/4-Sicht |
| `js/art_upstairs.js` | Aus der Ebersthal-Demo, als Bibliothek erhalten: Möbel und Spielzeug im Obergeschoss, Treppenschacht, Betten, Waschtisch, Schaukelpferd, Spielzeugeisenbahn |
| `js/art_garden.js` | Aus der Ebersthal-Demo: Barockgarten, Fassade, Bäume, Gartenschmuck |
| `js/art_map.js` | Karten-Baukasten für Außenorte, Bahnhof, Lokomotive, Waggon, Leiterwagen, Karpatenwald |
| `js/art_travel.js` | Kanzlei in Wien und Abteil mit vorbeiziehender Landschaft |
| `js/views.js` | Nahansichten: Fotografie des Onufry, Katastermappe von 1852 |
| `js/compose.js` | Szenen-Guss: gemeinsame Palette, Schlagschatten, Kontaktschatten, Grashalme und Dunst über ein ganzes Bild |
| `js/rooms.js` | Orte, Figuren und alle Texte des Prologs |
| `js/render.js` | Raumaufbau, Tiefensortierung, Lichtkarte, Tageszeit, Laterne, Lichtstrahlen, Staub |
| `js/game.js` | Steuerung, Kollision, Begleiter, Dialoge mit Übersetzung, Notizbuch, Nahansicht, Spielschleife |
| `js/audio.js` | Synthetisierter Klang über Web Audio |
| `tools/preview.html` | Vorschau aller Figuren-Sprites |
| `tools/portraits.html` | Vorschau aller Porträts |

Alle Grafiken und Klänge werden beim Start im Code erzeugt; es gibt keine Bilddateien. Jeder Sprite lässt sich später durch eine eigene Grafik ersetzen.
