import React from 'react';
import {AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../../components/font';
import {phoneScreen, phoneSize} from '../../components/Phone3D';
import {BEAT, CANVAS, COLOR, COVER, DUR, EASE, REEL, TYPE, TYPE_SAFE, springIn, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';

const W = REEL.phone.width;
export const PHONE = {...phoneSize(W), left: (CANVAS.width - W) / 2};
const SCREEN = phoneScreen(W);

/** Punkt des Handy-Bildschirms (390×844) → Punkt im ungedrehten Gerät. */
export const imGeraet = (x: number, y: number) => ({x: SCREEN.inset + x * SCREEN.factor, y: SCREEN.inset + y * SCREEN.factor});

export type Blick = {readonly s: number; readonly x: number; readonly y: number; readonly at: number; readonly zielY: number};

/** Kamera auf dem Handy: Der Bildschirmpunkt (x, y) landet mittig auf Höhe zielY, alles wächst um s. */
export const blick = (frame: number, stations: readonly Blick[]) => {
  const place = ({s, x, y, zielY}: Blick) => {
    const p = imGeraet(x, y);
    return {s, tx: CANVAS.width / 2 - (PHONE.left + p.x) * s, ty: zielY - (REEL.phone.top + p.y) * s};
  };
  let now = place(stations[0]);
  let before = now;
  for (const station of stations.slice(1)) {
    const next = place(station);
    const p = springIn(frame, station.at, 'camera');
    now = {s: now.s + (next.s - before.s) * p, tx: now.tx + (next.tx - before.tx) * p, ty: now.ty + (next.ty - before.ty) * p};
    before = next;
  }
  return now;
};

/** Verlauf oben, damit helle Schrift lesbar ist. */
export const Oberlicht: React.FC<{readonly opacity?: number}> = ({opacity = 1}) => (
  <AbsoluteFill style={{opacity, backgroundImage: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, 0.94)} 0%, ${withAlpha(COLOR.obsidian, 0.9)} 27%, ${withAlpha(COLOR.obsidian, 0)} 46%)`}} />
);

/** Kleine Zeile unter der Auflösung. */
export const Kleinzeile: React.FC<{readonly text: string; readonly start: number; readonly out: number; readonly top: number; readonly color?: string}> = ({text, start, out, top, color = COLOR.obsidian}) => {
  const frame = useCurrentFrame();
  const y = 115 * (1 - ramp(frame, start, start + DUR.textIn, 0, 1, EASE.out)) - 125 * ramp(frame, out, out + DUR.textOut, 0, 1, EASE.in);
  return (
    <div style={{position: 'absolute', left: TYPE_SAFE.x + 4, top, overflow: 'hidden'}}>
      <div style={{...TYPE.label, fontFamily: TYPE.family, fontSize: 36, color, translate: `0% ${y}%`}}>{text}</div>
    </div>
  );
};

/** Schluss wie in den Raum-Videos: Das Bild schrumpft zur Karte, die leicht in 3D schwingt. */
export const Schlusskarte: React.FC<{readonly src: string; readonly start: number; /** Quadratisches Motiv, das ganz in der Karte zu sehen sein soll. */ readonly quadrat?: boolean}> = ({src, start, quadrat = false}) => {
  const frame = useCurrentFrame();
  const K = REEL.card;
  const k = ramp(frame, start, start + 30, 0, 1, EASE.inOut);
  return (
    <AbsoluteFill
      style={{
        transform: `perspective(1500px) rotateY(${Math.sin((frame - start) / 26) * K.swing * k}deg) rotateX(${2 * k}deg)`,
        transformOrigin: '50% 70%',
        clipPath: quadrat
          ? `inset(${K.top * k}px ${K.side * k}px ${132 * k}px ${K.side * k}px round ${K.radius * k}px)`
          : `inset(${K.top * k}px ${K.side * k}px 0px ${K.side * k}px round ${K.radius * k}px ${K.radius * k}px 0px 0px)`,
      }}
    >
      {quadrat ? (
        <Img
          src={staticFile(src)}
          style={{position: 'absolute', width: 2000 - 860 * k, height: 2000 - 860 * k, left: 540 - (1000 - 430 * k) * 0.98, top: -40 + (K.top + 32) * k, transform: `scale(${1 + 0.03 * ramp(frame, start + 30, start + 120, 0, 1, EASE.drift)})`}}
        />
      ) : (
        <Img src={staticFile(src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `translateY(${330 * k}px) scale(${(1.08 - 0.12 * k) * (1 + 0.03 * ramp(frame, start + 30, start + 120, 0, 1, EASE.drift))})`}} />
      )}
    </AbsoluteFill>
  );
};

/** Kreisblende: Das erste Bild des Videos öffnet sich aus der Mitte, damit der Loop nahtlos ist. */
export const Kreisblende: React.FC<{readonly start: number; readonly children: React.ReactNode}> = ({start, children}) => {
  const frame = useCurrentFrame();
  if (frame < start) {
    return null;
  }
  const p = ramp(frame, start, start + REEL.iris - 4, 0, 1, EASE.inOut);
  const r = 1270 * p;
  return (
    <>
      <AbsoluteFill style={{clipPath: `circle(${r}px at 50% 58%)`}}>
        {/* Farblicht und Staub stehen auf Frame 0, die Bewegung kommt über `zeit` aus dem Negativen. */}
        <Freeze frame={0}>{children}</Freeze>
      </AbsoluteFill>
      {p < 1 ? <div style={{position: 'absolute', left: 540 - r, top: 1920 * 0.58 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxShadow: `0 0 0 4px ${COLOR.studioWhite}, 0 0 70px 18px ${withAlpha(COLOR.studioWhite, 0.7)}`}} /> : null}
    </>
  );
};

/** NFC-Platte mit Dicke: Schichten hinter dem freigestellten Foto. */
export const Platte: React.FC<{readonly src: string; readonly size: number; readonly x: number; readonly y: number; readonly rotateX?: number; readonly rotateY?: number; readonly rotateZ?: number; readonly scale?: number; readonly opacity?: number; readonly edge?: string; readonly glanz?: number; readonly schatten?: boolean}> = ({
  schatten = true,
  src,
  size,
  x,
  y,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  opacity = 1,
  edge = COLOR.surfaceGray,
  glanz = 0.5,
}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity, transformStyle: 'preserve-3d', transform: `scale3d(${scale}, ${scale}, ${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`}}>
    {schatten ? <div style={{position: 'absolute', inset: '4%', borderRadius: '50%', transform: `translateZ(${-size * 0.12}px) translateY(${size * 0.09}px)`, backgroundColor: COLOR.obsidian, opacity: 0.42, filter: 'blur(46px)'}} /> : null}
    {Array.from({length: 9}, (_, i) => (
      <div key={i} style={{position: 'absolute', inset: 2, borderRadius: '50%', backgroundColor: edge, filter: `brightness(${0.62 + i * 0.035})`, transform: `translateZ(${-size * 0.045 * (1 - i / 9)}px)`}} />
    ))}
    <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: size, height: size, borderRadius: '50%'}} />
    <div style={{position: 'absolute', inset: 4, borderRadius: '50%', backgroundImage: `linear-gradient(118deg, transparent ${glanz * 100 - 22}%, ${withAlpha(COLOR.studioWhite, 0.55)} ${glanz * 100}%, transparent ${glanz * 100 + 14}%)`, transform: 'translateZ(1px)'}} />
  </div>
);

/** Titel eines Titelbilds, oben im Bereich, den das Profilraster (3:4) nicht abschneidet. */
export const Titel: React.FC<{readonly lines: readonly string[]; readonly color: string}> = ({lines, color}) => {
  useFontReady();
  return (
    <div style={{position: 'absolute', left: TYPE_SAFE.x, top: COVER.titleTop - 60, fontFamily: TYPE.family, fontWeight: BEAT.fontWeight, letterSpacing: BEAT.letterSpacing, lineHeight: 1, fontSize: 136, color}}>
      {lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  );
};
