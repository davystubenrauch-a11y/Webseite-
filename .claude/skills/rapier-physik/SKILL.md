---
name: rapier-physik
description: Echte Physik (fallen, stoßen, abprallen, stapeln) für 3D-Szenen mit @react-three/rapier in unserem Remotion-Projekt. Verwenden, wenn in einem FOAV-Video Platten, Karten oder andere Körper glaubwürdig fallen oder zusammenstoßen sollen oder die Gründer „Rapier“ nennen.
---

Paket `@react-three/rapier` 2.x in `marketing/foav-video` (passt zu Fiber 9 und React 19).

- **Nie `<Physics>` frei laufen lassen.** Remotion rendert Bilder in beliebiger Reihenfolge und in mehreren Browser-Tabs; eine laufende Simulation gibt dort jedes Mal ein anderes Bild.
- Stattdessen vorab rechnen: Welt mit `@dimforge/rapier3d-compat` anlegen, `timestep = 1/60`, für jeden Frame einmal `step()`, Lage und Drehung aller Körper in ein Feld schreiben. Die Szene liest nur `bahn[frame]`. Das Laden mit `delayRender`/`continueRender` absichern. Vorlage: `marketing/foav-video/src/videos/reels/physik.ts`.
- Kein `Math.random()`. Startwerte fest vorgeben, dann ist jeder Lauf gleich.
- `cuboid` nimmt halbe Kantenlängen. Einfache Formen statt Netze. Maße in echten Größenverhältnissen, sonst wirkt die Schwerkraft falsch.
- Ruhig und hochwertig: wenig Abprall (`restitution` 0,1 bis 0,25), viel Reibung, wenige Körper. Kein Konfetti, keine Trümmer (Regeln der Gründer).
