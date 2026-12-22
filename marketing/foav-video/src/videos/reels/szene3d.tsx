import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {CANVAS, COLOR, EASE, FONT, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';

/**
 * Echte 3D-Szene für das NFC-Reel: Platte (Körper, Kuppel aus Harz, Druck), Handy, Sterne, Funkringe.
 * Einheit: Plattenradius = 1. Die Platte liegt auf dem Boden (y = 0), die Kamera fährt an einer Bahn entlang.
 */
const T = REEL.nfc.t;
const D = REEL.nfc.drei;
type V3 = readonly [number, number, number];
type Keys = readonly (readonly [number, number | V3])[];

/** Wert an einer Bahn aus Stützpunkten, zwischen zwei Punkten weich (inOut). */
const bahn = (frame: number, keys: Keys, i = -1) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => (typeof k[1] === 'number' ? k[1] : k[1][i])),
    {easing: EASE.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
const bahn3 = (frame: number, keys: Keys): V3 => [bahn(frame, keys, 0), bahn(frame, keys, 1), bahn(frame, keys, 2)];

const useBild = (src: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender(`Textur ${src}`));
  useEffect(() => {
    new THREE.TextureLoader().load(staticFile(src), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
      continueRender(handle);
    });
  }, [src, handle]);
  return tex;
};

/** Studio: helle Lichtflächen in einem grauen Raum, als Spiegelung für Kuppel, Rahmen und Sterne. */
const Studio: React.FC = () => {
  const {gl, scene} = useThree();
  const frame = useCurrentFrame();
  const env = useMemo(() => {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({color: new THREE.Color(D.studio.raum), side: THREE.BackSide})));
    const flaeche = (w: number, h: number, pos: V3, kraft: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 1, 1).multiplyScalar(kraft), side: THREE.DoubleSide}));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    flaeche(16, 5, [0, 14, 4], 9);
    flaeche(4, 18, [-14, 6, 6], 5);
    flaeche(3, 14, [15, 4, -3], 6);
    flaeche(10, 3, [4, 6, -15], 3);
    const dunkel = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(D.studio.boden), side: THREE.DoubleSide}));
    dunkel.position.set(0, -9, 0);
    dunkel.rotation.x = Math.PI / 2;
    s.add(dunkel);
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(s, 0.02).texture;
    pmrem.dispose();
    return tex;
  }, [gl]);
  scene.environment = env;
  scene.environmentRotation.set(0, frame * D.studio.dreh, 0);
  return null;
};

const kuppel = () => {
  const g = new THREE.CircleGeometry(0.955, 128, 0, Math.PI * 2);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getZ(i)) / 0.955;
    p.setY(i, D.dicke + D.woelbung * (1 - r ** 4));
  }
  g.computeVertexNormals();
  return g;
};
const koerper = () => {
  const t = D.dicke;
  const punkte = [[0, 0], [0.93, 0], [0.975, 0.012], [0.995, 0.035], [1, 0.06], [1, t - 0.035], [0.99, t - 0.012], [0.968, t + 0.002], [0.955, t]].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(punkte, 128);
};

/** Platte: Körper aus Kunststoff, darauf der Druck unter einer gewölbten, glänzenden Schicht. */
const Platte: React.FC<{readonly tex: THREE.Texture | null; readonly dunkel: boolean}> = ({tex, dunkel}) => {
  const [oben, rumpf] = useMemo(() => [kuppel(), koerper()], []);
  return (
    <group>
      <mesh geometry={rumpf} castShadow>
        <meshPhysicalMaterial color={dunkel ? D.platte.dunkel : D.platte.hell} roughness={0.42} clearcoat={0.6} clearcoatRoughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={oben} castShadow>
        <meshPhysicalMaterial key={tex ? tex.uuid : 'leer'} map={tex} color={tex ? '#ffffff' : dunkel ? D.platte.dunkel : D.platte.hell} roughness={0.5} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={D.platte.glanz} />
      </mesh>
    </group>
  );
};

/* ───────────── Handy ───────────── */
const PW = 1.46;
const PH = 3.02;
const rund = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(w / 2, h / 2 - r);
  s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w / 2 + r, h / 2);
  s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w / 2, -h / 2 + r);
  s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
const SW = 780;
const SH = 1688;
const STERN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 0.46 : 1;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
});
/** Mitte der Sterne auf dem Bildschirm (Pixel der Bildschirm-Textur). */
const STERNE_Y = 640;
const sternX = (i: number) => SW / 2 + (i - 2) * 118;

