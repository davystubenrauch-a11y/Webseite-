Baue die Komposition "Anatomie" (src/videos/Anatomie.tsx): 1080×1920, 60 fps, 2000 Frames, Musik 90 BPM (beat = 40 Frames, bar = 160 Frames, als Konstanten aus einer Prop bpm berechnen). Halte dich an CLAUDE.md.

IDEE
Eine echte Kundenseite wird in vier Schritten zerlegt. Unter dem Bild läuft eine Strukturleiste mit, die zeigt, wo wir sind. Vorbild für den Aufbau ist refs/ (Produktfilm mit Strukturleiste): sehr wenige harte Schnitte, jedes Bild verwandelt sich ins nächste. Text, Farben und Motive sind unsere.

LAYOUT (fest, über das ganze Video)
- Hintergrund: Stage "dark".
- Bühnenkarte: x 65–940, y 290–1070 (875×780), Radius 40, Studio-White, overflow hidden. ALLES Szenische spielt in dieser Karte.
- Strukturleiste: y 1110–1180, vier gleich breite Felder mit 16 px Abstand, Radius 14, Beschriftung in TYPE.label: "Blick", "Vertrauen", "Angebot", "Anfrage". Inaktiv: Graphite-Card mit Muted-Gray-Text. Aktiv: Studio-White mit Obsidian-Text. Der Wechsel läuft als clipPath-Wipe von links nach rechts über 14 Frames mit EASE.inOut.
- Taktlineal: y 1204–1232, 50 feine Striche in Muted-Gray, jeder vierte höher. Ein 2 px breiter Abspielstrich in #F4F5F7 läuft gleichmäßig von links nach rechts über die gesamte Länge (das ist die einzige erlaubte lineare Bewegung, weil sie eine Uhr ist).
- Watermark oben links in der Karte. Grain über allem.

ABLAUF (Abschnittsgrenzen liegen auf Taktanfängen)

A) 0–160 · Auftakt (kein Feld aktiv)
- Frame 0 ist schon Bewegung: DeviceMock mit site-mobile.mp4 steigt von unten in die Karte (translateY 60 % → 0, rotateX 22° → 8°, SPRING.device).
- Hinter dem Handy steht riesig "startseite" in Surface-Gray (Gewicht 700, 220 px, vom Handy teilweise verdeckt), Laufweite zieht sich von +0.04em auf -0.035em zusammen.
- Die Freisteller aus public/photos/cutouts schweben auf drei Tiefenebenen um das Handy (translateZ aus CAMERA.layers, langsame Rotation ±4°, Parallax bei leichtem rotateY der ganzen Szene von -5° auf +5°).
- Ab Frame 8 oben in der Karte: "Vier Dinge entscheiden, ob Gäste bleiben." (LineReveal, TYPE.line, Obsidian). Abgang ab Frame 130. Das ist die Frage des Videos; sie wird erst in Abschnitt E beantwortet. Das Feld "Anfrage" trägt von Frame 0 an einen kleinen Punkt (8 px, #F4F5F7), der alle 80 Frames einmal pulsiert: Dort liegt die Auflösung.

B) 160–640 · Feld "Blick"
- Übergang ohne Schnitt: Kamera fährt in den Handy-Bildschirm, bis er die Karte füllt (Scale mit SPRING.camera), Rahmen und Freisteller verlassen das Bild nach außen.
- Frame 240: Karte wird weiß (Bildschirminhalt zieht sich per clipPath inset zur Mittellinie zusammen). Satz Wort für Wort, DUR.wordStagger: "Ein Gast entscheidet" / "in einem Blick."
- Frame 400: Satz weg. Das Wort "klar" erscheint groß (260 px) mit sichtbaren Hilfslinien: Grundlinie, x-Höhe, Versalhöhe und senkrechte Linien an den Buchstabenkanten, 1 px Muted-Gray, die sich von der Mitte nach außen zeichnen (EASE.out, 20 Frames). Die Buchstaben starten mit +0.3em Laufweite und schließen sich.
- Frame 520: Hilfslinien ziehen sich zurück, site-hero.png skaliert aus der Mitte auf (Scale 0.7 → 1, SPRING.card). Drei Beschriftungen docken mit je einer 1-px-Linie an: "Was." an die Überschrift, "Wo." an die Adresse, "Für wen." an das Bild. Versatz 12 Frames. In den letzten 40 Frames des Abschnitts unten in der Karte die nächste Frage: "Aber glaubt er es?"

