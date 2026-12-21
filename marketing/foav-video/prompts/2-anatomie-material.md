### Material, das du vorher lieferst

| Datei | Inhalt |
| --- | --- |
| `public/screens/site-mobile.mp4` | Bildschirmaufnahme der Kundenseite am Handy, 60 fps, langsam von oben bis zum Angebot gescrollt |
| `public/screens/site-hero.png` | Screenshot des obersten Bereichs (Handy-Ansicht) |
| `public/photos/*.jpg` | 8–12 echte Fotos des Kunden: Raum, Produkte, Team, Außenansicht |
| `public/photos/cutouts/*.png` | 5–6 freigestellte Objekte aus diesen Fotos (Tasse, Gebäck, Schild) |
| `public/plates/anatomie/raum.mp4` | Higgsfield-Plate aus einem echten Raumfoto (Prompt unten) |
| `public/audio/anatomie/music.wav` | Instrumental, 90 BPM, ruhig, mit klarem Puls |

Suchbegriffe für die Musik: „minimal electronic 90 bpm“, „clean tech pulse instrumental“, „modern product film underscore“.

### Higgsfield

Freisteller: die echten Fotos durch den Background Remover schicken, als PNG mit Transparenz speichern.

Raum-Plate (Seedance 2.6 oder Cinema Studio Video 3.0, echtes Raumfoto als Startbild, Seitenverhältnis 1:1, 6 s, 1080p, ohne Ton):

```text
Use the uploaded photo as the exact first frame. Very slow push-in, about 4% over 6 seconds, locked horizon, no shake. Only natural light moves: soft daylight shifting across surfaces. Keep the room, furniture, materials and colours exactly as in the photo. No people appear, no new objects, no text, no logos.
```
