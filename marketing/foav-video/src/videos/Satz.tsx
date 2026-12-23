import React from 'react';
import {measureText} from '@remotion/layout-utils';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';
import {Camera} from './Eins';

/**
 * „Satz“: ein durchgehender Satz, erzählt über viele kleine UI-Elemente. Freie große Wörter und UI wechseln sich ab,
 * hell und dunkel wechseln. Texte und Fotos stehen in INHALT, Zeiten in LVOR.satz, Farben in F, Kamerafahrt in KAMERA.
 */
const T = LVOR.satz;
export const F = {hell: '#F3F3F5', weiss: '#FAFAFA', grau: '#6E6E73', karte: '#141416', treffer: '#1C1C1F', tief: '#0A0B0E', hellText: '#F4F5F7'} as const;
export const INHALT = {
  satz1: [['Dein', 'Laden'], ['ist', 'gut.']], pille: ['Und', 'online?'], uhr: '22:47', uhrVor: '22:46', tag: 'Samstag', satz2: [['Jemand', 'sucht'], ['dich.']],
  suche: 'Frühstück morgen', treffer: [['Café nebenan', '200 m'], ['Café gegenüber', '350 m']], satz3: ['Du', 'fehlst.'],
  satz4: [['Das', 'ändern'], ['wir']], pille2: ['Neue', 'Website'], titel: ['Frisch', 'gebacken.'], knopf: 'Tisch reservieren', zeiten: ['8:00', '8:30', '9:00', '9:30', '10:00', '10:30'], zeit: 3,
  croissant: 'photos/satz-croissant.jpg', kaffee: 'photos/clip-milch.jpg',
} as const;
type Feder = {stiffness: number; damping: number};
const FORM: Feder = {stiffness: 220, damping: 26}; const KLEIN: Feder = {stiffness: 400, damping: 28}; const WORT: Feder = {stiffness: 300, damping: 19}; const POP: Feder = {stiffness: 320, damping: 17};
const mix = (a: number, b: number, t: number) => a + (b - a) * t; const kl = (v: number) => Math.min(1, Math.max(0, v));
const fed = (f: number, at: number, c: Feder = FORM) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {...c, mass: 1}}));
const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const huegel = (f: number, a: number, b: number) => Math.sin(kl((f - a) / (b - a)) * Math.PI);
const breite = (t: string, size: number, weight: string, sperr: string) => measureText({text: t, fontFamily: FONT.family, fontSize: size, fontWeight: weight, letterSpacing: sperr}).width;
/** Kippen beim Verwandeln: schlägt aus und federt auf 0 zurück. */
const kipp = (f: number, at: number, grad: number) => grad * (fed(f, at, {stiffness: 420, damping: 30}) - fed(f, at + 2, {stiffness: 110, damping: 11}));

/** Kamerafahrt: [ab Bild, x, y, Zoom, Feder]. Dazwischen federt sie; in Pausen zoomt sie langsam weiter. */
const KAMERA: [number, number, number, number, Feder][] = [
  [-99, 470, 800, 1.1, FORM], [1, 540, 880, 1.02, {stiffness: 40, damping: 14}], [T.foto, 507, 900, 1.04, {stiffness: 120, damping: 20}], [T.karte, 540, 905, 0.98, {stiffness: 120, damping: 20}],
  [T.dunkel, 540, 760, 0.95, FORM], [T.nah, 540, 760, 2.15, {stiffness: 250, damping: 27}], [T.schwenk, 540, 1085, 1.75, {stiffness: 60, damping: 15}],
  [T.hell, 540, 890, 0.98, {stiffness: 2400, damping: 100}], [T.punkt, 540, 900, 1.55, {stiffness: 150, damping: 21}], [T.pille2, 540, 900, 1.2, {stiffness: 150, damping: 21}], [T.karte2, 540, 930, 0.97, {stiffness: 140, damping: 21}],
  [T.nah2, 470, 1392, 1.45, {stiffness: 150, damping: 22}], [T.rad, 540, 1330, 1.42, {stiffness: 130, damping: 21}],
];
const kamera = (f: number) => {
  let [, x, y, s] = KAMERA[0]; let weiter = 0.0013 * f;
  for (let i = 1; i < KAMERA.length; i++) { const [at, kx, ky, ks, fe] = KAMERA[i]; const p = fe.stiffness >= 2000 ? (f >= at ? 1 : 0) : fed(f, at, fe); x = mix(x, kx, p); y = mix(y, ky, p); s = mix(s, ks, p); weiter -= 0.0013 * (at - Math.max(0, KAMERA[i - 1][0])) * fed(f, at, {stiffness: 200, damping: 26}); }
  return {x: x + 4 * Math.sin(f / 70), y: y + 8 * Math.sin(f / 21), s: s * (1 + Math.max(0, weiter))};
};

