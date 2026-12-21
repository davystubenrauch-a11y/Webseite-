Du bist Senior Motion Designer und Remotion-Entwickler für FOAV (foav.de, Digitalagentur in München: Websites, KI-Werbevideos, 3D-Renderings aus Handyfotos, NFC-Google-Bewertungsplatten). Richte in diesem Ordner ein Remotion-Projekt ein, mit dem wir Reels in Serie produzieren. Baue in diesem Schritt noch KEIN Video.

1) PROJEKT
- Dieser Ordner ist nicht leer (prompts/, docs/, refs/, foav-motion-tokens.ts). Verlangt create-video einen leeren Ordner, lege das Projekt in einem temporären Unterordner an und verschiebe es hierher, ohne meine vorhandenen Dateien zu überschreiben.
- Wenn noch kein Remotion-Projekt existiert: `npx create-video@latest --yes --blank .`, danach `npx remotion skills add`. Nutze ab jetzt bei jeder Remotion-Aufgabe den Skill remotion-best-practices und halte dich an ihn, wenn er meinen Angaben technisch widerspricht (sag mir dann, wo).
- Alle Kompositionen: 1080×1920, 60 fps. Render: H.264, CRF 16, yuv420p, AAC 320 kbit/s.
- Ordner: src/tokens, src/components, src/videos, public/plates, public/footage, public/screens, public/photos, public/audio, out/stills, out/final.
- Verschiebe foav-motion-tokens.ts nach src/tokens/. Behebe Typfehler gegen die installierte Remotion-Version, ohne Zahlenwerte zu ändern.
- Schrift: Wenn in public/fonts eine FOAV-Hausschrift liegt, nutze sie. Sonst Inter Tight (600 und 700) über @remotion/google-fonts.

2) CLAUDE.md ANLEGEN – mit genau diesen Regeln
MARKE
- Farben, ausschließlich: Studio-White #FAFAFA, Surface-Gray #F3F3F5, Muted-Gray #6E6E73, Graphite-Card #141416, Obsidian #0A0B0E, Text auf Dunkel #F4F5F7.
- Keine Akzentfarbe, kein Beige, kein Verlauf mit Buntton. Farbe kommt nur aus echten Fotos, echten Websites und echtem Footage.
- Ton: ruhig, souverän, Editorial. Kein Preis, kein Preisvergleich, kein Handlungsaufruf im Video.
ERZÄHLUNG
- Schleifen-Kette: Jedes Video stellt in den ersten 120 Frames eine Frage. Jede Antwort öffnet sofort die nächste Frage. Erst der letzte Moment beantwortet die Frage vom Anfang. Höchstens vier offene Fragen, jede wird beantwortet.
- Kein Logo und keine Begrüßung in den ersten 180 Frames. Wortmarke höchstens einmal und höchstens 90 Frames. Das Watermark steht immer an derselben Stelle.
- Serien statt Einzelstücke: Jedes Video gehört zu einer Serie ("Gleicher Ort.", "Ein Satz.", "Anatomie", "Was wäre, wenn") und übernimmt deren Schrift, Titelbild-Layout und Ton-Signatur unverändert.
ERSTE 3 SEKUNDEN (hier entscheidet sich die Reichweite: Bei den bisherigen Reels waren nach 3 s rund 70 % der Zuschauer weg)
- Frame 0 zeigt die Welt des Zuschauers (sein Café, sein Laden, seine Website), nie ein abstraktes Bild und nie uns.
- Spätestens ab Frame 12 ist die Frage lesbar: höchstens 6 Wörter, höchstens zwei Zeilen.
- In den ersten 180 Frames passiert mindestens zweimal etwas Neues (neues Bild, neue Zeile oder ein Ton-Ereignis).
- Liegt eine Sprachaufnahme von mir vor, beginnt sie vor Frame 30.
LIEFERUMFANG JEDES VIDEOS
- drei Hook-Varianten als eigene Kompositionen (neugier, these, ehrlich)
- ein Titelbild nach Serien-Layout: out/final/<Id>-cover.png
- captions/<Id>.md mit Caption und erstem Kommentar im Hausstil: 2 bis 4 kurze Zeilen, keine Emojis, kein "Link im Profil", keine Aufforderung zu kommentieren, höchstens 3 Hashtags. Bei erfundenen Beispielen der Satz "Beispiel: Betrieb und Personen erfunden." Der erste Kommentar ist eine echte Frage an Inhaber.
BEWEGUNG
- Alle Werte aus src/tokens/foav-motion-tokens.ts. Keine Zahl für Easing, Spring oder Dauer direkt im Komponenten-Code.
- Ankünfte mit EASE.out, Abgänge mit EASE.in. Nie linear, nie Bounce, nie Cross-Dissolve.
- Kein Frame steht länger als 12 Frames komplett still: mindestens Korn und ein Drift von 3 % Scale pro Einstellung.
- Jede Einstellung hat genau eine Kamerabewegung.
LAYOUT
- Schrift und Logos nur in TYPE_SAFE (x 65–940, y 270–1248). Bildmotive dürfen full-bleed.
- Verboten: Schlagschatten auf Text, Oval-Sticker, Badges, Emoji, Stock-Icons.
ARBEITSWEISE
- Vor jedem vollständigen Render: Standbilder nach out/stills rendern und mir zeigen.
- Texte nie selbst erfinden, die Zahlen oder Kundennamen enthalten. Platzhalter in [eckigen Klammern] stehen lassen und mich fragen.
- Keine Musik oder Sounds aus dem Netz laden. Wenn eine Audiodatei fehlt: stumm bauen und mir die fehlenden Dateien auflisten.
- Vor jeder Higgsfield-Generierung: Modell, Dauer und Kosten nennen und auf mein OK warten.

