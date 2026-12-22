import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {REEL} from '../../tokens/foav-motion-tokens';

/**
 * Laptop als 3D-Körper in echten Proportionen (312,6 × 221,2 × 15,5 mm → Breite 3,126 Einheiten, also 1 Einheit = 10 cm):
 * gerundetes Aluminiumgehäuse mit feinem Korn, deutsche Tastatur mit Beschriftung, Lautsprecher, Trackpad mit Fuge, Scharnier,
 * dünner Deckel mit schwarzem Glas. Der Bildschirm leuchtet auf Tasten und Handballenauflage.
 * Kein Herstellerlogo.
 */
const M = REEL.geraete.laptop;
export const LAPTOP3D = {w: 3.126, t: 2.212, h: 0.105, deckel: 0.042, ecke: 0.125} as const;
const {w: W, t: T, h: H, deckel: LID, ecke: R} = LAPTOP3D;
/** Höhe des Deckels: Rand oben 6 mm, unten 13 mm wie beim echten Gerät. */
const LH = 2.16;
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

/** Körper aus gestapelten Rundrechtecken: Profil = [Einzug, Höhe] von unten nach oben. Ergibt echte, weich gerundete Kanten. */
const koerper = (w: number, h: number, r: number, profil: readonly (readonly [number, number])[]) => {
  const ECK = 20;
  const ring = (d: number) => {
    const pts: [number, number][] = [];
    const rr = Math.max(0.004, r - d);
    ([[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]] as const).forEach(([sx, sy, q]) => {
      for (let i = 0; i <= ECK; i++) {
        const a = ((q + i / ECK) * Math.PI) / 2;
        pts.push([sx * (w / 2 - d - rr) + Math.cos(a) * rr, sy * (h / 2 - d - rr) + Math.sin(a) * rr]);
      }
    });
    return pts;
  };
  const n = (ECK + 1) * 4;
  const pos: number[] = [];
  const idx: number[] = [];
  profil.forEach(([d, y]) => ring(d).forEach(([x, z]) => pos.push(x, y, -z)));
  for (let k = 0; k < profil.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const a = k * n + i;
      const b = k * n + ((i + 1) % n);
      idx.push(a, b, a + n, b, b + n, a + n);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const bogen = (r: number, von: number, bis: number, mitteD: number, mitteY: number, n = 8) => Array.from({length: n + 1}, (_, i) => {
  const a = von + ((bis - von) * i) / n;
  return [mitteD - Math.cos(a) * r, mitteY + Math.sin(a) * r] as const;
});
const HALB = Math.PI / 2;

/** Deutsche Tastatur, Breiten in Tasteneinheiten (Reihe = 14,5 Einheiten). */
type Taste = readonly [string, number];
const T1 = (z: string): Taste[] => [...z].map((b) => [b, 1] as const);
const TASTEN: readonly (readonly Taste[])[] = [
  [['esc', 1.5], ...Array.from({length: 12}, (_, i) => [`F${i + 1}`, 1] as const), ['', 1]],
  [...T1('^1234567890ß´'), ['←', 1.5]],
  [['tab', 1.75], ...T1('QWERTZUIOPÜ+')],
  [['caps', 1.75], ...T1('ASDFGHJKLÖÄ#')],
  [['shift', 1.25], ...T1('<YXCVBNM,.-'), ['shift', 2.25]],
  [['fn', 1], ['ctrl', 1], ['alt', 1], ['cmd', 1.25], ['', 5], ['cmd', 1.25], ['alt', 1]],
];
const EIN = 0.19;
const LUECKE = 0.024;
const TB = 14.5 * EIN;
const TH = 6 * EIN;
const TZ = -0.36;
const HUB = 0.013;
type Platz = {readonly t: string; readonly x: number; readonly z: number; readonly w: number; readonly h: number};
const PLAETZE: readonly Platz[] = (() => {
  const l: Platz[] = [];
  TASTEN.forEach((reihe, r) => {
    let x = 0;
    reihe.forEach(([t, b]) => {
      l.push({t, x: x * EIN, z: r * EIN, w: b * EIN - LUECKE, h: EIN - LUECKE});
      x += b;
    });
  });
  l.push({t: 'enter', x: 13.75 * EIN, z: 2 * EIN, w: 0.75 * EIN - LUECKE, h: 2 * EIN - LUECKE});
  const hh = (EIN - LUECKE) / 2 - 0.004;
  const y2 = 5 * EIN + hh + 0.008;
  l.push({t: '◂', x: 11.5 * EIN, z: y2, w: EIN - LUECKE, h: hh}, {t: '▴', x: 12.5 * EIN, z: 5 * EIN, w: EIN - LUECKE, h: hh}, {t: '▾', x: 12.5 * EIN, z: y2, w: EIN - LUECKE, h: hh}, {t: '▸', x: 13.5 * EIN, z: y2, w: EIN - LUECKE, h: hh});
  return l;
})();

const leinwand = (w: number, h: number, malen: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  malen(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};
/** Beschriftung aller Tasten auf einer durchsichtigen Folie knapp über den Tasten. */
const beschriftung = () => {
  const k = 700;
  return leinwand(Math.round(TB * k), Math.round(TH * k), (c) => {
    c.fillStyle = 'rgba(238,240,245,0.92)';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    PLAETZE.forEach((p) => {
      const mx = (p.x + LUECKE / 2 + p.w / 2) * k;
      const mz = (p.z + LUECKE / 2 + p.h / 2) * k;
      if ('◂▴▾▸'.includes(p.t) && p.t) {
        const d = {'◂': Math.PI, '▴': -HALB, '▾': HALB, '▸': 0}[p.t as '◂'];
        c.save();
        c.translate(mx, mz);
        c.rotate(d);
        c.beginPath();
        c.moveTo(11, 0);
        c.lineTo(-8, -10);
        c.lineTo(-8, 10);
        c.fill();
        c.restore();
      } else if (p.t.length > 1) {
        const f = /^F\d/.test(p.t);
        c.font = `500 ${f ? 24 : 25}px Geist`;
        const links = ['esc', 'tab', 'caps'].includes(p.t) || (p.t === 'shift' && p.x < 1);
        c.textAlign = links ? 'left' : 'center';
        c.fillText(p.t, links ? (p.x + LUECKE / 2) * k + 18 : mx, f ? mz : mz + (links ? 30 : 26));
        c.textAlign = 'center';
      } else {
        c.font = `500 46px Geist`;
        c.fillText(p.t, mx, mz + 2);
      }
    });
    // Rahmen des Fingerabdruck-Sensors
    c.strokeStyle = 'rgba(150,154,164,0.5)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc((13.5 * EIN + EIN / 2) * k, (EIN / 2) * k, 40, 0, Math.PI * 2);
    c.stroke();
  });
};
/** Lautsprecher: feines Lochraster. */
const lochraster = () => leinwand(120, 1140, (c) => {
  c.fillStyle = 'rgba(12,12,15,0.9)';
  for (let y = 0; y < 95; y++) {
    for (let x = 0; x < 9; x++) {
      c.beginPath();
      c.arc(9 + x * 12.6 + (y % 2 ? 6.3 : 0), 6 + y * 12, 2.9, 0, Math.PI * 2);
      c.fill();
    }
  }
});
/** Feines Korn des gestrahlten Aluminiums. */
const korn = () => {
  const n = 512;
  const t = leinwand(n, n, (c) => {
    const d = c.createImageData(n, n);
    let z = 1234567;
    for (let i = 0; i < n * n; i++) {
      z = (z * 16807) % 2147483647;
      const v = 214 + (z % 42);
      d.data.set([v, v, v, 255], i * 4);
    }
    c.putImageData(d, 0, 0);
  });
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
};
/** Weicher Schatten direkt unter dem Gerät. */
const kontakt = () => leinwand(512, 384, (c) => {
  c.filter = 'blur(26px)';
  c.fillStyle = 'rgba(20,2,26,0.95)';
  c.beginPath();
  c.roundRect(76, 76, 360, 232, 20);
  c.fill();
});
/** Ebene UV aus x/z, damit das Korn auf Kanten und Flächen gleich fein ist. */
const mitUv = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i);
    uv[i * 2 + 1] = p.getZ(i) + p.getY(i);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
};

/** `auf`: 0 = zugeklappt, 1 = offen. `hell`: Helligkeit des Bildschirms 0…1. */
export const MacBook: React.FC<{readonly tex: THREE.Texture | null; readonly auf: number; readonly hell?: number; readonly schein?: string}> = ({tex, auf, hell = 1, schein = '#FFF3EA'}) => {
  const g = useMemo(() => {
    RectAreaLightUniformsLib.init();
    const tasten = mergeGeometries(
      PLAETZE.map((p) => {
        const r = 0.02;
        const k = koerper(p.w, p.h, r, [[0, 0], [0, HUB - 0.005], [0.0015, HUB - 0.0015], [0.005, HUB]]);
        const d = new THREE.ShapeGeometry(rund(p.w - 0.01, p.h - 0.01, r - 0.005), 6).rotateX(-HALB).translate(0, HUB, 0);
        d.deleteAttribute('uv');
        return mergeGeometries([k, d]).translate(-TB / 2 + p.x + LUECKE / 2 + p.w / 2, 0, -TH / 2 + p.z + LUECKE / 2 + p.h / 2);
      }),
    );
    return {
      unten: mitUv(koerper(W, T, R, [...bogen(0.07, -HALB, 0, 0.07, 0.07, 12), ...bogen(0.007, 0, HALB, 0.007, H - 0.007, 5)])),
      deck: mitUv(new THREE.ShapeGeometry(rund(W - 0.014, T - 0.014, R - 0.007), 24).rotateX(-HALB)),
      boden: new THREE.ShapeGeometry(rund(W - 0.14, T - 0.14, 0.05), 12).rotateX(HALB),
      deckel: mitUv(koerper(W, LH, R, [...bogen(0.03, -HALB, 0, 0.03, 0.03, 8), [0, LID - 0.006], ...bogen(0.005, 0, HALB, 0.005, LID - 0.005, 4)])).rotateX(HALB).translate(0, LH / 2, -LID),
      ruecken: mitUv(new THREE.ShapeGeometry(rund(W - 0.06, LH - 0.06, R - 0.03), 24)),
      glas: flaeche(W - 0.012, LH - 0.012, R - 0.006),
      schirm: flaeche(SCHIRM_W, SCHIRM_H, 0.035),
      kerbe: new THREE.ShapeGeometry(rund(0.3, 0.075, 0.02), 12),
      wanne: new THREE.ShapeGeometry(rund(TB + 0.022, TH + 0.022, 0.034), 12).rotateX(-HALB),
      tasten,
      pad: new THREE.ShapeGeometry(rund(1.3, 0.79, 0.05), 16).rotateX(-HALB),
      fuge: new THREE.ShapeGeometry(rund(1.311, 0.801, 0.055), 16).rotateX(-HALB),
      scharnier: new THREE.CylinderGeometry(0.03, 0.03, 2.62, 24).rotateZ(HALB),
      mulde: new THREE.ShapeGeometry(rund(0.44, 0.03, 0.0149), 12),
      schrift: beschriftung(),
      loch: lochraster(),
      korn: korn(),
      kontakt: kontakt(),
    };
  }, []);
  const alu = <meshPhysicalMaterial color={M.alu} metalness={1} roughness={0.4} roughnessMap={g.korn} bumpMap={g.korn} bumpScale={0.12} envMapIntensity={1.35} />;
  return (
    <group>
      <mesh position={[0, 0.004, 0.02]} rotation={[-HALB, 0, 0]} renderOrder={-1}>
        <planeGeometry args={[W * 1.424, T * 1.655]} />
        <meshBasicMaterial map={g.kontakt} transparent opacity={0.72} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={g.unten} castShadow receiveShadow>
        {alu}
      </mesh>
      <mesh geometry={g.boden} position={[0, 0.0005, 0]}>
        <meshStandardMaterial color="#1A1A1D" roughness={0.8} />
      </mesh>
      <mesh geometry={g.deck} position={[0, H, 0]} receiveShadow>
        {alu}
      </mesh>
      {/* Griffmulde vorn */}
      <mesh geometry={g.mulde} position={[0, H - 0.013, T / 2 + 0.0008]}>
        <meshStandardMaterial color="#3A3B40" metalness={0.8} roughness={0.5} />
      </mesh>
      {/* Tastenfeld: schwarze Wanne, einzelne Tasten, Beschriftung */}
      <mesh geometry={g.wanne} position={[0, H + 0.0012, TZ]}>
        <meshPhysicalMaterial color="#040405" roughness={0.95} envMapIntensity={0.12} specularIntensity={0.1} />
      </mesh>
      <mesh geometry={g.tasten} position={[0, H + 0.0016, TZ]}>
        <meshPhysicalMaterial color={M.taste} roughness={0.72} envMapIntensity={0.3} specularIntensity={0.3} />
      </mesh>
      <mesh position={[0, H + 0.0016 + HUB + 0.0008, TZ]} rotation={[-HALB, 0, 0]}>
        <planeGeometry args={[TB, TH]} />
        <meshBasicMaterial map={g.schrift} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W / 2 - 0.09), H + 0.0012, TZ]} rotation={[-HALB, 0, 0]}>
          <planeGeometry args={[0.105, TH - 0.06]} />
          <meshBasicMaterial map={g.loch} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <mesh geometry={g.fuge} position={[0, H + 0.0008, 0.665]}>
        <meshStandardMaterial color="#4A4B51" metalness={0.6} roughness={0.6} />
      </mesh>
      <mesh geometry={g.pad} position={[0, H + 0.0016, 0.665]} receiveShadow>
        <meshPhysicalMaterial color={M.alu} metalness={0.95} roughness={0.33} envMapIntensity={1.3} />
      </mesh>
      <mesh geometry={g.scharnier} position={[0, H + 0.004, -T / 2 + 0.03]}>
        <meshStandardMaterial color="#0B0B0D" roughness={0.45} metalness={0.4} />
      </mesh>

      {/* Deckel: dreht sich am hinteren Rand */}
      <group position={[0, H + 0.004, -T / 2 + 0.012]} rotation={[Math.PI / 2 - auf * M.winkel, 0, 0]}>
        <mesh geometry={g.deckel}>
          {alu}
        </mesh>
        <mesh geometry={g.ruecken} position={[0, LH / 2, -LID]} rotation={[0, Math.PI, 0]}>
          {alu}
        </mesh>
        <mesh geometry={g.glas} position={[0, LH / 2, 0.0008]}>
          <meshPhysicalMaterial color="#020203" roughness={0.22} envMapIntensity={0.28} specularIntensity={0.5} />
        </mesh>
        <mesh geometry={g.schirm} position={[0, T / 2 + 0.012, 0.0016]}>
          <meshBasicMaterial key={tex ? tex.uuid : 'aus'} map={tex} color={new THREE.Color(hell, hell, hell)} toneMapped={false} />
        </mesh>
        <mesh geometry={g.kerbe} position={[0, T / 2 + 0.012 + SCHIRM_H / 2 - 0.028, 0.0022]}>
          <meshBasicMaterial color="#020203" />
        </mesh>
        <mesh position={[0, T / 2 + 0.012 + SCHIRM_H / 2 - 0.022, 0.0026]}>
          <circleGeometry args={[0.011, 24]} />
          <meshBasicMaterial color="#141A2E" />
        </mesh>
        <mesh geometry={g.glas} position={[0, LH / 2, 0.003]}>
          <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.06} transparent opacity={M.spiegel} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {/* Licht des Bildschirms auf Tasten und Handballenauflage */}
        {hell > 0.01 && auf > 0.3 ? <rectAreaLight args={[schein, 1.5 * hell, SCHIRM_W, SCHIRM_H]} position={[0, T / 2, 0.01]} rotation={[0, Math.PI, 0]} /> : null}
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
