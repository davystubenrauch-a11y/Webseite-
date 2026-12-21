import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CAFE, CANVAS, COLOR, DUR, EASE, withAlpha} from '../tokens/foav-motion-tokens';
import {baueRaum} from './raum/Raum';
import {ramp} from './raum/rampe';

/** Das Café vor und nach dem Umbau. Ablauf und Kamera: raum/Raum.tsx, Werte: CAFE. */

export type CafeHook = 'neugier' | 'these' | 'erst';

const T = CAFE.t;
const L = CAFE.lines;

/** Zu jedem Schild leuchtet auf, was gemeint ist: Decke, Röhren, Tische. */
const CafeLinien: React.FC = () => {
  const frame = useCurrentFrame();
  const gone = ramp(frame, T.labelsOut, T.labelsOut + DUR.textOut, 0, 1, EASE.in);
  return (
    <svg width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - gone, filter: `drop-shadow(0 0 12px ${withAlpha(COLOR.studioWhite, 0.7)})`}}>
      {L.figures.map((figure, i) => {
        const at = T.labels[i];
        const next = i < 2 ? ramp(frame, T.labels[i + 1], T.labels[i + 1] + DUR.maskReveal, 0, 1, EASE.inOut) : 0;
        return (
          <g key={at} opacity={1 - 0.72 * next}>
            {figure.paths.map((d, k) => (
              <path
                key={d}
                d={d}
                fill={d.endsWith('Z') ? COLOR.studioWhite : 'none'}
                fillOpacity={0.22 * ramp(frame, at + 10 + k * 3, at + 10 + k * 3 + L.draw, 0, 1, EASE.out)}
                stroke={COLOR.studioWhite}
                strokeWidth={L.width}
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - ramp(frame, at + k * 3, at + k * 3 + L.draw, 0, 1, EASE.out)}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
};

/** Hook-Zeilen für Frame 6–90. */
const HOOKS: Record<CafeHook, readonly [string, string]> = {
  neugier: ['Gleiches Café.', 'Neu gedacht.'],
  these: ['Umbauen,', 'ohne zu raten.'],
  erst: ['Erst sehen.', 'Dann umbauen.'],
};

export const Cafe = baueRaum<CafeHook>(
  CAFE,
  {hooks: HOOKS, question: ['Und nach', 'dem Umbau?'], duell: ['Wo würdest du', 'dich hinsetzen?'], answer: ['Vor dem Umbau sehen,', 'wie es wird.'], credit: 'Rendering von FOAV.'},
  CafeLinien,
);
