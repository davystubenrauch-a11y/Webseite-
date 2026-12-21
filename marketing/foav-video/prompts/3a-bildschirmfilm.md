Baue die Komposition "BildschirmFilm" (src/videos/BildschirmFilm.tsx): 1920×1200, 60 fps, 1200 Frames. Das ist der Film, der später im Vollbild auf einem Laptop läuft und abgefilmt wird. Halte dich an CLAUDE.md, aber TYPE_SAFE gilt hier nicht (Querformat, Sicherheitsabstand 96 px rundum).

ABLAUF
- 0–30: reines Obsidian. (Im Player steht der Film auf diesem Frame, bis ich die Leertaste drücke.)
- 30–150: Satz Wort für Wort, mittig, #F4F5F7: Frage, Antwort, neue Frage, jeweils per LineReveal an derselben Stelle: "Wie lange dauert ein erster Eindruck?" (ab Frame 30) → "Einen Blick." (ab Frame 84) → "Und was sieht man darin?" (ab Frame 114). Abgang ab Frame 138. Die Seite, die sich danach öffnet, ist die Antwort.
- 150–210: site-desktop-full.png (oberster Bildschirm) öffnet sich per clipPath inset von der Mittellinie, dabei Scale 1.06 → 1 mit SPRING.camera.
- 210–960: Die Seite fährt nach unten – nicht gleichmäßig, sondern in vier Etappen mit EASE.inOut, jede Etappe eine Bildschirmhöhe, dazwischen je 60 Frames Halt mit 2 % Push-in. In jedem Halt zeichnet sich ein 1.5-px-Rahmen in #F4F5F7 (oder Obsidian, je nach Untergrund) um das wichtigste Element.
- 960–1080: Die Seite schrumpft auf 60 % und kippt leicht (rotateX 10°, rotateY -8°, SPRING.device) vor Obsidian; daneben erscheint dieselbe Seite im DeviceMock (Handy-Ansicht, falls public/screens/site-mobile.mp4 existiert).
- 1080–1200: Beide Ansichten bleiben mit 2 % Push-in stehen. Keine Wortmarke im Bildschirm-Film: Sie erscheint nur einmal, im fertigen Reel.
- Musik ab Frame 30, letzter Ton auf Frame 1080, danach Ausklang.

Rendere nach out/final/BildschirmFilm.mp4 und zeig mir vorher Standbilder bei 0, 60, 180, 400, 700, 1000, 1150.
