# Fassung 25: „Passt das?“ (Renderings, in Arbeit)
Urteil zu Kameraflug „Noch.“ und „Das war ein Foto.“ (02.01.): „du verziehst einfach nur die Bilder, das ist kein Motion“, „viel zu einfach“, „müssen richtig professionell geschnittene Videos sein“. Beide verworfen, auch die Tiefen-Technik (`flug.js`).

**Warum Film 1, „Bock“ und „Du hast was aufgebaut“ besser ankamen:** Gegenstände, Schrift und Farbwelten bewegen sich einzeln, Grafik wird zu 3D, alle 1 bis 3 Sekunden eine neue Einstellung. Nie mehr ein Foto oder Clip, der das ganze Bild füllt und nur verschoben wird.

Ablauf (rund 22 s): riesiges Sofa kracht ins Bild, „Passt das?“ → Maß schießt heraus, Blick von oben, Sofa wird Zeichen im Grundriss → stößt an Tür und Heizung, rastet ein → Grundriss klappt hoch zum echten 3D-Raum → Sofas, Wandfarben, Licht wechseln im Takt mit Nahaufnahmen → alles fliegt hinaus, der Raum ist noch leer → „Erst sehen. Dann kaufen.“ → Logo.

Möbel: Poly Haven (CC0), `python3 holen.py <namen>`; `kat.py` = Katalog, `studio.py` = Farbwelt mit Möbel und Schrift in Blender.

Schnittregeln (aus dem Skill `heygen-com/hyperframes`, nur gelesen): am schnellsten Bild der Bewegung schneiden, Richtung und Tempo auf beiden Seiten gleich; schnelle Bewegung 0,3 bis 0,6 s; gelandete Schrift steht still; jede Überleitung hat einen Auslöser im Bild; höchstens ein Drittel harte Schnitte; nie überblenden.

## Neue Geschichte (02.01., Wunsch von Davy)
Das bunte Studio (`raum.py`, `studio.py`) hat Davy als „unrealistisch“ abgelehnt. Jetzt spielt alles im **echten Altbau-Zimmer** des Wohnungs-Clips: drei Stühle fallen herein („Passt das?“ × 3), dann landet das Sofa („Das passt.“), der Raum richtet sich ein („So kann man sich Wohnen vorstellen.“), Farben probieren („In Grün?“), wieder leer, Logo.
- `stuhl.py`: 3D-Stühle mit der vermessenen Kamera des Fotos (`scripts/raumfoto.py`), beleuchtet von den entzerrten Fotoflächen. Schattenfläche nur bis kurz hinter den Stuhl, sonst Geisterschatten. Mit 4 Kernen und `proz=80 spp=20` rund 20 s je Bild.
- `maske.py`, `maske2.py`, `sauber.py`: Möbel aus dem Clip freistellen (SAM base, `HF_HUB_DISABLE_XET=1`).
- `bau.py`, `stills.py`: setzt Bild, Schrift hinter dem Möbel, Schatten und Körnung zusammen. Der Sofaschatten kommt als Verhältnis aus zwei Clipbildern.
- Die großen Fotos `wohnung-vorher/-nachher` zeigen ein anderes Zimmer als der Clip, passen also nicht dazu.
- **Ganzer Film (02.01. abends): `film.py`**, 20,25 s, 1080×1920, 60 fps. Ablauf: `alle.sh` (Stühle, rund 50 Minuten) → Masken → `teile2.py` → `voll.sh` (rund 10 Minuten). Jeder Aufprall bewegt Kamera und Buchstaben, Schnitte liegen kurz vor dem Aufprall. Schnitte nie mit Bewegungsunschärfe mitteln (Liste `SCHNITT`), schnelle Stellen bekommen dreimal so viele Zwischenbilder (`SCHNELL`).
- Stand: an Davy geschickt, ohne Ton, Urteil offen.
