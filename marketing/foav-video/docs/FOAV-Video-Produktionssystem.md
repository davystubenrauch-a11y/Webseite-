# FOAV Video-Produktionssystem

Dec 21, 2026 · @Sven

## 1. Recherche & Analyse

Reichweite auf Reels entscheidet sich 2026 an drei Signalen: Watch Time (inkl. Replays), Sends per Reach (DM-Weiterleitungen) und Likes per Reach. Laut Adam Mosseri wiegen Sends für die Ausspielung an Nicht-Follower etwa 3–5× stärker als Likes. Für FOAV heißt das: Das Ziel ist nicht der Like, sondern der Moment „das schicke ich meinem Geschäftspartner“.

### 1.1 Was Reichweite wirklich treibt

| Signal | Was der Algorithmus misst | FOAV-Hebel |
| --- | --- | --- |
| Watch Time / Completion | Durchschnittliche Wiedergabedauer relativ zur Länge, Replays | Kurze Loops (9–14 s), Payoff im letzten Frame, Seamless Loop |
| Sends per Reach | Wie oft das Reel per DM verschickt wird | Ein Bild, das man jemandem zeigen *muss* („so sollte unsere Website aussehen“) |
| Saves | Wiederkehr-Wert | Ein konkreter, wiederverwendbarer Gedanke (z. B. die 0,3-s-Regel) |
| Likes per Reach | Resonanz relativ zur Reichweite | Ästhetik, Ruhe, handwerkliche Präzision |
| Originalität | Eigenes Material, eigener Ton | Keine Trend-Sounds, keine Stock-Clips ohne Eingriff |

Retention-Benchmarks, an denen wir jedes Video messen:

- **3-Sekunden-Hold:** ≥ 65 %. Unter 50 % ist der Hook kaputt, nicht das Video.
- **Durchschnittliche Retention:** ≥ 55 % bei Reels, ≥ 60 % bei Videos unter 15 s.
- **Loop-Videos:** Ziel > 100 % Ø-Wiedergabe (Replays zählen mit).

So liest du die Retention-Kurve in den Insights:

- **Klippe in 0–2 s** = Hook-Problem (erstes Bild, erstes Wort, erster Ton).
- **Gleichmäßiger Abfall** = Pacing-Problem (Shots zu lang, keine neue Information alle 1,5–2 s).
- **Knick an einer Stelle** = dort wurde der Payoff zu früh geliefert oder ein Shot ist schwächer.
- **Buckel / Anstieg am Ende** = Replays, der Loop funktioniert.

### 1.2 Die ersten 0–1,5 Sekunden

Nutzer entscheiden in rund 1,3 s, ob sie bleiben. Daraus folgen harte Regeln:

1. **Frame 0 ist schon Bewegung.** Kein Fade aus Schwarz, kein Logo, kein „Hallo“. Das Video beginnt mitten in einer Kamerabewegung.
2. **Versprechen, nicht liefern.** Der Hook stellt eine Frage, die erst am Ende beantwortet wird. Wer im ersten Satz die Antwort gibt, hat keinen Grund zum Weiterschauen.
3. **Visuell vor textlich.** Das Bild muss ohne Ton und ohne Text funktionieren (die Mehrheit schaut stumm an).
4. **Text ≤ 6 Wörter, lesbar in 0,8 s.** Eine Zeile, zentriert, im Safe-Bereich.
5. **Der Pattern-Interrupt im Premium-Umfeld ist Ruhe, nicht Lautstärke.** Im Feed brüllt alles. Ein Frame aus 90 % Weißraum, ein extremes Makro oder 6 Frames Stille gefolgt von einem einzigen mechanischen Klick stoppt den Daumen stärker als ein greller Schriftzug.
6. **Ein visueller Widerspruch.** Etwas wirkt im ersten Moment „falsch“: ein Handyfoto, das sich plötzlich dreidimensional bewegt; eine Website, die auf einem Holztisch liegt wie Papier.

### 1.3 Psychologie ohne Werbe-Vibe

Jedes Prinzip hat eine Discounter-Version und eine Editorial-Version. Wir benutzen nur die rechte Spalte.

| Prinzip | So wirkt es wie Werbung | So setzt FOAV es ein |
| --- | --- | --- |
| Neugier / Open Loop | „Warte bis zum Ende!“ | Ein Bild, das nur zu 30 % sichtbar ist (Maske) und erst im letzten Shot vollständig aufgeht |
| Kontrast | „Andere 15.000 €, wir 399 €“ | Vorher/Nachher aus identischer Kameraposition, ohne Kommentar. Der Betrachter zieht den Schluss selbst |
| Status | „Premium-Qualität!“ | Wir zeigen, was der Kunde danach *ist*: das Café, das aussieht wie eine Marke. Schweigen statt Superlative |
| Verlustaversion | „Nur noch heute!“ | Ein Timer zählt 0,3 s ab, dann scrollt ein Gast weiter. Der Verlust ist der verlorene Gast, nicht ein Rabatt |
| Authentizität | Inszenierter „Fail“ | Echte Entscheidung mit Datum, Zahl, Namen („Wir haben 11 Entwürfe verworfen. Hier ist warum.“) |
| Verletzlichkeit | Mitleid erbitten | Einen Qualitätsanspruch zeigen, an dem man selbst scheitern kann |
| Show, don’t sell | „Jetzt anfragen!“ im Video | Kein CTA im Video. Der Wunsch zu fragen entsteht, die Anfrage passiert im Profil |
| Peak-End-Regel | Logo-Abspann mit Kontaktdaten | Der letzte Frame ist der schönste Frame und führt in den ersten zurück |

Ehrlichkeitsregel: Jede Zahl im Video muss stimmen und belegbar sein (Lieferzeit, Preis, Anzahl Projekte). Ein einziger erfundener Wert zerstört den gesamten Editorial-Anspruch und kann wettbewerbsrechtlich angreifbar sein.

### 1.4 Was ein 10.000-€-Brand-Video von PowerPoint trennt

| Dimension | PowerPoint / generische KI-Animation | Brand-Film-Niveau |
| --- | --- | --- |
| Kamera | Standbild oder linearer Ken-Burns-Zoom | Jede Einstellung hat *eine* motivierte Bewegung (Push-in, Orbit, Dolly), mind. 3 % Scale-Änderung pro Shot, Parallax zwischen Ebenen |
| Easing | `linear` oder `ease-in-out` | Expo-Out für Ankünfte, kurzes Ease-In für Abgänge, Springs mit hoher Dämpfung für physische Objekte |
| Typografie | Text fadet ein | Zeilen-Masken-Reveal von unten, Tracking zieht sich zusammen (+4 % → 0 %), Wort-für-Wort auf den Beat |
| Schnitt | Cross-Dissolve, Weißblende | Harter Schnitt auf Aktion, Match-Cut über Form/Bewegung, Masken-Wipe entlang einer Kante im Bild |
| Pacing | Jede Szene gleich lang (3 s) | Variable Shot-Längen: Hook 0,3–0,8 s, Atemphase 1,5–2,5 s, ein langer Hero-Shot 3–4 s |
| Tempo-Dynamik | konstant | Speed-Ramp 100 % → 25 % → 100 % am Höhepunkt |
| Textur | sterile Vektor-Flächen | 2–3 % Filmkorn, leichte Vignette, Motion Blur auf schnellen Bewegungen |
| Ton | Stock-Musik unter allem | Sound-Design trägt 50 % der Wertigkeit: Stille, Foley, frame-genaue Hits |
| Ende | Logo + „Folge uns“ | Loop zurück zu Frame 0 oder ein ruhiger Wortmarken-Moment ohne CTA |

Die fünf sichersten Erkennungszeichen für „billig“, die wir sofort streichen: Oval-Sticker und Badges, Cross-Dissolves, Text mit Schlagschatten, Emoji im Video, jeder Frame, der länger als 12 Frames (0,2 s) komplett stillsteht.

### 1.5 Hybrid-Workflow: KI-Plates + Remotion

Die Arbeitsteilung ist strikt: **KI liefert Bewegung und Licht, Remotion liefert Typografie, Rhythmus und Marke.**

1. **Kein Text in KI-Plates.** Generatoren zerstören Schrift. Jeder Buchstabe entsteht in Remotion.
2. **Eine Plate = ein Motiv + eine Kamerabewegung.** Prompts in Kamerasprache formulieren („slow push-in, 35 mm, locked horizon“), nicht in Adjektiven.
3. **Start- und End-Frame steuern.** Wo das Tool es erlaubt, das erste und letzte Bild vorgeben. Das ist die Grundlage für Match-Cuts und Seamless Loops.
4. **Länger generieren als gebraucht.** 5–8 s Plate für 1–2 s im Schnitt. Die besten 60–120 Frames werden ausgeschnitten, der Rest verworfen.
5. **Framerate angleichen.** Die meisten Generatoren liefern 24–30 fps. In einer 60-fps-Komposition ruckeln sie sichtbar. Lösung: Plates vor dem Import auf 60 fps interpolieren (z. B. Topaz Video oder RIFE) oder bewusst als Speed-Ramp-Material nutzen.
6. **Upscaling vor Komposition.** Plates auf mindestens 1080×1920 hochskalieren, bevor Typografie darüberliegt. Sonst wirkt die scharfe Schrift neben weicher Plate wie ein Fremdkörper.
7. **Echte Hände, echte Räume, wo es geht.** Gesichter und Hände sind die Stellen, an denen KI am schnellsten unheimlich wirkt. iPhone-Footage von echten Händen (Tippen auf die NFC-Platte, Scrollen) ist glaubwürdiger und billiger.
8. **Einheitliche Textur zum Schluss.** Ein gemeinsamer Korn-Layer über allen Shots verbindet KI-Material, Screen-Recordings und echtes Footage zu einem Film.
9. **Prompt-Archiv.** Pro Plate Prompt, Seed, Modell und Version in einer JSON-Datei neben dem Clip ablegen (`/public/plates/<video>/<shot>_v03.json`). So ist jede Plate reproduzierbar.

## 2. FOAV-Video-Playbook

Vor jedem Upload werden alle Punkte abgehakt. Ein offener Punkt in den Blöcken A–C heißt: nicht posten.

### A. Konzept

- [ ] Das Video hat genau **eine** Idee, die sich in einem Satz sagen lässt.
- [ ] Der Betrachter will es jemandem schicken (Send-Test: „Wem würde ich das weiterleiten?“ – konkrete Person nennen).
- [ ] Es gibt einen Open Loop, der erst im letzten Drittel aufgelöst wird.
- [ ] Kein Preisvergleich mit Wettbewerbern, kein „günstig“, kein „nur“.
- [ ] Jede Zahl im Video ist wahr und belegbar.

### B. Hook (0–90 Frames bei 60 fps)

- [ ] Frame 0 ist bereits in Bewegung, kein Schwarz, kein Logo.
- [ ] Das erste Bild funktioniert stumm und ohne Text.
- [ ] Hook-Text ≤ 6 Wörter, steht spätestens ab Frame 12.
- [ ] Drei Hook-Varianten (Neugier, Kontrast, Ehrlichkeit) sind gerendert und für den A/B-Test bereit.

### C. Bild & Bewegung

- [ ] Kein Frame steht länger als 12 Frames komplett still.
- [ ] Jede Einstellung hat eine einzige, motivierte Kamerabewegung.
- [ ] Ankünfte mit Expo-Out, nie `linear`, nie Bounce.
- [ ] Kein Cross-Dissolve, kein Oval-Sticker, kein Schlagschatten, kein Emoji.
- [ ] Farbe kommt nur aus echten Motiven. UI-Elemente ausschließlich aus Studio-White, Surface-Gray, Muted-Gray, Graphite-Card, Obsidian.
- [ ] Alle Typo und Logos innerhalb der Safe-Zone (Abschnitt 6).
- [ ] Plates auf 60 fps interpoliert und hochskaliert, Korn-Layer über allem.
- [ ] Keine KI-Gesichter in Nahaufnahme, keine KI-Hände bei Interaktionen.

### D. Ton

- [ ] Mindestens eine bewusste Stille-Pause (≥ 8 Frames).
- [ ] Jeder Schnitt im Hook sitzt auf einem Beat oder einem SFX.
- [ ] Lizenz der Musik dokumentiert (Artlist/Epidemic, Projektname, Datum).
- [ ] Musik ≤ −14 LUFS integriert, SFX-Spitzen ≤ −1 dBTP.

### E. Ende & Distribution

- [ ] Kein CTA im Video.
- [ ] Seamless Loop geprüft (letzter Frame → erster Frame ohne Sprung) oder bewusst ruhiges Ende.
- [ ] Caption im Editorial-Ton, max. 3 Hashtags, kein „Folge für mehr“.
- [ ] Erster Kommentar vorbereitet und sofort nach Upload gepostet.
- [ ] Cover-Frame funktioniert im 4:5-Profilraster (Motiv mittig, kein Text in den oberen/unteren 240 px).
- [ ] Nach 48 h: 3-s-Hold, Ø-Retention und Sends per Reach notiert.

### Anti-Patterns (sofort streichen)

| Anti-Pattern | Warum es schadet | Ersatz |
| --- | --- | --- |
| „Andere verlangen 15.000 €, wir 399 €“ | Macht FOAV zum Discounter, zieht Preisjäger an | Ergebnis zeigen, Preis steht im Profil |
| Logo-Intro / Fade aus Schwarz | Kostet die wichtigsten 0,5 s | Mitten in der Bewegung starten |
| Folie mit Titel + Bullet-Text | Wirkt wie Präsentation | Ein Wort pro Beat, kinetisch |
| Ken-Burns-Zoom auf Standbild | Sofort als „Diashow“ erkannt | 2,5D-Parallax mit getrennten Ebenen oder echte Plate |
| Trend-Sound | Wirkt austauschbar, kollidiert mit Premium | Eigener Mix aus Musik + Foley |
| „Link in Bio!“ im Video | Werbung | Profil-Trichter erledigt das |
| Gleich lange Szenen | Monotone Retention-Kurve | Rhythmus: kurz-kurz-lang |
| Bunte Akzentfarben in UI | Bricht das Markensystem | Monochrome UI, Farbe nur aus dem Motiv |

### Format-Empfehlung für FOAV

