---
name: foav-video-lernen
description: Videos ansehen und daraus lernen (YouTube-Links, TikTok/Instagram-Reels, eigene Videos). Verwenden, wenn die Gründer einen Video-Link oder eine Videodatei schicken, „schau dir das Video an“, „lern daraus“, „mach so ein Video wie das hier“ oder „was macht der in dem Video gut“ sagen. Ergebnis landet im FOAV-Lernbuch.
---

# Videos ansehen und daraus lernen

Antworten an die Gründer: Deutsch, kurz, einfach.

## 1. Video holen

| Quelle | Weg | Kosten |
|---|---|---|
| YouTube-Link (youtube.com, youtu.be, auch Shorts) | Higgsfield `video_analysis_create` mit `youtube_url` | Credits je Analyse |
| Videodatei vom Gründer (Reel, TikTok, eigenes Video) | Datei liegt im Upload → selbst ansehen (Schritt 2b) | 0 Credits |
| TikTok-/Instagram-Link | Diese Hosts sind in der Cloud-Umgebung gesperrt → Gründer bitten, das Video zu speichern und als Datei zu schicken | 0 |

youtube.com selbst ist im Netzwerk gesperrt, deshalb nie `yt-dlp` versuchen. Higgsfield holt das Video auf seiner Seite.

## 2a. YouTube über Higgsfield

1. `get_memory` einmal pro Sitzung (Higgsfield-Regel).
2. `video_analysis_create`:
   - `mode: "glance"` für Zusammenfassung oder eine Frage,
   - `mode: "deep"` für eine Zeitleiste mit Schnitten, Kamera, Text im Bild, Sprache, Musik (für „mach so ein Video wie das“),
   - `prompt` mit der konkreten Frage, z. B. „Welcher Hook in den ersten 2 Sekunden, wie oft wird geschnitten, welche Texte stehen im Bild, wie endet das Video?“
3. Vorher sagen: Je länger das Video, desto ungenauer die Szenenliste. Bei langen Videos (über 10 Minuten) lieber gezielte Fragen statt Storyboard.
4. `video_analysis_status` alle 30–60 s abfragen (dauert meist 3–5 Minuten), nicht öfter.

## 2b. Datei selbst ansehen (0 Credits)

```bash
D=<scratchpad>/video-lernen/<name>; mkdir -p $D
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of csv=p=0 VIDEO
# Kontaktbogen: 1 Bild pro Sekunde, 8 nebeneinander
ffmpeg -v error -i VIDEO -vf "fps=1,scale=240:-2,tile=8x2" -frames:v 1 $D/bogen-%02d.jpg
# Erste 3 Sekunden genau (Hook): 4 Bilder pro Sekunde
ffmpeg -v error -t 3 -i VIDEO -vf "fps=4,scale=240:-2,tile=12x1" -frames:v 1 $D/hook.jpg
# Schnitte finden
ffmpeg -i VIDEO -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -o "pts_time:[0-9.]*"
# Ton: Lautheit, Pausen (Stimme vs. Musik)
ffmpeg -i VIDEO -af silencedetect=n=-35dB:d=0.3 -f null - 2>&1 | grep silence_
```
Bilder mit dem Read-Werkzeug ansehen. Ist Sprache wichtig und gibt es keine Untertitel im Bild, die Datei zusätzlich über Higgsfield (`media_upload` → `video_analysis_create` mit `video_input_id`) analysieren lassen.

## 3. Auswerten (immer diese Punkte)

- **Hook (0–2 s):** Was sieht und hört man zuerst? Text im Bild?
- **Schnitt:** Schnitte pro 10 s, längste Einstellung.
- **Aufbau:** Problem → Wendung → Lösung → Aufforderung? Open Loop?
- **Text im Bild:** Schrift, Größe, Position, Wort-für-Wort?
- **Ton:** Stimme (Ich/Du, Tempo), Musik, Geräusche.
- **Ende:** Aufforderung, Logo, Schleife?
- **Was davon passt zu FOAV** (Websites, KI-Werbevideos, Renderings, NFC) und **was nicht** (keine erfundenen Zahlen/Bewertungen, kein Preis im Video, KI kennzeichnen, keine fremden Marken/Figuren).

## 4. Festhalten

- Kurze Antwort an die Gründer: 3–6 Punkte „Das macht das Video gut“ + „So übernehmen wir das“.
- Brauchbares in `.claude/skills/foav-lernbuch/lernbuch.md` unter „Gelernt aus Videos“ eintragen: Datum, Quelle (Titel/Kanal, Link), die Regeln in einem Satz je Punkt. Keine langen Zitate abschreiben (Urheberrecht), nur die Erkenntnis.
- Nie ein fremdes Video nachbauen (gleiche Figuren, Texte, Musik, Look). Nur die Machart übernehmen.
