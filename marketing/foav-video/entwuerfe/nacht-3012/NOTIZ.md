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

## Lange Fassungen (30.12.)
Kritik Davy: „die sind alle etwas kurz“ (12 bis 14 s). Jetzt 17 bis 19 s, mit neuen Szenen statt langsamerem Tempo:
regler + altes Haus wird neu, Bei Tag/Am Abend/Bei Nacht, „Erst sehen. Dann bauen.“ · suche + „jemand anders“ → „Und weg.“ · feed + vier Fotos werden Film (Kaffee, Haus, Zimmer, Gäste) · minute + Nacht mit eingehenden Reservierungen, „Guten Morgen.“ · nacht + „Du schmeckst es.“, „Und warst nie hier.“ · blick + Probe am Zuschauer: Bild kurz zeigen, „Was war das?“, „Nicht gelesen. Gesehen.“
- Beim Packen weggelassen: minute = zwischen 2–50 jedes 2., zwischen 68–166 und 746–786 jedes 3. Bild (schnellerer Einstieg); regler = Bilder 188–213. suche: Auslassen gilt nur für die kurze Fassung.
- Platte: ein Film braucht rund 3 GB Einzelbilder. Nach dem Prüfen `voll/` löschen, sonst bricht der nächste ab.