| Rang | Format | Stärke | Länge | Frequenz |
| --- | --- | --- | --- | --- |
| 1 | Vorher/Nachher-Beweis (Handyfoto → Film / alte Website → neue) | Höchster Send-Wert, Leistung ist sofort sichtbar | 9–14 s, Loop | 1× pro Woche |
| 2 | Editorial-Manifest (eine These, kinetisch erzählt) | Positionierung, Saves | 15–25 s | 2× pro Monat |
| 3 | Ehrlicher Founder-Einblick (Fehler, Entscheidung, Standard) | Vertrauen, Kommentare, Profilbesuche | 25–40 s | 2× pro Monat |
| 4 | ASMR-Produkt-Tap (NFC-Platte, Makro, Foley) | Replays, Watch Time | 6–10 s, Loop | 2× pro Monat |

Die Mischung zahlt auf alle Signale ein: Beweise liefern Sends, Manifeste liefern Saves, Founder-Einblicke liefern Vertrauen, ASMR liefert Watch Time. Empfohlener Rhythmus: 2 Reels pro Woche, mindestens eines davon ein Beweis.

## 3. Master-Prompt 1 – Website: „Ein Blick.“

12 s · 720 Frames · 1080×1920 · 60 fps · Seamless Loop. Die These: Ein Gast entscheidet in einem Blick, ob er bleibt. Wir zeigen das, ohne es zu behaupten, und nennen keinen Preis.

Hinweis zur Zahl: Die bekannte Studie von Lindgaard et al. (2006) misst rund 50 ms für das erste ästhetische Urteil über eine Website. „0,3 Sekunden“ bleibt der interne Konzeptname. Im Video steht keine Zahl, die wir nicht belegen können.

### Dramaturgie

1. Ein Handy auf einem Café-Tisch. Ein Daumen wischt eine veraltete Website weg. Das passiert so schnell, dass man es fast verpasst.
2. Stille. Weißes Bild.
3. Eine FOAV-Website kommt an. Sie wird nicht weggewischt.
4. Match-Cut vom Hero-Bild der Website in den echten Raum.
5. Drei weitere Sites, präzise gewischt.
6. Rückkehr in die Ausgangsperspektive: gleicher Tisch, gleiches Licht, der Daumen ruht. Loop.

### Remotion-Regie (Frame-genau)

| Frames | Zeit | Bild | Bewegung & Technik | Typo |
| --- | --- | --- | --- | --- |
| 0–30 | 0,00–0,50 s | Plate P1: Café-Tisch top-down, Handy-Mock (Graphite-Card-Rahmen) mit alter Kunden-Website | Kamera driftet bereits: `scale 1.06→1.04`, `translateY −8→0 px`. Handy liegt leicht schräg (`rotateZ −4°`) | Ab Frame 8: „Ein Blick.“ Line-Mask-Reveal, `EASE.out` 18 Frames |
| 30–48 | 0,50–0,80 s | Daumen-Swipe | Screen-Inhalt `translateY 0→−115 %` mit `EASE.in` 18 Frames, `CameraMotionBlur samples 10` | Text bleibt |
| 48–60 | 0,80–1,00 s | Studio-White Vollbild, nur Korn | Hard Cut. 12 Frames, Korn bewegt sich | Text weg (Hard Cut) |
| 60–150 | 1,00–2,50 s | Device schwebt auf Surface-Gray, neue Website im Screen | Device-Ankunft: `rotateX 18°→0°`, `scale 0.9→1`, `SPRING.camera`; Screen-Inhalt per `clipPath inset(50% 0 50% 0)→inset(0)` aus der Mittellinie, 24 Frames `EASE.out` | Ab Frame 84: „Bleibt.“ Tracking `0.04em→0` |
| 150–270 | 2,50–4,50 s | Echtes 60-fps-Screen-Recording der Website im Device | Inhalt scrollt 1 Viewport langsam (`EASE.inOut`, 120 Frames). Device-Kamera: Push-in `scale 1→1.08` linear-drift | keine |
| 270–282 | 4,50–4,70 s | Hero-Bild der Website füllt Frame | Device skaliert `1.08→3.2` mit `EASE.inOut` 12 Frames, Rahmen verlässt das Bild | keine |
| 282–420 | 4,70–7,00 s | Plate P2: echter Raum des Kunden, identische Komposition wie Hero-Bild | Match-Cut auf Form. Plate läuft mit Push-in. Speed-Ramp: Frames 282–330 100 %, 330–390 30 %, 390–420 100 % | Ab Frame 300: „Der Raum ist derselbe.“ Wort-für-Wort, 6 Frames Abstand |
| 420–600 | 7,00–10,00 s | Drei weitere FOAV-Websites im Device, je 60 Frames | Übergang: diagonaler Polygon-Wipe (`TRANSITIONS.diagonalWipe`) 14 Frames, `EASE.inOut`. Device hält Orbit `rotateY −6°→6°` über 180 Frames | Ab Frame 432: „Der erste Eindruck nicht.“ bleibt bis 600 |
| 600–720 | 10,00–12,00 s | Zurück zu P1: gleicher Tisch, gleiches Licht, Handy mit neuer Website, Daumen ruht | Kamera-Werte exakt wie Frame 0 am Frame 720 (`scale 1.06`, `translateY −8`). Wortmarke FOAV klein in Muted-Gray Frames 630–690, dann Mask-out | „foav.de“ nur als Wortmarke, kein CTA |

**Loop-Logik:** Frame 719 und Frame 0 haben identische Kameraposition, Licht und Device-Lage. Nur der Screen-Inhalt unterscheidet sich (neu → alt). Der Betrachter sieht den Swipe erneut und versteht beim zweiten Durchlauf, was er beim ersten verpasst hat.

### Higgsfield-Prompts (Plates)

P1 – Café-Tisch (bevorzugt echt mit iPhone drehen, sonst KI):

```text
Top-down overhead shot of a pale grey marble café table, early morning window light from the left, soft long shadows, a ceramic espresso cup at the top edge of frame, empty space in the centre for a smartphone. Very slow drift downward, locked rotation, no zoom. 35mm lens look, natural colour, fine film grain, shallow depth falloff at the edges. Vertical 9:16, 6 seconds. No people, no hands, no text, no logos.
```

P2 – Raum des Kunden (Start-Frame = Hero-Bild der Website hochladen):

```text
Image-to-video. Use the uploaded image as the exact first frame. Slow cinematic push-in, 4% over 6 seconds, locked horizon, no camera shake. Light behaves naturally: subtle movement of daylight on surfaces, steam or dust particles only if present in the image. Keep architecture, materials and colours identical to the source. Vertical 9:16. No new objects, no people appearing, no text.
```

### Material-Liste

- 4 echte FOAV-Kundenwebsites als 60-fps-Screen-Recordings (iPhone-Viewport 390×844, auf 1080 Breite skaliert)
- 1 veraltete Website als Vorher-Zustand (eigene alte Seite oder neutraler Nachbau, **nie** eine identifizierbare fremde Firma)
- Hero-Bild der Kunden-Website als Start-Frame für P2

## 4. Master-Prompt 2 – KI-Werbevideo: „Dasselbe Foto.“

14 s · 840 Frames · 1080×1920 · 60 fps · Seamless Loop. Ein mittelmäßiges Handyfoto eines echten Münchner Kunden (z. B. Croissant auf dem Tresen einer Bäckerei) beginnt zu atmen. Die Kamera fährt hinein, das Foto wird zum Kinofilm und am Ende wieder zum Foto. Es gibt keinen Satz über FOAV, nur das Ergebnis.

Der technische Kern: **Image-to-Video mit dem Originalfoto als Start-Frame und als End-Frame.** Dadurch ist der Übergang Foto → Film physikalisch nahtlos, und der Loop schließt sich von selbst.

### Dramaturgie

1. Das Handyfoto, flach, leicht schief, wie es der Kunde geschickt hat. Es steht still.
2. Eine Kleinigkeit bewegt sich: Dampf, ein Krümel, ein Lichtreflex. Das Gehirn registriert: Das ist kein Foto.
3. Die Kamera taucht in das Bild ein und wird zur Kinokamera.
4. Drei Einstellungen in Kinoqualität: Makro, Licht, Zeitlupe.
5. Rückfahrt, das Bild friert wieder zum Handyfoto ein. Loop.

### Remotion-Regie (Frame-genau)

| Frames | Zeit | Bild | Bewegung & Technik | Typo |
| --- | --- | --- | --- | --- |
| 0–24 | 0,0–0,4 s | Original-Handyfoto als „Abzug“ auf Obsidian, 8 % Rand | Foto ist still, aber der Rahmen driftet `scale 1.00→1.015`, `rotateZ −1.5°→−1.2°` | Ab Frame 6: „Ein Handyfoto.“ Mono-Muted-Gray, klein, oben in der Safe-Zone |
| 24–90 | 0,4–1,5 s | Plate A (Cinemagraph): exakt dasselbe Foto, nur Dampf/Licht bewegt sich | Hard Cut auf identische Position, unsichtbar. Rahmen dreht sich gerade: `rotateZ −1.2°→0°` mit `SPRING.card` | Text bleibt bis 72, dann Mask-out nach oben 12 Frames |
| 90–150 | 1,5–2,5 s | Plate B: Push durch das Foto | Rand verschwindet: Foto skaliert `1→1.35` mit `EASE.inOut`, gleichzeitig Plate B übernimmt (Plate B Start-Frame = Foto). Korn steigt 2 % → 3 % | keine |
| 150–270 | 2,5–4,5 s | Plate C: Makro, Seitenlicht über Teigschichten | Speed-Ramp: 150–190 100 %, 190–250 25 %, 250–270 100 %. Sub-Hit auf Frame 190 | keine |
| 270–282 | 4,5–4,7 s | Schnitt C → D (Match-Cut) | Bewegungs-Match: Kamera-Bewegung in C endet nach rechts, D beginnt mit gleicher Richtung. `CameraMotionBlur` 8 Frames über dem Schnitt | keine |
| 282–480 | 4,7–8,0 s | Plate D: Kaffee wird eingegossen, Zeitlupe, Gegenlicht | Plate läuft auf 40 % (Material als 120-fps-Look generiert). Kamera-Push 3 % | Ab Frame 330: „Kein Dreh.“ Line-Mask-Reveal |
| 480–600 | 8,0–10,0 s | Plate E: Totale der Bäckerei bei Morgenlicht, Kunde arbeitet unscharf im Hintergrund (echtes Footage oder KI ohne Gesicht) | Langsamer Orbit `rotateY` simuliert über 2,5D-Parallax: Vordergrund-Ebene `translateX −24 px`, Hintergrund `+12 px` | Ab Frame 500: „Kein Studio.“ |
| 600–780 | 10,0–13,0 s | Plate F: Rückfahrt, End-Frame = Originalfoto | Kamera zieht zurück `scale 1.35→1`, Rand erscheint wieder, Obsidian kehrt zurück | Ab Frame 640: „Dasselbe Foto.“ Letzter Text, bleibt bis 760 |
| 780–840 | 13,0–14,0 s | Original-Handyfoto, still | Rahmen geht zurück auf `rotateZ −1.5°`, `scale 1.00` = exakt Frame 0. Ton läuft in den Anfang über | keine. Wortmarke FOAV 770–806, Muted-Gray |

**Loop-Logik:** Frame 839 ist pixelgleich mit Frame 0 (gleiches Foto, gleiche Rahmenlage). Der Atmo-Ton wird über die Schnittkante gecrossfadet (siehe Abschnitt 7), damit der Loop auch akustisch unsichtbar ist.

### Higgsfield-Prompts (Plates)

Plate A – Cinemagraph:

```text
Image-to-video. Use the uploaded photo as both the exact first and last frame. Camera completely static. Only one element moves: thin steam rising from the coffee cup and a slow shift of morning light across the counter. Everything else stays perfectly still, like a living photograph. Preserve the original framing, colours and slight imperfections. 9:16, 5 seconds, no text.
```

Plate B – Push durch das Foto:

```text
Image-to-video. First frame: the uploaded photo. Smooth cinematic dolly push-in towards the croissant, 35% over 4 seconds, ease-in-out. As the camera moves closer, depth of field becomes shallow and light turns warm and directional, like a high-end food commercial. Locked horizon, no shake. 9:16. No text, no hands.
```

Plate C – Makro:

```text
Extreme macro of flaky croissant layers, raking side light from the left creating crisp highlights on each layer, slow lateral camera slide left to right, 100mm macro lens look, very shallow depth of field, tiny crumbs falling in slow motion. Shot as if at 120 fps. 9:16, 5 seconds. No text.
```

Plate D – Eingießen:

```text
Milk pouring into an espresso in a white ceramic cup on a pale counter, strong backlight from a window, slow motion as if 120 fps, liquid detail sharp, camera slowly pushes in 3%. Cinematic, natural colour, fine grain. 9:16, 6 seconds. No hands visible, no text, no logos.
```

Plate F – Rückfahrt (End-Frame-Kontrolle):

```text
Image-to-video with end-frame control. Last frame: the uploaded photo exactly. Camera starts close on the croissant and pulls back smoothly to the original framing over 3 seconds, ease-out. Light gradually returns from cinematic to the flat, everyday look of the original phone photo. 9:16. No text.
```

### Regeln für dieses Format

- Nur echte Kundenfotos mit schriftlicher Freigabe. Das Foto muss *wirklich* das Ausgangsmaterial sein, sonst ist der Beweis wertlos.
- Das Produkt darf in der KI-Plate nicht verändert werden (anderes Gebäck, andere Tasse = Täuschung). Jede Plate gegen das Original prüfen.
- „48 Stunden“ nur verwenden, wenn dieses Projekt tatsächlich in 48 h geliefert wurde. Dann gehört es in die Caption, nicht ins Bild.

## 5. Master-Prompt 3 – NFC-Platte × Founder: „Warum niemand fragt.“

22 s · 1320 Frames · 1080×1920 · 60 fps · weicher Loop. Das echte Problem: Die meisten Gastronomen und Händler fragen nie nach einer Google-Bewertung. Nicht, weil sie nicht wollen, sondern weil es sich unangenehm anfühlt. Davy erzählt das leise aus dem Off, während wir in extremen Makros sehen, wie eine Platte entsteht und benutzt wird. ASMR liefert die Watch Time, die Ehrlichkeit liefert das Vertrauen.

