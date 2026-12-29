# „Worauf habt ihr Bock?“ (Nachbau der Machart der Uber-Referenz, in Arbeit, Stand 29.12.)
Ablauf: Frage → Fenster mit Pizza wird das „o“ in „Bock?“ → Tropfen → i-Punkt von „Pizza.“ mit zwei Freunden → Suche „Pizza in der Nähe“ → „Nix gefunden.“ → das x wird Kreuzung → 3D-Stadt → „Direkt daneben.“
- `film.html` + `r.js`: vorderer Teil, 440 Bilder bei 60 fps (`node r.js <ordner> <unterbilder> <bilder…|a:b:schritt>`). `stadt.py`: Blender, 300 Bilder.
- Material: Freunde Coverr (Clip 177), Pizza von Davy (Bild im Chat, 29.12.; Herkunft und Rechte vor dem Posten klären; `davy.py` stellt frei), Stadt-Möbel Poly Haven (CC0). Material liegt nicht im Repo.
- Stand: ganze Fassung 13 s mit 30 fps an Davy geschickt (29.12.). `autos.py` lässt die Autos an der Naht 2D→3D hereinfahren (sonst tauchen sie plötzlich auf). Offen: Urteil, 60-fps-Fassung, Ton (ton-pruefung), Rechte am Pizzabild.

## Lange Fassung (29.12., Wunsch Davy: länger, klarere Aussage, Bezug zur Website, weiter ohne Werbegefühl)
„Direkt daneben.“ → „Nur ohne Website.“ (Lichter der Pizzeria gehen aus, `stadt_ende.py`) → Film spult zur Suchleiste zurück (`spul.py`) → „Nochmal.“ → „Mit Website.“ → Suchleiste wird zur Website → „Tisch für zwei“ → „Gefunden.“ (`ende.html`, `r2.js`). Zusammensetzen: `fertig.sh`. Zusätzlicher Clip: Coverr „friends-drinking-coffee-and-laughing-1631“.
Stand 29.12. nachmittags: lange Fassung (22 s, 30 fps, ohne Ton) geschickt, Urteil offen. `laterne.py` entfernt einen Laternenkopf am linken Rand. 60 fps rechnet. Danach Ton mit `ton-pruefung`.

## Fassung 3 (29.12.): große Website, Paar mit Pizza (ersetzt `ende.html`/`r2.js` durch `web.html`/`r3.js`)
Kritik Davy: Freunde trinken Kaffee statt Pizza zu essen; Website zu klein und nicht hochwertig. Jetzt: Suchleiste → Website füllt den Bildschirm → Einstieg mit Mehlwolke → Pizza fährt in den Steinofen → Karte → „Tisch für zwei?“ → Paar isst Pizza, „Gefunden.“ (`paar.py`: Wand nach oben verlängert, Tiefenkarte, Kamerafahrt).
Fotos (Unsplash-Lizenz, kostenlos): Paar 1648003901348 (Pamela Buenrostro), Ofen 1772758631701 (Yasin Onus), Mehl 1609976881703 (Giordano Rossoni; Brot in der Mitte entfernt).
Fassung 3 geschickt (27 s, 30 fps, ohne Ton), Urteil offen. 60 fps rechnet, danach Ton.

## Ton (29.12., Bild von Davy freigegeben: „ja passt, mach jetzt den ton“)
Musik `bock()` in `scripts/ton_nacht.py`, 120 BPM, F-Dur/d-Moll, selbst berechnet; ab Bild 990 (nach dem Zurückspulen) beginnt der Takt neu. Vier leise Geräusche: Klick Suche 338, Licht aus 885, Klick Website 1084, Klick Reservieren 1478 (Bilder bei 60 fps).
Stummen Film als `out/final/M-Bock.mp4` ablegen, dann `python3 scripts/ton_nacht.py Bock --mux` (Gitarre) oder `BOCK=klavier …` (Klavier). Beide Fassungen verschickt, Wahl offen. Danach dieselbe Tonspur unter die 60-fps-Fassung.

### Tonfassung 2 (Davy: „es kommt eine Stimme dazu, eher die Bewegungen brauchen Sound“)
Standard von `ton_nacht.py Bock` ist jetzt: Musik als Bett (`BETT=.34`, Klavier, Melodie zurückgenommen) und 24 Bewegungstöne (`bewegungen()`, Luft unter 1,6 kHz ohne Zischen). Reine Musikfassung: `BOCK=nurmusik`, Gitarre: `SPIEL=gitarre`.
Stimme noch nicht erzeugt (wartet auf OK): „FOAV Sprecher“, Higgsfield `text2speech_v2` / `elevenlabs`, 0,9 Credits je Aufnahme, stability nur 0, 0.5 oder 1. Danach Musik und Töne unter der Stimme absenken, auf −14 LUFS.

| Einsatz | Text |
|---|---|
| 0,1 s | Worauf habt ihr heute Bock? |
| 3,0 s | Pizza! |
| 4,6 s | Okay, kurz suchen. |
| 6,1 s | Hm. Nix gefunden. |
| 9,0 s | Dabei gibt es eine. |
| 11,2 s | Direkt um die Ecke! |
| 13,5 s | Nur eben ohne Website. |
| 16,6 s | Also, nochmal. Diesmal mit Website. |
| 19,8 s | Ihr seht die Pizza. Den Ofen. Die Karte. |
| 23,6 s | Tisch für zwei? |
| 25,5 s | Gefunden. |

### Tonfassung 3 (Davy zu Fassung 2: „komische Sounds, recherchiere, welche Sounds man bei welcher Bewegung nimmt“)
Fassung 2 ist verworfen: 24 verschiedene Töne, 14 davon breite, dumpfe Rauschwolken während der Bewegung (klang nach Wind). Neu (`bewegungen()` in `ton_nacht.py`), fünf Sorten, gleiche Aktion = gleicher Ton, `BETT=.24`:

| Aktion im Bild | Ton |
|---|---|
| Etwas fliegt, scrollt, öffnet sich | `wisch`, 0,3 s, Spitze auf dem schnellsten Bild |
| Etwas Großes kommt an | `landung` |
| Wort oder Punkt erscheint | `pop` |
| Maus, Tipp, Lichtschalter | `klick` |
| Tippen in der Suche | `tippen_`, sechs leise Tasten |
| Einmalig | `band` (Zurückspulen), `anlauf` + `gefunden` (Schluss) |

Quellen: shipdex.io/guides/video-sound-effects, infinitecreation.io/tutorial-sound-design-video, motiontheagency.com (Before/After). Dazu die neun Vorbild-Videos gemessen: `scripts/vorbild-ton.py <video> <name>`.
Pizza auf dem i: Mitte aus der gemessenen Breite des Buchstabens (vorher 15 px zu weit links, berührte den Strich).

**Offen (Davy, 29.12.):** Bewegungstöne später mit Higgsfield erzeugen statt berechnen. Preis geprüft: `mirelo_text_to_sfx_2`, 0,5 Credits je Sekunde Ton. Die sieben Töne aus der Tabelle in je zwei bis drei Varianten: rund 7 bis 11 Credits. Vorher OK holen. Bis dahin gilt Tonfassung 3 als Platzhalter; Bilder und Zeiten in `bewegungen()` bleiben.
