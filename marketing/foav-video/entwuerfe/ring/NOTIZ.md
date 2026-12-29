# Ring-Film (Probe, 29.12.)
Vorbild: abgefilmtes Reel mit Ring-Tunnel (nur Machart: eine Form trägt alles, eine Farbe je Kapitel, Flug durch die Mitte).
Ablauf 330 Bilder/60: Logo -> Punkt springt auf -> roter Tunnel -> „Foto.“ im Ring, Play -> „Film.“ -> blauer Tunnel -> Platte „Ein Tipp.“ -> Platte wird Punkt, Ring wird Ring im Logo.
Technik: `regie.js` mit WebGL-Shader (Rohr-Ringe im Log-Raum), sonst Canvas; `film.py` baut film.html, `node r.js <ziel> <teilbilder> a:b:1`. Ganze Probe rendert auf 4 Kernen in rund 4,5 min.
Bilder (nicht im Repo): hand.png, w00-w30.webp (NFC-Film), k/fa (Croissant-Clip aus foto2), geist-bold.ttf.
Falle: Clip-Bilder für alle Teilbilder eines Bildes laden, sonst wird der Film durchsichtig.