Alles in diesem Video ist **echtes iPhone-Footage** (ProRes oder 4K 60 fps, Makro-Objektiv/Clip-on), keine KI-Hände. KI nur für eine einzige Atmosphäre-Plate (Restaurant am Abend).

### Voiceover (Davy, ruhig, nah am Mikro, kein Sprecher-Ton)

> „Ich hab letztes Jahr in \[Anzahl\] Läden in München gefragt, warum sie ihre Gäste nicht um eine Bewertung bitten. Die Antwort war fast immer dieselbe: Es fühlt sich komisch an. Also haben wir aufgehört, nach einem besseren Satz zu suchen. Und angefangen, den Satz überflüssig zu machen.“

*\[Anzahl\] nur mit der echten Zahl ersetzen. Gibt es diese Umfrage nicht, Satz 1 umformulieren in: „Ich hab Gastronomen in München gefragt, warum …“ – nur, was wirklich passiert ist.*

### Remotion-Regie (Frame-genau)

| Frames | Zeit | Bild | Bewegung & Technik | Ton / Typo |
| --- | --- | --- | --- | --- |
| 0–48 | 0,0–0,8 s | Extremes Makro: Fingerkuppe 2 mm über der Platte, Oberfläche (gebürstet/matt) füllt das Bild | Footage bewegt sich minimal (Handkamera, stabilisiert), Remotion-Push `scale 1.10→1.13` | Stille bis Frame 30. Frame 30: Fingerkuppe berührt, **mechanischer Tap** + Haptik-Buzz. Typo ab Frame 12: „Warum niemand fragt.“ |
| 48–150 | 0,8–2,5 s | Handy-Screen (echtes Screen-Recording): Google-Bewertungsdialog öffnet sich | Screen-Recording im Device-Mock, Ankunft `SPRING.card`, `rotateX 12°→0°` | VO beginnt Frame 60. Typo weg ab 54 (Mask-out) |
| 150–390 | 2,5–6,5 s | Werkstatt: Davys Hände an der Platte (Gravur/Druck/Verpackung, was real passiert) | Drei Einstellungen à 80 Frames, harte Schnitte auf Werkzeug-Geräusche. Jede Einstellung: Push 3 %. Korn 3 % | Foley der Arbeit hörbar unter VO, −18 dB |
| 390–420 | 6,5–7,0 s | Schwarz (Obsidian) | 30 Frames Pause, nur Raumton | Stille-Pause vor „Es fühlt sich komisch an.“ |
| 420–660 | 7,0–11,0 s | Plate R (KI): Restaurant am Abend, Gast zahlt, keine Gesichter, Fokus auf Tisch | 2,5D-Parallax: Vordergrund (Glas) `translateX −20 px`, Hintergrund `+10 px` | VO Satz 2 + 3. Ab Frame 600: „Es fühlt sich komisch an.“ in Muted-Gray, klein |
| 660–900 | 11,0–15,0 s | Echtes Footage: Platte liegt auf dem Tisch neben der Rechnung, Gast tippt mit dem Handy darauf | Speed-Ramp auf den Tap: 660–760 100 %, 760–820 30 %, 820–900 100 %. Tap auf Frame 780 = Sub-Hit | VO Satz 4 landet auf Frame 790: „… überflüssig zu machen.“ |
| 900–1140 | 15,0–19,0 s | Makro: 5-Sterne-Auswahl auf dem Screen (echtes Recording), Daumen | Push-in `scale 1→1.12` über 240 Frames, `EASE.inOut` | Keine Musik-Steigerung, nur Tap-Klicks |
| 1140–1320 | 19,0–22,0 s | Zurück zum Eröffnungs-Makro: Fingerkuppe schwebt wieder 2 mm über der Platte | Kamera-Werte = Frame 0. Wortmarke FOAV Frames 1180–1290 | Raumton blendet in Frame 0 über. Weicher Loop |

### Higgsfield-Prompt (nur Plate R)

```text
Interior of a small upscale Munich restaurant in the evening, warm practical lights, a wooden table in the foreground with a half-empty wine glass and a folded receipt, guests softly out of focus in the background, no faces recognisable. Camera very slowly slides left, 50mm lens look, shallow depth of field, natural colour, fine grain. 9:16, 6 seconds. No text, no logos, no hands in close-up.
```

### Drehliste (echtes Footage)

- Makro Fingerkuppe über Platte, 5 Takes, Tageslicht von links
- Screen-Recordings: Bewertungsdialog öffnen, Sterne wählen (Test-Profil, keine echten Kundendaten)
- Werkstatt: 3 echte Arbeitsschritte an den Platten, wie sie wirklich ablaufen
- Platte auf Restauranttisch neben Rechnung, Gast-Hand tippt (Einverständnis der Person)
- Atmo: 60 s Raumton Werkstatt, 60 s Raumton Restaurant, Tap-Geräusch nah mit Lavalier

Alternative als reines ASMR-Format (8 s, Loop): nur Frames 0–150 + 900–1140, ohne VO. Gut für Replays und als Ergänzung zur Founder-Version.

## 6. Remotion-Technik & Safe-Zones

Typo und Logos stehen ausschließlich im Rechteck x 65–940 px, y 270–1248 px (875 × 978 px). Das ist die Schnittmenge aus Instagram-Reels- und TikTok-Overlays, jeweils mit der strengeren Kante. Die vollständigen Tokens liegen in der Datei `foav-motion-tokens.ts` (im Chat angehängt).

### Safe-Zones (1080 × 1920)

| Kante | Freihalten | Was dort liegt |
| --- | --- | --- |
| Oben | 270 px | Reels-Header, Kamera-Icon, TikTok-Tabs |
| Unten (Typo, Logos) | 672 px | Handle, Caption, Audio-Zeile |
| Unten (Bildmotiv ohne Schrift) | 420 px | Motiv darf tiefer, wird aber teils verdeckt |
| Rechts | 140 px | Like-, Kommentar-, Share-, Save-Leiste |
| Links | 65 px | Bildschirmrand, Rundungen |
| Cover im Profilraster | je 240 px oben/unten | 3:4-Crop im Grid |

In Remotion während der Arbeit immer ein Overlay-Layer mit diesen Rechtecken (50 % Deckkraft, beim Render ausgeblendet über eine `showGuides`-Prop).

### Motion-Tokens

| Token | Wert | Einsatz |
| --- | --- | --- |
| `EASE.out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Alles, was ins Bild kommt |
| `EASE.in` | `cubic-bezier(0.7, 0, 0.84, 0)` | Abgänge, Swipes aus dem Bild |
| `EASE.inOut` | `cubic-bezier(0.65, 0, 0.35, 1)` | Kamera, Wipes zwischen zwei Ruhezuständen |
| `EASE.drift` | `cubic-bezier(0.33, 0, 0.67, 1)` | Langsamer Plate-Drift, Parallax |
| `SPRING.text` | damping 200, stiffness 220, mass 0.6, clamp | Wörter, Zeilen (\~18 Frames) |
| `SPRING.card` | damping 28, stiffness 140, mass 1 | Fotos, Screens, Karten (\~30 Frames) |
| `SPRING.camera` | damping 40, stiffness 60, mass 1.6, clamp | Virtuelle Kamera (\~50 Frames) |
| `SPRING.device` | damping 32, stiffness 90, mass 1.2 | Device-Mock mit Rotation |
| `SPRING.micro` | damping 18, stiffness 400, mass 0.4, clamp | Tap-Feedback, Haptik-Puls |
| `DUR.textIn / textOut` | 18 / 12 Frames | Text-Ein- und -Ausgang |
| `DUR.wordStagger` | 6 Frames | Abstand Wort-für-Wort |
| `DUR.maxStill` | 12 Frames | Längster erlaubter Stillstand |

### Übergänge, technisch definiert

- **Line-Mask-Reveal:** Wrapper `overflow: hidden`, Zeile `transform: translateY(110% → 0%)` mit `EASE.out` über 18 Frames. Abgang: `0% → −110%` mit `EASE.in` über 12 Frames. Mehrere Zeilen im 8-Frame-Versatz.
- **Mittellinien-Split:** `clipPath: inset(50% 0 50% 0) → inset(0)` über 24 Frames, `EASE.out`. Für Website-Ankunft im Device.
- **Diagonaler Polygon-Wipe:** `clipPath: polygon(0 0, x% 0, (x−40)% 100%, 0 100%)`, x läuft von −40 auf 140 über 14 Frames mit `EASE.inOut`. Neue Ebene liegt oben. Für Wechsel zwischen Websites.
- **Iris vom Tap-Punkt:** `clipPath: circle(0% → 150% at <Tap-x>% <Tap-y>%)` über 20 Frames. Für NFC-Tap → Bewertungsdialog.
- **Match-Cut:** harter Schnitt, beide Shots haben die Hauptform an derselben Bildposition (±20 px) und dieselbe Bewegungsrichtung. 8 Frames `CameraMotionBlur` (`@remotion/motion-blur`, samples 10) über die Schnittkante legen.
- **Z-Achsen-Parallax:** Eltern-Container `perspective: 1400px; transform-style: preserve-3d`. Ebenen mit `translateZ`: Hintergrund −400, Mitte −120, Motiv 0, Vordergrund +160. Die Kamera bewegt nur den Eltern-Container (`translateX`, `rotateY ±6°`), die Tiefe entsteht von selbst.
- **Speed-Ramp:** Plate in `<OffthreadVideo>` mit variabler `playbackRate` ist ungenau. Stattdessen Zeit selbst remappen: Ziel-Frame der Quelle per `interpolate` über `EASE.ramp` berechnen und mit `<Freeze>` oder per Sequenz-Slicing ausspielen. Material dafür auf 60 fps interpoliert anliefern.

### Projektstruktur

```text
src/
  tokens/foav-motion-tokens.ts
  components/  LineReveal.tsx · DeviceMock.tsx · Grain.tsx · SafeGuides.tsx · ParallaxStage.tsx
  videos/      Website-EinBlick.tsx · KI-DasselbeFoto.tsx · NFC-WarumNiemandFragt.tsx
