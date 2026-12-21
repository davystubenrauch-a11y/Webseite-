import {Audio} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {audioFrames} from '../components/audio';
import {DeviceMock, deviceSize} from '../components/DeviceMock';
import {useFontReady} from '../components/font';
import {Grain} from '../components/Grain';
import {CAMERA, COLOR, DEVICE, DUR, EASE, SCREENFILM, TRANSITIONS, TYPE, springIn, withAlpha} from '../tokens/foav-motion-tokens';

/* ───────────── Ablauf (prompts/3a-bildschirmfilm.md) ───────────── */

/** Die drei Zeilen der Schleifen-Kette, alle an derselben Stelle. */
const LINES = [
  {text: 'Wie lange dauert ein erster Eindruck?', start: 30},
  {text: 'Einen Blick.', start: 84},
  {text: 'Und was sieht man darin?', start: 114},
] as const;

const T = {textOut: 138, open: 150, openEnd: 210, shrink: 960, hold: 1080, end: 1200} as const;

/** Dauer der vier Etappen. Mit fünf Halten zu je 60 Frames ergibt das 210 → 960. */
const MOVES = [113, 112, 113, 112] as const;

const SITE = {
  desktop: 'screens/site-desktop-full.png',
  mobile: 'screens/site-mobile.png',
  /** Seitenverhältnis des Ganzseiten-Screenshots (Höhe / Breite). */
  aspect: 4782 / 1600,
} as const;

type Box = {readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly dark: boolean};

/**
 * Fünf Halte: Scroll-Position (px bei 1920 Breite) und das wichtigste Element in Seiten-Koordinaten.
 * Per Auge am Screenshot gesetzt. Bei einem neuen Screenshot hier anpassen.
 * dark = Element liegt auf dunklem Grund (Rahmen hell).
 */
const STOPS: readonly {readonly scroll: number; readonly box: Box}[] = [
  {scroll: 0, box: {x: 545, y: 135, w: 830, h: 255, dark: true}}, // Name und Zeile darunter
  {scroll: 1130, box: {x: 178, y: 1130 + 572, w: 620, h: 126, dark: false}}, // Zahlen des Hauses
  {scroll: 2330, box: {x: 176, y: 2330 + 822, w: 1568, h: 166, dark: false}}, // vier Vorteile
  {scroll: 3530, box: {x: 184, y: 3530 + 316, w: 886, h: 626, dark: true}}, // Kalender
  {scroll: 4400, box: {x: 178, y: 4400 + 898, w: 772, h: 196, dark: false}}, // Wege
];

const plan = (() => {
  const halts: number[] = [];
  const moves: {start: number; end: number}[] = [];
  let t: number = T.openEnd;
  STOPS.forEach((_, i) => {
    halts.push(t);
    t += SCREENFILM.haltFrames;
    if (i < MOVES.length) {
      moves.push({start: t, end: t + MOVES[i]});
      t += MOVES[i];
    }
  });
  if (t !== T.shrink) {
    throw new Error(`BildschirmFilm: Etappen enden auf Frame ${t}, erwartet ${T.shrink}.`);
  }
  return {halts, moves};
})();

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type BildschirmFilmProps = {
  /** Länge der Musik in Frames, null = Datei fehlt (dann stumm). */
  readonly music?: number | null;
};

const MUSIC = 'audio/bildschirmfilm/music.wav';

export const calculateBildschirmFilmMetadata: CalculateMetadataFunction<BildschirmFilmProps> = async ({props}) => {
  return {props: {...props, music: await audioFrames(MUSIC)}};
};

