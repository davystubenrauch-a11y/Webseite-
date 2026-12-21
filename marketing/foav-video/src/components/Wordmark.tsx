import React from 'react';
import {COLOR, TYPE_SAFE, WORDMARK} from '../tokens/foav-motion-tokens';
import {LineReveal} from './LineReveal';

/**
 * Schlussbild: nur "FOAV", per LineReveal, mittig in TYPE_SAFE. Keine weitere Zeile.
 * Höchstens einmal pro Video und höchstens WORDMARK.maxFrames lang.
 */
export const Wordmark: React.FC<{
  readonly start?: number;
  readonly out?: number;
  readonly color?: string;
}> = ({start = 0, out, color = COLOR.textOnDark}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: TYPE_SAFE.x,
        top: TYPE_SAFE.y,
        width: TYPE_SAFE.width,
        height: TYPE_SAFE.height,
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
