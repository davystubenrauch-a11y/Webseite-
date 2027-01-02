# Fassung 24: Filme aus echten Clips (02.01.)
Gründer zu „Macht dich das hungrig?“: Burger und Steak „komplett fake“, „keine Aussage, man weiß nicht, dass aus Fotos ein Video wird“. Danach: „Hauptsache hochwertig und professionell, und mach noch mehr Videos“.

- `noch.js` **„Hier wohnt keiner. Noch.“** (Renderings, 22 s): leerer Raum, alte Küche, leere Wiese. Nach „Noch.“ wird alles vor den Augen fertig. Ende: „Erst sehen. Dann bauen.“
- `war.js` **„Das ist ein Foto.“ → „Das war ein Foto.“** (Werbevideo, 22 s): mattes Handyfoto als Abzug, Lichtstreifen zieht darüber, Croissant lebt. Dann Makro, Kaffee, Theke, Café. Ende: „Deine Fotos. Dein Film.“
- `gemein.js`: gemeinsame Technik (Clips als Bildfolge, Abzug mit Rand, `matt`/`wi` = stumpfes Foto und Lichtwisch). Braucht `motor.js`, `tief2.js`, `fo/`, `b/logo.svg` aus `fassung23/essen/`.
- Ablauf: eigene Higgsfield-Clips (0 neue Credits) nach `q/`, `clips.sh` und `klein.sh` machen Bildfolgen mit 60 Bildern je Sekunde, `node r.js <film> <ziel> 14 a:b:1`, `sprung.py <ziel>` misst Bildsprünge.
- Clips, in denen Dinge aufploppen (Haus, Küche), ohne Zwischenbilder abspielen (`hart:1`), sonst Geisterkanten.
