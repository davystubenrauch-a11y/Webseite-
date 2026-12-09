# Der Johannishof – Website

Statische Seite für Cloudflare Pages, ohne Build-Schritt.

## Auf Cloudflare veröffentlichen
1. Cloudflare → Workers & Pages → Erstellen → Pages → mit Git verbinden → dieses Repository wählen.
2. Produktionszweig wählen, **Build-Befehl leer lassen**, **Ausgabeverzeichnis: `johannishof`** (bzw. Stammverzeichnis `johannishof`).
3. Unter „Benutzerdefinierte Domains“ `derjohannishof.de` und `www.derjohannishof.de` hinzufügen.

## Anfrageformular per E-Mail (optional)
Ohne Einrichtung öffnet das Formular das E-Mail-Programm des Gastes mit fertiger Nachricht.
Für direkten Versand ein Konto bei resend.com anlegen, die Domain dort bestätigen und in Cloudflare
(Pages-Projekt → Einstellungen → Variablen) setzen:
- `RESEND_API_KEY` (als **Geheimnis**)
- `MAIL_FROM`, z. B. `Der Johannishof <anfrage@derjohannishof.de>`
- optional `MAIL_TO` (Standard: info@derjohannishof.de)

## Inhalte ändern
- Texte: `index.html`; Preise für den Rechner: `data/johannishof.json` (Preise in `index.html` mit ändern).
- Bilder: `images/…` (WebP, jeweils groß + `-sm` 800 px).
- Alte Wix-Adressen leitet `_redirects` auf die passenden Abschnitte um.