/** Freies Wort: kommt abwechselnd von oben und unten, kurzer Blur, leichtes Überschwingen. */
export const Wort: React.FC<{f: number; at: number; i: number; raus?: number; children: string}> = ({f, at, i, raus = 1e9, children}) => {
  const p = fed(f, at, WORT); const w = lauf(f, raus, raus + 5, EASE.in); const dir = i % 2 ? 1 : -1;
  return <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 52 * dir - w * 44}px) scale(${0.92 + 0.08 * p})`, opacity: kl(p * 2.4) * (1 - w), filter: p < 0.85 || w > 0 ? `blur(${Math.max((1 - kl(p * 1.2)) * 12, w * 12)}px)` : undefined}}>{children}</span>;
};
const Zeilen: React.FC<{f: number; zeilen: readonly (readonly string[])[]; at: number[]; y: number; size: number; farbe: string; raus?: number; zh?: number}> = ({f, zeilen, at, y, size, farbe, raus, zh = 1.08}) => {
  let n = 0;
  return <div style={{position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', fontSize: size, fontWeight: 760, letterSpacing: '-0.045em', lineHeight: zh, color: farbe, whiteSpace: 'nowrap'}}>
    {zeilen.map((z, zi) => <div key={zi} style={{display: 'flex', justifyContent: 'center', gap: '0.24em'}}>{z.map((w) => { const k = n++; return <Wort key={k} f={f} at={at[k]} i={k} raus={raus === undefined ? undefined : raus + k}>{w}</Wort>; })}</div>)}
  </div>;
};
const Zeiger: React.FC<{x: number; y: number; s: number; da: number; druck: number}> = ({x, y, s, da, druck}) => (
  <svg width={84} height={84} viewBox="0 0 28 28" style={{position: 'absolute', left: x - 15, top: y - 7.5, transformOrigin: '15px 7.5px', transform: `scale(${s * (0.6 + 0.4 * da) * (1 - 0.16 * druck)})`, opacity: da, filter: 'drop-shadow(0 6px 8px rgba(10,11,14,.3))'}}><path d="M5 2.5v19.2l5.2-4.6 3.2 7.6 3.3-1.4-3.2-7.5h6.9z" fill={F.karte} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
);
const SCHATTEN = '0 50px 100px rgba(10,11,14,.16), 0 10px 26px rgba(10,11,14,.08), 0 0 0 1.5px rgba(10,11,14,.05)';

export const Satz: React.FC = () => {
  const f = useCurrentFrame(); const bereit = useFontReady(); if (!bereit) return <AbsoluteFill style={{background: F.hell}} />;
  const K = kamera(f); const K0 = kamera(f - 1); const tempo = Math.abs(K.s - K0.s) / K.s + Math.abs(K.y - K0.y) / 900;
  const teil2 = f >= T.hell; const dunkel = lauf(f, T.dunkel, T.dunkel + 10) * (teil2 ? 0 : 1); const aus1 = lauf(f, T.hell - 4, T.hell, EASE.in);
  // ════ Teil 1: Pille → schwarze Karte → Suchfeld ════
  const pZu = lauf(f, T.zu, T.zu + 9, EASE.in); const pFoto = fed(f, T.foto, POP); const pP = fed(f, T.pille); const pC = fed(f, T.karte); const pD = fed(f, T.dunkel);
  const PX = 215; const PY = 900; const FD = 325;
  const wP = 760 * pP; const w = mix(mix(wP, 700, pC), 520, pD); const h = mix(mix(190, 400, pC), 112, pD); const r = mix(mix(95, 64, pC), 56, pD);
  const cx = mix(PX + wP / 2, 540, pC); const cy = mix(mix(PY, 720, pC), 760, pD); const grauW = Math.round(mix(mix(255, 20, kl(pC * 1.3)), 255, kl(pD * 1.3)));
  const neig = kipp(f, T.pille, -4) + kipp(f, T.karte, 7) + kipp(f, T.dunkel, -6);
  const weg1 = lauf(f, T.karte, T.karte + 5, EASE.in); const weg2 = lauf(f, T.dunkel, T.dunkel + 5, EASE.in); const fotoWeg = lauf(f, T.karte, T.karte + 6, EASE.in);
  const getippt = INHALT.suche.slice(0, Math.max(0, Math.floor((f - T.tippt) / 2.3))); const blink = Math.floor(f / 16) % 2 === 0; const minute = fed(f, T.minute, {stiffness: 300, damping: 22});
  const TY = 842; const TH = 124; const TA = 142; const pLeer = fed(f, T.leer, POP); const puls = huegel(f, T.puls, T.puls + 22);
  // ════ Teil 2: Punkt → Pfeil-Knopf → Pille → große Karte; Knopf → Uhrzeit-Rad ════
  const wWir = breite(INHALT.satz4[1][0], 150, '760', '-0.045em'); const dotX = 540 + wWir / 2 + 22; const dotY = 720 + 162 + 124;
  const pK = fed(f, T.punkt, POP); const pP2 = fed(f, T.pille2); const pK2 = fed(f, T.karte2); const pRad = fed(f, T.rad);
  const w2 = mix(mix(mix(26, 150, pK), 580, pP2), 960, pK2); const h2 = mix(mix(mix(26, 150, pK), 150, pP2), 1180, pK2); const r2 = mix(mix(mix(13, 75, pK), 75, pP2), 72, pK2);
  const cx2 = mix(dotX, 540, pK); const cy2 = mix(mix(dotY, 900, pK), 930, pK2); const neig2 = kipp(f, T.punkt, 8) + kipp(f, T.pille2, -5) + kipp(f, T.karte2, 6);
  const wortWeg = lauf(f, T.punkt - 2, T.punkt + 4, EASE.in); const weg3 = lauf(f, T.pille2, T.pille2 + 5, EASE.in); const weg4 = lauf(f, T.karte2, T.karte2 + 5, EASE.in); const karteWeg = lauf(f, T.rad, T.rad + 6, EASE.in);
  const druck = huegel(f, T.klick, T.klick + 10);
  // Knopf (Welt) → Rad
  const KX = 60 + 64 + 300; const KY = 340 + 990 + 62; const wR = mix(600, 520, pRad); const hR = mix(124, 520, pRad); const rR = mix(62, 70, pRad); const xR = mix(KX, 540, pRad); const yR = mix(KY, 1330, pRad); const grauR = Math.round(mix(255, 20, kl(pRad * 1.4)));
  const knopfDa = fed(f, T.karte2 + 22, WORT); const drehen = fed(f, T.rastet, {stiffness: 60, damping: 11}); const ZH = 132; const rolle = mix(-0.6, INHALT.zeit, drehen); const haken = fed(f, T.haken, POP);
  const za = lauf(f, T.zeiger, T.klick, EASE.out); const zx = mix(900, KX + 150, za) + Math.sin(za * Math.PI) * 60; const zy = mix(1640, KY + 8, za) - Math.sin(za * Math.PI) * 50; const zDa = fed(f, T.zeiger, KLEIN) * (1 - lauf(f, T.rad + 6, T.rad + 16));
  const bgW = (a: number, b: number) => Math.round(mix(a, b, dunkel)); const bg = `rgb(${bgW(243, 10)},${bgW(243, 11)},${bgW(245, 14)})`;
  return (
    <AbsoluteFill style={{background: bg, fontFamily: FONT.family, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - dunkel, background: `radial-gradient(1000px 1000px at ${50 + 10 * Math.sin(f / 110)}% ${46 + 6 * Math.cos(f / 80)}%, ${F.weiss} 0%, rgba(250,250,250,0) 72%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: dunkel, background: `radial-gradient(900px 900px at ${50 + 8 * Math.sin(f / 90)}% 46%, rgba(70,78,104,.3) 0%, rgba(10,11,14,0) 70%)`}} />
      <div style={{position: 'absolute', inset: 0, filter: tempo > 0.01 && !(f >= T.hell && f < T.hell + 3) ? `blur(${Math.min(9, tempo * 110)}px)` : undefined}}>
        <Camera scale={K.s} x={K.x} y={K.y}>
          {!teil2 && <div style={{position: 'absolute', inset: 0, opacity: 1 - aus1, filter: aus1 > 0 ? `blur(${aus1 * 16}px)` : undefined}}>
            {/* Freie Wörter, ziehen sich zum Foto zusammen */}
            {f < T.zu + 10 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${PX}px ${PY}px`, transform: `scale(${1 - 0.82 * pZu})`, opacity: 1 - pZu * pZu, filter: pZu > 0 ? `blur(${pZu * 14}px)` : undefined}}>
              <Zeilen f={f} zeilen={INHALT.satz1} at={[-5, -1, 17, 21]} y={720} size={150} farbe={F.karte} />
            </div>}
            {/* Die Form */}
            {pP > 0.01 && <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: r, background: `rgb(${grauW},${grauW},${Math.min(255, grauW + 2)})`, overflow: 'hidden', transform: `rotate(${neig}deg)`, boxShadow: dunkel > 0.5 ? '0 30px 80px rgba(0,0,0,.5)' : SCHATTEN}}>
              {weg1 < 1 && <div style={{position: 'absolute', left: 196, top: 0, height: 190, lineHeight: '190px', fontSize: 90, fontWeight: 720, letterSpacing: '-0.04em', color: F.karte, whiteSpace: 'nowrap', display: 'flex', gap: '0.22em', opacity: 1 - weg1, filter: weg1 > 0 ? `blur(${weg1 * 12}px)` : undefined}}>{INHALT.pille.map((t, i) => <Wort key={t} f={f} at={T.pille + 9 + i * 4} i={i + 1}>{t}</Wort>)}</div>}
              {f >= T.karte + 3 && weg2 < 1 && <div style={{position: 'absolute', left: (w - 700) / 2, top: (h - 400) / 2, width: 700, height: 400, opacity: 1 - weg2, filter: weg2 > 0 ? `blur(${weg2 * 12}px)` : undefined, color: F.hellText}}>
                <div style={{position: 'absolute', left: 56, top: 44, display: 'flex', alignItems: 'center', gap: 14, fontSize: 36, fontWeight: 560, color: '#9A9BA3', opacity: fed(f, T.karte + 12, KLEIN), transform: `translateY(${(1 - fed(f, T.karte + 12, KLEIN)) * 20}px)`}}><svg width="34" height="34" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="#9A9BA3" /></svg>{INHALT.tag}</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 118, height: 230, display: 'flex', justifyContent: 'center', fontSize: 214, fontWeight: 740, letterSpacing: '-0.05em', lineHeight: '230px', fontVariantNumeric: 'tabular-nums'}}>
                  {INHALT.uhr.split('').map((z, i) => { const p = fed(f, T.karte + 5 + i * 2, WORT); const letzte = i === INHALT.uhr.length - 1; return (
                    <span key={i} style={{display: 'inline-block', position: 'relative', height: 230, overflow: 'hidden', transform: `translateY(${(1 - p) * 70}px)`, opacity: kl(p * 2) * (z === ':' ? 0.55 + 0.45 * (Math.floor(f / 30) % 2) : 1), filter: p < 0.85 ? `blur(${(1 - p) * 10}px)` : undefined}}>
                      <span style={{display: 'block', transform: letzte ? `translateY(${-minute * 230}px)` : undefined}}>{letzte ? INHALT.uhrVor.slice(-1) : z}</span>
                      {letzte && <span style={{display: 'block', position: 'absolute', left: 0, top: 230, transform: `translateY(${-minute * 230}px)`}}>{z}</span>}
                    </span>); })}
                </div>
              </div>}
              {f >= T.dunkel + 5 && <div style={{position: 'absolute', left: (w - 520) / 2, top: (h - 112) / 2, width: 520, height: 112, opacity: fed(f, T.dunkel + 6, KLEIN)}}>
                <svg width="40" height="40" viewBox="0 0 34 34" style={{position: 'absolute', left: 34, top: 36}}><circle cx="14.5" cy="14.5" r="9.5" fill="none" stroke={F.grau} strokeWidth="3.8" /><path d="M22 22l8 8" stroke={F.grau} strokeWidth="3.8" strokeLinecap="round" /></svg>
                <div style={{position: 'absolute', left: 92, top: 0, lineHeight: '112px', fontSize: 42, fontWeight: 640, letterSpacing: '-0.03em', color: F.karte, whiteSpace: 'nowrap'}}>{getippt}<span style={{display: 'inline-block', width: 3, height: 44, marginLeft: 3, verticalAlign: '-0.14em', background: F.karte, opacity: getippt.length < INHALT.suche.length || blink ? 1 : 0.12}} /></div>
              </div>}
            </div>}
            {/* Rundes Croissant-Foto: zieht in die Karte ein */}
            {f >= T.foto && fotoWeg < 1 && <div style={{position: 'absolute', left: mix(PX, 540, fotoWeg) - FD / 2, top: mix(PY, 720, fotoWeg) - FD / 2, width: FD, height: FD, borderRadius: FD / 2, overflow: 'hidden', transform: `scale(${pFoto * (1 - fotoWeg)}) rotate(${(1 - pFoto) * -30 + kipp(f, T.pille, 5)}deg)`, boxShadow: '0 30px 60px rgba(10,11,14,.22), 0 0 0 7px #fff'}}>
              <Img src={staticFile(INHALT.croissant)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.1 - 0.06 * kl((f - T.foto) / 60)})`}} />
            </div>}
            {f >= T.karte && f < T.dunkel + 12 && <Zeilen f={f} zeilen={INHALT.satz2} at={[T.karte + 20, T.karte + 24, T.karte + 28]} y={985} size={138} farbe={dunkel > 0.4 ? F.hellText : F.karte} raus={T.dunkel - 2} />}
            {/* Treffer */}
            {INHALT.treffer.map(([name, weit], i) => { const p = fed(f, T.treffer[i], WORT); if (p <= 0) return null; return (
              <div key={name} style={{position: 'absolute', left: 280, top: TY + i * TA, width: 520, height: TH, borderRadius: 30, background: F.treffer, boxShadow: 'inset 0 0 0 1.5px rgba(244,245,247,.16)', transform: `translateY(${(1 - p) * 46}px) scale(${0.94 + 0.06 * p})`, opacity: kl(p * 2), filter: p < 0.8 ? `blur(${(1 - p) * 8}px)` : undefined}}>
                <div style={{position: 'absolute', left: 24, top: 28, width: 68, height: 68, borderRadius: 34, background: '#2C2C31'}}><svg width="32" height="32" viewBox="0 0 24 24" style={{position: 'absolute', left: 18, top: 18}}><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="#A3A4AC" /></svg></div>
                <div style={{position: 'absolute', left: 112, top: 20, fontSize: 37, fontWeight: 680, letterSpacing: '-0.03em', color: F.hellText, whiteSpace: 'nowrap'}}>{name}</div>
                <div style={{position: 'absolute', left: 112, top: 70, fontSize: 25, fontWeight: 520, color: '#9A9BA3'}}>{weit}</div>
              </div>); })}
            {/* Leerer Platz: „Du fehlst.“ steht darin */}
            {f >= T.leer && <div style={{position: 'absolute', left: 280 - 20 * puls, top: TY + 2 * TA - 8 * puls, width: 520 + 40 * puls, height: 150 + 16 * puls, borderRadius: 32, border: `${3.5 + 2 * puls}px dashed rgba(244,245,247,${0.6 + 0.4 * puls})`, background: `rgba(244,245,247,${0.04 + 0.08 * puls})`, boxSizing: 'border-box', transform: `scale(${0.86 + 0.14 * pLeer}) rotate(${kipp(f, T.leer, 3)}deg)`, opacity: kl(pLeer * 2)}} />}
            {f >= T.fehlst - 2 && <div style={{position: 'absolute', left: 0, width: 1080, top: TY + 2 * TA, height: 150, lineHeight: '146px', display: 'flex', justifyContent: 'center', gap: '0.22em', fontSize: 78, fontWeight: 760, letterSpacing: '-0.045em', color: F.hellText, whiteSpace: 'nowrap', transform: `scale(${1 + 0.05 * puls})`, transformOrigin: `540px 75px`}}>{INHALT.satz3.map((t, i) => <Wort key={t} f={f} at={T.fehlst + i * 5} i={i}>{t}</Wort>)}</div>}
          </div>}
          {teil2 && <>
            {/* „Das ändern wir“ — der Punkt ist die Form */}
            {wortWeg < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - wortWeg, filter: wortWeg > 0 ? `blur(${wortWeg * 14}px)` : undefined, transform: `translateY(${-wortWeg * 40}px)`}}><Zeilen f={f} zeilen={INHALT.satz4} at={[T.hell - 3, T.hell + 1, T.hell + 5]} y={720} size={150} farbe={F.karte} /></div>}
            {/* Die Form: Punkt → Pfeil-Knopf → Pille → große Karte */}
            {karteWeg < 1 && <div style={{position: 'absolute', left: cx2 - w2 / 2, top: cy2 - h2 / 2, width: w2, height: h2, borderRadius: r2, background: F.karte, overflow: 'hidden', transform: `rotate(${neig2}deg) scale(${fed(f, T.hell + 7, POP) * (1 - 0.1 * karteWeg)})`, opacity: 1 - karteWeg, filter: karteWeg > 0 ? `blur(${karteWeg * 18}px)` : undefined, boxShadow: f >= T.punkt ? SCHATTEN : undefined}}>
              {f >= T.punkt && weg3 < 1 && <svg width="70" height="70" viewBox="0 0 36 36" style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -35, marginTop: -35, opacity: (1 - weg3) * kl(pK * 2), transform: `translateX(${(1 - pK) * -30}px)`}}><path d="M8 18h20M19 9l9 9-9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              {f >= T.pille2 + 3 && weg4 < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, lineHeight: '150px', display: 'flex', justifyContent: 'center', gap: '0.22em', fontSize: 80, fontWeight: 720, letterSpacing: '-0.04em', color: F.hellText, whiteSpace: 'nowrap', opacity: 1 - weg4, filter: weg4 > 0 ? `blur(${weg4 * 12}px)` : undefined}}>{INHALT.pille2.map((t, i) => <Wort key={t} f={f} at={T.pille2 + 7 + i * 4} i={i}>{t}</Wort>)}</div>}
              {f >= T.karte2 + 3 && <div style={{position: 'absolute', left: (w2 - 960) / 2, top: (h2 - 1180) / 2, width: 960, height: 1180}}>
                <Img src={staticFile(INHALT.kaffee)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: fed(f, T.karte2 + 3, KLEIN), transform: `scale(${1.22 - 0.14 * kl((f - T.karte2) / 110) + 0.06 * (1 - pK2)})`}} />
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,11,14,0) 38%, rgba(10,11,14,.72) 100%)'}} />
                <div style={{position: 'absolute', left: 64, top: 668, fontSize: 138, fontWeight: 760, letterSpacing: '-0.045em', lineHeight: 1.04, color: '#fff', whiteSpace: 'nowrap'}}>{INHALT.titel.map((t, i) => <div key={t}><Wort f={f} at={T.karte2 + 12 + i * 4} i={i}>{t}</Wort></div>)}</div>
                {f < T.rad && <div style={{position: 'absolute', left: 64, top: 990, width: 600, height: 124, borderRadius: 62, background: '#fff', transform: `translateY(${(1 - knopfDa) * 50}px) scale(${(0.9 + 0.1 * knopfDa) * (1 - 0.05 * druck)})`, opacity: kl(knopfDa * 2)}}><KnopfInhalt /></div>}
              </div>}
            </div>}
            {/* Knopf → Uhrzeit-Rad */}
            {f >= T.rad && <div style={{position: 'absolute', left: xR - wR / 2, top: yR - hR / 2, width: wR, height: hR, borderRadius: rR, background: `rgb(${grauR},${grauR},${Math.min(255, grauR + 2)})`, overflow: 'hidden', transform: `rotate(${kipp(f, T.rad, -7)}deg)`, boxShadow: SCHATTEN}}>
              {f < T.rad + 6 && <div style={{position: 'absolute', left: (wR - 600) / 2, top: (hR - 124) / 2, width: 600, height: 124, opacity: 1 - lauf(f, T.rad, T.rad + 5, EASE.in), filter: `blur(${lauf(f, T.rad, T.rad + 5) * 12}px)`}}><KnopfInhalt /></div>}
              {f >= T.rad + 5 && <div style={{position: 'absolute', left: (wR - 520) / 2, top: (hR - 520) / 2, width: 520, height: 520, opacity: fed(f, T.rad + 6, KLEIN)}}>
                <div style={{position: 'absolute', left: 36, right: 36, top: 260 - ZH / 2, height: ZH, borderRadius: 34, background: '#26272C', transform: `scale(${1 + 0.04 * huegel(f, T.haken, T.haken + 14)})`}} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 260 - ZH / 2 - rolle * ZH, WebkitMaskImage: `linear-gradient(180deg, transparent ${rolle * ZH - 200}px, #000 ${rolle * ZH - 60}px, #000 ${rolle * ZH + ZH + 60}px, transparent ${rolle * ZH + ZH + 200}px)`, maskImage: `linear-gradient(180deg, transparent ${rolle * ZH - 200}px, #000 ${rolle * ZH - 60}px, #000 ${rolle * ZH + ZH + 60}px, transparent ${rolle * ZH + ZH + 200}px)`}}>
                  {INHALT.zeiten.map((z, i) => { const d = Math.abs(i - rolle); return <div key={z} style={{height: ZH, lineHeight: `${ZH}px`, textAlign: 'center', fontSize: 100, fontWeight: 740, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', color: F.hellText, opacity: mix(1, 0.3, kl(d)), transform: `scale(${mix(1, 0.8, kl(d))})`}}>{z}</div>; })}
                </div>
              </div>}
            </div>}
            {f >= T.haken && <div style={{position: 'absolute', left: 540 + 260 - 84, top: 1330 - 260 - 40, width: 124, height: 124, borderRadius: 62, background: '#fff', boxShadow: '0 20px 40px rgba(10,11,14,.22)', transform: `scale(${haken}) rotate(${(1 - haken) * -40}deg)`}}><svg width="64" height="64" viewBox="0 0 24 24" style={{position: 'absolute', left: 30, top: 30}}><path d="M5 12.5l4.6 4.6L19 7.5" fill="none" stroke={F.karte} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22" strokeDashoffset={22 * (1 - lauf(f, T.haken + 3, T.haken + 14))} /></svg></div>}
            {f >= T.zeiger && zDa > 0.01 && <Zeiger x={zx} y={zy} s={1.3 / K.s} da={zDa} druck={druck} />}
          </>}
        </Camera>
      </div>
    </AbsoluteFill>
  );
};
const KnopfInhalt: React.FC = () => (<>
  <div style={{position: 'absolute', left: 46, top: 0, lineHeight: '124px', fontSize: 50, fontWeight: 700, letterSpacing: '-0.035em', color: F.karte, whiteSpace: 'nowrap'}}>{INHALT.knopf}</div>
  <div style={{position: 'absolute', right: 14, top: 14, width: 96, height: 96, borderRadius: 48, background: F.karte}}><svg width="44" height="44" viewBox="0 0 36 36" style={{position: 'absolute', left: 26, top: 26}}><path d="M8 18h20M19 9l9 9-9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
</>);
