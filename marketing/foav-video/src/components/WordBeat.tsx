import {fitText} from '@remotion/layout-utils';
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {BEAT, COLOR, DUR, EASE, TYPE, TYPE_SAFE, TYPING} from '../tokens/foav-motion-tokens';
import {useFontReady} from './font';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Größte Schrift, bei der jede Zeile in `width` passt (nie größer als `max`). */
export const fitWord = (word: string, width: number, max: number) =>
  Math.min(
    max,
    ...word.split('\n').map(
      (text) =>
        fitText({
          text,
          withinWidth: width,
          fontFamily: TYPE.family,
          fontWeight: BEAT.fontWeight,
          letterSpacing: BEAT.letterSpacing,
          validateFontIsLoaded: true,
        }).fontSize,
    ),
  );

/**
 * Ein Wort, zentriert in TYPE_SAFE. Die Schriftgröße wird so gewählt, dass die
 * längste Zeile höchstens `maxWidth` breit ist (nie größer als maxFontSize).
 * Ankunft: 5 Frames Unschärfe 14 px → 0, Scale 1.04 → 1, Deckkraft 0 → 1.
 * Die Ankunft zählt ab dem Frame vor `start`: So ist das Wort schon im ersten Bild
 * seines Abschnitts zu sehen (kein leeres Bild 0).
 * Zeilenumbruch im Wort mit "\n".
 */
export const WordBeat: React.FC<{
  readonly word: string;
  readonly start?: number;
  readonly color?: string;
  readonly maxFontSize?: number;
  /** Breite, in die das Wort passen muss. Wächst das Wort noch (Drift, Punch-in): BEAT.maxWidth / größter Scale. */
  readonly maxWidth?: number;
  /** Langsamer Scale-Drift von 1 auf 1 + drift.amount zwischen start und drift.end. */
  readonly drift?: {readonly amount: number; readonly end: number};
  /** Getippt: Zahl der sichtbaren Zeichen und ob der Cursor-Strich zu sehen ist. Ohne Ankunft. */
  readonly typed?: {readonly chars: number; readonly cursor: boolean};
  /** Masken-Abgang nach oben ab diesem Frame (EASE.in, DUR.textOut). */
  readonly out?: number;
  /** Rückt das Wort um so viele Pixel über die Mitte von TYPE_SAFE. */
  readonly lift?: number;
  /** Kleine Zeile über dem Wort: was davor schon gesagt wurde (der Satz stapelt sich). Steht ohne Ankunft. */
  readonly above?: string;
}> = ({word, start = 0, color = COLOR.obsidian, maxFontSize = BEAT.maxFontSize, maxWidth = BEAT.maxWidth, drift, typed, out, lift = 0, above}) => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const fontSize = ready ? fitWord(word, maxWidth, maxFontSize) : maxFontSize;

  const arrive = typed ? 1 : interpolate(frame, [start - 1, start - 1 + BEAT.arriveFrames], [0, 1], {easing: EASE.out, ...clamp});
  const driftScale = drift ? interpolate(frame, [start, drift.end], [1, 1 + drift.amount], {easing: EASE.drift, ...clamp}) : 1;
  const chars = Array.from(word);

  return (
    <div
      style={{
        position: 'absolute',
        left: TYPE_SAFE.x,
        top: TYPE_SAFE.y - lift,
        width: TYPE_SAFE.width,
        height: TYPE_SAFE.height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Maske für den Abgang. Etwas höher als die Zeile, damit Umlaut-Punkte und Unterlängen ganz bleiben. */}
      <div style={out === undefined ? {position: 'relative'} : {position: 'relative', overflow: 'hidden', paddingBlock: '0.14em', paddingInline: '0.08em'}}>
        {above ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: '100%',
              translate: '-50% 0',
              marginBottom: BEAT.aboveGap,
              fontFamily: TYPE.family,
              fontSize: BEAT.aboveFontSize,
              fontWeight: BEAT.fontWeight,
              letterSpacing: BEAT.letterSpacing,
              lineHeight: 1,
              color,
              whiteSpace: 'pre',
            }}
          >
            {above}
          </div>
        ) : null}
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
            opacity: arrive,
            scale: (BEAT.scaleFrom + (1 - BEAT.scaleFrom) * arrive) * driftScale,
            filter: `blur(${BEAT.blurFrom * (1 - arrive)}px)`,
            translate:
              out === undefined
                ? undefined
                : interpolate(frame, [out, out + DUR.textOut], ['0% 0%', '0% -130%'], {easing: EASE.in, ...clamp}),
          }}
        >
          {typed
            ? chars.map((char, i) => (
                <React.Fragment key={i}>
                  <span style={{opacity: i < typed.chars ? 1 : 0}}>{char}</span>
                  {i === Math.max(0, typed.chars - 1) ? (
                    // Cursor-Strich: nimmt keine Breite ein, damit das Wort beim Tippen nicht springt.
                    <span style={{display: 'inline-block', width: 0, height: 0, position: 'relative'}}>
                      <span
                        style={{
                          position: 'absolute',
                          left: `${TYPING.cursorGap}em`,
                          bottom: '-0.08em',
                          width: `${TYPING.cursorWidth}em`,
                          height: `${TYPING.cursorHeight}em`,
                          backgroundColor: color,
                          opacity: typed.cursor ? 1 : 0,
                        }}
                      />
                    </span>
                  ) : null}
                </React.Fragment>
              ))
            : word}
        </div>
      </div>
    </div>
  );
};
