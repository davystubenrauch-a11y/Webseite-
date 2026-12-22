import React, {useMemo} from 'react';
import * as THREE from 'three';
import {REEL} from '../../tokens/foav-motion-tokens';

/**
 * Laptop als 3D-Körper in echten Proportionen (312,6 × 221,2 × 15,5 mm → Breite 3,126 Einheiten, also 1 Einheit = 10 cm):
 * Unterteil aus Aluminium mit Tastenfeld und Trackpad, Deckel am Scharnier, schwarzes Glas mit dünnem Rand, Bildschirm als Textur.
 * Kein Herstellerlogo.
 */
const M = REEL.geraete.laptop;
export const LAPTOP3D = {w: 3.126, t: 2.212, h: 0.105, deckel: 0.05, ecke: 0.1} as const;
const {w: W, t: T, h: H, deckel: LID, ecke: R} = LAPTOP3D;
const SCHIRM_W = W - 0.1;
const SCHIRM_H = SCHIRM_W / (3024 / 1964);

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
  const g = new THREE.ShapeGeometry(rund(w, h, r), 24);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  }
  return g;
};
/** Platte in der XY-Ebene, z von 0 bis `tiefe`. */
const platte = (w: number, h: number, r: number, tiefe: number, fase: number) => {
  const g = new THREE.ExtrudeGeometry(rund(w - 2 * fase, h - 2 * fase, r - fase), {depth: tiefe - 2 * fase, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelSegments: 4, curveSegments: 24});
  g.translate(0, 0, fase);
  return g;
};

const REIHEN = [14, 14, 14, 13, 12, 10] as const;

/** `auf`: 0 = zugeklappt, 1 = offen. `hell`: Helligkeit des Bildschirms 0…1. */
export const MacBook: React.FC<{readonly tex: THREE.Texture | null; readonly auf: number; readonly hell?: number}> = ({tex, auf, hell = 1}) => {
  const g = useMemo(
    () => ({
      unten: platte(W, T, R, H, 0.014).rotateX(-Math.PI / 2),
      deckel: platte(W, T, R, LID, 0.012).translate(0, T / 2, -LID),
      glas: flaeche(W - 0.024, T - 0.024, R - 0.012),
      schirm: flaeche(SCHIRM_W, SCHIRM_H, 0.03),
      kerbe: new THREE.ShapeGeometry(rund(0.34, 0.07, 0.025), 8),
      feld: flaeche(2.78, 1.08, 0.03),
      taste: platte(0.165, 0.165, 0.025, 0.014, 0.005),
      lang: platte(0.95, 0.165, 0.025, 0.014, 0.005),
      pad: flaeche(1.3, 0.8, 0.045),
    }),
    [],
  );
  const alu = <meshPhysicalMaterial color={M.alu} metalness={0.72} roughness={0.46} clearcoat={0.2} clearcoatRoughness={0.5} />;
  const tasten: React.ReactNode[] = [];
  REIHEN.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const leer = r === 5 && i === 4;
      const x = r === 5 ? (i < 4 ? -1.235 + i * 0.19 : i === 4 ? 0 : 0.67 + (i - 5) * 0.19 - 0.095) : -((n - 1) * 0.19) / 2 + i * 0.19;
      tasten.push(
        <mesh key={`${r}-${i}`} geometry={leer ? g.lang : g.taste} position={[x - (leer ? 0.09 : 0), H + 0.002, -0.86 + r * 0.19]} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color={M.taste} roughness={0.62} />
        </mesh>,
      );
    }
  });
  return (
    <group>
      <mesh geometry={g.unten} castShadow receiveShadow>
        {alu}
      </mesh>
      <mesh geometry={g.feld} position={[0, H + 0.001, -0.385]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={M.feld} roughness={0.8} />
      </mesh>
      {tasten}
      <mesh geometry={g.pad} position={[0, H + 0.001, 0.62]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshPhysicalMaterial color={M.alu} metalness={0.72} roughness={0.4} clearcoat={0.3} clearcoatRoughness={0.3} />
      </mesh>

      {/* Deckel: dreht sich am hinteren Rand */}
      <group position={[0, H + 0.004, -T / 2 + 0.012]} rotation={[Math.PI / 2 - auf * M.winkel, 0, 0]}>
        <mesh geometry={g.deckel} castShadow>
          {alu}
        </mesh>
        <mesh geometry={g.glas} position={[0, T / 2, 0.0008]}>
          <meshPhysicalMaterial color="#030304" roughness={0.14} clearcoat={1} clearcoatRoughness={0.04} />
        </mesh>
        <mesh geometry={g.schirm} position={[0, T / 2 + 0.012, 0.0016]}>
          <meshBasicMaterial key={tex ? tex.uuid : 'aus'} map={tex} color={new THREE.Color(hell, hell, hell)} toneMapped={false} />
        </mesh>
        <mesh geometry={g.kerbe} position={[0, T / 2 + 0.012 + SCHIRM_H / 2 - 0.03, 0.0022]}>
          <meshBasicMaterial color="#030304" />
        </mesh>
        <mesh geometry={g.glas} position={[0, T / 2, 0.003]}>
          <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.04} transparent opacity={M.spiegel} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};

/** Fotoabzug als dünne Karte mit glänzender Oberfläche. Breite 1, Höhe nach Seitenverhältnis. */
export const Karte3D: React.FC<{readonly tex: THREE.Texture | null; readonly hoehe: number}> = ({tex, hoehe}) => {
  const g = useMemo(() => ({rumpf: platte(1, hoehe, 0.045, 0.022, 0.006).translate(0, 0, -0.022), bild: flaeche(0.955, hoehe - 0.045, 0.03)}), [hoehe]);
  return (
    <group>
      <mesh geometry={g.rumpf} castShadow>
        <meshPhysicalMaterial color="#F6F6F4" roughness={0.4} clearcoat={0.6} />
      </mesh>
      <mesh geometry={g.bild} position={[0, 0, 0.0012]}>
        <meshBasicMaterial key={tex ? tex.uuid : 'leer'} map={tex} toneMapped={false} />
      </mesh>
      <mesh geometry={g.bild} position={[0, 0, 0.002]}>
        <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.05} transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh geometry={g.bild} position={[0, 0, -0.0232]} rotation={[0, Math.PI, 0]}>
        <meshBasicMaterial key={tex ? tex.uuid : 'leer'} map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};
