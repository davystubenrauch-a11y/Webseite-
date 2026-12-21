Baue die Komposition "GefilmterBildschirm" (src/videos/GefilmterBildschirm.tsx): 1080×1920, 60 fps, 1440 Frames, aus public/footage/screen-take.mov. Halte dich an CLAUDE.md.

SCHNITT
- Finde in der Tonspur des Footage den Tastendruck (lauteste kurze Spitze in den ersten 4 Sekunden, mit ffmpeg messen). Schneide das Footage so, dass der Tastendruck auf Frame 90 liegt. Nenne mir die gefundene Zeit, bevor du weitermachst.
- Footage full-bleed (object-fit cover), keine Stabilisierung, keine Zooms von dir. Die Aufnahme bleibt eine einzige Einstellung ohne Schnitt.
- Bild: nur eine leichte Kontrastkurve, keine Farbtönung. Grain über allem.

TEXT
- Eine Textzeile steht AB FRAME 0 ohne Animation im Bild und bleibt bis Frame 1350: weißes Feld (Studio-White, Radius 18, Innenabstand 22/30 px), Text Obsidian, Gewicht 600, 46 px, höchstens zwei Zeilen, mittig, Oberkante bei y 290, maximale Breite 875 px.
- Text über Prop hookVariant:
  "neugier": Was wäre, wenn deine Website so aussähe?
  "these": Dieselbe Bäckerei. Eine andere Website.
  "ehrlich": Diese Website hat niemand bestellt. Wir wollten sehen, ob es geht.
- Watermark durchgehend. Sonst kein Text.

TON
- Frame 0–90: nur Originalton des Footage (Raum, Tastendruck), um 6 dB angehoben. Keine Musik.
- Ab Frame 90: die Musik aus public/audio/bildschirm/music.wav, synchron zum Film auf dem Laptop (der BildschirmFilm startet seine Musik 30 Frames nach dem Tastendruck, also hier auf Frame 120).
- Frame 120–240: Musik klingt wie aus dem Laptop (vorab mit ffmpeg eine Fassung mit lowpass bei 7 kHz erzeugen). Frame 240–300: Überblenden auf die volle, saubere Fassung.
- Originalton läuft die ganze Zeit sehr leise mit (-30 dB), damit der Raum spürbar bleibt.

SCHLUSS
- Frame 1350–1380: Footage dunkelt auf 35 % ab (EASE.inOut), Textzeile geht per Masken-Abgang.
- Frame 1380–1440: Wordmark "FOAV" mittig. Kein weiterer Text, kein Handlungsaufruf.

ABNAHME
- Standbilder bei 0, 45, 90, 150, 600, 1360, 1420. Prüfe: Ist die Textzeile bei Frame 0 vollständig lesbar und verdeckt sie den Laptop-Bildschirm nicht? Wenn doch, sag es mir, statt das Footage zu verschieben.
- Registriere drei Kompositionen für die drei Hook-Varianten. Render erst nach meinem OK.
