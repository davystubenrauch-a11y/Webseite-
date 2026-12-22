import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {CANVAS, COLOR, EASE, MOTION, MREND, SPIEL, TYPE, withAlpha} from '../tokens/foav-motion-tokens';
import {Fokus, Foto, Leuchtrand, Riese, Tippen, Verlauf, Zeiger, ab, an, bahn, drift, farbe, glas, io, mix, nr} from './motion/bausteine';
import {ramp} from './raum/rampe';

/** Motion-Reihe 2: Rendering. Inserate werden weggewischt → Grundriss wächst in 3D → Raum richtet sich ein → Skizze/Regler → Sonnenbogen → Bildergang → Schluss. */
const {width: W, height: H} = CANVAS;
const T = MREND;
const M = W / 2;
const D = COLOR.obsidian;
const L = COLOR.studioWhite;
const APRIKOSE = SPIEL[3];
const TAG = [APRIKOSE, T.sand, L, APRIKOSE];
const WALD = [MOTION.wald, T.ton, SPIEL[0], MOTION.wald];
const WARM = [T.ton, L, APRIKOSE, T.sand, T.ton];
const schrift: React.CSSProperties = {fontFamily: TYPE.family, letterSpacing: '-0.03em'};
const kreis = (p: number, x = '50%', y = '50%'): React.CSSProperties => ({clipPath: `circle(${p * 1250}px at ${x} ${y})`});

/* 1. Inserate, eins nach dem anderen weggewischt */
const INSERATE = [['photos/wohnung-vorher-licht.jpg', 'Altbau, 3 Zimmer'], ['photos/cafe-vorher.png', 'Laden zur Miete'], ['photos/neubau/grundstueck.jpg', 'Grundstück'], ['photos/wohnung-vorher.png', 'Wohnung, leer']] as const;
const Stapel: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.stapel;
  const vorn = S.wisch.reduce((a, w) => a + ramp(f, w, w + 26, 0, 1, EASE.out), 0);
  const weg = ab(f, S.weg[0], 26);
  const wisch = S.wisch.reduce((a, w) => a + io(f, [w - 14, w + 8]) * (f < w + 9 ? 1 : 0), 0);
  const gerade = S.wisch.findIndex((w) => f >= w - 16 && f < w + 10);
  return (
    <AbsoluteFill style={{perspective: 1500}}>
      {INSERATE.map(([src, titel], i) => {
        const raus = i < S.wisch.length ? ramp(f, S.wisch[i] - 10, S.wisch[i] + 22, 0, 1, EASE.inOut) : weg;
        const seite = i % 2 ? 1 : -1;
        const tief = Math.max(0, i - vorn);
        if (raus >= 1) return null;
        return (
          <div key={i} style={{...schrift, zIndex: 10 - i, position: 'absolute', left: M - 390, top: 760, width: 780, height: 900, borderRadius: 60, overflow: 'hidden', backgroundColor: L, boxShadow: `0 60px 130px ${withAlpha(T.ton, 0.35)}`, transform: `translate3d(${raus * seite * 1300}px, ${tief * -58 + raus * 60}px, ${-tief * 170}px) rotateZ(${raus * seite * 26 + (i ? 0 : 2.5 * Math.sin(f / 26))}deg) rotateY(${raus * seite * -30}deg)`, filter: tief > 0.05 ? `brightness(${1 - tief * 0.06})` : undefined}}>
            <div style={{position: 'absolute', left: 24, right: 24, top: 24, height: 680, borderRadius: 42, overflow: 'hidden'}}><Foto src={src} ort="50% 62%" s={1.04 + 0.05 * Math.sin((f + 40 * i) / 50)} /></div>
            <div style={{position: 'absolute', left: 50, top: 736, fontSize: 60, fontWeight: 650, color: D}}>{titel}</div>
            <div style={{position: 'absolute', left: 50, top: 822, width: 330, height: 26, borderRadius: 13, backgroundColor: withAlpha(COLOR.mutedGray, 0.25)}} />
          </div>
        );
      })}
      {gerade >= 0 ? <div style={{position: 'absolute', zIndex: 20, left: M - 60 + (gerade % 2 ? 1 : -1) * mix(-190, 260, wisch), top: 1330, width: 120, height: 120, borderRadius: 60, ...glas(), opacity: an(f, S.wisch[gerade] - 16, 8) * (1 - ab(f, S.wisch[gerade], 9))}} /> : null}
      <Fokus f={f} at={-24} out={S.satz - 10} stufe={3} zeilen={['Leere Räume?']} size={150} y={500} farbe={D} weight={700} />
      <Fokus f={f} at={S.satz} out={S.weg[0] - 6} zeilen={['Weitergewischt.']} size={150} y={500} farbe={T.ton} weight={700} />
    </AbsoluteFill>
  );
};

