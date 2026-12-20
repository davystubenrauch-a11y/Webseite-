# Renderings-Reel (Sanierung, Renovierung, Immobilien)

Remotion 4, 60 fps, 1080×1920, nach `marketing/brain/render-standard.md`. Quiet-Luxury-Palette: Espresso #1A1816, Kalkstein #EAE4DA, Messing #C6A16E, CAD-Blau #60A5FA nur im Grundriss-Aufbau.

- Stimme: `public/voiceover_renderings.mp3` (Higgsfield elevenlabs_v4, Stimme 86f70a7a…, stability 0.7, similarity 0.85; Ende „Auf Forf Punkt de.“). Test: `aussprache-test.mp3`.
- Zeiten: `src/timing.json` (Satzgrenzen per silencedetect). Ton/Musik: `python3 gen_audio.py` (Musik selbst synthetisiert, 95 BPM; übrige Sounds aus `../webseiten-video/public/sfx`).
- Bilder: Bad vorher = Website-Bild; Bad nachher (Hänge-WC), Schiefer Tag, Schiefer Abend per Higgsfield deckungsgleich aus dem Website-Bild (`src_assets/alle-vergleich.jpg` zeigt die Ausrichtung). Wohnung + Haus = Website-Renderings.
- Szenen: Hook (altes Bad, „Du entscheidest blind.“) → Grundriss wird 3D (CAD-Linien) → Wireframe rastet ein, Messing-Scan zum fertigen Bad, Makro-Fahrt → Konfigurator (Travertin/Schiefer, Tag/Abend) → Vorlage für Handwerker → Galerie Bad/Wohnung/Haus → Endkarte.
- Rendern: `npx remotion render RenderingsReel out/raw.mp4`, danach Lautheit `loudnorm=I=-14:TP=-1.5:LRA=11`. Standbilder: `node stills.mjs <ordner> <videosekunden…>`.
