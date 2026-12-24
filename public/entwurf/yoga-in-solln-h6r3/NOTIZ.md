# NOTIZ: Yoga in Solln (Mobile Yogaschule München, Gabriele Metz)

Stand der Recherche: 24.12.2026. Alte Website: https://www.yoga-muenchen-mobil.de/ (IONOS MyWebsite).

## Quelle je Angabe
| Angabe | Quelle |
| --- | --- |
| Name „Yoga in Solln“, „Mobile Yogaschule München“, Gabriele Metz | Startseite, Fußzeile; /kontakt/ |
| Yogaraum der Caritas, Herterichstr. 58, 81479 München-Solln | Startseite („Ort“, „Kursort“) |
| Mobil 0178-38 32 752, Telefon 089-51 66 87 66, mobile.yogaschule@gmx.de | Fußzeile aller Seiten; /kontakt/ |
| „Bitte vorher anmelden unter: 0178-38 32 752“, „Einstieg jederzeit möglich“ | /kursdaten/ |
| „in kleinen Gruppen“ | Meta-Beschreibung der Startseite |
| Kursplan (7 Kurse, Mo bis Do, 18 bis 19.30 und 20 bis 21.30 Uhr, Starttermine 11. bis 18.1.2027, Dienstag online im Livestream) | Startseite, Abschnitt „YOGA für GEÜBTE“; /kursdaten/ |
| Ausfalltage 29.3., 30.3., 31.3., 1.4.2027 und letzte Termine (für die Anzeige „Nächste Stunde“) | /kursdaten/ |
| Kostenlose Probestunde Mo., 11.1.2027 (Anfängerkurs) | Startseite; /kursdaten/ |
| Voraussetzung Kurse für Geübte, Streifenkarte bei unregelmäßiger Teilnahme | Startseite |
| Workshops in den Weihnachtsferien (28.12., 29.12., 30.12., 4.1., 5.1., je 18 bis 19.30 Uhr, 18 €) | Startseite |
| Alle Preise (Kursblöcke 72/144/216 €, Streifenkarten 80/160 €, Einzelstunde 20 €, Probestunde Quereinsteiger 18 €, Studenten 20 %, Personal Yoga 60/50/80/105 €), „Gültig ab September 2025“ | /preise/ |
| Dipl. Soziologin, Yogalehrerin, Sivananda Tradition, 16 Jahre in Sivananda Yogazentren, davon 8 Jahre als Swami, 30 Jahre Yogapraxis, Zitat „Bereits in meiner ersten Yogastunde …“ | /über/ |
| Stimme „Christiane“ | /kursdaten/ („Das sagt Christiane“), wörtlich, am Ende „Namasté.“ weggelassen |
| Stimme „Nicola“ | /kontakt/ („Das sagt Nicola“), zweiter und dritter Satz wörtlich |
| Texte „eingerostet“, „abschalten“, „Ausgleich zum stressigen Alltag“, „beweglicher“, „tiefe, bewusste Atmung“, „in Ihre Mitte“ | Startseite, von „du“ auf „Sie“ umgestellt |

Nicht übernommen: Privatadresse (Sollner Str. 10, steht auf der alten Seite als „Privat & Büro“), Öffnungszeiten (es gibt keine sichtbaren), Plattform des Onlineunterrichts (Text auf /preise/ bricht nach „via“ ab).

## Schwächen der alten Seite mit Beleg
1. Liste im ersten Bildschirm am Handy nach rechts gerückt, linke Hälfte leer. Beleg: `img/alt-handy.png`; Quelltext Startseite `<ul style="margin-left: 200px;">`.
2. Mobilnummer im ersten Bildschirm nur als Text ohne `tel:`-Link (Quelltext Zeile mit „Yogaraum: Herterichstr. 58 | München-Solln | 0178-3832752“). Knopf „Kursdaten“ hat `href="https://www.yoga-muenchen-mobil.de/"`, führt also auf die Startseite. Hinweis: Der Baukasten hat laut Quelltext eine eigene Leiste „Anrufen | E-Mail“ (wählt die Festnetznummer); im Screenshot des ersten Bildschirms ist sie nicht zu sehen. Deshalb im Vergleich nur „in dieser Zeile nicht antippbar“ behauptet.
3. /kursdaten/: Überschrift „Kursdaten 2026“ über Terminen 2027. Donnerstagskurse mit Termin „02.02.27“ (ist ein Dienstag, gemeint wohl 04.02.). „Kursgebühr: 216 €“ neben dem ersten Viererblock, laut /preise/ kostet ein Block 72 €, 216 € sind drei Blöcke. Mittwoch 20 Uhr Hatha trägt die Kürzel „Mi YY“ des Yin-Kurses.
4. Meta-Beschreibung Startseite „Herbst 2026“, /kursdaten/ „ab Sepember 2026“ (Tippfehler). Startseite mit 4 `<h1>`. Gesperrte Überschriften („K U R S G E B Ü H R E N“, „K O N T A K T“). Alle 10 Bilder der Startseite mit `alt=""`.
5. Baukasten: `generator: IONOS MyWebsite`, Vorlage `templates/2001`. Fuß mit „Druckversion | Sitemap“, „Webansicht / Mobile-Ansicht“, „Logout | Seite bearbeiten“. 12 Menüpunkte, am Computer zweizeilig (`img/alt-computer.png`). Viewport `maximum-scale=1` (Zoomen gesperrt). Inhalt am Computer in einer festen Spalte von 920 px.
6. Nicht im Vergleich verwendet, aber prüfenswert: In den Metadaten stehen Öffnungszeiten täglich 10 bzw. 11 bis 17 Uhr, die Kurse sind abends. Externe Abrufe (use.fontawesome.com, cloud.ccm19.de, cdn.website-start.de). E-Mail bei gmx statt eigener Domain.

