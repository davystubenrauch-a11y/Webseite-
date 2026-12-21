import {Audio} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {audioFrames} from '../components/audio';
import {DeviceMock, deviceSize} from '../components/DeviceMock';
import {useFontReady} from '../components/font';
import {Grain} from '../components/Grain';
import {LaptopMock, laptopSize} from '../components/LaptopMock';
import {Stage} from '../components/Stage';
import {CANVAS, COLOR, DUR, EASE, SCREENFILM, TRANSITIONS, TYPE, springIn} from '../tokens/foav-motion-tokens';
import {LINE_STARTS, SITE, STOPS, T, plan, scrollAt} from './bildschirmfilm-plan';

/* ───────────── Ablauf (prompts/3a-bildschirmfilm.md, seit 21.12. im Hochformat auf einem Laptop) ───────────── */

/** Die drei Zeilen der Schleifen-Kette, alle an derselben Stelle über dem Laptop. */
const LINES = [
  {text: ['Wie lange dauert', 'ein erster Eindruck?'], start: LINE_STARTS[0]},
  {text: ['Einen Blick.'], start: LINE_STARTS[1]},
  {text: ['Und was sieht', 'man darin?'], start: LINE_STARTS[2]},
] as const;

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
  const t = SCREENFILM.text;
  return (
    <div
      style={{
        position: 'absolute',
        left: (CANVAS.width - t.width) / 2,
        top: t.top,
        width: t.width,
        height: t.fontSize * (t.lineHeight * t.lines + 0.14),
        overflow: 'hidden',
        fontFamily: TYPE.family,
        fontSize: t.fontSize,
        lineHeight: t.lineHeight,
        letterSpacing: t.letterSpacing,
        fontWeight: t.fontWeight,
        color: COLOR.textOnDark,
        textAlign: 'center',
      }}
    >
      {LINES.map((line, i) => {
        const out = i + 1 < LINES.length ? LINES[i + 1].start : T.textOut;
        return (
          <div
            key={line.text[0]}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              paddingBottom: t.fontSize * 0.14,
              translate: interpolate(frame, [line.start, line.start + DUR.textIn, out, out + DUR.textOut], ['0% 110%', '0% 0%', '0% 0%', '0% -110%'], {
                easing: [EASE.out, EASE.inOut, EASE.in],
                ...clamp,
              }),
            }}
          >
            {line.text.map((row) => (
              <div key={row}>{row}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Die Seite im Bildschirm des Laptops: die Aufnahme aus dem Browser, ein Bild je Frame
 * (scripts/capture-site.mjs). Scrollen und die Animationen der Seite stecken schon in den Bildern; hier
 * kommt nur der Rahmen um das wichtigste Element dazu. Gezeichnet in px der Website (1920×1200) und
 * als Ganzes auf die Größe des Bildschirms verkleinert.
 */
const Page: React.FC<{readonly scale: number}> = ({scale}) => {
  const frame = useCurrentFrame();
  const scroll = scrollAt(frame);
  const shot = Math.min(Math.max(frame, SITE.firstFrame), T.end - 1);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: SCREENFILM.width,
        height: SCREENFILM.height,
        transformOrigin: '0 0',
        scale,
        backgroundColor: COLOR.studioWhite,
      }}
    >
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
              strokeWidth={SCREENFILM.frameStroke / scale}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={drawn}
              opacity={opacity}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const BildschirmFilm: React.FC<BildschirmFilmProps> = ({music}) => {
  const frame = useCurrentFrame();
  const ready = useFontReady();

  const laptop = laptopSize(SCREENFILM.laptopWidth);
  const hingeY = SCREENFILM.laptopTop + laptop.lidHeight;

  // Der Deckel klappt auf, während die Frage steht.
  const lid = interpolate(frame, [SCREENFILM.lidStart, SCREENFILM.lidStart + SCREENFILM.lidFrames], [0, 1], {easing: EASE.inOut, ...clamp});

  // Die Seite öffnet sich von der Mittellinie; dabei rückt der Laptop näher und nach oben.
  const open = interpolate(frame, [T.open, T.openEnd], [0, 1], {easing: EASE.out, ...clamp});
  const near = frame < T.open ? 0 : springIn(frame, T.open, 'camera');

  // In jedem Halt 2 % Push-in auf den ganzen Laptop, in der Etappe danach zurück.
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
  if (frame >= T.shrink) {
    push = 1 + SCREENFILM.push * (1 - interpolate(frame, [T.shrink, T.shrink + DUR.maskReveal], [0, 1], {easing: EASE.inOut, ...clamp}));
  }

  // Schluss: Der Laptop wird kleiner, davor kommt das Handy an.
  const shrink = frame < T.shrink ? 0 : springIn(frame, T.shrink, 'device');
  const holdPush = interpolate(frame, [T.hold, T.end], [1, 1 + SCREENFILM.push], {easing: EASE.drift, ...clamp});

  const scale = (SCREENFILM.introScale + (1 - SCREENFILM.introScale) * near) * (1 - (1 - SCREENFILM.endScale) * shrink) * push;
  const x = SCREENFILM.endShiftX * shrink;
  const y = SCREENFILM.introDrop * (1 - near) + SCREENFILM.endShiftY * shrink;

  const device = deviceSize(SCREENFILM.deviceWidth);
  const deviceStart = T.shrink + DUR.wordStagger;
  const deviceIn = frame < deviceStart ? 0 : springIn(frame, deviceStart, 'device');

  return (
    <Stage variant="dark">
      {ready ? <Lines /> : null}

      <AbsoluteFill style={{scale: holdPush, transformOrigin: `50% ${hingeY}px`}}>
        <AbsoluteFill style={{transformOrigin: `50% ${hingeY}px`, transform: `translate(${x}px, ${y}px) scale(${scale})`}}>
          <LaptopMock
            width={laptop.width}
            open={lid}
            glow={open}
            style={{position: 'absolute', left: (CANVAS.width - laptop.width) / 2, top: SCREENFILM.laptopTop}}
          >
            <AbsoluteFill style={{clipPath: frame < T.openEnd ? TRANSITIONS.centerSplit(open) : undefined, opacity: frame < T.open ? 0 : 1}}>
              <Page scale={laptop.screen.width / SCREENFILM.width} />
            </AbsoluteFill>
          </LaptopMock>
        </AbsoluteFill>

        <DeviceMock
          src={staticFile(SITE.mobile)}
          width={device.width}
          rotateY={SCREENFILM.deviceTilt * (1 - deviceIn)}
          style={{
            position: 'absolute',
            left: SCREENFILM.deviceLeft,
            top: SCREENFILM.deviceTop,
            opacity: deviceIn === 0 ? 0 : 1,
            translate: `0px ${(1 - deviceIn) * SCREENFILM.deviceRise}px`,
            clipPath: TRANSITIONS.curtainUp(interpolate(frame, [deviceStart, deviceStart + DUR.maskReveal], [0, 1], {easing: EASE.out, ...clamp})),
          }}
        />
      </AbsoluteFill>

      {music ? (
        <Audio
          name="Musik"
          src={staticFile(MUSIC)}
          from={Math.max(0, LINES[0].start)}
          volume={interpolate(frame, [T.hold, T.end], [SCREENFILM.musicVolume, 0], clamp)}
        />
      ) : null}

      <Grain />
    </Stage>
  );
};
