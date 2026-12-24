# Elektro Kilger, Pullach: Notiz zum Entwurf (Stand 24.12.2026)

Alte Website: https://www.elektrokilger.de (Jimdo Creator). Geprüft am 24.12.2026 mit Firecrawl (7 Abrufe).

## Quelle je Angabe
| Angabe | Quelle |
|---|---|
| Name „Elektro Kilger“, „Elektrofachgeschäft seit 1929“, Gründer Heinrich Kilger | https://www.elektrokilger.de/ (Startseite) |
| Inhaber Alexander Pablitschko seit 1. Januar 2022 | Startseite, Impressum https://www.elektrokilger.de/about/ |
| Firma „Elektro Heinrich Kilger e. K.“, Schubertstraße 2, 82049 Pullach im Isartal | Impressum |
| Telefon 089 7930180, Fax 089 7937201, E-Mail elektro-kilger@t-online.de | Startseite (Fußzeile), Impressum |
| Öffnungszeiten Mo bis Fr 9:00 bis 12:30 und 14:30 bis 18:00, Sa 9:00 bis 12:30 | Startseite |
| Betriebsurlaub 31.12.2026 bis einschließlich 06.01.2027, ab 07.01.2027 wieder da | Startseite (aktueller Hinweis) |
| Leistungen: Verkauf Haushaltsgroß- und Kleingeräte; Fachhandel Miele, Liebherr, Loewe, Panasonic; Reparatur Elektrokleingeräte; Verkauf und Reparatur SAT- und Kabelfernsehanlagen; Fachberatung; Meisterbetrieb | Startseite („Unser Angebot“) |
| Service: Beratung (auch zu Hause), Lieferservice, Montage, Entsorgung Altgerät und Verpackung, Gerätecheck, Leihgeräte, Reparatur in der Meisterwerkstatt (auch nicht bei Kilger gekaufte Geräte, „Versprochen“) | https://www.elektrokilger.de/unser-service-für-sie/ |
| Weitere Marken Sonos, Canton, JBL, ADVANTouch, Braun, Kathrein; TV/HiFi, SAT-Planung und Vermietung, Leuchten, Staubsauger; Schulen und Büros, Displays ADVANTouch, DGUV V3, DGUV Information 202-021 | https://www.elektrokilger.de/über-uns/ |

Formulierungen im Entwurf sind gekürzte Fassungen der Originaltexte. Nichts hinzugefügt: keine Bewertungen, keine Preise, keine Zahlen, keine Teamangaben.

## Schwächen der alten Seite (mit Beleg)
1. Am Handy füllt das rote Menü (10 Punkte) den ersten Bildschirm, Inhalt beginnt darunter. Beleg: `img/alt-handy.png` (360 x 800).
2. Menüpunkt „Neue Seite“; die Seite https://www.elektrokilger.de/neue-seite/ ist leer (Abruf lieferte keinen Inhalt außer der Seitenleiste).
3. Seitentitel leer: im Quelltext `<title> -  </title>`. Meta-Beschreibung ist eine Stichwortliste („Miele, Loewe, Sonos Fachhandel München Pullach, LED Leuchtmittel |Miele Zubehör …“).
4. Telefonnummer nicht antippbar: im Quelltext der Startseite kein `tel:`- und kein `mailto:`-Link; Nummer steht als „0049-89-7930180“ am Seitenende, Öffnungszeiten ebenfalls erst am Ende.
5. Logo-Zusatz am Handy rechts abgeschnitten („Kompetenz im Münchener S“), Begrüßung als Laufschrift, nur ausschnittweise lesbar. Beleg: `img/alt-handy.png`.
6. Stärkste Aussagen (Reparatur fremder Geräte, Leihgeräte, Beratung zu Hause) nur auf der Unterseite „Unser Service für Sie“.
Außerdem gesehen, nicht im Vergleich verwendet: Baukasten Jimdo Creator (Meta `generator`), keine eigenen Fotos auf der Startseite, zwei Schreibweisen (Logo „SP: Elektro Kilger“, Text „Elektro Kilger“), og:url zeigt auf http.

## Fotos
Keine Fotos von der alten Seite übernommen. Die Startseite enthält nur zwei fremde Logos (Händlerbund, Zentek), die nicht verwendet wurden. Der Entwurf arbeitet mit Schrift, Flächen und einem gezeichneten „Typenschild“ (CSS). Ein Platzhalter: „Hier: Ihr Foto vom Geschäft in der Schubertstraße“.
`img/alt-handy.png`, `img/alt-computer.png`: Screenshots der alten Seite vom 24.12.2026. `img/neu-handy.png`, `img/neu-computer.png`: Screenshots des Entwurfs, Uhrzeit dafür auf Dienstag, 15.12.2026, 10:10 Uhr gestellt, damit die Lampe „Jetzt geöffnet“ zeigt.

## Offen / müsste vom Betrieb kommen
- Fotos: Geschäft außen, Verkaufsraum, Werkstatt, Inhaber.
- Bestätigung der Markenliste (Startseite nennt Miele, Liebherr, Loewe, Panasonic; „Über uns“ nennt weitere, evtl. älterer Stand). Markennamen stehen nur als Text, ohne Logos.
- „SP: Elektro Kilger“ (ServicePartner) im Logo: soll das bleiben? Im Entwurf nur „Elektro Kilger“.
- Öffnungs-Lampe: kennt feste Feiertage (1.1., 6.1., 1.5., 15.8., 3.10., 1.11., 24. bis 26.12., 31.12.) und den Betriebsurlaub bis 06.01.2027; an diesen Tagen zeigt sie „bitte vorher anrufen“ statt offen oder zu. Bewegliche Feiertage (Ostern, Pfingsten, Fronleichnam usw.) fehlen noch. Ob am 24.12. geöffnet ist, steht nicht auf der Website.
- Impressum, Datenschutz, Batterieentsorgung verlinken im Entwurf auf die heutigen Seiten bei elektrokilger.de; für die fertige Website liefert der Betrieb die Texte.
- Unterseiten der alten Seite, die nicht gelesen wurden: Kontakt, So finden Sie zu uns, Prüfvorschriften, Hekatron Rauchmelder, Kochrezepte by Miele, AGB/Widerruf (Jimdo-Shop-Seiten).
- Jimdo-Shop: Die Seite hat AGB und Widerrufsseiten; ob noch online verkauft wird, ist unklar.

## Prüfung
Playwright, 2 Runden. 390 px: scrollWidth 390 = innerWidth (kein seitlicher Überlauf), auch vergleich.html. Keine Bilder mit naturalWidth 0. Keine Schrift unter 16 px. Runde 1 gefunden und behoben: Knopf am Computer unter dem ersten Bildschirm (Überschrift verkleinert), Öffnungszeiten am Handy unschön umbrochen (zwei Zeilen je Tag), Einzug im Typenschild.
