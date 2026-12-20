# Video 01 „Website-Kontrast“ (Webseiten, 12,5 s, ohne Stimme)

Remotion 4, 60 fps, 1080×1920, nach `marketing/pipeline/MASTER-PROMPT.md` und dem Brief in
`marketing/pipeline/exports/2026-12-20_website-kontrast/BRIEF_INPUT.md`. Farben: FOAV Monochrom (Tokens aus `design/tokens.css`),
Farbe kommt nur aus den echten Bildschirmaufnahmen.

- Szenen (`src/Reel.tsx`): Hook 0–1,8 s (überladene Standard-Website zoomt ins Dunkle, „Agenturen verlangen ab 1.000 €.“) →
  Reveal 1,8–5,5 s (MacBook schwenkt ins Bild, „Wir machen’s besser.“ / „Festpreis. Kein Abo.“) → drei Proof-Cuts 5,5–9,5 s
  (Aufnahme ohne Gerät, iPhone, MacBook mit Ladevorgang; je eine Pill) → CTA 9,5–12,5 s (Logo, Knopf „foav.de“, Klick).
- Geräte: `public/macbook.jpg` und `public/iphone.jpg` sind freigegebene Higgsfield-Startbilder (Bildschirm schwarz), Hintergrund
  auf die Flächenfarbe abgeglichen. Die Display-Ecken stehen in `src/quads.json` (aus den Bildern vermessen).
- Bildschirm-Inhalt: echte Aufnahmen der SPIRULI-Seite. Ablauf: `spiruli/` in einen Arbeitsordner kopieren, `npm ci`,
  `npx next build`, `npx next start -p 3200`; dann `node capture.cjs <ordner>` (Playwright mit gesteuerter Uhr, 60 Bilder/s, plus
  der Handy-Teil mit `pauseAt(now + 2000)`), danach `python3 composite.py <ordner>` → `public/clips/*.mp4`.
- Ton: `python3 gen_audio.py` → `public/audio.mp3` (alles selbst synthetisiert: Tape-Stop + Bass-Drop bei 1,8 s, Beat auf die Schnitte, Klick).
- Rendern: `npx remotion render WebsiteKontrast out/master_raw.mp4 --crf=18`, danach mit ffmpeg `yuv420p` (tv range) und Lautheit
  in zwei Durchgängen auf −14 LUFS. Prüfen: `DEBUG=1 node stills.mjs <ordner> <sekunden…>`, Titelbild `COMP=Cover SCALE=1 PNG=1 node stills.mjs <ordner> 0`,
  Prüfblatt `python3 ../pipeline/tools/qa_sheet.py`.
