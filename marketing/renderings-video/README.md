# Renderings-Reel (Sanierung, Renovierung, Immobilien)

Remotion 4, 60 fps, 1080×1920, nach `marketing/pipeline/MASTER-PROMPT.md` (Stand 20.12. abends): Obsidian #0A0B0E, Studio-Cream #F4F1EA, ein Akzent #2563EB, nur Geist, alle Texte in den STRICT-Safe-Zones (Konstante `SZ` in `src/Reel.tsx`). Kein KI-Hinweis im Bild (Kennzeichnung nur über die Plattform-Schalter). Die erste Fassung (Espresso/Messing, Papierblatt „Vorlage“) steht nur noch in der Git-Historie.

- Stimme: `public/voiceover_renderings.mp3` (Higgsfield elevenlabs_v4, Stimme 86f70a7a…, stability 0.7, similarity 0.85; Ende „Auf Forf Punkt de.“). Test: `aussprache-test.mp3`.
- Zeiten: `src/timing.json` (Satzgrenzen per silencedetect). Ton/Musik: `python3 gen_audio.py` (Musik selbst synthetisiert, 95 BPM; übrige Sounds aus `../webseiten-video/public/sfx`).
- Bilder: Bad vorher = Website-Bild; Bad nachher (Hänge-WC), Schiefer Tag, Schiefer Abend per Higgsfield deckungsgleich aus dem Website-Bild (`src_assets/alle-vergleich.jpg` zeigt die Ausrichtung). Wohnung + Haus = Website-Renderings.
- Szenen: Hook (altes Bad, „Du entscheidest blind.“) → Grundriss wird 3D (CAD-Linien) → Wireframe rastet ein, Messing-Scan zum fertigen Bad, Makro-Fahrt → Konfigurator (Travertin/Schiefer, Tag/Abend) → Vorlage für Handwerker (Material-Beschriftungen direkt am Bild, kein Papierblatt) → Galerie Bad/Wohnung/Haus → Endkarte.
- Rendern: `npx remotion render RenderingsReel out/master_raw.mp4 --crf=18`, danach mit ffmpeg auf 33,6 s kürzen, `scale=in_range=full:out_range=tv,format=yuv420p` (Remotion liefert yuvj420p) und Lautheit in zwei Durchgängen `loudnorm=I=-14:TP=-1.5:LRA=11`.
- Prüfen: `DEBUG=1 node stills.mjs <ordner> <videosekunden…>` blendet die Safe Zones ein; Titelbild `COMP=Cover SCALE=1 PNG=1 node stills.mjs <ordner> 0` (`src/Cover.tsx`); Prüfblatt `python3 ../pipeline/tools/qa_sheet.py`.
- Fertiges Paket: `marketing/pipeline/exports/2026-12-20_renderings-sanierung/` (Status READY_FOR_REVIEW).