const zeichne = (ctx: CanvasRenderingContext2D, frame: number) => {
  const an = ramp(frame, T.tap, T.tap + 18, 0, 1, EASE.out);
  ctx.fillStyle = COLOR.obsidian;
  ctx.fillRect(0, 0, SW, SH);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.textOnDark;
  ctx.font = `550 168px ${FONT.family}`;
  ctx.fillText('14:32', SW / 2, 470);
  if (an <= 0) {
    return;
  }
  ctx.save();
  ctx.translate(0, SH * (1 - an));
  ctx.fillStyle = COLOR.studioWhite;
  ctx.fillRect(0, 0, SW, SH);
  ctx.fillStyle = COLOR.mutedGray;
  ctx.font = `500 30px ${FONT.family}`;
  ctx.fillText('Café Morgenduft', SW / 2, 380);
  ctx.fillStyle = COLOR.obsidian;
  ctx.font = `600 58px ${FONT.family}`;
  ctx.fillText('Wie war es bei uns?', SW / 2, 480);
  for (let i = 0; i < 5; i++) {
    const p = ramp(frame, T.stars + i * T.starStep, T.stars + i * T.starStep + 14, 0, 1, EASE.out);
    const form = (r: number) => {
      ctx.beginPath();
      STERN.forEach(([x, y], k) => (k ? ctx.lineTo(sternX(i) + x * r, STERNE_Y + y * r) : ctx.moveTo(sternX(i) + x * r, STERNE_Y + y * r)));
      ctx.closePath();
    };
    form(46);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#C9CDD6';
    ctx.stroke();
    if (p > 0) {
      form(46 * (0.4 + 0.6 * p));
      ctx.fillStyle = D.stern;
      ctx.globalAlpha = Math.min(1, p * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  ctx.fillStyle = COLOR.mutedGray;
  ctx.font = `400 30px ${FONT.family}`;
  ctx.fillText('Ein Tipp genügt.', SW / 2, 770);
  ctx.fillStyle = COLOR.surfaceGray;
  ctx.beginPath();
  ctx.roundRect(48, 850, SW - 96, 270, 36);
  ctx.fill();
  ctx.fillStyle = COLOR.obsidian;
  ctx.beginPath();
  ctx.roundRect(48, 1170, SW - 96, 112, 56);
  ctx.fill();
  ctx.fillStyle = COLOR.textOnDark;
  ctx.font = `600 34px ${FONT.family}`;
  ctx.fillText('Absenden', SW / 2, 1238);
  ctx.restore();
};

const Handy: React.FC = () => {
  const frame = useCurrentFrame();
  const teile = useMemo(() => {
    const rahmen = new THREE.ExtrudeGeometry(rund(PW - 0.06, PH - 0.06, 0.25), {depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 6, curveSegments: 24});
    rahmen.translate(0, 0, -0.05);
    const flaeche = (inset: number, r: number) => {
      const g = new THREE.ShapeGeometry(rund(PW - inset, PH - inset, r), 24);
      const p = g.attributes.position;
      const uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        uv.setXY(i, p.getX(i) / (PW - inset) + 0.5, p.getY(i) / (PH - inset) + 0.5);
      }
      return g;
    };
    const canvas = document.createElement('canvas');
    canvas.width = SW;
    canvas.height = SH;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return {rahmen, glas: flaeche(0.02, 0.26), schirm: flaeche(0.12, 0.21), insel: new THREE.ShapeGeometry(rund(0.42, 0.115, 0.057), 12), canvas, tex};
  }, []);
  const ctx = teile.canvas.getContext('2d');
  if (ctx) {
    zeichne(ctx, frame);
    teile.tex.needsUpdate = true;
  }
  return (
    <group>
      <mesh geometry={teile.rahmen} castShadow>
        <meshPhysicalMaterial color={D.handy.rahmen} metalness={0.85} roughness={0.32} clearcoat={0.4} />
      </mesh>
      <mesh geometry={teile.glas} position={[0, 0, 0.0805]}>
        <meshBasicMaterial color="#050608" />
      </mesh>
      <mesh geometry={teile.schirm} position={[0, 0, 0.0815]}>
        <meshBasicMaterial map={teile.tex} toneMapped={false} />
      </mesh>
      <mesh geometry={teile.insel} position={[0, PH / 2 - 0.2, 0.0825]}>
        <meshBasicMaterial color="#050608" />
      </mesh>
      <mesh geometry={teile.glas} position={[0, 0, 0.083]}>
        <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.04} transparent opacity={0.1} />
      </mesh>
    </group>
  );
};

/** Punkt der Bildschirm-Textur im Koordinatensystem des Handys. */
const aufSchirm = (x: number, y: number): V3 => [((x / SW) - 0.5) * (PW - 0.12), (0.5 - y / SH) * (PH - 0.12), 0.09];

const Stern3D: React.FC = () => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    STERN.forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {depth: 0.16, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.13, bevelSegments: 8, curveSegments: 1});
    geo.translate(0, 0, -0.08);
    geo.rotateZ(Math.PI);
    return geo;
  }, []);
  return (
    <mesh geometry={g} castShadow>
      <meshPhysicalMaterial color={D.stern} roughness={0.22} metalness={0.25} clearcoat={1} clearcoatRoughness={0.06} />
    </mesh>
  );
};

const LOGOS = ['photos/nfc-google.png', 'photos/nfc-logo-schwarz.png', 'photos/nfc-logo-weiss.png', 'photos/nfc-morgenduft.png'] as const;