/* 2. Grundriss: Linien, dann wachsen Wände und Möbel, dann taucht die Kamera hinein */
type Kasten = {readonly x: number; readonly y: number; readonly b: number; readonly t: number; readonly h: number; readonly c: string};
const Quader: React.FC<Kasten & {readonly p: number}> = ({x, y, b, t, h: hoch, c, p}) => {
  const h = Math.max(0.01, hoch * p);
  const seite = (style: React.CSSProperties, hell: number) => <div style={{position: 'absolute', backgroundColor: c, backgroundImage: `linear-gradient(${withAlpha(hell > 0 ? L : D, Math.abs(hell))}, ${withAlpha(hell > 0 ? L : D, Math.abs(hell))})`, ...style}} />;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: b, height: t, transformStyle: 'preserve-3d'}}>
      {seite({left: 0, top: 0, width: b, height: t, transform: `translateZ(${h}px)`}, 0.25)}
      {seite({left: 0, top: t, width: b, height: h, transformOrigin: '0 0', transform: 'rotateX(90deg)'}, -0.06)}
      {seite({left: 0, top: 0, width: b, height: h, transformOrigin: '0 0', transform: 'rotateX(90deg)'}, -0.2)}
      {seite({left: 0, top: 0, width: h, height: t, transformOrigin: '0 0', transform: 'rotateY(-90deg)'}, -0.28)}
      {seite({left: b, top: 0, width: h, height: t, transformOrigin: '0 0', transform: 'rotateY(-90deg)'}, -0.14)}
    </div>
  );
};
const PW = 860;
const PH = 700;
const WAND: readonly (readonly [number, number, number, number])[] = [[0, 0, PW, 16], [0, 0, 16, PH], [PW - 16, 0, 16, PH], [0, PH - 16, 300, 16], [440, PH - 16, PW - 440, 16], [500, 0, 16, 210], [500, 330, 16, 370], [516, 330, 90, 14], [730, 330, 130, 14], [0, 400, 180, 14], [320, 400, 180, 14]];
const MOEBEL: readonly Kasten[] = [
  {x: 40, y: 50, b: 90, t: 270, h: 44, c: APRIKOSE}, {x: 40, y: 50, b: 30, t: 270, h: 84, c: APRIKOSE}, {x: 200, y: 120, b: 130, t: 130, h: 30, c: MREND.holz}, {x: 420, y: 80, b: 50, t: 220, h: 56, c: MREND.holz},
  {x: 600, y: 40, b: 200, t: 210, h: 46, c: SPIEL[0]}, {x: 600, y: 40, b: 200, t: 24, h: 96, c: MREND.holz}, {x: 560, y: 470, b: 130, t: 180, h: 62, c: MREND.holz}, {x: 780, y: 400, b: 50, t: 250, h: 70, c: SPIEL[2]}, {x: 40, y: 560, b: 220, t: 90, h: 64, c: L},
];
const Plan: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.plan;
  const zug = io(f, S.linie);
  const hoch = io(f, S.hoch);
  const kipp = io(f, [S.hoch[0] - 24, S.hoch[1]]);
  const tauch = ramp(f, S.tauch[0], S.tauch[1], 0, 1, EASE.in);
  return (
    <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '50% 42%'}}>
      <div style={{position: 'absolute', left: M - PW / 2, top: 1120 - PH / 2, width: PW, height: PH, transformStyle: 'preserve-3d', transform: `translate3d(${tauch * 330}px, ${mix(0, 30, kipp) + tauch * 60}px, ${mix(-80, 20, kipp) + tauch * 1250}px) rotateX(${mix(0, 54, kipp) - tauch * 14}deg) rotateZ(${mix(0, -34, kipp) + drift(f, S.von, S.tauch[1]) * 22}deg)`}}>
        <div style={{position: 'absolute', inset: 0, backgroundColor: T.sand, opacity: hoch * 0.96, boxShadow: `0 0 120px ${withAlpha(APRIKOSE, 0.5)}`}} />
        <div style={{position: 'absolute', left: 516, top: 344, width: 328, height: 340, backgroundColor: SPIEL[2], opacity: hoch * 0.5}} />
        <svg width={PW} height={PH} style={{position: 'absolute', overflow: 'visible', transform: 'translateZ(1px)', opacity: 1 - hoch * 0.8}}>
          {WAND.map(([x, y, b, t], i) => {
            const quer = b > t;
            const p = ramp(zug, i * 0.05, 0.5 + i * 0.05, 0, 1, EASE.out);
            const l = quer ? b : t;
            return <line key={i} x1={quer ? x : x + 8} y1={quer ? y + 8 : y} x2={quer ? x + l * p : x + 8} y2={quer ? y + 8 : y + l * p} stroke={i % 3 === 1 ? APRIKOSE : L} strokeWidth={9} strokeLinecap="round" opacity={p > 0 ? 1 : 0} style={{filter: `drop-shadow(0 0 14px ${withAlpha(APRIKOSE, 0.8)})`}} />;
          })}
          <path d="M 300 692 A 140 140 0 0 1 440 552 V 692" fill="none" stroke={T.sand} strokeWidth={4} pathLength={1} strokeDasharray={`${io(f, [S.linie[1] - 26, S.linie[1]])} 2`} opacity={f > S.linie[1] - 26 ? 1 : 0} />
          {[[250, -56, '8,60 m'], [-70, 370, '7,00 m']].map(([x, y, t]) => <text key={t} x={x} y={y} fontFamily={TYPE.family} fontSize={34} fill={T.sand} opacity={an(f, S.linie[1] - 20, 20) * (1 - kipp)} transform={t === '7,00 m' ? `rotate(-90 ${x} ${y})` : undefined}>{t}</text>)}
        </svg>
        {hoch > 0 ? WAND.map(([x, y, b, t], i) => <Quader key={i} x={x} y={y} b={b} t={t} h={170} c={T.creme} p={ramp(f, S.hoch[0] + i * 3, S.hoch[0] + 34 + i * 3, 0, 1, EASE.out)} />) : null}
        {MOEBEL.map((m, i) => {
          const p = an(f, S.moebel + i * 5, 34);
          return p > 0 ? <div key={i} style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `translateZ(${(1 - p) * 520}px)`}}><Quader {...m} p={1} /></div> : null;
        })}
      </div>
      <Tippen f={f} at={S.satz1} out={S.satz2 - 12} text="Aus einem Plan" tempo={3} size={132} y={440} farbe={L} weight={650} />
      <Fokus f={f} at={S.satz2} out={S.tauch[0] + 4} zeilen={['wird ein', 'Zuhause.']} size={158} y={450} farbe={L} verlauf={[L, T.sand, APRIKOSE, L]} weight={700} />
    </AbsoluteFill>
  );
};

