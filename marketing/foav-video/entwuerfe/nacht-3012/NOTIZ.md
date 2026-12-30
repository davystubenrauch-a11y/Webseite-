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

## Fassung 2: die Welt fährt mit (30.12.)
Kritik Davy: „die Motion fehlt, weil der Hintergrund immer gleich ist oder steht.“ Jeder Film hat jetzt eine eigene Welt hinter dem Hauptobjekt, die auf die Handlung reagiert:
minute = Kameraflug Straße im Regen, durchs Fenster, Raum, Tisch (`mat/md` = `public/screens/morgenduft`, je Reihe ab 001 nummeriert) · suche = Trefferwand, Kacheln kippen beim Tippen um, bei „Dein Name“ leer · regler = Wand aus Räumen, Lauf und Umkippen hängen am Regler · nacht = Film leuchtet groß und weich hinter dem Laptop, Kamera schwenkt je Kapitel · feed = Wand läuft wieder an, sobald aus dem Foto ein Film wird · blick = helle Welt strömt Text, dunkle Welt strömt Bilder.
Bausteine in `gem.js`: `kwand`, `daum`, `dreh2`, `fahrt`, `pendel`. `hg.py` misst Bewegung am Bildrand.
Gemessen: Auch bei Such- und Wort-Vorlage steht der Hintergrund meist. Mitreißend wirken die Vorlagen, deren Welt mitfährt (Stadt, Bilderwand).

## Fassung 3: Vorlage Einstellung für Einstellung (30.12.)
Davy: „Die für die Webseiten sind Müll, die Uber-Nachstellung war viel besser. Wirklich genau nachstellen.“ Deshalb neu, nicht Fassung 2 weiterflicken:
- `such2` (1000 Bilder) = Ablauf von 3aac8426: Browserleiste, Ladelinie wird Ball, Ball wird Schreibstrich, Band, Vollbild, Knopf, lange Zeile mit Kamerafahrt, Wechselwort, „Sucht…“, Karten, Schwarz, Logo. Inhalt FOAV: „Jemand sucht dich“, vier Beispiel-Websites, „Dein Betrieb: Noch leer.“, „Und du?“
- `nachts` (1860 Bilder) = Ablauf von a7204ef9: eine Form verwandelt sich durch (Pille, Schlaf-Timer, Notiz, Suchfeld, Sprechblasen, Karte an der Hand, GEBUCHT, Bestellknopf, Tagesplan). Inhalt FOAV: „Kann deine Website nachts arbeiten?“
Eigene Texte, Bilder und Farben, keine fremden Logos. Morph-Bausteine in `gem.js`: `form`, `malform`, `zeile`.
Vorgehen: Vorlage mit 10–15 Bildern je Sekunde als Bogen ansehen, Zeiten abschreiben, dann erst bauen.

## Fassung 4: die anderen vier genau nach Vorlage, mit echtem 3D-iPhone (30.12.)
- `laden2` (60828959) „Was, wenn dein Laden einen Film hätte?“ · `feed2` (28b0b16f) „Alles läuft.“ · `regler2` (9adb0e11) „Dein Raum“, Kapitel Leer/Fragen/Sehen/Bauen · `zeig2` (48ce6096) „wir zeigen dich.“ · `such3` = `such2`, aber die Beispiel-Websites auf 3D-Handys statt flachen Karten.
- 3D-iPhone im Canvas-Film: `iphone3.js` (three.js), Aufruf `handy([{x,y,h,rx,ry,rz,mal}])` in `gem.js`; Ordner mit `neu3.sh` anlegen. Rund 1,7 Bilder je Sekunde, ein Film also 10 bis 20 Minuten. Nichts nebenher rendern, das bremst.
- `zeig2`: Text sehr groß zeichnen (Schriftgröße hochsetzen statt Canvas skalieren), sonst pixelig. Beim Flug in einen Buchstaben am Ende einen Kreis öffnen, sonst fliegt man durch die Lücke ins Leere.

