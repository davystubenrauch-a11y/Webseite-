import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {CANVAS, COLOR, EASE, EFFEKT, withAlpha} from '../../tokens/foav-motion-tokens';
import type {GlowName} from '../film2/basis';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Farblicht im Hochformat: ein stark weichgezeichnetes eigenes Foto, das langsam wandert. `x`, `y`, `size` in Prozent. */
export const Farblicht: React.FC<{readonly name: GlowName; readonly opacity: number; readonly x?: number; readonly y?: number; readonly size?: number; readonly blend?: 'normal' | 'screen'}> = ({
  name,
  opacity,
  x = 50,
  y = 60,
  size = 70,
  blend = 'normal',
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.002) {
    return null;
  }
  const G = EFFEKT.glow;
  const mask = `radial-gradient(ellipse ${size}% ${size * 0.72}% at ${x + Math.sin(frame / 60) * 6}% ${y + Math.cos(frame / 71) * 4}%, black 0%, rgba(0,0,0,0.6) 42%, transparent 100%)`;
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: blend, maskImage: mask, WebkitMaskImage: mask}}>
      <Img
        src={staticFile(`photos/glow/${name}.png`)}
        style={{
          position: 'absolute',
          left: '-30%',
          top: '-20%',
          width: '160%',
          height: '140%',
          filter: `blur(${G.blur}px) saturate(${G.saturate}) brightness(${G.lift})`,
          transform: `rotate(${Math.sin(frame / 90) * 14}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Lichtleck: ein farbiger Streifen läuft einmal schräg durchs Bild, wie Licht in einer Linse. */
export const Lichtleck: React.FC<{readonly name: GlowName; readonly start: number; readonly strength?: number; readonly reverse?: boolean}> = ({name, start, strength = 1, reverse = false}) => {
  const frame = useCurrentFrame();
  const L = EFFEKT.leak;
  const p = interpolate(frame, [start, start + L.frames], [0, 1], {easing: EASE.out, ...clamp});
  if (frame < start || p >= 1) {
    return null;
  }
  const at = reverse ? 1 - p : p;
  const mask = `linear-gradient(${L.angle}deg, transparent ${at * 150 - 60}%, black ${at * 150 - 28}%, transparent ${at * 150 + 6}%)`;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: Math.sin(Math.PI * Math.min(1, p * 1.05)) * strength, maskImage: mask, WebkitMaskImage: mask}}>
      <Img src={staticFile(`photos/glow/${name}.png`)} style={{width: '100%', height: '100%', filter: `blur(40px) saturate(${L.saturate}) brightness(${L.lift})`}} />
    </AbsoluteFill>
  );
};

/** Staub im Licht: feste Zufallspunkte, die langsam steigen; nahe Punkte sind größer und unschärfer. */
export const Staub: React.FC<{readonly opacity: number; readonly seed?: string}> = ({opacity, seed = 'staub'}) => {
  const frame = useCurrentFrame();
  const D = EFFEKT.dust;
  if (opacity <= 0.002) {
    return null;
  }
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'screen'}}>
      {Array.from({length: D.count}, (_, i) => {
        const depth = random(`${seed}-d${i}`);
        const size = 3 + depth * depth * D.size;
        const x = random(`${seed}-x${i}`) * CANVAS.width + Math.sin(frame / (40 + depth * 50) + i) * 40;
        const y = (((random(`${seed}-y${i}`) * CANVAS.height - frame * (0.4 + depth * 1.6)) % CANVAS.height) + CANVAS.height) % CANVAS.height;
        const twinkle = 0.45 + 0.55 * Math.sin(frame / 14 + i * 1.7) ** 2;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              opacity: twinkle * (1 - depth * 0.6),
              backgroundImage: `radial-gradient(circle, ${withAlpha(COLOR.studioWhite, 0.95)} 0%, ${withAlpha(COLOR.studioWhite, 0)} 70%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Weißblitz auf einem Schlag. */
export const Blitz: React.FC<{readonly at: number; readonly strength?: number; readonly frames?: number}> = ({at, strength = 0.85, frames = EFFEKT.flash}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= at + frames) {
    return null;
  }
  return <AbsoluteFill style={{backgroundColor: COLOR.studioWhite, opacity: interpolate(frame, [at - 1, at + frames], [strength, 0], {easing: EASE.out, ...clamp})}} />;
};
