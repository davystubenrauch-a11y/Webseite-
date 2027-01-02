# Fassung 24: Filme aus echten Clips (02.01.)
Gründer zu „Macht dich das hungrig?“: Burger und Steak „komplett fake“, „keine Aussage, man weiß nicht, dass aus Fotos ein Video wird“. Danach: „Hauptsache hochwertig und professionell, und mach noch mehr Videos“.

- `noch.js` **„Hier wohnt keiner. Noch.“** (Renderings, 22 s): leerer Raum, alte Küche, leere Wiese. Nach „Noch.“ wird alles vor den Augen fertig. Ende: „Erst sehen. Dann bauen.“
- `war.js` **„Das ist ein Foto.“ → „Das war ein Foto.“** (Werbevideo, 22 s): mattes Handyfoto als Abzug, Lichtstreifen zieht darüber, Croissant lebt. Dann Makro, Kaffee, Theke, Café. Ende: „Deine Fotos. Dein Film.“
- `gemein.js`: gemeinsame Technik (Clips als Bildfolge, Abzug mit Rand, `matt`/`wi` = stumpfes Foto und Lichtwisch). Braucht `motor.js`, `tief2.js`, `fo/`, `b/logo.svg` aus `fassung23/essen/`.
- Ablauf: eigene Higgsfield-Clips (0 neue Credits) nach `q/`, `clips.sh` und `klein.sh` machen Bildfolgen mit 60 Bildern je Sekunde, `node r.js <film> <ziel> 14 a:b:1`, `sprung.py <ziel>` misst Bildsprünge.
- Clips, in denen Dinge aufploppen (Haus, Küche), ohne Zwischenbilder abspielen (`hart:1`), sonst Geisterkanten.

## Kameraflug (`flug.js`, zweite Fassung von „Noch.“)
Gründer: „schon besser, haut mich aber noch nicht um“, das weiße Haus mit Holz „ist schlecht, mach das weg“, „mehr Motion“.
- Tiefe für jedes Clipbild (`tief.py`, `norm.py`), darüber ein Gitter: Die Kamera fliegt wirklich durch den Raum, während die Möbel landen. Schrift steht im Raum, die Kamera fliegt durch das „o“ von „Noch.“.
- Kamera immer um einen Punkt kreisen lassen (`ORB`), sonst kommen Türrahmen und Bildrand ins Bild. Höchstens bis z 1,0, sonst fransen nahe Kanten aus.
- Häuser nicht mit gemessener Tiefe: Kanten verbiegen sich. Stattdessen Wiese als Ebene, Haus und Himmel als Wand (`tn/villaebene.png`).
- Haus-Clip (`b0a058fa`, weiß mit Holz) nicht mehr verwenden.