3) KOMPONENTEN (src/components)
- SafeGuides: halbtransparente Rechtecke für die gesperrten Zonen, nur sichtbar mit Prop showGuides.
- Grain: animiertes Filmkorn (neuer Seed pro Frame), Deckkraft aus TEXTURE.grainOpacity, liegt über allem.
- Stage: Vollflächen-Hintergrund "light" oder "dark" mit sehr weichem radialem Lichtfleck (Surface-Gray auf Studio-White bzw. Graphite-Card auf Obsidian), der langsam wandert.
- LineReveal: Zeile in overflow:hidden-Wrapper, translateY 110 % → 0 mit EASE.out über DUR.textIn; mehrere Zeilen mit DUR.lineStagger.
- WordBeat: ein Wort, zentriert in TYPE_SAFE, Schriftgröße automatisch so gewählt, dass das Wort maximal 875 px breit ist (fitText aus @remotion/layout-utils). Ankunft: 5 Frames Unschärfe 14 px → 0, Scale 1.04 → 1, Deckkraft 0 → 1. Kein Abgang.
- DeviceMock: Handy-Rahmen in Graphite-Card mit Inhalt (Bild oder Video), Props für rotateX/rotateY/scale, Eltern-Container mit perspective aus CAMERA.perspective.
- Watermark: "foav.de" in TYPE.label, Muted-Gray, oben rechts in TYPE_SAFE, 60 % Deckkraft.
- Wordmark: "FOAV" als Schlussbild, LineReveal, keine weitere Zeile.
- Label: kurze Beschriftung (Text #F4F5F7 auf Graphite-Card, Radius 10) mit 1-px-Linie zu einem Zielpunkt, Ankunft mit SPRING.card.
- Cover: Titelbild 1080×1920 mit festem Layout pro Serie. "Gleicher Ort.": Foto full-bleed, Titel in zwei Zeilen. "Ein Satz.": Stage dark, das Schlüsselwort groß. "Anatomie": Bühnenkarte mit Strukturleiste. "Was wäre, wenn": Standbild des Laptops mit Textzeile. Der Titel steht immer zwischen y 480 und y 1440, damit ihn das Profilraster nicht abschneidet.

4) SKRIPTE in package.json
- `npm run stills -- <CompositionId>`: rendert Standbilder bei Frame 0, 6, 12, 30, 60, 90 und danach alle 10 % der Länge nach out/stills/<CompositionId>/.
- `npm run loopcheck -- <CompositionId>`: rendert ersten und letzten Frame und gibt die mittlere Pixelabweichung aus.
- `npm run final -- <CompositionId>`: rendert nach out/final/<CompositionId>.mp4.
- `npm run cover -- <CompositionId>`: rendert das Titelbild der Serie nach out/final/<CompositionId>-cover.png.

5) REFERENZEN STUDIEREN
- In refs/ liegen drei Videos. Zieh mit ffmpeg je einen Kontaktbogen und die Schnittzeitpunkte und sieh sie dir an. Notiere in refs/NOTES.md pro Video: Schnittrhythmus, Art der Übergänge, Aufbau. Wir übernehmen nur die Mechanik, niemals Text, Farben, Logos oder Motive.

6) ABSCHLUSS
- Baue eine Komposition "Demo" (300 Frames), die jede Komponente einmal zeigt. Rendere Standbilder und zeig sie mir. Liste danach offen, was nicht funktioniert hat.
