# Film 01 „0,3 Sekunden“ (Remotion, 13 s, 60 Bilder/s)

Brief und Paket: `marketing/pipeline/exports/2026-12-21_0-3-sekunden/`.

## Bauen
```bash
ln -s ../webseiten-video/node_modules node_modules   # einmal
python3 composite.py      # public/mac.jpg + public/clips/hand.mp4 (Seite in die Geräte-Bilder setzen)
python3 gen_audio.py      # public/audio.mp3 + out/audio.wav (−14 LUFS, Spitze −1,2 dB)
DEBUG=1 node stills.mjs <ordner> 0 1.6 3.6 5.2 6.9 8.6 10.6 12.5   # Prüfbilder mit Safe-Zone
npx remotion render Film03Sekunden out/master_raw.mp4 --crf=16 --concurrency=4   # etwa 2 Minuten, im Hintergrund starten
ffmpeg -i out/master_raw.mp4 -i out/audio.wav -map 0:v -map 1:a -vf "scale=in_range=full:out_range=tv,format=yuv420p" -color_range tv \
  -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 256k -movflags +faststart video_master_9x16.mp4
COMP=Cover PNG=1 SCALE=1 node stills.mjs out 0    # Titelbild
```

## Wo was steht
- `src/Reel.tsx`: fünf Szenen. Die Zahl des Films steht in `CLAIM` (Millisekunden + Zeile); Stoppuhr, Zeile und Titelbild folgen ihr.
- `src/scroll.json`: Scroll im Handy-Clip (für `composite.py`).
- `public/villa.jpg`: Higgsfield-Bild 81c2fd8f (Villa hochkant, aus dem Titelbild der Beispielseite, ohne Schrift).
- `public/macbook.jpg`, `public/hand.jpg`: am 20.12. freigegebene Startbilder B und F.
- Schrift der Stoppuhr: JetBrains Mono (SIL Open Font License).
