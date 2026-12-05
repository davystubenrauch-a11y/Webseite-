# FOAV Reel Studio

Reels (Instagram, TikTok, 9:16) aus HTML, ohne Higgsfield-Credits. Claude baut ein Reel als Webseite, die Bild für Bild gerendert wird. Credits braucht es nur, wenn ein Reel neue KI-Bilder oder KI-Videos braucht.

## Ordner
- `style.css`: FOAV-Stil für alle Reels (Farben, Schriften, sichere Ränder).
- `assets/`: Schriften, Logo, Bilder (Renderings, Fotos).
- `reels/<name>/index.html`: ein Reel. Enthält `window.DURATION` (Sekunden) und `window.renderAt(t)`.
- `referenzen/`: Vorbild-Reels oder Screenshots aus eurer Branche, die gut laufen.
- `exports/`: fertige Videos.

## So bestellt ihr ein Reel bei Claude
> „Neues Reel im Reel Studio: [Thema]. Ziel: [z. B. Makler sollen Rendering anfragen]. Material: [Bilder/Video]. Länge ca. 10–15 s.“

Claude baut es, schickt erst Vorschaubilder, dann das Video. Änderungen einfach sagen („Hook kürzer“, „Text größer“, „Preis weg“).

Befehle (für Claude):
- Vorschau: `node render.js reels/<name> --preview`
- Video: `node render.js reels/<name>` (optional `--audio musik.mp3`)

## Stilblatt
- **Monochrom** wie foav.de: Weiß auf Bild, dunkle Verläufe für Lesbarkeit, keine Akzentfarben.
- **Schrift:** Geist (Aussagen, fett), Instrument Serif kursiv für EIN Wort mit Gefühl.
- **Aufbau:** Hook in den ersten 1–2 Sekunden (Problem oder Vorher), dann die Verwandlung, am Ende Abspann mit Logo, einem Satz, Preis „ab …“ und foav.de-Adresse.
- **Sichere Zonen:** oben 250 px und unten 440 px frei von Kernaussagen (dort liegen Instagram-Name, Text, Knöpfe).
- **Ehrlich:** KI-Inhalte mit „Visualisierung · mit KI erstellt“ kennzeichnen, keine erfundenen Kunden, Zahlen oder Bewertungen, nie Essen/Produkte per KI erfinden.
- **Ton:** Musik am besten direkt in Instagram/TikTok als Trend-Sound auswählen (mehr Reichweite, lizenzfrei innerhalb der App). Text im Video so, dass es auch ohne Ton funktioniert.

## Reel-Ideen (mit vorhandenem Material, 0 Credits)
1. **Vom Grundstück zum Haus** – fertig: `exports/haus-tag-nacht.mp4` (ruhig, nur Fotos)
2. **Renderings mit Motion** – fertig: `exports/renderings-motion.mp4` (Hook, Render-Raster, Karte mit Tageszeiten, echtes Wohnungsvideo, Bad-Wischer, Abspann)
2. **Echt oder KI?** – Rendering zeigen, Frage einblenden, Auflösung mit Vorher-Foto.
3. **Leere Wohnung → eingerichtet** (Wohnung vorher/nachher, Regler-Wisch).
4. **Altes Bad → neues Bad** (Bad vorher/nachher).
5. **Website in 7 Tagen** – Bildschirmaufnahme einer FOAV-Website, Schritte 1-2-3.
6. **NFC in 10 Sekunden** – Platte, Handy dran, Bewertungsseite öffnet sich.
7. **Café-Werbefilm: Handyfoto → Film** (vorhandener Café-Spot).

## Untertitel und Stimme (später)
Für gesprochene Reels: Whisper (Untertitel aus Sprache) und eine Sprecherstimme. Kostenlose Stimmen sprechen Deutsch oft schlecht; bei Bedarf eigene Stimme aufnehmen (wirkt am echtesten) oder Higgsfield/ElevenLabs.
