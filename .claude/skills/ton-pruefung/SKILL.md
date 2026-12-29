---
name: ton-pruefung
description: Das „Gehör“ für FOAV-Videos. Pflicht, bevor ein Video mit Ton gezeigt wird, und wenn die Gründer sagen, dass Sounds stören, schrill, billig oder unpassend sind. Misst Lautheit, Spitzen, Schärfe, Knacken, Anschlag, Tempo, Tonart, Versatz zum Bild, zeichnet das Spektrogramm und vergleicht Kandidaten mit CLAP.
---
Skript: `marketing/foav-video/scripts/ton-pruefung.py` (im Ordner `marketing/foav-video` starten; braucht `pip install librosa soundfile matplotlib`).

1. `film out/final/<Name>.mp4`: Mix, Musik und jeder Effekt. Die Effektliste schreibt `scripts/ton_nacht.py` nach `out/ton/<Name>.json` (`{musik, bpm, effekte: [{name, bild, datei}]}`); ohne Liste wird nur der Mix geprüft.
2. `spektrum.png` in `out/ton-pruefung/<Name>/` **selbst ansehen**: senkrechte helle Striche bis über 3 kHz sind Zischen oder Klicks.
3. Neue Effekte aussuchen: Kandidaten nach `<Ordner>/<rolle>/*.wav` (klick, pop, whoosh, schlag, musik), dann `rollen <Ordner>`. CLAP läuft lokal, braucht einmal huggingface.co. Je Rolle die besten 3 vorschlagen.
4. Zweite KI (`zuhoerer`) nur, wenn `GEMINI_API_KEY` in `.env` steht **und** die Gründer nach Nennung der ungefähren Kosten zugestimmt haben. Nur Kritik zählt, die in beiden Durchgängen steht.
5. Klare Fehler (Tabelle) selbst beheben und neu messen. Geschmacksfragen: zwei Versionen zum Anhören geben.
6. Bericht: Tabelle Sound, Zeit, Messwert, Problem, Vorschlag. **Nie „klingt gut“ schreiben**, sondern was gemessen wurde und was nicht beurteilbar ist.

Grenzen in `G` am Anfang des Skripts. Nach Änderungen am Skript `selbsttest` laufen lassen.

## CLAP: Stand 29.12. (läuft)
- Neuer Container: `pip install --break-system-packages torch transformers librosa soundfile` (torch kommt von PyPI). Das Modell (rund 1,2 GB auf der Platte) lädt beim ersten Aufruf; die Adressen von Hugging Face sind in der Umgebung freigegeben.
- Ordner: `<ordner>/{klick,pop,schlag,glocke,whoosh,musik}/*.wav`. Immer einen absichtlich schlechten Klang dazulegen (Rechteck-Piep, Rauschen). Landet er nicht ganz unten, taugt die Beschreibung nicht.
- Die Werte hängen stark von der Wortwahl ab. Fällt ein Klang durch, mit zwei weiteren Beschreibungen gegenprüfen, erst dann ändern.
- Erster Fund: hohes Glöckchen (Note 82/87) klang nach Alarm, eine Oktave tiefer bei allen Beschreibungen besser. Zweite Fassung mit Holzklang: `GLOCKE=marimba python3 scripts/ton_nacht.py Offen --mux`.
