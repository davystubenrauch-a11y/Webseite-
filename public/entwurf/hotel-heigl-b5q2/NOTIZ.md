# Hotel Heigl, München-Solln: Notiz zum Entwurf (Stand 24.12.2026)

Alte Website: https://www.hotelheigl.de/ (Gestaltung laut Impressum: Karin Nobs Internet + Konzept + Design; Buchung über DIRS21 / TourOnline AG).

Ehrliche Einordnung: Die alte Seite ist nicht kaputt. Sie ist per https erreichbar, passt sich dem Handy an, hat DE/EN, Online-Buchung und gepflegte Inhalte (Copyright 2026, Familiengeschichte bis 2024). Der Entwurf verbessert ersten Eindruck, Ordnung und Auffindbarkeit. Das Verkaufsargument ist hier schwächer als bei wirklich veralteten Seiten.

## Quelle je Angabe
| Angabe | Quelle |
| --- | --- |
| Name, Anschrift Bleibtreustraße 15, 81479 München, Tel. +49 89 74 98 370, info@hotelheigl.de | Startseite, /de_kontakt-anfahrt-hotel-heigl.htm, /de_impressum.htm |
| Inhaberin Katharina Jarosch | /de_impressum.htm |
| Rezeption Mo bis Do 06:00 bis 20:00, Fr 06:00 bis 18:00, Wochenende und Feiertage 07:00 bis 12:00, spätere Anreise möglich, Gruß „Ihre Familie Jarosch“ | Startseite |
| Zimmerkategorien und Preise (ab 60 / 70 / 85 / 110 / 115 / 135 EUR, pro Zimmer und Nacht, ohne Frühstück, ausgenommen Messe/Oktoberfest) | /de_zimmer-hotelheigl.htm |
| Ausstattung: Flachbildfernseher, Safe, Telefon, Haartrockner, WLAN, Getränke; privates Bad, Lift, Tiefgarage gegen Aufpreis | /de_zimmer-hotelheigl.htm und Startseite |
| Frühstück: Zirbelstube mit Kachelofen, Wintergarten, Obstsalat, Marmelade aus Manufaktur im Schwarzwald, Semmeln, Kaffeespezialitäten, Eier von freilaufenden Hühnern; Mo 08:00 bis 10:00, Di bis Fr 06:00 bis 09:00, Wochenende/Feiertage nur zur Hochsaison; 15 EUR Hausgäste, 20 EUR Besucher nach Absprache | /de_fruehstueck-hotel-heigl.htm |
| Klafs-Sauna, nur nach Voranmeldung, 15 EUR pro Person/Tag | Startseite |
| Sauna seit 2015; 1964 Bau, 1967 Eröffnung, 1975 Umbau, 1989 Übernahme durch Michael und Rosi Heigl, 2018 Einstieg Katharina Jarosch, 2024 Übernahme in 4. Generation; 38 Zimmer; 8 km vom Marienplatz; „keine Hotelkette“, langjährige Mitarbeiter, „Fehler und Kritik sind bei uns erlaubt“; Ahnengalerie über mehrere Stockwerke | /de_familiengeschichte.htm |
| Ruhige Lage, gute Anbindung ans Stadtzentrum; Geschäfts- und Urlaubsreisende, Oktoberfest | Startseite |

Weggelassen (bewusst): Geburten und Hochzeiten aus der Familienchronik, Familienfoto mit Kindern, Faxnummer.

## Schwächen der alten Seite mit Beleg
1. Erster Bildschirm am Handy zeigt Frauenkirche vor Alpen und den Slogan, kein Haus, kein Zimmer, kein Preis, kein „Solln“. Beleg: `img/alt-handy.png`.
2. Im ersten Bildschirm nur ein kleines Telefon-Symbol ohne Text; „Zimmer buchen“ am unteren Rand ist ein Sprung nach unten (Link `#zimmer`). Beleg: `img/alt-handy.png`, Markdown der Startseite.
3. Eingeklappte, mitten in der Zeile abgeschnittene Textblöcke („mehr“): Kontaktseite (PLZ halb sichtbar, Telefon/Fax verdeckt), Frühstück (Montag-Zeit verdeckt), Zimmer (Kategorienliste überlagert). Beleg: Firecrawl-Bildschirmfotos der Unterseiten bei 1920 px vom 24.12.2026 (nicht im Ordner abgelegt; am echten Gerät vor dem Gespräch kurz gegenprüfen).
4. Familiengeschichte (1967, 4. Generation) nur unter Über uns > Familiengeschichte; Startseite sagt nur „lange Tradition“.
5. Seitentitel der Startseite ohne „Solln“ („Hotel Heigl München Süd - Fühlen Sie sich zu Hause“); Meta-Keywords nennen „Hotel Münchener Innenstadt“; mehrere Bilder der Startseite ohne alt-Text (Doppelzimmer, Dreibettzimmer, 6 Frühstücksbilder, 4 Saunabilder).
6. Zimmer-, Frühstücks- und Saunafotos tragen Zeitstempel Mai/Juni 2020 im Dateinamen (z. B. `..._1589220272_...`). Das ist das Datum des Hochladens, nicht zwingend der Aufnahme.

