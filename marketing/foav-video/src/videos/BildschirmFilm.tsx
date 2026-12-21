import {Audio} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {audioFrames} from '../components/audio';
import {DeviceMock, deviceSize} from '../components/DeviceMock';
import {useFontReady} from '../components/font';
import {Grain} from '../components/Grain';
import {CAMERA, COLOR, DEVICE, DUR, EASE, SCREENFILM, TRANSITIONS, TYPE, springIn, withAlpha} from '../tokens/foav-motion-tokens';
import {LINE_STARTS, SITE, STOPS, T, plan, scrollAt} from './bildschirmfilm-plan';

/* ───────────── Ablauf (prompts/3a-bildschirmfilm.md) ───────────── */

/** Die drei Zeilen der Schleifen-Kette, alle an derselben Stelle. */
const LINES = [
  {text: 'Wie lange dauert ein erster Eindruck?', start: LINE_STARTS[0]},
  {text: 'Einen Blick.', start: LINE_STARTS[1]},
  {text: 'Und was sieht man darin?', start: LINE_STARTS[2]},
] as const;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type BildschirmFilmProps = {
  /** Länge der Musik in Frames, null = Datei fehlt (dann stumm). */
  readonly music?: number | null;
  /** Der Film läuft im Bildschirm eines Laptops (GefilmterBildschirm): ohne Textzeilen, ohne eigenes Korn, ohne eigenen Ton. */
  readonly embedded?: boolean;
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

/**
 * Die Seite im Bildschirm: die Aufnahme aus dem Browser, ein Bild je Frame (scripts/capture-site.mjs).
 * Scrollen und die Animationen der Seite stecken schon in den Bildern; hier kommen nur der Push-in
 * im Halt und der Rahmen um das wichtigste Element dazu.
 */
const Page: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = scrollAt(frame);
  const shot = Math.min(Math.max(frame, SITE.firstFrame), T.end - 1);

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
        <Img src={staticFile(`${SITE.frames}/f${String(shot).padStart(4, '0')}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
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
                y={stop.box.y + (stop.box.pinned ? 0 : stop.scroll - scroll)}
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

export const BildschirmFilm: React.FC<BildschirmFilmProps> = ({music, embedded = false}) => {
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
      {ready && !embedded ? <Lines /> : null}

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

      {music && !embedded ? (
        <Audio
          name="Musik"
          src={staticFile(MUSIC)}
          from={LINES[0].start}
          volume={interpolate(frame, [T.hold, T.end], [SCREENFILM.musicVolume, 0], clamp)}
        />
      ) : null}

      {embedded ? null : <Grain />}
    </AbsoluteFill>
  );
};
