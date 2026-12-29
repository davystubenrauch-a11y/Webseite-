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
