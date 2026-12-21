import React from 'react';
import {COLOR, DEVICE, PHONE3D, withAlpha} from '../tokens/foav-motion-tokens';
import {deviceSize} from './DeviceMock';

/** Außenmaße des Geräts. */
export const phoneSize = (width: number = PHONE3D.width) => deviceSize(width);

/** Breite des Bildschirms im Gerät und Faktor von logischen px auf Bild-px. */
export const phoneScreen = (width: number = PHONE3D.width) => {
  const k = width / DEVICE.width;
  const screenWidth = width - 2 * DEVICE.bezel * k;
  return {inset: DEVICE.bezel * k, width: screenWidth, factor: screenWidth / PHONE3D.logical.width};
};

/**
 * Handy mit Tiefe: Rahmen in Graphite-Card, der Bildschirminhalt ist ein React-Kind
 * (gebaut in PHONE3D.logical, hier in den Bildschirm skaliert).
 * Das Eltern-Element trägt die Perspektive (CAMERA.perspective) und `transform-style: preserve-3d`.
 * Bewegt wird nur über die Props. Der Schatten ist eine unscharfe dunkle Ellipse unter dem Gerät
 * und dreht sich nicht mit.
 */
export const Phone3D: React.FC<{
  readonly width?: number;
  readonly rotateX?: number;
  readonly rotateY?: number;
  readonly rotateZ?: number;
  /** Verschiebung in px. */
  readonly translate?: {readonly x: number; readonly y: number};
  readonly scale?: number;
  /** Stärke des Schattens 0…1. */
  readonly shadow?: number;
  /** Bühne, auf der das Gerät steht (bestimmt die Deckkraft des Schattens). */
  readonly stage?: 'light' | 'dark';
  /** Unschärfe und Deckkraft des ganzen Geräts (für Abgänge). Mit Unschärfe wird das Gerät flach gerechnet. */
  readonly blur?: number;
  readonly opacity?: number;
  /** Drehpunkt des Geräts (CSS transform-origin), Standard: Mitte. */
  readonly origin?: string;
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
}> = ({width = PHONE3D.width, rotateX = 0, rotateY = 0, rotateZ = 0, translate = {x: 0, y: 0}, scale = 1, shadow = 1, stage = 'light', blur = 0, opacity = 1, origin = '50% 50%', style, children}) => {
  const size = phoneSize(width);
  const screen = phoneScreen(width);
  const k = width / DEVICE.width;
  const radius = DEVICE.radius * k;
  const depth = PHONE3D.depth * k;
  const side = `linear-gradient(to right, ${withAlpha(COLOR.textOnDark, PHONE3D.rim)} 0%, ${COLOR.graphiteCard} 34%, ${COLOR.obsidian} 100%)`;
  const cap = `linear-gradient(to bottom, ${withAlpha(COLOR.textOnDark, PHONE3D.rim)} 0%, ${COLOR.graphiteCard} 34%, ${COLOR.obsidian} 100%)`;
  const flat = blur > 0 || opacity < 1;

  return (
    <div
      style={{
        position: 'absolute',
        width: size.width,
        height: size.height,
        transformStyle: 'preserve-3d',
        translate: `${translate.x}px ${translate.y}px`,
        // Drei Werte: Auch die Tiefe wächst mit, sonst wirkt ein gekipptes Gerät bei großem Scale flacher.
        scale: `${scale} ${scale} ${scale}`,
        ...style,
      }}
    >
      {shadow > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: `${(1 - PHONE3D.shadow.width) * 50}%`,
            width: `${PHONE3D.shadow.width * 100}%`,
            top: size.height + width * PHONE3D.shadow.gap,
            height: width * PHONE3D.shadow.height,
            borderRadius: '50%',
            backgroundColor: COLOR.obsidian,
            opacity: shadow * opacity * (stage === 'light' ? PHONE3D.shadow.light : PHONE3D.shadow.dark),
            filter: `blur(${PHONE3D.shadow.blur}px)`,
          }}
        />
      ) : null}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformStyle: flat ? 'flat' : 'preserve-3d',
          transformOrigin: origin,
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
          filter: blur > 0 ? `blur(${blur}px)` : undefined,
          opacity,
        }}
      >
        {/* Kante: Schichten für die runden Ecken, vier Flächen für die geraden Seiten */}
        {flat
          ? null
          : Array.from({length: PHONE3D.layers}, (_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: radius,
                  backgroundColor: COLOR.graphiteCard,
                  transform: `translateZ(${-((i + 1) / PHONE3D.layers) * depth}px)`,
                }}
              />
            ))}
        {flat ? null : (
          <>
            <div style={{position: 'absolute', left: 0, top: radius, width: depth, height: size.height - 2 * radius, backgroundImage: side, transformOrigin: 'left center', transform: 'rotateY(90deg)'}} />
            <div style={{position: 'absolute', left: size.width, top: radius, width: depth, height: size.height - 2 * radius, backgroundImage: side, transformOrigin: 'left center', transform: 'rotateY(90deg)'}} />
            <div style={{position: 'absolute', left: radius, top: 0, width: size.width - 2 * radius, height: depth, backgroundImage: cap, transformOrigin: 'center top', transform: 'rotateX(-90deg)'}} />
            <div style={{position: 'absolute', left: radius, top: size.height, width: size.width - 2 * radius, height: depth, backgroundImage: cap, transformOrigin: 'center top', transform: 'rotateX(-90deg)'}} />
          </>
        )}

        {/* Vorderseite: Rahmen und Glas */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxSizing: 'border-box',
            padding: screen.inset,
            borderRadius: radius,
            backgroundColor: COLOR.graphiteCard,
            boxShadow: `inset 0 0 0 ${1.5 * k}px ${withAlpha(COLOR.textOnDark, PHONE3D.rim)}, inset 0 0 0 ${screen.inset * 0.55}px ${COLOR.graphiteCard}, inset 0 0 0 ${screen.inset}px ${COLOR.obsidian}`,
          }}
        >
          <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: DEVICE.screenRadius * k, backgroundColor: COLOR.obsidian}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: PHONE3D.logical.width,
                height: PHONE3D.logical.height,
                transformOrigin: '0 0',
                scale: screen.factor,
              }}
            >
              {children}
            </div>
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
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `linear-gradient(118deg, ${withAlpha(COLOR.textOnDark, PHONE3D.sheen)} 0%, ${withAlpha(COLOR.textOnDark, 0)} 34%)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
