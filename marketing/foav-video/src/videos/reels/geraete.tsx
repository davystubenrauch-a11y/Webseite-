import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {CANVAS, EASE, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import {IPHONE, IPhone} from './iphone';
import {LeinwandLaptop} from './leinwand';
import {Karte3D, MacBook} from './macbook';
import {Farbstudio, Studio, bahn, bahn3} from './szene3d';
import type {Keys} from './szene3d';

/**
 * Gemeinsame 3D-Bühne der Geräte-Reels (Website, Rendering): realistisches Handy und Laptop im Studio.
 * Einheit: 1 = 10 cm. Alle Bahnen (Kamera, Geräte) kommen als Stützpunkte aus den Tokens.
 */
const G = REEL.geraete;
export type Zeichner = (ctx: CanvasRenderingContext2D, frame: number, bilder: readonly CanvasImageSource[]) => void;

/** Lädt mehrere Bilder als Texturen; der Render wartet, bis alle da sind. */
export const useBilder = (srcs: readonly string[]) => {
  const [tex, setTex] = useState<readonly THREE.Texture[] | null>(null);
  const [handle] = useState(() => delayRender(`Texturen ${srcs.join(', ')}`));
  const schluessel = srcs.join('|');
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(
      schluessel.split('|').map(
        (src) =>
          new Promise<THREE.Texture>((ok, fehler) => {
            loader.load(
              staticFile(src),
              (t) => {
                t.colorSpace = THREE.SRGBColorSpace;
                t.anisotropy = 16;
                ok(t);
              },
              undefined,
              fehler,
            );
          }),
      ),
    ).then(setTex);
  }, [schluessel]);
  useEffect(() => {
    if (tex) {
      continueRender(handle);
    }
  }, [tex, handle]);
  return tex;
};

export const Licht: React.FC<{readonly dunkel?: boolean; readonly nacht?: boolean; /** Farbiges Kantenlicht von hinten links und rechts. */ readonly kante?: readonly string[]; readonly kraft?: number}> = ({dunkel, nacht, kante, kraft = 1}) => (
  <>
    {kante ? <Farbstudio farben={kante} /> : <Studio />}
    <ambientLight intensity={dunkel ? 0.35 : kante ? 0.25 : 0.55} />
    {/* Kantenlicht von hinten: zeichnet im Dunkeln den Rahmen nach */}
    {dunkel ? <directionalLight position={[5, 3, -6]} intensity={2.2} color={REEL.klar.akzentDunkel} /> : null}
    {kante ? (
      <>
        <directionalLight position={[-7, 1.6, -5]} intensity={2.6 * kraft} color={kante[0]} />
        <directionalLight position={[7, 1.4, -4.5]} intensity={2.6 * kraft} color={kante[1]} />
        <directionalLight position={[0, -3, 5]} intensity={0.12 * kraft} color={kante[1]} />
      </>
    ) : nacht ? (
      <>
        <directionalLight position={[-6, 4, -7]} intensity={2.6} color="#FFF1DC" />
        <directionalLight position={[7, 2, -5]} intensity={1.6} color="#FFFFFF" />
      </>
    ) : null}
    <directionalLight position={dunkel ? [-4, 5, 6] : [3.2, 8, 5]} intensity={dunkel ? 1.2 : kante ? 0.8 : 1.5} castShadow={!dunkel} shadow-mapSize={[2048, 2048]} shadow-radius={16} shadow-bias={-0.0004} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={8} shadow-camera-bottom={-7} shadow-camera-far={40} />
  </>
);

export type DunkelCfg = {readonly t: {readonly phone: number; readonly spots: readonly number[]; readonly down: number}; readonly abstand: number; readonly versatz: number; readonly blick: readonly (readonly number[])[]};

/** Dunkler Raum: nur das Handy. Die Kamera springt von Wort zu Wort an eine andere Stelle des Geräts. */
const Dunkel: React.FC<{readonly cfg: DunkelCfg; readonly zeichne: Zeichner; readonly bilder: readonly string[]}> = ({cfg, zeichne, bilder}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const tex = useBilder(bilder);
  const {t: T} = cfg;
  const t = frame - T.phone;
  const keys = (i: number): Keys => cfg.blick.map((b, n) => [n === 0 ? T.phone : T.spots[n - 1] - 8, b[i]] as const);
  const dist = cfg.abstand / bahn(frame, keys(0));
  const hoehe = (0.5 - bahn(frame, keys(1))) * IPHONE.h + dist * cfg.versatz;
  camera.position.set(Math.sin(t / 80) * 0.15, hoehe, dist);
  camera.lookAt(0, hoehe, 0);
  (camera as THREE.PerspectiveCamera).fov = 26;
  camera.updateProjectionMatrix();
  const da = ramp(frame, T.phone, T.phone + 50, 0, 1, EASE.out);
  const weg = ramp(frame, T.down, T.down + 26, 0, 1, EASE.in);
  const fn = useMemo(() => (tex ? (ctx: CanvasRenderingContext2D, f: number) => zeichne(ctx, f, tex.map((x) => x.image as CanvasImageSource)) : null), [tex, zeichne]);
  return (
    <>
      <Licht dunkel />
      <group position={[0, -(1 - da) * 5.2 - weg * 6.5, 0]} rotation={[bahn(frame, keys(2)) + (1 - da) * 0.9 + weg * 0.9, bahn(frame, keys(3)) + (1 - da) * -2.6 + t * 0.0006 + weg * 1.2, bahn(frame, keys(4))]}>
        {fn ? <IPhone zeichne={fn} /> : null}
      </group>
    </>
  );
};

