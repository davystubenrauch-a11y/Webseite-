# Sechs Nachbauten der Vorlagen (Nacht 30.12.), alle 1080×1920, 60 fps, stumm, 0 Credits

| Ordner | Film | Vorlage (Machart) | Aussage |
|---|---|---|---|
| regler | Rendering-Zeitregler | 9adb0e11 Bühne mit Zeitleiste, Bilderring | Leer. Dasselbe Zimmer, Café, Bad, Haus. Alles aus Fotos. |
| suche | Website-Such-dich | 3aac8426 Suchleiste | Such dich. Alle gefunden. Und du? Nichts gefunden. |
| feed | Werbevideo-Weiter-Stopp | 28b0b16f Bilderwand | Weiter, weiter, weiter, Stopp. Alle stehen still. Du nicht. |
| minute | Website-Eine-Minute | a7204ef9 ein Objekt verwandelt sich | Laden zu, Website an, Tisch reserviert: eine Minute. |
| nacht | Werbevideo-Dein-Laden | 60828959 Laptop im farbigen Licht | Du riechst es. Du hörst es. Du bist da. |
| blick | FOAV-Zeig-was | 48ce6096 Wort pro Takt | Keiner liest. Alle schauen. Also zeig was. |

- Motor: `gem.js` = `kopf.js` (siehe `../nfc4/`) plus gemeinsame Helfer. Fehlende Clip-Bilder lädt der Motor selbst nach und zeichnet neu; `vor(f)` entfällt.
- `neu.sh <film>` Ordner, `schau.sh <name> <teilbilder> <bilder…>` Kontaktbogen, `ganz.sh <film> <name> <teilbilder>` rendern, packen, messen, `teil.sh` nur Stücke neu.
- Such-Film: beim Packen Bilder 2–13 auslassen (kürzerer Anfang).
- Material (Ordner `mat`): `wo`/`ca`/`mi`/`mz`/`fa` = `public/plates/*-60.mp4`, Häuser und Bad = `public/photos/haus`, Websites = `public/screens/nacht`. Gäste, Küche, Espresso, Straße (`ga gb gc l*`) = lizenzfreie Clips von coverr.co, liegen nicht im Repo.
- Die gezeigten Menschen sind Stock-Darsteller: nie als FOAV-Kunden ausgeben.
