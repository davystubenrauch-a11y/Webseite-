# FOAV-Lernbuch

Neueste Einträge oben. Regeln, die immer gelten, stehen ganz unten.

## Einträge

### 2026-12-02 · Barcode: eine Stilrichtlinie statt Baukasten
- Gründer: „nur ein Konzept, nicht tausend Baukästen, nicht ein Block eckig und der andere rund; keine doppelten Zeitstrahlen; nichts, wo man denkt: das lese ich nicht“. Lösung: schriftliche Stilrichtlinie (`docs/stilrichtlinie.md` im Kunden-Repo) mit 6 erlaubten Bausteinen (Plakat, Kopf, Zeile, Spalten, Ablauf, Strichcode-Schluss), **ein Radius** per Regex über das ganze CSS (`border-radius` → `var(--r)`), keine grauen Karten, Rot nur als Signal, fette Display-Absätze → kurzer Inter-Text, Nummern nur beim echten Ablauf.
- Merke für jede Kundenseite: **vor dem Bauen** eine Richtlinie mit Bausteinliste festlegen und neue Abschnitte nur daraus bauen. Bestandsaufnahme mit ganzseitigen Screenshots als Bogen (`sheet.py`) zeigt Stilbrüche sofort.

### 2026-12-02 · Barcode: Abschnitt 2 muss verkaufen
- Gründer: „1. Abschnitt ist Show zum Verstehen, der 2. muss geben, was jetzt wichtig ist und Besucher zu Kunden macht“; Kundenliste dort = Arbeiten doppelt gezeigt; heller (beiger) Schlusskasten „passt nicht“. Umgesetzt: Abschnitt 2 = wer (Werbeagentur München, inhabergeführt) + Haltung + sofort „Projekt anfragen“ und Telefon, darunter die drei Gründe als großer Absatz, der beim Scrollen Wort für Wort aufleuchtet (Klasse an/aus, kein transform). Schluss auf Schwarz mit echtem Code-128-Strichcode der Telefonnummer (antippen = anrufen), mit zxing-cpp aus Screenshots geprüft.
- Merke: Kreative Idee (Strichcode) dort einsetzen, wo sie eine Aufgabe hat (Anruf), nicht dort, wo verkauft werden muss.

### 2026-12-02 · Barcode: „sieht nach KI-Baukasten aus“
- Gründer zu zentrierter Überschrift + 4 große Zahlen mit kleinem Text + Kundenliste und zu 5 gleichen Karten mit 01–05: „typisches KI-Baukasten-Ding“. Ersetzt durch Motive aus dem Namen/Text des Kunden: Kundennamen als **Barcode** (senkrechte Balken, roter Scanner-Strahl einmal beim Erscheinen) und Leistungen als **Treppe am roten Faden** („mit einem roten Faden“ stand schon im Text). Merke: keine Karten-Raster, keine Nummern ohne echte Reihenfolge, keine „große Zahl + kleiner Text“-Reihe; Gestaltungsidee aus dem Namen/der Sprache des Kunden ableiten.
- Falle: eigene CSS-Variable `--d` überschrieb die Schrift-Variable `--d` → Überschriften fielen auf Inter zurück. Neue Variablennamen vorher per grep prüfen.
- Kopfleiste weicht beim Runterscrollen, kommt beim Hochscrollen mit schwarzem Hintergrund zurück (vorher lief Text sichtbar hinter dem Menü durch).

### 2026-12-02 · Barcode: Prüfung nach Kriterien, Tunnel am iPhone
- Gründer sah die Scroll-Animation auf iPhone/iPad nicht, weil Touch-Geräte absichtlich nur einen Auto-Ablauf hatten. Mit WebGL-Canvas klebt der Tunnel jetzt auch auf Touch (`position: sticky`, 380svh) – iOS-Regeln eingehalten: kein `overflow-x: clip` auf body, nichts Transformiertes am Pin. Gemessen 60 fps in iPhone-Emulation. **Auf echtem iPhone gegenprüfen lassen.**
- Eigenes Prüfskript `audit.js` (8 Geräte von iPhone SE bis 1920, alle 23 Seiten, parallel als Hintergrundprozesse): Wörter, die mitten im Wort umbrechen (Range.getClientRects über mehrere Zeilen), Text über Bildschirmrand oder von `overflow:hidden` abgeschnitten, seitliches Überlaufen, Schrift < 12 px, Tippflächen < 40 px, JS-Fehler, tote Links. Fand u. a. „Maschine-n“ (Ursache: `white-space:pre`-Abstände + `overflow-wrap:break-word`), „Porsch|e“ abgeschnitten auf 1920 (rechtsbündiges Wort breiter als `max-width`).
- Texte gegen Quelle prüfen: selbst ergänzte Versprechen („ein Ansprechpartner“, „ohne Umweg über Kundenberater“) entfernt – nur belegbare Aussagen.
- Lighthouse-Kontrast schlägt bei Wort-für-Wort-Einblendung an (Startdeckkraft .28) → mindestens .56.

### 2026-12-02 · Barcode: Feinschliff „perfektionieren“
- Gründer: „doppelte Fotoblöcke“ → Regel: **jede Arbeit pro Seite nur einmal** (Startseite: Tunnel, Farbbühnen, Wand, Leistungen je andere Arbeiten; Leistungskarten ohne Foto als Typo-Karten). Prüfen per Skript: alle Bildpfade je Seite zählen.
- Glas-Navigation + Pillen-Knöpfe = motionsites/Startup-Baukasten-Look. Für eine Werbeagentur (Plakat, Strichcode) passt redaktionell-kantig besser: Textlinks mit Unterstrich, Knöpfe 6 px, Rahmen 10 px.
- Kundenlogo nur als 328-px-PNG → als Vektor nachgebaut: Strichcode-Balken spaltengenau aus dem Alpha-Kanal (Teildeckung = Strichbreite), Buchstaben aus passender Variable-Font-Breite (Archivo 62). Deckungsgleich, scharf in jeder Größe.
- Große Markennamen nie umbrechen: `white-space:nowrap` + Schriftgröße in `cqi` der Textspalte (z. B. `min(124px,15cqi)`). Titel über Plakaten mit eigener Schrift → ruhigere Motive (Filmstandbild, Bildausschnitt ohne Text) oder stärkerer Verlauf.

### 2026-12-02 · Barcode: Werbe-Tunnel flüssig machen
- Gründer wollte einen „Card Tunnel“ wie auf motionsites (alle Werbungen als Kacheln an Tunnelwänden, beim Scrollen kommt eine Arbeit nach vorn). Erste Fassung mit 77 CSS-3D-Ebenen ruckelte (Messung: 20 Bilder statt 150 beim Durchscrollen). Lösung: **ein WebGL-Canvas**, alle Kacheln in einem Textur-Atlas (6×4 Kacheln 480×360, 240 KB), eine Zeichnung pro Bild, Tiefen-Abdunklung und runde Ecken im Shader. CSS-3D bleibt als Rückfall.
- **Lighthouse ohne Grafikkarte**: Dauerschleife in WebGL lief dort auf der CPU → TBT 3–5 s, Leistung 68. Renderer per `WEBGL_debug_renderer_info` prüfen (SwiftShader/llvmpipe) und dann nur bei Bewegung zeichnen → wieder 95.
- Fokus-Übergang nicht per Klasse „springen“ lassen, sondern als Wert v (0 = in der Wand, 1 = vorne, 2 = vorbeigeflogen) direkt aus dem Scroll-Fortschritt berechnen; am Handy denselben Wert per Zeit nachziehen. Kein `filter: blur` auf großen 3D-Flächen (teuer), stattdessen dunkle Fläche mit Deckkraft.
- Gründer wollte Unterseiten „anders“: je Seite eine Idee am selben roten Faden (Fallseite in Markenfarbe, Verzeichnis mit Filter und Farbfüllung, Leistungen als Kapitel). Breite Schriften (Unbounded) sprengen am Handy lange Wörter → `&shy;` gezielt setzen, keine automatische Silbentrennung in Überschriften („re-den“ sah schlecht aus).

