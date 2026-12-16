# Ein Nachmittag auf Gut Ebersthal

Spielbare 2D-Techdemo im Pixel-Art-Stil klassischer Rollenspiele, märchenhaft statt realistisch: Als Gast erkundet man ein böhmisches Landhaus um 1900 mit Hof, Eingangshalle, Salon, Arbeitszimmer, Küche und Obergeschoss (Galerie, Gästezimmer, Kinderzimmer), untersucht Gegenstände und spricht mit den Bewohnern. Ein Kampfsystem gibt es noch nicht.

## Starten

Keine Abhängigkeiten, kein Build. `index.html` im Browser öffnen, oder einen beliebigen statischen Server im Ordner starten:

```bash
python3 -m http.server 8000
```

Steuerung: WASD oder Pfeiltasten laufen, Umschalt eilen, E oder Leertaste sprechen und untersuchen, Tab Effekte, M Ton.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/core.js` | Farbrampen, Dithering und ein Pixel-Maler mit schattierten Grundformen |
| `js/chars.js` | Figuren (40×68 Pixel, 4 Richtungen, Lauf- und Atembilder) und Besetzung |
| `js/portraits.js` | Dialog-Porträts (64×72 Pixel) mit Sprech- und Blinzelbild |
| `js/art_room.js` | Böden, Wände, Teppiche, Wandschmuck |
| `js/art_props.js` | Möbel und Requisiten in 3/4-Sicht |
| `js/art_upstairs.js` | Möbel und Spielzeug im Obergeschoss: Treppenschacht, Betten, Waschtisch, Schaukelpferd, Spielzeugeisenbahn |
| `js/art_garden.js` | Garten und Kulisse vor dem Haus, Fassade, Bäume, Gartenschmuck |
| `js/compose.js` | Szenen-Guss: gemeinsame Palette, Schlagschatten, Kontaktschatten, Grashalme und Dunst über ein ganzes Bild |
| `js/rooms.js` | Räume, Bewohner und alle Texte |
| `js/render.js` | Raumaufbau, Tiefensortierung, Lichtkarte, Lichtstrahlen, Staub |
| `js/game.js` | Steuerung, Kollision, Bewohner, Dialoge, Spielschleife |
| `js/audio.js` | Synthetisierter Klang über Web Audio |
| `tools/preview.html` | Vorschau aller Figuren-Sprites |
| `tools/portraits.html` | Vorschau aller Porträts |

Alle Grafiken und Klänge werden beim Start im Code erzeugt; es gibt keine Bilddateien. Jeder Sprite lässt sich später durch eine eigene Grafik ersetzen.
