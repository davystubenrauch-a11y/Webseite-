# FOAV Video-Projekt (Remotion)

Reels in Serie für FOAV (foav.de, Digitalagentur in München: Websites, KI-Werbevideos, 3D-Renderings aus Handyfotos, NFC-Google-Bewertungsplatten). Alle Kompositionen: 1080×1920, 60 fps. Render: H.264, CRF 16, yuv420p, AAC 320 kbit/s.

Bei jeder Remotion-Aufgabe den Skill `remotion-best-practices` nutzen. Widerspricht er einer Angabe aus den Prompts technisch, gilt der Skill, und die Stelle wird den Gründern genannt.

## Regeln (von den Gründern vorgegeben, Fassung 21.12.)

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

## Was aus dem FOAV-Hauptprojekt weiter gilt

Dieser Ordner liegt im Repository `Webseite-` unter `marketing/foav-video/`. Zusätzlich zu den Regeln oben gelten:

- **Nichts posten oder einplanen ohne OK der Gründer** (REVIEW_GATE aus `marketing/pipeline/MASTER-PROMPT.md`). Freigaben laufen über die Marketing-Zentrale.
- **Kein KI-Hinweis im Video, auf dem Titelbild oder in der Caption.** Gekennzeichnet wird nur über die Schalter der Plattformen (Gründer 20.12., `marketing/brain/no-go.md`).
- Nie Essen, Produkte, Bewertungen oder Zahlen erfinden. Keine fremden Marken ohne Erlaubnis.
- Higgsfield: nie für Websites, Displays, Text oder UI. Erst Referenzbild freigeben lassen, dann Video.

Offene Fragen an die Gründer (Stand 21.12., bis zur Antwort nachfragen und nicht selbst entscheiden):

1. **„Beispiel“ im Bild.** Prompt 5 schreibt bei erfundenen Betrieben das Wort „Beispiel“ ins Video und einen Satz in die Caption. Am 19./20.12. hieß es: kein „Beispiel“ und kein Eck-Label im Video.
2. **Safe-Zone.** Dieses Paket erlaubt Schrift bis x 940. Der Master-Prompt vom 20.12. hält rechts mehr frei (Schrift nur x 120–888, TikTok-Knöpfe bei x 780–960, y 840–1260). Bis zur Antwort: unterhalb von y 840 keine Schrift rechts von x 780.
3. **Wortmarke.** Hier ist sie der Text „FOAV“. Am 20.12. bestätigt war „Icon + foav klein“.
4. **Caption.** Hier: kein „Link im Profil“. In `marketing/brain/no-go.md` steht „→ Link im Profil“ als Ersatz für Preise.
5. **KI-Stimme.** `prompts/stimme-sprechtexte.md` verlangt in jeder Caption mit KI-Stimme den Satz „Stimme mit KI erstellt.“ Am 20.12. hieß es: kein KI-Hinweis in der Caption, nur die Schalter der Plattformen. Bis zur Antwort steht der Satz nicht in den Captions; vor dem Posten klären.
6. **„Ehrlich“-Variante im Stakkato.** Sie ist seit dem 21.12. nicht mehr gebaut (es gibt „Neugier“ und „These“). Für eine dritte Variante brauchen wir von den Gründern einen Satz, der stimmt.
7. **Watermark.** Im Stakkato steht auf Wunsch der Gründer (21.12.) kein „foav.de“ mehr oben rechts. Das Paket sagt: „Das Watermark steht immer an derselben Stelle.“ Offen, ob das für alle Videos der Serie gilt. Bis zur Antwort: im Stakkato kein Watermark, bei neuen Videos nachfragen.

## Rückmeldungen der Gründer zum Stakkato (21.12.)

Drei Fassungen an einem Tag. Daraus gelernt, gilt für jedes Wort-Video:

