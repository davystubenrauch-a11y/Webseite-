import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {REEL} from '../../tokens/foav-motion-tokens';
import {SCHIRM} from './schirme';

/**
 * iPhone als 3D-Körper in echten Proportionen (71,6 × 147,6 × 8,25 mm → Breite 1,46 Einheiten):
 * Titanrahmen mit flachen Seiten und Tasten, schwarzes Frontglas mit dünnem Rand, Dynamic Island,
 * Rückseite aus mattem Glas mit Kamerafeld. Der Bildschirm ist eine Textur, die je Frame gezeichnet wird.
 */
const M = REEL.nfc.drei.handy;
export const IPHONE = {w: 1.46, h: 3.01, t: 0.168, rand: 0.042, ecke: 0.24} as const;
const {w: PW, h: PH, t: PT} = IPHONE;
const SCHIRM_W = PW - 2 * IPHONE.rand;
const SCHIRM_H = PH - 2 * IPHONE.rand;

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
const flaeche = (w: number, h: number, r: number) => {
  const g = new THREE.ShapeGeometry(rund(w, h, r), 32);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  }
  return g;
};
const koerper = (w: number, h: number, r: number, tiefe: number, fase: number) => {
  const g = new THREE.ExtrudeGeometry(rund(w - 2 * fase, h - 2 * fase, r - fase), {depth: tiefe - 2 * fase, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelSegments: 5, curveSegments: 32});
  g.translate(0, 0, -(tiefe - 2 * fase) / 2);
  return g;
};

/** Punkt des Bildschirms (logische Punkte) im Koordinatensystem des Handys, knapp vor dem Glas. */
export const aufSchirm = (x: number, y: number): readonly [number, number, number] => [(x / SCHIRM.w - 0.5) * SCHIRM_W, (0.5 - y / SCHIRM.h) * SCHIRM_H, PT / 2 + 0.006];