## Fassung 5: jeder Film eigene Welt und eine klare Aussage (30.12.)
Kritik Davy: Motion „sehr gut“, aber überall gleiche Fotos und Argumente, und man versteht nicht, was gemeint ist. Bewegung bleibt, Inhalt neu. Unter dem foav-Zeichen steht jetzt ein Klartext-Satz (`zusatz` in `gem.js`).

| Ordner | Welt | Aussage |
|---|---|---|
| `laden2` | Friseursalon | „Aus deinen Fotos wird ein Film.“ Player wechselt von „Dein Foto“ zu „Dein Film“, Streifen Foto 1–5 |
| `feed2` | Hotel | „Ein Film. Läuft überall.“ WO? → Orte, „Und du machst …“ (Tagesarbeit) |
| `regler2` | nur Wohnung, Bad, Küche, Balkon, Büro, Haus | „Ein Foto genügt.“ → „Sehen, bevor du baust.“ |
| `zeig2` | Tanz, Funken, Wellen, Musik, Handwerk | „wir machen sichtbar … dich.“ |
| `such3` | Sträuße, Torten, Möbel, Keramik | vier gute Websites, „Dein Betrieb: Noch keine Website.“ |

Café und Croissant gibt es nur noch in `nachts` und im NFC-Film.
Material: Clips coverr.co in `fassung5/clips.txt` (Kürzel, Name, Ausschnitt, Startsekunde), Zuschnitt `fassung5/k.sh`. Fotos unsplash.com in `fassung5/fotos.txt` (Unsplash-Lizenz). Räume `x-*.jpg` = vorhandene Renderings aus dem Higgsfield-Verlauf (Küche, Bad, Balkon, Zimmer, Büro, je vorher und nachher, 0 Credits). Beispielseiten `fassung5/seiten.html`; Namen erfunden, keine echten Betriebe gemeint.
Coverr: Kopf-Abfragen (HEAD) leiten um, normales Laden von `…/1080p.mp4` geht; `original.mp4` nicht. `minterpolate` braucht je Clip mehrere Minuten, nur für ruhige Kamerafahrten nehmen.
Clips mit 25 Bildern je Sekunde ruckeln bei 60, sichtbar bei harten Mustern (Punktekleid). `fassung5/zwischenbilder.sh` rechnet nur den gebrauchten Ausschnitt nach (unter 1 Minute für vier Clips, Ordner `t1i t2i t6i t7i`). Enge Muster verschmieren dabei, glatte Flächen nicht: Ausschnitt danach wählen.

## Fassung 6: jedes Element muss dort hingehören (30.12.)
Kritik Davy: Zeitzähler im Handy wirkt wie eine aufgelegte Uhr, Hotelbilder sehen nach Handyfoto aus, alle Filme auf Fehler prüfen.
- `laden2`: kein Zähler mehr. Handy zeigt eine echte Oberfläche (Umschalter „Foto | Film“, danach Reel mit Name, Herz, Balken je Foto). Karten Foto 1–4 = Reihenfolge im Film, aktive Karte blau. Handys stehen vor dem Laptop statt flach in dessen Schirm.
- `feed2`: neues Hotel aus elf Fotos (`fassung6/fotos.txt`, unsplash.com, kostenlose Lizenz, kein Unsplash+). `fassung6/leben.py` macht aus einem Foto 240 Bilder mit Fahrt und bewegtem Wasser (0 Credits); Leitern und Geländer aus der Wassermaske nehmen, sonst wabern sie. Tag und Nacht sind jetzt auch Film.
- `regler2`: Sucher mit Raster, Fokus und Blitz statt Sperrbildschirm 9:41; „Vorher/Nachher“ wechselt, sobald Möbel kommen; Abspann lesbar; 35 → 30 s.
- `such3`: über dem Handy steht das Gesuchte (Sträuße, Torten, Möbel, Keramik) statt eines Ordners; Knopf „Suchen“; Lampe nicht mehr unter der Insel; Mann scharf; Anfang schneller, Websites länger zu sehen.
- `iphone3.js`: Kante unten links war aufgerissen (doppelter Punkt im Umriss).
- Tempo nachträglich ändern: `zeit(film, grund, [(von,bis,faktor)…])` in `fassung6/um2.py`, die Szenen bleiben unverändert.

