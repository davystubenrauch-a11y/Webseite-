import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLOR, DUR, EASE, LABEL, TYPE, springIn} from '../tokens/foav-motion-tokens';

type Point = {readonly x: number; readonly y: number};

/**
 * Kurze Beschriftung (Text #F4F5F7 auf Graphite-Card, Radius 10) mit 1-px-Linie
 * zu einem Zielpunkt. Ankunft mit SPRING.card. Koordinaten in Bildpunkten der
 * Komposition. `side` ist die Seite des Schilds, an der die Linie ansetzt.
 * Mit `out` geht das Schild wieder (EASE.in, DUR.textOut): Linie zieht sich zurück.
 */
export const Label: React.FC<{
  readonly text: string;
  /** Position des Schilds (Ansatzpunkt der Linie am Schild). */
  readonly at: Point;
  /** Stelle im Bild, die gemeint ist. */
  readonly target: Point;
  readonly start?: number;
  /** Frame, ab dem das Schild wieder geht. */
  readonly out?: number;
  /** Seite des Schilds, die zum Ziel zeigt. */
  readonly side?: 'left' | 'right';
  /** Linienfarbe: auf hellem Grund Obsidian, auf dunklem Text-auf-Dunkel. */
  readonly lineColor?: string;
}> = ({text, at, target, start = 0, out, side = 'right', lineColor = COLOR.mutedGray}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const leave =
    out === undefined
      ? 0
      : interpolate(frame, [out, out + DUR.textOut], [0, 1], {easing: EASE.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const p = springIn(frame, start, 'card') * (1 - leave);
  const length = Math.hypot(target.x - at.x, target.y - at.y);

  return (
    <>
      <svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <line
          x1={at.x}
          y1={at.y}
          x2={target.x}
          y2={target.y}
          stroke={lineColor}
          strokeWidth={LABEL.line}
          strokeDasharray={length}
          strokeDashoffset={length * (1 - Math.min(1, p))}
        />
        <circle cx={target.x} cy={target.y} r={(LABEL.dot / 2) * Math.min(1, p)} fill={lineColor} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: at.x,
          top: at.y,
          translate: side === 'right' ? '-100% -50%' : '0% -50%',
          transformOrigin: side === 'right' ? '100% 50%' : '0% 50%',
          scale: LABEL.scaleFrom + (1 - LABEL.scaleFrom) * p,
          opacity: Math.min(1, p),
          padding: `${LABEL.paddingY}px ${LABEL.paddingX}px`,
          borderRadius: LABEL.radius,
          backgroundColor: COLOR.graphiteCard,
          color: COLOR.textOnDark,
          fontFamily: TYPE.family,
          fontSize: TYPE.label.fontSize,
          lineHeight: TYPE.label.lineHeight,
          letterSpacing: TYPE.label.letterSpacing,
          fontWeight: TYPE.label.fontWeight,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </>
  );
};
