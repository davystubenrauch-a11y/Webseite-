import React from 'react';
import {AbsoluteFill, Freeze, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {Grain} from '../components/Grain';
import {Wordmark} from '../components/Wordmark';
import {CANVAS, COLOR, COVER, DUR, EASE, FILMED, SCREENFILM, TYPE, withAlpha} from '../tokens/foav-motion-tokens';
import {BildschirmFilm} from './BildschirmFilm';
import {T} from './bildschirmfilm-plan';

/* ───────────── Ablauf (prompts/3c-gefilmter-bildschirm.md, ohne Dreh: Foto statt Footage) ───────────── */

export type FilmedHook = 'neugier';

/** Die Textzeile oben. "these" und "ehrlich" aus dem Prompt passen nicht zur gezeigten Seite (siehe CLAUDE.md). */
const HOOKS: Record<FilmedHook, readonly string[]> = {
  neugier: ['Was wäre, wenn deine Website', 'so aussähe?'],
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Shot = {readonly focus: {readonly x: number; readonly y: number}; readonly at: {readonly x: number; readonly y: number}; readonly scale: number};

const mixShot = (a: Shot, b: Shot, p: number): Shot => ({
  focus: {x: a.focus.x + (b.focus.x - a.focus.x) * p, y: a.focus.y + (b.focus.y - a.focus.y) * p},
  at: {x: a.at.x + (b.at.x - a.at.x) * p, y: a.at.y + (b.at.y - a.at.y) * p},
  scale: a.scale + (b.scale - a.scale) * p,
});

const SCREEN_HEIGHT = (FILMED.screen.width * SCREENFILM.height) / SCREENFILM.width;

/**
 * Der Bildschirmfilm in der Größe der Anzeige (gezeichnet in 1920×1200, als Ganzes verkleinert).
 * Er beginnt mit dem Öffnen der Seite: Bild `FILMED.filmStart` hier ist Bild `T.open` dort.
 */
const Screen: React.FC<{readonly style?: React.CSSProperties}> = ({style}) => {
  const s = FILMED.screen;
  const k = s.width / SCREENFILM.width;
  return (
    <div
      style={{
        position: 'absolute',
        left: s.x,
        top: s.y,
        width: s.width,
        height: SCREEN_HEIGHT,
        overflow: 'hidden',
        borderRadius: s.radius,
        ...style,
      }}
    >
      <div style={{position: 'absolute', left: 0, top: 0, width: SCREENFILM.width, height: SCREENFILM.height, transformOrigin: '0 0', scale: k}}>
        <Sequence from={FILMED.filmStart - T.open} layout="none">
          <BildschirmFilm embedded />
        </Sequence>
      </div>
    </div>
  );
};

export const GefilmterBildschirm: React.FC<{
  readonly hookVariant: FilmedHook;
  /** Titelbild: Die Textzeile sitzt in der Titelzone des Serien-Layouts. */
  readonly cover?: boolean;
}> = ({hookVariant, cover = false}) => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const c = FILMED.camera;

  // Eine Fahrt auf den Bildschirm: zügige Ankunft, danach sehr langsam weiter.
  const arrive = interpolate(frame, [0, c.arriveFrames], [0, 1], {easing: EASE.out, ...clamp});
  const push = interpolate(frame, [c.arriveFrames, FILMED.darkenStart], [0, 1], {easing: EASE.drift, ...clamp});
  const shot = frame < c.arriveFrames ? mixShot(c.start, c.wide, arrive) : mixShot(c.wide, c.close, push);

  const dark = interpolate(frame, [FILMED.darkenStart, FILMED.darkenEnd], [0, 1 - FILMED.darkTo], {easing: EASE.inOut, ...clamp});
  const h = FILMED.hook;

  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {/* Foto und Bildschirm teilen sich ein Koordinatensystem (px bei 1080 Breite); die Kamera bewegt beides. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: CANVAS.width,
          height: CANVAS.height,
          transformOrigin: '0 0',
          transform: `translate(${shot.at.x - shot.focus.x * shot.scale}px, ${shot.at.y - shot.focus.y * shot.scale}px) scale(${shot.scale})`,
        }}
      >
        <Img src={staticFile(FILMED.plate)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
        {/* Überstrahlen der hellen Anzeige */}
        <Screen
          style={{
            filter: `blur(${FILMED.bloom.blur}px)`,
            opacity: FILMED.bloom.opacity,
            mixBlendMode: 'screen',
            overflow: 'visible',
            scale: FILMED.bloom.grow,
          }}
        />
        {/* Licht auf der Tastatur: gespiegelt unter dem Scharnier, nach vorn und zur Seite auslaufend */}
        <div
          style={{
            position: 'absolute',
            left: FILMED.screen.x - FILMED.spill.side,
            top: FILMED.spill.top,
            width: FILMED.screen.width + 2 * FILMED.spill.side,
            height: FILMED.spill.depth,
            opacity: FILMED.spill.opacity,
            mixBlendMode: 'screen',
            maskImage: 'radial-gradient(ellipse 50% 100% at 50% 0%, #000 0%, transparent 100%)',
          }}
        >
          <Screen
            style={{
              left: FILMED.spill.side,
              top: 0,
              overflow: 'visible',
              filter: `blur(${FILMED.spill.blur}px)`,
              transform: `translateY(${(FILMED.spill.depth - SCREEN_HEIGHT) / 2}px) scaleY(${-FILMED.spill.depth / SCREEN_HEIGHT})`,
            }}
          />
        </div>
        <Screen />
        <div
          style={{
            position: 'absolute',
            left: FILMED.screen.x,
            top: FILMED.screen.y,
            width: FILMED.screen.width,
            height: SCREEN_HEIGHT,
            borderRadius: FILMED.screen.radius,
            backgroundImage: `linear-gradient(118deg, ${withAlpha(COLOR.textOnDark, FILMED.sheen)} 0%, ${withAlpha(COLOR.textOnDark, 0)} 38%)`,
          }}
        />
      </div>

      <AbsoluteFill style={{backgroundColor: COLOR.obsidian, opacity: dark}} />

      {/* Textzeile: weißes Feld, steht ab Bild 0, geht am Schluss per Maske nach oben ab. */}
      {ready ? (
        <div
          style={{
            position: 'absolute',
            left: (CANVAS.width - h.maxWidth) / 2,
            top: cover ? COVER.titleTop : h.top,
            width: h.maxWidth,
            display: 'flex',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: `${h.padY}px ${h.padX}px`,
              borderRadius: h.radius,
              backgroundColor: COLOR.studioWhite,
              color: COLOR.obsidian,
              fontFamily: TYPE.family,
              fontSize: h.fontSize,
              lineHeight: h.lineHeight,
              letterSpacing: h.letterSpacing,
              fontWeight: h.fontWeight,
              textAlign: 'center',
              translate: interpolate(frame, [FILMED.darkenStart, FILMED.darkenStart + DUR.textOut], ['0% 0%', '0% -110%'], {easing: EASE.in, ...clamp}),
            }}
          >
            {HOOKS[hookVariant].map((row) => (
              <div key={row}>{row}</div>
            ))}
          </div>
        </div>
      ) : null}

      {ready && frame >= FILMED.wordmarkStart ? <Wordmark start={FILMED.wordmarkStart} centerY={FILMED.wordmarkY} centerX={CANVAS.width / 2} /> : null}

      <Grain />
    </AbsoluteFill>
  );
};

/** Titelbild nach Serien-Layout "Was wäre, wenn": Standbild des Laptops mit der Textzeile. */
export const GefilmterBildschirmCover: React.FC<{readonly hookVariant: FilmedHook}> = ({hookVariant}) => (
  <Freeze frame={FILMED.coverFrame}>
    <GefilmterBildschirm hookVariant={hookVariant} cover />
  </Freeze>
);
