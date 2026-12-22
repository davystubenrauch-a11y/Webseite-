import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Zeichner} from './geraete';
import {MacBook} from './macbook';
import {SEITE} from './morgenduft';

/** Laptop, dessen Bildschirm je Frame neu gezeichnet wird (bewegte Website statt Standbild). */
export const LeinwandLaptop: React.FC<{readonly zeichne: Zeichner; readonly bilder: readonly THREE.Texture[]; readonly auf: number; readonly hell: number}> = ({zeichne, bilder, auf, hell}) => {
  const frame = useCurrentFrame();
  const g = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SEITE.w * SEITE.faktor;
    canvas.height = SEITE.h * SEITE.faktor;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    return {canvas, tex};
  }, []);
  const ctx = g.canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(SEITE.faktor, 0, 0, SEITE.faktor, 0, 0);
    zeichne(ctx, frame, bilder.map((b) => b.image as CanvasImageSource));
    g.tex.needsUpdate = true;
  }
  return <MacBook tex={g.tex} auf={auf} hell={hell} schein="#FFC49A" />;
};
