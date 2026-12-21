import {Video} from '@remotion/media';
import React from 'react';
import {Img} from 'remotion';
import {CAMERA, COLOR, DEVICE, withAlpha} from '../tokens/foav-motion-tokens';

const isVideo = (src: string) => /\.(mp4|mov|webm|m4v)$/i.test(src);

/** Außenmaße des Geräts bei scale 1. */
export const deviceSize = (width: number = DEVICE.width) => {
  const screenWidth = width - 2 * DEVICE.bezel;
  return {width, height: Math.round(screenWidth * DEVICE.aspect + 2 * DEVICE.bezel)};
};

/**
 * Handy-Rahmen in Graphite-Card mit Inhalt (Bild, Video oder eigene Kinder).
 * Der Eltern-Container trägt die Perspektive (CAMERA.perspective); Drehung und
 * Scale liegen auf dem Gerät selbst. Animiert wird von außen über die Props.
 */
export const DeviceMock: React.FC<{
  readonly src?: string;
  readonly rotateX?: number;
  readonly rotateY?: number;
  readonly scale?: number;
  readonly width?: number;
  /** Bildausschnitt bei Bildern, die höher sind als der Bildschirm (CSS object-position). */
  readonly objectPosition?: string;
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
}> = ({src, rotateX = 0, rotateY = 0, scale = 1, width = DEVICE.width, objectPosition = 'top', style, children}) => {
  const size = deviceSize(width);
  const k = width / DEVICE.width;
  const media: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition, display: 'block'};

  return (
    <div style={{width: size.width, height: size.height, perspective: CAMERA.perspective, ...style}}>
      <div
        style={{
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          padding: DEVICE.bezel * k,
          borderRadius: DEVICE.radius * k,
          backgroundColor: COLOR.graphiteCard,
          boxShadow: `inset 0 0 0 1px ${withAlpha(COLOR.textOnDark, DEVICE.edgeOpacity)}`,
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            borderRadius: DEVICE.screenRadius * k,
            backgroundColor: COLOR.obsidian,
          }}
        >
          {src ? isVideo(src) ? <Video src={src} muted style={media} /> : <Img src={src} style={media} /> : null}
          {children}
          <div
            style={{
              position: 'absolute',
              left: `${(1 - DEVICE.island.width) * 50}%`,
              top: DEVICE.island.top * k,
              width: `${DEVICE.island.width * 100}%`,
              height: DEVICE.island.height * k,
              borderRadius: DEVICE.island.height * k,
              backgroundColor: COLOR.obsidian,
            }}
          />
        </div>
      </div>
    </div>
  );
};