### 2026-12-01 · Barcode, Runde 2: „gefällt nicht, zu schlicht“
- Gründer fand die helle, schwarz-weiße Swiss-Fassung „basic, eintönig, zu wenig Wow“ und wollte „wie Premium-Agenturen“. Was half: dunkel und filmisch (Nacht #050505 + ein helles Kapitel in Knochenweiß gegen Eintönigkeit), **Showreel aus den echten Kundenfilmen** (ffmpeg, 8 Schnitte à 2 s, Computer 16:9 + Handy 9:16, je ~1,5 MB), **Showreel in den Buchstaben** eines riesigen Schriftzugs (Glyphen per fontTools als SVG-Pfad → `mask-image`), Kino-Tafeln mit Strichcode-Verschluss, Kundenband, Cursor „Ansehen“, Bild folgt der Maus bei Leistungen. Maßstab: Rejouice/Locomotive (riesiger Schriftzug, winzige Navigation, dann großes Bewegtbild). Skill `motionsites-web-builder` liefert Vorlagen und Bewertungsraster.
- Fehler: Flex-Spalte + `margin:auto` am Wrapper → Breite 0, wenn das Kind keine Eigenbreite hat (Schriftzug unsichtbar) → `width:100%`. Preload eines Mask-Bilds braucht `crossorigin`. Hochformat-Filme in Querformat-Tafeln nicht beschneiden (`object-fit: contain` auf dunklem Grund). Erste Sekunden von Kundenfilmen sind oft schwarz/unscharf → eigene Schleifen ab dem stärksten Moment schneiden.
- Inhalte prüfen, bevor man sie beschreibt: Der Caritas-Film war ein Recruiting-Film („Komm in unser Team!“), nicht ein Hilfsangebot. Immer Kontaktbogen aller Filme ansehen.
- Cloudflare Pages per API aus GitHub anlegen geht (`POST /accounts/{id}/pages/projects` mit `source.type=github`, `destination_dir`), braucht aber ausdrückliche Erlaubnis des Gründers; danach baut jeder Push automatisch.


### 2026-12-01 · Barcode Werbeagentur (Agentur-Relaunch, Konzept A „Der Scan“)
- Alte Agentur-Seiten messen lohnt sich als Verkaufsargument: barcode-werbeagentur.de lud 65 MB (8 Autoplay-Videos), LCP 17 s, Google Analytics ohne Einwilligung, Impressum ohne E-Mail. Neu: 418 KB, Lighthouse Handy 95/100/100. Kundendomain vorher in der Umgebung freigeben (`update_environment`), sonst Proxy 403 → kein Lighthouse, keine Bilder.
- Videos aus WordPress-Themes prüfen: Instagram-Storys lagen als 1080×1080 mit SAR 9:16 vor (anamorph) → im Browser verzerrt/hoch. Mit `ffprobe … sample_aspect_ratio` prüfen und `scale=540:960,setsar=1` neu kodieren. Bilder mit weißem Rand (Plakat-Scans) per Spaltenmittelwert zuschneiden.
- Vollausbau (fester Auftrag): Mehrseiten-Website als kleiner Python-Generator (`src/content.py` = alle Texte, `src/build.py` = Vorlagen → `site/`), saubere URLs `/arbeiten/<fall>/`. Fallseiten nur mit dem, was auf der Arbeit sichtbar ist („Worum es ging“, „Die Idee“), keine Ergebnisse erfinden. Skill `frontend-design`: Pfeile in Knöpfen, Mittelpunkte zwischen Begriffen und Einblenden pro Abschnitt gestrichen; ein Wow-Moment (Scan) überall gleich + Strichcode-Register als Navigation.
- Handy-Startbild: Querformat-Plakat mit Textleiste nie per `object-fit: cover` auf 4:3 zwingen (Text abgeschnitten) → eigenes Handy-Motiv per `<picture>` und passende `preload` mit `media`, sonst lädt das Handy das Computerbild (Lighthouse 87 → 96).
- Scroll-Effekt ohne Kleben: Strichcode als weiße SVG-Streifen über dem Bild, nur `transform: scaleY(1 - p)` + Laser per `translateY` → Computer folgt dem Scrollen (rAF, geglättet), Handy läuft einmal beim Sichtbarwerden ab. Fehler: `<figure>` hat Standard-Rand 40 px (`figure{margin:0}`), Raster-Spalten `minmax(0,78%)` fallen in Wischleisten auf 0 → feste `%`.

### 2026-11-25 · Search Console nach Hosting-Wechsel
- Prüfen: Canonical/Sitemap/robots zeigen auf dieselbe Adresse, auf die die Seite wirklich weiterleitet (bei foav.de war es apex vs. www). Google-Bestätigung per DNS-TXT beim Nameserver-Wechsel mit umziehen. Bei Kunden-Websites von Anfang an eine Adresse festlegen.
- Parallel arbeitende Sitzungen: vor jedem Push `git fetch` + mergen; Website-Änderungen auf beide Zweige (sharp-cerf = Cloudflare-Build, hopeful-goodall = Standard).

### 2026-11-24 · Mail-Empfang nach Umzug der Nameserver
- Checkdomain-Mailpaket + Nameserver bei Cloudflare: Gateway lehnt eingehende Mails mit „451 relay not permitted“ ab, bis der Checkdomain-DKIM-Eintrag `cloudpit._domainkey` (TXT, Wert vom Support) in der neuen DNS-Zone steht. Bei Kunden mit Checkdomain-Mail **vor** dem Nameserver-Wechsel beim Support den DKIM-Eintrag anfordern und mit umziehen. Prüfen per Resend-Log („Delivery Delayed“ → Klick zeigt SMTP-Code).
- Werte nie abtippen lassen: aus Screenshots per Zeichenhöhe I/l unterscheiden, Base64 decodieren und als RSA-Schlüssel prüfen, dann als eine Zeile zum Kopieren geben; danach per DNS-Abfrage vergleichen.

### 2026-11-21 · Flüssigkeit und Videos auf Cloudflare
- **Cloudflare Workers Static Assets beantworten Range-Anfragen mit 200 + ganzer Datei** → Safari/iPhone spielt Videos dann schlecht oder gar nicht. Lösung: `assets.run_worker_first: ["/videos/*"]` + `serveVideo()` in `worker.ts` (206/416, Accept-Ranges). Bei jedem Cloudflare-Projekt mit Videos prüfen: `curl -H "Range: bytes=0-1" …` muss 206 liefern.
- Messen statt schätzen: Playwright mit CPU-Drossel 4× (Handy), rAF-Abstände beim Scrollen (> 34 ms = Ruckler), Long Tasks, CLS; Videos: `currentTime` muss nach 1,5 s weiterlaufen, `waiting`-Ereignisse zählen. Videos in Scroll-Filmen nur abspielen, wenn ihr Schritt sichtbar ist (sonst dekodiert der Browser unsichtbar mit).
- `decoding="async"` auf allen Bildern außer dem Startbild senkte die größten Hänger von 133–150 ms auf ≤ 50 ms. Rundgang-Video 1600→1280 px, CRF 26: 4,9 → 2,9 MB ohne sichtbaren Unterschied; neue Datei mit `?v=2`, weil Medien 7 Tage gecacht werden.

### 2026-11-20 · Textprüfung foav.de (nichts Falsches versprechen)
- Gründer: „Es darf nichts Falsches drinstehen, du erstellst fast alles, was ich anbiete.“ → Regel: **nur zusagen, was Claude + Gründer wirklich liefern können**, und überall gleich (Template, `lib/shop.ts`, Fragebögen, Mails, AGB, llms.txt, Schema).
- Gefundene Widersprüche: „online in 5/7 Tagen“ (geliefert wird ein **Entwurf**, online erst nach Freigabe), „mit allem, was rechtlich dazugehört“ (Datenschutz/AGB sind nicht enthalten), KI-Hinweis einmal „auf Wunsch“, einmal „immer“ (Gründer: im Kundenfilm **nicht vorgegeben**, nur auf Wunsch; eigene Beispielfilme bleiben gekennzeichnet), Rundgang-Film 48 statt 72 h, AGB „Classic in Weiß oder Schwarz“, „Mehr Sterne“ (die Platte bringt mehr Bewertungen, nicht bessere), „mit allen Handys“ (iPhone ab XS, Android mit NFC), Zahlung „über Stripe“ obwohl Stripe noch aus ist.
- Beim Formulieren keine neuen Leistungen erfinden (z. B. QR-Code auf der Platte) – nur, was die Gründer bestätigt haben.

### 2026-11-20 · Audit foav.de
- Werkzeuge im Container: `npx lighthouse` (Chromium unter /opt/pw-browsers) und axe-core per Playwright (`addScriptTag`) – messen statt schätzen; Lighthouse 2× laufen lassen (erster Lauf ohne Cache schlechter).
- Cloudflare-Zone schaltet Web Analytics (RUM-Beacon) ggf. automatisch ein → Datenschutz prüfen, sobald eine Domain auf Cloudflare läuft.
- `public/_headers` funktioniert bei Workers Static Assets (Cache-Control für /videos, /media …); ohne ihn haben Videos `max-age=0`.
- Widersprüche zwischen Handy- und Computer-Version suchen (gleiche Aussage, andere Zahl) – Gründer sehen meist nur eine Version.

### 2026-11-20 · Startseite kürzer
- Gründer: „Seite zieht sich, nach dem Renderings-Kasten kommen random Dinge mit Haken“ → Haken-Liste `.cmpx__all` unter „Was brauchen Sie?“ entfernt (stand schon im Startbereich). Regel: keine Vorteils-Haken doppelt; ein Abschnitt endet mit seinem letzten Inhalt, nicht mit einer Zusatzliste.

### 2026-11-20 · Umzug foav.de zu Cloudflare
- `wrangler deploy` aus der Claude-Sitzung scheitert beim Hochladen der statischen Dateien (401): der Proxy setzt bei `api.cloudflare.com` immer das API-Token in `Authorization`, auch über das Upload-JWT. Reine API-Aufrufe (R2-Buckets, Skripte) gehen. → Websites mit Dateien über **Workers Builds** (Cloudflare baut aus GitHub) bereitstellen; das gilt auch für Kundenwebsites.
- Workers Builds: nach „Connect“ im Dashboard baut Cloudflare erst beim nächsten Push. Fehlgeschlagener `wrangler deploy` hinterlässt einen leeren Worker mit dem Namen → Dashboard meldet „name already exists“; Löschen per API wird blockiert, also gleich anderen Namen in `wrangler.jsonc` nehmen. Gründer brauchen Klick-für-Klick-Anleitung mit genauen Feldern (Feld „Path“ ist der Ordner, nicht der Zweig; der Zweig wird erst in Settings → Build gesetzt).
- Resend: Domain aus einem nicht mehr zugänglichen Konto lässt sich per „Claim domain“ übernehmen (ein TXT auf der Hauptdomain), danach neuer DKIM-Wert nötig; das alte Konto verliert sofort den Versand. Leere Domainliste bei `/domains` = Schlüssel aus falschem Konto. Senden ohne Erfolg erkennt man daran, dass `deliver()` in R2 `eingang/` speichert.
- Domain-Umzug zu Cloudflare (Checkdomain): Zone per „Connect a domain“ anlegen, Scan prüfen (send/rsend fehlten!, Mail-Einträge auf „DNS only“), Nameserver bei Checkdomain unter „checkdomain Nameserver“ auf eigene stellen (Seite lädt lange, wird aber gespeichert). Zone wurde in ~10 min aktiv. Danach Gründer löschen A/www-Einträge, Claude legt sofort Worker-Custom-Domains per API an (`PUT /accounts/{id}/workers/domains`) → < 2 min Ausfall.
- OpenNext kann Rewrites auf Dateien in `public/` nicht ausführen (404) → eigener Einstieg `worker.ts`, der diese Pfade aus `env.ASSETS` holt; `assets.html_handling: "none"`, sonst leitet `/site/index.html` auf `/site/` um. Adapter braucht Next ≥ 16.4.5.

### 2026-11-19 · Renderings + Video auf dem iPhone
- iPhone-Safari zeigte die Seite verkleinert und seitlich verschoben (rechts freier Streifen, weiter unten Kasten bis zum Rand), obwohl Chrome-Emulation sauber war. Safari zoomt heraus, wenn irgendetwas breiter als der Bildschirm ist; `body { overflow-x: clip }` allein reicht in Safari nicht. Fix: `html { overflow-x: hidden }`, `main > section { overflow-x: clip }` (Sticky bleibt heil) und `minimum-scale=1` im Viewport.
- Kleben (sticky) ist auf dem Handy gefährlich: NFC-Auswahlkarten lagen zwischen klebender Vorschau oben und klebender Warenkorb-Leiste unten und waren nie sichtbar. Auf dem Handy: Auswahl zuerst, Vorschau danach, nichts klebt darüber. Vorher/Nachher-Regler immer im Format der Bilder (16:9), nie 4:5 bei Querformat-Fotos.
- Handy-Proportionen: Scroll-Filme immer auf iPhone SE (375×667), 13 (390×844) und Pro Max (430×932) prüfen. Geräte in den Filmen mit Container-Einheiten (`cqw`/`cqh`) größenbegrenzen, sonst ragen sie aus dem Rahmen; auf kleinen Handys Kicker ausblenden und Preis + Knopf in eine Zeile, damit die Animation Platz hat.
- Fragebögen: Paket mit Preis zuerst, nur das Nötigste Pflicht (Website 11, Video 10, NFC 5), freiwillige Abschnitte eingeklappt (`Sec optional`). Bestätigungs-E-Mails an Kunden für Anfrage, Fragebogen und Bestellung (`lib/mailtext.ts`, Signatur mit beiden Gründern); lokal testen mit Preload `mailtrap.cjs`, das `fetch` an Resend abfängt.
- Sortiment: normale Google-Platte nur Weiß, Schwarz nur mit Logo. Bei Sortimentsänderungen überall suchen: Template, `lib/shop.ts`, `Shop.tsx`, Fragebögen (`WebsiteBriefing` Premium-Platten), Flyer, `links.html`, `GOOGLE.md`.
- „Abgehackt / wirkt wie Ende“: harte Farbkanten (weiß → grau) mit leerem Grau darunter. Lösung: Abschnitts-Hintergründe als weiche Verläufe von der Seitenfarbe aus (`#fbfbfd` → Grau → `#fbfbfd`), Abstände `.sec` max. 128 px statt 160 px. Prüfen mit Screenshots an jeder Abschnittsgrenze (Grenze bei 60 % Bildschirmhöhe).
- Gründer: „Man darf nicht das Gefühl haben, dass die Website nach jeder Seite aufhört.“ → jede Unterseite endet mit „Mehr von FOAV“ (die anderen Angebote als Bildkarten, `#mehr`, build.py entfernt die Karte der eigenen Seite); leere Bildschirme per Messskript `gaps` suchen (größte leere Fläche > 42 % des Bildschirms), Einblend-Animationen mit `threshold: 0` statt 0.2 bei hohen Listen.
- Gründer: Abschnitte lieber „Überschrift → Bild → kurzer Text“ statt Text neben leerer Fläche; Bild beweist, Text erklärt danach. Immer auch bei ~1180 px (MacBook-Fenster) prüfen, nicht nur 1440.
- Selbstprüfung per Übersichtsbogen (Screenshots in Bildschirm-Schritten, mit PIL zu 6er/12er-Bogen zusammengesetzt) spart Zeit und findet Proportionsfehler: schwebende Überschrift (`align-items: end` bei langem Nachbartext), überladene Kontaktknöpfe auf dem Handy, Raster, das durch nicht umbrechende Knöpfe breiter als der Bildschirm wird (`minmax(0, 1fr)`).
- „Video läuft nicht“, aber Code und Live-Seite laufen in Chromium → iPhone-Stromsparmodus/„Bewegung reduzieren“ verhindert Autoplay. Immer einen Abspielknopf als Rückfall haben und bei jedem Tipp erneut `play()` versuchen.
- Gründer: Angebote nicht vermischen. Werbevideos sind der Fokus und bekommen eine eigene Seite; Renderings (inkl. Wohnung einrichten) sind eine eigene Seite. Renderings günstig (49 €), weil „das könnte jeder selbst, wir machen es für Leute ohne Ahnung“.
- Fehler: `img { display: block }` hebt das HTML-Attribut `hidden` auf → für umschaltbare Bilder/Videos `[hidden] { display: none }` ergänzen.
- Renderings (Umbau zeigen, bevor gebaut wird): Vorher als „amateur smartphone snapshot“ erzeugen, Nachher mit `image_references` + „exactly this same room/house from exactly the same camera position“ + genaue Liste der Änderungen und Möbelanordnung → Geometrie bleibt, wirkt echt. 4 Bilder high/2k ≈ 11 Credits.

### 2026-11-15 · KI-Werbevideos: was echt wirkt
- Kritik der Gründer: KI-Bilder „kann jeder gratis“, Restaurant-Film mit Kellner/Stichflamme/Anstoßen „zu sehr KI“, Handy-Look mit Wackeln „nicht professionell“. Gelungen: ruhiger Café-Spot „Draußen grau. Drinnen Apfelkuchen.“
- Regeln: keine Hände, Menschen, Feuer oder Flüssigkeiten in Bewegung; nur langsame, gleichmäßige Kamerafahrten (Slider/Gimbal, „no shake“ im Prompt); natürliches, gemütliches Licht; Regen am Fenster/Kerze/Dampf als einzige kleine Bewegung; Texte als eigene Overlays statt KI-Schrift; kurze Geschichte in zwei Zeilen + Schlusstafel mit Aufforderung.
- Immobilien: leere Wohnung + gleiche Perspektive als Referenz einrichten lassen (Geometrie bleibt), kling3_0 Start-/Endbild für „richtet sich ein“; erste ~0,8 s oft mit Bildfehler → abschneiden. Immer „virtuell eingerichtet“ einblenden.

### 2026-11-15 · KI-Shots: Motiv und Animation
- Kritik der Gründer: Getränkedose als KI-Shot „schlecht dargestellt“, beiger Hintergrund unpassend, Start erklärt KI-Shots nicht. → Motive nehmen, die Kunden aus dem Alltag kennen (Burger, Cappuccino, Kerze), und **zuerst das Problem zeigen** (schlechtes Handyfoto mit gelbem Licht, Ketchup, Kassenzettel), dann die Lösung.
- Rezept: Vorher-Foto mit gpt_image_2_6 als „amateur smartphone snapshot … cluttered … unedited“ erzeugen, dann Nachher mit diesem Job als `image_references` („exactly this burger …“) → Motiv bleibt gleich. Kosten: 8 Bilder ≈ 2 Credits, 4 Clips kling3_0 ≈ 40 Credits.
- Kling-Kamerafahrt endete mit hellem Hintergrund → nur die ersten 3,3 s nehmen und vorwärts+rückwärts zur Schleife machen.

### 2026-11-14 · KI-Shots statt KI-Roomtours
- Entscheidung der Gründer: Roomtours sind zu aufwendig und verbrauchen zu viele Higgsfield-Credits → ersetzt durch **KI-Shots** (Studio-Fotos + kurze Werbeclips aus Handyfotos): Starter 199 € (5 Fotos, 1 Clip, 48 h), Pro 449 € (12 Fotos, 3 Clips, 72 h, Empfohlen), Brand-Paket 899 € (25 Fotos, 6 Clips + Spot, 72 h).
- Kosten Higgsfield: `gpt_image_2_6` mit `image_references` ≈ 0,25 Credits pro Bild, `kling3_0` Bild→Video 5 s ≈ 10 Credits, `seedance_2_5` 1080p ≈ 80 Credits (zu teuer für Pakete), 720p ≈ 35. Upload: media_upload → curl PUT an upload.higgsfield.ai (Host freigegeben) → media_confirm.
- Marktpreise (Recherche): Packshot 14–40 €/Bild, Studio 85–250 €/h, Shooting vor Ort 500–1.500 €/Tag, klassischer 30-s-Spot mehrere Tausend €.
- NFC jetzt Classic 14,90 € und **Custom Brand Edition 29,90 €** (ab 5: 27,90 €, ab 10: 24,90 €), mit Logo-Fragebogen `/anfrage/nfc` und Design-Vorschau vor Produktion. Lieferant/Produktionszeit der Logo-Platten noch bestätigen.
- Weiterleitungen in Next: `statusCode: 301` statt `permanent: true` (gibt 308). Beim lokalen Testen alten `next-server` wirklich beenden, sonst antwortet noch der alte Stand.

### 2026-11-14 · Story-Video (Lisa und die Bäckerei)
- Kritik der Gründer am Video mit „Nora“: Stimme klingt alt, zu wenig Effekte, gezeigte alte Website war eine Karikatur. → Helle Stimme „Chloe“ (ElevenLabs v4, Median ~267 Hz), jede Zeile einzeln erzeugen (exakte Zeiten, bessere Betonung).
- Vorher/Nachher immer mit **demselben, echt wirkenden Betrieb** zeigen (hier erfundene Bäckerei „Morgenduft“, alt = typische Seite von 2014, neu = modern); im Abspann „Beispiel-Geschichte · Betrieb und Personen erfunden“. Keine erfundene Erfolgsgeschichte als echt ausgeben.
- Gewünscht: Videos, die erst wie eine Geschichte wirken und nicht wie Werbung; Preis nicht ins Story-Video, sondern in den Beitragstext.
- Kosten: 8 Sprechzeilen + 6 Stimmproben + 4 Bilder ≈ 25 Credits.

### 2026-11-13 · Werbevideos für FOAV
- Kritik der Gründer: Computerstimme (Piper) „lustlos“, erstes Social-Video „Schwachsinn“ → Stimme nur noch über Higgsfield `elevenlabs_v4` (4 Stimmen erzeugen, Tonhöhen-Spanne messen, lebendigste nehmen; „Nora“ = 15 Halbtöne). 4 Stimmen ≈ 5,5 Credits.
- Higgsfield-Dateien liegen auf `d8j0ntlcm91z4.cloudfront.net` (in der Umgebung „Standard“ freigegeben) → Download per curl geht.
- Video-Regeln (Recherche): Hook + Angebot in 3 s, Bewegung ab Bild 0, eine Idee, 7–20 s, Untertitel Wort für Wort, Schnitt alle 1–2 s, Teilen-Aufruf, Schleife. Stil, der gefiel: Glasrippen, Verlaufs-Schrift, MacBook, Kacheln mit Unschärfe, echte Bewegungsunschärfe (90 Bilder/s + `tmix`).
- Farben auch im Video: Schwarz/Silber/Weiß, nur Sterne gelb (Blau-Violett wurde abgelehnt).

### 2026-11-10 · Sabine van den Boom, Konzept C „Der Weg“
- Kritik der Gründer: erster Entwurf „wie jede andere Seite“, weil ich die 3 Konzepte übersprungen habe → **nie ohne 3 Konzepte und Wahl bauen**, auch nicht bei Verkaufsentwürfen.
- Technik „Der Weg“: SVG-Pfad über alle Abschnitte (Punkte aus Abschnitts-Positionen, Catmull-Rom → Bezier), zeichnet sich per stroke-dash beim Scrollen, Spitze bei 62 % Bildschirmhöhe, Marker leuchten auf; Hintergrund wird von kühl zu warm (Sonnenaufgang). Handy: senkrechte Schiene links.
- Mittige Abschnitte: Linie nie durch Überschrift/Kreis führen, sondern links vorbei (Selbstprüfung hat das gefunden).

### 2026-11-09 · Verkaufsentwurf Sabine van den Boom (Coach, München-Solln)
- Verkaufsentwürfe brauchen kein eigenes Repo: `public/entwurf/<name>-<zufall>/index.html` in diesem Repo, Pfade absolut, Aufruf `foav.de/entwurf/<slug>` (Rewrite `afterFiles` in `next.config.mjs`), `/entwurf/` ist in robots gesperrt + `noindex`. Eigenes Repo erst nach Kauf.
- Bilder der alten Website: Jimdo-Bildserver ist im Container gesperrt (Proxy 403) → Firecrawl-Screenshot der Seite (1920 px bzw. fullPage) und zuschneiden.
- Unaufgeforderte Werbe-E-Mails sind verboten (§ 7 UWG, auch B2B) → Brief per Post mit QR-Code oder persönlicher Besuch.
- Konzept für ruhige Branchen (Coaching/Therapie): warmes Papier, Serif (Instrument Serif) + Figtree, Porträt im Bogen, ein Scroll-Moment (Werte-Wörter leuchten nacheinander auf), Preise offen nennen.

### 2026-11-15 · Fehler: `@property` mit kurzem Namen
- `@property --w` (für eine Wisch-Animation) hat global die NFC-Variable `--w: min(30vh, 20vw)` ungültig gemacht → ganze NFC-Seite verschoben. Registrierte Properties immer mit eindeutigem Präfix benennen (z. B. `--immo-w`) und vorher `grep -- '--name'` im Template.
- Kunde mag keine übereinander liegenden Bilder/Videos → Vorher/Nachher lieber nebeneinander mit Pfeil und Nummern.

### 2026-11-15 · Social Media (Instagram + TikTok über Metricool)
- Metricool-Marke „foav.de“ (blogId 8127810) mit Instagram @foav.de und TikTok verbunden. Bio, Name, Profilbild, Highlights kann nur der Mensch in der App ändern; Beiträge plant Claude über Metricool.
- Instagram/TikTok laden Videos nur von öffentlichen Adressen → Datei nach `public/social/` legen, pushen (Production folgt dem Zweig), dann planen.
- Impressum auf Social Media: höchstens 2 Klicks (§ 5 DDG) → eigener Bio-Link „Impressum“ + Fußzeile auf foav.de/links.
- Instagram: max. 5 Hashtags; KI-Inhalte mit `isAiGenerated`, TikTok `isAigc` + `commercialContentOwnBrand`.
- Anleitung und Texte: `marketing/social-media/PROFIL.md`.

### 2026-11-09 · Start des Lernbuchs
- Gründer-Kritik bisher: Seiten sehen „alle gleich aus“ → immer erst 3 Konzepte, ein Helden-Element, Vorlage des Kunden ernst nehmen (siehe `foav-website`).
- Gewünscht ist hochwertige Scroll-Animation wie bei Apple/Awwwards; Weg: Higgsfield-Video → Einzelbilder → Canvas + GSAP ScrollTrigger.
- Werbevideos werden lokal mit Playwright (Einzelbilder) + ffmpeg gerendert; Dateien > 100 MB lehnt GitHub ab → mit `-crf 21 -maxrate 9M` neu kodieren.
- GitHub-App kann keine neuen Repositories anlegen (403) → Gründer legen sie selbst an (Private, README an) und geben sie unter github.com/apps/claude/installations/select_target frei.

## Feste Regeln (aus Erfahrung)

- Gründer wollen Antworten auf Deutsch, kurz, einfach, ohne Fachbegriffe.
- Nie erfundene Bewertungen oder Kundenstimmen, auch wenn darum gebeten wird.
- foav.de ist monochrom (Graphit/Weiß/Grau); Akzentfarben wurden dort mehrfach abgelehnt. Für Kundenseiten gilt das nicht – dort die Marke des Kunden.
- Name der Firma immer „FOAV“, nie „foav.de“ oder „F&D Solutions“.
- Anrufen ist nur Notfall-Kanal; Bestellweg: Paket wählen → Fragebogen → Warenkorb/Bezahlen.

## 17.11. – Werbefilme, die nicht nach KI aussehen
- Kritik: alles beige/gleichfarbig, zu glatt. Was geholfen hat: **gemischte Farben und Materialien mit klarer Designsprache** (z. B. Oliv-Samt + Cognac-Leder + Walnuss + Perserteppich + ein Bild in Burgund/Ocker), Abend/Blaue Stunde mit **geschichtetem warmem Licht** (Stehlampe, Tischlampe, Bilderleuchte, gedimmte Papierlampe) gegen kühles Blau draußen, Kamera und Objektiv nennen (Sony A7R V 24 mm bzw. ARRI Alexa Mini 35/50/100 mm), „uncluttered, considered“, keine Wörter wie cozy/luxury/aesthetic.
- Startbilder immer gpt_image_2_6 **quality high, 2k** (2,75 Credits) – die 0,25-Credit-Bilder waren ein Hauptgrund für den KI-Look. Videos kling4_0 1080p image-to-video (5 s = 16,25, 8 s = 26 Credits); Seedance 2.5 1080p kostet 80 je 5 s.
- Wohnung: leeres Foto als `image_references` → Geometrie blieb exakt. Start-/Endbild (leer → eingerichtet) mit kling4_0 klappt sauber, auch Tag → Abend. Zwei 8-s-Fahrten vom selben Startbild (eine rückwärts abgespielt) ergeben eine durchgehende 16-s-Fahrt.
- Café-Szenen ohne Hände/Menschen, Bewegung nur Regen, Dampf, Spiegelungen, Kamerafahrt → alle 4 Clips im ersten Versuch brauchbar. Außenclip brauchte ~17 Minuten Rechenzeit.
- Nachtrag 17.11.: Kunde fand den neuen Café-Spot schlechter als den alten → zurückgesetzt. Wohnung: „Möbel stehen sinnlos verteilt“ – **bei virtueller Einrichtung immer die Anordnung vorgeben** (Sitzgruppe: Sofa an der Wand, Couchtisch ~40 cm davor, Sessel ~1 m gegenüber auf demselben Teppich; Esstisch als eigene Zone; Pflanze in eine Ecke; „no furniture floating alone in empty space, real furniture sizes“). Damit kam ein glaubwürdiges Wohnzimmer heraus.

## 18.11.2026 – Persönliche Briefe an Betriebe in Solln
- Kunde wollte keine Angebotsliste, sondern: „was ist bei diesem Betrieb negativ, und wie lösen wir es“. Aufbau je Brief: Überschrift = größte Schwäche, Steckbrief (Google, Website, Instagram), 2–3 Punkte „Aufgefallen → Unsere Lösung + Preis“, dann alle Angebote in einer Zeile, Besuchsangebot, „Ihre Nachbarn aus Solln“.
- KI-Recherche (Firecrawl-Agent) irrt oft: „Website lädt nicht“ war 2× falsch, 2 Betriebe waren geschlossen/übergeben. Negative Befunde immer selbst nachprüfen, sonst nicht schreiben. Branchenwörter per Regex vorsichtig: „Fischer“ ≠ Fisch, „Meisterbetrieb“ enthält „eis“.

### 2026-11-23 · NFC-Platte: Kante und Live-Zweig
- 3D-Kante per `box-shadow`-Stufen: verschiedene Grautöne je Stufe zeigen sich als Linien → alle Stufen fast gleich grau. Der Versatz liegt in der Ebene der Platte; bei `rotateZ` zeigt er schräg → Lücke auf einer Seite. Lösung: Versatz gegen die Drehung ausgleichen (`--sx: -sin θ`, `--cy: cos θ` je Einsatzort). Aufdruck-SVG (r = 99,5) deckt die Platte nicht ganz → `background` auf `.disc` füllen, sonst Spalt zum Durchschauen.
- „Ich sehe es nicht“ nach einem Push: erst prüfen, aus welchem Zweig die Live-Seite baut (seit 20.11. Cloudflare aus `claude/sharp-cerf-sdkvuk`). Mit `curl` auf foav.de nach einem eindeutigen Text suchen, statt anzunehmen, dass es online ist.

### 2026-11-24 · Ladezeit Handy, Café-Film im Handy-Startbild
- Lighthouse aus der Sitzung: `npx lighthouse` mit `CHROME_PATH=/opt/pw-browsers/chromium-*/chrome-linux64/chrome` und `--chrome-flags="--headless=new --no-sandbox --proxy-server=$HTTPS_PROXY"`; PageSpeed-API hat kein Tageskontingent. Immer 3 Läufe, Einzelwerte schwanken stark (einmal 70, sonst 88–90).
- Größter Hebel war Datenmenge, nicht Code: Videos mit `autoplay`/`preload` luden auf dem Handy 3,7 MB, obwohl unsichtbar → alle Videos `preload="none"` ohne `autoplay`, Start nur per `keepPlaying` beim Sichtbarwerden; versteckte Hero-Geräte per `<picture><source media="(max-width:700px)" srcset="data:…1px">`. Handy 6–7 MB → 0,7 MB beim Öffnen, Optik pixelgleich (Screenshot-Vergleich).
- Gründer wollten den Café-Film auch auf dem Handy oben: 6-s-Zusammenschnitt `hero-spot.mp4` (0,9 MB) liegt per `%`-Position genau auf dem iPhone-Bildschirm im Startbild (`.lineup-m__scr`, eigene Kamera-Insel), lädt erst 1,2 s nach `load`, nicht bei Datensparmodus/2G, blendet beim ersten Bild ein.

## 25.11. Renderings, flüssiges Scrollen, Selbstprüfung
- **Scroll-Animationen auf dem iPhone:** per JS gesetzte Werte laufen dem Finger hinterher („buggt beim Swipen“). Besser: CSS scroll-driven animations (`view-timeline` / `animation-timeline: view(block 0px)`, nur transform/opacity), JS nur als Ersatz. **`view()` rechnet `scroll-padding-top` mit ein** → `view(block 0px)` bzw. `view-timeline-inset: 0px` setzen, sonst sitzen die Stufen zu früh.
- **Messfehler vermeiden:** `scrollTo(0, y)` scrollt bei `scroll-behavior: smooth` nicht sofort → Tests mit `scrollTo({top, behavior: 'instant'})`.
- **Bildfolgen (Tag → Nacht) müssen deckungsgleich sein:** KI-Varianten immer mit dem besten Bild als Referenz erzeugen und danach per OpenCV (SIFT + Homographie, bei leeren Wänden ECC auf Kantenbild) ausrichten. Halbierte Vorher/Nachher-Bilder und automatisches Hin-und-her-Blenden fand der Gründer schlecht; ein Regler mit deckungsgleichem Paar funktioniert.
- **Film statt Wischen** war dem Gründer zu langsam („dauert zu lange“): lieber vom Nutzer gesteuert (Scroll), dafür kurz (≈ 2,5 Bildschirmhöhen).
- **Gründer will sich auf Renderings spezialisieren:** Renderings auf der Startseite gleichwertig zeigen (große Karte im Angebot, Neubau-Abschnitt, Regler), Renderings-Seite beginnt direkt mit dem Bild, wenig Text oben.

## Barcode: „schon wieder FAQ-Optik“ (2.12.)
- Kritik: Leistungen als Textzeilen mit Haarlinie (Name · Satz · Pfeil) wirken wie eine FAQ-Liste, auch wenn sie zur Stilrichtlinie passen. **Regel: Leistungen nie als reine Textliste; immer mit echtem Bild aus einer Kundenarbeit** (hier: aufklappende Plakatwand, am Handy Wischreihe mit 78 % Kartenbreite).
- Bilder mit viel eingebrannter Schrift (Mailing, Social-Video mit Untertiteln) stören als Plakatgrund → ruhigen Videoframe mit ffmpeg ziehen (`-ss 5 … crop=iw:ih*0.74:0:0`) und Bildunterschrift auf dunklem Verlauf.
- Jede Arbeit nur einmal auf der Startseite (Tunnel, Bühnen, Leistungs-Plakate teilen sich die 10 Arbeiten); doppelte Wände streichen.
- Lange Kundennamen in `nowrap`-Riesentiteln: Schriftgröße per Faktor `--k = min(1, 8.5/Zeichen)` oder Kurzname mit vollem Namen für Screenreader.
- Audit-Hinweis: „Wort über Bildschirmrand“ in einer Wischreihe ist gewollt; trotzdem `scrollWidth == innerWidth` prüfen.

## Barcode: Unterseiten so hochwertig wie die Startseite (3.12.)
- Leistungsseiten wirkten schwach: Text lag auf Plakaten mit eigener Schrift (kika „I bin a kika!“), dazu ein einsamer Absatz „Was wir machen“. **Muster „Kopf über Plakat“:** Überschrift + Satz + Anfrage-Knopf auf Schwarz, darunter das Bild groß und unberührt (nur kleines Namensschild). Text nie auf Bildern mit eingebrannter Schrift.
- Beispiele einer Leistung als dieselben farbigen Markenbühnen wie auf der Startseite → Unterseite fühlt sich wie Startseite an, ohne neuen Baustein.
- Leistungsumfang als große Wortzeile (fett/hell im Wechsel) statt Liste. **Falle:** Inline-Spans ohne Leerzeichen dazwischen + `nowrap` brechen nie um → Seite am Computer 2× zu breit. Immer mit `" ".join(...)` verbinden.
- Querformat-Plakat (21:9) nur mit Film/Bild, das den Anschnitt verträgt; TV-Spots schneiden Köpfe ab → Standbild nehmen.

## Barcode: Zeitstrahl „sieht nach KI aus“ (3.12.)
- 4 Spalten mit 01–04, Linie oben, Überschrift + Satz je Schritt = Standard-Baustein jeder KI-/Vorlagen-Seite. **Regel: Ablauf nie als Zeitstrahl/Spalten mit Nummern.** Besser: Schritte als große Schriftzeilen („Zuhören. Ihre Aufgabe, …“, Schritt fett, Rest hell), eine Zeile je Schritt (Schriftgröße deckeln, damit nichts umbricht), Markenmoment (hier roter Scanner-Strich, der die Zeilen einmal liest).

## Barcode: „Startseite dynamischer“ (3.12.)
- Ohne neue Bausteine: Überschriften steigen einmal aus Maske (clip-path), Bilder öffnen sich aus Ausschnitt (clip-path inset 7 % + scale 1.12), Linien ziehen sich, Strichcode-Schluss wird Strich für Strich „gedruckt“ (rect scaleY mit `transform-box: fill-box`, Verzögerung je Strich), Computer leichte Parallaxe (`translate`, nicht auf Touch).
- **Falle:** Ein per `clip-path: inset(0 0 100% 0)` ganz ausgeblendetes Element meldet IntersectionObserver nie als sichtbar → Elternelement beobachten. Nach dem Aufdecken die Klassen wieder abnehmen (clip-path schneidet sonst Schatten ab).
- Prüfen: ganze Seite in 300-px-Schritten durchscrollen und zählen, ob noch etwas versteckt ist.

## Erster Bildschirm: keine toten Momente (Barcode, 3.12.)
- Scroll-Hero mit mehreren Stationen (Intro → Arbeit 1 → Arbeit 2): in Schritten von 10 % des Scrollwegs Screenshots machen. Jeder Moment braucht Text oder ein klares Motiv. Intro erst ausblenden, wenn das erste Motiv schon halb da ist (überblenden statt Pause).
- Ein Scroll-Film braucht ein Ende: eine Schlusszeile mit echter Aussage (hier „Von Porsche bis Caritas.“ = erste und letzte echte Arbeit) und einem Link weiter. Hintergrund dabei abdunkeln, sonst ist die Schrift über bunten Kacheln schlecht lesbar.
- Falle: `style.visibility = ""` fällt auf das CSS zurück (dort `hidden`) → immer ausdrücklich `"visible"` setzen.
- Videos am Handy prüfen (Barcode, 3.12.): mit Playwright in iPhone-Emulation jedes Video ins Bild scrollen und prüfen, ob `paused` false ist und `currentTime` weiterläuft. Vorher mit ffprobe prüfen: H.264, yuv420p, `moov` vorne (faststart). Filme über 5 MB bekommen eine Handy-Fassung (`data-m`, 960 px, crf 25).
- Bewegung im Hero: eine ständige, langsame Drehung (5°/s, beim Scrollen schneller) zeigt sofort, dass etwas lebt. Bei Software-Grafik (swiftshader) ist sie aus, also zum Testen den Renderer-Namen im Browser überschreiben.
- Scroll-Film mit Schlusszeile: das Scroll-Zeichen bis zum Ende stehen lassen, sonst hält man die Schlusszeile für das Seitenende (Gründer, Barcode 3.12.).
- Neuladen = immer ganz oben (Inline-Skript im `<head>`: bei `reload` `scrollRestoration = "manual"`, Hash weg, `scrollTo(0,0)`, nach dem Laden wieder `"auto"`, damit der Zurück-Knopf seine Position behält).
- Fuß-Aufruf nicht auf jeder Seite gleich (Barcode, 3.12.): Startseite allgemein („Lassen Sie uns reden. Gern bei einem Kaffee.“), Leistungsseiten mit Frage zum Thema („Eine Kampagne geplant? Lassen Sie uns reden.“), Arbeiten „Ihre Marke als Nächstes?“. Nie so tun, als wären die gezeigten Arbeiten alle Kunden (Barcode hat für viel mehr gearbeitet): „Eine Auswahl“ statt „Zehn Marken“ oder „die elfte“. Prüfen, ob der Satz schon direkt davor steht (Agentur-Seite hatte zweimal Kaffee). Kein zweites großes Logo direkt unter einem großen Strichcode/Bildzeichen.
- Flüssig scrollen (Barcode, 3.12.): Parallax nie aus `getBoundingClientRect` des verschobenen Elements rechnen (misst die eigene Verschiebung mit → Zittern); Lage einmal messen, dann nur mit `scrollY` rechnen. Seitenfarbe nicht per `body`-Hintergrund überblenden (ganze Seite neu gezeichnet), sondern zwei feste Ebenen mit `opacity` (dann `body` transparent, `html` schwarz). Keine `clip-path`-Animationen auf großen Bildern/Filmen, kein `backdrop-filter` über laufenden Videos.
- Texte vor Übergabe einmal komplett aus dem HTML ziehen und lesen (Gründer fand „Wir fokussieren auf die Marke“ statt „fokussieren uns“).

## Barcode: Film als Ausgang des Tunnels, flüssiger Tunnel (3.12.)
- Gründer wollten den Imagefilm der alten Startseite „in der Röhre“. Lösung: Der Film ist der Ausgang des Tunnels. Er wächst nach dem Abschluss-Satz aus der Mitte und füllt das Bild (`.tun__film`, scale + opacity). Bei „Bewegung reduzieren“ steht er als normales Band darunter.
- Flüssig halten bei WebGL-Röhren: ausgeblendete Elemente nicht in jedem Bild neu berechnen; die Röhre nicht zeichnen, solange etwas sie ganz verdeckt; Stilwerte nur bei Änderung schreiben; `antialias: false`; Auflösung höchstens 1,25 (Computer) bzw. 1,6 (Handy).
- Messung mit Software-Grafik ohne echte GPU: von 35 auf 41 fps. Skript, Stil und Layout zusammen kosten nur ca. 60 ms für den ganzen Tunnel; der Rest ist Zeichnen. Ein echtes Gerät ist schneller, trotzdem immer am echten Handy gegenprüfen lassen.
- Nachtrag (3.12.), immer noch „nicht flüssig“: Weichzeichner (`backdrop-filter`) auf der festen Kopfleiste entfernt. Über WebGL oder laufenden Videos muss der Browser ihn in jedem Bild neu berechnen; besser eine fast deckende Fläche. `body { overflow-x: clip }` entfernt (iPhone: klebende Bereiche zittern), vorher auf allen Seiten geprüft, dass nichts seitlich übersteht. Scroll-Rechnungen nur, wenn das Element in Bildschirmnähe ist (IntersectionObserver). Videos, die gleich groß erscheinen, vorladen. Tunnel von 500 auf 430 Bildschirmhöhen gekürzt, damit der Weg zum Film nicht zu lang wird.
- Nachtrag 2 (3.12.), „immer noch nicht flüssig, muss perfekt sein“: Ein Chrome-Trace zeigte, dass die Seite selbst kaum rechnet (Zeichnen von Elementen 10 ms, Skripte 40 ms für den ganzen Tunnel); der Rest war Software-Grafik. Gefühlte Ruckler kamen vom Mausrad in Stufen und von doppelter Glättung. Lösung: **Lenis** (weiches Scrollen, lokal in `assets/vendor`, nur bei Maus/Trackpad, nie am Handy, nicht bei „Bewegung reduzieren“; Menü und Video-Fenster rufen `lenis.stop()`), der Tunnel folgt dann direkt ohne eigene Glättung. Dazu eine Sicherung: Ist die Bildzeit im Schnitt über 22 ms, wird die WebGL-Auflösung stufenweise gesenkt (bis 55 %). Einblenden mit rootMargin −4 % statt −14 %, damit beim Scrollen keine leeren Flächen stehen. Vorsicht: Vor einer Änderung prüfen, ob eine spätere `!important`-Regel sie ohnehin aufhebt (Kopfleiste hatte längst keinen Weichzeichner mehr).
- Nachtrag 3 (4.12.), „komplett am hängen“: **Lenis war ein Fehler.** Es hängt das Scrollen an den Haupt-Thread. Gemessen am MacBook-Fenster mit Retina (DPR 2): mit Lenis Stillstände bis 367 ms, ohne höchstens 50 ms. Wieder entfernt. Regel: kein JS-Smooth-Scroll auf Kunden-Websites; das native Scrollen läuft auf dem Compositor und bleibt flüssig, auch wenn die Seite rechnet. Leistung immer mit `deviceScaleFactor: 2` messen (echte Laptops), nicht nur mit 1. Bei „ruckelt“ ohne Gerätenamen: um eine Bildschirmaufnahme bitten, dann gezielt messen statt raten.
- Nachtrag 4 (5.12.), Gründer: Tunnel hängt auf iPhone Safari, Mac Safari und Mac Chrome („bleibt stehen, läuft hinterher, wackelt“). Ursachen: (1) eigene Glättung (`p += (tp - p) * k`) zusätzlich zur Glättung von Mac/iPhone, deshalb lief der Tunnel hinterher. Headless-Chrome scrollt mit dem Mausrad sprunghaft, das hat in die Irre geführt. Scroll-Fortschritt im rAF direkt aus `scrollY` lesen. (2) Zoom und Drehtempo hingen am Scrolltempo und pumpten bei ungleichmäßigem Scrollen; Drehung jetzt konstant. (3) Video und großes Bild wurden erst mitten im Scrollen geladen; jetzt nach `load` vorladen und `img.decode()`. (4) Safari: kein `clip-path` um laufende Videos, keine großen Blur-Schatten an Elementen, die sich jedes Bild ändern. Bei Ruckel-Meldungen immer zuerst Gerät und Art abfragen (AskUserQuestion mit Auswahl ging sofort).
- Nachtrag 5 (5.12.), Gründer: „zeitverzögert, liegt evtl. an der Scroll-Geschwindigkeit; egal wie schnell man scrollt, die Animation soll nur in einer bestimmten Geschwindigkeit laufen“. Umgesetzt als Verfolger mit Höchsttempo: `want = clamp((tp - p) * 9, ±VMAX)`, `pv += (want - pv) * dt * 9`, `p += pv * dt`, `VMAX = 0.3` Tunnel/s. Beim Verlassen des Tunnels auf `tp` springen. Lehre: Kunden beschreiben „hängt“ oft als zu schnelle Sprünge beim schnellen Wischen; nachfragen mit Auswahl (AskUserQuestion) brachte die Lösung, die vier Runden Raten nicht brachten.
- Nachtrag 6 (5.12.): Gründer-Screenshot (Mac Chrome) zeigte treppige Kachelkanten. Beim Drehen flimmern harte Kanten und feine entfernte Bilder; das wirkt wie Ruckeln. Lösung: Kanten im Shader mit `fwidth` glätten (OES_standard_derivatives, Farbe × Abdeckung), Atlas auf 2er-Potenz skalieren mit `generateMipmap` und anisotroper Filterung, Auflösung Computer bis 1,75. Keine automatische Auflösungs-Senkung nach rAF-Takt (Stromsparmodus = 30 Bilder/s wird fälschlich als „zu langsam“ erkannt).

### Barcode – Gesamtprüfung vor Kundentermin (5.12.)
- „Röhre schief“: dauerhafte Drehung lässt die Röhre beim Stehenbleiben schräg wirken. Besser: in festen Schritten drehen (40° = eine Kachelreihe), so dass jede Arbeit gerade vor der Kamera steht.
- Medien mit `width`/`height`-Attributen brauchen im CSS `height:auto`, sonst übernimmt der Browser die Attribut-Höhe: leerer Rahmen um ein Video (kika) bzw. gestauchtes Bild bei `max-height` + `max-width` (PAYBACK-Flyer). Prüfskript `lbox.js`: vergleicht Seitenverhältnis von Box und Medium auf allen Seiten der Sitemap.
- Prüfreihenfolge vor Übergabe: Ganzseiten-Screenshots Handy (zusammengekachelt) → Medien-Seitenverhältnis → JS-Fehler (Computer/Handy/reduzierte Bewegung) → Überlauf → alle Videos laufen → Formular (Fehler + Erfolg) → interne Links/Anker.

### Barcode – Unterseiten „sieht oft das Gleiche“ (5.12.)
- Kunde fand Arbeiten/Leistungen/Agentur nicht überzeugend, weil überall dieselben 10 Motive kamen. Lösung ohne Erfundenes: **Standbilder aus den echten Filmen des Kunden** ziehen (`ffmpeg -nostdin -ss <t> -i film.mp4 -frames:v 1`, erst Kontaktbogen `fps=1/1.5,scale=320:-2,tile=6x5`). Szenen mit eingeblendeter Schrift oder Logo unten meiden (stören die Bildunterschrift).
- Agentur ohne Teamfotos: Filmstreifen (Endlos-Laufband aus Szenen, pausiert bei Maus), Geschäftsführung als ein großer Satz mit Namen, drei Zusagen aus echten Leistungen, Branchen-Liste mit den Kunden, die wirklich passen (Branche ohne Beispiel ohne Namen lassen).
- Leistungen-Übersicht als nummerierte Kette (01–05) mit Leistungs-Chips und je 2–4 Beispielkarten statt abwechselnd Bild/Text – wirkt weniger wie eine Liste.
- Kachelwand mit `grid-auto-flow: dense`: Lücken vorher mit kleinem Simulator für Computer UND Tablet nachrechnen (Spannweiten durchprobieren).
- `ffmpeg` in einer `while read`-Schleife braucht `-nostdin`, sonst frisst es die Eingabezeilen.
- CSS-Nachträge für den Computer immer in `@media (min-width:…)` setzen, sonst überschreiben sie später die Handy-Regeln (Agentur-Kopf stand am Handy zweispaltig).

### Barcode – zu viele Projektbilder wirken klein (5.12.)
- Kunde: „Wenn überall dieselben Projekte zu sehen sind, denkt man, das Unternehmen hatte nur wenige Projekte.“ Regel: **Jedes Projekt höchstens auf Startseite, Arbeiten und seiner eigenen Seite zeigen**; Unterseiten (Leistungen, Agentur) brauchen eigene Bildsprache, Kunden nur als Textnennung („Zum Beispiel für …“).
- Umsetzung: Leistungen mit echtem Code-128-Strichcode je Leistung (Encoder in `build.py`, Tabelle vorher gegen einen bekannten Code geprüft), Linie wird beim Erscheinen mit rotem Laser „gedruckt“ (clip-path, nur mit JS-Klasse `scan-js`, sonst unsichtbar ohne JS). Agentur: eigener Imagefilm statt Projekt-Laufband. Leistungsseiten: 1 Beispiel, weitere Leistungen als Textzeilen.
- Bei wenigen Referenzen Kunden um mehr Namen/Logos und Fotos von Team und Büro bitten.
- Nachtrag: 5 Strichcode-Karten untereinander gefielen nicht („mach die Seite ganz anders“) – gleiche Grafik fünfmal wirkt eintönig und sagt nichts über den Inhalt. Neu: **roter Faden** (Leistung „Roter Faden über alle Kanäle“ als Bildidee): SVG-Linie, die per JS durch die Punkte der Abschnitte läuft und sich beim Scrollen zeichnet (stroke-dashoffset, Länge→y-Tabelle, Abschnitte abwechselnd links/rechts, Kurve nur im Abstand zwischen Abschnitten), große Kontur-Ziffern, Handy gerade Linie links. Lehre: ein Motiv einmal groß statt fünfmal klein.
- Agentur danach an den roten Faden angepasst: Kennzahlen als Stationen an einer roten Linie, Geschäftsführer als große Namen mit rotem Punkt, drei Zusagen mit Kontur-Ziffern an einer Linie. **Listen mit Trennlinien (Nummer · Titel · Text rechts) wirken für Kunden wie FAQ** („mach dieses FAQ-Mäßige weg“) → Branchen als Raster aus Karten (4 Spalten, Handy 1 Spalte kompakt). Keine `hyphens:auto` bei breiter Display-Schrift in schmalen Karten („Personalwe-sen“).
- Arbeiten-Seite attraktiver: stummes Showreel als breites Band oben (21:9, Handy 4:5, Knopf „Mit Ton ansehen“ öffnet das Vollbild-Fenster), Zähler „10 Arbeiten, eine Auswahl“ (passt sich dem Filter an), Kacheln mit Nummer, roter Rahmen + „Ansehen“ beim Zeigen, Einblenden pro Kachel. **IntersectionObserver mit threshold 0.25 auf einem Element, das höher als der Bildschirm ist, feuert nie** → bei langen Rastern jede Kachel einzeln beobachten. Schluss-Satz „Mehr zeigen wir Ihnen gern persönlich.“ gegen den Eindruck „nur 10 Kunden“.
- Unscharfe Kachel (Kunde: „Porsche-Foto nicht in hoher Qualität“): Bild war nur 407 px hoch, `object-fit: cover` skaliert nach der **Höhe**. Bei sehr breiten Motiven `sizes` nach der gezeigten Breite rechnen (Kachelhöhe × Bildverhältnis), nicht nach Kachelbreite, und Ausschnitte aus der großen Vorlage passend zum Kachelformat schneiden. Mit `img.currentSrc` + Box-Größe bei deviceScaleFactor 2/3 nachmessen.
- Unscharfe Szene **im Video** (Kunde: „im Showreel ist das Porsche-Bild unscharf“): Szene aus der großen Vorlage neu gerechnet statt neu erzeugt. Ablauf: Bilder per ffmpeg als rawvideo lesen, je Bild SIFT-Abgleich mit der Vorlage (OpenCV, `estimateAffinePartial2D` + RANSAC) → Zoom/Lage je Bild, Messrauschen mit quadratischem Polyfit glätten, Vorlage erst mit INTER_AREA verkleinern (sonst Flimmern), dann `warpAffine` (INTER_CUBIC, WARP_INVERSE_MAP), Farbe je Kanal per Verstärkung+Versatz an die alten Bilder angleichen, alle übrigen Bilder unverändert, neu kodieren (x264 crf 19, faststart) und unter **neuem Dateinamen** einbinden (Cache). Schnitte vorher/nachher prüfen. Außerdem: Knopf „Mit Ton ansehen“ war falsch, die Reels haben **keine Tonspur** → vor Ton-Versprechen `ffprobe` prüfen.
- Überschriften (Kunde zu „Inhabergeführt“: „zu oft“, zu „Ideen aus dem Tal“: „hat keine Bedeutung“): ein Merkmal nicht auf jeder Seite wiederholen; Wortspiele mit Ortsnamen wirken nur für Insider. Besser den **eigenen Claim des Kunden** nutzen (Barcode: „Marke schärfen. Wirkung steigern.“ aus dem Imagefilm). Suchbegriffe wie „inhabergeführt“ bleiben in Meta-Beschreibung/Schema.
- Scroll-Animation am Seitenanfang (Kunde: „ist das zu viel, kommen die Leute nicht vorbei?“): Länge in Bildschirmen messen (`offsetHeight/innerHeight`). Barcode-Tunnel war 4,3 (Handy 3,8) von 13 Bildschirmen → auf 2,8 / 2,6 gekürzt, Höchsttempo VMAX 0,3 → 0,42, Knopf „Überspringen“ (springt ohne Glätten hinter den Tunnel, Fokus auf den nächsten Abschnitt). Richtwert: Einstiegs-Animation höchstens ca. 2 Wischer, Überschrift + Hauptknopf im ersten Bild, immer ein Ausweg.
- Nachtrag: nach dem Kürzen „es hängt so stark“ (Mac, ruckelt). Ich hatte dem neuen Knopf „Überspringen“ `backdrop-filter: blur` gegeben, direkt über der WebGL-Röhre – genau der bekannte Fehler. **Über Canvas/Video nie Weichzeichner, auch nicht bei kleinen Knöpfen**; Prüfskript: alle sichtbaren Elemente mit `backdropFilter != none` im Tunnelbereich auflisten. Außerdem: kürzerer Tunnel = weniger Zeit zum Laden → Film am Tunnelende jetzt 1,5 s nach `load` vorladen statt bei 25 % Fortschritt.
- Nachtrag: Gründer schickte Handyvideo vom Mac-Bildschirm (60 fps). **Auswertung Bild für Bild** (mittlere Differenz aufeinanderfolgender Bilder, Dock abgeschnitten): Röhre allein flüssig, aber während kika/Porsche nach vorne fliegen 3–4 gleiche Bilder, dann Sprung (≈15–20 fps). Behoben in der Flugphase: Seitenverhältnis nicht mehr jedes Bild per `offsetWidth` messen, kein `clip-path`-Zuschnitt pro Bild, keine runde Maske um die matrix3d-Karte, Video erst abspielen, wenn die Karte vorne steht (vorher lief es während des 3D-Flugs). Lehre: Handyvideo vom Bildschirm ist das beste Messgerät, wenn Headless keine echte GPU hat.
- Nachtrag: danach „Röhre flüssig, hängt noch bei den Arbeiten“ (Chrome, Mac). Lösung: **die fliegende Arbeit nicht mehr als DOM-Element (matrix3d über dem Canvas), sondern im selben WebGL-Canvas zeichnen** – zweites Programm, Viereck mit perspektivisch richtiger Textur (q-Koordinate über Diagonalenschnitt), Textur = Poster/Bild als 2er-Potenz mit Mipmaps; vorne (v 0,78–1,12) übernimmt das echte Element mit Video, beim Wegfliegen aktuelles Filmbild einmal in die Textur. Der CSS-Nebel über dem Canvas musste dafür in den Röhren-Shader (gl_FragCoord, gleiche Verläufe), sonst lag er über der Karte. Regel: alles, was sich pro Bild in 3D bewegt, in **ein** Canvas.

### Barcode – Kacheln fehlen in der WebGL-Röhre nur am Mac (6.12.)
- Gründer: „Kacheln verschwinden aus der Röhre und bleiben weg“ (Mac Chrome), hier headless nicht nachstellbar. Lehre: Zustände, die eine Kachel ausblenden (`hid`-Uniform, Karte im Canvas, DOM-Karte), **jedes Bild neu aus der aktuellen Position berechnen**, nie nur beim Übergang setzen; in Ruhe alle Flug-Karten aus dem Canvas löschen und die DOM-Karte `visibility:hidden`; Textur-Hochladen (`texImage2D` aus Video) in try/catch, damit ein GPU-Fehler nicht den ganzen Bildlauf stoppt. Beim Verlassen des Tunnels Merker (`fshown`) zurücksetzen.
- **Ursache gefunden (6.12.):** nicht der Code, sondern der **Browser-Speicher**. `tun-atlas.webp` wurde unter gleichem Namen ersetzt (alte Fassung: kika/Porsche-Felder leer #111), `/assets/*` hat 7 Tage Cache, per JS geladene Bilder holt Chrome auch nach Cmd+Shift+R aus dem Speicher. Lehre: **jede Bild-/Film-Adresse bekommt einen Fingerabdruck** (`?v=<md5>`; Barcode: `stamp()` in `src/build.py`, Atlas-URL in `main.js` von Hand). Gilt für alle FOAV-Seiten mit langem Cache: geänderte Datei = neue Adresse.
