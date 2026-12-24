# Pogner's Restaurant & Kegelbahn · Verkaufsentwurf (Stand 24.12.2026)

Alte Website: https://pogners.de (WordPress, eigenes Theme „pogners“). Abgerufen am 24.12.2026 mit Firecrawl (8 Aufrufe).

## Quelle je Angabe
| Angabe | Quelle |
|---|---|
| Name „Pogner's Restaurant & Kegelbahn“, Pognerstraße 5, 81379 München, Tel. 089 45 21 42 58, info@pogners.de, Facebook | https://pogners.de/ (Fußbereich) |
| Inhaber Luis Antonio Da Silva Ferreira | https://pogners.de/impressum/ |
| Öffnungszeiten Di bis So 11 bis 23, feiertags 11 bis 23, Montag Ruhetag (außer feiertags), warme Küche 11 bis 22 | https://pogners.de/ (Fußbereich) |
| Schließzeiten 24.12., offen 25. bis 27.12., Urlaub 28.12. bis 07.01., ab 08.01. wieder da | https://pogners.de/ („Aktionen & Veranstaltungen“) |
| Leitspruch, Texte zu bayrischer, mediterraner und portugiesischer Küche | https://pogners.de/ („Über Uns“), leicht gekürzt |
| Mittagstisch, Frühstück am Wochenende und an Feiertagen, Cocktails, Nähe U3 Thalkirchen | Meta-Beschreibung von https://pogners.de/ |
| Kegelbahn: 15,00 € pro angefangene Stunde, Feste und Kindergeburtstage, Speisen und Getränke an der Bahn | https://pogners.de/kegelbahn/ |
| Feiern: Gastraum bis 70 Personen, Nebenraum 35 Personen, Anlässe, Menü auf Wunsch, Kegelbahn dazu buchbar | https://pogners.de/feste-feiern/ |
| „Garten“ | nur aus den Bildtiteln der Galerie („Pogners Garten“), https://pogners.de/galerie/ |

## Schwächen mit Beleg
1. Cookie-Fenster verdeckt am Handy die untere Hälfte des ersten Bildschirms (img/alt-handy.png, 360×800: Fenster ab ca. 400 px). Am Computer verdeckt es rund ein Drittel (img/alt-computer.png). Es duzt („deine Einwilligung“), die Seite siezt.
2. Logo am Handy rechts abgeschnitten: „Restaurant & Kegelbah“ (img/alt-handy.png).
3. Startseite beginnt mit „Aktionen & Veranstaltungen“, derzeit nur Schließzeiten auf drei Tafeln. Essen und Kegelbahn nicht im ersten Bildschirm (beide Screenshots).
4. Menüpunkt „Menü“ führt auf https://pogners.de/menu/speisen/mal-anders. Dort standen beim Abruf nur die Überschriften „SPEISEN“ und „MAL ANDERS...“, keine Gerichte, keine Preise. Andere Rubriken der Karte wurden nicht geprüft.
5. Kegelbahn-Preis und Platzzahlen stehen nur als Fließtext auf Unterseiten, ohne Link oder Knopf im Text.
6. Fußbereich jeder Seite: „Partner“ mit Links zu expedia.de und stadtrundfahrt.com.

## Offen / muss vom Betrieb kommen
- Fotos: Gastraum, Garten, Kegelbahn, Gerichte. Im Entwurf stehen 2 Platzhalter.
- Speisekarte mit Preisen (im Entwurf bewusst keine Gerichte).
- Reservierung: Die Kontaktseite (https://pogners.de/kontakt/) wurde nicht gelesen (Abruf-Grenze). Im Entwurf läuft „Tisch reservieren“ über Anruf und „Kegelbahn anfragen“ über E-Mail an info@pogners.de, Telefon steht daneben. Vor dem Gespräch prüfen, ob es dort ein Formular gibt.
- „Garten“ und der Leitspruch vom Inhaber bestätigen lassen.
- Impressum und Datenschutzerklärung für die fertige Website.
- Der „heute“-Status kennt nur die Schließzeiten vom 24.12.2026 bis 07.01.2027 und keine Feiertage (Montag an Feiertagen offen).

## Fotos von der alten Seite
Keine. pogners.de ist aus dieser Umgebung nicht direkt ladbar (Proxy 403), und Firecrawl liefert für Bilddateien keinen Screenshot. Die Galerie hat 14 Fotos (Gastraum, Garten), Adressen unter https://pogners.de/wp-content/uploads/2026/06/ (z. B. restaurant_gastraum.jpg, restaurant.jpg). Diese kann ein Gründer im Browser laden und statt der Platzhalter einsetzen.
Eigene Bilder im Ordner: img/alt-handy.png, img/alt-computer.png (Screenshots der alten Seite), img/neu-handy.png, img/neu-computer.png (Screenshots des Entwurfs, Uhr fest auf Sa 09.01.2027, damit „Jetzt geöffnet“ zu sehen ist). Die Kegel sind eine eigene SVG-Zeichnung.

## Schriften
Abril Fatface (Überschriften, Wirtshaus-Schild) und Karla (Text), beide SIL Open Font License, aus @fontsource, lokal unter fonts/.

## Aufbau (Überarbeitung 24.12.)
- Erster Bildschirm: Kegelbahn als Bühne (eigene SVG-Zeichnung, Blick die Bahn entlang). Kugel rollt beim Laden an. Beim Scrollen fährt die Kamera die Bahn entlang (Abschnitt 230svh, klebend), bei 80 % fallen alle neun Kegel, „Alle Neune.“ mit Preis erscheint. Bei `prefers-reduced-motion` steht die Szene still und ist einen Bildschirm hoch.
- Zwei Welten: Wirtshaus (Papier, Ochsenblut) und Portugal (ganzer Abschnitt auf Azulejo-Kachelgrund, Text auf einem „Teller“).
- „für die Pause in Thalkirchen“ und „zum Essen oder einfach so“ sind Werbezeilen von uns, keine Angaben des Lokals.