public/
  plates/<video>/<shot>_v03.mp4 + <shot>_v03.json (Prompt, Seed, Modell)
  audio/<video>/music.wav · sfx/*.wav
```

## 7. Audio- & Sound-Design-Blueprint

Alle drei Videos nutzen Musik nur als Bett. Die Wertigkeit entsteht durch Foley, frame-genaue Hits und bewusste Stille. Mix-Ziel: Musik ca. −16 LUFS, Gesamtmix −14 LUFS integriert, Spitzen ≤ −1 dBTP. Bei 60 fps ist 1 Frame = 16,7 ms; SFX immer auf den Frame legen, an dem die Bewegung *endet*, nicht wo sie beginnt.

### Video 1 – Website „Ein Blick.“

- **BPM:** 84–92 (ein Takt ≈ 2,6–2,9 s; Schnitte im Mittelteil auf Viertel)
- **Stimmung:** minimal, gläsern, kontrolliert, leicht kühl. Klavier-Einzeltöne oder gezupfter Synth, kein Drum-Kit.
- **Suchbegriffe Artlist / Epidemic Sound:** „minimal piano ambient“, „clean tech minimal“, „swiss design“, „glass pulse“, „modern corporate minimal no drums“, Filter: Instrumental, Mood „Elegant“ / „Focused“

| Frame | Ereignis | SFX |
| --- | --- | --- |
| 0 | Start, Caféraum | Raumton Café (leise Tassen), −30 dB, läuft schon (Loop-Übergang) |
| 30–48 | Daumen-Swipe | Kurzes Stoff-/Luft-Whoosh, 18 Frames, Ende auf 48 |
| 48 | Hard Cut auf Weiß | Musik + Raumton hart stumm. **12 Frames Stille** |
| 60 | Device-Ankunft | Weicher Sub-Hit (40–60 Hz), kurz, ohne Hall |
| 84 | „Bleibt.“ | Leiser mechanischer Tick (Uhrwerk), Musik setzt mit erstem Ton ein |
| 282 | Match-Cut in Raum | Raumton des echten Kunden faded in 6 Frames ein |
| 330 | Speed-Ramp beginnt | Musik-Lowpass auf 800 Hz über 20 Frames |
| 390 | Ramp endet | Lowpass öffnet, kleiner Reverse-Swell (12 Frames) davor |
| 420 / 480 / 540 | Polygon-Wipes | je ein trockener Papier-/Karten-Slide, −24 dB |
| 600 | Rückkehr Caféraum | Musik fadet bis 700 auf −40 dB, Raumton Café zurück |
| 700–720 | Loop-Kante | Raumton läuft über die Kante; Crossfade 20 Frames auf Frame 0 |

### Video 2 – KI-Werbevideo „Dasselbe Foto.“

- **BPM:** 70–80, halftime-Gefühl
- **Stimmung:** warm, organisch, cinematic, Morgenstimmung. Streicher-Pad oder Rhodes mit Tape-Saturation, langsamer Aufbau, kein Drop.
- **Suchbegriffe:** „warm cinematic morning“, „analog tape piano“, „slow cinematic build organic“, „food commercial cinematic“, „lofi strings warm“, Mood „Hopeful“ / „Dreamy“

| Frame | Ereignis | SFX |
| --- | --- | --- |
| 0–24 | Stilles Foto | Absolut leise, nur sehr leiser Bäckerei-Raumton, −36 dB |
| 24 | Foto „atmet“ | Leises Dampf-Zischen, Raumton steigt auf −28 dB |
| 90 | Push ins Foto | Riser (Luft/Tape), 60 Frames, endet exakt auf 150 |
| 150 | Makro beginnt | Musik setzt voll ein, erster Akkord |
| 190 | Speed-Ramp 25 % | Tiefer Sub-Hit + Musik-Lowpass, Tape-Slowdown-Effekt 8 Frames |
| 250 | Ramp zurück | Knister-Foley (Teig bricht), nah |
| 270–282 | Match-Cut | Kurzer Whoosh, endet auf 282 |
| 282–480 | Eingießen | Flüssigkeits-Foley nah, Porzellan-Klirren einmal auf Frame ≈ 400 |
| 480 | Totale Bäckerei | Raumton weit, Musik zweiter Teil |
| 600 | Rückfahrt | Reverse-Riser, 120 Frames |
| 720 | Bild friert ein | Shutter-Click (Kamera-Auslöser), trocken |
| 780–840 | Loop | Musik faded auf −40 dB, Bäckerei-Raumton crossfadet in Frame 0 |

### Video 3 – NFC × Founder „Warum niemand fragt.“

- **BPM:** 60–68 oder ohne festen Puls (Ambient)
- **Stimmung:** intim, nachdenklich, ehrlich. Ein einzelnes Instrument (Felt Piano oder leise Gitarre), viel Raum. Die Stimme ist das Instrument.
- **Suchbegriffe:** „felt piano intimate“, „ambient reflective minimal“, „documentary underscore soft“, „asmr ambience workshop“, Mood „Reflective“ / „Calm“

| Frame | Ereignis | SFX |
| --- | --- | --- |
| 0–30 | Fingerkuppe schwebt | Nur Raumton Werkstatt, −34 dB. Keine Musik |
| 30 | Tap | **Mechanischer Tap** (Fingerkuppe auf Metall/Acryl, nah aufgenommen) + Haptik-Buzz (Handy-Vibration 120 ms) |
| 48 | Screen öffnet | Sehr leiser UI-Klick |
| 60 | VO startet | Musik setzt mit erstem Einzelton unter VO ein, −24 dB |
| 150 / 230 / 310 | Werkstatt-Schnitte | Werkzeug-Foley exakt auf Schnitt (Schleifen, Klick, Papier) |
| 390–420 | Schwarz | **30 Frames Stille** – auch Musik aus |
| 420 | Restaurant | Restaurant-Raumton (Gläser, gedämpfte Stimmen), Musik zurück |
| 760–820 | Speed-Ramp | Raumton Lowpass, VO bleibt trocken und voll |
| 780 | Gast tippt | Tap + Haptik-Buzz + tiefer Sub-Hit |
| 900–1140 | Sterne | Pro Stern ein leiser, aufsteigender Klick (5 Töne, Ganztonschritte) |
| 1140–1320 | Rückkehr | Musik ausklingen, Werkstatt-Raumton in Frame 0 überblenden |

VO-Aufnahme: Lavalier oder Großmembran, 20–30 cm Abstand, Raum mit Decken gedämpft. Leicht komprimieren (3:1), De-Esser, kein Hall. Die Stimme soll klingen, als säße Davy neben einem.

## 8. Hook-Matrix & Seamless Loops

Pro Video werden drei Hook-Varianten gerendert, die sich nur in den ersten 90 Frames unterscheiden. Ab Frame 90 ist alles identisch, damit der Test sauber ist. Jede Variante läuft als eigenes Reel (oder als Instagram-Trial-Reel an Nicht-Follower); Sieger ist die Variante mit dem höchsten 3-s-Hold nach 48 h, bei Gleichstand die mit mehr Sends per Reach.

| Video | Typ | Bild (Frame 0–90) | Text (≤ 6 Wörter) |
| --- | --- | --- | --- |
| Website | Neugier / Open Loop | Daumen wischt eine Website so schnell weg, dass man sie kaum sieht | „Hast du’s gesehen?“ |
| Website | Kontrast / These | Split: links verwischte alte Seite, rechts gestochen scharfe neue, beide gleichzeitig | „Gleiches Café. Anderer erster Eindruck.“ |
| Website | Verletzlichkeit | Davys Hand scrollt durch eine frühe, schlechte eigene Seite | „Unsere erste Website war so.“ (nur wenn wahr) |
| KI-Video | Neugier / Open Loop | Stilles Foto, nach 24 Frames bewegt sich nur der Dampf | „Das ist kein Foto.“ |
| KI-Video | Kontrast / These | Hard Cut nach 30 Frames: Handyfoto → Kino-Makro, gleiche Komposition | „Kein Dreh. Kein Studio.“ |
| KI-Video | Verletzlichkeit | Ehrliches Fehl-Ergebnis einer KI-Plate (falsches Gebäck) neben dem Original | „So sieht KI aus, wenn keiner aufpasst.“ |
| NFC / Founder | Neugier / Open Loop | Fingerkuppe 2 mm über der Platte, Stille | „Warum niemand fragt.“ |
| NFC / Founder | Kontrast / These | Volle Gaststätte, dann Google-Profil mit wenigen Bewertungen | „Volles Haus. 14 Bewertungen.“ (echte Zahl eines Kunden, mit Freigabe) |
| NFC / Founder | Verletzlichkeit | Davy im Halbprofil, Werkstattlicht, schaut auf die Platte | „Ich frage auch nie.“ |

Die Verletzlichkeits-Hooks funktionieren nur, wenn der Inhalt wahr ist. Wenn etwas nicht passiert ist, wird die Variante gestrichen, nicht erfunden.

### Seamless Loops

Zwei Videos sind als echter Loop gebaut (Website, KI-Video), das NFC-Video als weicher Loop. Damit ein Loop unsichtbar ist, müssen vier Dinge an der Kante übereinstimmen:

1. **Bild:** Frame N−1 und Frame 0 haben identische Kameraposition, Scale, Rotation und Belichtung. In Remotion dieselben Interpolations-Endwerte wie Startwerte setzen und den letzten Frame mit `<Still>` gegen Frame 0 prüfen (Differenzbild).
2. **Bewegung:** Die Bewegung läuft über die Kante weiter. Endet ein Drift bei `scale 1.04`, beginnt Frame 0 bei `1.04` und setzt die Richtung fort. Kein Stillstand an der Kante.
3. **Ton:** Raumton und Musik laufen über die Kante. Das Audio-Ende wird 20 Frames vor Schluss in den Audio-Anfang gecrossfadet (beide Stücke in einer DAW als Loop exportieren).
4. **Inhalt:** Der Loop löst eine Frage auf, die beim nächsten Durchlauf neu gestellt wird (Website: neue Seite → alte Seite wird wieder weggewischt; KI-Video: Foto → Film → Foto). So hat ein Replay einen Grund.

Kein Text darf über der Loop-Kante stehen. Die letzten 30 und die ersten 6 Frames sind textfrei.

## 9. Caption, erster Kommentar & Profil-Trichter

Die Caption ergänzt, was das Video nicht sagt. Sie wiederholt den Hook nicht, verkauft nicht und endet mit einer ruhigen Information statt einer Aufforderung. Maximal drei Hashtags, alle beschreibend.

### Video 1 – Website

**Caption:**

```text
Ein Gast entscheidet nicht beim Lesen, sondern beim ersten Blick.
Das Café bleibt dasselbe. Nur der erste Eindruck ändert sich.

Website für [Kunde], München. Ohne Abo, ohne monatliche Hostingkosten.

#webdesign #münchen #gastronomie
```

**Erster Kommentar:**

```text
Ehrliche Frage an alle mit eigenem Laden: Wann habt ihr eure Website zuletzt auf dem Handy angeschaut – so, wie ein Gast sie sieht?
```

### Video 2 – KI-Werbevideo

**Caption:**

```text
Das Ausgangsmaterial war ein Handyfoto vom Tresen.
Kein Dreh, kein Studio, kein Licht-Setup.

Für [Kunde], München. Geliefert in [echte Dauer].

#werbevideo #münchen #bäckerei
```

**Erster Kommentar:**

```text
Die Plate, die wir verworfen haben, hatte plötzlich ein anderes Croissant. Deshalb prüfen wir jedes Bild gegen das Original. Soll ich die verworfenen Versionen zeigen?
```

Dieser Kommentar öffnet direkt das nächste Video (Fehler-Einblick) und lädt zu Antworten ein.

### Video 3 – NFC × Founder

**Caption:**

```text
Fast jeder Gastronom weiß, dass Bewertungen wichtig sind.
Fast keiner fragt danach. Weil es sich komisch anfühlt.

Deshalb liegt die Frage jetzt auf dem Tisch, nicht im Gespräch.

#gastronomie #münchen #googlebewertungen
```

**Erster Kommentar:**

```text
Wie macht ihr das bei euch – fragt ihr aktiv nach Bewertungen, oder wartet ihr ab? Mich interessiert wirklich, was funktioniert.
```

### Profil-Trichter: in 5 Sekunden verstehen, was FOAV macht

Wer über ein werbefreies Reel ins Profil kommt, braucht drei Antworten in dieser Reihenfolge: Was ist das? Ist es gut? Wie frage ich an?

**Name-Feld (durchsuchbar):** `FOAV · Websites & Werbevideos München`

**Bio (4 Zeilen):**

```text
Websites ab 399 €. 0 € Hosting im Monat.
Werbevideos aus euren Handyfotos, in 48 h.
NFC-Bewertungsplatten ab 14,90 €.
München · Festpreise · kein Abo ↓
```

Preise gehören hierhin, nicht ins Video: Im Profil sind sie eine Information, im Video wären sie Werbung.

**Link:** direkt auf eine Anfrage-Seite (foav.de/anfrage) mit drei Kacheln (Website, Video, NFC) und einem Formular mit maximal 4 Feldern. Kein Linktree.

**Kontakt-Button:** „Nachricht senden“ aktiv, automatische Erstantwort im DM-Postfach mit der Frage „Website, Video oder Bewertungsplatte?“

**Drei angepinnte Posts (von links):**

1. Bestes Vorher/Nachher-Video (KI-Werbevideo) – beweist das Ergebnis
2. Website-Video „Ein Blick.“ – zeigt das Kernprodukt
3. Founder-Video – zeigt, wer dahintersteht

**Highlights (monochrome Cover, nur Wort, kein Icon):**

| Highlight | Inhalt |
| --- | --- |
| Websites | 5–8 Kundenseiten, je 1 Story mit Screen-Scroll |
| Videos | Vorher-Foto → Ergebnis, je Kunde 2 Stories |
| NFC | Platte, Tap, Bewertung, Preis |
| Ablauf | 4 Stories: Anfrage → Briefing → Lieferung → Änderungen |
| Preise | Alle Festpreise auf einer Story |
| Stimmen | Echte Kundenzitate mit Freigabe |

**Raster-Regel:** Cover-Frames im Grid wechseln zwischen hell (Studio-White) und dunkel (Obsidian), Motiv mittig, kein Text in den oberen und unteren 240 px. So wirkt das Profil wie ein Portfolio, nicht wie ein Werbekanal.

## 10. Verletzlichkeit & Founder-Authentizität

Verletzlichkeit wirkt hochwertig, wenn sie einen Standard sichtbar macht. Sie wirkt billig, wenn sie Chaos oder Mitleid zeigt. Die Regel für alle drei Winkel: ehrlicher Inhalt, präzise Form. Ruhige Kamera, sauberer Ton, monochrome Typo, echtes Material.

### Winkel 1 – „Der Ausschuss“

Wir zeigen, was wir *nicht* ausliefern. Auf einem Obsidian-Tisch liegen die verworfenen Versuche eines Projekts nebeneinander: KI-Plates mit falschem Produkt, Website-Entwürfe, die zu laut waren, eine NFC-Platte mit schiefer Gravur. Davy legt sie nacheinander zur Seite, bis nur das Ergebnis übrig bleibt.

- **Format:** 20–30 s, Top-down, eine durchgehende Einstellung mit Push-in, VO
- **Kernsatz:** „Das hier hat der Kunde nie gesehen.“
- **Warum es wirkt:** Der Qualitätsanspruch wird bewiesen statt behauptet. Gleichzeitig ist es ein ehrlicher Blick darauf, dass KI ohne menschliche Kontrolle Fehler macht. Das hebt FOAV von reinen KI-Anbietern ab.
- **Serie:** Jeden Monat ein „Ausschuss“ eines echten Projekts.

### Winkel 2 – „Die Absage“

Davy erzählt von einem Auftrag, den FOAV abgelehnt oder geändert hat, und warum. Etwa: Ein Kunde wollte ein Video mit Effekten, die sein Produkt anders aussehen lassen, als es ist. Oder: Wir haben aufgehört, KI-Roomtouren anzubieten, weil wir sie nicht in der Qualität liefern konnten, die wir selbst kaufen würden.

- **Format:** 25–40 s, Davy im Halbprofil am Arbeitsplatz, Tageslicht, Schnitt auf Detail-Inserts (Hände, Bildschirm)
- **Kernsatz:** „Wir haben aufgehört, etwas zu verkaufen, das wir selbst nicht kaufen würden.“
- **Warum es wirkt:** Eine Grenze zu zeigen ist das stärkste Statussignal einer jungen Agentur. Anspruchsvolle Kunden suchen Partner, die Nein sagen können.
- **Voraussetzung:** Nur echte Fälle, Kunde nie identifizierbar.

### Winkel 3 – „Der Selbsttest“

FOAV wendet die eigene Methode auf sich selbst an und zeigt das Ergebnis ungeschönt: Davy fotografiert mit dem Handy seinen eigenen Arbeitstisch und macht daraus einen Spot. Oder er nimmt die NFC-Platte für eine Woche in ein befreundetes Café und zeigt die echte Zahl neuer Bewertungen, auch wenn sie klein ist.

- **Format:** Mini-Serie in 2–3 Teilen (Tag 1, Tag 7), je 20–30 s, mit sichtbarem Datum als Typo
- **Kernsatz:** „Bevor wir es euch verkaufen, testen wir es an uns.“
- **Warum es wirkt:** Open Loop über mehrere Videos (Follow-Grund ohne „Folge für mehr“). Eine ehrliche kleine Zahl ist glaubwürdiger als jede große Behauptung.
- **Hinweis:** Ein Café aus dem eigenen Umfeld nur mit Einverständnis und ohne Druck auf Bewertungen. Gefälschte oder erkaufte Bewertungen dürfen nie Teil davon sein.

### Formregeln für alle Founder-Videos

- Davy spricht in die Kamera oder leicht daneben, nie mit Teleprompter-Blick. Lieber 5 Takes, der natürlichste gewinnt.
- Kein Talking-Head länger als 3 s ohne Insert. Jede Aussage bekommt ein Bild.
- Untertitel in Remotion, Wort für Wort, `TYPE.line`, in der Typo-Safe-Zone, weiß auf transparentem Obsidian-Band (60 %).
- Ein Fehler wird benannt, einmal erklärt und dann gelöst gezeigt. Nie im Fehler enden.

## Quellen

- [Buffer – How the Instagram Algorithm Works (2026)](https://buffer.com/resources//instagram-algorithms/) – drei Hauptsignale laut Mosseri
- [eClincher – Instagram Algorithm 2026](https://www.eclincher.com/articles/how-the-instagram-algorithm-works-in-2026) – Sends ca. 3–5× Gewicht gegenüber Likes für Nicht-Follower
- [SocialPilot – Instagram Reels Algorithm (Sept. 2026)](https://www.socialpilot.co/blog/instagram-reels-algorithm)
- [Mean CEO – Video Hook Retention Statistics 2026](https://blog.mean.ceo/video-hook-retention-statistics/) – 1,3-s-Entscheidung, Retention-Benchmarks
- [Socialync – Instagram Reels Safe Zone](https://www.socialync.io/tools/safe-zones/instagram-reels) – Meta-Margen 14 % / 35 % / 6 %
- [Revid – Instagram Reels Safe Zone Checker](https://www.revid.ai/instagram-reels-safe-zone) – rechte Leiste 120 px
- [Hopper HQ – Instagram Reel Size 2026](https://www.hopperhq.com/blog/instagram-reel-size/) – Grid-Crop 240 px
- Lindgaard et al. (2006), „Attention web designers: You have 50 milliseconds to make a good first impression!“, Behaviour & Information Technology – aus dem Gedächtnis zitiert, vor Veröffentlichung prüfen

# Referenzvideos & Claude-Code-Prompts

Die drei Referenzvideos funktionieren aus demselben Grund: Jedes zeigt genau eine Idee, hat kein Angebot und keinen Preis, und der Ton baut auf einen einzigen Schlag hin. Unten stehen die Messwerte, die Übertragung auf FOAV und sechs Prompts zum Einfügen in Claude Code.

## Die drei Referenzvideos, vermessen

Alle Werte stammen aus den hochgeladenen Dateien (Schnitterkennung, Einzelbilder, Tonspur-Analyse). Die Namen sind die Wasserzeichen im Bild.

|  | Referenz 1 – Produktfilm mit Strukturleiste | Referenz 2 – Gefilmter Bildschirm | Referenz 3 – Wort-Stakkato |
| --- | --- | --- | --- |
| Wasserzeichen | @sultanmotions (sleeko) | @thejimmy.vision | @marq.now |
| Länge | 48,4 s | 26,1 s | 13,4 s (davon 9,4 s Inhalt) |
| Format | 720×540 (4:3), 30 fps | 720×1280 (9:16), 30 fps | 720×1280 (9:16), 30 fps |
| Harte Schnitte | 7 in 48 s | 1 (nur zur Endkarte) | 23 in 9,4 s |
| Tempo der Musik | ca. 112 BPM | ca. 92 BPM | durchgehender Riser, kein Beat |
| Erste Sekunde | 3D-Handy + schwebende Objekte, Markenname dahinter | Makro auf Tastatur, Kamera schwenkt hoch, Hand drückt Leertaste | ein einziges Wort: „we“ |
| Ton am Anfang | Musik ab 1 s | 1,5 s fast still, dann Musik | Riser ab Frame 0 |
| Ende | Logo, dann Endkarte mit Handle | Logo, dann Endkarte mit Handle | ein Schlag bei 9,8 s, dann Stille + Handle |

### Referenz 3 – das Wort-Stakkato

Ein Wort pro Bild, der Hintergrund wechselt bei jedem Wort zwischen hell und dunkel. Der Text ist ein einziger Satz: erst eine Abgrenzung („wir machen nicht nur X“), dann eine Liste von Ergebnissen, dann ein Schlusswort mit Punkt.

- **Die Wörter werden immer schneller.** Das erste steht 0,73 s, danach 0,67 · 0,60 · 0,53 · 0,50 · 0,47 · 0,47 · 0,40 · 0,37 · 0,43 · 0,37 · 0,37 · 0,33 · 0,33 · 0,33 · 0,30 · 0,30 · 0,30 · 0,23 · 0,30 · 0,27 · 0,30 s. Das letzte Wort steht wieder 0,5 s und wird Buchstabe für Buchstabe getippt.
- **Jedes Wort kommt mit 2–3 Frames Unschärfe an** und steht dann scharf. Es gibt keinen Abgang, der nächste Schnitt ersetzt es.
- **Genau ein Wort ist hervorgehoben** (größer, andere Farbe). Es ist das Wort, gegen das sich der Satz abgrenzt.
- **Der Ton ist ein einziger Anstieg:** Die Lautstärke steigt über 9 s gleichmäßig von −25 auf −18 dB, dann ein Schlag, dann Stille.
- **Keine Bilder, keine KI-Plates, kein Footage.** Das stärkste der drei Videos besteht nur aus Schrift und Rhythmus.

### Referenz 1 – der Produktfilm mit Strukturleiste

Ein klassischer Launch-Film für eine erfundene App. Das Besondere ist die Leiste unter dem Bild mit vier Feldern (Intro · Problem · Use Case · Call to Action), die anzeigt, wo der Film gerade steht. Der Zuschauer sieht also gleichzeitig den Film und seinen Bauplan.

- **Fast keine Schnitte.** 7 harte Schnitte in 48 s; alles andere sind fließende Übergänge (Zoom in ein Element, Unschärfe-Morph, Objekt wird zum nächsten Bild).
- **Abfolge:** 3D-Handy mit schwebenden Objekten → kinetischer Satz, aus dem Icons herausfallen → Bildring um eine Textzeile → ein Wort mit sichtbaren Hilfslinien → Logo → Monitor mit Website → echter Mensch am Schreibtisch → Zoom in die Oberfläche mit Mauszeiger → Handy in Händen → QR-Makro → Produktseite → Logo auf Wolken.
- **Typo, Oberfläche, 3D-Objekt, echtes Foto und echtes Video wechseln sich ab.** Kein Abschnitt sieht aus wie der vorige.
- **Farbe kommt aus einem einzigen Verlauf** plus weißen Flächen.

### Referenz 2 – der gefilmte Bildschirm

Ein fertiges Launch-Video läuft auf einem Laptop, und jemand filmt den Laptop in einem dunklen Raum mit dem Handy ab. Oben steht durchgehend ein Satz: „What if your saas product has a launch video“.

- **Die ersten 1,5 s sind fast still.** Die Kamera startet auf der Tastatur, schwenkt hoch, eine Hand drückt die Leertaste (hörbar bei 1,56 s), erst dann startet Bild und Musik.
- **Eine einzige Einstellung.** Keine Schnitte, leichtes Handwackeln, Dock und Menüleiste des Laptops sind sichtbar.
- **Der Satz oben ist der Hook und bleibt die ganze Zeit stehen.** Wer später einsteigt, versteht sofort, worum es geht.
- **Das Video im Video ist ein normaler Werbefilm.** Weil er abgefilmt ist, wirkt er wie ein Fundstück und nicht wie eine Anzeige.

## Was die drei gemeinsam haben

Keines der drei Videos verkauft etwas. Alle drei zeigen das Handwerk selbst, und das Handwerk ist das Produkt.

1. **Eine Idee pro Video.** Ein Satz (Referenz 3), ein Bauplan (Referenz 1), eine Frage (Referenz 2).
2. **Kein Preis, kein Angebot, kein „Jetzt anfragen“.** Am Ende steht nur der Kanalname.
3. **Der Ton arbeitet auf einen Punkt hin.** Anstieg, ein Schlag, Stille. Die Stille am Anfang von Referenz 2 ist derselbe Trick in umgekehrter Richtung.
4. **Der Kanalname steht klein im Bild**, die ganze Zeit. Solche Videos werden weitergeschickt und kopiert; das Wasserzeichen reist mit.
5. **Man sieht, wie es gemacht ist.** Die Strukturleiste, der abgefilmte Laptop, die Hilfslinien um das Wort: Jedes Video lässt den Zuschauer hinter die Fassade schauen.
6. **Englisch und für Kollegen gemacht.** Alle drei sprechen vor allem andere Designer und Gründer an. Das bringt Reichweite, aber nicht automatisch Anfragen von einem Münchner Café.

## Welche Formate sonst gut ankommen

Die Recherche zu Agentur- und Webdesign-Kanälen zeigt sechs Formate, die wiederkehrend funktionieren. Die ersten drei decken deine Referenzen ab, die anderen drei fehlen dir noch.

| Format | Warum es läuft | Passt zu FOAV als |
| --- | --- | --- |
| Kinetische Typo, ein Gedanke pro Beat | Funktioniert stumm, jeder Beat ist ein kleiner neuer Reiz, Pausen zählen so viel wie Bewegung | Manifest-Reel (Prompt 1) |
| Launch-Film mit festem Aufbau: Hook → Produktmoment → Beleg → Schluss | Der Aufbau taucht in fast allen analysierten Launch-Videos auf | Anatomie-Film (Prompt 2) |
| „Echte Welt“ statt Hochglanz: abgefilmt, Prozess, Werkstatt | Prozess- und Alltagsinhalte wuchsen Anfang 2026, polierte Markeninhalte verloren | Gefilmter Bildschirm (Prompt 3) |
| Vorher/Nachher im selben Geräterahmen | Alte und neue Startseite im selben Reel; der Unterschied erklärt sich selbst | Handyfoto → Spot, alte → neue Website (Tab 1, Abschnitt 4) |
| Kundenergebnis mit Zahl | „Was sich nach dem Relaunch geändert hat“ mit konkreter Zahl | Nur mit echten Zahlen und Freigabe |
| Aufschlüsselung / Anatomie | Lehrreiche Inhalte werden gespeichert und länger angesehen | Anatomie-Film, später als Serie |

Zwei Regeln aus der Plattform-Recherche gehören dazu. Instagram stuft seit dem 30. April 2026 doppelte Inhalte herab; eine 1:1-Kopie der Referenzen würde also schaden. Und mit Trial Reels lassen sich Hook-Varianten nur an Nicht-Follower ausspielen, bevor das Video ins eigene Raster kommt.

## Übersetzung in FOAV

Wir übernehmen die Mechanik der drei Videos, nicht ihr Aussehen. Texte, Farben, Schriften und Motive sind eigene.

| Aus der Referenz | Wird bei FOAV zu |
| --- | --- |
| Creme/Navy mit Gold-Akzent (Referenz 3) | Studio-White #FAFAFA ↔ Obsidian #0A0B0E. Hervorhebung nur über Größe und Schnitt, keine Akzentfarbe |
| Lila Verlauf (Referenz 1) | Obsidian-Bühne, weiße Karte. Farbe kommt nur aus echten Kundenfotos und echten Websites |
| Blaues LED-Licht (Referenz 2) | Dunkler Raum, eine neutralweiße Lichtquelle. Die einzige Farbe ist der Bildschirm |
| Englischer Text für Kollegen | Deutscher Text für Inhaber: Café, Laden, Makler, Praxis |
| Erfundene App als Beispiel | Echte FOAV-Kundenseite mit Freigabe, oder eine klar erfundene Marke |
| 30 fps | 60 fps, 1080×1920 (wie in Tab 1 festgelegt) |
| 4 s Endkarte mit Handle | Wortmarke FOAV für 1,5 s, danach Loop. Kein Handlungsaufruf |
| 4:3 mit Rändern (Referenz 1) | 9:16, Karte und Leiste innerhalb der Safe-Zone |

Drei Grenzen, die für alle Prompts gelten:

- **Keine fremden Marken ohne Erlaubnis.** „Was wäre, wenn \[echtes Café\] so eine Website hätte“ nur mit Zustimmung des Inhabers. Ohne Zustimmung eine erfundene Marke nehmen.
- **Wortwechsel nie schneller als 12 Frames (0,2 s).** Schnellere Hell-Dunkel-Wechsel überschreiten die Grenze von drei Blitzen pro Sekunde und können für lichtempfindliche Menschen gefährlich sein.
- **Der Text ist unser eigener.** Den Satz aus Referenz 3 übernehmen wir nicht, nur das Muster: Abgrenzung, Liste, Schlusswort.

## Die Schleifen-Kette: Frage, Antwort, neue Frage

Jedes Video stellt in den ersten zwei Sekunden eine Frage, und jede Antwort öffnet sofort die nächste Frage. Erst der letzte Moment beantwortet die Frage vom Anfang. So gibt es an keiner Stelle einen Grund zu gehen.

| Video | Frage am Anfang | Kette in der Mitte | Auflösung am Ende |
| --- | --- | --- | --- |
| Stakkato | „deine website ist kein flyer.“ – was ist sie dann? | Jedes Wort der Liste ist eine Antwort und lässt die nächste erwarten; das Tempo steigt | „immer geöffnet.“, dann Loop zurück zum Anfang |
| Anatomie | „Vier Dinge entscheiden, ob Gäste bleiben.“ – welche? | Blick → „Aber glaubt er es?“ → Vertrauen → „Und findet er, was er sucht?“ → Angebot → „Und dann?“ | „Ein Tipp.“ |
| Gefilmter Bildschirm | „Was wäre, wenn deine Website so aussähe?“ – wie? | Hand über der Leertaste → „Wie lange dauert ein erster Eindruck?“ → „Einen Blick.“ → „Und was sieht man darin?“ | Die Seite selbst |

Vier Regeln für jede neue Kette:

- **Höchstens vier offene Fragen pro Video.** Mehr verwirrt.
- **Keine Frage bleibt länger als einen Abschnitt offen**, außer der vom Anfang.
- **Jede Antwort ist echt.** Eine Frage, die das Video nicht beantwortet, ist Clickbait und kostet Vertrauen.
- **Nach der letzten Antwort ist Schluss.** Kein Fazit, kein Abspann über 1,5 s.

## Was Zuschauer vertreibt

| Stelle | Abschrecker | Unsere Regel |
| --- | --- | --- |
| Erste 3 s | Logo, Begrüßung, langsamer Schwenk ohne Inhalt | Frame 0 ist Bewegung und trägt die Frage |
| Erste 3 s | Der Hook verrät schon die Antwort | Der Hook öffnet, er löst nie auf |
| Erste 3 s | Es sieht nach Werbung aus | Kein Preis, kein Angebot, kein Handlungsaufruf |
| Mitte | Länger als 2 s keine neue Information | Jeder Abschnitt endet mit der nächsten Frage |
| Mitte | Das Video liefert etwas anderes als versprochen | Die Auflösung beantwortet genau die Frage vom Anfang |
| Ende | Langer Marken-Abspann, wiederholtes Fazit | Wortmarke höchstens einmal und höchstens 1,5 s, oder nur das Watermark |

## Profi-Standard: so sieht ein Kanal nach Team aus

Ein Kanal wirkt professionell, wenn nichts zufällig aussieht. Das entsteht durch Wiederholung, nicht durch Aufwand pro Video.

| Bereich | Amateur | Team-Standard für FOAV |
| --- | --- | --- |
| Formate | Jedes Video ist anders | Vier feste Serien mit Namen: „Gleicher Ort.“ (Vorher/Nachher), „Ein Satz.“ (Stakkato), „Anatomie“ (Folge 1 Startseite, Folge 2 Speisekarte, Folge 3 Google-Profil), „Was wäre, wenn“ (gefilmter Bildschirm) |
| Schrift | Wechselt je nach Laune | Eine Schrift, zwei Schnitte, immer dieselbe Laufweite |
| Titelbilder | Zufälliger Frame | Pro Serie ein festes Titelbild-Layout; im Raster wechseln hell und dunkel |
| Marke im Bild | Mal Logo, mal keins | Watermark immer an derselben Stelle, Wortmarke nie länger als 1,5 s |
| Ton | Jedes Mal andere Effekte | Derselbe Schlag und derselbe Tick in jedem Video; das wird zur Ton-Signatur |
| Rhythmus | Fünf Posts, dann drei Wochen nichts | Zwei Reels pro Woche an festen Tagen, vier Wochen im Voraus produziert |
| Freigabe | Rendern und sofort posten | Prompt 4 bestanden, dann eine Nacht liegen lassen und noch einmal auf dem Handy ansehen |
| Texte | Emojis, wechselnder Ton, Tippfehler | Caption-Aufbau immer gleich, höchstens drei Hashtags, jede Caption gegengelesen |
| Ausreißer | Trend-Video, das nicht zur Marke passt | Was nicht ins Raster passt, läuft in den Stories, nicht im Feed |

Dieser Standard ist eine Arbeitsregel aus der Praxis, keine Studie. Die Wirkung kommt nach etwa neun Posts: Dann ist das Raster gefüllt und die Serien sind erkennbar.

## So arbeitest du mit Claude Code an den Videos

Claude Code baut die Videos als Remotion-Projekt und rendert sie selbst. Fünf Regeln machen den Unterschied zwischen PowerPoint-Look und Film:

1. **Remotion-Skills installieren.** Remotion pflegt eigene Agent-Skills für Claude Code. Ohne sie kennt Claude Code viele Remotion-Regeln nicht. Prompt 0 erledigt das.
2. **Ein Prompt pro Sitzung.** Erst Prompt 0, dann pro Video eine neue Sitzung. Die Markenregeln liegen danach in `CLAUDE.md` und werden automatisch geladen.
3. **Erst Standbilder, dann rendern.** Jeder Prompt verlangt Einzelbilder an festen Frames. Du gibst frei, erst dann wird das ganze Video gerendert.
4. **Korrekturen mit Frame-Nummern.** Statt „mach es dynamischer“: „Frame 200–248: Das Wort kommt 4 Frames zu spät, Unschärfe von 14 auf 20 px.“
5. **Referenzen zum Studieren, nicht zum Kopieren.** Lege die drei MP4s in `refs/`. Prompt 0 lässt Claude Code daraus Kontaktbögen ziehen, damit es den Rhythmus sieht.

Higgsfield: Wenn Higgsfield in deinem Claude Code als Connector verbunden ist, kann Claude Code die Plates selbst erzeugen. Sonst erzeugst du sie in Higgsfield und legst sie in `public/plates/`. Die Prompts funktionieren mit beiden Wegen. Stand heute ist in Higgsfield Seedance 2.6 das Standard-Videomodell (Start- und Endbild, 4–30 s, bis 4K); für Kino-Look gibt es Cinema Studio Video 3.0 (Start- und Endbild, 4–15 s).

## Prompt 0 – Projekt-Setup (einmalig)

Vorher: leeren Ordner anlegen, `foav-motion-tokens.ts` und den Ordner `refs/` mit den drei Referenzvideos hineinlegen, dann Claude Code in diesem Ordner starten.

```text
Du bist Senior Motion Designer und Remotion-Entwickler für FOAV (foav.de, Digitalagentur in München: Websites, KI-Werbevideos, 3D-Renderings aus Handyfotos, NFC-Google-Bewertungsplatten). Richte in diesem Ordner ein Remotion-Projekt ein, mit dem wir Reels in Serie produzieren. Baue in diesem Schritt noch KEIN Video.

1) PROJEKT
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
```

## Prompt 1 – Wort-Stakkato „Kein Flyer.“ (nach Referenz 3)

10 s · 600 Frames · nur Schrift und Ton, kein Higgsfield nötig. Das ist das schnellste der drei Videos und der beste erste Test für das Setup.

Du lieferst drei Tondateien nach `public/audio/stakkato/`: `riser.wav` (mindestens 8 s, gleichmäßig ansteigend), `hit.wav` (tiefer, kurzer Schlag), `tick.wav` (einzelner Tastenanschlag). Suchbegriffe bei Artlist oder Epidemic Sound: „clean cinematic riser 8 seconds“, „sub drop impact short“, „mechanical keyboard single key“.

```text
Baue die Komposition "Stakkato" (src/videos/Stakkato.tsx): 1080×1920, 60 fps, 600 Frames. Halte dich an CLAUDE.md und nutze nur Werte aus den Tokens.

IDEE
Ein Satz, ein Wort pro Bild, der Hintergrund wechselt bei jedem Wort zwischen hell und dunkel, die Wörter werden immer schneller, am Ende ein Schlag und Stille. Vorbild für den Rhythmus ist refs/ (Wort-Stakkato), aber Text, Farben und Schrift sind unsere.

TEXT (alles klein geschrieben, genau so)
1 deine · 2 website · 3 ist · 4 kein · 5 flyer. · 6 sie · 7 ist · 8 empfang · 9 schaufenster · 10 visitenkarte · 11 verkäufer · 12 erster eindruck · 13 vertrauen · 14 tempo · 15 klarheit · 16 anfragen · 17 immer · 18 geöffnet.

DAUER PRO WORT in Frames (als Array, Startframes daraus berechnen, nichts von Hand eintragen)
[44, 40, 36, 32, 48, 30, 28, 28, 26, 24, 22, 24, 20, 18, 18, 16, 24, 78]
Summe 556. Kein Wort darf kürzer als 12 Frames stehen (Schutz vor zu schnellem Hell-Dunkel-Flackern) – baue dafür eine Prüfung ein, die beim Start einen Fehler wirft.

BILD
- Wort 1 auf Stage "light" (Text Obsidian), Wort 2 auf Stage "dark" (Text #F4F5F7), danach immer abwechselnd. Der Wechsel ist ein harter Schnitt, kein Übergang.
- Jedes Wort mit WordBeat: zentriert in TYPE_SAFE, Gewicht 700, Laufweite -0.035em, maximale Schriftgröße 168 px, automatisch verkleinert, bis es in 875 px passt. "erster eindruck" steht zweizeilig.
- Ankunft jedes Wortes: 5 Frames Unschärfe 14 px → 0, Scale 1.04 → 1. Kein Abgang.
- Wort 5 "flyer." ist die einzige Hervorhebung: maximale Schriftgröße 300 px statt 168, und die ganze Stage macht einen Punch-in von Scale 1.00 auf 1.03 mit SPRING.micro. Keine Farbe.
- Wort 18 "geöffnet." wird getippt: ein Zeichen alle 4 Frames (9 Zeichen = 36 Frames), danach blinkt ein schmaler Cursor-Strich zweimal (je 10 Frames an, 10 aus), Rest stehen lassen.
- Der Lichtfleck der Stage wandert über die ganze Länge langsam diagonal; pro Wort zusätzlich Scale-Drift 1.00 → 1.015. Grain über allem.
- Watermark durchgehend.

SCHLUSS
- Frame 556–580: "geöffnet." bleibt stehen, ab Frame 568 Masken-Abgang nach oben. Kein Schlussbild und keine Wortmarke: Die Marke trägt das Watermark, das auf dem Schlag (Frame 478) von 60 % auf 100 % Deckkraft geht.
- Frame 580–600: harter Wechsel auf Stage "light", leer. Frame 599 muss zu Frame 0 passen (gleiche Stage, gleicher Lichtfleck-Startpunkt), damit das Reel sauber loopt.
- Zwischen dem Ende des letzten Wortes und dem Loop liegen höchstens 44 Frames. Ein längerer Abspann kostet am Ende Zuschauer.

TON (Dateien in public/audio/stakkato/)
- riser.wav so platzieren, dass sein Ende exakt auf Frame 478 liegt (Start von Wort 18). Lautstärke von 0.35 auf 1.0 ansteigend.
- hit.wav auf Frame 478.
- tick.wav auf jedes getippte Zeichen (Frame 478, 482, 486 …), Lautstärke 0.5.
- Ab Frame 514 absolute Stille bis zum Ende.
- Fehlt eine Datei: stumm bauen und mir sagen, welche fehlt.

STIMME (optional, empfohlen)
- Die Stimme spricht nur den ersten Satz, eine Datei pro Hook-Variante: public/audio/stakkato/vo-hook-these.wav, vo-hook-neugier.wav, vo-hook-ehrlich.wav. Start auf Frame 4. Miss die Wortanfänge in der Aufnahme und lege die Wechsel von Wort 1 bis 5 darauf. Die Summe der ersten fünf Dauern bleibt 200 Frames: Ist die Aufnahme kürzer, steht "flyer." entsprechend länger.
- Ab Wort 6 spricht niemand mehr. Dort gilt das Dauer-Array, und der Riser trägt das Tempo. So öffnet die Stimme die Frage, und der Rhythmus beantwortet sie.
- Fehlt die Datei einer Variante, läuft diese Variante ohne Stimme.

HOOK-VARIANTEN (Prop hookVariant, ändert nur Wort 1–5, Dauern bleiben)
- "these": deine · website · ist · kein · flyer.
- "neugier": die meisten · websites · sind · nur · flyer.
- "ehrlich": unsere · erste · website · war ein · flyer.
Registriere drei Kompositionen: Stakkato-These, Stakkato-Neugier, Stakkato-Ehrlich.

ABNAHME
1. `npm run stills -- Stakkato-These` und zeig mir zusätzlich je ein Standbild 3 Frames nach Start von Wort 1, 5, 9, 12 und 18.
2. Prüfe selbst und berichte: Liegt jedes Wort innerhalb TYPE_SAFE? Ist "visitenkarte" noch mindestens 110 px groß? Stimmt die Summe der Dauern?
3. `npm run loopcheck -- Stakkato-These`.
4. Erst nach meinem OK: `npm run final` für alle drei Varianten.
```

Die Variante „ehrlich“ nur posten, wenn sie stimmt.

## Prompt 2 – Anatomie einer Startseite (nach Referenz 1)

33,3 s · 2000 Frames · Musik mit 90 BPM (ein Beat = 40 Frames, ein Takt = 160 Frames). Eine echte FOAV-Kundenseite wird in vier Schritten zerlegt, und eine Leiste unter dem Bild zeigt, welche Aufgabe der gerade sichtbare Teil hat: Blick · Vertrauen · Angebot · Anfrage. Der Zuschauer lernt etwas und sieht nebenbei eure Arbeit.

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

### Prompt für Claude Code

```text
Baue die Komposition "Anatomie" (src/videos/Anatomie.tsx): 1080×1920, 60 fps, 2000 Frames, Musik 90 BPM (beat = 40 Frames, bar = 160 Frames, als Konstanten aus einer Prop bpm berechnen). Halte dich an CLAUDE.md.

IDEE
Eine echte Kundenseite wird in vier Schritten zerlegt. Unter dem Bild läuft eine Strukturleiste mit, die zeigt, wo wir sind. Vorbild für den Aufbau ist refs/ (Produktfilm mit Strukturleiste): sehr wenige harte Schnitte, jedes Bild verwandelt sich ins nächste. Text, Farben und Motive sind unsere.

LAYOUT (fest, über das ganze Video)
- Hintergrund: Stage "dark".
- Bühnenkarte: x 65–940, y 290–1070 (875×780), Radius 40, Studio-White, overflow hidden. ALLES Szenische spielt in dieser Karte.
- Strukturleiste: y 1110–1180, vier gleich breite Felder mit 16 px Abstand, Radius 14, Beschriftung in TYPE.label: "Blick", "Vertrauen", "Angebot", "Anfrage". Inaktiv: Graphite-Card mit Muted-Gray-Text. Aktiv: Studio-White mit Obsidian-Text. Der Wechsel läuft als clipPath-Wipe von links nach rechts über 14 Frames mit EASE.inOut.
- Taktlineal: y 1204–1232, 50 feine Striche in Muted-Gray, jeder vierte höher. Ein 2 px breiter Abspielstrich in #F4F5F7 läuft gleichmäßig von links nach rechts über die gesamte Länge (das ist die einzige erlaubte lineare Bewegung, weil sie eine Uhr ist).
- Watermark oben links in der Karte. Grain über allem.

ABLAUF (Abschnittsgrenzen liegen auf Taktanfängen)

A) 0–160 · Auftakt (kein Feld aktiv)
- Frame 0 ist schon Bewegung: DeviceMock mit site-mobile.mp4 steigt von unten in die Karte (translateY 60 % → 0, rotateX 22° → 8°, SPRING.device).
- Hinter dem Handy steht riesig "startseite" in Surface-Gray (Gewicht 700, 220 px, vom Handy teilweise verdeckt), Laufweite zieht sich von +0.04em auf -0.035em zusammen.
- Die Freisteller aus public/photos/cutouts schweben auf drei Tiefenebenen um das Handy (translateZ aus CAMERA.layers, langsame Rotation ±4°, Parallax bei leichtem rotateY der ganzen Szene von -5° auf +5°).
- Ab Frame 8 oben in der Karte: "Vier Dinge entscheiden, ob Gäste bleiben." (LineReveal, TYPE.line, Obsidian). Abgang ab Frame 130. Das ist die Frage des Videos; sie wird erst in Abschnitt E beantwortet. Das Feld "Anfrage" trägt von Frame 0 an einen kleinen Punkt (8 px, #F4F5F7), der alle 80 Frames einmal pulsiert: Dort liegt die Auflösung.

B) 160–640 · Feld "Blick"
- Übergang ohne Schnitt: Kamera fährt in den Handy-Bildschirm, bis er die Karte füllt (Scale mit SPRING.camera), Rahmen und Freisteller verlassen das Bild nach außen.
- Frame 240: Karte wird weiß (Bildschirminhalt zieht sich per clipPath inset zur Mittellinie zusammen). Satz Wort für Wort, DUR.wordStagger: "Ein Gast entscheidet" / "in einem Blick."
- Frame 400: Satz weg. Das Wort "klar" erscheint groß (260 px) mit sichtbaren Hilfslinien: Grundlinie, x-Höhe, Versalhöhe und senkrechte Linien an den Buchstabenkanten, 1 px Muted-Gray, die sich von der Mitte nach außen zeichnen (EASE.out, 20 Frames). Die Buchstaben starten mit +0.3em Laufweite und schließen sich.
- Frame 520: Hilfslinien ziehen sich zurück, site-hero.png skaliert aus der Mitte auf (Scale 0.7 → 1, SPRING.card). Drei Beschriftungen docken mit je einer 1-px-Linie an: "Was." an die Überschrift, "Wo." an die Adresse, "Für wen." an das Bild. Versatz 12 Frames. In den letzten 40 Frames des Abschnitts unten in der Karte die nächste Frage: "Aber glaubt er es?"

C) 640–1120 · Feld "Vertrauen"
- Übergang ohne Schnitt: site-hero.png schrumpft und wird zu einer von 10–12 Kacheln, die sich als Ellipse um die Kartenmitte anordnen (echte Fotos aus public/photos, Radius 18). Kacheln kommen gestaffelt (6 Frames Versatz) mit SPRING.card aus Scale 0.6 und 10 px Unschärfe.
- Der Ring dreht sich über den ganzen Abschnitt um 8°; jede Kachel hat eine eigene kleine Gegenbewegung.
- In der Mitte: "Echte Fotos." (Frame 700), per LineReveal ersetzt durch "Echte Stimmen." (Frame 900).
- Eine Kachel ist ein Bewertungs-Ausschnitt. Text dafür NICHT erfinden: Platzhalter [Bewertung mit Freigabe] einsetzen und mich fragen.
- Letzte 40 Frames des Abschnitts, mittig statt "Echte Stimmen.": "Und findet er, was er sucht?"

D) 1120–1600 · Feld "Angebot"
- Übergang ohne Schnitt: Eine Kachel (Speisekarte/Leistungen) wächst, bis sie die Karte füllt, und wird zur laufenden Aufnahme site-mobile.mp4 an der Stelle des Angebots.
- Ein eigener Mauszeiger (einfacher Pfeil, Obsidian mit 1 px weißer Kontur) fährt mit EASE.inOut ins Bild und tippt auf einen Eintrag (SPRING.micro: Scale 1 → 0.92 → 1). Die Kamera in der Karte fährt dabei von Scale 1 auf 1.6 zum getippten Element (SPRING.camera).
- Ein Rahmen (1.5 px, Obsidian) zeichnet sich per stroke-dashoffset um die Preisliste. Unten in der Karte: "Ohne Suchen." (ab Frame 1400), in den letzten 40 Frames ersetzt durch "Und dann?"

E) 1600–1920 · Feld "Anfrage"
- Karte: DeviceMock frontal, darin die Aufnahme, wie der Knopf "Reservieren" oder "Anrufen" getippt wird. Den Tipp zeigst du mit einem Berührungsring (Kreis, der von 0 auf 90 px wächst und ausblendet, SPRING.micro). Keine KI-Hände.
- Auf dem Tipp (Frame 1760) Zeitlupe: Wiedergabe von 100 % auf 30 % und zurück über 60 Frames (Zeit selbst umrechnen, nicht playbackRate springen lassen).
- Text: "Ein Tipp." Damit ist die Frage vom Anfang beantwortet; danach kommt keine Erklärung mehr.

F) 1920–2000 · Schluss (kein Feld aktiv, bewusst kurz: 80 Frames)
- Die Karte füllt sich per clipPath circle vom Tipp-Punkt aus mit public/plates/anatomie/raum.mp4 (object-fit cover, Push-in 3 %).
- Wordmark "FOAV" in #F4F5F7 mittig über der Plate, darunter ein 40 % dunkler Verlauf nur hinter der Schrift. Kein weiterer Text.
- Letzte 20 Frames: Abspielstrich erreicht das Ende, Musik klingt aus.

STIMME (optional)
- Fünf Sprachdateien in public/audio/anatomie/, jede startet 2 Frames nach ihrer Textzeile: vo-hook.wav (Frame 10), vo-frage1.wav (Frame 602), vo-frage2.wav (Frame 1082), vo-frage3.wav (Frame 1562), vo-antwort.wav (Frame 1766). Die Stimme spricht genau die Zeile, die im Bild steht.
- Solange eine Stimme läuft, Musik um 8 dB absenken (Übergang je 8 Frames). Fehlt eine Datei, bleibt diese Zeile stumm.

REGELN FÜR DIESES VIDEO
- Schleifen-Kette: Jeder Abschnitt beantwortet die Frage des vorigen und endet mit der nächsten Frage. Keine Frage bleibt länger als einen Abschnitt offen, außer der vom Anfang.
- Höchstens 3 harte Schnitte im ganzen Film. Jeder Abschnittswechsel ist eine Verwandlung (ein Element wird zum nächsten Bild).
- Kein Abschnitt sieht aus wie der vorige: Gerät → Schrift → Fotoring → Oberfläche mit Zeiger → Gerät frontal → echtes Bild.
- Jeder Feldwechsel der Leiste liegt exakt auf einem Taktanfang und bekommt einen leisen Tick (public/audio/anatomie/tick.wav, falls vorhanden).

ABNAHME
1. Baue zuerst nur Layout, Leiste und Abschnitt A. Standbilder bei Frame 0, 8, 40, 100, 159 zeigen. Auf mein OK warten.
2. Dann B bis F. `npm run stills -- Anatomie`, zusätzlich je ein Standbild 20 Frames vor und nach jeder Abschnittsgrenze.
3. Berichte: Welche Dateien fehlten und wurden durch Platzhalter ersetzt? Wo steht etwas länger als 12 Frames still?
4. Erst nach meinem OK: `npm run final -- Anatomie`.
```

## Prompt 3 – Gefilmter Bildschirm „Was wäre, wenn …“ (nach Referenz 2)

24 s · 1440 Frames. Eine FOAV-Website läuft als kleiner Film auf einem Laptop, und du filmst den Laptop mit dem iPhone ab. Das Video entsteht in drei Schritten: Claude Code baut den Bildschirm-Film, du filmst ihn ab, Claude Code macht daraus das Reel.

Der Dreh mit dem echten Laptop ist hier der Kern. Die Wirkung von Referenz 2 kommt daher, dass es *kein* Rendering ist. Eine KI-Plate ist nur der Notbehelf (ganz unten).

### Schritt A – Prompt für den Bildschirm-Film

Du lieferst `public/screens/site-desktop-full.png` (Ganzseiten-Screenshot der Kundenseite, 1920 px breit) und `public/audio/bildschirm/music.wav` (ca. 92 BPM, ruhig, modern).

```text
Baue die Komposition "BildschirmFilm" (src/videos/BildschirmFilm.tsx): 1920×1200, 60 fps, 1200 Frames. Das ist der Film, der später im Vollbild auf einem Laptop läuft und abgefilmt wird. Halte dich an CLAUDE.md, aber TYPE_SAFE gilt hier nicht (Querformat, Sicherheitsabstand 96 px rundum).

ABLAUF
- 0–30: reines Obsidian. (Im Player steht der Film auf diesem Frame, bis ich die Leertaste drücke.)
- 30–150: Satz Wort für Wort, mittig, #F4F5F7: Frage, Antwort, neue Frage, jeweils per LineReveal an derselben Stelle: "Wie lange dauert ein erster Eindruck?" (ab Frame 30) → "Einen Blick." (ab Frame 84) → "Und was sieht man darin?" (ab Frame 114). Abgang ab Frame 138. Die Seite, die sich danach öffnet, ist die Antwort.
- 150–210: site-desktop-full.png (oberster Bildschirm) öffnet sich per clipPath inset von der Mittellinie, dabei Scale 1.06 → 1 mit SPRING.camera.
- 210–960: Die Seite fährt nach unten – nicht gleichmäßig, sondern in vier Etappen mit EASE.inOut, jede Etappe eine Bildschirmhöhe, dazwischen je 60 Frames Halt mit 2 % Push-in. In jedem Halt zeichnet sich ein 1.5-px-Rahmen in #F4F5F7 (oder Obsidian, je nach Untergrund) um das wichtigste Element.
- 960–1080: Die Seite schrumpft auf 60 % und kippt leicht (rotateX 10°, rotateY -8°, SPRING.device) vor Obsidian; daneben erscheint dieselbe Seite im DeviceMock (Handy-Ansicht, falls public/screens/site-mobile.mp4 existiert).
- 1080–1200: Beide Ansichten bleiben mit 2 % Push-in stehen. Keine Wortmarke im Bildschirm-Film: Sie erscheint nur einmal, im fertigen Reel.
- Musik ab Frame 30, letzter Ton auf Frame 1080, danach Ausklang.

Rendere nach out/final/BildschirmFilm.mp4 und zeig mir vorher Standbilder bei 0, 60, 180, 400, 700, 1000, 1150.
```

### Schritt B – Der Dreh (du, 10 Minuten)

- **Raum:** dunkel. Eine neutralweiße Lampe hinter dem Laptop gegen die Wand, kein farbiges LED-Licht. Dunkle Tischplatte.
- **Laptop:** `BildschirmFilm.mp4` im Vollbild öffnen und pausiert auf dem ersten Bild lassen. Bildschirmhelligkeit auf etwa 65 %.
- **iPhone:** Hochformat, 4K mit 60 fps. Belichtung und Fokus auf den Bildschirm sperren, Belichtung um etwa −0,7 herunterziehen, damit der Bildschirm nicht ausbrennt. Mindestens 50 cm Abstand, sonst entsteht ein Streifenmuster.
- **Die Aufnahme:** Start ganz nah auf der Tastatur. In etwa 1,2 s nach oben schwenken, bis der Laptop im Bild steht. Der Bildschirm soll im mittleren Drittel liegen, oben bleibt Platz für die Textzeile. Dann die Leertaste drücken, Hand aus dem Bild, 22 s ruhig halten (Ellbogen auf den Tisch, kein Stativ; leichtes Wackeln ist gewollt).
- **Ton mitlaufen lassen.** Der Tastendruck und der Raum werden gebraucht.
- Drei Durchgänge filmen, den besten als `public/footage/screen-take.mov` ablegen.

### Schritt C – Prompt für das fertige Reel

```text
Baue die Komposition "GefilmterBildschirm" (src/videos/GefilmterBildschirm.tsx): 1080×1920, 60 fps, 1440 Frames, aus public/footage/screen-take.mov. Halte dich an CLAUDE.md.

SCHNITT
- Finde in der Tonspur des Footage den Tastendruck (lauteste kurze Spitze in den ersten 4 Sekunden, mit ffmpeg messen). Schneide das Footage so, dass der Tastendruck auf Frame 90 liegt. Nenne mir die gefundene Zeit, bevor du weitermachst.
- Footage full-bleed (object-fit cover), keine Stabilisierung, keine Zooms von dir. Die Aufnahme bleibt eine einzige Einstellung ohne Schnitt.
- Bild: nur eine leichte Kontrastkurve, keine Farbtönung. Grain über allem.

TEXT
- Eine Textzeile steht AB FRAME 0 ohne Animation im Bild und bleibt bis Frame 1350: weißes Feld (Studio-White, Radius 18, Innenabstand 22/30 px), Text Obsidian, Gewicht 600, 46 px, höchstens zwei Zeilen, mittig, Oberkante bei y 290, maximale Breite 875 px.
- Text über Prop hookVariant:
  "neugier": Was wäre, wenn deine Website so aussähe?
  "these": Dieselbe Bäckerei. Eine andere Website.
  "ehrlich": Diese Website hat niemand bestellt. Wir wollten sehen, ob es geht.
- Watermark durchgehend. Sonst kein Text.

TON
- Frame 0–90: nur Originalton des Footage (Raum, Tastendruck), um 6 dB angehoben. Keine Musik.
- Ab Frame 90: die Musik aus public/audio/bildschirm/music.wav, synchron zum Film auf dem Laptop (der BildschirmFilm startet seine Musik 30 Frames nach dem Tastendruck, also hier auf Frame 120).
- Frame 120–240: Musik klingt wie aus dem Laptop (vorab mit ffmpeg eine Fassung mit lowpass bei 7 kHz erzeugen). Frame 240–300: Überblenden auf die volle, saubere Fassung.
- Originalton läuft die ganze Zeit sehr leise mit (-30 dB), damit der Raum spürbar bleibt.

SCHLUSS
- Frame 1350–1380: Footage dunkelt auf 35 % ab (EASE.inOut), Textzeile geht per Masken-Abgang.
- Frame 1380–1440: Wordmark "FOAV" mittig. Kein weiterer Text, kein Handlungsaufruf.

ABNAHME
- Standbilder bei 0, 45, 90, 150, 600, 1360, 1420. Prüfe: Ist die Textzeile bei Frame 0 vollständig lesbar und verdeckt sie den Laptop-Bildschirm nicht? Wenn doch, sag es mir, statt das Footage zu verschieben.
- Registriere drei Kompositionen für die drei Hook-Varianten. Render erst nach meinem OK.
```

Die Variante „ehrlich“ passt nur, wenn die gezeigte Seite wirklich ein freier Entwurf ist. Zeigt der Film die Seite eines echten Betriebs, brauchst du dessen Zustimmung.

### Notbehelf ohne Dreh: Higgsfield-Plate

Nur wenn kein Dreh möglich ist. Plate erzeugen (9:16, 8 s, 1080p, ohne Ton), danach setzt Claude Code den BildschirmFilm per Vier-Punkt-Verzerrung (`matrix3d`) auf die Bildschirmfläche und legt einen weichgezeichneten Lichtschein darüber.

```text
Handheld vertical phone footage in a dark room: starts as an extreme close-up of a laptop keyboard, then tilts up within one second to show the whole open laptop on a dark desk. The laptop screen is a flat, evenly lit dark grey rectangle with no content. A soft neutral white light glows on the wall behind the laptop. After the tilt the camera holds almost still with slight natural hand shake. No people, no hands, no text, no logos, no coloured light.
```

## Prompt 4 – Prüfung vor dem Posten (nach jedem Video)

In derselben Sitzung einfügen, sobald ein Video fertig gebaut ist. `<Id>` durch den Namen der Komposition ersetzen.

```text
Prüfe die Komposition <Id> streng gegen CLAUDE.md, bevor wir final rendern. Berichte als Liste "bestanden / nicht bestanden" mit Frame-Nummer und behebe nur, was nicht bestanden ist.

1. Hook: Ist Frame 0 schon in Bewegung (kein Schwarz, kein Logo)? Öffnet der Hook eine Frage, statt sie zu beantworten? Zeigt Frame 0 die Welt des Zuschauers? Passiert in den ersten 180 Frames mindestens zweimal etwas Neues? Ist der Hook-Text ab spätestens Frame 12 lesbar und höchstens 6 Wörter lang?
2. Stillstand: Rendere jeden 6. Frame als kleines Standbild und vergleiche aufeinanderfolgende Bilder. Nenne jede Stelle, an der sich länger als 12 Frames nichts außer dem Korn bewegt.
3. Safe-Zone: Rendere 8 Standbilder mit showGuides. Liegt jede Schrift und jedes Logo in TYPE_SAFE?
4. Marke: Durchsuche den Code nach Farbwerten außerhalb der sechs Markenfarben und nach Easing-, Spring- oder Dauerwerten, die nicht aus den Tokens kommen.
5. Verbotenes: Cross-Dissolve, linear (außer Abspielstrich), Bounce, Schlagschatten, Emoji, Preis, Handlungsaufruf.
6. Ton: Liegt jeder Sound-Effekt auf dem Frame, an dem die Bewegung endet? Gibt es mindestens eine Stille von 8 Frames? Miss die Gesamtlautheit mit ffmpeg (Ziel -14 LUFS, Spitzen höchstens -1 dBTP).
7. Loop (nur wenn vorgesehen): `npm run loopcheck -- <Id>` und Ergebnis nennen.
8. Titelbild: Schlage 3 Frames als Cover vor, bei denen das Motiv mittig liegt und in den oberen und unteren 240 px nichts Wichtiges steht. Exportiere sie als PNG nach out/final/.
9. Schleifen-Kette: Liste jede Frage des Videos mit dem Frame, an dem sie gestellt, und dem Frame, an dem sie beantwortet wird. Nicht bestanden, wenn eine Frage unbeantwortet bleibt, wenn mehr als vier Fragen offen sind oder wenn zwischen einer Antwort und der nächsten Frage mehr als 120 Frames ohne neue Information liegen.
10. Abschrecker: Logo oder Begrüßung in den ersten 180 Frames? Schlussbild länger als 90 Frames? Wortmarke mehr als einmal? Preis, Angebot oder Handlungsaufruf im Bild?
11. Lieferumfang: Gibt es drei Hook-Varianten, das Titelbild und captions/<Id>.md? Nicht bestanden, wenn die Caption ein Emoji, "Link im Profil" oder eine Aufforderung zu kommentieren enthält.
12. Sag mir ehrlich, was an diesem Video noch nach Vorlage oder Präsentation aussieht, und mach zwei konkrete Vorschläge mit Frame-Bereich.

Danach, erst auf mein OK: `npm run final -- <Id>` für alle Hook-Varianten.
```

## Prompt 5 – Vorher/Nachher „Gleicher Ort.“ (deine eigene stärkste Idee)

13 s · 780 Frames · Loop. Das ist die Serie für „Gleiches Café. Andere Website.“ und „Gleiche Wohnung. Nur eingerichtet.“ im neuen System. Vorher/Nachher ist das Format mit dem höchsten Weiterschick-Wert, und es zeigt eure Leistung, ohne sie anzupreisen.

Der Prompt hat zwei Modi: `website` (alte und neue Seite im Handy) und `raum` (leerer und eingerichteter Raum als Vollbild).

| Datei | Inhalt |
| --- | --- |
| `public/photos/ort.jpg` | Echtes Foto des Ortes (Außenansicht oder Raum), Hochformat |
| `public/screens/vorher.mp4` | Modus website: Bildschirmaufnahme der alten Seite am Handy, 6 s, 60 fps |
| `public/screens/nachher.mp4` | Modus website: Bildschirmaufnahme der neuen Seite, 8 s, langsam gescrollt |
| `public/photos/vorher.jpg`, `nachher.jpg` | Modus raum: gleicher Raum, gleiche Kameraposition, leer und eingerichtet |
| `public/audio/signatur/` | `riser.wav`, `hit.wav`, `tick.wav` (dieselben wie im Stakkato) |

Ist der Betrieb erfunden, steht das im Video (kleines Wort „Beispiel“) und in der Caption, so wie du es heute schon machst.

```text
Baue die Komposition "GleicherOrt" (src/videos/GleicherOrt.tsx): 1080×1920, 60 fps, 780 Frames, Serie "Gleicher Ort.". Halte dich an CLAUDE.md.

PROPS
- mode: "website" | "raum"
- ort: das Wort für den Ort, z. B. "Café", "Laden", "Praxis", "Wohnung"
- maengel: drei kurze Beschriftungen für das Vorher (je höchstens 3 Wörter). Nur was auf dem Vorher-Material wirklich zu sehen ist. Nicht erfinden: fehlen sie, frag mich.
- loesungen: die drei Gegenstücke für das Nachher, gleiche Reihenfolge.
- beispiel: true, wenn der Betrieb erfunden ist. Dann steht unten links in TYPE_SAFE durchgehend "Beispiel" in TYPE.label, Muted-Gray.

SCHLEIFEN-KETTE DIESES VIDEOS
Frage 1 (Frame 6): "Gleiches <ort>. Zwei Websites." – was ist der Unterschied? → Antwort: die drei Mängel → Frage 2 (Frame 290): "Und derselbe Ort so?" → Antwort: das Nachher mit den drei Lösungen → Auflösung von Frage 1 (Frame 620): "Gleiches <ort>. Anderer erster Eindruck." → Loop.

ABLAUF, MODUS "website"

A) 0–90 · Hook
- Frame 0: ort.jpg full-bleed, schon in Bewegung (Scale 1.08 → 1.04, EASE.drift). Unten ein Verlauf von transparent auf 55 % Obsidian, nur damit die Schrift lesbar ist.
- Frame 6: "Gleiches <ort>." (LineReveal, TYPE.hook, #F4F5F7). Frame 48: zweite Zeile "Zwei Websites."
- Ton: Raumatmosphäre des Ortes, noch keine Musik.

B) 90–330 · Vorher
- Das Foto schrumpft ohne Schnitt zu einer Karte oben in TYPE_SAFE (875×300, Radius 28) und bleibt dort bis Frame 720 stehen: Es ist der Anker "gleicher Ort".
- DeviceMock kommt mittig darunter an (SPRING.device, rotateX 14° → 0°) mit vorher.mp4.
- Die drei Mängel docken nacheinander mit je einer 1-px-Linie an die Stelle, die sie meinen (Frame 130, 180, 230). Stil: Text #F4F5F7 auf Graphite-Card, Radius 10, kein rotes Kreuz, kein Sticker. Auf jeden ein tick.wav.
- Frame 270–290: Der Bildschirminhalt wird nach oben weggewischt (EASE.in, 18 Frames, Bewegungsunschärfe). Der Gast ist weg. Die drei Beschriftungen fallen mit.
- Frame 290–330: allein in der Mitte die Frage: "Und derselbe Ort so?"
- Ton: riser.wav endet auf Frame 330.

C) 330–342 · 12 Frames Studio-White, nur Korn, absolute Stille.

D) 342–620 · Nachher
- hit.wav auf Frame 342. DeviceMock an exakt derselben Position, nachher.mp4 öffnet sich per clipPath inset von der Mittellinie (24 Frames, EASE.out). Die Ort-Karte steht wieder oben.
- Die drei Lösungen docken an denselben Positionen an wie vorher die Mängel (Frame 390, 440, 490). Gleiche Positionen sind Pflicht: So liest man den Vergleich ohne Erklärung.
- Die Seite scrollt langsam, Kamera 3 % Push-in. Musik setzt leise ein (falls vorhanden).

E) 620–720 · Auflösung
- Beide Geräte nebeneinander (Vorher links auf 85 % Größe und 70 % Deckkraft, Nachher rechts auf 100 %), beide stehen. Darunter: "Gleiches <ort>." / "Anderer erster Eindruck."

F) 720–780 · Loop
- Geräte und Text gehen per Masken-Abgang. Die Ort-Karte wächst zurück zum Vollbild und erreicht auf Frame 779 exakt den Zustand von Frame 0 (Scale 1.08). Kein Schlussbild, keine Wortmarke, das Watermark trägt die Marke.

ABLAUF, MODUS "raum"
- A wie oben, mit vorher.jpg als Vollbild und Hook "Gleiche <ort>." / "Nichts umgebaut."
- B: Push-in in den leeren Raum, die drei Mängel docken an (z. B. "Wirkt klein.", "Kein Maßstab.", "Kalt."), Frage: "Und derselbe Raum so?"
- C wie oben.
- D: nachher.jpg liegt deckungsgleich darüber und wird von links nach rechts aufgedeckt (clipPath inset, 40 Frames, EASE.inOut), an der Kante eine 2-px-Linie in #F4F5F7. Danach docken die drei Lösungen an denselben Positionen an.
- E: Die Linie fährt einmal zurück auf die Mitte und bleibt stehen: links vorher, rechts nachher. Text: "Gleiche <ort>." / "Nur eingerichtet."
- F: Linie fährt ganz nach rechts, vorher.jpg ist wieder Vollbild wie in Frame 0.

STIMME (fester Bestandteil dieser Serie)
- Sprachdateien in public/audio/gleicher-ort/: vo-hook-neugier.wav, vo-hook-these.wav, vo-hook-ehrlich.wav (je nach Variante, Start Frame 8), vo-frage.wav (Start Frame 292), vo-aufloesung.wav (Start Frame 622). Die Stimme spricht genau die Zeilen, die im Bild stehen.
- Solange eine Stimme läuft, Atmosphäre und Musik um 8 dB absenken. Fehlt eine Datei, sag es mir, statt stumm zu rendern.

HOOK-VARIANTEN (nur Abschnitt A, Rest identisch)
- "neugier": Gleiches <ort>. Zwei Websites.
- "these": Das <ort> ist gut. Die Website nicht.
- "ehrlich": So sah die Seite vorher aus. (nur bei echtem Kundenprojekt)

ABNAHME
1. Standbilder bei 0, 6, 48, 130, 280, 336, 342, 490, 660, 779. Prüfe: Sitzen die Lösungen pixelgenau an den Positionen der Mängel?
2. `npm run loopcheck -- GleicherOrt`.
3. Lieferumfang nach CLAUDE.md (Titelbild, Caption-Datei, drei Hook-Varianten). Render erst nach meinem OK.
```

## Reihenfolge und Test

1. **Prompt 0**, dann **Prompt 1** (Stakkato). Es braucht kein Material außer drei Tondateien und zeigt sofort, ob das Setup stimmt. Direkt danach Prompt 5 (Gleicher Ort.): Das ist deine erprobte Idee und das Format, das am ehesten weitergeschickt wird.
2. **Prompt 3 Schritt A**, drehen, **Schritt C**. Das ist das Video mit dem geringsten Werbe-Eindruck.
3. **Prompt 2** (Anatomie) zuletzt. Es ist das aufwändigste und braucht echtes Kundenmaterial.

Jedes Video hat drei Hook-Varianten. Spiele sie als Trial Reels an Nicht-Follower aus und nimm nach 72 Stunden die Variante mit dem höchsten Anteil an Zuschauern nach 3 Sekunden ins Raster. Caption, erster Kommentar und Profilaufbau stehen in Tab 1, Abschnitt 9.

## Quellen

Aus der Web-Recherche (Suchergebnis-Auszüge, nicht jede Seite vollständig gelesen). Die Messwerte der Referenzvideos stammen aus den Dateien selbst.

- [Remotion – Agent Skills](https://www.remotion.dev/docs/ai/skills) – offizielle Skills und Installationsbefehle
- [Tella – Remotion Agent Skills mit Claude Code](https://www.tella.com/blog/how-to-use-remotion-agent-skills-with-claude-code) – Einrichtung in Claude Code
- [Influencers Time – Kinetic Typography und Retention](https://www.influencers-time.com/kinetic-typography-boost-video-retention-on-tiktok-and-reels/) – ein Gedanke pro Beat, Lesezeit
- [Moonb – Kinetic Typography](https://www.moonb.io/services/kinetic-typography) – Pausen und Gewicht eines Wortes
- [Contra – Aufbau viraler SaaS-Launch-Videos](https://contra.com/community/kLiYx05n-perfect-product-video-structure-hook-solution) – Hook → Lösung → Demo → Features → Schluss
- [AutoAE – SaaS-Launch-Video ohne Avatar](https://autoae.online/blog/how-to-use-ai-video-agent-saas-launch-no-avatar) – vier Bausteine eines Launch-Videos
- [Hook Agency – Instagram Trial Reels](https://hookagency.com/blog/instagram-trial-reels-for-contractors/) – Trial Reels, Originalitätsregel, Wachstum von Prozess-Inhalten
- [Socialmon – Post-Ideen für Webdesigner](https://www.socialmon.ai/blog/62-web-designer-instagram-post-ideas-with-examples-that-convert) – Vorher/Nachher im selben Geräterahmen
- [SocialPilot – Reels-Ideen für Unternehmen 2026](https://www.socialpilot.co/blog/instagram-reels-for-business) – Transformationen, Kundenstimmen
