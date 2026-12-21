import React from 'react';
import {COLOR, TYPE_SAFE, WORDMARK} from '../tokens/foav-motion-tokens';
import {LineReveal} from './LineReveal';

/**
 * Schlussbild: nur "FOAV", per LineReveal, mittig in TYPE_SAFE (oder auf Höhe `centerY`). Keine weitere Zeile.
 * Höchstens einmal pro Video und höchstens WORDMARK.maxFrames lang.
 */
export const Wordmark: React.FC<{
  readonly start?: number;
  readonly out?: number;
  readonly color?: string;
  /** Mitte der Wortmarke in px von oben. Ohne Angabe: Mitte von TYPE_SAFE. */
  readonly centerY?: number;
  /** Mitte der Wortmarke in px von links. Ohne Angabe: Mitte von TYPE_SAFE. */
  readonly centerX?: number;
}> = ({start = 0, out, color = COLOR.textOnDark, centerY, centerX}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: centerX === undefined ? TYPE_SAFE.x : centerX - TYPE_SAFE.width / 2,
        top: TYPE_SAFE.y,
        width: TYPE_SAFE.width,
        height: centerY === undefined ? TYPE_SAFE.height : 2 * (centerY - TYPE_SAFE.y),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <LineReveal
        lines={[WORDMARK.text]}
        start={start}
        out={out}
        color={color}
        align="center"
        type={{
          fontSize: WORDMARK.fontSize,
          lineHeight: 1,
          letterSpacing: WORDMARK.letterSpacing,
          fontWeight: WORDMARK.fontWeight,
        }}
      />
    </div>
  );
};
