# Film 01 „0,3 Sekunden“ – Stand

Brief: `BRIEF_INPUT.md` (Gründer, 21.12.). Status: **READY_FOR_REVIEW** (Paket liegt hier, nichts geplant, nichts gepostet).

## Vor der Freigabe zu entscheiden
1. **Die Zahl.** Für „0,3 Sekunden“ gibt es keine Quelle. Die bekannte Studie nennt **0,05 Sekunden** (Lindgaard u. a. 2006, 50 Millisekunden) und misst, wie ansprechend eine Seite wirkt, nicht Vertrauen. `no-go.md`: keine erfundenen Zahlen. Der Film ist wie im Brief gebaut; die Zahl steht an einer Stelle (`CLAIM` in `marketing/film-03-sekunden/src/Reel.tsx`). Umstellen auf 0,05 Sekunden: etwa 10 Minuten.
2. **Architektur-Fahrt.** Jetzt ein Standbild mit Kamerafahrt (Higgsfield-Bild 81c2fd8f, 2 Credits). Ein echter Higgsfield-Clip (3–5 s, Kamera fährt über den Pool) geht erst nach Freigabe dieses Bildes als Startbild.

## Was vom Brief abweicht
- Monospace-Schrift nur für Stoppuhr und Skala (JetBrains Mono Thin), alle Texte in Geist.
- „Stille verkauft.“ steht beim MacBook und beim Handy, nicht über dem Himmel der Villa (Grau auf Blau ist nicht lesbar).
- Der Rahmen im Statement zeigt die Galerie der Seite, nicht den Fließtext direkt nach dem Seitenanfang.
- MacBook und Hand: die am 20.12. freigegebenen Startbilder B und F.

## Geprüft
- 1080×1920, 60 Bilder/s, 780 Bilder = 13,0 s, yuv420p, −14,0 LUFS, Spitze −1,2 dBFS.
- Alle Texte in der STRICT-Safe-Zone (`qa_sheet.png`), Titelbild im 3:4-Raster und im 1:1-Kern.
- Kein Preis, kein Vergleich, kein Aufruf, kein KI-Hinweis im Bild.
- Bild 0 zeigt Stoppuhr und Achse, Bewegung ab dem ersten Bild.
- Übergänge Bild für Bild angesehen (Fahrt durch die Achse, Wisch, beide Match-Cuts, Schnitte bei 9,0 und 11,2 s).
- **Nicht geprüft:** der Klang selbst (nur Pegel gemessen).

## Zwei Verbesserungsrunden
1. Hook-Zeile ragte in die TikTok-Zone → kleiner. Zeiger lief durch die Ziffern → Punkt als Marke. Übergang in Szene 2 überlagerte die neuen Zeilen → Fahrt beginnt früher. Rahmen zeigte am Ende Fließtext → Galerie.
2. Stoppuhr über die ganze Breite. „vertrauenswürdig wirkt.“ größer. Übergang MacBook → Villa als gleichmäßige Überblendung (vorher harte Kante). Handy größer im Bild. Rahmen größer. Ton neu abgemischt (Schläge leiser, Puls lauter).

## Higgsfield-Verbrauch
1 Bild (Villa hochkant), 2 Credits. Kein Video erzeugt.
