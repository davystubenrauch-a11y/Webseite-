Baue die Komposition "Stakkato" (src/videos/Stakkato.tsx): 1080×1920, 60 fps, 600 Frames. Halte dich an CLAUDE.md und nutze nur Werte aus den Tokens.

IDEE
Ein Satz, ein Wort pro Bild, der Hintergrund wechselt bei jedem Wort zwischen hell und dunkel, die Wörter werden immer schneller, am Ende ein Schlag und Stille. Vorbild für den Rhythmus ist refs/ (Wort-Stakkato), aber Text, Farben und Schrift sind unsere.

TEXT (alles klein geschrieben, genau so)
1 deine · 2 website · 3 ist · 4 kein · 5 flyer. · 6 sie · 7 ist · 8 empfang · 9 schaufenster · 10 visitenkarte · 11 verkäufer · 12 erster eindruck · 13 vertrauen · 14 tempo · 15 klarheit · 16 anfragen · 17 immer · 18 geöffnet.

DAUER PRO WORT in Frames (als Array, Startframes daraus berechnen, nichts von Hand eintragen)
[44, 40, 36, 32, 48, 30, 28, 28, 26, 24, 22, 24, 20, 18, 18, 16, 24, 78]
Summe 556. Kein Wort darf kürzer als 12 Frames stehen (Schutz vor zu schnellem Hell-Dunkel-Flackern) – baue dafür eine Prüfung ein, die beim Start einen Fehler wirft.

BILD
- Wort 1 auf Stage "light" (Text Obsidian), Wort 2 auf Stage "dark" (Text #F4F5F7), danach immer abwechselnd. Der Wechsel ist ein harter Schnitt, kein Übergang.
- Jedes Wort mit WordBeat: zentriert in TYPE_SAFE, Gewicht 700, Laufweite -0.035em, maximale Schriftgröße 168 px, automatisch verkleinert, bis es in 875 px passt. "erster eindruck" steht zweizeilig.
- Ankunft jedes Wortes: 5 Frames Unschärfe 14 px → 0, Scale 1.04 → 1. Kein Abgang.
- Wort 5 "flyer." ist die einzige Hervorhebung: maximale Schriftgröße 300 px statt 168, und die ganze Stage macht einen Punch-in von Scale 1.00 auf 1.03 mit SPRING.micro. Keine Farbe.
- Wort 18 "geöffnet." wird getippt: ein Zeichen alle 4 Frames (9 Zeichen = 36 Frames), danach blinkt ein schmaler Cursor-Strich zweimal (je 10 Frames an, 10 aus), Rest stehen lassen.
- Der Lichtfleck der Stage wandert über die ganze Länge langsam diagonal; pro Wort zusätzlich Scale-Drift 1.00 → 1.015. Grain über allem.
- Watermark durchgehend.

SCHLUSS
- Frame 556–580: "geöffnet." bleibt stehen, ab Frame 568 Masken-Abgang nach oben. Kein Schlussbild und keine Wortmarke: Die Marke trägt das Watermark, das auf dem Schlag (Frame 478) von 60 % auf 100 % Deckkraft geht.
- Frame 580–600: harter Wechsel auf Stage "light", leer. Frame 599 muss zu Frame 0 passen (gleiche Stage, gleicher Lichtfleck-Startpunkt), damit das Reel sauber loopt.
- Zwischen dem Ende des letzten Wortes und dem Loop liegen höchstens 44 Frames. Ein längerer Abspann kostet am Ende Zuschauer.

TON (Dateien in public/audio/stakkato/)
- riser.wav so platzieren, dass sein Ende exakt auf Frame 478 liegt (Start von Wort 18). Lautstärke von 0.35 auf 1.0 ansteigend.
- hit.wav auf Frame 478.
- tick.wav auf jedes getippte Zeichen (Frame 478, 482, 486 …), Lautstärke 0.5.
- Ab Frame 514 absolute Stille bis zum Ende.
- Fehlt eine Datei: stumm bauen und mir sagen, welche fehlt.

STIMME (optional, empfohlen)
- Die Stimme spricht nur den ersten Satz, eine Datei pro Hook-Variante: public/audio/stakkato/vo-hook-these.wav, vo-hook-neugier.wav, vo-hook-ehrlich.wav. Start auf Frame 4. Miss die Wortanfänge in der Aufnahme und lege die Wechsel von Wort 1 bis 5 darauf. Die Summe der ersten fünf Dauern bleibt 200 Frames: Ist die Aufnahme kürzer, steht "flyer." entsprechend länger.
- Ab Wort 6 spricht niemand mehr. Dort gilt das Dauer-Array, und der Riser trägt das Tempo. So öffnet die Stimme die Frage, und der Rhythmus beantwortet sie.
- Fehlt die Datei einer Variante, läuft diese Variante ohne Stimme.

HOOK-VARIANTEN (Prop hookVariant, ändert nur Wort 1–5, Dauern bleiben)
- "these": deine · website · ist · kein · flyer.
- "neugier": die meisten · websites · sind · nur · flyer.
- "ehrlich": unsere · erste · website · war ein · flyer.
Registriere drei Kompositionen: Stakkato-These, Stakkato-Neugier, Stakkato-Ehrlich.

ABNAHME
1. `npm run stills -- Stakkato-These` und zeig mir zusätzlich je ein Standbild 3 Frames nach Start von Wort 1, 5, 9, 12 und 18.
2. Prüfe selbst und berichte: Liegt jedes Wort innerhalb TYPE_SAFE? Ist "visitenkarte" noch mindestens 110 px groß? Stimmt die Summe der Dauern?
3. `npm run loopcheck -- Stakkato-These`.
4. Erst nach meinem OK: `npm run final` für alle drei Varianten.
