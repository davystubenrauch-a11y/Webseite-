import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CANVAS, COLOR, DUR, EASE, WOHNUNG, withAlpha} from '../tokens/foav-motion-tokens';
import {baueRaum} from './raum/Raum';
import {ramp} from './raum/rampe';

/** Die Wohnung, leer und eingerichtet. Ablauf und Kamera: raum/Raum.tsx, Werte: WOHNUNG. */

export type WohnungHook = 'neugier' | 'these' | 'frage';

const T = WOHNUNG.t;

/* ───────────── Linien im Raum ───────────── */

const LINE = WOHNUNG.lines;

/** Zu jedem Schild zeichnet sich eine Linienfigur in den Raum: Bodenraster, Maß an der Wand, Fensterrahmen. */
const WohnungLinien: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = (at: number, extra = 0) => ramp(frame, at + extra, at + extra + LINE.draw, 0, 1, EASE.out);
  const gone = ramp(frame, T.labelsOut, T.labelsOut + DUR.textOut, 0, 1, EASE.in);
  const [floorAt, wallAt, windowAt] = T.labels;
  const F = LINE.floor;
  const rays = Array.from({length: 9}, (_, i) => {
    const x = 240 + i * 75.6;
    const k = (F.front - F.vanish.y) / (F.back - F.vanish.y);
    return {x1: x, x2: F.vanish.x + (x - F.vanish.x) * k};
  });
  const rows = [F.back, 1212, 1280, 1378, 1520, 1720];
  const W = LINE.wall;
  const ticks = 14;
  const dim = (from: number) => 1 - 0.65 * ramp(frame, from, from + 20, 0, 1, EASE.inOut);
  const stroke = {stroke: COLOR.studioWhite, strokeWidth: LINE.width, fill: 'none', pathLength: 1, strokeDasharray: 1} as const;
  return (
    <svg width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - gone, filter: `drop-shadow(0 0 10px ${withAlpha(COLOR.studioWhite, 0.55)})`}}>
      <clipPath id="boden">
        <path d="M240 1165H848L1012 1305L1040 1900H52L62 1312Z" />
      </clipPath>
      <g clipPath="url(#boden)" opacity={0.85 * dim(wallAt)}>
        {rays.map((ray, i) => (
          <line key={i} x1={ray.x1} y1={F.back} x2={ray.x2} y2={F.front} {...stroke} strokeDashoffset={1 - draw(floorAt, i)} />
        ))}
        {rows.map((y, i) => (
          <line key={y} x1={40} y1={y} x2={1050} y2={y} {...stroke} strokeDashoffset={1 - draw(floorAt, 3 + i * 2)} />
        ))}
      </g>
      <g opacity={dim(windowAt)}>
        <line x1={W.x} y1={W.bottom} x2={W.x} y2={W.top} {...stroke} stroke={COLOR.obsidian} strokeDashoffset={1 - draw(wallAt)} />
        {Array.from({length: ticks + 1}, (_, i) => {
          const y = W.bottom + ((W.top - W.bottom) * i) / ticks;
          const l = (i % 7 === 0 ? 46 : 22) * draw(wallAt, 2 + i);
          return <line key={i} x1={W.x - l / 2} x2={W.x + l / 2} y1={y} y2={y} stroke={COLOR.obsidian} strokeWidth={LINE.width} />;
        })}
      </g>
      {LINE.windows.map((w, i) => (
        <rect key={w.x} x={w.x - 9} y={w.y - 9} width={w.w + 18} height={w.h + 18} rx={8} {...stroke} strokeWidth={LINE.width + 1} strokeDashoffset={1 - draw(windowAt, i * 5)} />
      ))}
    </svg>
  );
};

/** Hook-Zeilen für Frame 6–90. Der Rest des Videos ist bei allen Varianten gleich. */
const HOOKS: Record<WohnungHook, readonly [string, string]> = {
  neugier: ['Gleiche Wohnung.', 'Nichts umgebaut.'],
  these: ['Leere Räume verkaufen', 'sich schlecht.'],
  frage: ['Warum will diese', 'Wohnung keiner?'],
};

export const Wohnung = baueRaum<WohnungHook>(
  WOHNUNG,
  {hooks: HOOKS, question: ['Und derselbe', 'Raum so?'], duell: ['Welche würdest', 'du besichtigen?'], answer: ['Gleiche Wohnung.', 'Nur eingerichtet.'], credit: 'Virtuell eingerichtet von FOAV.'},
  WohnungLinien,
);
