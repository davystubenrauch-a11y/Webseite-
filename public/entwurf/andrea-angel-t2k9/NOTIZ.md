# Notiz: Verkaufsentwurf Andrea Angel (Stand 24.12.2026)

Betrieb: Andrea Angel, staatlich anerkannte Physiotherapeutin und Heilpraktikerin, Littmannstraße 9, 81477 München-Solln.
Heutige Website: https://www.andrea-angel.de/ (erreichbar, https, Status 200).

## Quelle je Angabe
- Name, Berufsbezeichnung, Begrüßungstext, „zwei Gründe“: https://www.andrea-angel.de/
- „Privatpraxis in München-Solln“: nur in der Meta-Beschreibung der Seite (Quelltext), nicht im sichtbaren Text.
- Lebenslauf 1981 bis 1997, „seit 1987 bin ich bestrebt …“, Fortbildungen: https://www.andrea-angel.de/person/
- „Seit 1985 staatlich anerkannt“, „seit 1998 … Behandlungskonzept“, Anamnese/Befund/individuelle Behandlung, Zitat „Seit 2007 behandle ich alleine …“, 14 Praxisfotos: https://www.andrea-angel.de/praxis/
- 20 Therapien (Wortlaut übernommen): https://www.andrea-angel.de/therapien/
- 17 Anwendungsgebiete samt Einleitungssatz (Wortlaut übernommen): https://www.andrea-angel.de/anwendungsgebiete/
- Anschrift, Telefon 089 / 60 80 77 27, Fax 089 / 60 80 77 26, kontakt@andrea-angel.de, Buslinie 134 Haltestelle Eberlestraße: https://www.andrea-angel.de/kontakt/
- Nicht gelesen (Firecrawl-Grenze): Impressum, Datenschutz, Partner / Therapeuten, die 11 Einzelseiten der Therapien.

## Schwächen der heutigen Seite (mit Beleg)
1. Erster Handy-Bildschirm ohne Telefon, Adresse, Knopf: `img/alt-handy.png`. Kontakt nur über das Menü.
2. Telefonnummer auf /kontakt/ ist reiner Text, die E-Mail dagegen ein Link (Markdown-Abzug der Seite). Im Roh-HTML nicht gegengeprüft, weil nur der Markdown-Abzug vorlag.
3. Kopfbild „Herz aus Händen“ statt Person oder Praxis; Engel-Grafik liegt am Handy hinter dem Fließtext: `img/alt-handy.png`.
4. Porträt nur auf /person/ als schmaler Streifen; der Satz „Seit 2007 behandle ich alleine“ nur auf /praxis/.
5. 20 Therapien als reine Liste; 14 Praxisfotos nur als Vorschaubilder (rund 86 px breit im 1920er-Screenshot), groß erst per Lightbox.
6. Quelltext: `<html lang="en">` bei deutscher Seite; identische Meta-Beschreibung auf allen 6 gelesenen Seiten („Wir sind Ihr Spezialist … In unserer Privatpraxis“), obwohl sie allein behandelt; Meta-Keywords; Tippfehler „Für einen Behandlung“.
7. Keine Sprechzeiten auf Start-, Praxis- und Kontaktseite.

Der Befund vom November stimmt nur noch teilweise: Die Seite ist inzwischen fürs Handy angepasst (Viewport, Menü-Knopf), die Schrift ist am Handy gut lesbar. „Winzige Schrift“ gilt nicht mehr. Der Clipart-Engel und der fehlende Termin-/Anruf-Knopf gelten weiter. Das steht so auch ehrlich in vergleich.html („Vorweg, was gut ist“).

