# Fassung 22: sieben Motion-Filme (Nacht auf den 02.01.2027)
Alle 1080 × 1920, 60 Bilder je Sekunde, ohne Ton. Film 1 steht in `fassung21`, hier die Filme 2 bis 7.

| Film | Datei | Engine |
|---|---|---|
| 2 „Dieses Haus gibt es nicht.“ | `raum.js` | `film.html`, `tief.js` |
| 3 „Finde den Unterschied.“ | `unter.js` | `film2.html`, `tief2.js` |
| 4 „Das ist ein Foto.“ | `foto.js` | `film2.html` |
| 5 „Wetten, du kriegst Hunger?“ | `hunger.js` | `film2.html` |
| 6 „Das ist kein Mond.“ | `mond.js`, Blender `mond/sz.py` | `film2.html` |
| 7 „Wie liest du das?“ | `name.js` | `film3.html` (lädt auch `unter.js`) |

- **Technik:** Foto + Tiefenkarte (`tiefe.py`) → verschobenes Gitter (`gitter`), Lichtwelle zwischen zwei Bildern (`welle`, `ri` = Tiefe, unten, Mitte), Tor in die nächste Szene, Wasser (`wa`), Dampf (`dampf`). `motor.js` = flache 3D-Fenster und Schrift.
- **Ansehen:** `bash bogen.sh <film> <von> <bis> <schritt> <spalten>`. **Rechnen:** Zeile „film bilder 12“ in `schlange.txt`, dann `bash warte.sh` (fertige Bilder werden übersprungen). **Prüfen:** `python3 sprung7.py <film>`. **Datei:** `bash kodier.sh <film> <name>`.
- **Websites:** `sites.html` + `sites.js` (neun erfundene Betriebe, normale Namen). Nie als echte Kunden ausgeben.
- **NFC-Platte:** `mond/sz.py` rechnet Bild und genaue Tiefe, `ausmond.py` übernimmt beides; Aufdrucke aus `druck2.js`.
- Fotos liegen nicht im Repo: Unsplash, Kennung = Dateiname in `FOTOS.txt`. Pfade in den Skripten zeigen auf das damalige Arbeitsverzeichnis und müssen angepasst werden.
