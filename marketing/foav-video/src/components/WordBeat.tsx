import {fitText} from '@remotion/layout-utils';
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {BEAT, COLOR, EASE, TYPE, TYPE_SAFE} from '../tokens/foav-motion-tokens';
import {useFontReady} from './font';

/**
 * Ein Wort, zentriert in TYPE_SAFE. Die Schriftgröße wird so gewählt, dass die
 * längste Zeile höchstens BEAT.maxWidth breit ist (nie größer als maxFontSize).
 * Ankunft: 5 Frames Unschärfe 14 px → 0, Scale 1.04 → 1, Deckkraft 0 → 1. Kein Abgang.
 * Die Ankunft zählt ab dem Frame vor `start`: So ist das Wort schon im ersten Bild
 * seines Abschnitts zu sehen (kein leeres Bild 0).
 * Zeilenumbruch im Wort mit "\n".
 */
export const WordBeat: React.FC<{
  readonly word: string;
  readonly start?: number;
  readonly color?: string;
  readonly maxFontSize?: number;
  /** Was angezeigt wird, wenn es vom gemessenen Wort abweicht (z. B. beim Tippen). */
  readonly display?: string;
}> = ({word, start = 0, color = COLOR.obsidian, maxFontSize = BEAT.maxFontSize, display}) => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const lines = word.split('\n');

  const fontSize = ready
    ? Math.min(
        maxFontSize,
        ...lines.map(
          (text) =>
            fitText({
              text,
              withinWidth: BEAT.maxWidth,
              fontFamily: TYPE.family,
              fontWeight: BEAT.fontWeight,
              letterSpacing: BEAT.letterSpacing,
              validateFontIsLoaded: true,
            }).fontSize,
        ),
      )
    : maxFontSize;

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
      <div
        style={{
          fontFamily: TYPE.family,
          fontSize,
          fontWeight: BEAT.fontWeight,
          letterSpacing: BEAT.letterSpacing,
          lineHeight: BEAT.lineHeight,
          color,
          textAlign: 'center',
          whiteSpace: 'pre',
          opacity: interpolate(frame, [start - 1, start - 1 + BEAT.arriveFrames], [0, 1], {
            easing: EASE.out,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          scale: interpolate(frame, [start - 1, start - 1 + BEAT.arriveFrames], [BEAT.scaleFrom, 1], {
            easing: EASE.out,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          filter: `blur(${interpolate(frame, [start - 1, start - 1 + BEAT.arriveFrames], [BEAT.blurFrom, 0], {
            easing: EASE.out,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}px)`,
        }}
      >
        {display ?? word}
      </div>
    </div>
  );
};
