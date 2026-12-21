import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLOR, EASE, STAGE} from '../tokens/foav-motion-tokens';

type Point = {readonly x: number; readonly y: number};

export type StageVariant = 'light' | 'dark';

/**
 * Vollflächen-Hintergrund mit sehr weichem Lichtfleck, der langsam wandert.
 * light: Surface-Gray auf Studio-White. dark: Graphite-Card auf Obsidian.
 * Der Fleck läuft über die ganze Komposition (oder über travelFrames ab travelStart),
 * damit ein harter Wechsel hell/dunkel den Weg nicht neu startet.
 */
export const Stage: React.FC<{
  readonly variant: StageVariant;
  readonly spotFrom?: Point;
  readonly spotTo?: Point;
  readonly travelStart?: number;
  readonly travelFrames?: number;
  /** Feste Position des Lichtflecks für diesen Frame (in %). Ersetzt den eigenen Weg. */
  readonly spot?: Point;
  readonly children?: React.ReactNode;
}> = ({variant, spotFrom = STAGE.spotFrom, spotTo = STAGE.spotTo, travelStart = 0, travelFrames, spot: fixed, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const radius = (Math.max(width, height) * STAGE.spotRadius) / 100;
  const end = travelStart + (travelFrames ?? durationInFrames);

  const base = variant === 'light' ? COLOR.studioWhite : COLOR.obsidian;
  const tint = variant === 'light' ? COLOR.surfaceGray : COLOR.graphiteCard;

  const x =
    fixed?.x ??
    interpolate(frame, [travelStart, end], [spotFrom.x, spotTo.x], {
      easing: EASE.drift,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  const y =
    fixed?.y ??
    interpolate(frame, [travelStart, end], [spotFrom.y, spotTo.y], {
      easing: EASE.drift,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: base,
        backgroundImage: `radial-gradient(circle ${radius}px at ${x}% ${y}%, ${tint} 0%, ${base} 100%)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
