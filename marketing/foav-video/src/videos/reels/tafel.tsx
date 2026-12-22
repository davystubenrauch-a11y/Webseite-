import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import {useFontReady} from '../../components/font';
import {webBilder, webSeite} from '../FoavWebsite';
import {useBilder} from './geraete';
import type {Zeichner} from './geraete';
import {SEITE, morgenduft} from './morgenduft';
import {SCHIRM} from './schirme';
import {webSchirm} from './schirme2';

/**
 * Bildschirminhalte flach und ohne Gerät, Frame für Frame. Sie leuchten in Blender (`studio/`) aus dem Glas der Geräte,
 * deshalb hier ohne Spiegelung und Schatten.
 */
const Tafel: React.FC<{readonly zeichne: Zeichner; readonly bilder: readonly string[]; readonly mass: {readonly w: number; readonly h: number; readonly faktor: number}}> = ({zeichne, bilder, mass}) => {
  const frame = useCurrentFrame();
  const tex = useBilder(bilder);
  const schrift = useFontReady();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx && tex && schrift) {
      ctx.setTransform(mass.faktor, 0, 0, mass.faktor, 0, 0);
      zeichne(ctx, frame, tex.map((t) => t.image as CanvasImageSource));
    }
  }, [tex, schrift, frame, zeichne, mass]);
  return <canvas ref={ref} width={mass.w * mass.faktor} height={mass.h * mass.faktor} />;
};
export const TafelLaptop: React.FC = () => <Tafel zeichne={morgenduft} bilder={webSeite} mass={SEITE} />;
export const TafelHandy: React.FC = () => <Tafel zeichne={webSchirm} bilder={webBilder} mass={SCHIRM} />;