1. Fassung nach Prompt („deine website ist kein flyer. sie ist empfang schaufenster visitenkarte …“, 18 Wörter): **abgelehnt**, „der Satz macht keinen Sinn, das kann ich nicht lesen“. Eine Wortliste hinter „sie ist“ ergibt keinen Satz.
2. Fassung in Sinn-Einheiten mit langen Standzeiten („dein schaufenster.“ / „dein bester verkäufer.“): **abgelehnt**, „in keinem Rhythmus, sagt zu viel, es muss Fragen aufwerfen wie das Referenzvideo“.
3. Fassung nach dem Aufbau von ref3 (`refs/NOTES.md`): eine Zeile, die eine Frage aufwirft und sich stapelt (kleine Zeile über dem großen Wort), dann ein Wort pro Bild als Antwort, jedes kürzer als das vorige, am Ende ein getipptes Wort, das die Frage zurückgibt. Kein Watermark.

Regel daraus: Der Takt des Referenzvideos bleibt (ein Wort pro Bild, immer schneller). Jedes einzelne Wort muss für sich eine Antwort auf die Frage vom Anfang sein. Nicht erklären, sondern eine Frage offen lassen.

## Stand der Videos

| Video | Kompositionen | Stand 21.12. |
| --- | --- | --- |
| Stakkato „Ein Satz.“ | `Stakkato-Neugier`, `Stakkato-These` (+ `-Cover`) | dritte Fassung (siehe oben), stumm, 578 Frames. Neugier: „was bringt dir deine website? anfragen · termine · reservierungen · bestellungen · neukunden · stammkunden · empfehlungen · vertrauen · umsatz · oder · nichts?“ These: „eine gute website bringt dir … und deine?“ Stumme Vorschau gezeigt, wartet auf OK. Es fehlen `public/audio/stakkato/riser.wav`, `hit.wav`, `tick.wav` und die Stimme `vo-hook-<variante>.wav`. |
| Bildschirmfilm (3a, Serie „Was wäre, wenn“) | `BildschirmFilm` (1920×1200, 1260 Frames) | Querformat, wie im Prompt: der Film, der **auf dem Bildschirm des Laptops** läuft. Die Gründer wollen ihn nie allein sehen („nicht Vollbildschirm, sondern auf einem MacBook“); gezeigt wird er nur im Video „Gefilmter Bildschirm“. Inhalt: die echte Kunden-Website SPIRULI, Bild für Bild im Browser aufgenommen (`npm run capture`). Die erste Fassung mit der Beispielseite „Villa Scogliera“ haben die Gründer abgelehnt: Seite unklar, unscharf, Fotos sichtbar KI. foav.de selbst geht nicht als Motiv: Auf jeder Ansicht stehen Preise. |
| Gleicher Ort. | noch nicht gebaut | Es fehlt das Material aus `prompts/5-gleicher-ort-material.md` (Foto des Ortes, Vorher/Nachher als Bildschirmaufnahme oder Hochformat-Fotos, drei Mängel und drei Lösungen von den Gründern). Das Wohnungs-Paar von foav.de ist mit 1280×716 zu klein für Vollbild im Hochformat. |
| Gefilmter Bildschirm (3c, Serie „Was wäre, wenn“) | `GefilmterBildschirm-Neugier` (+ `-Cover`), 1080×1920, 1170 Frames (19,5 s) | **vierte Fassung des Laptop-Videos (21.12.)**: Foto eines echten Laptops statt Dreh (`public/plates/laptop-front.jpg`, Higgsfield Nano Banana 3 in 4K, von den Gründern gewählt), der Bildschirmfilm sitzt scharf auf der Anzeige. Textfeld „Was wäre, wenn deine Website so aussähe?“ ab Bild 0, Bildschirm geht bei Frame 60 an, eine langsame Kamerafahrt, Schluss: Bild dunkelt ab, „FOAV“ steht an der Stelle der Frage. Der gezeichnete Laptop (`LaptopMock`) wurde abgelehnt („kein komischer 3D-gerenderter Laptop, premium wie Apple-Werbung“) und ist gelöscht. Stumm; stumme Vorschau gezeigt, wartet auf OK. Es fehlen `public/audio/gefilmter-bildschirm/music.wav` und ein Raumton. Nur der Hook „neugier“ passt zur gezeigten Seite („these“ nennt eine Bäckerei, „ehrlich“ sagt, niemand habe die Seite bestellt). |
| Anatomie | noch nicht gebaut | braucht echtes Kundenmaterial (`prompts/2-anatomie-material.md`). |