/* 3. Echter Raum richtet sich ein, Glasmarken zeigen auf die Möbel */
const MARKE = [['Teppich', 540, 1330, 640, 1500], ['Sofa', 190, 1180, 90, 1010], ['Licht', 215, 960, 330, 800]] as const;
const Raum: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.raum;
  const n = Math.round(ramp(f, S.klip[0], S.klip[1], 0, 180, EASE.inOut));
  const weg = io(f, S.weg);
  return (
    <AbsoluteFill style={{overflow: 'hidden', borderRadius: 80 * weg, transform: `translateY(${-weg * H * 1.04}px) scale(${1 - 0.12 * Math.sin(weg * Math.PI)})`}}>
      <Foto src={`studio/klip/wohnung/${nr(n)}.jpg`} s={1.3 - 0.24 * an(f, S.von, 60) + 0.08 * drift(f, S.von, S.weg[1])} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, backgroundImage: `linear-gradient(${withAlpha(D, 0.66)}, ${withAlpha(D, 0)})`}} />
      {MARKE.map(([t, x, y, lx, ly], i) => {
        const p = an(f, S.marken[i], 34) * (1 - ab(f, S.weg[0] - 16 + i * 3, 14));
        const b = 90 + t.length * 27;
        const li = Math.max(65, lx - b / 2);
        return p > 0 ? (
          <React.Fragment key={t}>
            <svg width={W} height={H} style={{position: 'absolute'}}><line x1={x} y1={y} x2={mix(x, li + b / 2, p)} y2={mix(y, ly + 44, p)} stroke={L} strokeWidth={3} /><circle cx={x} cy={y} r={13 * p} fill={APRIKOSE} stroke={L} strokeWidth={5} /><circle cx={x} cy={y} r={13 + 40 * ((f % 50) / 50)} fill="none" stroke={L} strokeWidth={3} opacity={1 - (f % 50) / 50} /></svg>
            <div style={{...schrift, position: 'absolute', left: li, top: ly, width: b, height: 88, borderRadius: 44, ...glas(), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 600, color: D, opacity: p, transform: `scale(${0.6 + 0.4 * p})`}}>{t}</div>
          </React.Fragment>
        ) : null;
      })}
      <Fokus f={f} at={S.satz1} out={S.satz2 - 14} zeilen={['Erst leer.']} size={170} y={430} farbe={L} weight={700} />
      <Fokus f={f} at={S.satz2} out={S.weg[0] - 8} zeilen={['Dann deins.']} size={170} y={430} farbe={L} verlauf={[L, T.sand, APRIKOSE, L]} weight={700} />
    </AbsoluteFill>
  );
};

