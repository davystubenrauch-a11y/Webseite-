Prüfe die Komposition <Id> streng gegen CLAUDE.md, bevor wir final rendern. Berichte als Liste "bestanden / nicht bestanden" mit Frame-Nummer und behebe nur, was nicht bestanden ist.

1. Hook: Ist Frame 0 schon in Bewegung (kein Schwarz, kein Logo)? Öffnet der Hook eine Frage, statt sie zu beantworten? Zeigt Frame 0 die Welt des Zuschauers? Passiert in den ersten 180 Frames mindestens zweimal etwas Neues? Ist der Hook-Text ab spätestens Frame 12 lesbar und höchstens 6 Wörter lang?
2. Stillstand: Rendere jeden 6. Frame als kleines Standbild und vergleiche aufeinanderfolgende Bilder. Nenne jede Stelle, an der sich länger als 12 Frames nichts außer dem Korn bewegt.
3. Safe-Zone: Rendere 8 Standbilder mit showGuides. Liegt jede Schrift und jedes Logo in TYPE_SAFE?
4. Marke: Durchsuche den Code nach Farbwerten außerhalb der sechs Markenfarben und nach Easing-, Spring- oder Dauerwerten, die nicht aus den Tokens kommen.
5. Verbotenes: Cross-Dissolve, linear (außer Abspielstrich), Bounce, Schlagschatten, Emoji, Preis, Handlungsaufruf.
6. Ton: Liegt jeder Sound-Effekt auf dem Frame, an dem die Bewegung endet? Gibt es mindestens eine Stille von 8 Frames? Miss die Gesamtlautheit mit ffmpeg (Ziel -14 LUFS, Spitzen höchstens -1 dBTP).
7. Loop (nur wenn vorgesehen): `npm run loopcheck -- <Id>` und Ergebnis nennen.
8. Titelbild: Schlage 3 Frames als Cover vor, bei denen das Motiv mittig liegt und in den oberen und unteren 240 px nichts Wichtiges steht. Exportiere sie als PNG nach out/final/.
9. Schleifen-Kette: Liste jede Frage des Videos mit dem Frame, an dem sie gestellt, und dem Frame, an dem sie beantwortet wird. Nicht bestanden, wenn eine Frage unbeantwortet bleibt, wenn mehr als vier Fragen offen sind oder wenn zwischen einer Antwort und der nächsten Frage mehr als 120 Frames ohne neue Information liegen.
10. Abschrecker: Logo oder Begrüßung in den ersten 180 Frames? Schlussbild länger als 90 Frames? Wortmarke mehr als einmal? Preis, Angebot oder Handlungsaufruf im Bild?
11. Lieferumfang: Gibt es drei Hook-Varianten, das Titelbild und captions/<Id>.md? Nicht bestanden, wenn die Caption ein Emoji, "Link im Profil" oder eine Aufforderung zu kommentieren enthält.
12. Sag mir ehrlich, was an diesem Video noch nach Vorlage oder Präsentation aussieht, und mach zwei konkrete Vorschläge mit Frame-Bereich.

Danach, erst auf mein OK: `npm run final -- <Id>` für alle Hook-Varianten.
