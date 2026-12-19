# FOAV Launch-Reel (9:16, 35 s)
Motion-Design-Film im Stil „Launch-Video“, komplett per Code (0 Video-Credits). Nur Stimme von Higgsfield (FOAV Sprecher, elevenlabs_v4).
1. `node cap2.js <ordner>`: echte Aufnahmen von foav.de (Handy + Computer), Preise werden ausgeblendet (keine Preise im Video).
2. Bilder verkleinern nach `seq/` (Handy 454×1014, Computer 1000×625), Schriften `geist-latin.woff2`, `instrument-serif-italic.woff2`, `icon-foav-512.png`, `logo-w.svg` daneben legen.
3. `node render.js fr 60` (DSF=2, doppelte Auflösung; parallel mit FROM/TO) → 1050 Bilder; `python3 music.py` (eigene Musik), `python3 mix.py` (Stimme bei 1,0 s, Effekte, −14 LUFS).
4. `ffmpeg -framerate 30 -i fr/f%05d.jpg -i mix.wav -crf 21 -maxrate 5M …` (unter 25 MB für Cloudflare).
