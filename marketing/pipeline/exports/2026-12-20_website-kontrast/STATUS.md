# Video 01 – Stand

**Aktueller Brief: „Der 15.000-€-Reality-Check“ (`BRIEF_INPUT.md`, 18 s).** Status: **Checkpoint 1, wartet auf GO** (iPhone-Startbild und Zahlen).
Der erste Brief und der daraus gebaute Film (12,5 s, liegt noch als `video_master_9x16.mp4` hier) sind verworfen: Gründer „macht keinen Sinn, keine Hook, keine Message“.

## Neuer Brief: was ich übernehme und was ich melde
- **Preis im Video** („ab 399 €“): steht im Brief als Auflösung, gilt für dieses Video (Ausnahme von „kein Preis in Videos“).
- **Villa Scogliera**: gibt es nur als ganzseitige Bildschirmfotos (`public/media/ref-villa-desk.webp`, `ref-villa-mob.webp`). Ich lasse diese im Display scrollen; das ist flüssig, aber keine Live-Aufnahme. Vorteil: eigene Beispielseite, keine Freigabe eines Kunden nötig.
- **MacBook**: freigegebenes Startbild B wird wiederverwendet (gleicher Look wie Plate A im Brief); das Hereingleiten macht Remotion. Kein Higgsfield-Video.
- **iPhone in der Hand** (Plate B): neue Startbilder `startframes/F_iphone-hand-1.jpg` (Auftrag bf023835…) und `G_iphone-hand-2.jpg` (04a408e8…). Wartet auf Auswahl.
- **Gemeldet:** „15.000 €“ und „89 €/Monat“ sind Zahlen ohne Beleg (no-go.md „gilt immer“; beim ersten Brief hatten die Gründer auf „ab 1.000 €“ angeglichen). Wartet auf Entscheidung.

## Startbilder (Higgsfield nano_banana_pro, 2K, zusammen ca. 6 Credits)
- `startframes/A_macbook-raum.jpg` – Auftrag 48f2f47a…: Raum mit Fenster, Hintergrund nicht einfarbig.
- `startframes/B_macbook-hell_retuschiert.jpg` – Auftrag e5fce3b9…: heller, einfarbiger Hintergrund. Im Original (`B_macbook-hell_original.jpg`) schwebte ein Geisterbild über dem Deckel; mit der Hintergrundfarbe übermalt.
- `startframes/C_dunkle-flaeche.jpg` – Auftrag c0205376…: Startbild für Prompt 2.
- Vor jeden Prompt aus dem Brief kam der Licht-Lock aus dem Master-Prompt (4, Ebene 1); beim MacBook zusätzlich „Bildschirm aus, schwarz, kein Text, kein Logo“, damit die Website später scharf eingesetzt werden kann.

## Gemeldete Widersprüche (Entscheidung der Gründer nötig)
1. „Agenturen verlangen 15.000 €.“ – Zahl ohne Beleg; auf foav.de steht „Bei vielen Agenturen beginnen vergleichbare Pakete erst bei rund 1.000 €“. `no-go.md`: keine erfundenen Zahlen.
2. Preis im Video („Festpreis ab 399 €“) und „Festpreis. Kein Abo.“ – `no-go.md`: kein Preis in Videos; Master-Prompt 6: keine „Festpreis / Kein Abo“-Listen.
3. iPhone für den Mobile-Cut: kein Prompt im Brief, kein Modell/Plate vorhanden (Stopp-Regel 4.6).
4. „Lade-Speed-Animation“: Die Villa-Scogliera-Seite gibt es nur als Bildschirmfotos (`public/media/ref-villa-desk.webp`, `ref-villa-mob.webp`), keine echte Messung.
5. „In 7 Tagen live“: auf foav.de steht „Website in 7 Tagen“, im Detail „erster Entwurf in höchstens 7 Tagen“.
6. Prompt 2 ist ein Higgsfield-Video: erst nach Freigabe von Startbild C.

## Entscheidungen der Gründer (20.12., erste Runde)
1. Hook: **„Agenturen verlangen ab 1.000 €.“** (an die Aussage auf foav.de angeglichen, statt 15.000 €).
2. Kein Euro-Betrag im Video: dritte Pill **„Festpreis vorab“** (statt „Festpreis ab 399 €“), Subtext bleibt „Festpreis. Kein Abo.“
3. MacBook: **Startbild B** (retuschiert).
4. iPhone: Higgsfield-Startbild. Erzeugt: `startframes/D_iphone-1.jpg` (Auftrag 290b8e23…, dunkles Glas) und `E_iphone-2.jpg` (Auftrag 4801973b…, starke Fensterspiegelung). Hintergrund ist wärmer als beim MacBook und wird beim Einbau auf #FAFAFA abgeglichen. **Wartet auf Auswahl.**

## Entscheidungen der Gründer (zweite Runde)
- iPhone: **Startbild D**.
- Dunkler Übergang: **Standbild C mit Kamerafahrt in Remotion** (kein Higgsfield-Video).
- Pill 2: **„In 7 Tagen live“** (wörtlich wie im Brief).
- Beispielseite: **SPIRULI** statt Villa Scogliera („dann nimm spiruli“). Damit sind alle Bildschirmaufnahmen echt (Seite aus `spiruli/`, lokal gestartet, Bild für Bild aufgenommen), auch der Ladevorgang im dritten Cut.

## Higgsfield-Verbrauch
3 + 2 Startbilder, zusammen rund 10 Credits. Kein Video erzeugt.
