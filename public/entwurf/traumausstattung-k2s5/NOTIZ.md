# NOTIZ: TRaumausstattung Pullach GbR (Entwurf traumausstattung-k2s5)

Stand: 24.12.2026. Alte Adresse: https://traumausstattung.de/ (www leitet dorthin).

## Quellen je Angabe
| Angabe | Quelle |
|---|---|
| Name „TRaumausstattung Pullach GbR“, Jaiserstr. 15, 82049 Pullach, Telefon 0049 89 793 69 500, E-Mail baur@traumausstattung.de | https://traumausstattung.de/ (Abschnitt Kontakt) und https://traumausstattung.de/impressum/ |
| Inhaber Franz Baur, Michael Baur, Simon Baur | https://traumausstattung.de/impressum/ |
| Öffnungszeiten Di bis Fr 9.30 bis 12.30 und 15.00 bis 18.00, Sa 9.00 bis 12.30, „sowie nach individueller Vereinbarung“ | https://traumausstattung.de/ (Kontakt) |
| Geschichte (1928, 1959, 1963, 1988, 1991, 2017, Barbara Baur gelernte Schneiderin, Söhne Simon und Michael) | https://traumausstattung.de/ (Abschnitt Über uns) |
| Sieben Leistungen mit Texten, Nähatelier, Polsterwerkstatt, Showroom, Schlafplatzberatung nach Termin | https://traumausstattung.de/ (Produkte und Dienstleistungen), gekürzt, nichts ergänzt |
| Reinigungsservice: Michael Baur, 0176 61371276 | ebenda |
| Änderungsschneiderei von Frau Baur, Annahmetage Di, Do, Sa | ebenda |
| Kollektionen je Leistung (JAB, Saum & Viebahn, Südbund, ADO Goldkante, nya nordiska, Kobe, Indes Fuggerhaus, Interstil, Hadler + Hollerbuhl, Fine, Das Teppich Werk, tretford, Infloor Girloon, Object Carpet, Leha, MHZ, Vidairflex, Hefel) | Logos mit Bildbeschreibung je Abschnitt auf der Startseite. Schreibweisen vom Betrieb prüfen lassen (besonders „Vidairflex“). |
| Slogan „Wohnwünsche werden Wirklichkeit.“ | Überschrift der Startseite |

Nicht übernommen: Fax (gleiche Nummer wie Telefon), Umsatzsteuer-ID, „Das Wohnmagazin“ (fremdes Online-Magazin), Herstellerlogos und Herstellerfotos.

