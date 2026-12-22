import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {CANVAS, EASE, REEL, SPIEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import {Licht, useBilder} from './geraete';
import {IPHONE, IPhone} from './iphone';
import {Karte3D, LAPTOP3D, MacBook} from './macbook';
import {SCHIRM} from './schirme';
import {LAMELLEN_ENDE, wohnungSchirm} from './schirme2';
import {bahn, bahn3} from './szene3d';

/** 3D-Bühne des Rendering-Reels: alles an einem Ort, ein Gegenstand wird zum nächsten. Einheit: 1 = 10 cm. */
const N = REEL.render;
const T = N.t;
const HANDY = REEL.geraete.handy;
const SW = (IPHONE.w - 2 * IPHONE.rand) * HANDY;
const SH = (IPHONE.h - 2 * IPHONE.rand) * HANDY;
const VORN = (IPHONE.t / 2 + 0.0015) * HANDY;
const FORMAT = SCHIRM.w / SCHIRM.h;

/** Ausschnitt eines Bildes wie `object-fit: cover`: [links, unten, Breite, Höhe] in Texturkoordinaten. */
const ausschnitt = (tex: THREE.Texture, format: number, hoehe = 0.5): readonly [number, number, number, number] => {
  const img = tex.image as {width: number; height: number};
  const a = img.width / img.height;
  return a > format ? [(1 - format / a) / 2, 0, format / a, 1] : [0, (1 - a / format) * (1 - hoehe), 1, a / format];
};
const streifen = (b: number, h: number, [u, v, w, t]: readonly [number, number, number, number], i: number, n: number) => {
  const g = new THREE.PlaneGeometry(b, h);
  g.setAttribute('uv', new THREE.Float32BufferAttribute([u + (w * i) / n, v + t, u + (w * (i + 1)) / n, v + t, u + (w * i) / n, v, u + (w * (i + 1)) / n, v], 2));
  return g;
};

/** Das Foto zerfällt in senkrechte Lamellen, die sich nacheinander drehen: vorn eingerichtet, hinten leer. */
const Lamellen: React.FC<{readonly voll: THREE.Texture; readonly leer: THREE.Texture; readonly kamera: number}> = ({voll, leer, kamera}) => {
  const frame = useCurrentFrame();
  const n = N.lamellen;
  const b = SW / n;
  const geo = useMemo(() => Array.from({length: n}, (_, i) => ({vorn: streifen(b, SH, ausschnitt(voll, FORMAT), i, n), hinten: streifen(b, SH, ausschnitt(leer, FORMAT), i, n)})), [voll, leer, b, n]);
  if (frame < T.lamellen || frame >= LAMELLEN_ENDE) {
    return null;
  }
  const z = VORN + b * 0.62;
  const k = (kamera - z) / (kamera - VORN);
  return (
    <group position={[0, 1, z]} scale={[k, k, 1]}>
      {geo.map((g, i) => {
        const start = T.lamellen + i * T.lamelleStufe;
        const p = ramp(frame, start, start + T.lamelleDauer, 0, 1, EASE.inOut);
        const licht = 0.35 + 0.65 * Math.abs(Math.cos(p * Math.PI));
        const farbe = new THREE.Color(licht, licht, licht);
        return (
          <group key={i} position={[(i - (n - 1) / 2) * b, 0, 0]} rotation={[0, p * Math.PI, 0]}>
            <mesh geometry={g.vorn} position={[0, 0, 0.003]}>
              <meshBasicMaterial map={voll} color={farbe} toneMapped={false} />
            </mesh>
            <mesh geometry={g.hinten} position={[0, 0, -0.003]} rotation={[0, Math.PI, 0]}>
              <meshBasicMaterial map={leer} color={farbe} toneMapped={false} />
            </mesh>
            {(p > 0 && p < 1 ? [-1, 1] : []).map((s) => (
              <mesh key={s} position={[(s * b) / 2, 0, 0]} rotation={[0, (s * Math.PI) / 2, 0]}>
                <planeGeometry args={[0.006, SH]} />
                <meshBasicMaterial color={SPIEL[(i + (s > 0 ? 1 : 0)) % SPIEL.length]} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Bilder platzen aus dem Handy, laufen als Ring um die Zeile und ziehen sich am Ende zum Laptop zusammen. */
const Ring: React.FC<{readonly bilder: readonly THREE.Texture[]}> = ({bilder}) => {
  const frame = useCurrentFrame();
  const R = N.ring;
  if (frame < T.ring || frame > T.ringOut + 44) {
    return null;
  }
  return (
    <>
      {bilder.map((tex, i) => {
        const img = tex.image as {width: number; height: number};
        const p = ramp(frame, T.ring + i * 2.2, T.ring + 44 + i * 2.2, 0, 1, EASE.out);
        const weg = ramp(frame, T.ringOut + i * 1.6, T.ringOut + 28 + i * 1.6, 0, 1, EASE.in);
        const a = (i / bilder.length) * Math.PI * 2 + (frame - T.ring) * R.tempo - (1 - p) * R.schwung + weg * 1.6;
        const r = p * (1 - weg);
        const quer = img.width > img.height;
        return (
          <group key={i} position={[R.mitte[0] + Math.cos(a) * R.rx * r, 1 + (R.mitte[1] - 1) * p - weg * 0.5 + Math.sin(a) * R.ry * r, 0.1 + 0.22 * Math.sin(a * 2 + i) * r + i * 0.004]} rotation={[-Math.sin(a) * 0.22 * r, Math.cos(a) * 0.42 * r, Math.sin(frame / 40 + i) * 0.03 + (1 - p) * 0.5]} scale={Math.max(0.0001, R.mass * (quer ? 1.12 : 0.88) * (0.2 + 0.8 * p) * (1 - weg))}>
            <Karte3D tex={tex} hoehe={img.height / img.width} />
          </group>
        );
      })}
    </>
  );
};

/** Zeitraffer auf einem großen Abzug: Grundstück → Haus → Abend → Nacht. Eine weiche Lichtkante zieht jedes Mal über das Bild. */
const NEUBAU = ['grundstueck', 'tag', 'abend', 'nacht'].map((n) => `photos/neubau/${n}.jpg`);
const Neubau: React.FC<{readonly bilder: readonly THREE.Texture[]}> = ({bilder}) => {
  const frame = useCurrentFrame();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {a: {value: null}, b: {value: null}, p: {value: 0}, linie: {value: 0}, format: {value: 4 / 3}},
        vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec2 v; uniform sampler2D a; uniform sampler2D b; uniform float p; uniform float linie; uniform float format;
          void main(){
            vec2 d = abs(v - 0.5) * vec2(format, 1.0) - vec2(format, 1.0) * 0.5 + 0.045;
            float rand = length(max(d, 0.0)) - 0.045;
            float kante = 1.0 - smoothstep(-0.0015, 0.0015, rand);
            float x = v.x + (v.y - 0.5) * 0.22;
            float ort = -0.35 + 1.7 * p;
            float m = 1.0 - smoothstep(ort - 0.16, ort, x);
            vec3 f = mix(texture2D(a, v).rgb, texture2D(b, v).rgb, m);
            float l = smoothstep(ort - 0.10, ort - 0.02, x) * (1.0 - smoothstep(ort - 0.02, ort + 0.012, x));
            f += vec3(1.0, 0.86, 0.78) * l * linie;
            gl_FragColor = vec4(f, kante);
            #include <colorspace_fragment>
          }`,
        transparent: true,
        toneMapped: false,
      }),
    [],
  );
  if (frame < T.neu || frame > T.neuOut + 40) {
    return null;
  }
  const stufen = [T.haus, T.abend, T.nacht];
  const i = Math.max(0, stufen.reduce((n, s, k) => (frame >= s ? k : n), 0));
  const p = ramp(frame, stufen[i], stufen[i] + (i === 0 ? 48 : 36), 0, 1, EASE.inOut);
  const u = material.uniforms;
  u.a.value = bilder[i];
  u.b.value = bilder[i + 1];
  u.p.value = p;
  u.linie.value = (i === 0 ? 0.85 : 0.3) * Math.sin(p * Math.PI);
  const da = ramp(frame, T.neu, T.neu + 46, 0, 1, EASE.out);
  const weg = ramp(frame, T.neuOut, T.neuOut + 38, 0, 1, EASE.in);
  const t = frame - T.neu;
  const b = 1.62;
  return (
    <group position={[0, 1.36 - (1 - da) * 0.9 - weg * 0.8, weg * -2 + 0.55 * (1 - ramp(frame, T.neu + 30, T.neu + 90, 0, 1, EASE.inOut))]} rotation={[-0.05 + (1 - da) * -0.7 - weg * 0.5, 0.34 - t * 0.003 + (1 - da) * 1.5 - weg * 1.1, (1 - da) * 0.2]} scale={Math.max(0.0001, (0.25 + 0.75 * da) * Math.min(1, da * 4) * (1 - weg))}>
      <mesh material={material} castShadow>
        <planeGeometry args={[b, b * 0.75]} />
      </mesh>
      <mesh position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[b * 0.97, b * 0.72]} />
        <meshStandardMaterial color="#F4F1F6" roughness={0.6} />
      </mesh>
    </group>
  );
};

/** Schlussbild nach der Shotcraft-Karte „Gruppenfoto“: Alles, was das Video gezeigt hat, kommt um den Laptop zusammen. */
const Treffen: React.FC<{readonly bilder: readonly THREE.Texture[]}> = ({bilder}) => {
  const frame = useCurrentFrame();
  const G = N.treffen;
  if (frame < T.treffen || frame > T.treffenBis + 40) {
    return null;
  }
  return (
    <>
      {G.plaetze.map((o, i) => {
        const tex = bilder[o.bild];
        const img = tex.image as {width: number; height: number};
        const an = T.treffen + i * G.stufe;
        const p = ramp(frame, an, an + G.dauer, 0, 1, EASE.out);
        const weg = ramp(frame, T.treffenBis + i * 2, T.treffenBis + 26 + i * 2, 0, 1, EASE.in);
        const fern = 1 - p + weg;
        const seite = Math.sign(o.ort[0]) || 1;
        const oben = o.ort[1] > 1 ? 1 : -1;
        return (
          <group
            key={o.bild}
            position={[o.ort[0] + seite * fern * 1.7, o.ort[1] + oben * fern * 1.5 + Math.sin(frame / 31 + i * 2) * 0.02, o.ort[2] + fern * 1.4]}
            rotation={[o.dreh[0] - oben * fern * 0.8, o.dreh[1] + seite * fern * 1.5 + Math.sin(frame / 43 + i) * 0.05, o.dreh[2] - seite * fern * 0.5]}
            scale={o.mass}
          >
            <Karte3D tex={tex} hoehe={img.height / img.width} />
          </group>
        );
      })}
    </>
  );
};

/** Lage des Fotos im Inserat auf dem Laptop-Bildschirm (Maße aus `seiten.tsx`: Seite 1512 × 982, Foto 72/150, 800 × 760). */
const fotoImInserat = (dreh: number) => {
  const sw = LAPTOP3D.w - 0.1;
  const sh = sw / (3024 / 1964);
  const m = new THREE.Matrix4().makeRotationY(dreh);
  m.multiply(new THREE.Matrix4().makeTranslation(0, LAPTOP3D.h + 0.004, -LAPTOP3D.t / 2 + 0.012));
  m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - REEL.geraete.laptop.winkel));
  m.multiply(new THREE.Matrix4().makeTranslation(((72 + 400) / 1512 - 0.5) * sw, LAPTOP3D.t / 2 + 0.012 + (0.5 - (150 + 380) / 982) * sh, 0.006));
  const ort = new THREE.Vector3();
  const lage = new THREE.Quaternion();
  m.decompose(ort, lage, new THREE.Vector3());
  return {ort, lage, b: (800 / 1512) * sw, h: (760 / 982) * sh};
};

/** Das Foto löst sich aus dem Inserat, fliegt auf die Kamera zu und füllt das Bild: Anfang des Loops. */
const Heimflug: React.FC<{readonly tex: THREE.Texture; readonly dreh: number}> = ({tex, dreh}) => {
  const frame = useCurrentFrame();
  const map = useMemo(() => tex.clone(), [tex]);
  if (frame < T.heim) {
    return null;
  }
  const p = ramp(frame, T.heim, T.heimBis, 0, 1, EASE.inOut);
  const s = fotoImInserat(dreh);
  const b = s.b + (SW - s.b) * p;
  const h = s.h + (SH - s.h) * p;
  const [u, v, w, t] = ausschnitt(map, b / h, 0.64 + (0.5 - 0.64) * p);
  map.offset.set(u, v);
  map.repeat.set(w, t);
  const bogen = Math.sin(p * Math.PI);
  const ort = s.ort.clone().lerp(new THREE.Vector3(0, 1, VORN + 0.004), p).add(new THREE.Vector3(0, bogen * 0.35, bogen * 1.6));
  return (
    <mesh position={ort} quaternion={s.lage.clone().slerp(new THREE.Quaternion(), p)} scale={[b, h, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
};

const Inhalt: React.FC<{readonly karten: readonly string[]}> = ({karten}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const tex = useBilder(['screens/klar/inserat.jpg', 'photos/wohnung-vorher-licht.jpg', 'photos/wohnung-nachher-licht.jpg', ...NEUBAU, ...karten]);
  const pos = bahn3(frame, N.kamera.pos);
  const ziel = bahn3(frame, N.kamera.ziel);
  const d = ramp(frame, T.back, T.back + 60, 0, 1, EASE.inOut) * (1 - ramp(frame, T.heim, T.heim + 60, 0, 1, EASE.inOut));
  camera.position.set(pos[0] + Math.sin(frame / 60) * 0.14 * d, pos[1] + Math.sin(frame / 47) * 0.05 * d, pos[2]);
  camera.lookAt(ziel[0], ziel[1], ziel[2]);
  const fn = useMemo(() => (tex ? (ctx: CanvasRenderingContext2D, f: number) => wohnungSchirm(ctx, f, [tex[1].image as CanvasImageSource, tex[2].image as CanvasImageSource]) : null), [tex]);
  const ringe = useMemo(() => (tex ? tex.slice(3 + NEUBAU.length) : []), [tex]);
  if (!tex || !fn) {
    return <Licht />;
  }
  const hm = frame >= T.heimBis ? 1 : bahn(frame, N.handy.mass);
  const hr = frame >= T.heimBis ? ([0, 0, 0] as const) : bahn3(frame, N.handy.rot);
  const lm = bahn(frame, N.laptop.mass);
  const lr = bahn3(frame, N.laptop.rot);
  return (
    <>
      <Licht kante={REEL.farbe.kante.flut} kraft={ramp(frame, T.wipe2, T.wipe2 + T.wipeLen, 0, 1, EASE.inOut)} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial opacity={0.07} />
      </mesh>
      {hm > 0.03 ? (
        <group position={[0, 1 + Math.sin(frame / 41) * 0.015 * d, 0]} rotation={[hr[0], hr[1] + Math.sin(frame / 45) * 0.03 * d, hr[2]]} scale={hm * HANDY}>
          <IPhone zeichne={fn} />
        </group>
      ) : null}
      <Lamellen voll={tex[2]} leer={tex[1]} kamera={pos[2]} />
      <Ring bilder={ringe} />
      <Treffen bilder={ringe} />
      <Neubau bilder={tex.slice(3, 3 + NEUBAU.length)} />
      {lm > 0.001 ? (
        <group rotation={[lr[0], lr[1], lr[2]]} scale={lm}>
          <MacBook tex={tex[0]} auf={bahn(frame, N.laptop.auf)} hell={bahn(frame, N.laptop.hell)} />
        </group>
      ) : null}
      <Heimflug tex={tex[2]} dreh={lr[1]} />
    </>
  );
};

export const RenderingBuehne: React.FC<{readonly karten: readonly string[]}> = ({karten}) => (
  <ThreeCanvas width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute', inset: 0}} shadows={{type: THREE.PCFSoftShadowMap}} gl={{antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1}} camera={{fov: 26, near: 0.05, far: 120, position: [0, 1, 2.42]}}>
    <Inhalt karten={karten} />
  </ThreeCanvas>
);