/** Frage, Antwort, neue Frage: Die neue Zeile rollt von unten ein, die alte nach oben aus. */
const Lines: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          position: 'relative',
          width: SCREENFILM.width - 2 * SCREENFILM.margin,
          height: TYPE.hook.fontSize * 1.3,
          overflow: 'hidden',
          fontFamily: TYPE.family,
          fontSize: TYPE.hook.fontSize,
          lineHeight: 1.3,
          letterSpacing: TYPE.hook.letterSpacing,
          fontWeight: TYPE.hook.fontWeight,
          color: COLOR.textOnDark,
          textAlign: 'center',
        }}
      >
        {LINES.map((line, i) => {
          const out = i + 1 < LINES.length ? LINES[i + 1].start : T.textOut;
          return (
            <div
              key={line.text}
              style={{
                position: 'absolute',
                inset: 0,
                translate: interpolate(frame, [line.start, line.start + DUR.textIn, out, out + DUR.textOut], ['0% 110%', '0% 0%', '0% 0%', '0% -110%'], {
                  easing: [EASE.out, EASE.inOut, EASE.in],
                  ...clamp,
                }),
              }}
            >
              {line.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Scroll-Position der Seite zu einem Frame: vier Etappen nach unten, im Schlussteil zurück nach oben. */
const scrollAt = (frame: number) => {
  let scroll: number = STOPS[0].scroll;
  STOPS.forEach((stop, i) => {
    if (frame >= plan.halts[i]) {
      scroll = stop.scroll;
    }
    const move = plan.moves[i];
    if (move && frame >= move.start) {
      scroll = stop.scroll + (STOPS[i + 1].scroll - stop.scroll) * interpolate(frame, [move.start, move.end], [0, 1], {easing: EASE.inOut, ...clamp});
    }
  });
  if (frame >= T.shrink) {
    // Während die Seite schrumpft, fährt sie zurück zum Anfang: Am Ende zeigen Laptop und Handy dieselbe Stelle.
    scroll = interpolate(frame, [T.shrink, T.shrink + SCREENFILM.rewindFrames], [STOPS[STOPS.length - 1].scroll, STOPS[0].scroll], {easing: EASE.inOut, ...clamp});
  }
  return scroll;
};

/** Die Seite im Bildschirm: fährt in Etappen nach unten, im Halt zeichnet sich ein Rahmen. */
const Page: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = scrollAt(frame);
  // Bewegungsunschärfe nur in Fahrtrichtung, passend zur Geschwindigkeit.
  const blur = Math.abs(scroll - scrollAt(frame - 1)) * SCREENFILM.blurPerPx;

  let push = 1;
  STOPS.forEach((_, i) => {
    const halt = plan.halts[i];
    if (frame >= halt) {
      push = interpolate(frame, [halt, halt + SCREENFILM.haltFrames], [1, 1 + SCREENFILM.push], {easing: EASE.drift, ...clamp});
    }
    const move = plan.moves[i];
    if (move && frame >= move.start) {
      push = 1 + SCREENFILM.push * (1 - interpolate(frame, [move.start, move.end], [0, 1], {easing: EASE.inOut, ...clamp}));
    }
  });
  // Im Schlussteil läuft der Push-in des letzten Halts aus (die Seite schrumpft dann als Ganzes).
  if (frame >= T.shrink) {
    push = 1 + SCREENFILM.push * (1 - interpolate(frame, [T.shrink, T.shrink + DUR.maskReveal], [0, 1], {easing: EASE.inOut, ...clamp}));
  }

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: COLOR.studioWhite}}>
      <AbsoluteFill style={{scale: push}}>
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id="foav-scroll-blur" x="0" y="-5%" width="100%" height="110%">
            <feGaussianBlur stdDeviation={`0 ${blur}`} />
          </filter>
        </svg>
        <Img
          src={staticFile(SITE.desktop)}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: SCREENFILM.width,
            height: SCREENFILM.width * SITE.aspect,
            translate: `0px ${-scroll}px`,
            filter: blur > 0.2 ? 'url(#foav-scroll-blur)' : undefined,
          }}
        />
        <svg width={SCREENFILM.width} height={SCREENFILM.height} style={{position: 'absolute', inset: 0}}>
          {STOPS.map((stop, i) => {
            const from = plan.halts[i] + SCREENFILM.frameDelay;
            const until = plan.halts[i] + SCREENFILM.haltFrames;
            const drawn = interpolate(frame, [from, from + DUR.maskReveal], [1, 0], {easing: EASE.out, ...clamp});
            const opacity = frame < from ? 0 : interpolate(frame, [until, until + DUR.textOut], [1, 0], {easing: EASE.in, ...clamp});
            return (
              <rect
                key={stop.scroll}
                x={stop.box.x}
                y={stop.box.y - scroll}
                width={stop.box.w}
                height={stop.box.h}
                rx={SCREENFILM.frameRadius}
                fill="none"
                stroke={stop.box.dark ? COLOR.textOnDark : COLOR.obsidian}
                strokeWidth={SCREENFILM.frameStroke}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={drawn}
                opacity={opacity}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const BildschirmFilm: React.FC<BildschirmFilmProps> = ({music}) => {
  const frame = useCurrentFrame();
  const ready = useFontReady();

  // Öffnen von der Mittellinie, dabei Scale 1.06 → 1.
  const open = interpolate(frame, [T.open, T.openEnd], [0, 1], {easing: EASE.out, ...clamp});
  const openScale = SCREENFILM.openScale - (SCREENFILM.openScale - 1) * springIn(frame, T.open, 'camera');

  // Schluss: Seite schrumpft und kippt, das Handy kommt daneben an.
  const shrink = frame < T.shrink ? 0 : springIn(frame, T.shrink, 'device');
  const pageScale = 1 - (1 - SCREENFILM.pageScale) * shrink;
  const pageX = (SCREENFILM.pageCenterX - SCREENFILM.width / 2) * shrink;
  const holdPush = interpolate(frame, [T.hold, T.end], [1, 1 + SCREENFILM.push], {easing: EASE.drift, ...clamp});

  const device = deviceSize(SCREENFILM.deviceWidth);
  const deviceIn = frame < T.shrink + DUR.wordStagger ? 0 : springIn(frame, T.shrink + DUR.wordStagger, 'device');

  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {ready ? <Lines /> : null}

      <AbsoluteFill style={{scale: holdPush, perspective: CAMERA.perspective}}>
        <AbsoluteFill
          style={{
            clipPath: frame < T.openEnd ? TRANSITIONS.centerSplit(open) : undefined,
            opacity: frame < T.open ? 0 : 1,
            transform: `translateX(${pageX}px) scale(${pageScale * (frame < T.openEnd + DUR.shotShort ? openScale : 1)}) rotateX(${SCREENFILM.tiltX * shrink}deg) rotateY(${SCREENFILM.tiltY * shrink}deg)`,
            borderRadius: (SCREENFILM.pageRadius / SCREENFILM.pageScale) * shrink,
            overflow: 'hidden',
            boxShadow: `0 0 0 ${1 / pageScale}px ${withAlpha(COLOR.textOnDark, DEVICE.edgeOpacity * shrink)}`,
          }}
        >
          <Page />
        </AbsoluteFill>

        <DeviceMock
          src={staticFile(SITE.mobile)}
          width={device.width}
          rotateY={SCREENFILM.tiltY * (1 - deviceIn)}
          style={{
            position: 'absolute',
            left: SCREENFILM.deviceCenterX - device.width / 2,
            top: (SCREENFILM.height - device.height) / 2,
            opacity: deviceIn === 0 ? 0 : 1,
            translate: `0px ${(1 - deviceIn) * SCREENFILM.deviceRise}px`,
            clipPath: TRANSITIONS.curtainUp(interpolate(frame, [T.shrink + DUR.wordStagger, T.shrink + DUR.wordStagger + DUR.maskReveal], [0, 1], {easing: EASE.out, ...clamp})),
          }}
        />
      </AbsoluteFill>

      {music ? (
        <Audio
          name="Musik"
          src={staticFile(MUSIC)}
          from={LINES[0].start}
          volume={interpolate(frame, [T.hold, T.end], [SCREENFILM.musicVolume, 0], clamp)}
        />
      ) : null}

      <Grain />
    </AbsoluteFill>
  );
};
