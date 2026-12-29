# Zehn Motion-Filme (28.12., Nacht)
Regeln: `MOTION-REGELN.md`. Je Film eine Aussage, ein Leitelement, eine Farbwelt, ein Musikstück, **eine eigene Kamerafahrt**. Code: `src/videos/nacht/<id>.ts`, 12 bis 13 s (720 bis 780 Bilder, 60 fps), Ende führt in den Anfang. Ohne Stimme gebaut; die Musik lässt Platz dafür. Nichts posten ohne OK der Gründer.

| Id | Für | Aussage | Hook | Kamerafahrt |
|---|---|---|---|---|
| Kurz | Website | Drei Wörter reichen | Textwand, „Liest du das?“ „Eben.“ | flach an der Schrift entlang, während sie entsteht, dann über die rote Satzwand |
| Naeher | Website | Passt sich ans Handy an | „Was steht da?“ | Sturz durch Satzpunkte, später Tiefflug über das Handy |
| Offen | Website | Hat nachts offen | Uhr rollt auf 23:47, „Jemand sucht dich.“ | Nachtflug über das Handy, Meldungen schweben darüber |
| Welche | Website | Deine ist nicht wie alle | „Welche ist deine?“ | aus einer Seite heraus über die endlose Seitenwand |
| Leise | FOAV | Eine Sache zeigen | NEU! JETZT! MEGA! | durch die Schläuche, am Ende durch das O |
| EinTipp | NFC | Ein Tipp statt sechs Schritte | „Kurz bewerten?“ | am Kartenturm hinauf, dann über das Handy in die Hand |
| SchwarzWeiss | NFC mit Logo | Beides, mit deinem Logo | „Weiß?“ „Schwarz?“ | durch das o von „Logo“ zu FOAV |
| NochNicht | Rendering | Sehen, bevor gebaut wird | „Hier steht nichts.“ | Drohne kreist über dem Bauplan und richtet sich mit dem Haus auf |
| Quadrat | Rendering | Erst sehen, dann fliesen | „Was ist das?“ | Tiefflug über den Fliesenboden |
| BewegDich | KI-Werbevideo | Ein Foto reicht | „Bewegt sich das?“ | schräg an drei Filmtafeln vorbei |

**Stand 29.12.:** alle zehn fertig, geprüft und den Gründern geschickt, Urteil Davy 29.12.: zu langweilig, zu einfach. Nicht posten, nicht weiter ausbessern (Gründe im Lernbuch). Dateien `out/final/M-<Id>.mp4` (nicht im Repo). Gemessen: 1080×1920, 60 fps, −13,9 bis −14,0 LUFS, Spitze höchstens −1,5 dBTP, keine Sprünge an der Schleife. CLAP gelaufen: 40 Klänge und 10 Musikstücke, Glöckchen in Offen und Leise danach tiefer gesetzt. Offen: Stimme, Geschmack der Musik, Glöckchen A (Spieluhr) oder B (Holz).

## Neu rechnen
1. `python3 scripts/nacht_material.py` (Bilder, die nicht im Repo liegen; dazu `bash scripts/stopp_material.sh`).
2. `node scripts/ueberblick.mjs M-<Id> --jedes=12` zum Durchsehen, `node scripts/stills.mjs M-<Id> 455 470 --only --scale=0.45` für Einzelbilder.
3. `python3 scripts/ton_nacht.py <Id>` (Musik; ändern sich Zeiten `T` im Film, dort nachziehen).
4. `bash scripts/nacht_alle.sh Offen:780 Quadrat:750 …` rechnet in vier Teilen gleichzeitig, setzt zusammen, legt den Ton dazu.
5. `python3 scripts/ton-pruefung.py film out/final/M-<Id>.mp4`.

## Kamera (`motor.ts`, `basis.ts`)
- `this.fliege(f, FLUG)` schaltet die Drohne ein, `this.fliege()` aus. `FLUG` ist eine Liste `[Bild, {x, y, rx, ry, rz, nah, linse}]`: Blickpunkt, Neigung (Bogenmaß), Weg nach vorn, Unschärfe der Linse. Vor der ersten und nach der letzten Station steht die Kamera frontal.
- `rx` 0,8 bis 1,05 = flach über die Fläche. `linse` 30 bis 45 bei Rastern und Linien, sonst sieht man Doppellinien; 60 bis 90 nur bei großen Formen. Im Flug `fein` auf 20 bis 26.
- Im Flug wirkt `schere` nicht: Text dort mit `scharf`, nicht mit `hebe`. Was über der Fläche schweben soll: `m.hoch`.
- Flächen müssen über das Bild hinausreichen (Raster, Linien, Schläuche), sonst sieht man in der Schräge ihr Ende.