export const IPhone: React.FC<{readonly zeichne: (ctx: CanvasRenderingContext2D, frame: number) => void}> = ({zeichne}) => {
  const frame = useCurrentFrame();
  const g = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCHIRM.w * SCHIRM.faktor;
    canvas.height = SCHIRM.h * SCHIRM.faktor;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.generateMipmaps = true;
    return {
      rahmen: koerper(PW, PH, IPHONE.ecke, PT, 0.016),
      glas: flaeche(PW - 0.026, PH - 0.026, IPHONE.ecke - 0.013),
      schirm: flaeche(SCHIRM_W, SCHIRM_H, IPHONE.ecke - IPHONE.rand),
      insel: new THREE.ShapeGeometry(rund(0.39, 0.115, 0.0574), 16),
      taste: (h: number) => koerper(0.05, h, 0.02, 0.07, 0.008),
      feld: koerper(0.7, 0.72, 0.19, 0.036, 0.012),
      canvas,
      tex,
    };
  }, []);
  const tasten = useMemo(() => ({ein: g.taste(0.46), laut: g.taste(0.27), aktion: g.taste(0.15), kamera: g.taste(0.3)}), [g]);
  const ctx = g.canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(SCHIRM.faktor, 0, 0, SCHIRM.faktor, 0, 0);
    ctx.globalAlpha = 1;
    ctx.shadowColor = 'transparent';
    zeichne(ctx, frame);
    g.tex.needsUpdate = true;
  }
  const titan = <meshPhysicalMaterial color={M.titan} metalness={1} roughness={0.36} clearcoat={0.25} clearcoatRoughness={0.4} />;
  const z = PT / 2;
  return (
    <group>
      <mesh geometry={g.rahmen} castShadow>
        {titan}
      </mesh>
      {/* Tasten: rechts Ein/Aus und Kamerasteuerung, links Aktionstaste und Lautstärke */}
      <mesh geometry={tasten.ein} position={[PW / 2 + 0.006, 0.42, 0]}>{titan}</mesh>
      <mesh geometry={tasten.kamera} position={[PW / 2 - 0.004, -0.5, 0]}>{titan}</mesh>
      <mesh geometry={tasten.aktion} position={[-PW / 2 - 0.006, 0.86, 0]}>{titan}</mesh>
      <mesh geometry={tasten.laut} position={[-PW / 2 - 0.006, 0.54, 0]}>{titan}</mesh>
      <mesh geometry={tasten.laut} position={[-PW / 2 - 0.006, 0.2, 0]}>{titan}</mesh>

      {/* Antennenstreifen, Ladebuchse und Lautsprecher */}
      {([[-1, 1.1], [1, 1.1], [-1, -1.1], [1, -1.1]] as const).map(([s, y]) => (
        <mesh key={`${s}${y}`} position={[(s * PW) / 2, y, 0]}>
          <boxGeometry args={[0.0022, 0.022, PT - 0.03]} />
          <meshStandardMaterial color="#77736C" roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, -PH / 2, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.03, 1, 1]}>
        <capsuleGeometry args={[0.026, 0.12, 6, 16]} />
        <meshStandardMaterial color="#08080A" roughness={0.6} />
      </mesh>
      {[-0.44, -0.38, -0.32, -0.26, 0.26, 0.32, 0.38, 0.44].map((x) => (
        <mesh key={x} position={[x, -PH / 2 - 0.0006, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.017, 16]} />
          <meshStandardMaterial color="#08080A" roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Front: schwarzes Glas, Bildschirm, Dynamic Island mit Linse, Spiegelung */}
      <mesh geometry={g.glas} position={[0, 0, z + 0.0005]}>
        <meshPhysicalMaterial color="#030304" roughness={0.12} clearcoat={1} clearcoatRoughness={0.03} />
      </mesh>
      <mesh geometry={g.schirm} position={[0, 0, z + 0.0015]}>
        <meshBasicMaterial map={g.tex} toneMapped={false} />
      </mesh>
      <mesh geometry={g.insel} position={[0, PH / 2 - IPHONE.rand - 0.115, z + 0.0025]}>
        <meshBasicMaterial color="#020203" />
      </mesh>
      <mesh position={[0.125, PH / 2 - IPHONE.rand - 0.115, z + 0.003]}>
        <circleGeometry args={[0.024, 24]} />
        <meshPhysicalMaterial color="#0B1024" metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh geometry={g.glas} position={[0, 0, z + 0.0035]}>
        <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.03} transparent opacity={M.spiegel} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* Rückseite: mattes Glas, Kamerafeld mit drei Linsen, Blitz und Sensor */}
      <mesh geometry={g.glas} position={[0, 0, -z - 0.0005]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial color={M.ruecken} metalness={0.75} roughness={0.34} clearcoat={0.6} clearcoatRoughness={0.28} />
      </mesh>
      <group position={[0.3, PH / 2 - 0.47, -z - 0.012]}>
        <mesh geometry={g.feld}>
          <meshPhysicalMaterial color={M.ruecken} metalness={0.35} roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.15} />
        </mesh>
        {[[0.16, 0.17], [0.16, -0.17], [-0.15, 0]].map(([x, y], i) => (
          <group key={i} position={[x, y, -0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.145, 0.15, 0.06, 48]} />
              {titan}
            </mesh>
            <mesh position={[0, -0.031, 0]}>
              <cylinderGeometry args={[0.118, 0.118, 0.004, 48]} />
              <meshPhysicalMaterial color="#05060A" metalness={0.6} roughness={0.08} clearcoat={1} clearcoatRoughness={0.02} />
            </mesh>
            <mesh position={[0, -0.034, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.004, 32]} />
              <meshPhysicalMaterial color="#141C3A" metalness={1} roughness={0.12} />
            </mesh>
          </group>
        ))}
        <mesh position={[-0.17, 0.21, -0.02]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.05, 24]} />
          <meshStandardMaterial color="#F3EBD2" roughness={0.4} />
        </mesh>
        <mesh position={[-0.17, -0.21, -0.02]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.04, 24]} />
          <meshStandardMaterial color="#0A0B0E" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};
