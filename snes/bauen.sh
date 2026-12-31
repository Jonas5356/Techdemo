#!/bin/bash
# Baut die ROM aus dem Spiel: Bilder und Daten holen, Schrift, Handlung, umrechnen, übersetzen
set -e; cd "$(dirname "$0")"; export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
node gespraeche.js; node ausgabe.js & node raeume.js; wait $!; node karte.js; python3 schrift.py; node handlung.js; python3 umrechnen.py
ca65 spiel.s -o bau/spiel.o -g --bin-include-dir bau; ld65 -C bau/rom.cfg bau/spiel.o -o bau/tycha.sfc -Ln bau/marken.txt
python3 pruefsumme.py bau/tycha.sfc