### Ruckeln behoben (30.12., Davy: „warum hängen die Videos“)
Ursache: Coverr-Clips haben 25 echte Bilder je Sekunde, auf 60 gestreckt sind rund 60 % doppelt. `pruef.py` sieht das nicht, weil sich drumherum alles bewegt.
Ablauf für jeden fremden Clip: `dopp.py <ordner>` (Anteil Doppelbilder, Ziel 0 %) → `fluss.py <ordner>` (echte Zwischenbilder, Ordner mit `x` am Ende, unter 1 Minute je Clip) → im Film nur die `x`-Ordner nutzen.
`pack.sh` kürzt Haltephasen und packt abspielfreundlich (Spitze 14 Mbit/s, jede Sekunde ein Vollbild), `still.py` nennt Stellen, an denen das Bild fast steht.

## Fassung 7: Sprache und Sinn (30.12.)
Davy: „ob sprachlich und inhaltlich das alles Sinn ergibt“. Alle Filme mit 2,5 Bildern je Sekunde durchgelesen, als kenne man FOAV nicht.
- `feed2`: „Und du machst Betten machen“ (falsch) → „Und du kannst Betten machen“. „Du hast was Schönes: Dein Hotel.“, „Ein Film für alles.“, Reel/Story/Website/Lobby zeigen jetzt wirklich denselben Film. Kein zweiter Mond, kein Durchscheinen beim Szenenwechsel.
- `zeig2`: aus losen Wörtern (Tanz, Funken, Tempo …) werden Menschen: Tänzer, Schweißer, Surfer, Musiker, Laute, Leise, Goldschmiede, Handwerker, Mutige, Maler, dich.
- `regler2`: Eingabe „Hell, Sofa, Teppich“ passt zum Ergebnis (vorher „viel Holz“). Bildschirm im echten Format, Logo wechselt die Farbe genau an der Kreiskante, „Bauen.“ mit Punkt.
- `such3`: „Und jetzt?“ statt „Und du?“, „Suche…“ statt „Sucht…“, schnellerer Anfang.
- `nachts`: nachts sucht man „Café morgen offen“, Croissants gibt es Samstag 9 Uhr statt Freitag 19 Uhr, Blase nicht mehr abgeschnitten, Text unter dem Croissant mittig.
- `laden2`: „Wird geschnitten“ statt „Schneidet“.
- Nachgemessen (`pruef.py`, Spruenge muss leer sein): `such3` Handy dreht sich aus der Karte, `regler2` drei harte Übergänge geglättet (Text weg, Küche, Bad-Zoom). Nur geänderte Bilder neu gerendert und mit `trim`/`concat` eingesetzt.
- Verschickt: Friseur v3, FOAV v4, Website v6, Hotel v4, Rendering v4, Café v2. Noch ohne Ton, warten auf OK zu den Bildern.

## Fassung 8: Material (30.12.)
Davy: Friseur-Clips „evtl. nicht so passend“, Hotel-Website „schaut ja nicht aus wie eine Webseite“.
- `laden2`: Konditorei statt Friseur. Coverr: putting-frosting-on-cupcakes-7908, decorating-cupcakes-with-sprinkles-6323, decorating-cupcakes-with-frosting-9251, decorating-a-valentine-s-day-cake-2807 (dazu Standbilder aus weiteren Clips derselben Serie). „Foto 1–4“ stehen still, nur der Film bewegt sich.
- `feed2`: echte Website (`hotelweb/i.html`, durchsichtiger Kopf über dem laufenden Film), Fenster scrollt bis Zimmer und Spa.
- `zeig2`: „Töpfer“ (woman-making-pottery-3410) statt „Handwerker“ (war ein Autolackierer, nicht erkennbar).