## Schwächen der alten Seite mit Beleg
1. **Cookie-Fenster deckt den ersten Handy-Bildschirm.** `img/alt-handy.png` (Firecrawl, mobil, 360×800, 24.12.). Text: „Wir benötigen Ihre Einwilligung, bevor Sie unsere Website weiter besuchen können.“, vier Knöpfe.
2. **Erster Satz der Familiengeschichte läuft je Buchstabe um.** `img/alt-buchstaben.png` (Ausschnitt aus einem Firecrawl-Bild mit 360×3200 px, in dem das Fenster weiter unten liegt). Ursache im Quelltext: `<img class="alignright" width="250">` in einer rund 285 px breiten Textspalte. Befund vom 21.12. damit bestätigt. Auf dem Bild ist die Seite vom Fenster-Hintergrund leicht abgedunkelt.
3. **Fehlende Leerzeichen im Text:** „Isartal.Der“, „Firma Baur.Im“, „absolvierte.1991“, „Pullach.Franz“, „aus.Ihre“, „Raumausstatters.2017“ (Quelltext und Bild).
4. **Festnetznummer nicht antippbar:** im Quelltext gibt es nur einen `tel:`-Link (0176 61371276). Oben nur Knopf „Kontakt“ (Sprung zu #kontakt), Öffnungszeiten erst am Seitenende.
5. **Herstellerfotos statt eigener Bilder:** Dateinamen `gardinen_snt.jpg`, `bodenbelaege_jab_df_quer_Loft.jpg`, `sonnenschutz_erfal_Produktfotos_Lamellenvorhaenge_R_0154.jpg`, `polster_Prestigious-Textiles_SUMATRA-CAM-8.jpg`. Einziges eigenes Foto: `Traumausstattung-Pullach-600x535.jpg` (Haus).
6. **Vorlage:** Stylesheet `/wp-content/themes/suedbund-light/style.css` (Kind-Theme von Blocksy), Elementor 4.4.4. Seitentitel ohne „Raumausstatter“.
7. **Kontaktformular:** Felder Name, E-Mail, Straße, PLZ, Ort, Land, Betreff, Nachricht; darunter Platzhalter „Google reCAPTCHA … Inhalt entsperren“. Karte ebenfalls nur als gesperrter Platzhalter.
8. Impressum nennt noch „§ 5 TMG“ (heute DDG). Nicht im Vergleich verwendet, nur als Hinweis fürs Gespräch.

**Ehrliche Einordnung:** Die Seite ist nicht alt. Sie läuft mit aktuellem WordPress/Elementor, hat https, ist am Computer ordentlich und am Handy unterhalb des ersten Abschnitts gut lesbar. Der Entwurf überzeugt über Handy-Start, Anruf, eigene Handschrift, nicht über „veraltet“. Das steht so auch im Vergleich.

## Fotos
- `img/laden.webp`: Foto des Hauses von der alten Website. Der Bildserver ist aus der Sitzung gesperrt, deshalb aus dem Firecrawl-Bildschirmfoto ausgeschnitten (250×223 px), aufgehellt und auf 496×442 vergrößert. Für die echte Seite die Originaldatei vom Betrieb holen.
- `img/alt-handy.png`, `img/alt-computer.png`, `img/alt-buchstaben.png`: Bildschirmfotos der alten Seite (Firecrawl, 24.12.).
- `img/neu-handy.png`, `img/neu-computer.png`: Bildschirmfotos des Entwurfs. Für diese Fotos war die Uhr auf Dienstag 10 Uhr gestellt, damit „Jetzt geöffnet“ zu sehen ist.
- Keine KI-Bilder, keine Stockfotos. Stoffmuster, Vorhang, Stange, Holz- und Ziegelfläche sind CSS.
- Zwei Platzhalter: „Ihr Foto aus dem Showroom“, „Ihr Foto der Familie Baur“.

## Offen / muss vom Betrieb kommen
- Echtes Logo (im Entwurf nur Schriftzug), Originalfoto des Hauses, Fotos aus Nähatelier, Polsterwerkstatt, Showroom, Familie.
- Bestätigung: Wer berät heute (Franz und Barbara Baur mit Simon und Michael laut Über-uns-Text; Inhaber laut Impressum Franz, Michael, Simon)? Montag wirklich geschlossen? Die Anzeige „Jetzt geöffnet“ kennt keine Feiertage und Betriebsferien.
- Schreibweise der Hersteller und ob Herstellerlogos gezeigt werden sollen.
- Impressum, Datenschutzerklärung (liefert der Kunde). Ob die fertige Seite ohne Cookie-Fenster auskommt, hängt davon ab, welche Dienste der Betrieb will (Karte, Statistik, Formular-Schutz).
- H1-Aussage „Genäht im eigenen Nähatelier, gepolstert in der eigenen Werkstatt“ stammt sinngemäß von der alten Seite, bitte gegenlesen lassen.
- Kein Kalt-Anschreiben per E-Mail (§ 7 UWG): Brief oder Besuch.

## Technik und Prüfung
- Schriften: Gloock (Überschriften) und DM Sans (Text, variabel), selbst gehostet unter `fonts/`. Keine externen Abrufe; externe Links nur Google Maps und foav.de.
- Überarbeitung 24.12. abends: szenischer Einstieg (blauer Vorhang füllt beim Laden den ersten Bildschirm und zieht auf, dahinter ein ziegelrotes Schaufenster mit Überschrift, „Seit 1963“ und Hauptknopf; die Vorhanghälften bleiben als Rahmen). Leistungen als sieben gefächerte Stoffmuster mit Zackenschnitt (SVG-clipPath) und eigener Webart auf dunklem Zuschneidetisch. Flächen: Nachtblau, Ziegelrot, Messing, nur noch die Familien-Zeitleiste und der Schluss auf Creme. Besuch als geteilte Fläche (oben Holz blau, unten Ziegel, wie das Haus).
- Wow-Moment: Vorhang (CSS-Animation nur mit `transform`, ohne JS, bei „Bewegung reduzieren“ sofort offen). Dazu Öffnungszeiten mit hervorgehobenem „heute“ und Status.
- Prüfrunden mit Playwright (1440×900, 1180×760, 390×844, 375×667, ganze Seite): `scrollWidth` = Fensterbreite auf beiden Seiten (kein Überlauf), keine kaputten Bilder, keine Schrift unter 12,5 px. Behoben in der Überarbeitung: Foto-Karte lag am Computer über dem Knopf (steht jetzt unter dem Text), E-Mail brach am Handy mitten im Wort um.
- `?ohneband` an der Adresse blendet das Entwurfs-Band aus (nur für Bildschirmfotos).
- Firecrawl: 8 Aufrufe (2 davon ohne Ergebnis: Bilddatei direkt laden geht nicht).
