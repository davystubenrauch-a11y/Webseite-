import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {withAlpha} from '../../tokens/foav-motion-tokens';

/**
 * Leuchtender Farbraum (Gründer 22.12.: „es muss knallen wie bei der Referenz“): große weiche Lichter auf satter Grundfarbe.
 * Die Lichter wandern auf geschlossenen Bahnen, damit der Loop nahtlos bleibt. Keine Farbflächen, nur Licht.
 */
export type Lichtfleck = {readonly farbe: string; /** Mitte und Radien in Prozent des Bildes. */ readonly x: number; readonly y: number; readonly rx: number; readonly ry: number; readonly kraft: number; /** Weg in Prozent, Umläufe je Video (ganze Zahl), Phase. */ readonly weg: number; readonly runden: number; readonly phase: number};
export type Raumfarbe = {readonly grund: string; readonly lichter: readonly Lichtfleck[]};

const STUFEN = [[0, 1], [0.18, 0.88], [0.36, 0.62], [0.54, 0.35], [0.72, 0.14], [0.88, 0.03], [1, 0]] as const;

export const Farbraum: React.FC<{readonly raum: Raumfarbe; readonly dauer: number; readonly style?: React.CSSProperties}> = ({raum, dauer, style}) => {
  const frame = useCurrentFrame();
  const a = (frame / dauer) * Math.PI * 2;
  const bild = raum.lichter
    .map((l) => {
      const w = a * l.runden + l.phase;
      const stufen = STUFEN.map(([o, k]) => `${withAlpha(l.farbe, l.kraft * k)} ${o * 100}%`).join(', ');
      return `radial-gradient(ellipse ${l.rx}% ${l.ry}% at ${l.x + Math.sin(w) * l.weg}% ${l.y + Math.cos(w * 1) * l.weg * 0.6}%, ${stufen})`;
    })
    .join(', ');
  return <AbsoluteFill style={{backgroundColor: raum.grund, backgroundImage: bild, ...style}} />;
};