type Spur = Keys;
export type HellCfg = {
  readonly start: number;
  readonly ende: number;
  readonly kamera: {readonly pos: Spur; readonly ziel: Spur; readonly fov: Spur};
  readonly laptop: {readonly pos: Spur; readonly rot: Spur; readonly auf: Spur; readonly hell: Spur; readonly mass: Spur};
  readonly handy: {readonly pos: Spur; readonly rot: Spur; readonly mass: Spur};
  /** Schwarzes Studio: Kantenlicht von hinten. */
  readonly nacht?: boolean;
  /** Kantenlicht in Farbe: ab welchem Frame welches Farbpaar gilt. */
  readonly kanten?: readonly (readonly [number, readonly string[]])[];
  /** Von/bis: In dieser Zeit steht die Kamera ohne Drift (Bild füllt den Bildschirm des Handys). */
  readonly ruhe?: readonly [number, number];
  /** Fotoabzüge in einer Reihe, an der die Kamera entlangfährt. */
  readonly reihe?: {readonly von: number; readonly bis: number; readonly orte: readonly (readonly [number, number, number])[]; readonly mass: number};
  readonly karten?: {readonly von: number; readonly bis: number; readonly mitte: readonly [number, number, number]; readonly radius: number; readonly tempo: number; readonly mass: number};
};

/** Nur ein Gerät zeichnen: So bekommt jedes seine eigene Tiefenschärfe. */
export type Nur = 'laptop' | 'handy';
const KEINE: readonly string[] = [];

