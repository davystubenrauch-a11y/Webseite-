# Pension Prinz, München-Solln · Notiz zum Entwurf (Stand 24.12.2026)

Alte Website: http://www.pensionprinz.de/ (gefunden per Suche, heute neu gelesen). Betrieb besteht laut Website; Einträge bei Booking, Tripadvisor und HolidayCheck erscheinen in der Suche (nicht gelesen, nichts daraus übernommen).

## Quelle je Angabe
| Angabe | Quelle |
|---|---|
| Name, Inhaberin Bianka Prinz-Jasny, Anschrift, Telefon 089 79078123, Fax 089 79078125, Handy 0171 3819923 | Fußzeile jeder Seite und http://www.pensionprinz.de/kontakt?lang=de |
| E-Mail pensionprinz@googlemail.com | http://www.pensionprinz.de/kontakt?lang=de |
| „das kleinste, romantische Luxushotel in München“, „unter Freunden“, Text „Lebenstraum“ | http://www.pensionprinz.de/ |
| Zwei Doppelzimmer mit eigenem Bad, Studio im Dach, Doppelzimmer im I. OG mit Balkon, Schlafcouch, Flachbildschirme, Internetanschluss, Lage (S-Bahn 3 Gehminuten, Isar, Tierpark, Golfplatz Thalkirchen, Messe, Innenstadt) | http://www.pensionprinz.de/pension?lang=de |
| Preise (ab 136 € pro Zimmer und Nacht für 2 Personen inkl. Frühstück, Kinder ab 6 Jahre 40 €), Inbegriffenes, keine Tiere, Kreditkarten, Anreise 16 bis 22 Uhr, Check-out 11 Uhr, Stornierung | http://www.pensionprinz.de/zimmer?lang=de |
| Frühstück mit arabischen Spezialitäten (Full, Karkadeh), selbst gemachte Marmeladen | http://www.pensionprinz.de/kueche?lang=de |

Nichts erfunden: keine Bewertungen, Sterne, Öffnungszeiten, Frühstückszeiten oder Zimmergrößen. Die Überschriften („Zwei Zimmer. Ein Haus unter Freunden.“ usw.) sind neu formuliert, die Fakten darin stammen von der alten Seite. Im Zitat „Lebenstraum“ wurde nur „Coffe“ zu „Coffee“ und die Zeichensetzung leicht geglättet.

## Schwächen der alten Seite (mit Beleg)
1. Nicht für Handys gebaut: im Quelltext fehlt `<meta name="viewport">`, das Layout ist 910 px breit (alt-computer.png: Kasten von x=505 bis 1415 bei 1920 px). Am Handy wird alles verkleinert, Text nur wenige Pixel groß (img/alt-handy.png).
2. Kein antippbarer Kontakt: Telefonnummern sind reiner Text in der Fußzeile (kein `tel:`-Link), kein Formular, kein Anfrage-Knopf. E-Mail nur auf „Kontakt“ und nur per JavaScript eingesetzt (`<noscript>We're sorry, but Javascript must be enabled…`).
3. Widersprüchliche Preise: Seite „Zimmer“ zeigt „ab € 136,00“ und „€ 40,00“ für Kinder; die Meta-Beschreibung derselben Seite lautet „… kosten für zwei Personen 90,-€ inkl. Frühstücksbuffet. Kinder 30,-€ pro Nacht“. Meta-Beschreibung „Küche“ nennt „(nach Absprache) auch ein Abendessen nach Jahreszeit“, auf der Seite steht davon nichts.
4. http statt https: Adresse, alle internen Links und `rel="canonical"` beginnen mit `http://`. Ob https technisch erreichbar wäre, konnte ich von hier nicht testen (Host für direkte Abrufe gesperrt); die Suche liefert nur http-Adressen.
5. Startseite ohne das Wichtigste: Zimmerzahl, Preis, Anreisezeiten stehen erst auf „Pension“ und „Zimmer“; Fotos nur 240 bzw. 305 px breit.
6. Alte Technik: XHTML, eigene Stylesheets `ie.css` und `ie6.css` für Internet Explorer, zwei `<h1>` je Seite, `meta keywords`.
7. Nur für das Gespräch, nicht im Vergleich genannt: Tippfehler („stillvolle Ambiente“, „Sparziergänge“, „Coffe Shop“, „Verkehrsbindung“).