## Offen / muss vom Betrieb kommen
- Sprechzeiten, Ablauf der Terminvergabe, Kosten und Abrechnung (Privatpraxis: Selbstzahler, private Kassen?).
- Praxisfotos in voller Größe, aktuelles Porträt in guter Auflösung.
- Heilmittelwerbegesetz: Die Liste der Anwendungsgebiete (u. a. Schreikinder, psychische Erkrankungen, Verdauungsprobleme, Lernprobleme) ist wörtlich von ihrer Seite übernommen, aber rechtlich heikel. Vor einer echten Veröffentlichung prüfen lassen und von ihr freigeben lassen. Im Entwurf wurden bewusst weggelassen: „damit es Ihnen bald wieder besser geht“, „erfolgreiche Therapie“, „Selbstheilungskräfte“.
- „hnc®“ ist eine eingetragene Marke Dritter; Schreibweise mit ® beibehalten.
- Der Knopf „Termin anfragen“ startet einen Anruf. Ob sie lieber ein Formular oder Online-Buchung will, klären.
- Der feine rote Ring um das Porträt ist eine leise Anspielung auf ihren Namen und ihr Engel-Logo. Falls unerwünscht: in index.html das `<svg>` in `.bild` entfernen.
- Impressum und Datenschutz verlinken im Entwurf auf ihre heutige Seite.

## Fotos
- `img/portrait.webp`: Ausschnitt aus dem Firecrawl-Screenshot von https://www.andrea-angel.de/person/ (Kopfbild), 188 × 198 px, auf das Doppelte vergrößert. Nur klein einsetzbar. Die Bilddateien selbst ließen sich nicht laden (Host im Container gesperrt).
- `img/alt-handy.png`, `img/alt-computer.png`: Firecrawl-Screenshots der heutigen Startseite vom 24.12.2026.
- `img/neu-handy.png`, `img/neu-computer.png`: Playwright-Screenshots des Entwurfs.
- Praxisfotos: keine übernommen (nur 86-px-Vorschauen vorhanden), dafür 2 Platzhalter.

## Gestaltung (Fassung 2, nach Rückmeldung „zu ähnlich wie die anderen Entwürfe“)
- Farben: Leinenweiß, helles Salbeigrün, Tannengrün als Schrift- und Knopffarbe. Ihr Rot nur winzig: Ring um das Porträt, Punkt am Namen, Punkt am Zitat, letzter Punkt im Berufsweg.
- Erster Bildschirm mittig und still: Porträt im Ring, Überschrift, ein Satz, ein Knopf, Telefon und Adresse. Die Leiste „Anrufen / Route“ erscheint am Handy erst nach dem ersten Bildschirm.
- Wow-Moment: der feine rote Ring zeichnet sich einmal um das Porträt (stroke-dashoffset, 2,2 s; das ist die einzige Animation, die nicht auf transform/opacity läuft, ausdrücklich so gewünscht). Bei „weniger Bewegung“ steht er sofort.
- Abschnitte in verschiedenen Rastern: zwei Hälften mit „oder“, Titel links und Zeilen rechts, dunkles Zitatband, dreispaltige Liste, Kasten, Berufsweg als Linie (am Handy senkrecht, ab 1240 px quer), ungleiche Fotoflächen, dunkler Kontaktblock.
- Das Porträt (188 px Quelle) wird mit 176 bis 204 px gezeigt und ist auf scharfen Bildschirmen leicht weich. Ein besseres Foto muss von ihr kommen.

## Schriften
Newsreader (Überschriften) und Mulish (Text), beide SIL Open Font License, selbst gehostet unter `fonts/`, aus `@fontsource-variable`. `albert-sans` nutzt nur noch vergleich.html.

## Prüfung
- 390 px: `scrollWidth` 390 = `innerWidth` 390 bei index und vergleich, kein Überlauf. 1440 px ebenso.
- Keine kaputten Bilder, keine fehlgeschlagenen Abrufe, keine Konsolenfehler.
- Kleinste Schrift 16 px (Ausnahme: Entwurfs-Band 14 px).
- Fassung 2 wieder in zwei Runden geprüft. Behoben: Berufsweg quer war bei 1440 px zu eng (jetzt breiter, erst ab 1240 px quer), „München-Solln“ brach in der Überschrift um, Satz unter der Überschrift brach unschön.
- Nicht nach der FOAV-Regel „erst 3 Konzepte“ gebaut, weil der Auftrag ein Konzept verlangt hat.
