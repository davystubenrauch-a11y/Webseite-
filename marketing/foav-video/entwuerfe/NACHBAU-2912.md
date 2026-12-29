# Vorbilder nachgebaut (29.12.), je Film eine eigene Geschichte, 0 Credits, noch ohne Ton

| Ordner | Angebot | Vorbild (Machart) | Geschichte | Bilder |
|---|---|---|---|---|
| `worauf-habt-ihr-bock` | Website | Uber | siehe NOTIZ dort | 1200 |
| `leer` | Rendering | ElevenLabs × Bézier | Leer. Noch. Schon da. … Erst sehen. Dann bauen. | 1200 |
| `null` | NFC | Opal | Volles Haus, alle happy, Bewertungen 0; die 0 dreht sich zur Platte, zählt 1 2 3 | 1080 |
| `foto` | Werbevideo | Holo | Ein Foto steht still. Und weg. Schalter: Lebt. Fahrt, Makro, Zeitlupe | 1020 |
| `wach` | Website | Apple-Morph | Sonntag 23 Uhr, du schläfst, Gast bucht, Montag: VOLL. | 1096 |

Offen: Suchleiste (3aac8426), marq (48ce6096), HowDo (9adb0e11), NestPay (60828959).

Rechnen: `bash alles.sh <Bilder> 20` (vier Prozesse, rund 1 Bild je Sekunde, nie zwei Filme gleichzeitig). Vorschau: `node r.js <ordner> 1 0:1200:18`, dann `bash bogen.sh`.

Material neben `film.html` legen (nicht im Repo, alles aus `public/`):
- alle: `geist-bold.ttf` (aus `public/fonts/geist-latin.woff2`)
- `leer`: `photos/neubau/` als hoch-/quer-{tag,abend,nacht,grund}.jpg, `kursiv.woff2` (Instrument Serif Italic)
- `null`: `photos/platte-dreh/s00…s30.webp`, `handy-schwarz.webp` als `handy.webp`
- `foto`: `photos/handyfoto.png` als foto.jpg, `plates/foto-{lebt,fahrt,makro,milch}-60.mp4` mit 30 Bildern je Sekunde nach `k/<name>/%03d.jpg`, f0…f6.jpg = 760×1000-Ausschnitte (cafe-nachher, wohnung-nachher-licht, nfc-1-gross, neubau/hoch-abend, bad-schiefer, neubau/hoch-tag, cafe-vorher)
- `wach`: `photos/cafe-nachher.png` als cafe.jpg, `handyfoto.png` als foto.jpg

`leer2` ersetzt `leer` (990 Bilder, 14 Unterbilder). Material: hoch-{grund,tag,abend,nacht}.jpg, `wohnung-/cafe-vorher/nachher.png` als w0 w1 c0 c1.jpg (1296×2304), `haus/bad-schiefer.jpg` als bad.jpg, `platte-dreh/hand-weiss.jpg` mit durchsichtigem Bildschirm als hand.png, `neubau/hoch-linien.png` (Linien als Deckkraft) als linien.png, `plates/wohnung-verwandlung-60.mp4` mit 30 Bildern je Sekunde nach `k/%03d.jpg`.

`leer3` ersetzt `leer2` (780 Bilder, 16 Unterbilder). Ein Hauptobjekt: Glaskugel mit dem Haus (WebGL-Shader in `glas()`: Brechung, Farbsaum, Spiegelung der Wiese). Material: `photos/neubau/hoch-*.jpg` und `tag/abend/nacht/grundstueck.jpg` als `quer-*.jpg`, `linien.png` wie bei leer2, Instrument Serif kursiv als `kursiv.woff2`. Regie in `teil2.js` (steht auch in `film.html`), Zeiten in `T`.
