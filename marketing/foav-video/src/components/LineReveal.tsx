import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLOR, DUR, EASE, TYPE} from '../tokens/foav-motion-tokens';

type TextStyle = {
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly letterSpacing: string;
  readonly fontWeight: number;
};

/**
 * Zeilen-Masken-Reveal. Jede Zeile sitzt in einem overflow:hidden-Wrapper und
 * fährt von 110 % nach 0 (EASE.out, DUR.textIn). Mehrere Zeilen im Versatz
 * DUR.lineStagger. Mit `out` gehen die Zeilen nach oben ab (EASE.in, DUR.textOut).
 */
export const LineReveal: React.FC<{
  readonly lines: readonly string[];
  readonly start?: number;
  readonly out?: number;
  readonly type?: TextStyle;
  readonly color?: string;
  readonly align?: 'left' | 'center' | 'right';
  readonly style?: React.CSSProperties;
}> = ({lines, start = 0, out, type = TYPE.line, color = COLOR.textOnDark, align = 'left', style}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        fontFamily: TYPE.family,
        fontSize: type.fontSize,
        lineHeight: type.lineHeight,
        letterSpacing: type.letterSpacing,
        fontWeight: type.fontWeight,
        color,
        textAlign: align,
        ...style,
      }}
    >
      {lines.map((text, i) => {
        const inAt = start + i * DUR.lineStagger;
        const outAt = out === undefined ? undefined : out + i * DUR.lineStagger;
        return (
          // Der Wrapper ist etwas höher als die Zeile, damit Unterlängen und Umlaut-Punkte nicht abgeschnitten werden.
          <div key={i} style={{overflow: 'hidden', paddingBlock: '0.12em', marginBlock: '-0.12em'}}>
            <div
              style={{
                translate:
                  outAt === undefined
                    ? interpolate(frame, [inAt, inAt + DUR.textIn], ['0% 110%', '0% 0%'], {
                        easing: EASE.out,
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      })
                    : interpolate(
                        frame,
                        [inAt, inAt + DUR.textIn, outAt, outAt + DUR.textOut],
                        ['0% 110%', '0% 0%', '0% 0%', '0% -125%'],
                        {
                          easing: [EASE.out, EASE.inOut, EASE.in],
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        },
                      ),
              }}
            >
              {text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