/* 4. Skizze zeichnet sich, dann zieht der Zeiger den Regler: alt gegen neu */
const K = {x: M - 440, y: 640, b: 880, h: 1130} as const;
const Regler: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.regler;
  const [z1, z2, z3] = S.zug;
  // Stellung der Trennlinie: erst Skizze → alt, dann alt → neu.
  const skizze = io(f, z1);
  const auf = f < z2[0] ? 0 : f < z3[0] ? mix(0, 0.46, io(f, z2)) : mix(0.46, 1, io(f, z3));
  const linie = f < z2[0] - 8 ? skizze : auf;
  const zeichnen = io(f, S.skizze);
  const weg = io(f, S.weg);
  const x = K.b * linie;
  const [zx, zy] = f < z1[0] ? bahn([1150, 1700], [K.x, 1210], io(f, [S.von + 24, z1[0] - 2]), 0.15) : f < z2[0] ? (f < z1[1] + 2 ? [K.x + x, 1210] : bahn([K.x + K.b, 1210], [K.x, 1210], io(f, [z1[1] + 2, z2[0]]), 0.14)) : [K.x + x, 1210];
  return (
    <AbsoluteFill style={{perspective: 1700}}>
      <div style={{position: 'absolute', left: K.x, top: K.y, width: K.b, height: K.h, borderRadius: 56, overflow: 'hidden', boxShadow: `0 60px 130px ${withAlpha(D, 0.4)}`, transform: `translateY(${(1 - an(f, S.von, 46)) * 1500}px) rotateX(${(1 - an(f, S.von, 60)) * -40}deg) rotateY(${6 * Math.sin((f - S.von) / 46)}deg) scale(${mix(1, 0.4, weg)}) `, opacity: 1 - ab(f, S.weg[0] + 8, 18), backgroundColor: D}}>
        <AbsoluteFill style={{clipPath: `inset(0 0 ${(1 - zeichnen) * 100}% 0)`}}><Foto src="photos/cafe-entwurf.png" ort="50% 70%" s={1.04} /></AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: zeichnen * K.h - 5, height: 5, backgroundColor: APRIKOSE, boxShadow: `0 0 40px 12px ${withAlpha(APRIKOSE, 0.6)}`, opacity: zeichnen > 0 && zeichnen < 1 ? 1 : 0}} />
        <AbsoluteFill style={{clipPath: `inset(0 ${(1 - skizze) * 100}% 0 0)`}}><Foto src="photos/cafe-vorher.png" ort="50% 70%" s={1.04} /></AbsoluteFill>
        <AbsoluteFill style={{clipPath: `inset(0 ${(1 - auf) * 100}% 0 0)`}}><Foto src="photos/cafe-nachher.png" ort="50% 70%" s={1.04} /></AbsoluteFill>
        <div style={{position: 'absolute', left: x - 4, top: 0, width: 8, height: K.h, backgroundColor: L, opacity: linie > 0.002 && linie < 0.998 ? 1 : 0}} />
      </div>
      <div style={{position: 'absolute', left: K.x + x - 60, top: 1150, width: 120, height: 120, borderRadius: 60, ...glas(), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: an(f, z1[0] - 16, 14) * (1 - ab(f, S.weg[0] - 6, 12))}}>
        <svg width={64} height={40} viewBox="0 0 32 20" fill="none" stroke={D} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M9 3 L3 10 L9 17 M23 3 L29 10 L23 17" /></svg>
      </div>
      <Zeiger f={f} x={zx + 18} y={zy + 20} klicks={[z1[0], z2[0], z3[0]]} o={an(f, S.von + 24, 10) * (1 - ab(f, S.weg[0] - 8, 12))} />
      <Fokus f={f} at={S.satz1} out={S.satz2 - 14} zeilen={['Erst Strich.']} size={154} y={430} farbe={D} weight={700} />
      <Fokus f={f} at={S.satz2} out={S.satz3 - 14} zeilen={['Dann Raum.']} size={154} y={430} farbe={D} weight={700} />
      <Fokus f={f} at={S.satz3} out={S.weg[0] - 4} zeilen={['Dann Gäste.']} size={154} y={430} farbe={T.ton} weight={700} />
    </AbsoluteFill>
  );
};

