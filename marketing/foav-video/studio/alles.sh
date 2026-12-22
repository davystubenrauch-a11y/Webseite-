#!/bin/bash
# Alle Einstellungen des Website-Reels nacheinander: studio/alles.sh <python mit bpy> <web.json> <Ordner mit Tafel-*> <Ziel>
# STUDIO_TMP muss gesetzt sein. Fertige Bilder werden übersprungen: nach einem Abbruch einfach noch einmal starten.
cd "$(dirname "$0")/.."
for e in 0-319 320-359 360-399 400-479 480-559 560-639 640-1159; do
  "$1" studio/dreh.py "$2" "$3" "$4" $e 80 24 2>&1 | grep --line-buffered -E "BILD|Error:|line "
done
ls "$4" | wc -l
