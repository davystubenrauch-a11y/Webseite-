# Globaler Render-Standard (Gründer, 20.12.) – gilt für JEDES Video

> **Ab 20.12. abends geht `marketing/pipeline/MASTER-PROMPT.md` vor**, wo sich beide widersprechen (u. a. Palette Obsidian/Studio-Cream/Cobalt, keine Kursiv-Serif, Safe Zones STRIKT, dezentes KI-Label im Video, echte 3D-Modelle/Plates statt CSS-Objekte, REVIEW_GATE).

Niveau: SaaS-/Design-Launch-Film (Apple, Linear, evy.io). Remotion, **60 fps**, 1080×1920 (Reels/TikTok), optional 1920×1080 (Hero). Keine animierten Präsentationsfolien.
Vorlage im Code: `marketing/webseiten-video/` (Remotion 4, Audio-first über `timing.json`).

## Verboten
1. Eyebrow-Badges über Überschriften („Fehler 1 · …“, „Tipp 2 · …“).
2. Gestapelte rote/blaue/grüne Checklisten-Pills unter Browsern oder Mockups.
3. Dauerhaft statisches Layout „Überschrift oben / Element mittig / Text unten“.
4. Große rote Cursor-Outline → stattdessen schlanker **weißer macOS-Cursor**, weicher Schatten, feine Klick-Ripple-Welle.
5. Standard-Silhouetten-Kreise, flache Emoji-Icons.
6. Leere weiße Rechteck-Blitze als Übergang.
7. Erfundene Zahlen/Prozentversprechen (Illustrativ-Zähler nur dezent als „Beispiel“).
8. Immer **„KI-Werbevideos“** schreiben und sagen, nie „KI-Clips“ (auch nicht „KI-Shots“).

## Pflicht-Technik
- **3D-Kamera-Rig** global: `perspective: 1400px`, animierte `rotateX/rotateY/translateZ/scale` per Remotion `spring()` mit leichtem Overshoot, nie linear.
- **Makro-Close-ups**, die über den Bildrand ragen. Kein Bild steht länger als **2 s** starr.
- **Tiefenschärfe**: Fokus-Element scharf, Rest `filter: blur(10–18px) brightness(0.65)`.
- **Motion-Blur** an die Geschwindigkeit gekoppelt (`blur()` bei Sweeps/Zoom-Throughs).
- **Aurora-Mesh-Gradients** (mehrschichtig, langsam atmend) + animiertes **SVG-Film-Grain** (`feTurbulence`, Deckkraft 0,035–0,05) über allem.
- **Glassmorphism**: `backdrop-filter: blur(24px)`, `1px solid rgba(255,255,255,0.18)`, oberes Specular-Highlight, mehrstufiger Schlagschatten, diagonale Light-Sweeps über Karten.
- **Kinetische Typo**: Maske (`overflow: hidden`), Wort für Wort `translateY(110%) → 0` + `blur(8px) → 0`, 3–4 Frames Versatz. Höchstens **eine Aussage pro Beat**, nie zwei Texte gleichzeitig.

## Audio
- Higgsfield **nur für die deutsche Stimme** (TTS). Keine KI-Videos, keine KI-Bilder für UI, Logos oder Texte. (Renderings/Räume, die selbst das Produkt sind, bleiben erlaubt.)
- **Pflicht-Test zuerst:** nur erster + letzter Satz (mit FOAV und foav.de) generieren, Markenname phonetisch geschrieben: **„Forf“** bzw. **„Forf Punkt de“** (Gründer bestätigt 20.12.), nie „foav.de“ als Fließtext schicken. Volles Voiceover erst nach Freigabe (in automatischen Runden: Test als Freigabe in der Zentrale, Bau in der nächsten Runde).
- **Audio-first**: Länge und Satz-Zeitpunkte aus der fertigen MP3 (silencedetect) → alle Kamerabewegungen, Klicks, Schnitte, Texte darauf.
- **Sounddesign**: tiefere Whooshes bei jedem 3D-Schwenk, Riser ~1,5 s vor jedem Haupt-Übergang, satter Sub-Bass-Impact beim Reveal, feine UI-/Taktil-Klicks, Musikbett geduckt auf **15–18 %** unter der Stimme. Ende −14 LUFS.
