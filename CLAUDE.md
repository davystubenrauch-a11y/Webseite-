# FOAV – Projektregeln (Stand 22.12.)

Agentur **FOAV** (Focus on Aesthetic Value; bis 28.10. „F&D Solutions“), München, www.foav.de. Angebote: Websites, KI-Werbevideos, Renderings, NFC-Platten für Google-Bewertungen.
Gründer: Davy Stubenrauch (+49 176 56612709), Florian Dressler (+49 155 66456417). Unternehmens-E-Mail (alle Anfragen, Bestellungen): **info@foav.de**.
Antworten an die Gründer: Deutsch, kurz, einfach. Website-Texte „Sie“, Social Media „du“.

**Hier steht nur, was heute gilt.** Wie es dazu kam, alle früheren Fassungen und Messwerte: `docs/verlauf-claude.md` (nach Datum, bei Bedarf durchsuchen). Neue Stände: Gültiges hier ändern statt anhängen, Vorgeschichte ins Archiv.

## Wo was steht
- Lernbuch `.claude/skills/foav-lernbuch/lernbuch.md`: zu Beginn lesen, nach jedem Projekt ergänzen.
- `foav-website` (Kunden-Websites), `foav-selbstpruefung` (**Pflicht vor jeder Übergabe**), `foav-marketing` (Marketing-Runden), `foav-video-lernen`, `ton-pruefung` (**Pflicht vor jedem Video mit Ton**). `foav-roomtour` ist veraltet.
- Reels: **`marketing/foav-video/CLAUDE.md`** (Regeln, Stand je Video, offene Fragen; dort nichts selbst entscheiden, was als offene Frage steht).
- Marketing: `marketing/brain/` (Ton, No-Gos, Belege), `marketing/pipeline/MASTER-PROMPT.md` (gilt für jedes Video), `config.json`, Log `history/published_log.json`. Marketing-Zentrale (Freigaben, Wochenbrief, per ArtifactData): https://claude.ai/artifact/TZrCkWuKw4fuQhAWw5mCtF. Geplante Runden Mo + Do 07:13 (`trig_014hzKu5Lcs5A1cNaZwNUxbD`).
- Verträge `docs/vertraege/`, Umzug/Hosting `docs/cloudflare-umzug.md`, Social-Profile `marketing/social-media/PROFIL.md`, Google-Profil `marketing/google-profil/GOOGLE.md`.
- Kundenprojekte: eigene private Repos, Sitzung mit zwei Repos starten (`Webseite-` + Kunden-Repo).

## Git
- Immer auf **beide** Zweige pushen: `claude/hopeful-goodall-m39gmd` (Standardzweig) und `claude/sharp-cerf-sdkvuk` (daraus baut Cloudflare die Live-Seite). Kein Pull Request ohne Auftrag.

## Preise und Leistungen (Quelle: `lib/shop.ts`)
- **Websites** Basis 399 € · Business 799 € (Empfohlen) · Premium 1.499 € (ohne NFC-Platten). Hosting inklusive auf dem Cloudflare-Konto von FOAV, Domain bucht der Kunde. „Entwurf in 5/7 Tagen“; Datenschutzerklärung und AGB liefert der Kunde.
- **KI-Werbevideos** (`/ki-shots`) Starter 199 € · Pro 449 € · Brand 899 €. Nur Café, Restaurant, Laden, Hotel; Wohnungen gehören zu Renderings.
- **Renderings** 1 Bild 15 € · 3 Bilder 39 € · Rundgang-Film 79 €.
- **NFC-Platten** normal 14,90 € (ab 5: 13,90, ab 10: 12,90), **nur Weiß**. Mit Logo 29,90 € (27,90 / 24,90), Weiß oder Schwarz. Dass FOAV Logos selbst aufklebt, steht bewusst nicht auf der Website.
- Preisänderung betrifft: `design/v20-template.html`, `design/build.py`, `design/parts/schema.html`, `lib/shop.ts`, `components/forms/`, `app/anfrage/*`, `app/layout.tsx`, `public/llms.txt`, `public/site/links.html` (dort steht noch „49 € pro Bild“, muss 15 € sein).

