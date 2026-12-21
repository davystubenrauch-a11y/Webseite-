Baue die Komposition "GleicherOrt" (src/videos/GleicherOrt.tsx): 1080×1920, 60 fps, 780 Frames, Serie "Gleicher Ort.". Halte dich an CLAUDE.md.

PROPS
- mode: "website" | "raum"
- ort: das Wort für den Ort, z. B. "Café", "Laden", "Praxis", "Wohnung"
- maengel: drei kurze Beschriftungen für das Vorher (je höchstens 3 Wörter). Nur was auf dem Vorher-Material wirklich zu sehen ist. Nicht erfinden: fehlen sie, frag mich.
- loesungen: die drei Gegenstücke für das Nachher, gleiche Reihenfolge.
- beispiel: true, wenn der Betrieb erfunden ist. Dann steht unten links in TYPE_SAFE durchgehend "Beispiel" in TYPE.label, Muted-Gray.

SCHLEIFEN-KETTE DIESES VIDEOS
Frage 1 (Frame 6): "Gleiches <ort>. Zwei Websites." – was ist der Unterschied? → Antwort: die drei Mängel → Frage 2 (Frame 290): "Und derselbe Ort so?" → Antwort: das Nachher mit den drei Lösungen → Auflösung von Frage 1 (Frame 620): "Gleiches <ort>. Anderer erster Eindruck." → Loop.

ABLAUF, MODUS "website"

A) 0–90 · Hook
- Frame 0: ort.jpg full-bleed, schon in Bewegung (Scale 1.08 → 1.04, EASE.drift). Unten ein Verlauf von transparent auf 55 % Obsidian, nur damit die Schrift lesbar ist.
- Frame 6: "Gleiches <ort>." (LineReveal, TYPE.hook, #F4F5F7). Frame 48: zweite Zeile "Zwei Websites."
- Ton: Raumatmosphäre des Ortes, noch keine Musik.

B) 90–330 · Vorher
- Das Foto schrumpft ohne Schnitt zu einer Karte oben in TYPE_SAFE (875×300, Radius 28) und bleibt dort bis Frame 720 stehen: Es ist der Anker "gleicher Ort".
- DeviceMock kommt mittig darunter an (SPRING.device, rotateX 14° → 0°) mit vorher.mp4.
- Die drei Mängel docken nacheinander mit je einer 1-px-Linie an die Stelle, die sie meinen (Frame 130, 180, 230). Stil: Text #F4F5F7 auf Graphite-Card, Radius 10, kein rotes Kreuz, kein Sticker. Auf jeden ein tick.wav.
- Frame 270–290: Der Bildschirminhalt wird nach oben weggewischt (EASE.in, 18 Frames, Bewegungsunschärfe). Der Gast ist weg. Die drei Beschriftungen fallen mit.
- Frame 290–330: allein in der Mitte die Frage: "Und derselbe Ort so?"
- Ton: riser.wav endet auf Frame 330.

C) 330–342 · 12 Frames Studio-White, nur Korn, absolute Stille.

D) 342–620 · Nachher
- hit.wav auf Frame 342. DeviceMock an exakt derselben Position, nachher.mp4 öffnet sich per clipPath inset von der Mittellinie (24 Frames, EASE.out). Die Ort-Karte steht wieder oben.
- Die drei Lösungen docken an denselben Positionen an wie vorher die Mängel (Frame 390, 440, 490). Gleiche Positionen sind Pflicht: So liest man den Vergleich ohne Erklärung.
- Die Seite scrollt langsam, Kamera 3 % Push-in. Musik setzt leise ein (falls vorhanden).

E) 620–720 · Auflösung
- Beide Geräte nebeneinander (Vorher links auf 85 % Größe und 70 % Deckkraft, Nachher rechts auf 100 %), beide stehen. Darunter: "Gleiches <ort>." / "Anderer erster Eindruck."

F) 720–780 · Loop
- Geräte und Text gehen per Masken-Abgang. Die Ort-Karte wächst zurück zum Vollbild und erreicht auf Frame 779 exakt den Zustand von Frame 0 (Scale 1.08). Kein Schlussbild, keine Wortmarke, das Watermark trägt die Marke.

ABLAUF, MODUS "raum"
- A wie oben, mit vorher.jpg als Vollbild und Hook "Gleiche <ort>." / "Nichts umgebaut."
- B: Push-in in den leeren Raum, die drei Mängel docken an (z. B. "Wirkt klein.", "Kein Maßstab.", "Kalt."), Frage: "Und derselbe Raum so?"
- C wie oben.
- D: nachher.jpg liegt deckungsgleich darüber und wird von links nach rechts aufgedeckt (clipPath inset, 40 Frames, EASE.inOut), an der Kante eine 2-px-Linie in #F4F5F7. Danach docken die drei Lösungen an denselben Positionen an.
- E: Die Linie fährt einmal zurück auf die Mitte und bleibt stehen: links vorher, rechts nachher. Text: "Gleiche <ort>." / "Nur eingerichtet."
- F: Linie fährt ganz nach rechts, vorher.jpg ist wieder Vollbild wie in Frame 0.

STIMME (fester Bestandteil dieser Serie)
- Sprachdateien in public/audio/gleicher-ort/: vo-hook-neugier.wav, vo-hook-these.wav, vo-hook-ehrlich.wav (je nach Variante, Start Frame 8), vo-frage.wav (Start Frame 292), vo-aufloesung.wav (Start Frame 622). Die Stimme spricht genau die Zeilen, die im Bild stehen.
- Solange eine Stimme läuft, Atmosphäre und Musik um 8 dB absenken. Fehlt eine Datei, sag es mir, statt stumm zu rendern.

HOOK-VARIANTEN (nur Abschnitt A, Rest identisch)
- "neugier": Gleiches <ort>. Zwei Websites.
- "these": Das <ort> ist gut. Die Website nicht.
- "ehrlich": So sah die Seite vorher aus. (nur bei echtem Kundenprojekt)

ABNAHME
1. Standbilder bei 0, 6, 48, 130, 280, 336, 342, 490, 660, 779. Prüfe: Sitzen die Lösungen pixelgenau an den Positionen der Mängel?
2. `npm run loopcheck -- GleicherOrt`.
3. Lieferumfang nach CLAUDE.md (Titelbild, Caption-Datei, drei Hook-Varianten). Render erst nach meinem OK.