Stimme für alle Videos: die geklonte Hausstimme „FOAV Sprecher“ (Higgsfield, siehe Lernbuch im Hauptprojekt). Vor jeder Erzeugung Modell, Dauer und Kosten nennen und auf OK warten. Im Sprechtext „Forf“ schreiben, wenn FOAV gesprochen wird.

## Technik in diesem Ordner

| Wo | Was |
| --- | --- |
| `src/tokens/foav-motion-tokens.ts` | Farben, Safe-Zones, Easing, Springs, Dauern. Der untere Block „Ergänzt beim Setup“ hält die Werte der Bausteine. |
| `src/components/` | SafeGuides, Grain, Stage, LineReveal, WordBeat, DeviceMock (Handy), Label, Watermark, Wordmark, Cover, `font.ts` |
| `src/videos/` | eine Datei pro Video |
| `src/Root.tsx` | alle Kompositionen. Titelbilder heißen `<Id>-Cover`. |
| `public/` | `fonts/` (Hausschrift Geist), `screens/`, `photos/`, `plates/`, `footage/`, `audio/` |
| `captions/` | `<Id>.md` je Video |
| `out/` | Standbilder und Render (nicht im Repository) |
| `refs/` | `NOTES.md` zu den drei Referenzvideos. Die Videos selbst liegen nicht im Repository. |

Skripte:

- `npm run dev` öffnet Remotion Studio.
- `npm run stills -- <Id>` rendert Standbilder bei Frame 0, 6, 12, 30, 60, 90 und danach alle 10 % nach `out/stills/<Id>/`. Weitere Frames als Zahlen anhängen. `--guides` blendet die Safe-Zonen ein, `--only` rendert nur die angehängten Frames, `--nograin` lässt das Korn weg (zum Messen).
- `npm run loopcheck -- <Id>` vergleicht ersten und letzten Frame (ohne Korn) und gibt die mittlere Pixelabweichung aus. Kommt in Frame 0 schon das erste Wort an, das Rechteck des Wortes auslassen: `--ignore=x0,y0,x1,y1` (Stakkato: `--ignore=150,400,930,900`).
- `npm run capture` fotografiert die Website des Bildschirmfilms Bild für Bild (1.050 Bilder, rund 8 Minuten) nach `public/screens/spiruli/` (nicht im Repository) und die Handy-Ansicht nach `public/screens/spiruli-mobile.png`. Vor dem ersten Render des Bildschirmfilms und nach jeder Änderung an `src/videos/bildschirmfilm-plan.ts` laufen lassen. Braucht Playwright (in der Claude-Cloud-Sitzung vorhanden).
- `npm run cover -- <Id>` rendert das Titelbild nach `out/final/<Id>-cover.png`.
- `npm run final -- <Id>` rendert nach `out/final/<Id>.mp4`. Erst nach OK der Gründer. `--range=0-119` rendert einen Ausschnitt zum Testen.
- `python3 scripts/sheet.py out/stills/<Id> out/stills/<Id>-sheet.jpg` baut einen Kontaktbogen.

Hinweise:

- Schrift: Geist (dieselbe wie auf foav.de) aus `public/fonts/geist-latin.woff2`. Alles, was Text misst (`fitText`), wartet mit `useFontReady()` auf die Schrift.
- Ein Wort, das die volle Breite nutzt und dann noch wächst (Drift), ragt aus TYPE_SAFE. Deshalb auf `BEAT.maxWidth / größter Scale` einpassen.
- `WordBeat` zählt die Ankunft ab dem Frame vor `start`, damit Bild 0 nie leer ist.
- Ton: `audioFrames()` (`src/components/audio.ts`) schaut in `calculateMetadata` nach, ob eine Tondatei da ist und wie lang sie ist. Fehlt sie, bleibt die Stelle stumm; nichts im Code ändern, Datei einfach in den Ordner legen.
- Stakkato: Die Wörter sitzen 92 px über der Mitte von TYPE_SAFE (`STAKKATO.lift`), damit Unterlängen unten rechts nicht in den Bereich der TikTok-Knöpfe reichen. Liegt eine Stimme vor, die Wortanfänge messen und in `src/videos/stakkato-voice.ts` eintragen. Loop-Check: `npm run loopcheck -- Stakkato-Neugier --ignore=150,400,930,900`.
- Gefilmter Bildschirm: Der Laptop ist ein Foto (`FILMED.plate`), nie gezeichnet. Foto und Anzeige teilen sich ein Koordinatensystem in px bei 1080 Breite; die Kamera bewegt beides zusammen (`FILMED.camera`). Die Anzeige im Foto ist `FILMED.screen` (16:10); der Bildschirmfilm (1920×1200) wird dorthin verkleinert, ohne Verzerrung, weil das Foto frontal ist. Dazu ein leises Überstrahlen (`bloom`), Licht auf der Tastatur (`spill`, gespiegelte weiche Kopie unter einer Maske) und ein Schimmer auf dem Glas. Nie größer als Scale 1,4 zeigen: Die Tastenbeschriftung des Fotos ist in der Nahaufnahme Buchstabensalat.
- Gefilmter Bildschirm weicht vom Prompt 3c ab: Der Bildschirmfilm läuft eingebettet ohne seine drei Textzeilen (`embedded`), weil die Frage schon im Feld oben steht; die Website ist nach einer Sekunde da, der Film ist 270 Frames kürzer. Kein Watermark (Frage 7), Wortmarke mittig im Bild auf der Höhe des Textfelds statt in der Mitte von TYPE_SAFE (dort läge sie auf der Website). Ein anderes Laptop-Foto: Datei tauschen, schwarze Anzeige neu vermessen, `FILMED.screen` und `spill.top` anpassen.
- Bildschirmfilm: Die Pause auf reinem Obsidian (Frame 0–30 im Prompt) entfällt: Die erste Zeile kommt ab Frame 30, die Zeilen stehen ab 30, 96, 138.
- Bildschirmfilm: Zeiten, Halte, Rahmen und Scroll-Position stehen in `src/videos/bildschirmfilm-plan.ts`. Die Komposition und das Aufnahme-Skript lesen beide diese Datei. Das Skript lässt die Zeit der Seite in Film-Schritten laufen (1/60 s je Bild), damit ihre Animationen im Film richtig schnell sind. Der Textteil hat 60 Frames mehr als im Prompt (Zeilen ab 30, 96, 138), weil die dritte Zeile sonst nur rund 15 Frames ruhig stand; der Film ist deshalb 21 s lang, der letzte Ton der Musik gehört auf Frame 1140.
- Bildschirmfilm: Im Halt auf dem Getränk steht klein der Knopf „Jetzt kaufen · ab 35,40 €“ (Preis des Kunden, kein FOAV-Preis). SPIRULI ist noch nicht veröffentlicht: vor dem Posten das OK des Kunden einholen.
- In der Claude-Cloud-Sitzung kann Remotion seinen eigenen Browser nicht laden. `remotion.config.ts` und `scripts/lib.mjs` nehmen dort den vorhandenen Browser; auf dem eigenen Rechner lädt Remotion ihn selbst.
- `Grain` und `SafeGuides` lesen `grain` und `showGuides` auch aus den Input-Props. So wirken `--guides` und der Loop-Check bei jeder Komposition, ohne dass jedes Video die Props durchreichen muss.