## Website: Technik
- Marketing-Seiten: `design/v20-template.html` → `python3 design/build.py v20` → `public/site/*.html` (nie direkt ändern; Ausnahme `links.html`, steht allein). Next.js (`app/`) für Shop, Fragebögen, Rechtstexte, Rechnung.
- **Live auf Cloudflare Workers** (`foav-website`, OpenNext, Workers Builds). Neue Seiten in `next.config.mjs` **und** `worker.ts` eintragen. `worker.ts` leitet auf https://www.foav.de (einzige Adresse für Canonical, Sitemap, Schema) und liefert Videos mit Byte-Range (nötig für iPhone). Uploads auf R2 `foav-uploads`, Mails per Resend, Mail-Empfang über Checkdomain. DNS ändern nur die Gründer (Token ohne Zonen-Rechte), Deploy aus der Sitzung geht nicht. Nie Schlüssel in Chat oder Repo.
- Vor dem Push: `npm run build`, Screenshots 1440 und 390 px, kein seitlicher Überlauf.
- **Bestellweg:** Paket → Fragebogen → Warenkorb `/shop` → Bestellung **auf Rechnung** (ein Gründer ist minderjährig, kein Geschäftskonto). Rechnungen: foav.de/rechnung (intern; Steuernummer und IBAN nur im Browser). Stripe ist abgeschaltet und käme mit `PAYMENT_MODE=online` zurück; dann Texte, AGB und Datenschutz anpassen, Webhook mit www-Adresse.
- Website-Bestellung verlangt Zustimmung zur Hosting-Vereinbarung (`HOSTING_VERSION`/`HOSTING_URL` in `lib/briefing.ts`, bei neuer Fassung beides ändern).

## Website: Gestaltung
- **100 % monochrom**, einzige Farbquelle `design/tokens.css` (nie Hex-Werte in Komponenten; `links.html` hat eine Kopie). Auch Fehler, „ok“ und Fokus ohne bunte Farbe. Farbig sind nur Fotos, Videos, Renderings, Geräte-Bildschirme und die Platte mit Google-Logo.
- Hauptziel ist die **kostenlose Beratung**. Klick auf ein Angebot führt zum Angebot, nicht in den Shop. Jede Seite endet mit „Mehr von FOAV“. Die vier Angebote gleichwertig zeigen, Renderings nicht dominant.
- Layout und Animationen nur ändern, wenn beauftragt. Erst zeigen, dann Details; am Handy wenig Text, keine leeren Bildschirmhälften.
- **Scroll-Filme:** Computer klebend und scroll-gesteuert (CSS scroll-driven, `.sd`). Handy klebend mit 3 Schritten per ScrollTrigger (`.step`, höchstens alle 250 ms).
- Gegen Zittern auf dem iPhone, nicht rückgängig machen: kein `overflow-x: clip/hidden` auf html, body oder Film-Abschnitt; am geklebten Block kein `transform`, `contain`, `will-change`; Übergänge nur auf transform/opacity; Raster `minmax(0, 1fr)` statt `1fr`; Höhen in `svh`. Wackelt es doch: `position: fixed` während des Films.

## Inhalte: immer
- Nichts erfinden: keine Bewertungen, Zahlen, Versprechen („mehr Bewertungen garantiert“). Nur zusagen, was lieferbar ist.
- **Nie Essen oder Produkte eines Kunden per KI erfinden oder austauschen.** Virtuell eingerichtete Räume auf der Website und in Kundenfilmen kennzeichnen; im Kunden-Werbefilm KI-Hinweis nur auf Wunsch.
- **FOAV-Social-Media:** kein KI-Hinweis in Video, Titelbild oder Caption, nur über die Schalter der Plattform. Kein Preis im Video. **Nichts posten oder einplanen ohne OK der Gründer.** Keine Kalt-Mails, -Anrufe, -Nachrichten (§ 7 UWG).
- FOAV GbR, Kleinunternehmer § 19 UStG. Anschrift nur in Impressum, AGB, Rechnungen (`lib/site.ts`). SPIRULI ist eine echte Kunden-Website, noch nicht veröffentlicht. FOAV wird „Forf“ gesprochen.
- Renderings: Nano Banana 3 in 4K hält den Raum am genauesten; Möbel müssen Sinn ergeben (Sofa zum TV, Essplatz an der Küche).

## Offen
- Rechtlich prüfen lassen: Hosting-Vereinbarung, AGB, Datenschutz. Geschäftskonto/Genehmigung (§ 112 BGB). Higgsfield- und Musik-Lizenz für kommerzielle Nutzung.
- Google-Bewertungen live (API). Leeren Worker `foav` löschen, Florian in Cloudflare als Admin einladen (Gründer). „49 €“ auf `/links` korrigieren.
