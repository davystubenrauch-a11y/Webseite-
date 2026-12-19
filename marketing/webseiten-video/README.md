# FOAV Webseiten-Reel (Remotion)

44,96 s Sprache + Vorlauf/Abspann = 46,4 s, 1080 × 1920, 60 fps.

- **Stimme:** `public/voiceover_webseiten.mp3` (Higgsfield, ElevenLabs v4, Stimme „FOAV Sprecher“, stability 0.6). Nur die Stimme kommt von Higgsfield, alles andere ist Code.
- **Zeitplan:** `src/timing.json` (Satzzeiten per ffmpeg `silencedetect` gemessen). Neue Stimme → Zeiten neu messen und dort eintragen, alles andere folgt.
- **Musik (Platzhalter):** `public/music_webseiten.mp3`, 120 BPM, bis „Wir drehen das um“ gefiltert/leise. Einfach durch eine lizenzierte Datei gleichen Namens ersetzen.
- **UI-Sounds:** `public/sfx/*.wav` + `src/sfx.json` (Zeiten). Beides erzeugt `python3 gen_audio.py`.
- **Referenzen:** `public/ref-1.jpg` (Villa Scogliera, Design), `ref-2.jpg` (SPIRULI), `ref-3.jpg` (foav.de, ohne Preise).
- **Demo-Website:** „Bistro Lindner“ ist erfunden, keine echten Zahlen oder Bewertungen.

```bash
npm install
npx remotion studio                       # ansehen und anpassen
node stills.mjs <ordner> 3.5 12 30        # Probebilder (Sekunden Videozeit)
npx remotion render WebseitenReel out/webseiten-reel-raw.mp4 --concurrency=2 --crf=17
# danach auf -14 LUFS: siehe Befehl im Lernbuch / unten
ffmpeg -i out/webseiten-reel-raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k out/webseiten-reel.mp4
```
