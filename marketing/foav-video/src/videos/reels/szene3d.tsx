import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {CANVAS, EASE, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import {IPHONE, IPhone, aufSchirm} from './iphone';
import {STERNE, bewertung, suche} from './schirme';

/**
 * Echte 3D-Szene für das NFC-Reel: Platte (Körper, Kuppel aus Harz, Druck), Handy, Sterne, Funkringe.
 * Einheit: Plattenradius = 1. Die Platte liegt auf dem Boden (y = 0), die Kamera fährt an einer Bahn entlang.
 */
const T = REEL.nfc.t;
const D = REEL.nfc.drei;
export type V3 = readonly [number, number, number];
export type Keys = readonly (readonly [number, number | V3])[];

/** Wert an einer Bahn aus Stützpunkten, zwischen zwei Punkten weich (inOut). */
export const bahn = (frame: number, keys: Keys, i = -1) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => (typeof k[1] === 'number' ? k[1] : k[1][i])),
    {easing: EASE.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
export const bahn3 = (frame: number, keys: Keys): V3 => [bahn(frame, keys, 0), bahn(frame, keys, 1), bahn(frame, keys, 2)];

export const useBild = (src: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender(`Textur ${src}`));
  useEffect(() => {
    new THREE.TextureLoader().load(staticFile(src), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
    });
  }, [src]);
  // Erst weiterrendern, wenn die Textur im Zustand angekommen und alles damit neu gezeichnet ist.
  useEffect(() => {
    if (tex) {
      continueRender(handle);
    }
  }, [tex, handle]);
  return tex;
};

/** Studio: helle Lichtflächen in einem grauen Raum, als Spiegelung für Kuppel, Rahmen und Sterne. */
export const Studio: React.FC = () => {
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

/** Verlaufsfläche mit weichen Rändern, damit Metall sanfte Lichtkanten zeigt statt harter Rechtecke. */
const softbox = (farbe: string, kraft: number) => {
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {f: {value: new THREE.Color(farbe).multiplyScalar(kraft)}},
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 v; uniform vec3 f; void main(){ vec2 d = smoothstep(vec2(0.0), vec2(0.42), v) * smoothstep(vec2(0.0), vec2(0.42), 1.0 - v); gl_FragColor = vec4(f * d.x * d.y, 1.0); }',
  });
  return m;
};
/** Studio im Licht des Farbraums: Aluminium und Titan nehmen die Farbe des Raums an, dazu große weiße Softboxen. */
export const Farbstudio: React.FC<{readonly farben: readonly string[]; readonly dreh?: boolean}> = ({farben, dreh = true}) => {
  const {gl, scene} = useThree();
  const frame = useCurrentFrame();
  const [links, rechts, grund] = farben;
  const env = useMemo(() => {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 48, 24), new THREE.MeshBasicMaterial({color: new THREE.Color(grund ?? '#3B404B').lerp(new THREE.Color('#6A6D75'), 0.78).multiplyScalar(0.6), side: THREE.BackSide})));
    const box = (w: number, h: number, pos: V3, farbe: string, kraft: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), softbox(farbe, kraft));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    box(34, 20, [0, 15, -13], '#FFFFFF', 2.3);
    box(20, 12, [-3, 18, 8], '#FFFFFF', 2.6);
    box(9, 26, [-19, 5, 5], '#FFFFFF', 2.4);
    box(7, 24, [19, 4, 3], '#FFFFFF', 1.7);
    box(16, 22, [-17, 2, -12], links, 1.8);
    box(16, 22, [17, 2, -12], rechts, 1.8);
    box(34, 12, [0, 3, 19], '#FFFFFF', 1.5);
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(s, 0.01).texture;
    pmrem.dispose();
    return tex;
  }, [gl, links, rechts, grund]);
  scene.environment = env;
  scene.environmentRotation.set(0, dreh ? Math.sin(frame / 95) * 0.28 : 0, 0);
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
export const Platte: React.FC<{readonly tex: THREE.Texture | null; readonly dunkel: boolean}> = ({tex, dunkel}) => {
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

const STERN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 0.46 : 1;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
});

export const Stern3D: React.FC = () => {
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
          <IPhone zeichne={bewertung} />
          {/* Fünf Sterne lösen sich aus dem Bildschirm und schweben davor */}
          {[0, 1, 2, 3, 4].map((i) => {
            const start = T.stars + i * T.starStep + 4;
            const p = ramp(frame, start, start + 34, 0, 1, EASE.out);
            const weg = ramp(frame, T.durch - 16 + i * 2, T.durch + 4 + i * 2, 0, 1, EASE.in);
            if (p <= 0 || weg >= 1) {
              return null;
            }
            const von = aufSchirm(STERNE.x(i), STERNE.y);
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

/** Dunkler Teil: nur das Handy. Die Kamera springt von Schritt zu Schritt an eine andere Stelle des Geräts. */
const Weg: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const foto = useBild('photos/cafe-nachher.png');
  const W = D.weg;
  const t = frame - T.phone;
  const keys = (i: number): Keys => W.blick.map((b, n) => [n === 0 ? T.phone : T.steps[n] + 6, b[i]] as const);
  const s = bahn(frame, keys(0));
  const fy = bahn(frame, keys(1));
  const dist = W.abstand / s;
  const hoehe = (0.5 - fy) * IPHONE.h + dist * W.versatz;
  camera.position.set(Math.sin(t / 80) * 0.15, hoehe, dist);
  camera.lookAt(0, hoehe, 0);
  (camera as THREE.PerspectiveCamera).fov = 26;
  camera.updateProjectionMatrix();
  const da = ramp(frame, T.phone, T.phone + 50, 0, 1, EASE.out);
  const weg = ramp(frame, T.down, T.down + 28, 0, 1, EASE.in);
  const zeichne = useMemo(() => (ctx: CanvasRenderingContext2D, f: number) => suche(ctx, f, foto ? (foto.image as CanvasImageSource) : null), [foto]);
  return (
    <>
      <Studio />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 5, 6]} intensity={1.2} />
      <group position={[0, -(1 - da) * 5.2 - weg * 6.5, 0]} rotation={[bahn(frame, keys(2)) + (1 - da) * 0.9 + weg * 0.7, bahn(frame, keys(3)) + (1 - da) * -2.6 + t * 0.0006, bahn(frame, keys(4))]}>
        {/* Erst zeigen, wenn das Foto da ist: Der Bildschirm wird nur bei einem neuen Frame neu gezeichnet. */}
        {foto ? <IPhone zeichne={zeichne} /> : null}
      </group>
    </>
  );
};

export const Szene3D: React.FC<{readonly teil: 'weg' | 'loesung'; readonly style?: React.CSSProperties}> = ({teil, style}) => (
  <ThreeCanvas
    width={CANVAS.width}
    height={CANVAS.height}
    style={{position: 'absolute', inset: 0, ...style}}
    shadows={{type: THREE.PCFSoftShadowMap}}
    gl={{antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: D.belichtung}}
    camera={{fov: 26, near: 0.05, far: 80, position: [0, 4, 6]}}
  >
    {teil === 'weg' ? <Weg /> : <Inhalt />}
  </ThreeCanvas>
);
