import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {EASE, REEL, TYPE, TYPE_SAFE, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';

/** Bausteine für Videos ohne Stillstand: Schrift, Lichtstreifen und Splitter bewegen sich in jedem Frame. */

export type Richtung = 'vorn' | 'links' | 'rechts' | 'unten';

/** Wort im Raum: Buchstaben schlagen einzeln ein, atmen weiter und fliegen am Ende auf die Kamera zu. */
export const Wort: React.FC<{readonly text: string; readonly start: number; readonly out: number; readonly size: number; readonly top: number; readonly color: string; readonly von?: Richtung; readonly mitte?: boolean}> = ({text, start, out, size, top, color, von = 'vorn', mitte = false}) => {
  const frame = useCurrentFrame();
  const weg = ramp(frame, out, out + 14, 0, 1, EASE.in);
  if (frame < start || weg >= 1) {
    return null;
  }
  const t = frame - start;
  const chars = Array.from(text);
  return (
    <div
      style={{
        position: 'absolute',
        left: TYPE_SAFE.x,
        width: TYPE_SAFE.width,
        top,
        textAlign: mitte ? 'center' : 'left',
        whiteSpace: 'pre',
        fontFamily: TYPE.family,
        fontWeight: 650,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: '-0.045em',
        color,
        perspective: 900,
        transformOrigin: mitte ? '50% 50%' : '30% 50%',
        transform: `scale(${1 + 0.0009 * t + weg * 2.6}) rotate(${weg * -5}deg)`,
        opacity: 1 - weg,
        filter: weg > 0 ? `blur(${weg * 22}px)` : undefined,
      }}
    >
      {chars.map((char, i) => {
        const p = ramp(t, i * 0.9, i * 0.9 + 17, 0, 1, EASE.out);
        const q = 1 - p;
        const welle = Math.sin(t / 7 - i * 0.55) * p;
        const lage =
          von === 'vorn'
            ? `translate3d(${(i - chars.length / 2) * q * 46}px, ${q * -30}px, ${q * 760}px) rotateY(${q * 50}deg)`
            : von === 'unten'
              ? `translate3d(0px, ${q * 190}px, ${q * -200}px) rotateX(${q * -100}deg)`
              : `translate3d(${q * (von === 'links' ? -760 : 760)}px, 0px, ${q * 200}px) rotateY(${q * (von === 'links' ? -80 : 80)}deg)`;
        return (
          <span key={i} style={{display: 'inline-block', opacity: Math.min(1, p * 2.4), transform: `${lage} translateY(${welle * 3.5}px) rotate(${welle * 0.9}deg)`, filter: q > 0.02 ? `blur(${q * 13}px)` : undefined}}>
            {char === ' ' ? '\u00a0' : char}
          </span>
        );
      })}
    </div>
  );
};

/** Lichtstreifen, die aus der Tiefe an der Kamera vorbeiziehen. `weg` ist die zurückgelegte Strecke, `tempo` die Länge der Streifen. */
export const Streifen: React.FC<{readonly weg: number; readonly tempo: number; readonly color: string; readonly opacity: number; readonly anzahl?: number; readonly seed: string; readonly cy?: number}> = ({weg, tempo, color, opacity, anzahl = 130, seed, cy = 1060}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
    {Array.from({length: anzahl}, (_, i) => {
      const winkel = random(`${seed}w${i}`) * Math.PI * 2;
      const r = 130 + random(`${seed}r${i}`) * 620;
      const z = 1 - ((random(`${seed}z${i}`) + weg / 3000) % 1);
      const nah = 1 / (0.12 + z * 1.6);
      const fern = 1 / (0.12 + Math.min(1, z + 0.02 + tempo * 0.0016) * 1.6);
      const x = Math.cos(winkel) * r;
      const y = Math.sin(winkel) * r;
      return <line key={i} x1={540 + x * nah} y1={cy + y * nah} x2={540 + x * fern} y2={cy + y * fern} stroke={color} strokeWidth={0.8 + nah * 0.75} strokeLinecap="round" opacity={Math.min(1, (1 - z) * 1.5) * 0.75} />;
    })}
  </svg>
);

const STERN = 'M12 2.6l2.83 5.9 6.47.86-4.73 4.5 1.2 6.42L12 17.16 6.23 20.28l1.2-6.42-4.73-4.5 6.47-.86z';
export const Stern: React.FC<{readonly size: number; readonly color: string; readonly style?: React.CSSProperties}> = ({size, color, style}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{position: 'absolute', overflow: 'visible', ...style}}>
    <path d={STERN} fill={color} stroke={color} strokeWidth={1.2} strokeLinejoin="round" />
  </svg>
);