C) 640–1120 · Feld "Vertrauen"
- Übergang ohne Schnitt: site-hero.png schrumpft und wird zu einer von 10–12 Kacheln, die sich als Ellipse um die Kartenmitte anordnen (echte Fotos aus public/photos, Radius 18). Kacheln kommen gestaffelt (6 Frames Versatz) mit SPRING.card aus Scale 0.6 und 10 px Unschärfe.
- Der Ring dreht sich über den ganzen Abschnitt um 8°; jede Kachel hat eine eigene kleine Gegenbewegung.
- In der Mitte: "Echte Fotos." (Frame 700), per LineReveal ersetzt durch "Echte Stimmen." (Frame 900).
- Eine Kachel ist ein Bewertungs-Ausschnitt. Text dafür NICHT erfinden: Platzhalter [Bewertung mit Freigabe] einsetzen und mich fragen.
- Letzte 40 Frames des Abschnitts, mittig statt "Echte Stimmen.": "Und findet er, was er sucht?"

D) 1120–1600 · Feld "Angebot"
- Übergang ohne Schnitt: Eine Kachel (Speisekarte/Leistungen) wächst, bis sie die Karte füllt, und wird zur laufenden Aufnahme site-mobile.mp4 an der Stelle des Angebots.
- Ein eigener Mauszeiger (einfacher Pfeil, Obsidian mit 1 px weißer Kontur) fährt mit EASE.inOut ins Bild und tippt auf einen Eintrag (SPRING.micro: Scale 1 → 0.92 → 1). Die Kamera in der Karte fährt dabei von Scale 1 auf 1.6 zum getippten Element (SPRING.camera).
- Ein Rahmen (1.5 px, Obsidian) zeichnet sich per stroke-dashoffset um die Preisliste. Unten in der Karte: "Ohne Suchen." (ab Frame 1400), in den letzten 40 Frames ersetzt durch "Und dann?"

E) 1600–1920 · Feld "Anfrage"
- Karte: DeviceMock frontal, darin die Aufnahme, wie der Knopf "Reservieren" oder "Anrufen" getippt wird. Den Tipp zeigst du mit einem Berührungsring (Kreis, der von 0 auf 90 px wächst und ausblendet, SPRING.micro). Keine KI-Hände.
- Auf dem Tipp (Frame 1760) Zeitlupe: Wiedergabe von 100 % auf 30 % und zurück über 60 Frames (Zeit selbst umrechnen, nicht playbackRate springen lassen).
- Text: "Ein Tipp." Damit ist die Frage vom Anfang beantwortet; danach kommt keine Erklärung mehr.

F) 1920–2000 · Schluss (kein Feld aktiv, bewusst kurz: 80 Frames)
- Die Karte füllt sich per clipPath circle vom Tipp-Punkt aus mit public/plates/anatomie/raum.mp4 (object-fit cover, Push-in 3 %).
- Wordmark "FOAV" in #F4F5F7 mittig über der Plate, darunter ein 40 % dunkler Verlauf nur hinter der Schrift. Kein weiterer Text.
- Letzte 20 Frames: Abspielstrich erreicht das Ende, Musik klingt aus.

STIMME (optional)
- Fünf Sprachdateien in public/audio/anatomie/, jede startet 2 Frames nach ihrer Textzeile: vo-hook.wav (Frame 10), vo-frage1.wav (Frame 602), vo-frage2.wav (Frame 1082), vo-frage3.wav (Frame 1562), vo-antwort.wav (Frame 1766). Die Stimme spricht genau die Zeile, die im Bild steht.
- Solange eine Stimme läuft, Musik um 8 dB absenken (Übergang je 8 Frames). Fehlt eine Datei, bleibt diese Zeile stumm.

REGELN FÜR DIESES VIDEO
- Schleifen-Kette: Jeder Abschnitt beantwortet die Frage des vorigen und endet mit der nächsten Frage. Keine Frage bleibt länger als einen Abschnitt offen, außer der vom Anfang.
- Höchstens 3 harte Schnitte im ganzen Film. Jeder Abschnittswechsel ist eine Verwandlung (ein Element wird zum nächsten Bild).
- Kein Abschnitt sieht aus wie der vorige: Gerät → Schrift → Fotoring → Oberfläche mit Zeiger → Gerät frontal → echtes Bild.
- Jeder Feldwechsel der Leiste liegt exakt auf einem Taktanfang und bekommt einen leisen Tick (public/audio/anatomie/tick.wav, falls vorhanden).

ABNAHME
1. Baue zuerst nur Layout, Leiste und Abschnitt A. Standbilder bei Frame 0, 8, 40, 100, 159 zeigen. Auf mein OK warten.
2. Dann B bis F. `npm run stills -- Anatomie`, zusätzlich je ein Standbild 20 Frames vor und nach jeder Abschnittsgrenze.
3. Berichte: Welche Dateien fehlten und wurden durch Platzhalter ersetzt? Wo steht etwas länger als 12 Frames still?
4. Erst nach meinem OK: `npm run final -- Anatomie`.
