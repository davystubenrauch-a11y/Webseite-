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

## Zweite Fassungen nach dem Muster von `leer3` (29.12. spät), Regie je in `regie.js`, bauen mit `python3 bau.py`
| Ordner | ersetzt | Hauptobjekt | Geschichte | Bilder / Unterbilder |
|---|---|---|---|---|
| `nfc2` | `null` | die weiße Platte (= die Null) | Gäste sagen „War super!“, Blasen platzen: Und weg. Bewertungen 0, die 0 dreht sich zur Platte, fällt auf den Tisch, ein Tipp, Karten bleiben liegen: Bleibt. | 744 / 16 |
| `wach2` | `wach` | eine weiße Form: Schild, Suchleiste, Schalter, Kopfzeile, Knopf, Auswahl, Haken, Schild | Sonntag, 23 Uhr. Geschlossen. Online offen. Draußen Regen, drinnen Kuchen. Deine Website schläft nie. Über Nacht gebucht. | 664 / 16 |
| `foto2` | `foto` | das eine Croissant-Foto | Grauer Feed, Weiter. Weiter. Weiter. Halt. Farbe schießt ins Foto, ganz nah, ganz langsam, Ein Film. Hängen geblieben. | 668 / 16 |

Material:
- `nfc2`: Coverr-Clips (kostenlos) „woman-laughing-at-jokes-9416“ (k/a), „friends-laughing-and-looking-at-the-camera-4194“ (k/c, Markenname auf dem T-Shirt entfernt), dritter Clip Nr. 2 der Liste „friends cafe“ (k/b), hochkant 608×1080 geschnitten, auf 60 Bilder gebracht, 1080×1920. `cafe-nachher.png` als cafe.jpg (1296×2295) und unscharf als cafeb.jpg. Leerer Tisch: `tisch.py` nimmt die Platte mit LaMa aus `nfc-1-gross.jpg` heraus und verlängert das Holz (leer.jpg, tisch.jpg). Hand freigestellt als hand.png, `platte-dreh/w00…w30.webp`.
- `wach2`: `public/screens/morgenduft/` als `k/m`, hand.png.
- `foto2`: `plates/foto-{fahrt,makro}-60.mp4` nach `k/fa`, `k/mz`; a/b/c.jpg = drei Coverr-Standbilder (Teller, Tasse, Theke), fast grau.
- Prüfen: `python3 pruef.py <film.mp4>` (Bildzahl, Schleife, Sprünge, ruhige Stellen).
