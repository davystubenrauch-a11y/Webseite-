# FOAV Video-Projekt – Start

Dieser Ordner ist alles, was Claude Code für die FOAV-Reels braucht.

## Was drin ist

- `prompts/` – die Prompts in der Reihenfolge, in der du sie ausführst
- `docs/FOAV-Video-Produktionssystem.md` – das komplette Produktionssystem zum Nachschlagen (Playbook, Safe-Zones, Ton, Schleifen-Kette, Profi-Standard)
- `foav-motion-tokens.ts` – Farben, Safe-Zones, Easing, Springs
- `refs/` – die drei Referenzvideos (nur zum Studieren des Rhythmus, nie kopieren)

## So startest du

1. Diesen Ordner an einen festen Platz legen, zum Beispiel `Dokumente/foav-video`.
2. Claude Code in diesem Ordner öffnen.
3. Als erste Nachricht schreiben:

   `Lies prompts/0-setup.md und führe es Schritt für Schritt aus.`

4. Wenn das Setup steht und du die Demo-Standbilder freigegeben hast, eine neue Sitzung starten und schreiben:

   `Lies prompts/1-stakkato.md und führe es aus.`

## Reihenfolge

| Schritt | Datei | Du lieferst vorher |
| --- | --- | --- |
| 0 | `prompts/0-setup.md` | nichts |
| 1 | `prompts/1-stakkato.md` | drei Tondateien in `public/audio/stakkato/` und die Sprachdateien aus `prompts/stimme-sprechtexte.md` |
| 2 | `prompts/5-gleicher-ort.md` | siehe `prompts/5-gleicher-ort-material.md`, dazu die Sprachdateien |
| 3 | `prompts/3a-bildschirmfilm.md` | Ganzseiten-Screenshot, Musik |
| 4 | `prompts/3b-dreh-anleitung.md` | das ist dein Dreh mit dem iPhone |
| 5 | `prompts/3c-gefilmter-bildschirm.md` | die Aufnahme in `public/footage/` |
| 6 | `prompts/2-anatomie.md` | siehe `prompts/2-anatomie-material.md` |
| nach jedem Video | `prompts/4-pruefung.md` | `<Id>` durch den Namen der Komposition ersetzen |

Die Ordner `public/...` legt Prompt 0 an. Jede Sitzung liest `CLAUDE.md` automatisch; dort stehen Markenregeln und die Schleifen-Kette.