/** Weißer Raum: Laptop, Handy und (optional) ein Ring aus Fotoabzügen auf einem Boden, der nur Schatten zeigt. */
const Hell: React.FC<{readonly cfg: HellCfg; readonly zeichne: Zeichner; readonly bilder: readonly string[]; readonly laptop: string; readonly karten: readonly string[]; readonly amHandy?: (bilder: readonly THREE.Texture[]) => React.ReactNode; readonly laptopZeichne?: Zeichner; readonly nur?: Nur}> = ({cfg, zeichne, bilder, laptop, karten: alleKarten, amHandy, laptopZeichne, nur}) => {
  const karten = nur === 'handy' ? KEINE : alleKarten;
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const tex = useBilder([laptop, ...bilder, ...karten]);
  const t = frame - cfg.start;
  const d = cfg.ruhe ? ramp(frame, cfg.ruhe[0], cfg.ruhe[0] + 60, 0, 1, EASE.inOut) * (1 - ramp(frame, cfg.ruhe[1] - 60, cfg.ruhe[1], 0, 1, EASE.inOut)) : 1;
  const pos = bahn3(frame, cfg.kamera.pos);
  const ziel = bahn3(frame, cfg.kamera.ziel);
  camera.position.set(pos[0] + Math.sin(t / 70) * 0.14 * d, pos[1] + Math.sin(t / 53) * 0.06 * d, pos[2] + (Math.cos(t / 70) - 1) * 0.12 * d);
  camera.lookAt(ziel[0], ziel[1], ziel[2]);
  (camera as THREE.PerspectiveCamera).fov = bahn(frame, cfg.kamera.fov);
  camera.updateProjectionMatrix();
  const handyBilder = tex ? tex.slice(1, 1 + bilder.length) : null;
  const fn = useMemo(() => (handyBilder ? (ctx: CanvasRenderingContext2D, f: number) => zeichne(ctx, f, handyBilder.map((x) => x.image as CanvasImageSource)) : null), [tex, zeichne]); // eslint-disable-line react-hooks/exhaustive-deps
  const lm = bahn(frame, cfg.laptop.mass);
  const hm = bahn(frame, cfg.handy.mass);
  const lr = bahn3(frame, cfg.laptop.rot);
  const hr = bahn3(frame, cfg.handy.rot);
  const hp = bahn3(frame, cfg.handy.pos);
  const K = cfg.karten;
  return (
    <>
      <Licht nacht={cfg.nacht} kante={cfg.kanten?.reduce<readonly string[] | undefined>((k, [ab, farben]) => (frame >= ab ? farben : k), undefined)} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial opacity={cfg.kanten ? 0.07 : G.schatten} />
      </mesh>
      {lm > 0.001 && nur !== 'handy' ? (
        <group position={bahn3(frame, cfg.laptop.pos) as [number, number, number]} rotation={[lr[0], lr[1] + Math.sin(t / 90) * 0.03, lr[2]]} scale={lm}>
          {laptopZeichne && karten.length > 0 ? (
            tex ? <LeinwandLaptop zeichne={laptopZeichne} bilder={tex.slice(1 + bilder.length)} auf={bahn(frame, cfg.laptop.auf)} hell={bahn(frame, cfg.laptop.hell)} /> : null
          ) : (
            <MacBook tex={tex ? tex[0] : null} auf={bahn(frame, cfg.laptop.auf)} hell={bahn(frame, cfg.laptop.hell)} />
          )}
        </group>
      ) : null}
      {hm > 0.001 && fn && nur !== 'laptop' ? (
        <group position={[hp[0], hp[1] + Math.sin(t / 41) * 0.015 * d, hp[2]]} rotation={[hr[0] + Math.sin(t / 37) * 0.015 * d, hr[1] + Math.sin(t / 45) * 0.035 * d, hr[2]]} scale={hm * G.handy}>
          <IPhone zeichne={fn} />
          {amHandy && handyBilder ? amHandy(handyBilder) : null}
        </group>
      ) : null}
      {cfg.reihe && tex && frame >= cfg.reihe.von && frame < cfg.reihe.bis + 30
        ? karten.map((src, i) => {
            const R = cfg.reihe!;
            const bild = tex[1 + bilder.length + i];
            const img = bild.image as {width: number; height: number};
            const p = ramp(frame, R.von + i * 26, R.von + 30 + i * 26, 0, 1, EASE.out);
            const weg = ramp(frame, R.bis, R.bis + 24, 0, 1, EASE.in);
            const o = R.orte[i];
            return (
              <group key={src} position={[o[0], o[1] + Math.sin(frame / 33 + i * 2) * 0.03 + (1 - p) * -0.5, o[2]]} rotation={[0, (i % 2 ? 0.22 : -0.22) + (1 - p) * 1.2 + Math.sin(frame / 51 + i) * 0.03, 0]} scale={R.mass * (0.6 + 0.4 * p) * Math.min(1, p * 3) * (1 - weg)}>
                <Karte3D tex={bild} hoehe={img.height / img.width} />
              </group>
            );
          })
        : null}
      {K && tex && frame >= K.von && frame < K.bis + 30
        ? karten.map((src, i) => {
            const bild = tex[1 + bilder.length + i];
            const img = bild.image as {width: number; height: number};
            const p = ramp(frame, K.von + i * 5, K.von + 34 + i * 5, 0, 1, EASE.out);
            const weg = ramp(frame, K.bis + i * 3, K.bis + 24 + i * 3, 0, 1, EASE.in);
            const a = (i / karten.length) * Math.PI * 2 + (frame - K.von) * K.tempo + (1 - p) * -1.4;
            const r = K.radius * (0.35 + 0.65 * p) * (1 + weg * 0.8);
            return (
              <group key={src} position={[K.mitte[0] + Math.sin(a) * r, K.mitte[1] + Math.sin(frame / 31 + i * 1.7) * 0.06 + weg * 1.5, K.mitte[2] + Math.cos(a) * r]} rotation={[0, Math.sin(a) * 0.55, Math.sin(frame / 47 + i) * 0.04]} scale={K.mass * p * (1 - weg)}>
                <Karte3D tex={bild} hoehe={img.height / img.width} />
              </group>
            );
          })
        : null}
    </>
  );
};

type Props = ({readonly teil: 'dunkel'; readonly cfg: DunkelCfg} | {readonly teil: 'hell'; readonly cfg: HellCfg; readonly laptop: string; readonly karten?: readonly string[]; /** Zusätzliche 3D-Teile im Koordinatensystem des Handys. */ readonly amHandy?: (bilder: readonly THREE.Texture[]) => React.ReactNode; /** Laptop-Bildschirm wird je Frame gezeichnet; die Bilder dafür stehen in `karten`. */ readonly laptopZeichne?: Zeichner; readonly nur?: Nur}) & {readonly zeichne: Zeichner; readonly bilder: readonly string[]; readonly style?: React.CSSProperties};

export const Geraete: React.FC<Props> = (p) => (
  <ThreeCanvas
    width={CANVAS.width}
    height={CANVAS.height}
    style={{position: 'absolute', inset: 0, ...p.style}}
    shadows={{type: THREE.PCFSoftShadowMap}}
    gl={{antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1}}
    camera={{fov: 26, near: 0.05, far: 120, position: [0, 4, 12]}}
  >
    {p.teil === 'dunkel' ? <Dunkel cfg={p.cfg} zeichne={p.zeichne} bilder={p.bilder} /> : <Hell cfg={p.cfg} zeichne={p.zeichne} bilder={p.bilder} laptop={p.laptop} karten={p.karten ?? []} amHandy={p.amHandy} laptopZeichne={p.laptopZeichne} nur={p.nur} />}
  </ThreeCanvas>
);
