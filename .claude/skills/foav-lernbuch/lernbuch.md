# FOAV-Lernbuch

Neueste Einträge oben. Regeln, die immer gelten, stehen ganz unten.

## Einträge

### 2026-11-25 · Search Console nach Hosting-Wechsel
- Prüfen: Canonical/Sitemap/robots zeigen auf dieselbe Adresse, auf die die Seite wirklich weiterleitet (bei foav.de war es apex vs. www). Google-Bestätigung per DNS-TXT beim Nameserver-Wechsel mit umziehen. Bei Kunden-Websites von Anfang an eine Adresse festlegen.
- Parallel arbeitende Sitzungen: vor jedem Push `git fetch` + mergen; Website-Änderungen auf beide Zweige (sharp-cerf = Cloudflare-Build, hopeful-goodall = Standard).

### 2026-11-24 · Mail-Empfang nach Umzug der Nameserver
- Checkdomain-Mailpaket + Nameserver bei Cloudflare: Gateway lehnt eingehende Mails mit „451 relay not permitted“ ab, bis der Checkdomain-DKIM-Eintrag `cloudpit._domainkey` (TXT, Wert vom Support) in der neuen DNS-Zone steht. Bei Kunden mit Checkdomain-Mail **vor** dem Nameserver-Wechsel beim Support den DKIM-Eintrag anfordern und mit umziehen. Prüfen per Resend-Log („Delivery Delayed“ → Klick zeigt SMTP-Code).
- „Anfrage kommt nicht an“ (29.12.): Zuerst in Resend das Konto **„davystubenrauch“** ansehen (das Konto „foav“ ist leer). Fehlt die Mail dort ganz, wurde sie nie verschickt. Bewiesen (FOAV-94HLR9, Chrome): Der Browser füllte das unsichtbare Spam-Textfeld automatisch aus, dann zeigte die Seite „Danke“ und verwarf die Anfrage. Jetzt kommt sie mit „[Spam-Verdacht]“ im Betreff an, gilt für Anfrage, Fragebogen und Bestellung. Das Spam-Feld ist jetzt ein Kästchen (Checkbox), das füllt kein Browser aus. Bei Kundenseiten genauso bauen: nie ein verstecktes Textfeld, nie still verwerfen.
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

## 18.12. Social-Reels, die nicht wie Werbung wirken
- Gründer: „Man soll nicht direkt merken, dass es Werbung ist.“ Bewährter Aufbau (15–25 s, 9:16):
  1. **Hook im ersten Bild** als Frage oder Behauptung zum Problem des Kunden, max. 10 Wörter, Text schon in Bild 0 (Vorschaubild), kein Logo.
  2. **Ein Bild pro Satz**: Punch-ins, Rauszoomen, alle 0,7–2 s eine neue Einstellung, Whoosh bei jedem Schnitt.
  3. **Aha-Moment**: Riser → Boom + Blitz + kurzer Wackler, genau beim Ergebnis (Verwandlungs-Clip 2,3× schneller).
  4. **Auflösung + Fakt** („Das nennt man virtuelles Home Staging“), Vorher/Nachher übereinander.
  5. **Preis nur nebenbei** („Kostet übrigens nur 15 € pro Bild“), keine Preistafel, kein „Link im Profil“ im Film (steht im Beitragstext).
  6. **Schluss: Frage für die Kommentare**, letztes Bild = erstes Bild → nahtloser Loop.
- Untertitel: Geist 800, weiß mit schwarzer Kontur, Schlüsselwort in weißer, leicht schräger Box, Mitte des Bildes (nicht unten, dort liegen TikTok-Knöpfe). KI-Hinweis klein unten.
- Stimme: geklonte Stimme „FOAV Sprecher“ (Higgsfield-Element `86f70a7a-4a22-41d3-b6af-70b223977bdc`, aus `marketing/social-video-4/stimme-mann.wav`), `elevenlabs_v4` mit **stability 0.25, similarity 0.85** → meiste Höhen und Tiefen (`pitch.py` misst das). Satzzeichen steuern die Betonung („Leer. Kalt. Und viel zu klein.“, „…“ für Spannungspause). Eleven v3 gibt es auf Higgsfield nicht. Stimme in Sätze schneiden (Pausen per silencedetect) und einzeln platzieren, atempo 1.08.
- Ton: Musik per sidechaincompress unter die Stimme, Effekte selbst erzeugt (`sfx/`), Lautheit −14 LUFS **als eigener zweiter Schritt** (loudnorm im großen Filtergraph hat den Ton auf 0,05 s gekürzt).
- Werkzeug: `marketing/reel-baukasten/` (`reel2.py plan.json`, Beispielpläne in `beispiele/`). Epidemic-Sound-Effekte von Higgsfield sind hier nicht ladbar (Host gesperrt).
- Recht: trotz Content-Look TikTok-Schalter „eigene Marke“ an, isAiGenerated/isAigc an. Metricool verlangt für TikTok einen `title`.
- Figuren-Videos (Strichmännchen, bunte 3D-Welt) gehen im Code mit Skill `3d-animator`, Higgsfield nur für die Stimme. Nie Roblox-Optik/Marke. Plan: `marketing/social-3d-nfc/PLAN.md`.

## 18.12. Regeln der Gründer für Social-Videos und Higgsfield (verbindlich)
- **Kein Preis in Videos** (weder Stimme noch Untertitel noch Endkarte), sonst klickt niemand auf die Seite. Preis höchstens auf der Website. Auch Beitragstexte ohne Preis, stattdessen „Link im Profil“. Werkzeug: `marketing/reel-baukasten/cut.py` schneidet eine Szene samt Stimme/Untertitel/Effekten heraus.
- **Higgsfield, strikte Credit-Disziplin:**
  1. Nie KI-Videos für Websites, Apps, Handy-Displays, Text-Overlays oder UI-Animationen. Im Schnittplan als „Echtes Screenrecording (0 Credits)“ markieren bzw. im Code bauen (Playwright wie `social-video-4/5`).
  2. Standard: Clips 3–5 s, Batch-Größe 1, zum Testen.
  3. **Keine Videogenerierung ohne Freigabe der Referenzbilder** (Character Sheet + Location Sheet) durch die Gründer.
  4. Bei Fehlern zuerst prüfen, ob es am Referenzbild oder am Prompt liegt, nie blind neu rendern.
  5. Prompts im natürlichen Smartphone-/UGC-Look: kein Kino-Look, kein Hochglanz, kein „commercial lighting“.
- Erste Freigabe-Vorlage: Character Sheet „28-jähriger Mann, navy Pullover“ (Job f4d4eb1e-0924-4a31-8283-2195b687548b, Scratchpad `social/ugc/character-sheet.png`).
- Gebäude/Räume: nie ein Haus in ein Weitwinkel-Grundstücksfoto setzen lassen (wird winzig, falsche Proportionen). Besser abgenommene Bilder (Website-Neubau mit Pool) zuschneiden und mit Higgsfield-Upscale schärfen; Kamerafahrt nur aus einem fertigen Standbild (nur Kamera bewegt sich).

## 18.12. UGC-Reel „Max vor dem Café“ (Websites)
- Gründer wollen: **langsamer** (nicht 14 s Hektik, lieber ~25 s), **mit Stimme** (FOAV Sprecher, Gedanken in Ich-Form + Untertitel), **kein KI-Schild im Bild**. KI-Kennzeichnung dann über Plattform-Häkchen (Instagram isAiGenerated, TikTok isAigc) und „(Beispiel, mit KI erstellt)“ im Beitragstext.
- Ablauf, der funktioniert hat: Character- + Location-Sheet → Startbild → Freigabe → kling3_0 5 s (Clip 2 startet mit letztem Bild von Clip 1) → Website-Teile als echtes Screenrecording (Playwright, 0 Credits). Kosten gesamt ca. 30 Credits.
- Stimme als **eine** Aufnahme für alle Zeilen, danach an den Pausen zerschneiden (silencedetect) und auf die Bilder legen: Ton bleibt gleich.
- Bild muss zur Zeile passen: Standbild halten, solange die Stimme davon spricht (z. B. Cookie-Banner).
- **Aussprache FOAV in Stimmen (neu ab 19.12., ersetzt „F. O. A. V.“): als ein Wort „Forf“**, danach „Focus on Aesthetic Value“. Im Sprechtext „Forf“ schreiben (ElevenLabs liest „FOAV“ sonst buchstabiert); Ende „Forf punkt d e.“. Gründer: „es muss FORF ausgesprochen werden“.

## Gelernt aus Videos
- (Einträge nach Skill `foav-video-lernen`: Datum, Quelle, Regeln)
- 19.12.: Gründer: „Beispiel mit KI erstellt muss weg“ → in **keinem** Social-Video/-Bild mehr eingeblendet (auch nicht klein unten). KI-Kennzeichnung nur über die Plattform-Häkchen (IG `isAiGenerated`, TikTok `isAigc`) und den Satz in der Caption. `reel2.py` blendet standardmäßig nichts mehr ein. Schilder „Vorher/Nachher“ bleiben ohne Zusatz.

### 23.12. abends – Thema muss sofort klar sein
- Gründer zu `Sonne`: Bewegung sehr gut, aber man versteht nicht, dass es um Websites geht. Das Thema gehört als Wort und als erkennbares Bild an den Anfang.
- Platzhalter-Kästen wirken nicht wie Websites. Echte Fotos, Menü, Knopf und Farbe zeigen.

### 23.12. nachmittags – Das Gezeigte muss selbst stark sein
- Gründer zu `Entsteht`: nichts Besonderes, amateurhaft, „AI-Slop“. Weiche Bewegung rettet kein schwaches Motiv.
- Vor dem Animieren fragen: Würde jemand dieses Standbild teilen? Wenn nicht, Motiv wechseln.
- Vorhandenes Material zuerst komplett als Bogen ansehen. Das stärkste (Villa bei Tag, Abend, Nacht in gleicher Ansicht) lag ungenutzt da.

### 23.12. mittags – Vorführung statt Werbung
- Gründer: gut, aber zu sehr Werbung. Es soll etwas vorgeführt werden, mit Wow wie in den Referenzen.
- Vor dem Bauen Referenz und eigenen Film als Bildbogen nebeneinanderlegen. Der Unterschied war sofort zu sehen: ruhige Fläche und ein Ding, das sich verwandelt, gegen Farbflächen und Slogans.
- Schrift benennt nur, was man sieht. Das Können zeigt sich im Ablauf (Zeiger drückt, Farbe wächst, Rad dreht), nicht im Satz.

### 23.12. – Umbau der sechs Filme
- Gründer: nicht jeden Film aus Glas bauen. Glas nur, wo es passt und echt aussieht. Die ganze Breite der Vorlagen nutzen (Wortreihen, Farbräume, Listen, Filmstreifen, wandelnde Karten).
- Realistisch heißt: Gerät und Platte kommen aus dem Blender-Studio, freigestellt, und nur der Bildschirm wird gezeichnet. Das war bei Handy, MacBook und Platte der größte Sprung.
- Große Geräte füllen das Bild, ein Wort reicht dazu. Helle Farbräume wirken teurer als schwarzer Hintergrund mit Licht.

### 22.12. – Vier Morph-Filme (Dateien vom Gründer: Bézier für ElevenLabs, Opal, „Morphing“ im Apple-Stil, holo)
Gründer: „So sollen die Videos rüberkommen … nicht genau gleich, aber in dem Stil.“
- Ein Ding trägt den ganzen Film und verwandelt sich (Punkt wird Buchstabe, Knopf wird Karte). In 16 bis 24 s kaum ein Schnitt.
- Eine Verwandlung dauert 0,2 bis 0,4 s, kippt leicht und schwingt aus. Danach 0,5 bis 1 s lesbar, ein Gedanke pro Sekunde.
- Wörter hüpfen einzeln herein, die Zeile rückt nach. Das Wort spielt seine Bedeutung („Slower“ zieht nach, „Closer“ kommt näher).
- Viel leere Fläche, ein Ding in der Mitte, ganze Räume wechseln die Farbe. Farbe wächst aus dem Ding heraus.
- Musik 120 bis 130 BPM, Verwandlungen liegen auf dem Schlag, jede hat ein eigenes Geräusch.
- Übernommen im Film `Punkt` (Website-Reel). Nie Texte, Figuren oder Marken der Vorbilder.

### 19.12. – Reel @thejimmy.vision „launch video“ (Instagram, 54 s, Datei vom Gründer)
- Format: Handy filmt einen Laptop in dunklem Raum mit farbigem Licht dahinter, **eine einzige Handaufnahme** ohne Schnitt (einziger Schnitt = Endkarte mit Handle). Wirkt echt, nicht wie Werbung.
- Hook: Hand drückt in Sekunde 1 eine Taste („Play“), dazu oben die ganze Zeit eine feste weiße Textbox mit einer Frage an Firmeninhaber („Was, wenn dein Betrieb … hätte?“).
- Auf dem Bildschirm läuft ein Motion-Design-Film: kurze Wörter einzeln eingeblendet (Problem → „wir machen es einfach“ → Name/Logo), dann echte Programm-Oberflächen schwebend in 3D, Mauszeiger klickt, Fortschritt in %, am Ende Logo + Knopf.
- Lang (54 s) geht, weil sich auf dem Bildschirm alle 1–2 s etwas ändert; außen bleibt alles ruhig.
- Für FOAV: gleiches Prinzip mit eigenem Inhalt (z. B. Kunden-Website als Mini-Launch-Film), Bildschirm-Inhalt per Code/Screenrecording (0 Credits), Licht warm statt lila (monochrome Marke). Nicht übernehmen: Text, Lila-Look, Musik, fremde Marken.
- 19.12.: Launch-Reel (Motion-Design wie @thejimmy.vision, aber FOAV): schwarz mit Bernstein/Blau/Violett-Licht, Wort-für-Wort-Text (Geist + Instrument Serif kursiv mit Farbverlauf), leuchtende Kugel, Lichtblitze bei Szenenwechseln, echte foav.de-Aufnahmen in schwebenden Handys, feste weiße Frage-Box oben. Gründer: **nicht auf dem Laptop abspielen**, das Reel ist der Film selbst. Musik selbst per numpy gebaut (Pad + Puls + Arpeggio), Quelle `marketing/launch-reel/`.
- 19.12. Launch-Reel v3: Gründer „noch nicht ganz flüssig“ → Ursache: Bildschirm-Aufnahmen hatten zu wenige Bilder (30 Bilder für 2 s) und waren schon selbst verlangsamt; Lösung: Aufnahmen **linear, etwa ein Bild pro 60-fps-Bild** (120 Bilder für 2 s), kein schnelles Kamera-Zittern (sin(t·40)) bei Schnitten. Ausgangslage zeigen: **echte, „normal schlechte“ Laden-Website** (erfundenes „Café am Eck“, kein echter Betrieb): lädt lange, Computer-Layout winzig am Handy, springt beim Laden, Cookie-Banner, Speisekarte nur als PDF – jeweils ein ✕-Schild dazu, damit man versteht, *warum* sie schlecht ist. Nicht übertreiben (kein Besucherzähler, kein Comic-Sans).


