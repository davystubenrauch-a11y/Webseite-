---
name: video-shotcraft
description: 124 Rezeptkarten für Kamerafahrten, Schrift, Übergänge und Rhythmus in Remotion-Produktfilmen, mit Beispielcode. Verwenden, wenn ein FOAV-Video neue Einstellungen oder Übergänge braucht oder die Gründer „Video Shotcraft“ nennen.
---

1. `bash .claude/skills/bibliotheken.sh video-shotcraft` (gibt `LIB` aus).
2. Karten: `$LIB/references/shots/<gruppe>/*.md`. Passende Karte ganz lesen, dann den dort genannten Code in `$LIB/demos/`. Regeln zu Bild und Prüfung: `$LIB/references/aesthetic-rules.md`, `final-review.md`.
3. Umsetzen in `marketing/foav-video` mit unseren Werten aus den Tokens, nicht mit Farben und Logos der Vorlage.

Abweichend von der Original-Anleitung (`$LIB/SKILL.md`) gilt bei FOAV: keine Töne von Freesound oder Musik aus der Bibliothek (Ton macht `scripts/ton.py`), nichts hochladen oder auf der Galerie-Seite des Autors einreichen, keine Werbung für den Autor, nicht über `upload_post.py` posten.
