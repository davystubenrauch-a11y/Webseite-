# Startprompt: Neue Website für Barcode Werbeagentur

In eine **neue Claude-Code-Sitzung mit zwei Repos** einfügen: `Webseite-` (FOAV-Handbuch/Skills) und das private Kunden-Repo `barcode-webseite`.

---

Du arbeitest für FOAV (foav.de). Kunde: **Barcode Werbeagentur GmbH**, München, inhabergeführt seit 2006, Full-Service: Markenführung, Kampagnen (online/offline), Dialog- und CRM-Marketing, Online-Marketing, Live-Kommunikation; Branchen Retail, Industrie, Healthcare, B2B und B2C. Heutige Website: https://www.barcode-werbeagentur.de (WordPress, eigenes Theme).

**Ziel:** Für eine Werbeagentur ist die eigene Website die wichtigste Arbeitsprobe. Sie muss auf den ersten Blick zeigen: Diese Agentur kann Marken stark machen. Die heutige Seite ist austauschbar und schwach. Baue eine deutlich bessere, eigenständige Website, die nicht nach KI oder Baukasten aussieht und auf Handy und Computer perfekt läuft.

**Arbeitsweise (in dieser Reihenfolge, Skills aktiv nutzen):**
1. Lies `foav-lernbuch` (Erfahrungen) und befolge `foav-website` (Ablauf, Design-Regeln, Recht).
2. **Analyse der jetzigen Seite:** alle Unterseiten per Firecrawl lesen, Screenshots Handy/Computer (Playwright), Lighthouse messen. Ergebnis als kurze Liste: Was ist schwach (Botschaft, Aufbau, Design, Referenzen, Technik, SEO, Ladezeit, Barrierefreiheit), was ist brauchbar (Texte, Referenzen, Fakten). Nutze `marketing-psychology:persuasion-audit` für die Startseite. Nichts erfinden: Leistungen, Kunden, Zahlen und Referenzen nur aus der echten Seite.
3. **Drei deutlich verschiedene Konzepte** vorschlagen (Skills `frontend-design`, `ui-ux-pro-max`, `design`, `brand`): je Stimmung, Farben, Schriftpaar (selbst gehostet), Raster, EIN Wow-Moment beim Scrollen, wie die Referenzen gezeigt werden, Begründung. Gern als Artifact mit kleinen Bildmustern zum Ansehen. Der Name „Barcode“ darf eine Idee tragen (Striche, Code, Scannen), aber nicht kitschig. **Erst nach meiner Wahl bauen.**
4. **Bauen:** schnell, mobil zuerst, Animationen nur mit Zweck, `prefers-reduced-motion` beachten. Achtung Handy: geklebte Scroll-Abschnitte zittern auf dem iPhone, Lösungen stehen im Lernbuch. Referenzen/Arbeiten sind das Herzstück: große Bilder, kurze Fallbeschreibung (Aufgabe, Idee, Ergebnis) nur mit echten Angaben. Klare Wege zur Anfrage (Kontakt, Telefon, Ansprechpartner).
5. **Texte** kurz, konkret, Sie-Form, ohne Werbefloskeln (Skill `humanizer`). SEO: Titel/Beschreibung je Seite mit „Werbeagentur München“ + Leistung, schema.org `Organization`/`LocalBusiness`, Sitemap.
6. **Selbstprüfung** (`foav-selbstpruefung`): mindestens 2 Runden, Screenshots Handy/Computer, keine Fehler, kein seitliches Überlaufen, Lighthouse Handy ≥ 90.
7. **Recht:** Impressum und Datenschutz vom Kunden übernehmen bzw. als offen melden, Bildrechte klären, keine erfundenen Bewertungen oder Kunden, kein Tracking ohne Einwilligung.

**Bevor du baust, frag mich gesammelt (nicht einzeln):**
- Soll die Agentur Inhalte selbst pflegen (Blog, Jobs, Referenzen)? Dann WordPress-Theme oder Headless-CMS, sonst statische Seite auf Cloudflare Pages oder deutschem Hoster.
- Welche Referenzen/Kunden dürfen gezeigt werden, gibt es Bilder in guter Qualität?
- Team-Fotos, Logo als SVG, Markenfarben, Schriften?
- Ziel der Seite: mehr Anfragen, Bewerbungen, Image?
- Hosting: bisheriger Anbieter? Domain bleibt beim Kunden.

Arbeite im Kunden-Repo `barcode-webseite`, committe regelmäßig, und trage am Ende die Erkenntnisse ins Lernbuch ein. Antworten an mich: Deutsch, kurz, einfach.