## Offen / müsste vom Betrieb kommen
- Fotos: Porträt Gabriele Metz, Yogaraum (im Entwurf 1 Platzhalter).
- Ansprache: Der Entwurf duzt wie die alte Seite (Überarbeitung vom 24.12.). Der Vergleich für die Inhaberin bleibt beim „Sie“.
- Ob Logo (Schriftzug „YOGA in Solln“ mit Om, orange Aquarell) weiter verwendet werden soll. Der Entwurf nimmt nur die Farbe Orange auf.
- Inhalte der Unterseiten Meditation, Yoga Workshops, Yoga Mobil, Kurs Infos, Impulse, Anfahrt wurden nicht gelesen (Abruf-Grenze) und fehlen im Entwurf.
- Kursplan nach dem 12.4.2027: unbekannt. Die Anzeige „Nächste Stunde“ hört dann von selbst auf.
- Impressum, Datenschutz, AGB liefert der Betrieb.
- Formular für Anmeldung: im Entwurf nur E-Mail-Link und Telefon.

## Fotos
Von der alten Seite stammen keine Fotos. Die Bilder ließen sich aus dieser Sitzung nicht laden (Host gesperrt). Der Entwurf arbeitet mit Schrift, Flächen und einer gezeichneten Sonne. `img/alt-handy.png` und `img/alt-computer.png` sind Screenshots der alten Seite vom 24.12.2026, `img/neu-handy.png` und `img/neu-computer.png` Screenshots des Entwurfs.

## Überarbeitung (24.12., zweite Fassung)
- Erster Bildschirm: Abendhimmel über die ganze Fläche (Abendblau, Violett, Pfirsich, Safran), Sonne groß und mittig am Horizont, atmet weiter („einatmen / ausatmen“). Beim Scrollen sinkt die Sonne hinter den Hügel, der Himmel wird dunkel und Sterne erscheinen (nur transform und opacity, per requestAnimationFrame). Kein cremefarbener Kopf mehr.
- Schrift: Fraunces bleibt für Überschriften, Fließschrift jetzt Karla (variabel, selbst gehostet). Hanken Grotesk entfernt, auch im Vergleich.
- Kursplan als Wochenleiste Mo bis So: am Handy sieben Tasten mit Punkten je Kurs, Tippen zeigt den Tag; am Computer ein Stundenplan mit vier breiten Kurstagen und drei schmalen freien Tagen. „Freitag bis Sonntag: kein fester Kurs“ folgt aus /kursdaten/ (dort stehen nur Mo bis Do).
- Abschnitte verschieden: Kursplan Abendbraun, Probestunde als nachtblaue Karte, „Über mich“ nachtblau in Ich-Form (ihre eigenen Sätze), Stimmen als große Zitate ohne Karten, Kontakt in Safran.
- Die feste Handy-Leiste (Anrufen, Route) erscheint erst nach dem ersten Bildschirm.

## Prüfung (nach der Überarbeitung, 2 weitere Runden)
- 390 px: scrollWidth 390 = innerWidth, kein seitlicher Überlauf (index und vergleich). 1440 px ebenso.
- Erster Bildschirm am Handy genau 844 px hoch, Text, Knopf, Nummer und Sonne ohne Überlappung.
- Keine kaputten Bilder, keine externen Abrufe, Schrift im Entwurf ab 16 px (nur das FOAV-Band 14 px).
- Scroll-Zustand geprüft (Sonne halb gesunken, Himmel dunkler) bei 390 und 1440.
- Verbessert: eckiger Lichtschein um die Sonne (box-shadow durch Verlaufskreis ersetzt), erster Bildschirm am Handy war 31 px zu hoch.
- Schriften: Fraunces (variabel) und Karla (variabel), selbst gehostet unter `fonts/`.
