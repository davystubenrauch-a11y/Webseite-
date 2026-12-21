import {fitText} from '@remotion/layout-utils';
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {BEAT, CANVAS, COLOR, COVER, TYPE, TYPE_SAFE, WATERMARK, withAlpha} from '../tokens/foav-motion-tokens';
import {useFontReady} from './font';
import {Grain} from './Grain';
import {Stage} from './Stage';

export type Serie = 'gleicher-ort' | 'ein-satz' | 'anatomie' | 'was-waere-wenn';

const zone: React.CSSProperties = {
  position: 'absolute',
  left: TYPE_SAFE.x,
  width: TYPE_SAFE.width,
  top: COVER.titleTop,
  height: COVER.titleBottom - COVER.titleTop,
  display: 'flex',
  flexDirection: 'column',
};

const titleStyle: React.CSSProperties = {
  fontFamily: TYPE.family,
  fontWeight: BEAT.fontWeight,
  letterSpacing: BEAT.letterSpacing,
  lineHeight: 1,
};

const Handle: React.FC<{readonly color: string}> = ({color}) => (
  <div
    style={{
      position: 'absolute',
      left: TYPE_SAFE.x,
      top: COVER.titleTop,
      fontFamily: TYPE.family,
      fontSize: TYPE.label.fontSize,
      letterSpacing: TYPE.label.letterSpacing,
      fontWeight: TYPE.label.fontWeight,
      color,
    }}
  >
    {WATERMARK.text}
  </div>
);

/**
 * Titelbild 1080×1920 mit festem Layout pro Serie. Der Titel steht immer zwischen
 * y 480 und y 1440, damit ihn das Profilraster (3:4) nicht abschneidet.
 *  - gleicher-ort:   Foto full-bleed, Titel in zwei Zeilen
 *  - ein-satz:       Stage dark, das Schlüsselwort groß
 *  - anatomie:       Bühnenkarte mit Strukturleiste
 *  - was-waere-wenn: Standbild des Laptops mit Textzeile
 */
export const Cover: React.FC<{
  readonly serie: Serie;
  readonly title: readonly string[];
  /** Foto oder Standbild aus public/ (gleicher-ort, was-waere-wenn, anatomie). */
  readonly photo?: string;
  /** Ausschnitt des Fotos (gleicher-ort), damit der Titel nicht auf dem Motiv liegt. */
  readonly crop?: {readonly scale: number; readonly origin: string};
  /** Felder der Strukturleiste (anatomie). */
  readonly fields?: readonly string[];
}> = ({serie, title, photo, crop, fields = []}) => {
  const ready = useFontReady();
  const fit = (max: number) =>
    ready
      ? Math.min(
          max,
          ...title.map(
            (text) =>
              fitText({
                text,
                withinWidth: TYPE_SAFE.width,
                fontFamily: TYPE.family,
                fontWeight: BEAT.fontWeight,
                letterSpacing: BEAT.letterSpacing,
                validateFontIsLoaded: true,
              }).fontSize,
          ),
        )
      : max;

  if (serie === 'ein-satz') {
    return (
      <AbsoluteFill>
        <Stage variant="dark" />
        <Handle color={COLOR.mutedGray} />
        <div style={{...zone, justifyContent: 'center', alignItems: 'center'}}>
          <div style={{...titleStyle, fontSize: fit(BEAT.maxFontSize * 2), color: COLOR.textOnDark, textAlign: 'center'}}>
            {title.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>
        <Grain />
      </AbsoluteFill>
    );
  }

  if (serie === 'anatomie') {
    return (
      <AbsoluteFill>
        <Stage variant="dark" />
        <div
          style={{
            position: 'absolute',
            left: TYPE_SAFE.x,
            top: COVER.titleTop,
            width: TYPE_SAFE.width,
            height: 780,
            borderRadius: 40,
            overflow: 'hidden',
            backgroundColor: COLOR.studioWhite,
          }}
        >
          {photo ? <Img src={photo} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.22}} /> : null}
          <div style={{position: 'absolute', inset: 56, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
            <div style={{...titleStyle, fontSize: fit(COVER.titleSize) * 0.86, color: COLOR.obsidian}}>
              {title.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', left: TYPE_SAFE.x, top: COVER.titleTop + 820, width: TYPE_SAFE.width, display: 'flex', gap: 16}}>
          {fields.map((field, i) => (
            <div
              key={field}
              style={{
                flex: 1,
                height: 70,
                borderRadius: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: i === 0 ? COLOR.studioWhite : COLOR.graphiteCard,
                color: i === 0 ? COLOR.obsidian : COLOR.mutedGray,
                fontFamily: TYPE.family,
                fontSize: TYPE.label.fontSize,
                letterSpacing: TYPE.label.letterSpacing,
                fontWeight: TYPE.label.fontWeight,
              }}
            >
              {field}
            </div>
          ))}
        </div>
        <Grain />
      </AbsoluteFill>
    );
  }

  if (serie === 'was-waere-wenn') {
    return (
      <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
        {photo ? <Img src={photo} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Stage variant="dark" />}
        <div style={{...zone, alignItems: 'center'}}>
          <div
            style={{
              padding: '22px 30px',
              borderRadius: 18,
              backgroundColor: COLOR.studioWhite,
              color: COLOR.obsidian,
              fontFamily: TYPE.family,
              fontSize: COVER.lineSize,
              fontWeight: 600,
              lineHeight: 1.18,
              textAlign: 'center',
              maxWidth: TYPE_SAFE.width,
            }}
          >
            {title.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>
        <Grain />
      </AbsoluteFill>
    );
  }

  // gleicher-ort
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {photo ? <Img src={photo} style={{width: '100%', height: '100%', objectFit: 'cover', scale: crop?.scale ?? 1, transformOrigin: crop?.origin}} /> : <Stage variant="dark" />}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, 0)} ${(COVER.titleTop / CANVAS.height) * 100}%, ${withAlpha(COLOR.obsidian, 0.55)} ${(COVER.titleBottom / CANVAS.height) * 100}%)`,
        }}
      />
      <div style={{...zone, justifyContent: 'flex-end'}}>
        <div style={{...titleStyle, fontSize: fit(COVER.titleSize), color: COLOR.textOnDark}}>
          {title.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>
      <Grain />
    </AbsoluteFill>
  );
};
