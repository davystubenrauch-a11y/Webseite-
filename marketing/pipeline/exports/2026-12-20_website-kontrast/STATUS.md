# Video 01 – Stand

**Aktueller Brief: „Der 15.000-€-Reality-Check“ (`BRIEF_INPUT.md`, 18 s).** Status: **READY_FOR_REVIEW** (Paket liegt hier, nichts geplant, nichts gepostet).
Der erste Brief und der daraus gebaute Film (12,5 s) sind verworfen: Gründer „macht keinen Sinn, keine Hook, keine Message“. Der alte Film ist ersetzt.

## Entscheidungen der Gründer zum neuen Brief (20.12., spät)
- iPhone in der Hand: **Startbild F** (`startframes/F_iphone-hand-1.jpg`, Auftrag bf023835…).
- Zahlen: **mit „bis zu“** → Hook „Eine Website für bis zu 15.000 €.“, Karte „Agentur: bis zu 15.000 € + Monatsgebühr“ (die 89 € entfallen).

## Neuer Brief: was übernommen ist und was abweicht
- **Preis im Video** („ab 399 €“): steht im Brief als Auflösung, gilt für dieses Video (Ausnahme von „kein Preis in Videos“).
- **Villa Scogliera**: gibt es nur als ganzseitige Bildschirmfotos (`public/media/ref-villa-desk.webp`, `ref-villa-mob.webp`). Sie werden im Display gescrollt; flüssig, aber keine Live-Aufnahme. Eigene Beispielseite, keine Freigabe eines Kunden nötig.
- **MacBook**: freigegebenes Startbild B; Hereingleiten, Zoom und Match-Cut macht Remotion. Kein Higgsfield-Video.
- **Schnitte auf dem Beat** (100 BPM): 1,8 / 4,2 / 8,4 / 11,4 / 14,7 s statt 1,8 / 4,2 / 8,5 / 11,5 / 14,8 s.
- **Karte**: „ab 399 €“ groß, „0 € Hosting/Monat“ als zweite Zeile darunter (Safe Zone).
- **Offen zur Freigabe:** „In 7 Tagen live.“ (foav.de: „erster Entwurf in höchstens 7 Tagen“); kein Hinweis „Beispiel“ im Video und seit 21.12. auch nicht mehr in der Caption (`no-go.md` geht Master-Prompt 7.1 vor); Captions und Titel seit 21.12. ohne Preis.

## Geprüft
- 1080×1920, 60 Bilder/s, 1080 Bilder = 18,0 s, yuv420p, −13,9 LUFS, Spitze −2,5 dBFS.
- Alle Texte in der STRICT-Safe-Zone (siehe `qa_sheet.png`), kein KI-Hinweis im Bild.
- Übergänge Bild für Bild angesehen (Wisch bei 1,6 s, Match-Cut bei 8,4 s, Karte, CTA).

## Startbilder (Higgsfield nano_banana_pro, 2K)
- `startframes/A_macbook-raum.jpg` – Auftrag 48f2f47a…: Raum mit Fenster, Hintergrund nicht einfarbig.
- `startframes/B_macbook-hell_retuschiert.jpg` – Auftrag e5fce3b9…: heller, einfarbiger Hintergrund. Im Original (`B_macbook-hell_original.jpg`) schwebte ein Geisterbild über dem Deckel; mit der Hintergrundfarbe übermalt.
- `startframes/C_dunkle-flaeche.jpg` – Auftrag c0205376…: Startbild für Prompt 2.
- Vor jeden Prompt aus dem Brief kam der Licht-Lock aus dem Master-Prompt (4, Ebene 1); beim MacBook zusätzlich „Bildschirm aus, schwarz, kein Text, kein Logo“, damit die Website später scharf eingesetzt werden kann.

## Erster Brief (verworfen): gemeldete Widersprüche
1. „Agenturen verlangen 15.000 €.“ – Zahl ohne Beleg; auf foav.de steht „Bei vielen Agenturen beginnen vergleichbare Pakete erst bei rund 1.000 €“. `no-go.md`: keine erfundenen Zahlen.
2. Preis im Video („Festpreis ab 399 €“) und „Festpreis. Kein Abo.“ – `no-go.md`: kein Preis in Videos; Master-Prompt 6: keine „Festpreis / Kein Abo“-Listen.
3. iPhone für den Mobile-Cut: kein Prompt im Brief, kein Modell/Plate vorhanden (Stopp-Regel 4.6).
4. „Lade-Speed-Animation“: Die Villa-Scogliera-Seite gibt es nur als Bildschirmfotos (`public/media/ref-villa-desk.webp`, `ref-villa-mob.webp`), keine echte Messung.
5. „In 7 Tagen live“: auf foav.de steht „Website in 7 Tagen“, im Detail „erster Entwurf in höchstens 7 Tagen“.
6. Prompt 2 ist ein Higgsfield-Video: erst nach Freigabe von Startbild C.

## Erster Brief (verworfen): Entscheidungen, erste Runde
1. Hook: **„Agenturen verlangen ab 1.000 €.“** (an die Aussage auf foav.de angeglichen, statt 15.000 €).
2. Kein Euro-Betrag im Video: dritte Pill **„Festpreis vorab“** (statt „Festpreis ab 399 €“), Subtext bleibt „Festpreis. Kein Abo.“
3. MacBook: **Startbild B** (retuschiert).
4. iPhone: Higgsfield-Startbild. Erzeugt: `startframes/D_iphone-1.jpg` (Auftrag 290b8e23…, dunkles Glas) und `E_iphone-2.jpg` (Auftrag 4801973b…, starke Fensterspiegelung). Hintergrund ist wärmer als beim MacBook und wird beim Einbau auf #FAFAFA abgeglichen. **Wartet auf Auswahl.**

## Erster Brief (verworfen): Entscheidungen, zweite Runde
- iPhone: **Startbild D**.
- Dunkler Übergang: **Standbild C mit Kamerafahrt in Remotion** (kein Higgsfield-Video).
- Pill 2: **„In 7 Tagen live“** (wörtlich wie im Brief).
- Beispielseite: **SPIRULI** statt Villa Scogliera („dann nimm spiruli“). Damit sind alle Bildschirmaufnahmen echt (Seite aus `spiruli/`, lokal gestartet, Bild für Bild aufgenommen), auch der Ladevorgang im dritten Cut.

## Higgsfield-Verbrauch
3 + 2 + 2 Startbilder (A–G), zusammen rund 14 Credits. Kein Video erzeugt.