/** Explosion: Splitter oder Sterne fliegen aus einem Punkt, drehen sich und fallen. */
export const Splitter: React.FC<{readonly at: number; readonly x: number; readonly y: number; readonly anzahl: number; readonly kraft: number; readonly dauer: number; readonly color: string | readonly string[]; readonly sterne?: boolean; readonly seed: string; readonly size?: number}> = ({at, x, y, anzahl, kraft, dauer, color, sterne = false, seed, size = 26}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > dauer) {
    return null;
  }
  const raus = 1 - Math.exp(-t / 13);
  return (
    <AbsoluteFill style={{perspective: 1100}}>
      {Array.from({length: anzahl}, (_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const w = r('w') * Math.PI * 2;
        const v = kraft * (0.35 + r('v') * 0.95);
        const s = size * (0.35 + r('s') * 1.3);
        const lage = `translate3d(${Math.cos(w) * v * raus}px, ${Math.sin(w) * v * raus * 1.15 + 0.13 * t * t}px, ${(r('t') - 0.35) * 900 * raus}px) rotateX(${t * (r('a') - 0.5) * 22}deg) rotateY(${t * (r('b') - 0.5) * 26}deg) rotateZ(${t * (r('c') - 0.5) * 14}deg)`;
        const farbe = typeof color === 'string' ? color : color[i % color.length];
        const style: React.CSSProperties = {position: 'absolute', left: x - s / 2, top: y - s / 2, transform: lage, opacity: Math.min(1, ((dauer - t) / dauer) * 2.4)};
        return sterne ? <Stern key={i} size={s * 1.6} color={farbe} style={style} /> : <div key={i} style={{...style, width: s, height: s * (0.4 + r('h')), borderRadius: 5, backgroundColor: farbe}} />;
      })}
    </AbsoluteFill>
  );
};

/** Druckwelle: mehrere Ringe laufen aus einem Punkt über das ganze Bild. */
export const Welle: React.FC<{readonly at: number; readonly x: number; readonly y: number; readonly color: string; readonly ringe?: number; readonly flach?: number; readonly gross?: number}> = ({at, x, y, color, ringe = 3, flach = 1, gross = 1900}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({length: ringe}, (_, i) => {
        const p = ramp(frame, at + i * 7, at + i * 7 + 44, 0, 1, EASE.out);
        const d = gross * p;
        return p > 0 && p < 1 ? <div key={i} style={{position: 'absolute', left: x - d / 2, top: y - (d * flach) / 2, width: d, height: d * flach, boxSizing: 'border-box', borderRadius: '50%', border: `${26 * (1 - p) + 1}px solid ${color}`, opacity: (1 - p) * 0.8}} /> : null;
      })}
    </>
  );
};

/** Handkamera-Stoß nach einem Einschlag plus ständige leichte Fahrt. */
export const stoss = (frame: number, at: number, kraft: number) => {
  const t = frame - at;
  return t < 0 ? {x: 0, y: 0, r: 0} : {x: Math.sin(t * 1.9) * kraft * Math.exp(-t / 8), y: Math.cos(t * 2.3) * kraft * 1.3 * Math.exp(-t / 8), r: Math.sin(t * 1.4) * kraft * 0.05 * Math.exp(-t / 9)};
};

export type Signal = keyof typeof REEL.farbe;

/** Lichtraum, der nie steht: heller Kern hinter dem Motiv, zwei farbige Lichter wandern, der Rand fällt in den Grund ab. */
export const Grund: React.FC<{readonly farbe: Signal; readonly cy?: number; readonly kraft?: number}> = ({farbe, cy = 61, kraft = 1}) => {
  const frame = useCurrentFrame();
  const f = REEL.farbe[farbe];
  const a = frame / 23;
  const licht = (x: number, y: number, w: number, h: number, farbton: string, k: number) =>
    `radial-gradient(ellipse ${w}% ${h}% at ${x}% ${y}%, ${withAlpha(farbton, k * kraft)} 0%, ${withAlpha(farbton, k * kraft * 0.62)} 28%, ${withAlpha(farbton, k * kraft * 0.2)} 62%, ${withAlpha(farbton, 0)} 100%)`;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: f.grund,
        backgroundImage: [
          licht(50 + Math.sin(a) * 9, cy + Math.cos(a * 1.2) * 4, 46, 20, f.kern, farbe === 'licht' ? 1 : 0.62),
          licht(50 + Math.sin(a * 0.9) * 22, cy + 3 + Math.cos(a) * 6, 92, 44, f.mitte, 0.95),
          licht(50 - Math.sin(a * 0.8) * 58, cy + 20 + Math.cos(a * 0.7) * 12, 70, 34, f.zweit, 0.85),
        ].join(', '),
      }}
    />
  );
};

/** Farbflut: Die neue Farbe schießt als Kreis aus einem Punkt über das ganze Bild. */
export const Flut: React.FC<{readonly at: number; readonly x: number; readonly y: number; readonly dauer?: number; readonly rand: string; readonly children: React.ReactNode}> = ({at, x, y, dauer = 26, rand, children}) => {
  const frame = useCurrentFrame();
  if (frame < at) {
    return null;
  }
  const p = ramp(frame, at, at + dauer, 0, 1, EASE.inOut);
  const r = 1700 * p;
  return (
    <>
      <AbsoluteFill style={{clipPath: p < 1 ? `circle(${r}px at ${x}px ${y}px)` : undefined}}>{children}</AbsoluteFill>
      {p < 1 ? <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', border: `${34 * (1 - p) + 4}px solid ${rand}`}} /> : null}
    </>
  );
};
