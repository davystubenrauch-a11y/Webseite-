# Story-Video „Lena sucht eine Wohnung“ (9:16, 28,4 s)

Gleicher Aufbau wie `../social-video-4` (Lisa-Video): Handy-Geschichte, Wort-für-Wort-Untertitel, Zurückspulen, Auflösung, Frage für die Kommentare.
Lena sieht ein Inserat mit leeren Fotos → wischt weiter → Makler verliert eine Anfrage → ◀◀ → gleiche Wohnung virtuell eingerichtet (Galerie zeigt eine echte Kamerafahrt) → Besichtigung angefragt.

- Stimme: Higgsfield `elevenlabs_v4`, Element „FOAV Sprecher“, stability 0.2, similarity 0.85, ein Durchgang. Phrasenzeiten (`SEG` in ad.html) per silencedetect.
- Bilder: Nano Banana 3 (4K, 9:16), Kamerafahrt flux_3_video (5 s, nur Kamera bewegt sich).
- Ablauf: `node render.js preview pv` → `node render.js full full 60` → `python3 mix.py` → ffmpeg `tmix=frames=2,fps=30`.
- Bilder/Frames (`img/`, `cam/`) und Musik liegen nur im Scratchpad, nicht im Repo.