## 20.12. Marketing-System
- Vorlage der Gründer: Grafik „40 Agenten, 8 Abteilungen“. Ehrlich umgesetzt mit dem, was wirklich angebunden ist: ein Claude, Skill `foav-marketing`, Marken-Gehirn `marketing/brain/`, Zentrale (Artifact mit Datenbank) für Freigaben + Wochenbrief, zwei Runden pro Woche (Mo/Do 07:13), damit Kosten und Tokens klein bleiben.
- Nicht automatisierbar (offen sagen): Kommentare/DMs lesen und beantworten (Metricool-Tools können das nicht), E-Mails an info@foav.de (Checkdomain-Postfach, kein Zugriff), Kalt-Akquise per Mail (rechtlich nicht erlaubt) → Briefe/Besuche durch die Gründer.

## 20.12. Webseiten-Reel v2 nach Render-Standard
- Umsetzung in Remotion (`marketing/webseiten-video/src/Reel.tsx`): Kamera-Rig als Summe von `spring()`-Schritten je Schlüsselbild (damping 15, stiffness 120 → leichter Overshoot) + leichtes Dauer-Driften, Fokuspunkt per `transform-origin` + `translate` in die Bildmitte. Bewegungsunschärfe = Geschwindigkeit des Rigs zwischen zwei Bildern. Tiefenschärfe automatisch, wenn ein Text-Beat `focus` hat (Bühne blur 14 px, brightness .65).
- Weißer Text auf weißer Website war unlesbar → solche Beats als Fokus markieren (Bühne abgedunkelt) und starker weicher Textschatten.
- Karten, die die Kamera anfliegt, müssen ihren Inhalt **vorher** geladen haben (t0 vor dem Anflug), sonst sieht man leere Flächen.
- 20 min Rendern für 46 s; Fehler in 3 s per `--frames=a-b --muted` neu rendern und mit ffmpeg `trim/concat` einsetzen.


## 20.12. Renderings-Reel + Master-Prompt (Video-Pipeline)
- Gründer-Kritik an den Bad-Bildern: „hängende Toilette, keine komische alte“ und „WC an derselben Stelle wie im Vorher-Bild, Proportionen müssen stimmen“. Bei Vorher/Nachher immer ein Vergleichsbild nebeneinander legen (Fenster, Decke, WC-Mitte prüfen) und den Gründern zeigen. Folgebilder (anderes Material, Abendlicht) aus dem neuen Nachher-Bild erzeugen, nicht aus dem alten.
- Seit 20.12. abends gilt `marketing/pipeline/MASTER-PROMPT.md`: Briefing kommt von außen (ohne Brief stoppen), nichts unbestätigt posten, Paket in `marketing/pipeline/exports/<datum>_<slug>/`.
- Safe Zone STRICT ist viel enger als gedacht: Text nur y 288–1248, x 120–888, rechts unten (x ab 780, y ab 840) TikTok-Knöpfe. Folgen: Schrift höchstens ~100 px bei zwei Wörtern pro Zeile, Mittelachse x 504 statt 540, alles Wichtige der Endkarte in der oberen Bildhälfte. Damit die untere Hälfte nicht leer ist: Ergebnisbild unten stehen lassen und nach oben weich in Obsidian auslaufen lassen.
- Bedienelemente (Schalter, Knöpfe) auf der Bildschirm-Ebene bauen, nicht in der 3D-Bühne: sonst wandern sie mit der Kamera aus der Safe Zone.
- Betonung ohne zweite Schrift: Fokus-Wort 100 %, Rest 58 % Deckkraft (Geist 700).
- Statt nachgebautem Papierblatt („Vorlage“): Beschriftungen mit dünner Linie und Punkt direkt am Bild (Messing, Schiefer, Eiche), Bild dabei 30 % abdunkeln.
- Technik: Remotion schreibt `yuvj420p`; für `yuv420p` mit ffmpeg `scale=in_range=full:out_range=tv,format=yuv420p` neu kodieren. Lautheit in zwei Durchgängen (`loudnorm … linear=true`), sonst trifft man −14 LUFS nicht genau. Safe-Zone-Prüfung per `DEBUG=1 node stills.mjs` und `marketing/pipeline/tools/qa_sheet.py`.
- Frame 0 muss ohne Ton lesbar sein: ersten Text-Beat 0,7 s vor Bild 0 starten lassen, dann steht er im ersten Bild schon.
- **Fehler von mir:** Ich hatte ein Eck-Label „KI-Visualisierung“ ins Video gebaut, weil es im Master-Prompt steht, obwohl `no-go.md` seit 19.12. sagt: kein KI-Hinweis im Video. Gründer 20.12.: „Das darf niemals im Video stehen, allgemein nirgends. Das Video wird nur gekennzeichnet.“ → Nie wieder KI-Text in Video, Titelbild oder Caption; nur Plattform-Schalter. Wenn eine neue Vorgabe einer älteren Regel der Gründer widerspricht: die Regel der Gründer gilt, und vorher nachfragen statt die neue Vorgabe still umzusetzen.

## 20.12. foav.de auf monochrome Design-Tokens
- Farben stehen nur noch in `design/tokens.css`; neue Komponenten nutzen `var(--studio|surface|muted|graphite|obsidian|on-dark|border…)`, nie eigene Hex-Werte. Nach Änderungen am Template immer `python3 design/build.py v20`.
- Vorgehen, das funktioniert hat: (1) alle Farbwerte zählen und nach Zweck sortieren, (2) Vorher-Screenshots aller Seiten (Computer + Handy, bildschirmweise), (3) automatischer Ersetzungslauf nach festen Regeln **mit Schutzliste für Geräte-Mockups** (Selektoren wie `.gr`, `.mac__`, `.iphone`, `.disc`, `.kf__cam`, `.lp__plate`), (4) Einzelfälle von Hand, (5) Nachher-Screenshots: gleiche Seitenhöhen = Layout unverändert, (6) Kontrast-Skript über alle Texte.
- Falle: Ein alter Variablenname kann das Gegenteil bedeuten (`--on-dark` war „Text auf dem hellen Band“). Vor dem Wiederverwenden eines Namens alle alten Verwendungen umbenennen.
- Falle: Muted-Gray #6E6E73 reicht auf dunklen Flächen nicht (3,6:1). Sekundärtext auf Dunkel = `--on-dark-muted` (72 %, ca. 9:1).
- Cards in Surface-Gray verschwinden in grauen Bändern. Lösung: `--card` als Variable, im Band auf Studio-White gestellt.
- Ohne Farbe müssen Zustände anders erkennbar sein: Fehler fett + kräftiger Rahmen, Auswahl gefüllt in Obsidian, Fokus-Ring Obsidian.

## 20.12. Video 01 „Website-Kontrast“ (erstes Video nach externem Brief)
- Ablauf, der funktioniert hat: Brief ablegen → Widersprüche sammeln und als Auswahlfragen stellen (Zahl ohne Beleg, Preis im Video, fehlendes Gerät, fehlende Messung) → erst Startbilder, dann bauen. Zwei Fragerunden waren nötig; beim nächsten Mal alles in eine Runde packen.
- Gründer zu unbelegten Zahlen: lieber an die Aussage auf foav.de angleichen („ab 1.000 €“) als eine große Zahl ohne Beleg.
- Geräte ohne 3D-Modell: Higgsfield-Startbild mit **ausgeschaltetem, schwarzem Bildschirm** vor einfarbigem Hintergrund. Hintergrund per Kanal-Verstärkung exakt auf die Flächenfarbe ziehen, Display-Ecken per Kanten-Scan + Linien-Fit vermessen, Aufnahme mit `cv2.warpPerspective` einsetzen und die Plate mit Screen-Überblendung darüberlegen: die echte Glasspiegelung bleibt. Als fertigen Clip in Remotion abspielen (kein matrix3d nötig).
- Nano Banana erzeugt bei „floating“ gern ein Geisterbild über dem Laptop → im Prompt „one single laptop, nothing else“ und Ergebnis prüfen; auf einfarbigem Hintergrund lässt es sich sauber übermalen.
- **Echte Bildschirmaufnahmen ohne Ruckeln:** Playwright `page.clock.install()` vor dem Laden, `pauseAt(now + 2000)`, dann je Bild `clock.runFor(1000/60)` + Screenshot. Alles, was über `requestAnimationFrame`/`performance.now` läuft (Lenis, GSAP, eigene Ticker), bewegt sich dann exakt in 60 Bildern pro Sekunde.
- Für „echte Website zeigen“ SPIRULI nehmen (liegt als lauffähige Seite im Repo), nicht Villa Scogliera (nur Bildschirmfotos). Vor Veröffentlichung braucht es das OK von SPIRULI. (Nachtrag: Für Werbung ohne Freigabe-Frage die eigene Beispielseite Villa Scogliera als gescrollte Bildschirmfotos nehmen, siehe nächster Abschnitt.)
- Zoom über große Spannen exponentiell rechnen (`s = a·(b/a)^z`), sonst wirkt er am Ende ruckartig; kleines Restbild über die Größe ausblenden statt über die Zeit.
- Lautheit: selbst gebauter Ton mit hohen Spitzen landet bei −18 LUFS; `tanh`-Begrenzung im Mix, dann trifft loudnorm −14.

