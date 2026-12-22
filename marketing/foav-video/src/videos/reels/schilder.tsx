import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {COLOR, EASE, REEL, SPIEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import {kasten, text} from './schirme';

/**
 * Kleine Oberflächen-Karten, die im Raum um das Handy stehen (nach ref2). Gezeichnet auf eine Textur mit weichem Schatten.
 * Koordinaten: System des Handys (Breite 1,46).
 */
export type Schild = {readonly kopf: string; readonly zeile?: string; readonly knopf?: string; readonly hell: boolean; readonly ort: readonly [number, number, number]; readonly dreh?: number; readonly breite?: number; /** Knopf bzw. Haken-Kreis im Farbspiel statt neutral. */ readonly bunt?: boolean; readonly at: number};
const PX = 440;
/** Verlauf durch das ganze Farbspiel, waagerecht von `a` bis `b`. */
export const verlauf = (x: CanvasRenderingContext2D, a: number, b: number) => {
  const g = x.createLinearGradient(a, 0, b, 0);
  SPIEL.forEach((f, i) => g.addColorStop(i / (SPIEL.length - 1), f));
  return g;
};
const RAND = 40;

/** Höhe einer Karte bei Breite PX. */
export const kartenHoehe = (s: Schild) => (s.knopf ? 190 : 116);
/** Inhalt einer Karte (ohne Fläche und Schatten), Ursprung um RAND versetzt. */
const inhalt = (x: CanvasRenderingContext2D, s: Schild) => {
  const f = s.hell ? COLOR.obsidian : COLOR.textOnDark;
  if (s.knopf) {
    text(x, s.kopf, RAND + 28, RAND + 48, 27, 600, f);
    if (s.zeile) {
      text(x, s.zeile, RAND + 28, RAND + 80, 19, 400, s.hell ? COLOR.mutedGray : '#A9A9AE');
    }
    kasten(x, RAND + 24, RAND + 112, PX - 48, 54, 14, s.bunt ? verlauf(x, RAND + 24, RAND + PX - 24) : s.hell ? COLOR.obsidian : COLOR.studioWhite);
    text(x, s.knopf, RAND + PX / 2, RAND + 147, 21, 600, s.bunt || s.hell ? COLOR.studioWhite : COLOR.obsidian, 'center');
  } else {
    // Haken im Kreis, dann zwei Zeilen
    x.fillStyle = s.bunt ? verlauf(x, RAND + 31, RAND + 89) : f;
    x.beginPath();
    x.arc(RAND + 60, RAND + 58, 29, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = s.bunt || s.hell ? COLOR.studioWhite : COLOR.obsidian;
    x.lineWidth = 4;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(RAND + 48, RAND + 59);
    x.lineTo(RAND + 57, RAND + 68);
    x.lineTo(RAND + 73, RAND + 49);
    x.stroke();
    text(x, s.kopf, RAND + 108, RAND + 52, 28, 600, f);
    text(x, s.zeile ?? '', RAND + 108, RAND + 83, 20, 400, s.hell ? COLOR.mutedGray : '#A9A9AE');
  }
};
/** Karte flach und randlos für Blender: Die runden Ecken und der Schatten kommen dort aus dem Körper. */
export const karteFlach = (x: CanvasRenderingContext2D, s: Schild) => {
  x.fillStyle = s.hell ? COLOR.studioWhite : '#1D1D20';
  x.fillRect(0, 0, PX, 190);
  x.translate(-RAND, -RAND);
  inhalt(x, s);
};

const Karte: React.FC<{readonly s: Schild; readonly bis: number; readonly flucht: number}> = ({s, bis, flucht}) => {
  const frame = useCurrentFrame();
  const hoehe = kartenHoehe(s);
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = (PX + 2 * RAND) * 2;
    c.height = (hoehe + 2 * RAND) * 2;
    const x = c.getContext('2d')!;
    x.scale(2, 2);
    x.shadowColor = 'rgba(0,0,0,0.34)';
    x.shadowBlur = 44;
    x.shadowOffsetY = 18;
    kasten(x, RAND, RAND, PX, hoehe, 28, s.hell ? COLOR.studioWhite : '#1D1D20');
    x.shadowColor = 'transparent';
    inhalt(x, s);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [s, hoehe]);
  if (frame < s.at || frame > bis + 22) {
    return null;
  }
  const p = ramp(frame, s.at, s.at + 24, 0, 1, EASE.out);
  const weg = ramp(frame, bis, bis + 20, 0, 1, EASE.in);
  const b = (s.breite ?? 1.15) * ((PX + 2 * RAND) / PX);
  const k = 0.35 + 0.65 * p;
  const [ox, oy, oz] = s.ort;
  const t = frame - s.at;
  return (
    <mesh
      position={[ox * k * (1 + weg * flucht), (oy * k + Math.sin(t / 29 + ox * 5) * 0.025) * (1 + weg * flucht), 0.12 + (oz - 0.12) * p + weg * flucht * 1.2]}
      rotation={[(1 - p) * -0.9, (1 - p) * (ox > 0 ? -1.1 : 1.1) - ox * 0.12, (s.dreh ?? 0) * p]}
      scale={(0.5 + 0.5 * p) * (flucht ? 1 : 1 - weg)}
      renderOrder={10 + oz * 10}
    >
      <planeGeometry args={[b, (b * (hoehe + 2 * RAND)) / (PX + 2 * RAND)]} />
      <meshBasicMaterial map={tex} transparent opacity={Math.min(1, p * 3) * (1 - (flucht ? ramp(frame, bis + 12, bis + 20, 0, 1, EASE.in) : 0))} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/** `flucht` > 0: Die Karten rasen am Schluss an der Kamera vorbei, sonst schrumpfen sie weg. */
export const Schilder: React.FC<{readonly liste: readonly Schild[]; readonly bis: number; readonly flucht?: number}> = ({liste, bis, flucht = 0}) => (
  <>
    {liste.map((s) => (
      <Karte key={s.kopf} s={s} bis={bis} flucht={flucht} />
    ))}
  </>
);

/** Die alte Seite löst sich beim Wegwischen vom Handy und fliegt davon. */
export const Wegflug: React.FC<{readonly at: number; readonly children: React.ReactNode}> = ({at, children}) => {
  const frame = useCurrentFrame();
  const W = REEL.web.wegflug;
  if (frame < at || frame > at + W.dauer) {
    return null;
  }
  const p = ramp(frame, at, at + W.dauer, 0, 1, EASE.ramp);
  return (
    <group position={[W.ziel[0] * p, W.ziel[1] * p + Math.sin(p * Math.PI) * 0.25, 0.1 + W.ziel[2] * p]} rotation={[p * W.dreh[0], p * W.dreh[1], p * W.dreh[2]]} scale={W.mass}>
      {children}
    </group>
  );
};