Nicht bestätigt aus dem Befund vom November: „erster Bildschirm leer (nur Name)“ stimmt nur halb, es gibt ein großes Stadtfoto. Die Schrift ist am Computer normal groß (ca. 15 bis 16 px), also kein Punkt.

## Fotos
Die Seite hotelheigl.de ist aus der Sitzung nicht direkt abrufbar (Netzwerk-Regel). Alle Fotos sind deshalb Ausschnitte aus den Firecrawl-Bildschirmfotos der alten Seite, also in Bildschirm-Auflösung und teils leicht unscharf. Für die echte Website braucht es die Originaldateien vom Hotel.
- `haus-abend.webp` (780×707): Ausschnitt aus dem Kopfbild der Kontaktseite (Hotel von außen, Tagaufnahme). Die Abendstimmung entsteht nur per CSS (Foto abgedunkelt, Fenster als warme Flächen darübergelegt). Das Foto selbst ist unverändert, kein KI-Bild. Das Hotel sollte der Darstellung zustimmen; mit einem echten Abendfoto wäre es noch besser.
- Größte Darstellung: Haus 520 px breit (Quelle 780 px), Zimmer- und Stubenfotos höchstens rund 300 px breit am Computer (Quelle 720 px), Buffet als Band (Quelle 1600 px).
- `zimmer-klein.webp`, `zimmer-einzel.webp`, `zimmer-doppel.webp`, `zimmer-dreibett.webp`: Galerie der Zimmerseite
- `buffet.webp`: Kopfbild der Frühstücksseite; `zirbelstube.webp`, `wintergarten.webp`: Galerie der Frühstücksseite
- `ahnen-1.webp`, `ahnen-2.webp`: Familiengeschichte
- Fotorechte laut Impressum: Katharina Jarosch, Karin Nobs, PIXTOURS. Nutzung nur als Veranschaulichung im Entwurf.
- Kein Platzhalter mehr. Die Sauna ist ein reiner Textstreifen, weil kein Saunafoto vorliegt (im Bildschirmfoto nicht geladen).
- `alt-handy.png` (360×800) und `alt-computer.png`: Firecrawl, 24.12.2026. `neu-handy.png`, `neu-computer.png`: Playwright.

## Offen / vom Betrieb
- Einbindung der bestehenden Online-Buchung (DIRS21). Im Entwurf gibt es nur „Zimmer anfragen“ (Formular öffnet eine fertige E-Mail an info@hotelheigl.de).
- Echtes Logo (im Entwurf eine eigene Wortmarke mit Giebel-Zeichen), Originalfotos, Saunafoto.
- Englische Fassung, Unterseiten (München-Tipps, Stellenangebote, Umwelt), Impressum, Datenschutz, AGB.
- „Helles Holz“ als Überschrift ist eine Bildbeschreibung. „Abend in Solln. Ihr Zimmer ist bereit.“ ist eine Szene, keine Zusage zur Verfügbarkeit.
- „Heute“-Markierung in den Rezeptionszeiten kennt keine Feiertage.
- Schriften: Libre Caslon Display, Libre Caslon Text kursiv, Manrope (alle OFL, selbst gehostet).

## Prüfung
Zwei Runden mit Playwright bei 390×844 und 1440×900. Kein seitlicher Überlauf (scrollWidth 390 bei 390), keine kaputten Bilder, keine externen Abrufe, keine Konsolenfehler, keine Schrift unter 13 px (Fließtext 17 px), keine Gedankenstriche.

## Überarbeitung (zweite Fassung, 24.12.2026)
Szenischer Einstieg in Nachtblau mit Giebel-Umriss und nacheinander aufleuchtenden Fenstern; neue Schriften; kühles Leinenweiß statt Creme; Holzbraun und Nachtblau als ganze Flächen; Zimmer als gerahmte Zimmerkarte; jeder Abschnitt mit eigenem Raster. Erneut zwei Prüfrunden (390 und 1440): kein Überlauf, keine kaputten Bilder, keine externen Abrufe. Kontraste gemessen: heller Text auf Nachtblau 14,2:1, Lichtgelb auf Nachtblau 10,1:1, heller Text auf Holzbraun 7,4:1, Holzbraun auf Leinen 7,5:1.