## 20.12. Video 01, zweiter Anlauf: „Der 15.000-€-Reality-Check“
- **Warum der erste Film durchfiel** (Gründer: „macht keinen Sinn, keine Hook, keine Message, nichts, worauf die Leute warten“): Die Entscheidungen zu den Widersprüchen (Zahl kleiner, kein Preis) hatten dem Konzept beide Enden genommen. Lehre: Wenn Antworten auf Rückfragen die Idee des Videos aushöhlen, **vor dem Bauen sagen**, dass die Aussage nicht mehr trägt, und nicht einfach bauen.
- Was ein Werbevideo für die Gründer braucht: Schmerzpunkt im ersten Bild, ein offenes Versprechen („warte auf den Preis am Ende“), sichtbare Beweise, Auflösung mit Zahl am Schluss, dann erst Logo.
- Unbelegte Zahl lösen die Gründer mit **„bis zu“** (statt sie zu streichen oder stark zu verkleinern).
- Hand mit Handy: Higgsfield-Bild mit schwarzem Bildschirm, 9:16, als **ganzes Bild** nutzen (kein Freistellen). Finger vor dem Bildschirm per Hautfarbe halten (Rot minus Blau > 26, etwas aufgeweitet und weichgezeichnet), Notch als eigene Maske, oben eine Statusleiste in der Farbe des Seitenanfangs, sonst rutscht der Seitenkopf unter die Notch.
- Ganzseitige Bildschirmfotos im Display scrollen: Zeilen in Bruchteilen eines Pixels mischen (zwei Nachbarzeilen gewichtet), dann ruckelt nichts. Reicht als „Website im Gerät“, wenn es keine lauffähige Seite gibt.
- Flächenwechsel (#FAFAFA → #F3F3F5) über einem eingesetzten Video: einfarbige Fläche mit `mix-blend-mode: multiply` einblenden, dann geht der Clip-Hintergrund exakt mit.
- Match-Cut Laptop → Handy: Zoom auf die Bildschirmmitte + Unschärfe in 0,35 s, neue Szene startet bei 150 % unscharf und läuft aus; 6 Bilder überblenden.
- Schnitte auf ein Beat-Raster legen (100 BPM = 36 Bilder) und die 0,1 s Abweichung vom Brief melden. Stille vor der Preis-Auflösung: Mix im Fenster hart auf null, sonst klingen Hallfahnen hinein.
- Wisch mit Bewegungsunschärfe: SVG-Filter `feGaussianBlur stdDeviation="x 0"`; die bewegte Ebene braucht `overflow: hidden`, sonst zieht ein nicht abgedunkelter Rand durchs Bild.
- Safe Zone: große Preise in der Zone der TikTok-Knöpfe (y 840–1260) enden rechts bei x 780; lieber Schrift kleiner als Karte verschieben.

## 21.12. Marketing-Runde „Woche“ (KW 52)
- **Metricool hinkt hinterher:** Am Montag um 07:15 Uhr war nur das Reel vom 19.12. in den Daten, die zwei Reels vom 20.12. und alle TikTok-Videos fehlten (TikTok lieferte nur „5 Follower, Stand 16.12.“). Zahlen für Samstag/Sonntag erst in der Donnerstag-Runde nachtragen, nicht als „0“ werten.
- **Erste echte Zahl:** Wohnung-Reel (19.12., Instagram): 184 Aufrufe, 142 erreicht, 5 Likes, 0 gespeichert, 0 geteilt, im Schnitt 4,8 s gesehen, 72 % wischen in den ersten 3 Sekunden weg. Meine Deutung (ein einzelner Wert, kein Vergleich): das erste Bild (leere Wohnung) hält nicht; das fertige Ergebnis gehört in Bild 0. Niemand speichert → ein Format zum Speichern fehlt (Checkliste, Karussell).
- **Captions gegen `no-go.md` prüfen, bevor ein Paket als fertig gilt:** In den Captions von Video 01 standen „unsere Beispielseite“ und „ab 399 €“. Beides verbietet `no-go.md` (kein „Beispiel“, kein Preis in Captions). Die Ausnahme für den Preis galt nur für das Bild im Video, weil der Brief ihn vorgibt. Am 21.12. aus Manifest und Upload-Anleitung entfernt.
- **Akquise per Firecrawl:** `firecrawl_scrape` mit `mobile: true` und Format `screenshot` liefert ein Bild in 360 px Breite (Link auf storage.googleapis.com, von hier ladbar). Schwächen sieht man dort sofort (Menü füllt den Bildschirm, Text bricht je Buchstabe um, Logo abgeschnitten). `firecrawl-maps businesses/search` gibt Bewertungszahl und „geöffnet“ (10 Credits je Betrieb). Hinweise im Quelltext, die sich lohnen: `generator` (Jimdo), leerer Seitentitel, Platzhalter in Bildbeschreibungen, Jahreszahl im Upload-Ordner. Liste: `marketing/akquise/2026-KW52.md`.

## 21.12. Film 01 „0,3 Sekunden“ (Editorial Brand Film, 13 s)
- **Zahlen im Brief vor dem Bauen prüfen.** „0,3 Sekunden“ hat keine Quelle; die bekannte Studie nennt 0,05 s (Lindgaard u. a. 2006) und misst Attraktivität, nicht Vertrauen. Vorgehen: wie im Brief bauen, die Zahl an **einer** Stelle im Code halten (`CLAIM`), im Manifest unter `open_notes` melden, Captions so schreiben, dass sie die Zahl nicht wiederholen.
- **Randloses Motiv aus der eigenen Beispielseite:** Titelbild der Seite (1600×900) als Referenz, ein Higgsfield-Bild „gleiches Haus, gleiche Kamera, ohne Schrift, hochkant“ (2 Credits, 1536×2752). Ergebnis immer neben das Titelbild der Seite legen und vergleichen. Das Bild ist zugleich das Startbild für einen späteren Higgsfield-Clip.
- **Tiefe aus einem Standbild:** zweite Kopie des Bildes, per Verlaufsmaske nur unterhalb der Pool-Kante sichtbar, mit `scaleY` (Ursprung an der Kante) etwas schneller gestreckt. Naht bleibt geschlossen, weil nur senkrecht gestreckt wird.
- **Überblenden statt Durchscheinen:** Beim Zoom in den Bildschirm die neue Ebene **über** die alte legen und einblenden. Liegt sie darunter, sieht man sie nur rund um das Gerät (harte Kante für 3 Bilder).
- **Langsame Fahrt auf Text:** von 96,5 % auf 100 % wachsen lassen, Ursprung an der linken Safe-Zone-Kante. Wächst der Text über 100 % oder liegt der Ursprung in der Mitte, wandert er aus der Safe-Zone.
- **Match-Cut „zurück ins Handy“:** Handy-Clip startet bei 250 % (Bildschirm füllt das Bild) und fährt auf 118 % zurück; am Schnitt zeigt der Bildschirm dasselbe Motiv wie das Vollbild davor.
- **Ton:** zu hohe Spitzen nicht mit einem harten Begrenzer lösen, sondern die Schläge leiser und den Puls lauter mischen, dann auf −14 LUFS skalieren (Spitze höchstens −1 dB). Pegel je Abschnitt mit numpy ausgeben. `ffmpeg … ebur128` nur mit `-nostats … | tail` lesen, sonst kommen hunderte Zeilen. Den Klang selbst kann ich nicht hören: im Paket ausdrücklich als „nicht geprüft“ melden.
- **Technik:** Den neuen Ton nicht neu rendern, sondern unter das fertige Bild legen (`-map 0:v -map 1:a -c:v copy`). Suche im ganzen Repo (`grep -r`) läuft wegen der Videos über 2 Minuten; nur in den nötigen Ordnern suchen.

## 21.12. Video-System `marketing/foav-video` (Remotion) und Stakkato „Ein Satz.“
- Paket der Gründer kam dreimal hintereinander als ZIP, jedes Mal leicht geändert (zuletzt: KI-Stimme mit festen Sprechtexten je Video). Immer das neueste entpacken, mit `diff -rq` gegen das vorige vergleichen und nur die geänderten Dateien übernehmen.
- Remotion in der Cloud-Sitzung: eigener Browser-Download ist gesperrt → vorhandene `chrome-headless-shell` + `gl: swangle` (steht in `remotion.config.ts` und `scripts/lib.mjs`).
- Ein Wort, das die volle Breite nutzt und dann wächst (Ankunft 1,04, Drift, Punch-in), ragt aus der Safe-Zone. Auf `Breite / größter Scale` einpassen und mit Pixel-Messung prüfen (Standbilder ohne Korn, Begrenzungsrahmen je Wort), nicht nur ansehen.
- Loop: Letztes Bild = leere Bühne, erstes Bild = Wort 1 kommt schon an. Der Loop-Check misst deshalb außerhalb des Wort-Rechtecks (`--ignore`).
- Fehlende Tondateien nicht im Code abfragen lassen, sondern vor dem Render prüfen (`calculateMetadata`): Datei in den Ordner legen genügt. Verdrahtung mit Wegwerf-Tönen testen (Riser-Ende auf dem Schlag, Stille danach per `silencedetect`), dann die Töne wieder löschen.
- Das Paket widerspricht an mehreren Stellen früheren Vorgaben der Gründer. Nicht still entscheiden: als nummerierte Fragen in die `CLAUDE.md` des Ordners und im Chat nennen.

## 21.12. Rückmeldungen der Gründer zu Stakkato und Bildschirmfilm
- **Wort-Video (Stakkato), drei Fassungen an einem Tag.** (1) Text aus dem Paket („deine website ist kein flyer. sie ist empfang schaufenster …“): „der Satz macht keinen Sinn, das kann ich nicht lesen“. (2) Sinn-Einheiten mit langen Standzeiten: „kein Rhythmus, sagt zu viel, es muss Fragen aufwerfen wie das Referenzvideo“. (3) Aufbau genau wie das Referenzvideo: Frage, die sich stapelt (kleine Zeile über dem großen Wort), dann ein Wort pro Bild, jedes kürzer, letztes Wort getippt und gibt die Frage zurück („was bringt dir deine website? anfragen · termine · … · oder nichts?“).
- **Regel:** Wenn die Gründer ein Referenzvideo nennen, zuerst das Video selbst Wort für Wort ansehen (ffmpeg, ein Bild je Schnitt), nicht nur die eigenen Notizen. Takt und Aufbau der Referenz übernehmen, eigener Text. Jedes Wort der Liste muss allein eine Antwort auf die Frage vom Anfang sein. Nicht erklären, eine Frage offen lassen.
- **Kein „foav.de“ oben rechts** im Stakkato (Gründer 21.12.). Bei neuen Videos nachfragen, ob das Watermark überall wegfällt.
- **Website im Video zeigen:** Die Beispielseite Villa Scogliera fiel durch („Seite nicht klar, super schlechte Auflösung, man sieht, dass die Fotos KI sind“). Nie einen alten, kleinen Screenshot hochziehen. Echte Kunden-Website nehmen (SPIRULI) und sie **Bild für Bild im Browser aufnehmen**: `marketing/foav-video/scripts/capture-site.mjs` (Playwright, 1,5-fache Auflösung, `page.clock` hält die Zeit der Seite an und stellt sie je Film-Frame um 1/60 s weiter; CSS-Animationen über `document.getAnimations()` pausieren und von Hand weiterstellen). So laufen Scroll-Animationen und klebende Abschnitte der Seite echt im Film. Ein Ganzseiten-Screenshot kann das nicht.
- SPIRULI: Die Zutaten-Bilder weiter unten (fliegende Früchte) sehen nach KI aus, dort nicht anhalten. Der Film bleibt im oberen Teil (Start, Getränk, „Alles drin“ 0/5 → 5/5).

## 21.12. Bildschirmfilm: Website auf einem Laptop statt im Vollbild

- Gründer zur zweiten Fassung (SPIRULI im Vollbild, Querformat): „soll nicht Vollbildschirm die Website zeigen, sondern auf einem MacBook“. Der Plan aus dem Paket (Film läuft im Vollbild auf einem Laptop und wird abgefilmt) war ihnen beim Ansehen nicht klar: Sie beurteilen jede Vorschau als fertiges Video.
- Regel: Eine Website im Video immer in einem Gerät zeigen (Laptop oder Handy), nie nackt im Vollbild. Videos für die Gründer immer gleich im Hochformat 1080×1920 bauen.
- Erste Umsetzung (abgelehnt): Baustein `LaptopMock`, ein mit CSS gezeichneter Laptop. Gründer: „schon der richtige Laptop, nicht ein komischer 3D-gerenderter Laptop, es muss premium sein wie z. B. eine Apple-Werbung, auf dem Niveau eines Milliarden-Unternehmens“ und „mit allem, einer richtigen Message, Hook … du hast ein ganzes Script“.

## 21.12. Laptop-Video: Foto statt Zeichnung, Ablauf nach Script

- **Regel: Geräte (Laptop, Handy) im Video sind immer ein Foto oder eine echte Aufnahme. Nie mit CSS zeichnen, nie 3D rendern.** Das wirkt auf die Gründer billig, egal wie sauber es gebaut ist.
- Was funktioniert: ein Foto des Laptops per Higgsfield (Nano Banana 3, 4K, 9:16, frontal, Bildschirm aus, schwarzer Tisch, dunkle Wand; 2 Credits je Bild, zwei Varianten zur Wahl), darauf in Remotion die echte Website als scharfes Rechteck. Das verletzt die Higgsfield-Regel nicht: Die KI erzeugt nur das Gerät mit schwarzem Bildschirm, nie den Bildschirminhalt. Frontales Foto wählen, dann braucht die Website keine Verzerrung und bleibt scharf.
- Damit es echt wirkt: schwarze Fläche im Foto ausmessen und die Website mit etwas Rand hineinsetzen, ganz leises Überstrahlen, Licht des Bildschirms auf der Tastatur, Korn über allem. Ein heller Schein rund um den Deckel wirkt dagegen künstlich. Fehler unterwegs: Eine CSS-Maske schneidet den Weichzeichner am Rand des Elements hart ab; Maske auf ein größeres Eltern-Element legen.
- KI-Foto nie stark vergrößern: Die Tastenbeschriftung ist Buchstabensalat (bei Scale 1,3 nicht zu erkennen).
- Hook: Wenn die Frage lautet „Was wäre, wenn deine Website so aussähe?“, muss die Website nach einer Sekunde zu sehen sein, nicht erst nach fünf. Zusätzliche Textzeilen auf dem kleinen Bildschirm gestrichen (zwei Fragen gleichzeitig, zu klein zum Lesen).
- Bei „Script“ meinen die Gründer die Prompts aus ihrem Paket: Hook-Zeile aus dem Prompt wörtlich nehmen, Ablauf einhalten, Abweichungen nennen.

## 21.12. Motion-Film mit Handy in 3D (Remotion) und Higgsfield-Material einsortieren

- Dateien, die die Gründer „im Ordner eingang/“ nennen, liegen auf ihrem Rechner, nicht in der Cloud-Sitzung. Tragen die Namen eine Higgsfield-ID, lassen sie sich direkt aus dem Konto laden: `show_generations` listet ID, Adresse und Dateiname; `find_assets_by_id` braucht 12 Zeichen, 8 reichen nicht.
- 24/25 → 60 Bilder pro Sekunde: `minterpolate` (mci, aobmc, bidir) gibt saubere Zwischenbilder, verliert aber die letzten Bilder. Vorher `tpad=stop_mode=clone` und mit `-frames:v` auf die genaue Länge schneiden (`npm run fps60`). Rund 2 Minuten je 5 s bei 1080×1920.
- Handy in CSS-3D: Dicke aus vier Seitenflächen plus gestapelten Ebenen für die runden Ecken. `scale` mit drei Werten. `backdrop-filter` taugt nicht für Tiefenunschärfe (Spiegelungen am Rand).
- Übergänge prüft man ohne Video mit dichten kleinen Standbildern (`--scale=0.25`, alle 8 bis 12 Frames): So fiel der Fehler im Flug auf, der in den Einzelbildern der Abnahme nicht zu sehen war.

## 21.12. abends: Vorher/Nachher-Reel „FoavWohnung“ (Remotion, Fotos + Higgsfield-Video)

- **Erst messen, ob Fotos und Video deckungsgleich sind.** Fotos (1530 und 1536 px breit) passten erst mit `objectFit: fill` aufeinander. Das Video war 2 % weiter gefasst und in der Breite anders skaliert als in der Höhe. Eine reine Ähnlichkeits-Messung (SIFT) schwankte um ±0,4°; verlässlich war ECC mit affiner Abbildung (`cv2.findTransformECC`, halbe Auflösung). Ergebnis als CSS-`matrix` auf das Video, dann springt der Schnitt Video → Foto nicht.
- **Immer das letzte Bild einer Video-Einstellung als Standbild ansehen.** `<Video>` aus `@remotion/media` lieferte die letzten zwei Bilder der Datei nicht: Frame 621 war weiß. In den neun verlangten Standbildern wäre das nie aufgefallen, nur im dichten Bogen um den Schnitt.
- **Kleine graue Schrift auf einem Foto vorher auf dem echten Bild prüfen.** Muted-Gray war auf der grauen Altbau-Decke und auf dem Parkett kaum zu lesen. Watermark und Zusatzzeile deshalb in Obsidian; „Beispiel“ blieb wie verlangt grau und ist den Gründern als schwach lesbar gemeldet.
- **Helle Schrift mittig auf einem hellen Raum braucht ein abgedunkeltes Bild**, kein Verlauf unten reicht dafür. Dunkle Schrift oben auf der Decke braucht gar nichts und lässt die Einrichtung frei.
- Schilder: gleiche Kartenposition im Bild für Vorher und Nachher, Zielpunkt in Foto-Koordinaten (fährt mit der Kamera mit). Linienfarbe je Untergrund wählen: hell auf dunklem Parkett, Obsidian auf Teppich, Wand und Fenster.

## 21.12. abends: Motion-Film abgelehnt und neu gebaut, Wohnung mit mehr Bewegung

- **Kritik der Gründer an der ersten Fassung:** „zu schlicht, zu langweilig, Qualität nicht hoch genug, zu wenig Motion mit zu wenig Inhalt, es war nicht klar, was beschrieben wird“. Ursache: ein kleines Handy auf leerem Grund, lange Pausen, und kein Bild sagte, welche Leistung gerade gemeint ist.
- **Regel:** In jeder Szene steht der Name der Leistung und in einem Satz der Nutzen. Das Gerät füllt das Bild. Immer bewegen sich mindestens zwei Ebenen. Jeder Szenenwechsel ist eine Verwandlung (ein Ding wird zum nächsten), kein Schnitt auf leeren Grund.
- **„Sehr nah an der Referenz“ heißt:** Dichte, Kamera, Unschärfe, Farblicht und Tempo übernehmen. Die Farbe holen wir aus eigenen, stark weichgezeichneten Fotos, damit die Marke monochrom bleibt.
- **Kleine Probe vor dem großen Render** (ein Viertel der Größe) und Bildunterschiede messen: findet Sprünge und Stillstand, die Standbilder nicht zeigen.
- **Vorher/Nachher-Reel mit Wucht:** Linien, die sich in den Raum zeichnen (Bodenraster, Maß, Fensterrahmen), machen die Aussage der Schilder sichtbar. Kamera folgt jedem Möbelstück. Zum Schluss wird das Bild zur Karte, dann hat der Satz Platz auf Weiß und verdeckt nichts.

## 21.12. nachts: Raum-Videos Fassung 3, FoavCafe, FoavHandyfoto
- Gründer zur Wohnung Fassung 2: „sah schon sehr gut aus, etwas länger, noch mehr Motion, ein paar mehr Effekte, damit es viral gehen kann“. Allgemein: Prompts immer im Stil der Referenzvideos umsetzen, mehr Farbe und Effekte, „als ob ein Millionenunternehmen dahintersteckt“.
- **„Beispiel“ steht in keinem Video mehr** (Gründer), auch wenn ein Auftrag es noch nennt.
- Länger heißt neue Szenen, nicht strecken: schnelle Nahaufnahmen (dieselbe Ecke vorher → nachher, ein Wort) und ein 3D-Duell mit einer Frage an den Zuschauer.

### 22.12. – Ton für Reels selbst berechnen, Website- und NFC-Reel
- Gründer: „erzeuge die Töne selbst“. Klang per Python (numpy) statt Datenbank: kein Lizenzrisiko, jeder Effekt sitzt auf dem Bild. Vor der Verwandlung dunkel und leise, 12 Bilder Stille, dann Einschlag und Beat.
- Handylautsprecher prüfen: Anteil über 250 Hz messen, er darf höchstens etwa 5 LU unter dem Gesamtton liegen.
- Aufbau, der trägt: Verlust oder Lücke → Hindernisse zeigen statt erklären → Frage → Stille → Lösung in drei Worten → zurück zum Anfang.

## 22.12. – Reels Website und Rendering (Rückmeldungen eines Tages)
- Sauberer Look schlägt Effekte: Partikel, Splitter, Gelb und wackelnde Buchstaben wurden abgelehnt; satte Farbräume (Blau, Orange/Pink, Violett) kamen an.
- Geräte müssen echte Einzelheiten haben (Tastenbeschriftung, Lautsprecher, Metallkorn, Raumfarbe im Metall), sonst wirken sie „gerendert“.
- Eine Beispielseite muss zeigen, was sie dem Betrieb bringt (Tisch aussuchen → reserviert). Ein schönes Produktbild allein überzeugt nicht.
- Jedes Reel braucht einen eigenen Aufbau und je Satz eine andere Schrift-Bewegung.
- Geschichte schließen: Der Verlust vom Anfang (leeres Buch) kommt am Ende als Gewinn zurück (dieselbe Ansicht, Buchung drin).

### 22.12. nachts – Sechs Licht-Filme (eigener Glas- und Licht-Motor)
- „Hochwertig“ heißt für die Gründer: Glas, das wirklich bricht und Licht fängt, wie bei Apple. CSS-Kacheln mit Weichzeichner reichen nicht; dafür gibt es `marketing/foav-video/src/licht/motor.ts`.
- Ein Gegenstand trägt den ganzen Film und verwandelt sich. Jeder Film hat einen anderen Träger, andere Farben und eine andere Schrift-Bewegung.
- Standbilder allein genügen nicht: Der Bogen aus der fertigen Datei hat einen vergessenen Glastropfen gezeigt, den kein Standbild getroffen hatte.
- 23.12. (Film-Technik): Drehende Platten fast von der Kante zogen graue Schlieren (nur im Kontaktbogen der **Drehbilder** sichtbar, nicht in den Standbildern). Behoben in `motor.ts` `geraet`. Vor der Übergabe immer ein paar Bilder mitten in jeder Drehung ansehen. Schwere Stellen (viele Geräte) mit `--teile=2` rechnen, nie zwei Filme gleichzeitig.
- 23.12. abends (Kritik Davy an Sonne/Linien/Tippen/Spiel): „schaut aus wie AI-Slop“, Töne „Katastrophe“. Referenz (Apple-Motion-Erklärvideo) zerlegt: heller Grund, flache gestochen scharfe UI-Elemente, immer nur eine Sache im Bild, eine Form verwandelt sich in die nächste, Wörter kommen einzeln und unscharf, Ton fast nur Stimme. Leuchtkugeln, Farbverläufe, KI-Fotos als Hauptmotiv und Zischer/Schläge/Glocken wirken dagegen billig. Neue Probe `Klar` (`src/videos/Klar.tsx`, reines HTML, rendert in 1 Minute), Ton `klar()` in `ton.py`: weiches Bett, wenige runde Töne.
- 23.12. nachts (Kritik Davy an Probe `Klar`): zu langweilig, zu wenig Bewegung; Baukasten-Gerüst sah fast aus wie die fertige Seite. Gemessen: Referenz steht nur in 15 % der Bilder still, die Probe in 43 %. Neu: Kamera schiebt immer, zwei schnelle Züge auf Details, Karte dreht sich zur neuen Seite, Seite scrollt. Alte Seite = ganz normale Baukasten-Seite, in der sich Kunden wiedererkennen (nicht absichtlich hässlich). Neue Seite beginnt bildschirmfüllend als Szene (Film im Kopf), erst dann fährt die Kamera zurück und zeigt, dass es eine Website ist. Danach steht der Film nur noch in 4 % der Bilder still.
- 24.12. (Kritik Davy an `Klar`, flache Karten): „zu einfach“, es fehlen Farbe und echte Geräte wie in den Referenzen. Neu: MacBook und iPhone aus dem Blender-Studio (`public/studio/pose/*`, freigestellt) direkt in Remotion-HTML; der Bildschirm ist normales HTML und liegt per `matrix3d` aus `ecken.json` auf dem Glas (`Geraet` in `src/videos/Klar.tsx`, `mix-blend-mode: screen` lässt die Spiegelung stehen). Farbe über ganze Farbräume (Türkis, Blau, Pfirsich aus `SPIEL`), die sich als Kreis öffnen, statt über Leuchten. Die neue Seite bricht bildschirmfüllend aus dem Bildschirm und fährt dann ins MacBook zurück. Rendert weiter in etwa 2 Minuten.
- 24.12. (Brief „Senior Motion Designer“ von Davy, gilt für die Angebotsfilme): 100 % monochrom (#FAFAFA, #F3F3F5, #6E6E73, #141416, #0A0B0E, #F4F5F7), Farbe nur aus echten Motiven. Farbräume Türkis/Blau/Pfirsich wieder raus. Ablauf: Referenz-Analyse + Technikliste → OK → Storyboard → Bau → zwei Prüfrunden mit Standbild alle 0,5 s. Tempo 120 (ein Schlag = 30 Bilder), Szenenwechsel auf dem Schlag. `Klar` = Website-Film, 25 s: Punkt → Adressleiste tippt → MacBook → Seite bricht aus → Liste mit aktivem Wort → Handy → Zahl 7 Tage → FOAV.
- 24.12. später: `Klar` verworfen (Davy: nicht reparieren, nichts übernehmen). Neuer Auftrag `Eins` (18 s): nur EIN Objekt, das sich ohne Schnitt verwandelt (Suchfeld → Browserfenster → Handy → Buchungskarte → Mitteilung → Logo), Text steht im Objekt, keine Überschrift über Gerät, keine Laptop-Mockups, keine schrägen Geräte. `MorphShell` + `Camera`, Form-Feder 220/26, klein 400/28. Ablauf: erst 0–5 s bauen, dreimal mit Kontaktblatt (8 Bilder/s) gegen die Referenz prüfen, zeigen, auf OK warten, dann in 5-s-Blöcken weiter.
- 24.12. abends: Neue Vorgabe ersetzt `Eins`: Film `Satz` (20 s) in der Machart des Apple-Morph-Videos (Upload 5a4c5395…). Ein durchgehender Satz über viele kleine UI-Elemente, etwa alle 2 s ein neues; freie Wörter (≥130 px, einzeln, abwechselnd von oben/unten, Blur, Überschwingen) wechseln mit UI; Karten kippen 4–8 Grad und federn zurück; hell #F3F3F5 und dunkel #0A0B0E wechseln; große Zoom-Unterschiede; Farbe nur aus Fotos. Bau in drei Blöcken (0–6,6 / 6,6–12,6 / 12,6–20), je Kontaktblatt 8 Bilder/s gegen die Referenz, jede Verwandlung Bild für Bild, drei Verbesserungen, dann OK abwarten. Ton erst ganz am Schluss.
- 24.12. nachts: `Satz` 0–6,6 s freigegeben (Stil, Federung, Kippen, Wort-Animation bleiben). Neue Regeln der Gründer: Lesepause höchstens 0,5 s, dabei zoomt die Kamera sichtbar weiter (ca. 4 %) und das Element schwebt 6–10 px; Fotos zeigen das ganze Motiv auf hellem Grund; Text in Trefferkarten ≥ 60 px, Nebentext ≥ 40 px; Aussage steht IM Element, nicht darunter; die schönste Karte bekommt 1 s und fast volle Breite. Prüfung je Block: Kontaktblatt 10 Bilder/s + jede Verwandlung Bild für Bild. Suchtext jetzt „Frühstück morgen“, Uhrzeit 9:30.
- 25.12.: `Satz` Block A fast freigegeben. Gelernt: Eine „neue Website“ im Film muss in 0,5 s als hochwertige Website erkennbar sein: Browserfenster mit Leiste (drei Punkte, Adresse), Logo, Menü, großes Foto, Serifen-Überschrift (Instrument Serif), dann weich scrollen (ca. 0,8 s) zu Produkten und Reservierung. Beim Klick weicht die Seite in 10–12 Bildern zurück (kleiner, unscharf), nie schlagartig. Fallende Karten dürfen keinen Text überdecken. Bild-für-Bild-Prüfung findet vor allem leere Formen direkt nach einer Verwandlung: Inhalt 1–3 Bilder nach dem Start einblenden.
- 25.12. später: `Satz` Bild und Ablauf freigegeben, Feinschliff + Ton. Gelernt: Unterlängen brauchen ≥ 40 px Luft zum Button. Großes Logo am Ende der Kamerafahrt nachmessen (Tinte ≤ 880 px, links = rechts; `measureText` liegt bei Geist 800 rund 5 % zu schmal, Buchstabenabstand verschiebt die Mitte). Dunkle Flächen bekommen feines animiertes Korn gegen Streifen. Ton: Effekte über die Frame-Konstanten (`ton.py` → `satz()`), Musik rund 11 dB unter den Effekten, Wechsel auf Dunkel/Hell/Logo auf betonten Schlägen. Export für diesen Film CRF 14 (`npm run final -- Satz --crf=14`). Beim Verschieben von Zeiten per Skript keine Ziffern in Namen (blase2, hell2) mitzählen.

## 24.12. Marketing-Runde „Content“ (KW 52)
- **Nichts gebaut, nichts eingeplant:** kein neuer Brief für ein Marketing-Video, alle Freigaben außer dem Renderings-Reel (27.12.) stehen noch auf „offen“, 24.–26.12. ist frei. Der Film `Satz` läuft im Chat mit Davy und ist noch nicht zum Posten freigegeben.
- **Zahlen (einzelne Werte, wenige Aufrufe, also nur Hinweise):** Bestes Instagram-Reel ist „Öffnungszeiten checken“ (21.12.): 259 Aufrufe, 6,1 s im Schnitt, nur 60 % wischen in 3 s weg (die anderen 72–84 %). Es beginnt mit einer Alltagssituation des Zuschauers statt mit unserem Angebot. Auf TikTok liegt das Wohnung-Reel mit 1.008 Aufrufen und 5-mal Teilen weit vorn. Gespeichert wurde weiter nichts.
- **Metricool:** Die Reel-Kennzahlen heißen `IGRE23` Aufrufe, `IGRE11` erreicht, `IGRE12` gespeichert, `IGRE21` geteilt, `IGRE24` Ø-Zeit, `IGRE30` Wegwisch-Quote; TikTok `TKPO07` Aufrufe, `TKPO10` geteilt. Erst mit `getAnalyticsAvailableMetrics` nachsehen, nicht raten. TikTok liefert weiter nur einen Teil der Videos.
- **Log:** Reels vom 21., 22. und 23.12. standen nicht in `published_log.json` (vor dem Master-Prompt eingeplant); nachgetragen. In der Caption von „Lena“ (20.12.) steht noch ein KI- und Beispiel-Hinweis; ändern können das nur die Gründer in der App.
- **Google-Beitrag:** Freitag 25.12. fällt in die freie Zeit, deshalb als Freigabe für Mo 28.12. vorgelegt.
- 24.12. (Davy schickt vier Referenzen: Holo, ElevenLabs × Bézier, Uber, Suchleiste): Sie leben von Farbe, bewegtem Bildmaterial und davon, dass ein Buchstabe zum Bild wird (O → Kugel, X → Kreuzung). Davy erlaubt Farbe in den Filmen, Credits möglichst gar nicht (Code, vorhandene Fotos, Raylight-Muster, Blender). Neuer Film `Kreis` (14 s, `src/videos/Kreis.tsx`, `LVOR.kreis`, Ton `kreis()`): ein Kreis ist das O in LOKAL (Foto), ONLINE? (leer), füllt als Blau das Bild (Gefunden.) und wird das O in FOAV. Große Farbflächen: Kugel in fester Größe bauen und per `scale` vergrößern, sonst wird der Weichzeichner sehr langsam.

### 24.12. abends: Film „Zeig“ (Gründer: „bau die Referenzen einfach für FOAV um“)
- „Kreis“ fiel durch: „da passiert ja gar nichts“. Eine einzige Idee über 14 s reicht nicht; die Gründer wollen, dass etwas gezeigt wird.
- Neu `src/videos/Zeig.tsx` (36 s, `LVOR.zeig`, Ton `zeig()`): Ablauf der ersten Referenz Szene für Szene übernommen (Riesenwort, Farbfeld, Kacheln, Kugel, Liste mit Bild daneben, Schalter, laufende Liste, Adresse), Wörter, Fotos, Clips und Farben sind unsere. 0 Credits.
- Offen: Schrift in drei Szenen zu klein, Kugel klein und flach; Urteil der Gründer steht aus. Die drei anderen Referenzen noch nicht umgebaut.
- **24.12. spät, Gründer zu „Zeig“: „so ist es schon viel besser“, aber: ein Film je Produkt, nicht das Unternehmen vorstellen, nicht nach Werbung aussehen, den Zuschauer ansprechen.** Erster Produktfilm `src/videos/Raum.tsx` (Renderings, 23 s, `LVOR.raum`, Ton `raum()`): beginnt beim Problem des Zuschauers („Leer. Wer zieht hier ein?“), zeigt die Verwandlung groß, FOAV nur als kleine Adresse am Schluss. Bausteine aus `Zeig.tsx` (exportiert), eigene Farbe je Film (`VERLAUF_RAUM`). Bilder fast bildfüllend, nicht als kleine Karte.
- Technik: Remotion legt je Render rund 840 MB in `/tmp/remotion-webpack-bundle-*` ab und räumt nicht auf; 36 Stück haben die Platte gefüllt. Nach jedem Render löschen (nur wenn kein Render läuft). Breite Zeilen vor dem ganzen Render am Standbild messen (Tinte muss mindestens 60 px Rand lassen).
- **24.12. nachts, Gründer: „soll nicht wirken, als wollten wir verkaufen … gute Transitions … nicht alles auf einem Referenzvideo aufbauen“.** Alle vier Referenzen dicht angesehen (6 Bilder je Sekunde). Gemeinsamer Kern: kein Schnitt, jede Szene entsteht aus einem Teil der vorigen. Übergänge: Buchstabe wird Fenster (o im Wort ist ein Bild und wächst zum Vollbild) · Punkt hinter dem Wort wächst als Kreis zur nächsten Szene · Vollbild schrumpft zur Karte der nächsten Szene · Fläche wächst aus einem Knopf über das Bild und schrumpft später zum nächsten Element · Kamerafahrt in ein Feld oder eine Zeile · Wort tauscht Buchstaben mit Unschärfe. `Raum.tsx` ist danach neu gebaut (ein Baum ohne `Szene`-Blöcke, Rechtecke mit `lage()` gemischt, Kreise per `clipPath`).
- Texte ohne Verkauf: nur benennen, was man sieht („Dasselbe Foto. Eingerichtet.“), keine Aufforderung, keine Frage an den Zuschauer, FOAV nur als kleine Adresse im Schlussbild.
- Technik: Verlaufsschrift (`background-clip: text`) bleibt sichtbar, auch wenn die Wörter darin Deckkraft 0 haben. Den ganzen Block erst ab seinem Frame zeigen. Beim Fenster-Übergang muss der Inhalt immer größer sein als der Kreis (`k >= r / halbe Breite`).
- Noch offen, damit es an die Referenzen heranreicht: mehrere kleine Bewegungen je Szene gleichzeitig (Cursor, federnde Knöpfe), ein Gegenstand in 3D aus Blender.
- **24.12. nachts, Gründer: „mach es komplett neu … alles eine Bewegung … keine Cuts“.** Dritte Bauweise von `Raum.tsx`: alles liegt auf EINER Fläche, eine Kamera (`KAMERA`-Liste: Bild, Mitte, Zoom, Drehung; Zoom logarithmisch gemischt) fährt darüber. Keine `Szene`-Blöcke, kein Ein- und Ausblenden von Szenen. Der Punkt hinter dem Riesenwort IST das Raumbild (Schrift 5400 px, Kamera-Zoom 0,08 → 1). Kleine Dinge gleichzeitig: Zeiger klickt Knopf, Balken läuft, Schildchen je Möbelstück, Regler am Wischer. Das ist ab jetzt das Muster für Produktfilme. 15,1 s.
- `OffthreadVideo` mit `endAt={1}` als Standbild zeigt nichts; erstes Bild des Clips als JPG ablegen und als `Img` zeigen.
- **24.12. nachts, Gründer zu „Raum“ als Kamerafahrt: „schon besser“, aber Wischer mit Strich „amateurhaft“, Handy muss ein richtiges sein, Farbverlauf unsicher.** Vorher-Nachher nie mehr als Strich von links nach rechts. Stattdessen: Bild klappt in Kacheln oder Lamellen um (`Klappen` in `Raum.tsx`) oder verwandelt sich als echter Clip. Geräte immer aus dem Studio (`src/components/geraet.tsx`, Blender-Bildfolgen in `public/studio/pose/`), nie als gezeichnete Form.
- Technik: CSS-Hintergrundbilder wartet Remotion nicht ab (im ganzen Durchlauf schwarz, in Standbildern in Ordnung). Immer `<Img>` nehmen. Kamera beim Zoomen: Versatz des Ziels im Bild gleichmäßig abbauen (`kamera()` in `Raum.tsx`), sonst driftet das Ziel erst weg.
- **24.12. nachts, Gründer zu „Raum“: Ton „too much … nicht komplett durchspammen“, Türkis-Lachs passt nicht, noch „smoother und besonderer“.** Ton ab jetzt sparsam: leise Fläche als Bett, kein Takt, und nur EIN Ton je sichtbarem Ereignis (Fahrt, Klick, Umklappen, Gerät). Keine Töne je Buchstabe oder je Schildchen. Akzentfarbe: ein einzelner Ton (klares Blau), kein bunter Verlauf. Smoother: Kamera als durchgehende Bahn ohne Halt an jeder Karte (Hermite in `kamera()`), leichte Unschärfe bei schneller Fahrt, Karten kippen räumlich je nach Lage im Bild.
- **24.12. nachts, Gründer zu „Raum“: „etwas zu smooth … es darf nicht alles eine Bewegung sein … Möbel sollen nicht einfach erscheinen … Effekte bei jeder Aktion, aber nicht immer die gleiche“.** Richtige Mischung: Kamera hält an jeder Station kurz und schwenkt dann schnell weiter (Halt mit Effekt, dann Schwenk), statt nur zu gleiten. Möbel kommen einzeln und jedes auf seine Art (Teppich rollt aus, Sofa schiebt herein, Tisch fällt, Pflanze wächst, Vorhang rollt herunter, zuletzt Licht an). Technik ohne Credits: Möbel mit weicher Maske aus dem Nachher-Bild ausschneiden (`public/photos/raum-teile/`), über das Vorher-Bild legen, am Ende auf das Nachher-Bild überblenden. Ton: jede Aktion ein eigener Klang, keiner doppelt; Musik = Fläche mit leisem Puls.
- **24.12. nachts, Gründer zu den ausgeschnittenen Möbeln: „Müll … Amateur-KI“.** Nie wieder Gegenstände aus einem Foto ausschneiden und als flache Bilder hereinschieben (kein Schatten, kein Licht, weiche Ränder). Stattdessen den echten Clip nehmen, in dem die Möbel mit Licht und Schatten erscheinen (`plates/wohnung-verwandlung-60.mp4`).
- **Bausteine der vier Referenzen (Bild für Bild angesehen), die jeder Produktfilm braucht:** (1) Ein großes Wort je Takt, Wechsel mit Unschärfe von unten nach oben, Punkt in Akzentfarbe (ElevenLabs). (2) Hintergrund kippt mehrmals komplett über einen wachsenden Kreis oder eine Fläche aus einem Knopf: hell, dunkel, hell (ElevenLabs, Uber). (3) Wort oder Buchstabe wird zum Gegenstand oder Fenster (Uber „X“, Holo „o“). (4) Zeiger klickt einen Knopf, danach passiert die Hauptsache (Uber). (5) Echtes 3D-Gerät, Text daneben oder darunter (Uber). (6) Schneller Schwenk mit Unschärfe, dann Halt (Suchleiste). (7) Ruhiges Schlussbild, kleine Adresse.
- **24.12. nachts, Gründer: „übermittelt überhaupt nichts … spricht die Leute nicht an … swipen sofort weiter“.** Acht Runden an Übergängen geändert, obwohl das Drehbuch fehlte. Regel: Jeder Produktfilm braucht zuerst eine Frage an den Zuschauer in den ersten zwei Sekunden (Uber: „What gets six friends moving?“), dann die Antwort als sichtbaren Ablauf, dann die Auflösung. Erst das Drehbuch als Tabelle (Zeit, Bild, Text) zeigen, dann bauen. „Raum“: „Würdest du hier wohnen?“ (das o ist der leere Raum) → „Leer. Kalt.“ → Einrichten → „Derselbe Raum.“ → „Und jetzt?“ → Bad, Haus, Café → „Aus einem Handyfoto.“

## 24.12. Zehn Verkaufsentwürfe auf einmal (Solln, Pullach, Thalkirchen)
- **Ablauf, der funktioniert:** ein gemeinsamer Auftrag als Datei, je Betrieb ein eigener Helfer (Recherche, alte Seite als Handy-Screenshot, Entwurf `index.html`, `vergleich.html`, `NOTIZ.md` mit Quellen), danach alle Einstiege nebeneinanderlegen. Liste: `marketing/akquise/2026-12-24-entwuerfe.md`.
- **Fehler in Runde 1:** neun von zehn sahen verwandt aus (cremefarbenes Papier, Fraunces, „kleine Zeile, große Serif-Überschrift, zwei Knöpfe, Bild rechts“). Gründer: „dürfen nicht nach AI-Slop aussehen“. Regel: bei mehreren Entwürfen **vorab je Betrieb Schrift, Grundfarbe und Einstieg festlegen** und keine Schrift zweimal vergeben; den Einstieg aus einem Gegenstand des Betriebs bauen (Typenschild, Werkplan, Kegelbahn, Fensterläden, Vorhang, Giebel mit leuchtenden Fenstern, Abendhimmel, Farbbänder).
- **Alte Befunde veralten schnell:** Idee e Complementi hatte nach sechs Wochen eine neue Seite, Andrea Angel war inzwischen fürs Handy angepasst. Vor jedem Entwurf neu prüfen, und im Vergleich offen sagen, was an der alten Seite gut ist.
- **Fotos:** die Bildserver der Betriebe sind aus der Sitzung meist gesperrt (Proxy 403). Ausschnitte aus Firecrawl-Screenshots gehen, aber nur klein zeigen, nie über ihre Schärfe.
- **Ganzseiten-Screenshot täuscht:** Inhalte, die erst beim Scrollen einblenden, und klebende Szenen erscheinen leer. Vor der Aufnahme die Seite in Schritten durchscrollen.

## 28.12. Marketing-Runde „Woche“ (KW 53)
- **TikTok schlägt Instagram:** jeder TikTok-Beitrag hat 237 bis 1.022 Aufrufe, die Instagram-Reels erreichen 58 bis 218 Konten und wachsen nach drei Tagen nicht mehr. Bei zwei Kanälen zuerst für TikTok denken.
- **Raum-Videos ziehen am besten** (Wohnung 1.022), die Website-Videos liegen bei 275 bis 322. Geteilt wurden nur „Wohnung“ (5) und „Passt doch“ (3).
- Fünf Freigaben liegen seit einer Woche offen. Offene Karten nicht neu anlegen, sondern im Bericht einzeln nennen.
- Die Akquise der Woche sind die zehn Verkaufsentwürfe vom 24.12., keine zweite Liste daneben.

## 28.12. Film „Zimmer“: ein Handyfoto wird zum 3D-Raum
- **Idee:** Frage zuerst („Welche nimmst du?“, zwei Fotos), Auflösung („Ist dieselbe.“), dann der Beweis: Das Foto bekommt Tiefe, die Decke hebt ab, die Kamera fliegt hinein, der Raum richtet sich ein, die Kamera fliegt wieder hinaus. Urteil der Gründer steht noch aus.
- **Technik ohne KI-Kosten:** Ein gerade fotografiertes leeres Zimmer lässt sich in fünf Flächen entzerren (`scripts/raumfoto.py`) und als echter Raum aufstellen. Der Einrichtungs-Clip wird vom Standpunkt des Fotografen darauf projiziert.
- **Möbel in der Drehung:** Hinter den Möbeln muss ein Bild des leeren Raums mit demselben Licht liegen (nahtlos eingerechnet), sonst blitzen helle Kanten auf und es wirkt ausgeschnitten. Drehung klein halten, das Sofa verzieht sich ab etwa 25 Grad.
- **Kontrolle:** Kontaktbogen reicht nicht. Die weißen Kanten waren erst in voller Größe zu sehen.
- **Rechnen:** immer in vier Abschnitten gleichzeitig (`--range`, `--kerne=1`), dann ohne Neukodierung zusammensetzen.

## 28.12. Film „Stopp“: Schrift-Film nach den Vorbildern
- **Gründer zu „Zimmer“: „ja, aber es soll schon ein Motion-Video werden so wie die“** (fünf Vorbilder: Bézier für ElevenLabs, Suchleiste, HowDo, NestPay, evy.io). Eine Kamerafahrt durch ein Foto ist kein Motion-Video. Gemeint sind Schrift, Oberfläche und ein Element, das weiterlebt.
- **Was alle fünf teilen:** ein Wort je Takt, das seine Bedeutung spielt; ein farbiger Punkt, der Satzpunkt, Kugel, Knopf und Abspielkopf ist; der Hintergrund kippt als wachsender Kreis und die Schrift dreht dabei die Farbe; ein Mauszeiger löst den nächsten Schritt aus; Takt 120 bis 130, Lautheit rund −13,5 LUFS.
- **Bewegungsunschärfe entscheidet:** je Bild 10 bis 28 Zwischenbilder mitteln (`stopp/motor.ts`), bei schnellen Stellen mehr. Ohne sie wirkt dieselbe Bewegung billig.
- Drehbuch: Der Film beschreibt, was der Zuschauer gerade tut („Weiter. Weiter. Stopp.“), und löst es am Ende auf („Du bist noch da.“). Urteil der Gründer steht noch aus.
- **Gründer zu „Stopp“:** „an sich gut, aber noch nicht perfekt“. Es fehlen eine echte Hook, ein Grund dranzubleiben und ein Ergebnis. Ton: „Soundeffekte katastrophal, die stören“. Über 90 Geräusche mit Rauschen waren schuld; jetzt nur Musik. Bild und Ton zuerst mit dem Spektrum vergleichen: senkrechte Streifen bis 9 kHz sind Lärm.
- **Feste Motion-Regeln der Gründer** liegen in `marketing/foav-video/MOTION-REGELN.md`, mit STOPP nach Ideen, Storyboard, Standbildern und den ersten 5 s.

## 28.12. nachts: zehn Motion-Filme
- **Was die Vorbilder mitreißend macht** (Bild für Bild angesehen): Die Kamera fliegt wirklich. Sie gleitet flach über einen Handy-Bildschirm, taucht in einen Buchstaben, sinkt wie eine Drohne auf eine Straße, Dinge ziehen an ihr vorbei. Schieben und Zoomen allein wirkt dagegen schlicht. Seitdem hat `motor.ts` eine echte Kamera mit Tiefenschärfe (Anleitung in `ZEHN-FILME.md`).
- **Jeder Satz braucht sein Ding im Bild.** Gründer: „was gesagt wird, wird bildlich dargestellt“, weil später eine Stimme darüber kommt. Leere Farbfläche mit Wort reicht höchstens einen Schlag lang.
- **Amateurhaft wirkten:** gestauchte, hüpfende und taumelnde Buchstaben, Schlussbild nur mit Wortmarke. Besser: Schärfe-Welle durchs Wort, Verschwimmen, echte Bilder oder Platten, die aus der Tiefe um die Marke schweben.
- **Fallen:** feine Raster zeigen bei viel Linsen-Unschärfe Doppellinien; Flächen enden in der Schräge sichtbar; beim Wechsel Flug zu frontal springt der Hintergrund, wenn Farbe und Deckkraft nicht gleich sind. Kleine Fotos (700 px) vor bildfüllendem Einsatz durch den Ausschnitt aus dem großen Original ersetzen.
- **Qualität:** Zwischenbilder verlustfrei (`final.mjs --png`), H.264 CRF 14.
- **Prüfen in voller Größe:** Der Kontaktbogen (216 px) zeigte keinen dieser Fehler, sechs Bilder nebeneinander mit je 640 px schon: Doppelbilder der drehenden Platte, eckige Schläuche, graues Kästchen um rollende Ziffern, Punkt klebt am t. Vor jeder Abgabe zwölf Bilder je Film so ansehen, auch mitten in schnellen Bewegungen.
- **Gegenstand aus Einzelbildern drehen** (`platte.ts`): Jede Stellung auf den genauen Umriss des Winkels ziehen, nie zwei Stellungen übereinander mitteln. Auf der Kante senkrecht stellen, sonst springt die Neigung beim Wechsel auf die Rückseite.
- **Schleife:** Was am Filmende neu erscheint, muss hereinwachsen. Zwei Filme hatten im letzten Zehntel einen Sprung, den nur der Bild-zu-Bild-Vergleich zeigte.
- **Klänge** auf das sichtbare Ereignis legen (Knopf wird blau, Seil spannt sich), nicht auf den Start der Bewegung im Code.
- **Rechnen:** Hintergrundläufe enden nach 2 Stunden. In Teile zerlegen und nur geänderte Teile neu rechnen.
- **Kreisblenden:** Der Mittelpunkt liegt auf dem Gegenstand, in dem sie verschwinden (in „Offen“ die Sonne), sonst schneiden sie Kanten an. Schrift erst zeigen, wenn der Kreis größer ist als das Wort.

## 29.12. Gründer zu den zehn Motion-Filmen: „viel zu langweilig, viel zu einfach, nicht ansatzweise wie die Referenzen“
- **Gemessen:** Es liegt nicht an der Menge Bewegung. Unsere Filme stehen in 5–20 % der Bilder still, die Vorbilder in 15–73 %. Mehr Bewegung, mehr Übergänge und mehr Prüfrunden am selben Rezept helfen nicht.
- **Was fehlt:** eigens gemachte Bildwelten (gezeichnete Figuren, 3D-Figur, spritzender Kaffee, eine ganze Stadt), eine kleine Geschichte mit Menschen und 24–48 s Zeit. Unsere Filme sind großes Wort auf Farbfläche plus kleines Foto, und alle zehn enden mit derselben Wortmarke zwischen Bildkärtchen.
- **Regel:** Nie wieder zehn auf einmal. Ein Film, zuerst die Schlüsselbilder (Bildwelt) zeigen und freigeben lassen, dann 5 Sekunden, dann der Rest. Reine Schrift-auf-Fläche-Filme gelten als durchgefallen.
- **Davy lehnt Higgsfield-Bilder für den Film ab (29.12.), will Material aus dem Netz.** Freie Archive nutzen: Coverr geht aus der Sitzung (Suche `coverr.co/s?q=`, Dateien `cdn.coverr.co`), ohne Namensnennung, auch für Werbung. Vorschaubögen ansehen, KI-Clips („user-ai-generation“) meiden, gleiche Personen über mehrere Szenen suchen. Ablauf und Quellen: `marketing/foav-video/entwuerfe/wo-essen-wir/NOTIZ.md`.

### 29.12. – Essen im Film: nur Bilder aus echten Food-Shootings
- Davy lehnte drei Pizzen ab: Videobild („eklig“ neben sauberer Grafik), blasser Rand, Handyfoto mit hartem Blitzlicht („wie Handyfoto, nicht wie ein Shooting fürs Restaurant“).
- Regel: weiches Seitenlicht, Aufsicht, sauberer Teller, luftiger Rand. Bei Geschmack früh 3 Bilder im Film-Look zur Auswahl zeigen, nicht einzeln raten.
- Freie Fotos: Unsplash über Firecrawl (`unsplash-com`, `photos/search_photos`, `license: free`), Bilder von images.unsplash.com.

### 29.12. – Eine Referenz Schritt für Schritt nachbauen
- Weg: eine Referenz in Takte zerlegen, Ablauf und Übergänge übernehmen, eigene Geschichte, Bilder und Texte einsetzen. Vorne Canvas-Seite Bild für Bild, hinten Blender-Stadt, Nahtbild pixelgenau angleichen. 0 Credits. Teil 1 gab Davy sofort frei.
- An jeder Naht zwischen zwei Programmen beide Nachbarbilder vergleichen: Dort tauchten Autos plötzlich auf.
- Davy zur 13-s-Fassung: „richtig gut“, vor allem „weil es nicht nach Werbung aussieht“, aber zu kurz und der Bezug zur Website nicht erkennbar. Regel: Das Thema muss als Wort im Bild fallen („Nur ohne Website.“), ohne FOAV, Preis oder Aufforderung. Lösung: dieselbe Szene zweimal (ohne / mit), dazwischen zurückspulen.
- Kritik an der 22-s-Fassung: Bild und Aussage müssen exakt passen (Kaffee in der Hand bei einer Pizza-Geschichte fällt sofort auf). Eine Website im Film immer bildschirmfüllend zeigen, mit großem Einstieg, Scrollen durch mehrere Bereiche und Reservierung, nie als kleine Kachel. Ein Gegenstand (Pizza) führt durch alle Bereiche.
- 29.12. Ton zu „Worauf habt ihr Bock?“: Der Gesamtwert −14 LUFS sagt nichts über das Handy. Erste Mischung lag über 250 Hz 15 dB unter dem Gesamtton, am Handy wäre fast nichts zu hören gewesen. Immer je Abschnitt messen (Ziel höchstens rund 5–7 dB). Bass als Saite eine Oktave höher mitspielen, Tiefbass auf ein Viertel. `ton-pruefung.py` las 30-fps-Filme als 60 fps (falscher Versatz), ist behoben. Kleine Klicks erkennt die Bildmessung schlecht: Einzelbilder ansehen.
- 29.12. Ton-Regel (Davy, ersetzt die vom Mittag): Filme bekommen immer noch eine Stimme, deshalb Musik nur als leises Bett; die Bewegungen klingen. Aber mit höchstens **fünf Tonsorten**, gleiche Aktion = gleicher Ton (Wisch, Landung, Pop, Klick, Tippen), dazu ein Höhepunkt am Schluss. Wisch höchstens 0,3 s, Spitze auf dem schnellsten Bild; das Ankommen bekommt den klaren Ton. Lange Rauschwolken unter 1,5 kHz klingen nach Wind („komische Sounds“). Vorher Vorbild messen: `scripts/vorbild-ton.py`.
- 29.12. Bildteile auf Buchstaben (i-Punkt) nach gemessener Buchstabenbreite setzen, nie nach Schätzwert, und als Ausschnitt groß ansehen.

## 29.12. abends: vier weitere Vorbilder nachgebaut
Übersicht und Materialliste: `marketing/foav-video/entwuerfe/NACHBAU-2912.md`. Wartet auf Urteil der Gründer.
- Jeder Film hat einen Satz als Geschichte, die ohne Ton verständlich ist („Du schläfst, dein Laden ist trotzdem voll“). Erst die Geschichte, dann die Übergänge des Vorbilds.
- Fotos in Buchstaben: Ausschnitt ohne helle Flächen wählen, sonst sind die Buchstaben auf hellem Grund unlesbar.
- Farblicht aus Fotos wird schnell orange: Sättigung unter 0,85, leicht zu Braun drehen.
- Erstes Bild fertig lesbar, aber höchstens 0,7 s ohne Bewegung.
- Beim Schrumpfen einer Karte zum Punkt immer ein festes Zeichen (Haken) mitwandern lassen, sonst ist das Bild kurz leer.
- **Urteil der Gründer zu „Leer.“ (Fassung 1): „passiert zu wenig, zu schlecht bildlich dargestellt, zu wenig Dynamik“.** Ursache: Wörter auf leerer weißer oder schwarzer Fläche, das Haus nur klein in einer Kugel. Regel für alle nächsten Filme: jedes Bild ist bildfüllend und echt, das Wort steht IN der Szene, alle 0,5 s ein neues Ereignis, die Kamera steht nie, jedes Wort zeigt genau das, was gerade passiert (Teppich, Sofa, Licht). Fassung 2 (`entwuerfe/leer2`): Haus wird aus echten Fotostücken Block für Block zusammengesetzt, Sturz durchs Fenster ins Zimmer, Handy in echter Hand, Haus fliegt wieder auseinander.
- `wach` (Website) hat denselben Fehler, vor dem Rechnen umbauen. `foto` vorher auf leere Flächen prüfen.
- Prüfung vor dem Verschicken: Bildunterschied messen (letztes zu erstem Bild muss so klein sein wie zwei Nachbarbilder) und Stellen über 25 Bilder ohne Bewegung suchen. `null` (NFC) fällt damit durch: vier ruhige Stellen, bis 1,4 s.
- **Urteil zu „Leer.“ Fassung 2: „jetzt anders als das eigentliche Video und 3 verschiedene Dinge“.** Haus, Wohnung und Café in einem Film sind drei Themen. Regel: Ablauf und Übergänge des Vorbilds behalten, EIN Hauptobjekt durch den ganzen Film, Dynamik kommt aus dem, was mit diesem Objekt passiert (rollt, wirft Buchstaben um, wird zum o, zerspringt), nicht aus neuen Motiven. Umgesetzt in `entwuerfe/leer3`.
- **„Leer.“ Fassung 3 freigegeben („Passt“).** Muster für alle Filme: ein Hauptobjekt, das jedes Ereignis auslöst, bildfüllende echte Szenen, nahtlose Schleife. Danach gebaut: `nfc2`, `wach2`, `foto2` (Urteil steht aus).
- Echte lachende Gäste aus kostenlosen Coverr-Clips wirken stärker als jede gezeichnete Szene. Markennamen auf Kleidung entfernen. Stockpersonen nie als FOAV-Kunden ausgeben.
- Gegenstand sauber aus einem Foto nehmen: LaMa (läuft lokal, 10 s). Die Farbe wird grau, deshalb nur die Struktur übernehmen und die Grundfarbe vom echten Rand ziehen.
- App-Szenen (Tippen, Sterne) wirken schnell still: Kamera fährt dabei langsam heran, jeder Klick gibt einen kleinen Stoß.

## 29.12. abends: Urteil zu NFC, Website, Werbevideo (Kurzfilme)
- „An sich ganz gut, aber zu einfach“, überzeugen nicht sofort. Weiße Karten auf einem Foto wirken schlicht. Klasse war der Film, in dem jeder Schritt als echte Szene gezeigt wird (3D-Stadt).
- Vor dem Bauen das Argument als Kette aufschreiben (Behauptung → Problem → Handlung → sichtbare Folge). Jeder Satz braucht ein Bild, das ihn beweist, auch ohne Text.
- Nicht jede Idee in jedem Film: 3D-Stadt nur, wo sie das Argument ist. Jeder Film bekommt eine eigene Welt.
- Nachgestellte Apps (Feed) müssen sich echt verhalten: bewegte Clips, Profilzeile, Schwung beim Wischen.
- Neue Skills: `motion-design` (LottieFiles, MIT), `storytelling-hooks` (yaxeen). Vorher gelesen, Werbeteil für ein fremdes Werkzeug entfernt.

## 30.12. (Nacht): sechs Vorlagen nachgebaut
- Erst die Vorlage mit 5–6 Bildern pro Sekunde ansehen, dann **eine Geschichte** auf ihre Machart setzen (Frage → Beweis → Pointe). Ohne Pointe wirkt der Film wie eine Effektschau.
- Am stärksten: ein Bild, das aus seinem Rahmen ausbricht (Feed → Wand, Laptop → Vollbild, Blende → Logo-Punkt).
- Echte Aufnahmen in den Schirm, das Raumlicht wechselt mit: wirkt gefilmt statt gebaut.
- Beim Tippen fährt die Kamera an die Leiste heran, sonst steht das Bild. Der erste Moment braucht immer Bewegung (langsame Fahrt reicht).
- Warteschleifen nie mit `pgrep -f` auf den eigenen Befehl bauen (findet sich selbst, wartet ewig). `kill -0 PID` nehmen.

- **30.12., Filmlänge:** 12 bis 14 s sind Davy zu kurz. Motion-Filme auf 17 bis 20 s planen. Länger heißt neue Szene mit eigenem Argument, nicht langsamer.
- **30.12., Hintergrund:** Ein stehender Hintergrund wirkt auf Davy wie „keine Motion“, auch wenn vorne viel passiert. Jeder Film braucht eine Welt, die mitfährt und auf die Handlung reagiert (kippt um, läuft an, leert sich), nicht nur einen Farbverlauf.
- **30.12., Nachstellen heißt genau nachstellen:** Nur die Idee einer Vorlage zu übernehmen, fand Davy „Müll“; gut war der Uber-Film, weil jede Einstellung der Vorlage folgt. Erst Bild für Bild zerlegen (Bogen mit 10–15 Bildern je Sekunde, Zeiten notieren), dann Einstellung für Einstellung mit eigenem Inhalt bauen. Emojis und flache Karten wirken billig: eigene Zeichen und das 3D-iPhone (`iphone3.js`) nehmen.
- **30.12., Jeder Film eigene Welt, eigener Satz:** Fünf Filme mit denselben Fotos (Café, Croissant, Haus) und ähnlichen Sätzen wirkten auf Davy wie ein Film, und keiner war sofort verständlich. Vor dem Bauen je Film festlegen: Branche/Welt, EINE Aussage in einem normalen Satz, eigenes Material aus einem Guss (gleicher Laden, gleiche Leute). Die Aussage muss im Film ausgeschrieben stehen, spätestens unter dem Logo. Test: Versteht man ihn ohne Ton nach einmal Ansehen? Material-Tabelle über alle Filme führen, nichts doppelt.
- **30.12., Eigener Bildfundus:** Im Higgsfield-Verlauf liegen sechs echte Vorher/Nachher-Paare (Wohnzimmer, Küche, Bad, Balkon, Zimmer, Büro). Vor neuen Bildern dort nachsehen, kostet nichts.
- **30.12., Ruckeln bei fremden Clips:** Stock-Clips haben oft 25 Bilder je Sekunde. Bei 60 fallen harte Muster als Zittern auf (`pruef.py` meldet mehrere „Spruenge“ dicht hintereinander). Zwischenbilder rechnen und eine Stelle ohne enges Muster nehmen.
- **30.12., Was im Gerät steht, muss dort hingehören:** Ein großer Zeitzähler über dem Film im Handy las sich als aufgeklebte Uhr. In Handy, Laptop oder Kamera nur zeigen, was das Gerät dort wirklich zeigt (Umschalter, Fortschrittsbalken, Name, Herz, Sucher). Prüffrage je Element: Was ist das, und warum steht es hier?
- **30.12., Hotel heißt Luxus:** Bilder für Hotels brauchen Architektur, Licht und Aufgeräumtheit (Pool in der Dämmerung, Ausblick, Lobby). Schnappschüsse aus Stock-Clips fallen durch. Ein sehr gutes Foto mit Kamerafahrt und bewegtem Wasser schlägt einen mittelmäßigen Clip.
- **30.12., „Die Videos hängen“:** Fremde Clips im Handy ruckelten, weil 60 % der Bilder doppelt waren. Material immer einzeln messen (`fassung6/dopp.py`), nicht nur den fertigen Film, und fehlende Bilder rechnen (`fassung6/fluss.py`). Zum Zeigen mit begrenzter Datenrate packen, sonst stockt die Datei auch beim Abspielen.
- **30.12., Texte im Film am Stück lesen:** Vor dem Rendern alle Wörter eines Films hintereinander aufschreiben, auch über Szenen hinweg, und laut lesen („Und du machst … Betten machen“ fiel sonst nicht auf). Dazu je Szene fragen: Passt das Bild zum Wort (Eingabe „viel Holz“, Ergebnis weißes Sofa)? Passt die Uhrzeit? Zeigt „ein Film“ wirklich denselben Film?
- **30.12., Material im Film:** Branche aus der Zielgruppe nehmen (Café, Restaurant, Laden, Hotel) und Clips aus **einer** Serie (gleicher Ort, gleiches Licht), in denen sichtbar etwas entsteht. Eine gezeigte Website immer als echte HTML-Seite bauen und scrollen, nie Bild plus Adressleiste. Erkennt man einen Beruf nicht in einer halben Sekunde, anderen Clip nehmen. Vorschaubilder reichen zum Aussuchen: `cdn.coverr.co/videos/coverr-<name>/thumbnail`.

## 31.12. Motion-Filme Fassung 9 (Profi-Runde: Einstieg, Tempo, Ton)
- **Einstieg spricht über den Zuschauer, nicht über FOAV** („du bist gut. aber noch unsichtbar.“ statt „wir bauen nicht nur Websites“). Titel im Bild darf die Auflösung nicht vorwegnehmen: „Achte auf den Cupcake.“ zuerst, „Aus deinen Fotos wird ein Film.“ erst beim Klick.
- Alle Einstiege **nebeneinander** ansehen (erste 3 s, 5 Bilder je Sekunde): nur so fallen leere Sekunden und doppelte Aussagen zwischen den Filmen auf.
- Harte Wechsel Schwarz auf Weiß über rund 12 Bilder ziehen, sonst blendet es.
- Ton: `scripts/ton_motion.py` (Zeiten in alter Zählung, rastet auf gemessene Bewegung ein, jeder Ton 6 bis 11 dB über der Musik an dieser Stelle). Dicht folgende Töne (Sterne) nicht einrasten lassen, sonst fallen sie zusammen.
- Nur geänderte Bereiche rendern und einsetzen: `entwuerfe/nacht-3012/fassung9/neun.py`.

## 31.12. Motion-Filme Fassung 10 (Dramaturgie statt Politur)
- **Aufbau je Film:** leiser Anfang im echten Bild → Problem → 0,5–1 s Schwarz und Stille → bildfüllender Einschlag → klarer Schluss (Zeichen, foav, eine Zeile). Gleichmäßiges Tempo wirkte auf Davy langweilig, auch mit vielen Effekten.
- **Bild vor Grafik:** echte Aufnahmen bildfüllend, Schrift kurz darüber. Wortlisten und Kacheln auf Verlauf wirkten wie eine Werbung ohne Sinn.
- **Handy echt:** Uhr, Empfang, WLAN, Akku, Balken unten, Spiegelung, Fingertipp statt Mauszeiger; Schirm-Leinwand 1,5-fach zeichnen (2-fach sah gleich aus und dauerte doppelt so lang). Freigestellte Hände auf kräftiger Farbe prüfen: weiße Säume sieht man nur dort.
- **Bild und Satz müssen dasselbe zeigen:** „Dein Haus als Film.“ mit einer Website im Handy ist ein Widerspruch. Konkurrenten im Film brauchen eigene Bilder und Sätze.
- **Ton in stillen Stellen:** Der Ausgleich darf Klicks weder auf null drehen (Hotel-Anfang war stumm) noch auf die Lautstärke des Höhepunkts. Richtwert: rund 12 dB unter dem Einschlag. Nach jeder Änderung die Spitzen je 0,25 s ansehen, die Gesamtlautheit zeigt das nicht.
- Prüfer nur Bilder **eines** Standes geben, sonst meldet er alte Fehler. Bausteine: `entwuerfe/nacht-3012/fassung10/kino.js`.

## 31.12. Marketing-Runde „Content“ (KW 53)
- **Bestes Instagram-Reel bisher:** Renderings „Du entscheidest blind.“ (27.12.), 295 Aufrufe und die ersten zwei Speicherungen. Die beiden Reels mit der niedrigsten Wegwisch-Quote (rund 60 %) sprechen den Zuschauer in seiner Lage an, statt unser Angebot zu nennen. Wenige Aufrufe, also nur ein Hinweis. Auf TikTok lief dasselbe Reel schwach (112).
- Metricool liefert Reels ohne Namen, neueste zuerst. Über die alten Werte zuordnen.
- Karussell „Nur online weiß es keiner.“ aus Filmbildern gebaut (`exports/2026-12-31_karussell-nfc/`), 0 Credits. Text nie über Text im Handy legen, sondern das Handy so schieben, dass die leere Schirmfläche den Satz trägt.
- Google-Beitrag nicht neu angelegt (Karte offen), 01.01. ist Feiertag, neuer Vorschlag Mo 04.01.

## 31.12. Gründer zu Fassung 10: „hat nichts mit den Motion-Videos der Referenzen zu tun“
- **Ursache:** Fotos und Handy mit Satz darüber sind eine Diashow, auch mit Einschlägen und Stille. In den Vorbildern verwandelt sich EIN Ding ohne Schnitt immer weiter, die Schrift ist riesig, der Grund ruhig.
- **Neuer Weg, ein Film statt sieben:** `entwuerfe/fassung11/punkt.js`. Ein Punkt ist Satzpunkt, Sonne, Mond, Fragezeichen, Knopf, Uhr, letzter Platz, Zeichen. Geschichte in drei Sätzen: „Du machst zu. Und deine Website? Hat offen.“ Urteil steht aus.
- Kugel als Shader (`KG`/`kugel()` in `punkt.js`): Seide oder Mond, in jeder Größe scharf, auch bildfüllend.
- **Technik:** Wird in Stücken gerechnet, muss jedes Stück für sich stimmen. `DREIP` braucht einmal `DREI([])`, sonst steht die 3D-Kamera falsch und das Bild springt genau an der Stückgrenze. Meldet `pruef.py` einen Sprung bei einem Vielfachen von 60, zuerst daran denken.


## 31.12. Gründer: „Videos müssen einen umhauen wie die Referenzen“ → Film „Leer.“ (Rendering, 3D-Haus)
- **Was am Uber-Nachbau („Bock“) wirkte:** Aus flacher Grafik wird ohne Schnitt eine echte 3D-Welt, und die Kamera taucht hinein. Dieser Moment gehört in jeden Film, aber jedes Mal mit einer eigenen Welt (nicht wieder eine Stadt).
- **Aufbau „Leer.“** (21 s, 0 Credits): Haus am Abend, „Wie verkauft man ein Haus, das es nicht gibt?“ → Bild wird zum Satzpunkt von „Leer.“ → das L wird Grundriss → Wände und Möbel wachsen, Farbe fließt ein → Flug ins Wohnzimmer, „Gibt es noch nicht.“ → Chat „Ist das noch zu haben?“ → foav. Urteil der Gründer steht aus.
- **Technik** (`entwuerfe/fassung11/`): Blender als Python-Paket `bpy`; Möbel, Stoffe, Himmel von Poly Haven (CC0). `haus.py` Szene, `fuell.py` Zwischenbilder, `leer.js` Schrift und 2D-Teil. Rund 50 s je Bild, höchstens zwei Blender gleichzeitig (Speicher).
- **Zwischenbilder nur bei ruhiger Kamera:** An schnellen Stellen und bei dünnen Kabeln entstehen Schlieren, dort echte Halbbilder rechnen (`halb=1`). Einzelbilder an jeder schnellen Stelle ansehen, `pruef.py` meldet das nicht.
- Nichts darf aufploppen: Die Zimmerdecke wird hereingeschoben statt eingeschaltet.
- Text über Lampen war unlesbar. Besser: dunkle Schrift, die hinter den Lampen hängt (Kugeln per `kugeln.py` verfolgt). Das gibt zugleich Tiefe.

## 31.12. Gründer zu „Leer.“: „Warum schaffst du es nicht wie in den Referenzen … versuche sie nachzustellen“ → Film „Du hast was aufgebaut“ (Website)
- **Eigene Abläufe überzeugen nicht, Nachbau Einstellung für Einstellung schon** (Uber-Film „Bock“). Ab jetzt: eine Referenz wählen, mit 15 Bildern pro Sekunde zerlegen, Takt für Takt nachstellen, mit eigener Geschichte, eigenen Farben, eigener Figur.
- **Was die Referenz „Holo“ stark macht:** Riesenbuchstaben aus Farblicht; eine Farbwelt fließt durch alles (Fläche, Pille, Punkte, Kacheln, Hintergrund); jede Szene entsteht aus der vorigen; Bilder kreisen im Raum; eine 3D-Figur fliegt durchs Bild und kommt nach vorn.
- **Aus der Netz-Recherche:** Das erfolgreichste Beispiel (Replit) hatte in den ersten 4 s drei Bilder mit je einem Wort, danach ruhiger. Pro Takt eine Bewegung.
- **Aufbau:** „Du“ → „Du hast was aufgebaut“ → „Ein Café“ (Handy aus Punkten) → „Nur findet es keiner.“ → Suchfeld „Café in der Nähe“ → FOAV-Figur fliegt eine Runde → „Jetzt schon.“ Rest erst nach OK.
- **Technik** (`marketing/foav-video/entwuerfe/fassung12/`): Farblicht als ein Shader (Feld 0 bis 1 durch eine Farbtreppe, Orange und Violett bewusst klein). Figur in Blender, transparent, nur der Bildausschnitt gerechnet (6 statt 22 s je Bild), Rauchspur im 2D-Teil aus der Flugbahn (`spur=`).
- **Teil 2 (Gründer: „Ja“ zur Probe):** Kamera fliegt ins Auge der Figur, dahinter Dunkel → „Deine Website“ → Handy mit langer Café-Seite (eigene HTML-Seite, `m.html`), jede Aussage springt als Ding aus dem Handy: Fotos, Schalter „offen“, Reservierungen → fünf andere Seiten kreisen, „Und wie sieht deine aus?“ → Figur landet über foav. Rund 24 s, 0 Credits.
- Beim Zusammenbau gefunden: Eine Grenze in der Bildnummer (`cl(n,0,189)`) zeigte still das letzte alte Figurenbild statt der neuen. Fertige Datei immer als Bogen ansehen, die Sprungprüfung findet eingefrorene Bilder nicht.

### 31.12. abends: „besser, aber nicht mitreißend und umhauend“ (Film „Du hast was aufgebaut“)
- Gegen die Vorbilder gemessen: Unser Film stand nur 12 % der Zeit still (Vorbilder meist 30–70 %), Unterschied leise zu laut 9 dB (dort meist 12–27). Dauerbewegung ohne Pause wirkt flach. Vor jeden Höhepunkt rund 1 s Stille, dann Einschlag.
- Viermal „Text oben, Handy unten“ ist eine Diaschau, auch mit Effekten. Eigenschaften der Website lieber auf einem riesigen Handy zeigen, während etwas passiert.
- Hunderte Kopien einer gebackenen Figur kosten in Cycles kaum Zeit. Verschluss bei Schwärmen höchstens 0,2, sonst erkennt man keine Augen; nur jede dritte Figur mit Lichtspur.

### 01.01.: „schon besser, noch beeindruckender und mitreißender“ → Film „Ein Laden“
- Erst der Betrieb, dann die Website: Der Zuschauer sieht seinen eigenen Laden entstehen, allein bleiben und voll werden. Eine Welt ohne Schnitt statt flacher Grafik mit 3D-Ende.
- Ein Einschlag wirkt erst, wenn etwas darauf reagiert. Ein Lichtring sah aus wie ein Bildfehler (weißer Balken); alles Lose im Café hochhüpfen zu lassen kostet nichts und ist viel stärker.
- Nach dem Kontaktbogen immer Schlüsselbilder groß ansehen: Den Balken zeigte nur die Großansicht.

### 01.01. zu „Ein Laden“: „immer noch zu langweilig und nicht aussagekräftig genug“ → Film „Drüben“
- Eine Behauptung („Nur findet es keiner“) trifft niemanden. Ein Vergleich tut weh und ist ohne Erklärung klar: gleicher Laden, drüben voll, hier leer. Der Konflikt muss ab Bild 0 zu sehen sein, nicht erst nach acht Sekunden.
- Schönere Technik ersetzt keine Aussage. Vor dem Bauen den Film in einem Satz sagen, der den Inhaber ärgert oder neugierig macht.
- Übergänge nie nach Standbildern abnehmen: Der Schwarm war von einem Bild zum nächsten weg (Ausblenden nach Abstand mit hartem Schwellwert). Bogen mit jedem 4. Bild ansehen und Figuren weich kleiner werden lassen. Hintergrundläufe über 30 min mit `timeout` 7200000 starten.

### 01.01. zu „Drüben“: „was sollen diese Menschen sein“ → Film „Wir bauen Websites.“
- Figuren, die man erklären muss, sind verloren. Bei einem Website-Film ist die Website selbst der Star: groß, echt gestaltet, in Bewegung. Jede Beispielseite braucht ein einziges starkes Foto, eine riesige eigene Schrift und eine eigene Farbe.
- Machart der Referenz: ab Bild 0 Fenster und wachsende Riesenschrift mit Kamerafahrt, in 2 s viele Seiten, dann ruhiger fester Aufbau (Überschrift, Fenster, eine Zeile je Branche, rund 1,5 s je Seite), am Ende „und deine?“.
- Eigener Wow-Zusatz: Motiv freistellen und größer als das Fenster zeigen. Übergang zwischen kräftigen Farben immer über Dunkel, sonst läuft er durch Lila.
- Seiten als HTML mit `at(t)` bauen und Bild für Bild aufnehmen: 8 Seiten mit je 112 Bildern in 37 s.

### 01.01. zu „Wir bauen Websites.“: „da schauen die Webseiten nicht so gut aus“ → Fassung 2
- Fehler: Die Beispielseiten waren Plakate (ein Riesenwort über einem Foto, fast quadratisch, Text hinter Gegenständen). Echte Spitzen-Websites leben vom **Foto**, die Oberfläche bleibt klein und ruhig.
- Rezept: Querformat, ein stimmungsvolles Foto in voller Breite, Farben aus dem Foto, Überschrift 90 bis 150 px bei 1200 px Breite, Logo, 3 bis 4 Menüpunkte, ein Knopf, dazu eine Handlung mit Mauszeiger (buchen, antippen, blättern, Regler ziehen). Das macht sie sofort als Website erkennbar.
- Zuerst die Fotos suchen (Bogen mit 30 Kandidaten ansehen), dann gestalten. Immer 1:1 neben die Referenz legen, bevor der Film gerechnet wird.
- Objekt ragt aus dem Fenster: dieselbe Formel in Seite und Film, im Film nur außerhalb des Fensters malen (4 px Überlappung, sonst läuft die Fensterkante durchs Bild).

### 01.01. zu Fassung 2: „etwas lustlos“ → Fassung 3, neu gebaut
- Ursache: siebenmal derselbe Aufbau (gleiches Fenster, gleiche Stelle, gleiche Zeit). Feinschliff hilft da nicht. Regel: **Jede Szene braucht einen eigenen Auftritt und einen eigenen Übergang**, sonst wirkt auch schönes Material müde.
- Website nicht als Aufnahme zeigen, sondern in Teile zerlegen (PNG mit Transparenz, doppelte Auflösung) und in 3D zusammenfliegen lassen. Teile bleiben scharf, ragen aus dem Fenster und lassen sich einzeln bewegen.
- Rohbilder prüfen, bevor alles fertig rechnet: 5er-Schritte zeigen harte Sprünge (Hotelbild war plötzlich da) und Stillstand (Titel, Blumenladen).
- Ausschnitte von Schrift mit 36 px Rand aufnehmen, sonst fehlen die Unterlängen (g).
- Bei sehr schnellen Bewegungen 26 statt 12 Teilbilder, sonst sieht man Streifen.

### 01.01. zu Fassung 3: „Webseiten schauen nicht gut genug aus, die müssen beeindrucken“
- Ursache: „schönes Foto mit Text darauf“ ist ordentlich, aber nie beeindruckend. Regel: **Eine Beispielseite ist eine Welt.** Ein Wort in Riesengröße gehört räumlich zum Motiv (dahinter, davor, als Körper im Raum), ein Gegenstand beherrscht die Seite, eine Farbe füllt alles.
- Echte 3D-Modelle mit freier Lizenz (Poly Haven) plus 3D-Schrift in Blender geben sofort Studio-Wirkung: 35 s je Vorschaubild.
- Im Hochformat-Film Fenster 1200 × 1560 statt 1200 × 900, sonst ist die Seite nur ein Streifen.

## 01.01. Film Fassung 4 „Das ist eine Website.“
- Auftrag: „ja, aber mach den Film besser“. Idee: erst die Welt im Vollbild zeigen, dann erst verraten, dass es eine Website ist. Wechsel Vollbild ↔ Fenster gibt Höhen und Tiefen.
- Bildfolgen aus Blender nur im bewegten Ausschnitt rechnen (Rest = ein scharfes Standbild) und in ruhigen Phasen nur jedes zweite Bild: spart über die Hälfte der Zeit.
- Hintergrundläufe enden hier nach 2 Stunden: fertige Bilder überspringen lassen, dann geht nichts verloren.
- Textzeilen erst einsetzen, wenn die vorige ganz weg ist (mindestens 20 Bilder Abstand), sonst überlappen sie.

### 01.01. zu Fassung 4: „schauen nicht nach Webseiten aus, Mischung aus iPad und Handy“
- Hochkante Website-Fenster (1200 × 1560) nutzen zwar die Fläche im Reel, aber niemand erkennt darin eine Website. **Immer echtes Querformat mit Browserleiste auf einem realistischen MacBook.** Größe kommt aus der Kamera (hineinfahren), nicht aus dem Seitenformat.
- Woran man eine Website erkennt: Adressfeld, Logo links, Menü, Knopf rechts oben, große Überschrift, ein Hauptknopf.
- Hintergrund im Studio in der Farbe der Seite wirkt teurer als Schwarz; Frontlicht schwach halten, sonst wird der Boden grau.

### 01.01. Film „Das ist eine Website.“ Fassung 5 (echtes MacBook)
- Nur rund 130 Studio-Bilder in Blender rechnen (Gerät ohne Bildschirmlicht, Bildschirmlicht, Tiefe) und im Browser zu 60 Bildern je Sekunde zusammensetzen. So bleiben Websites scharf und änderbar, ohne neu zu rendern.
- Gerät und Hintergrund immer als zwei Ebenen mit glatter Kante, sonst fransen die Ränder aus. Kanten in 2-facher Vergrößerung prüfen, am Kontaktbogen sieht man das nicht.
- Hintergrundfarben nie überblenden (Rot zu Grün wird oliv), sondern als Lichtwelle vom Bildschirm nach außen laufen lassen.
- Text erst einsetzen, wenn die Kamera das Gerät darunter freigegeben hat (Weiß auf weißer Browserleiste).

### 02.01. Fassung 6: Websites räumlich statt als Liste
- Kritik: sieben gleiche Auftritte „Für den X“ sind eine Liste, man weiß nach dem zweiten, was kommt. Besser: jede Seite bekommt einen eigenen Auftritt, und der Übergang entsteht aus der Seite selbst (durch das O, Pizza deckt die Linse, Blüte deckt die Linse, am Faden hoch).
- Stärkster Kniff: Seite in Ebenen zerlegen und Dinge aus dem Browserfenster herausragen lassen. Füllt auch das Hochformat über und unter dem Querformat-Fenster.
- Ebenen im Browser statt in Blender: 0,2 s je Teilbild statt Stunden.
- Namen erfundener Läden: normale Nachnamen, keine Kunstwörter.
- Beim Freistellen mit Schatten genug Rand lassen und Auflösung 2 nehmen: bei Auflösung 4 schneidet der Browser weiche Schatten hart ab (Streifen im Bild).

### 02.01. Sieben Filme in einer Nacht (Tiefen-Fotos)
- Aus einem Foto wird eine echte Kamerafahrt: Tiefenkarte (Depth-Anything-V2) verschiebt ein feines Gitter. Hält bis rund ein Viertel des Weges hinein, danach reißen Kanten. Mehr Nähe über Zoom statt Fahrt.
- Foto-Übergang ohne Überblendung: Lichtwelle läuft nach der Tiefe durch den Raum (leer → eingerichtet), oder man fliegt durch Fenster, Spiegel, Bilderrahmen in die nächste Szene. Wellen müssen ganz außerhalb beginnen und enden, sonst springt das Bild (Fehler im ersten Lauf). Nach jedem Lauf Sprünge messen, im Kontaktbogen sieht man sie nicht.
- Leben im Standbild: Wasser kräuselt sich (Maske), Dampf über dem Essen, Lampen gehen an.
- Blender nur für Standbild plus genaue Tiefe nutzen, Bewegung macht der Browser: fotorealistisch in Minuten statt Stunden (NFC-Platte als Mond).
- Kundenlogo-Platten: gleiche Szene, anderer Aufdruck, nur den Ausschnitt neu rechnen.
- Unsplash: kurze Suchbegriffe, nur Bilder mit Licht wie im Shooting.
- Nachrichten der Gründer immer mit einer richtigen Schlussantwort beantworten. Zwischentexte kommen bei ihnen nicht an.
- Fotos vor dem Rechnen auf fremde Marken absuchen (Logo auf einer Tasse erst im fertigen Film gesehen).
- Hand mit Handy: altes Gerät aus dem Foto entfernen, sauberen Rahmen zeichnen, Fingerspitzen wieder darüberlegen (`fassung22/handy.py`). Wirkt deutlich echter als ein ausgeschnittenes Foto-Handy.

### 02.01. Scroll-Websites im Film
- Eine Scroll-Seite bildgenau aufnehmen: erst festlegen, welches Filmbild welche Scroll-Stelle zeigt, dann je Filmbild eine Aufnahme. Gleichmäßig aufnehmen und später strecken ruckelt.
- Hat die Seite selbst weniger Bilder als der Film, Lücken mit optischem Fluss füllen (`fassung23/scroll/fluss.py`).
- Groß wirkt die Website, wenn der Film im Vollbild auf der Seite beginnt und dann ins MacBook zurückfährt. Auf dunklen Seiten kann Schrift hinter dem Gegenstand stehen (Maske aus der Helligkeit).
- Gründer: bewegte Fotos sind keine Werbefilme. Echte Clips nehmen.

## 02.01. Werbevideo-Film: Verwandlung zeigen, kein KI-Fleisch
- Gründer: Burger und Steak „komplett fake“, der Film „hat überhaupt keine Aussage, man weiß nicht, dass aus Fotos ein Video wird“. KI-Fleisch in Nahaufnahme nie zeigen. Was gut aussieht: Croissant, Kaffee, Brot-Theke bei Tageslicht.
- Die Leistung muss im Bild passieren: mattes Foto mit weißem Rand, dann Lichtwisch und Bewegung, dazu ein einziges Wort, das umklappt („ist“ wird „war“).
- Bildsprünge immer messen: Ein Schatten hinter dem Text, der mit einem `if` endet, springt sichtbar. Immer ausblenden.


### 02.01. Bilder verbiegen ist kein Motion Design
- Kameraflug durch ein Foto mit Tiefe: technisch sauber, trotzdem verworfen. Gut ankommen Filme mit einzelnen Gegenständen, Schrift, Farbwelten und vielen Einstellungen.
- Echte 3D-Möbel von Poly Haven (CC0) in Blender sehen sofort nach Studio aus. Erst Stilbilder zeigen, dann rechnen.

### 02.01. Möbel vor bunter Studiowand wirken unecht
Davy: „das ist unrealistisch“. Für Renderings immer ein echtes Zimmer mit Tageslicht und glaubwürdigen Farben zeigen. 3D-Gegenstände wirken im Foto echt, wenn die Kamera des Fotos vermessen ist, die Fotoflächen als Licht dienen und das Parkett die Beine spiegelt. Schrift gehört hinter den Gegenstand, das gibt Tiefe.