/* 5. Sonnenbogen: Grundstück → Haus → Abend → Nacht, die Sonne wandert mit */
const HIMMELSFARBE = [T.sand, APRIKOSE, T.ton, MOTION.blau];
const Haus: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.haus;
  const bau = io(f, S.bau);
  const s1 = io(f, S.sonne[0]);
  const s2 = io(f, S.sonne[1]);
  const tag = 0.12 + 0.2 * bau + 0.3 * s1 + 0.3 * s2;
  const winkel = Math.PI * (1 - tag);
  const r = 400;
  const [sx, sy] = [M + Math.cos(winkel) * r, 800 - Math.sin(winkel) * 250];
  const weg = ab(f, S.weg[0], 24);
  const da = an(f, S.von + 4, 50);
  const bild = (src: string, p: number, art: number) => p > 0 ? <AbsoluteFill style={{clipPath: art === 0 ? `inset(${(1 - p) * 100}% 0 0 0)` : `circle(${p * 1200}px at ${sx - 60}px -40px)`}}><Foto src={`photos/neubau/${src}.jpg`} ort="56% 50%" s={1.04 + 0.1 * drift(f, S.von, S.weg[1])} /></AbsoluteFill> : null;
  return (
    <AbsoluteFill style={{backgroundColor: farbe(bau * 0.6 + s1 * 1.2 + s2 * 1.2, HIMMELSFARBE), perspective: 1500}}>
      <div style={{position: 'absolute', left: sx - 500, top: sy - 500, width: 1000, height: 1000, backgroundImage: `radial-gradient(closest-side, ${withAlpha(L, 0.6)}, ${withAlpha(L, 0)})`, opacity: 1 - 0.65 * s2}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d={`M ${M - r} 800 A ${r} 250 0 0 1 ${M + r} 800`} fill="none" stroke={withAlpha(s2 > 0.5 ? L : D, 0.25)} strokeWidth={5} strokeDasharray="2 20" strokeLinecap="round" />
        <path d={`M ${M - r} 800 A ${r} 250 0 0 1 ${M + r} 800`} fill="none" stroke={L} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${tag} 2`} opacity={da} />
      </svg>
      <div style={{position: 'absolute', left: sx - 55, top: sy - 55, width: 110, height: 110, borderRadius: 55, backgroundColor: L, overflow: 'hidden', boxShadow: `0 0 70px ${withAlpha(L, 0.9)}`, transform: `scale(${da * (1 - weg)})`}}>
        <div style={{position: 'absolute', left: mix(120, 30, s2), top: -8, width: 110, height: 110, borderRadius: 55, backgroundColor: MOTION.blau}} />
      </div>
      <div style={{position: 'absolute', left: M - 470, top: 860, width: 940, height: 860, borderRadius: 60, overflow: 'hidden', transform: `translateY(${(1 - da) * 1100}px) rotateX(${(1 - da) * -50 + 4 * Math.sin(f / 40)}deg) rotateY(${7 * Math.sin(f / 52)}deg) scale(${1 + weg * 1.6})`, opacity: 1 - ab(f, S.weg[0] + 10, 16), boxShadow: `0 70px 140px ${withAlpha(D, 0.4)}`}}>
        <Foto src="photos/neubau/grundstueck.jpg" ort="56% 50%" s={1.04 + 0.1 * drift(f, S.von, S.weg[1])} />
        {bild('tag', bau, 0)}
        {bild('abend', s1, 1)}
        {bild('nacht', s2, 1)}
      </div>
      <Fokus f={f} at={S.satz} out={S.worte[0] - 12} zeilen={['Heute Wiese.']} size={150} y={410} farbe={D} weight={700} />
      <Fokus f={f} at={S.worte[0]} out={S.worte[1] - 12} zeilen={['Morgen Haus.']} size={150} y={410} farbe={D} weight={700} />
      <Fokus f={f} at={S.worte[1]} out={S.worte[2] - 12} zeilen={['Am Abend.']} size={150} y={410} farbe={L} weight={700} />
      <Fokus f={f} at={S.worte[2]} out={S.weg[0] - 2} zeilen={['Bei Nacht.']} size={150} y={410} farbe={L} weight={700} />
    </AbsoluteFill>
  );
};

/* 6. Kamerafahrt durch einen Gang voller Bilder */
const GANG = ['photos/neubau/nacht.jpg', 'photos/wohnung-nachher-licht.jpg', 'photos/ring/bad.jpg', 'photos/cafe-nachher.png', 'photos/neubau/tag.jpg', 'photos/ring/cafe-2.jpg', 'photos/neubau/abend.jpg', 'photos/ring/haus-alt.jpg'];
const Gang: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.gang;
  const z = ramp(f, S.flug[0], S.flug[1], 100, 5600, EASE.drift);
  return (
    <AbsoluteFill style={{perspective: 1000, perspectiveOrigin: `${50 + 5 * Math.sin(f / 40)}% 50%`}}>
      <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateZ(${5 * Math.sin(f / 60)}deg)`}}>
        {Array.from({length: 26}, (_, i) => {
          const seite = i % 2 ? 1 : -1;
          const reihe = Math.floor(i / 2);
          const tz = -reihe * 520 + z - 900;
          if (tz > 880 || tz < -5200) return null;
          const nah = ramp(tz, -4600, -2600, 0, 1, EASE.drift) * (1 - ramp(tz, 560, 860, 0, 1, EASE.inOut));
          const hoch = [-560, 60, 600][(reihe + (seite > 0 ? 1 : 0)) % 3];
          return (
            <div key={i} style={{position: 'absolute', left: M - 340, top: H / 2 - 260 + hoch, width: 680, height: 520, borderRadius: 30, overflow: 'hidden', opacity: nah, transform: `translate3d(${seite * 700}px, 0, ${tz}px) rotateY(${seite * -52}deg)`, boxShadow: `0 0 90px ${withAlpha(APRIKOSE, 0.28)}`}}><Foto src={GANG[(reihe * 3 + (seite > 0 ? 4 : 0)) % GANG.length]} /></div>
          );
        })}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 560, width: W, height: 800, backgroundImage: `radial-gradient(closest-side, ${withAlpha(D, 0.86)} 30%, ${withAlpha(D, 0)})`, opacity: an(f, S.satz1 - 10, 24) * (1 - ab(f, S.riese[0], 24))}} />
      <Fokus f={f} at={S.satz1} out={S.satz2 - 14} zeilen={['Gibt es', 'noch nicht.']} size={170} y={930} farbe={L} weight={700} />
      <Fokus f={f} at={S.satz2} out={S.riese[0] + 2} zeilen={['Sieht man', 'trotzdem.']} size={170} y={930} farbe={L} weight={700} />
      <Riese f={f} wort="Schau." at={S.riese[0]} bis={S.riese[1]} size={880} y={940} verlauf={[L, T.sand, APRIKOSE, T.ton, L]} />
    </AbsoluteFill>
  );
};