const Inhalt: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const g = useBild(LOGOS[0]);
  const s = useBild(LOGOS[1]);
  const w = useBild(LOGOS[2]);
  const m = useBild(LOGOS[3]);
  const bilder = [g, s, w, m];

  // Kamera: eine Bahn, dazu eine sehr langsame Drift, damit das Bild nie steht.
  const t = frame - T.dot2;
  const pos = bahn3(frame, D.kamera.pos);
  const ziel = bahn3(frame, D.kamera.ziel);
  camera.position.set(pos[0] + Math.sin(t / 70) * 0.12, pos[1] + Math.sin(t / 53) * 0.05, pos[2] + Math.cos(t / 70) * 0.1);
  camera.lookAt(ziel[0], ziel[1], ziel[2]);
  (camera as THREE.PerspectiveCamera).fov = bahn(frame, D.kamera.fov);
  camera.updateProjectionMatrix();

  // Platte: dreht sich ganz langsam, wird beim Antippen leicht gedrückt, springt dreimal als Münzwurf.
  const wuerfe = T.flips.map((f) => ramp(frame, f, f + D.wurf, 0, 1, EASE.inOut));
  const wurf = wuerfe.reduce((a, b) => a + b, 0);
  const hoch = wuerfe.reduce((a, p) => a + Math.sin(p * Math.PI), 0);
  const motiv = wuerfe.filter((p) => p >= 0.5).length;
  const druck = ramp(frame, T.tap - 8, T.tap, 0, 1, EASE.in) - ramp(frame, T.tap, T.tap + 18, 0, 1, EASE.out);
  const held = ramp(frame, T.held, T.held + 50, 0, 1, EASE.inOut);
  const ab = ramp(frame, T.endOut, T.endOut + 26, 0, 1, EASE.in);

  // Handy: schwebt herein, tippt, richtet sich zur Kamera auf, geht nach unten ab.
  const hp = bahn3(frame, D.handy.pos);
  const hr = bahn3(frame, D.handy.rot);
  const handyDa = frame >= T.turn - 4 && frame < T.durch + 38;

  return (
    <>
      <Studio />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3.2, 7, 4]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={14} shadow-bias={-0.0004} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={6} shadow-camera-bottom={-5} shadow-camera-far={30} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={D.schatten} />
      </mesh>

      <group position={[0, hoch * D.wurfHoehe + held * 1.25 - druck * 0.012 + ab * 1.2, 0]} rotation={[wurf * Math.PI * 2 + held * D.heldKipp + Math.sin(t / 60) * 0.03 * held, 0, 0]} scale={1 - ab}>
        <group position={[0, -D.dicke / 2, 0]} rotation={[0, bahn(frame, D.platteDreh), 0]}>
          <Platte tex={bilder[motiv]} dunkel={motiv === 1} />
        </group>
      </group>

      {/* Funkringe zwischen Platte und Handy */}
      {[0, 1, 2].map((i) => {
        const p = ramp(frame, T.tap - 4 + i * 7, T.tap + 40 + i * 7, 0, 1, EASE.out);
        return p > 0 && p < 1 ? (
          <mesh key={i} position={[0.1, D.dicke + 0.06 + p * 0.5, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3 + p * 1.5, 0.3 + p * 1.5 + 0.014, 128]} />
            <meshBasicMaterial color={REEL.klar.akzent} transparent opacity={(1 - p) * 0.9} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        ) : null;
      })}

      {handyDa ? (
        <group position={[hp[0], hp[1] - druck * 0.2, hp[2]]} rotation={[hr[0] + Math.sin(t / 37) * 0.02, hr[1] + Math.sin(t / 45) * 0.04, hr[2]]}>
          <Handy />
          {/* Fünf Sterne lösen sich aus dem Bildschirm und schweben davor */}
          {[0, 1, 2, 3, 4].map((i) => {
            const start = T.stars + i * T.starStep + 4;
            const p = ramp(frame, start, start + 34, 0, 1, EASE.out);
            const weg = ramp(frame, T.durch - 16 + i * 2, T.durch + 4 + i * 2, 0, 1, EASE.in);
            if (p <= 0 || weg >= 1) {
              return null;
            }
            const von = aufSchirm(sternX(i), STERNE_Y);
            const schweb = Math.sin((frame - start) / 19 + i * 1.3);
            return (
              <group key={i} position={[von[0] * (1 + 0.3 * p), von[1] + schweb * 0.03 * p, von[2] + p * (0.42 - 0.07 * Math.abs(i - 2)) * (1 - weg)]} rotation={[schweb * 0.12, (1 - p) * Math.PI * 2 + schweb * 0.25 + weg * 3, 0]} scale={(0.085 + 0.055 * p) * (1 - weg)}>
                <Stern3D />
              </group>
            );
          })}
        </group>
      ) : null}
    </>
  );
};

export const Szene3D: React.FC<{readonly style?: React.CSSProperties}> = ({style}) => (
  <ThreeCanvas
    width={CANVAS.width}
    height={CANVAS.height}
    style={{position: 'absolute', inset: 0, ...style}}
    shadows={{type: THREE.PCFSoftShadowMap}}
    gl={{antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: D.belichtung}}
    camera={{fov: 30, near: 0.05, far: 80, position: [0, 4, 6]}}
  >
    <Inhalt />
  </ThreeCanvas>
);
