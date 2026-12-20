# Video 01 „Der 15.000-€-Reality-Check“ (Webseiten, 18 s, ohne Stimme)

Remotion 4, 60 fps, 1080×1920, nach `marketing/pipeline/MASTER-PROMPT.md` und dem Brief in
`marketing/pipeline/exports/2026-12-20_website-kontrast/BRIEF_INPUT.md`. Farben: FOAV Monochrom (Tokens aus `design/tokens.css`);
Farbe kommt nur aus der gezeigten Website und den Geräte-Bildern. Kein KI-Hinweis im Bild (Regel der Gründer).

- Szenen (`src/Reel.tsx`, Schnitte auf dem Beat, 100 BPM):
  Hook 0–1,8 s (überladene Standard-Website schräg im Raum, „Eine Website für bis zu 15.000 €.“, Wisch ins Dunkle bei 1,6 s) →
  Open Loop 1,8–4,2 s (Linie zeichnet sich, „Schau dir an, was du bei uns stattdessen bekommst.“ / „Und warte auf den Preis am Ende.“) →
  Hero 4,2–8,4 s (MacBook gleitet von unten herein, Villa-Scogliera-Seite, Pill „Kein Baukasten“) →
  Handy 8,4–11,4 s (Match-Cut in den Bildschirm, Hand mit iPhone, „In 7 Tagen live.“ / „Ohne monatliches Hosting-Abo.“) →
  Rechnung 11,4–14,7 s (Karte: Agentur durchgestrichen, bei 12,9 s „ab 399 €“, dann „0 € Hosting/Monat“) →
  CTA 14,7–18 s (Logo, Knopf „foav.de“, „Festpreis vorab. Antwort in 24 h.“).
- Geräte: `public/macbook.jpg` (Startbild B) und `public/hand.jpg` (Startbild F) sind freigegebene Higgsfield-Bilder mit schwarzem
  Bildschirm. Die Display-Ecken und die Notch stehen in `src/quads.json` (aus den Bildern vermessen).
- Bildschirm-Inhalt: `python3 composite.py` nimmt die ganzseitigen Bildschirmfotos der FOAV-Beispielseite
  (`public/media/ref-villa-desk.webp`, `ref-villa-mob.webp`), scrollt sie in Bruchteilen eines Pixels und setzt sie perspektivisch
  ein → `public/clips/mac_villa.mp4`, `hand_villa.mp4`. Finger (Hautfarbe: Rot minus Blau) und Notch bleiben vor dem Bildschirm,
  über der mobilen Seite liegt eine Statusleiste in der Farbe des Seitenanfangs. Prüfbilder: `python3 composite.py test <ordner>`.
- Ton: `python3 gen_audio.py` → `public/audio.mp3` (alles selbst synthetisiert: Raumklang, Whoosh 1,6 s, Bass-Drop 1,8 s, Beat,
  Stille 12,6–12,9 s, Thump 12,9 s, Schlussakkord 16,2 s).
- Rendern: `npx remotion render WebsiteKontrast out/master_raw.mp4 --crf=16`, danach mit ffmpeg `yuv420p` (tv range) und Lautheit
  in zwei Durchgängen auf −14 LUFS. Prüfen: `DEBUG=1 node stills.mjs <ordner> <sekunden…>`, Titelbild `COMP=Cover SCALE=1 PNG=1 node stills.mjs <ordner> 0`,
  Prüfblatt `python3 ../pipeline/tools/qa_sheet.py <video> <titelbild> <ziel.png> 0.9 3.4 13.7 17.3`.