/* 7. Schluss: ein Handyfoto wird zum Bild, dann liegt wieder das Inserat da, nur eingerichtet */
const Ende: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.ende;
  const da = io(f, S.foto);
  const dreh = io(f, [S.satz2 - 4, S.satz2 + 40]);
  const weg = io(f, [S.marke - 26, S.marke + 4]);
  const karte = (hinten: boolean) => (
    <div style={{position: 'absolute', inset: 0, borderRadius: 60, overflow: 'hidden', backfaceVisibility: 'hidden', transform: hinten ? 'rotateY(180deg)' : undefined, backgroundColor: L}}>
      <div style={{position: 'absolute', left: 24, right: 24, top: 24, bottom: 24, borderRadius: 42, overflow: 'hidden'}}><Foto src={hinten ? 'photos/wohnung-nachher-licht.jpg' : 'photos/wohnung-vorher-licht.jpg'} ort="50% 64%" s={1.05 + 0.08 * drift(f, S.von, S.marke)} /></div>
    </div>
  );
  return (
    <AbsoluteFill style={{perspective: 1600}}>
      <div style={{position: 'absolute', left: M - 390, top: 760, width: 780, height: 900, transformStyle: 'preserve-3d', transform: `translateY(${(1 - da) * 1400}px) scale(${Math.max(0.001, 1 - weg)}) rotateY(${dreh * 180}deg) rotateZ(${(1 - da) * -20 + 2 * Math.sin(f / 30)}deg)`}}>
        {karte(false)}{karte(true)}
        <div style={{position: 'absolute', inset: 0}}><Leuchtrand id="ende" w={780} h={900} r={60} zug={dreh} lauf={f / 90} farben={WARM} dick={4} /></div>
      </div>
      <Tippen f={f} at={S.satz1} out={S.satz2 - 12} text="Schick ein Foto." tempo={3.4} size={140} y={500} farbe={D} weight={700} />
      <Fokus f={f} at={S.satz2} out={S.marke - 22} zeilen={['Zeig, was', 'draus wird.']} size={160} y={490} farbe={T.ton} weight={700} />
      <Fokus f={f} at={S.marke} out={S.zurueck[0] - 6} zeilen={['FOAV']} size={250} y={860} farbe={D} verlauf={[D, T.ton, APRIKOSE, D]} weight={750} />
      {f >= S.zurueck[0] ? <AbsoluteFill style={{transform: `translateY(${(1 - an(f, S.zurueck[0], 50)) * 1300}px)`}}><Stapel f={f - T.frames} /></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

export const MotionRendering: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  const E = T.ende;
  return (
    <AbsoluteFill style={{backgroundColor: T.creme, overflow: 'hidden'}}>
      {f < T.plan.von + 26 ? <><Verlauf f={f} farben={TAG} grund={T.creme} kraft={0.6} /><Stapel f={f} /></> : null}
      {f >= T.plan.von && f < T.raum.von + 26 ? <AbsoluteFill style={kreis(io(f, [T.plan.von, T.plan.von + 26]), '50%', '62%')}><Verlauf f={f} farben={WALD} grund={D} kraft={0.7} takt={1} /><Plan f={f} /></AbsoluteFill> : null}
      {f >= T.regler.von - 12 && f < T.haus.von + 26 ? <><Verlauf f={f} farben={[T.sand, APRIKOSE, L]} grund={T.creme} kraft={0.75} takt={2} />{f >= T.regler.von ? <Regler f={f} /> : null}</> : null}
      {f >= T.raum.von && f < T.raum.weg[1] ? <AbsoluteFill style={f < T.raum.von + 26 ? kreis(io(f, [T.raum.von, T.raum.von + 26])) : undefined}><Raum f={f} /></AbsoluteFill> : null}
      {f >= T.haus.von && f < T.gang.von + 26 ? <AbsoluteFill style={{clipPath: `inset(${(1 - io(f, [T.haus.von, T.haus.von + 24])) * 100}% 0 0 0)`}}><Haus f={f} /></AbsoluteFill> : null}
      {f >= T.gang.von && f < E.von + 26 ? <AbsoluteFill style={kreis(io(f, [T.gang.von, T.gang.von + 26]))}><Verlauf f={f} farben={WALD} grund={D} kraft={0.55} takt={3} /><Gang f={f} /></AbsoluteFill> : null}
      {f >= E.von ? <AbsoluteFill style={kreis(io(f, [E.von, E.von + 26]))}><Verlauf f={f - T.frames} farben={TAG} grund={T.creme} kraft={0.6} /><Ende f={f} /></AbsoluteFill> : null}
      <SafeGuides />
    </AbsoluteFill>
  );
};
