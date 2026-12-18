# UGC-Video „Max vor dem Café“ – Schnittplan
Referenzen (warten auf Freigabe): Character f4d4eb1e…, Location 57a69d75…, Startbild 2f6c0e2f…
- Clip 1 (KI, 4–5 s, Batch 1, Startbild): Max schaut aufs Handy, Stirn runzeln, zoomt zweimal genervt, schüttelt den Kopf. Display vom Bild abgewandt. Nur Straßengeräusche.
- Insert: Was Max sieht = alte, winzige Website am Handy → **Echtes Screenrecording (0 Credits)** (Playwright, wie social-video-4).
- Clip 2 (KI, 4–5 s, Batch 1, Endbild von Clip 1 als Start): Seufzer, halbes Lächeln, App wegwischen, Handy sperren, geht am Café vorbei.
- Danach: Auflösung/Text/Endkarte im Code (0 Credits). Kein Preis.

## Umgesetzt (18.12.)
- Clip 1: kling3_0 Job a7476370 (Startbild 2f6c0e2f), 0–3 s. Clip 2: kling3_0 Job 8a8ed586 (letztes Bild von Clip 1), Ausschnitt 1,5–3,5 s.
- 3–6 s `screen.html?m=alt` (1,3×), 8–12 s `screen.html?m=neu` = echtes Screenrecording, 0 Credits.
- Hook „POV: Du willst nur kurz die Öffnungszeiten checken…“, Outro „Schlechte Seiten kosten jeden Tag Kunden. Clean & mobil → foav.de“, Schild „Beispiel · mit KI erstellt“ nur auf den KI-Clips und der Endkarte.
- Ton: Original-Straßenton, Fehler-Pling beim Cookie-Banner, Tippen, Tap, Ding bei „Tisch reserviert“, Musik ab 8 s. Lautheit ca. −15 LUFS.
- Bauen: `C2S=1.5 C2D=2.0 ./build.sh` im Scratchpad-Ordner `ugc/`. Ergebnis `public/social/ugc/foav-ugc-max.mp4`.

## Fassung 2 (18.12., Wunsch der Gründer: langsamer, mit Stimme, kein KI-Schild im Bild)
- 24,6 s. Stimme „FOAV Sprecher“ (elevenlabs_v4, Job 48db7f2b, eine Aufnahme), Max' Gedanken in Ich-Form, Untertitel zu jeder Zeile.
- Screenrecordings jetzt in Originaltempo (`alt-1x`, `neu-1x`), Cookie-Banner bleibt stehen, solange die Stimme davon spricht.
- KI-Kennzeichnung nicht mehr im Bild, sondern über die Plattform (TikTok „KI-generiert“, Instagram „Mit KI erstellt“) und im Beitragstext.
- Bauen: `python3 build2.py` → `public/social/ugc/foav-ugc-max-v2.mp4`.
- Fassung 3: Schluss-Satz der Stimme jetzt „F. O. A. V. Focus on Aesthetic Value.“ (Job 44f7cbeb), Endkarte mit „Focus on Aesthetic Value“ unter dem Logo, 25,2 s → `foav-ugc-max-v3.mp4`.