## Offen / muss vom Betrieb kommen
- Welcher Preis gilt heute (136 €/40 € oder anderes)? Sind die Texte noch aktuell („seit 30 Jahren in München“)?
- Fotos in Originalgröße. Die Fotos im Entwurf sind aus Bildschirmfotos der alten Seite ausgeschnitten (nur etwa 200 bis 305 px breit, doppelt vergrößert), deshalb klein und leicht unscharf. Der Host war für direkten Download gesperrt.
- Zuordnung der Fotos zu den Zimmern prüfen: „Sitzgruppe“ (Dachschräge) habe ich dem Studio zugeordnet, „Doppelbett“ dem Zimmer im I. OG. Die alte Seite sagt das nicht ausdrücklich.
- Schreibweise der Straße: Website „Ascholdingerstr. 1 c“, Hausschild auf dem Foto „Ascholdinger Str.“; im Entwurf „Ascholdinger Str. 1 c“.
- Impressum der alten Seite nicht gelesen (Abruf-Limit); Impressum, Datenschutz, ggf. AGB fehlen im Entwurf. Seite „Impressum“ existiert: http://www.pensionprinz.de/impressum?lang=de
- Gibt es eine englische Fassung (Adressen enden auf `?lang=de`)? Nicht geprüft. Dann wäre Premium (Deutsch/Englisch) ein Thema.
- Formular erzeugt nur eine fertige E-Mail (mailto). Ein echtes Formular mit Versand käme beim Bau dazu.
- Das Logo ist nicht nachgebaut, nur als Schriftzug angedeutet (Weinrot, „Prinz“ kursiv). Original-Logo vom Betrieb erbitten.

## Fotos von der alten Seite (alle aus Bildschirmfotos von pensionprinz.de ausgeschnitten)
eingang.webp, couch.webp (Startseite) · bett-seite.webp, bad.webp, garten.webp, studio.webp, doppelbett.webp (Seite Pension) · sitzecke.webp (Seite Zimmer) · hausnummer.webp (Seite Kontakt) · kueche.webp (Seite Küche). (couch, bett-seite, sitzecke wurden nicht verwendet und wieder gelöscht.) Keine KI-Bilder, keine Stockfotos.
alt-handy.png, alt-computer.png: Bildschirmfotos der alten Startseite (Firecrawl, 24.12.2026). neu-handy.png, neu-computer.png: Entwurf (Aufruf mit `?band=0` blendet das Entwurfs-Band aus).

## Überarbeitung (24.12., zweite Fassung)
- Erster Bildschirm ist jetzt die Hauswand in Ockergelb: gezeichnetes Sprossenfenster mit grünen Fensterläden, die sich beim Laden öffnen (nur transform, bei „weniger Bewegung“ stehen sie offen), darin das Foto vom Eingang, darunter Blumenkasten. Überschrift, Knopf und Preis sitzen auf einem weißen Hausschild mit gezeichneter blauer Hausnummer 1c (nach dem echten Schild auf dem Kontakt-Foto).
- Schriften: Playfair Display (Überschriften, „Prinz“ kursiv) und Source Sans 3 (Text), beide selbst gehostet. Fraunces und Figtree entfernt, auch im Vergleich.
- Fotos nur noch klein: Fenster 190 px (Handy) bzw. 250 px (Computer), Abzüge höchstens 150 bis 270 px breit.
- Abschnitte verschieden aufgebaut, ganze Farbflächen: Tagesleiste und Lage in Fensterladen-Grün, Preise in Weinrot, Frühstück in hellem Ocker, Anfrage wieder an der Hauswand mit Formular als Schild. Zimmer mit großen Ziffern statt Bild-Text-Wechsel.

## Prüfung
Nach der Überarbeitung erneut zwei Runden bei 390 und 1440 px: kein seitlicher Überlauf (scrollWidth 390 bzw. 1440), keine kaputten Bilder, keine Konsolenfehler. Kleiner als 16 px sind nur Entwurfs-Band, „Pension“ im Schriftzug und die Zeile auf der gezeichneten Hausnummer. Geändert zwischen den Runden: Überschrift im Schild einzeilig, Schild kompakter (Knopf im ersten Bildschirm), Beschriftung der Tagesleiste zweizeilig, Küchenfoto zum Frühstück getauscht.

Erste Fassung: Drei Runden mit Playwright bei 390 und 1440 px. Kein seitlicher Überlauf (scrollWidth 390 bei 390 px, 1440 bei 1440 px), keine kaputten Bilder, keine Konsolenfehler, Schrift überall mindestens 16 px außer Entwurfs-Band (13 px) und dem Wort „Pension“ im Schriftzug. Geändert nach Runde 1 und 2: kleine Schriften angehoben, Trennung „S-Bahn“ verhindert, Überschrift am Computer verkleinert, Gartenfoto in die Adress-Spalte gesetzt, Zeile über der Überschrift einzeilig, Kamera-Kerbe im Vergleich entfernt.

## Nachbesserung Computer-Ansicht (ab 1300 px Breite)
Die Hauswand ist als Zeichnung gefüllt: Fenster mit Läden und Blumenkasten größer (330 px), das Foto bleibt klein im rechten Flügel hinter den Sprossen (152 px breit), links ein gezeichneter Vorhang, oben spiegelt die Scheibe. Dazu am linken Rand ein zweites, geschlossenes Fenster (angeschnitten), rechts eine Wandlaterne, unten eine Sockelkante. Fenster und Schild stehen senkrecht mittig. Handy und Breiten unter 1300 px unverändert. Geprüft bei 1440 und 390: kein Überlauf, keine kaputten Bilder.
