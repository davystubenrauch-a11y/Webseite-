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
  satz4: [['Das', 'ändern'], ['wir']], pille2: ['Neue', 'Website'], adresse: 'dein-café.de', marke: 'Morgenduft', unter: 'Café & Bäckerei', titel: ['Frisch', 'gebacken.'], knopf: 'Tisch reservieren',
  produkte: [['Croissant', 'photos/satz-croissant.jpg'], ['Cappuccino', 'photos/satz-cappuccino.jpg'], ['Apfelkuchen', 'photos/satz-kuchen.jpg']], bereich: 'Reservierung', bereichTitel: 'Ihr Tisch wartet.',
  zeiten: ['7:00', '7:30', '8:00', '8:30', '9:00', '9:30', '10:00', '10:30'], zeit: 5, frage: [['Tisch', 'für', '2,'], ['morgen', '9:30?']], antwort: ['Ist', 'reserviert.'],
  meldung: 'Neue Reservierung', meldungen: ['9:30 Uhr · Tisch für 2', '10:00 Uhr · Tisch für 4', '12:30 Uhr · Tisch für 2'], nacht: '22:49', satz5: [['Auch', 'wenn'], ['du', 'schläfst.']], logo: 'FOAV', claim: [['Websites', 'für'], ['deinen', 'Laden.']], netz: 'foav.de',
  hero: 'photos/satz-hero.jpg',
  croissant: 'photos/satz-croissant.jpg',
} as const;
type Feder = {stiffness: number; damping: number};
const FORM: Feder = {stiffness: 220, damping: 26}; const SERIF = '"Instrument Serif", Georgia, serif'; const RY = 1330; const NY = RY - 45; const KLEIN: Feder = {stiffness: 400, damping: 28}; const WORT: Feder = {stiffness: 300, damping: 19}; const POP: Feder = {stiffness: 320, damping: 17};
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
  [T.hell, 540, 890, 0.98, {stiffness: 2400, damping: 100}], [T.punkt, 540, 900, 1.55, {stiffness: 150, damping: 21}], [T.pille2, 540, 900, 1.2, {stiffness: 150, damping: 21}], [T.fenster, 540, 910, 1, {stiffness: 140, damping: 21}],
  [T.nah2, 540, RY - 110, 1.33, {stiffness: 150, damping: 22}], [T.rad, 540, RY, 1.3, {stiffness: 130, damping: 21}], [T.blase, 540, RY - 45, 1.1, {stiffness: 130, damping: 21}], [T.dunkel2, 540, NY + 90, 0.98, {stiffness: 130, damping: 21}], [T.hell2, 540, 960, 0.97, {stiffness: 2400, damping: 100}],
];
const kamera = (f: number) => {
  let [, x, y, s] = KAMERA[0]; let weiter = 0.0013 * f;
  for (let i = 1; i < KAMERA.length; i++) { const [at, kx, ky, ks, fe] = KAMERA[i]; const p = fe.stiffness >= 2000 ? (f >= at ? 1 : 0) : fed(f, at, fe); x = mix(x, kx, p); y = mix(y, ky, p); s = mix(s, ks, p); weiter -= 0.0013 * (at - Math.max(0, KAMERA[i - 1][0])) * fed(f, at, {stiffness: 200, damping: 26}); }
  if (f >= T.hell2) weiter = 0.00035 * (f - T.hell2); else if (f >= T.hell) weiter = Math.min(weiter, 0.05);
  const lese = 0.036 * interpolate(f, [T.schlaf + 12, T.faellt], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (f < T.hell2 ? 1 : 0);
  return {x: x + (f >= T.hell2 ? 0 : 4 * Math.sin(f / 70)), y: y + 8 * Math.sin(f / 21), s: s * (1 + Math.max(0, weiter) + lese)};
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
  const teil2 = f >= T.hell; const dunkel = teil2 ? (f < T.hell2 ? lauf(f, T.dunkel2, T.dunkel2 + 8) : 0) : lauf(f, T.dunkel, T.dunkel + 10); const aus1 = lauf(f, T.hell - 4, T.hell, EASE.in);
  // ════ Teil 1: Pille → schwarze Karte → Suchfeld ════
  const pZu = lauf(f, T.zu, T.zu + 9, EASE.in); const pFoto = fed(f, T.foto, POP); const pP = fed(f, T.pille); const pC = fed(f, T.karte); const pD = fed(f, T.dunkel);
  const PX = 215; const PY = 900; const FD = 325;
  const wP = 760 * pP; const w = mix(mix(wP, 700, pC), 520, pD); const h = mix(mix(190, 400, pC), 112, pD); const r = mix(mix(95, 64, pC), 56, pD);
  const cx = mix(PX + wP / 2, 540, pC); const cy = mix(mix(PY, 720, pC), 760, pD); const grauW = Math.round(mix(mix(255, 20, kl(pC * 1.3)), 255, kl(pD * 1.3)));
  const neig = kipp(f, T.pille, -4) + kipp(f, T.karte, 7) + kipp(f, T.dunkel, -6);
  const weg1 = lauf(f, T.karte, T.karte + 5, EASE.in); const weg2 = lauf(f, T.dunkel, T.dunkel + 5, EASE.in); const fotoWeg = lauf(f, T.karte, T.karte + 6, EASE.in);
  const getippt = INHALT.suche.slice(0, Math.max(0, Math.floor((f - T.tippt) / 2.3))); const blink = Math.floor(f / 16) % 2 === 0; const minute = fed(f, T.minute, {stiffness: 300, damping: 22});
  const TY = 842; const TH = 124; const TA = 142; const pLeer = fed(f, T.leer, POP); const puls = huegel(f, T.puls, T.puls + 22);
  // ════ Teil 2: Punkt → Pfeil-Knopf → Pille → Browserfenster; Knopf → Uhrzeit-Rad → Chat-Blase → Mitteilung ════
  const wWir = breite(INHALT.satz4[1][0], 150, '760', '-0.045em'); const dotX = 540 + wWir / 2 + 22; const dotY = 720 + 162 + 124;
  const pK = fed(f, T.punkt, POP); const pP2 = fed(f, T.pille2); const pW = fed(f, T.fenster);
  const w2 = mix(mix(mix(26, 150, pK), 580, pP2), 960, pW); const h2 = mix(mix(mix(26, 150, pK), 150, pP2), 1300, pW); const r2 = mix(mix(mix(13, 75, pK), 75, pP2), 44, pW);
  const cx2 = mix(dotX, 540, pK); const cy2 = mix(mix(dotY, 900, pK), 910, pW); const neig2 = kipp(f, T.punkt, 8) + kipp(f, T.pille2, -5) + kipp(f, T.fenster, 5);
  const wortWeg = lauf(f, T.punkt - 2, T.punkt + 4, EASE.in); const weg3 = lauf(f, T.pille2, T.pille2 + 5, EASE.in); const weg4 = lauf(f, T.fenster, T.fenster + 5, EASE.in);
  const seiteWeg = lauf(f, T.klick, T.klick + 12); const scroll = 1200 * lauf(f, T.scroll, T.scroll + 50); const druck = huegel(f, T.klick - 3, T.klick + 8);
  const pRad = fed(f, T.rad); const pB = fed(f, T.blase); const pN = fed(f, T.dunkel2); const tail = pB * (1 - pN);
  const wS = mix(mix(mix(680, 540, pRad), 760, pB), 920, pN); const hS = mix(mix(mix(140, 540, pRad), 250, pB), 200, pN); const rS = mix(mix(mix(70, 76, pRad), 60, pB), 52, pN);
  const xS = mix(mix(540, 590, pB), 540, pN); const yS = mix(mix(RY, RY - 150, pB), NY, pN); const tief0 = fed(f, T.stapel[0]) + fed(f, T.stapel[1]); const tief1 = fed(f, T.stapel[1]);
  const grauS = Math.round(mix(mix(255, 20, kl(pRad * 1.4)), 244, kl(pN * 1.3)) - 46 * tief0); const neigS = kipp(f, T.rad, -7) + kipp(f, T.blase, 6) + kipp(f, T.dunkel2, -5);
  const stoss = 18 * (kipp(f, T.stapel[0] + 5, 1) + kipp(f, T.stapel[1] + 5, 1)); const tf = Math.max(0, f - T.faellt); const fallY = 6.5 * tf * tf; const fallR = 0.9 * tf;
  const drehen = fed(f, T.rastet, {stiffness: 130, damping: 17}); const ZH = 136; const rolle = mix(0, INHALT.zeit, drehen); const haken = fed(f, T.haken, POP) * (1 - lauf(f, T.blase, T.blase + 5, EASE.in));
  const za = lauf(f, T.zeiger, T.klick, EASE.out); const zx = mix(820, 548, za) + Math.sin(za * Math.PI) * 40; const zy = mix(RY + 330, RY + 6, za); const zDa = fed(f, T.zeiger, KLEIN) * (1 - lauf(f, T.klick + 6, T.klick + 14));
  const GS = (800 / breite(INHALT.logo, 100, '800', '-0.04em')) * 100; const BL = 830; const STRECK = [2.2, 0.55, 1.7, 2.8]; const pP3 = fed(f, T.pille3);
  const bgW = (a: number, b: number) => Math.round(mix(a, b, dunkel)); const bg = `rgb(${bgW(243, 10)},${bgW(243, 11)},${bgW(245, 14)})`;
  return (
    <AbsoluteFill style={{background: bg, fontFamily: FONT.family, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - dunkel, background: `radial-gradient(1000px 1000px at ${50 + 10 * Math.sin(f / 110)}% ${46 + 6 * Math.cos(f / 80)}%, ${F.weiss} 0%, rgba(250,250,250,0) 72%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: dunkel, background: `radial-gradient(900px 900px at ${50 + 8 * Math.sin(f / 90)}% 46%, rgba(70,78,104,.3) 0%, rgba(10,11,14,0) 70%)`}} />
      {dunkel > 0.02 && <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 0.075 * dunkel, zIndex: 5, pointerEvents: 'none'}}><filter id="korn"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f} /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="linear" slope="3" intercept="-1" /><feFuncG type="linear" slope="3" intercept="-1" /><feFuncB type="linear" slope="3" intercept="-1" /></feComponentTransfer></filter><rect width="1080" height="1920" filter="url(#korn)" /></svg>}
      <div style={{position: 'absolute', inset: 0, filter: tempo > 0.01 && !(f >= T.hell && f < T.hell + 3) && !(f >= T.hell2 && f < T.hell2 + 3) ? `blur(${Math.min(9, tempo * 110)}px)` : undefined}}>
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
          {teil2 && f < T.hell2 && <>
            {wortWeg < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - wortWeg, filter: wortWeg > 0 ? `blur(${wortWeg * 14}px)` : undefined, transform: `translateY(${-wortWeg * 40}px)`}}><Zeilen f={f} zeilen={INHALT.satz4} at={[T.hell - 3, T.hell + 1, T.hell + 5]} y={720} size={150} farbe={F.karte} /></div>}
            {/* Die Form: Punkt → Pfeil-Knopf → Pille → Browserfenster */}
            {seiteWeg < 1 && <div style={{position: 'absolute', left: cx2 - w2 / 2, top: cy2 - h2 / 2, width: w2, height: h2, borderRadius: r2, background: F.treffer, overflow: 'hidden', transform: `rotate(${neig2}deg) scale(${fed(f, T.hell + 7, POP) * (1 - 0.14 * seiteWeg)})`, opacity: 1 - seiteWeg, filter: seiteWeg > 0 ? `blur(${seiteWeg * 16}px)` : undefined, boxShadow: f >= T.punkt ? SCHATTEN : undefined}}>
              {f >= T.punkt && weg3 < 1 && <svg width="70" height="70" viewBox="0 0 36 36" style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -35, marginTop: -35, opacity: (1 - weg3) * kl(pK * 2), transform: `translateX(${(1 - pK) * -30}px)`}}><path d="M8 18h20M19 9l9 9-9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              {f >= T.pille2 + 3 && weg4 < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, lineHeight: '150px', display: 'flex', justifyContent: 'center', gap: '0.22em', fontSize: 80, fontWeight: 720, letterSpacing: '-0.04em', color: F.hellText, whiteSpace: 'nowrap', opacity: 1 - weg4, filter: weg4 > 0 ? `blur(${weg4 * 12}px)` : undefined}}>{INHALT.pille2.map((t, i) => <Wort key={t} f={f} at={T.pille2 + 7 + i * 4} i={i}>{t}</Wort>)}</div>}
              {f >= T.fenster + 1 && <div style={{position: 'absolute', left: (w2 - 960) / 2, top: (h2 - 1300) / 2, width: 960, height: 1300}}><Fenster f={f} scroll={scroll} druck={druck} /></div>}
            </div>}
            {/* Knopf → Uhrzeit-Rad → Chat-Blase → Mitteilung, dazu der Stapel */}
            <div style={{position: 'absolute', inset: 0, transformOrigin: `540px ${NY}px`, transform: `translateY(${stoss + fallY}px) rotate(${fallR}deg)`}}>
              {f >= T.rad && <div style={{position: 'absolute', left: xS - wS / 2, top: yS - hS / 2 + tief0 * 30, width: wS, height: hS, borderRadius: rS, borderBottomRightRadius: mix(rS, 18, tail), background: `rgb(${grauS},${grauS},${Math.min(255, grauS + 2)})`, overflow: 'hidden', transform: `rotate(${neigS}deg) scale(${1 - 0.05 * tief0})`, boxShadow: dunkel > 0.5 ? '0 30px 80px rgba(0,0,0,.5)' : SCHATTEN}}>
                {f < T.rad + 6 && <div style={{position: 'absolute', left: (wS - 680) / 2, top: (hS - 140) / 2, width: 680, height: 140, opacity: 1 - lauf(f, T.rad, T.rad + 5, EASE.in), filter: `blur(${lauf(f, T.rad, T.rad + 5) * 12}px)`}}><KnopfInhalt /></div>}
                {f >= T.rad + 4 && f < T.blase + 6 && <div style={{position: 'absolute', left: (wS - 540) / 2, top: (hS - 540) / 2, width: 540, height: 540, opacity: fed(f, T.rad + 5, KLEIN) * (1 - lauf(f, T.blase, T.blase + 5, EASE.in))}}>
                  <div style={{position: 'absolute', left: 36, right: 36, top: 270 - ZH / 2, height: ZH, borderRadius: 34, background: '#26272C', transform: `scale(${1 + 0.04 * huegel(f, T.haken, T.haken + 14)})`}} />
                  <div style={{position: 'absolute', left: 0, right: 0, top: 270 - ZH / 2 - rolle * ZH, WebkitMaskImage: `linear-gradient(180deg, transparent ${rolle * ZH - 210}px, #000 ${rolle * ZH - 60}px, #000 ${rolle * ZH + ZH + 60}px, transparent ${rolle * ZH + ZH + 210}px)`, maskImage: `linear-gradient(180deg, transparent ${rolle * ZH - 210}px, #000 ${rolle * ZH - 60}px, #000 ${rolle * ZH + ZH + 60}px, transparent ${rolle * ZH + ZH + 210}px)`}}>
                    {INHALT.zeiten.map((z, i) => { const d = Math.abs(i - rolle); return <div key={z} style={{height: ZH, lineHeight: `${ZH}px`, textAlign: 'center', fontSize: 104, fontWeight: 740, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', color: F.hellText, opacity: mix(1, 0.3, kl(d)), transform: `scale(${mix(1, 0.8, kl(d))})`}}>{z}</div>; })}
                  </div>
                </div>}
                {f >= T.blase + 1 && f < T.dunkel2 + 6 && <div style={{position: 'absolute', left: (wS - 760) / 2 + 58, top: (hS - 250) / 2 + 40, fontSize: 68, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: '85px', color: F.hellText, whiteSpace: 'nowrap', opacity: 1 - lauf(f, T.dunkel2, T.dunkel2 + 5, EASE.in)}}>
                  {INHALT.frage.map((z, zi) => <div key={zi} style={{display: 'flex', gap: '0.24em'}}>{z.map((t, i) => <Wort key={t} f={f} at={T.blase + 3 + (zi * 3 + i) * 3} i={zi * 3 + i}>{t}</Wort>)}</div>)}
                </div>}
                {f >= T.dunkel2 + 5 && <div style={{position: 'absolute', left: (wS - 920) / 2, top: (hS - 200) / 2, width: 920, height: 200, opacity: fed(f, T.dunkel2 + 6, KLEIN)}}><Meldung text={INHALT.meldungen[0]} /></div>}
              </div>}
              {[0, 1].map((j) => { const p = fed(f, T.stapel[j], POP); if (p <= 0) return null; const d = j === 0 ? tief1 : 0; const g = Math.round(244 - 46 * d); return (
                <div key={j} style={{position: 'absolute', left: 80, top: NY - 100 - (1 - p) * 150 + d * 30, width: 920, height: 200, borderRadius: 52, background: `rgb(${g},${g},${g + 2})`, overflow: 'hidden', transform: `rotate(${(1 - p) * (j ? 5 : -5)}deg) scale(${1 - 0.05 * d + 0.14 * (1 - p)})`, opacity: kl(p * 3), boxShadow: '0 30px 80px rgba(0,0,0,.55)'}}><Meldung text={INHALT.meldungen[j + 1]} /></div>); })}
            </div>
            {f >= T.haken && haken > 0.01 && <div style={{position: 'absolute', left: 540 + 270 - 84, top: RY - 270 - 40, width: 124, height: 124, borderRadius: 62, background: '#fff', boxShadow: '0 20px 40px rgba(10,11,14,.22)', transform: `scale(${haken})`}}><svg width="64" height="64" viewBox="0 0 24 24" style={{position: 'absolute', left: 30, top: 30}}><path d="M5 12.5l4.6 4.6L19 7.5" fill="none" stroke={F.karte} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22" strokeDashoffset={22 * (1 - lauf(f, T.haken + 3, T.haken + 12))} /></svg></div>}
            {/* Weiße Antwort-Blase von links */}
            {f >= T.blase2 && f < T.dunkel2 + 9 && (() => { const p = fed(f, T.blase2, POP); const w = lauf(f, T.dunkel2, T.dunkel2 + 8, EASE.in); return (
              <div style={{position: 'absolute', left: mix(410, 540, w) - 310 - (1 - p) * 90, top: mix(RY + 110, NY, w) - 75, width: 620, height: 150, borderRadius: '60px 60px 60px 18px', background: '#fff', boxShadow: SCHATTEN, transform: `scale(${(0.7 + 0.3 * p) * (1 - w)}) rotate(${kipp(f, T.blase2, -4)}deg)`, opacity: kl(p * 3)}}>
                <div style={{position: 'absolute', inset: 0, lineHeight: '150px', display: 'flex', justifyContent: 'center', gap: '0.24em', fontSize: 68, fontWeight: 700, letterSpacing: '-0.035em', color: F.karte, whiteSpace: 'nowrap'}}>{INHALT.antwort.map((t, i) => <Wort key={t} f={f} at={T.blase2 + 2 + i * 4} i={i}>{t}</Wort>)}</div>
              </div>); })()}
            {/* Nacht: kleine Uhr und der Satz */}
            {f >= T.dunkel2 + 8 && <div style={{position: 'absolute', left: 0, width: 1080, top: NY - 330, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontSize: 64, fontWeight: 680, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', color: '#9A9BA3', opacity: fed(f, T.dunkel2 + 8, KLEIN) * (1 - lauf(f, T.faellt, T.faellt + 6)), transform: `translateY(${(1 - fed(f, T.dunkel2 + 8, WORT)) * -30}px)`}}><svg width="50" height="50" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="#9A9BA3" /></svg>{INHALT.nacht}</div>}
            {f >= T.schlaf - 2 && <Zeilen f={f} zeilen={INHALT.satz5} at={[T.schlaf, T.schlaf + 4, T.schlaf + 8, T.schlaf + 12]} y={NY + 215} size={130} farbe={F.hellText} raus={T.faellt} />}
            {f >= T.zeiger && zDa > 0.01 && <Zeiger x={zx} y={zy} s={1.3 / K.s} da={zDa} druck={druck} />}
          </>}
          {f >= T.hell2 && <>
            <div style={{position: 'absolute', left: -14, width: 1080, top: BL - 0.84 * GS, height: GS, lineHeight: `${GS}px`, textAlign: 'center', fontSize: GS, fontWeight: 800, letterSpacing: '-0.04em', color: F.karte, whiteSpace: 'nowrap'}}>
              {INHALT.logo.split('').map((b, i) => { const p = fed(f, T.hell2 + i * 5, {stiffness: 210, damping: 12}); return <span key={b} style={{display: 'inline-block', transformOrigin: '50% 84%', transform: `scaleY(${mix(STRECK[i], 1, p)})`, opacity: kl((f - (T.hell2 + i * 5) + 1) / 3)}}>{b}</span>; })}
            </div>
            <Zeilen f={f} zeilen={INHALT.claim} at={[T.claim, T.claim + 4, T.claim + 8, T.claim + 12]} y={BL + 80} size={130} farbe={F.karte} />
            {f >= T.pille3 && <div style={{position: 'absolute', left: 540 - mix(124, 390, pP3) / 2, top: BL + 420 - (1 - pP3) * 70, width: mix(124, 390, pP3), height: 124, borderRadius: 62, background: F.karte, overflow: 'hidden', opacity: kl(pP3 * 3), transform: `rotate(${kipp(f, T.pille3, 5)}deg)`, boxShadow: SCHATTEN}}>
              <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', lineHeight: '120px', fontSize: 64, fontWeight: 700, letterSpacing: '-0.03em', color: F.hellText}}><Wort f={f} at={T.pille3 + 8} i={1}>{INHALT.netz}</Wort></div>
            </div>}
          </>}
        </Camera>
      </div>
    </AbsoluteFill>
  );
};
const Pfeil: React.FC<{g: number}> = ({g}) => (<div style={{position: 'absolute', right: (140 - g) / 2 > 18 ? 18 : 14, top: '50%', marginTop: -g / 2, width: g, height: g, borderRadius: g / 2, background: F.karte}}><svg width={g * 0.46} height={g * 0.46} viewBox="0 0 36 36" style={{position: 'absolute', left: g * 0.27, top: g * 0.27}}><path d="M8 18h20M19 9l9 9-9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>);
const KnopfInhalt: React.FC = () => (<>
  <div style={{position: 'absolute', left: 50, top: 0, lineHeight: '138px', fontSize: 58, fontWeight: 700, letterSpacing: '-0.035em', color: F.karte, whiteSpace: 'nowrap'}}>{INHALT.knopf}</div><Pfeil g={104} />
</>);
const Meldung: React.FC<{text: string}> = ({text}) => (<>
  <div style={{position: 'absolute', left: 40, top: 40, width: 120, height: 120, borderRadius: 32, background: F.karte}}><svg width="64" height="64" viewBox="0 0 24 24" style={{position: 'absolute', left: 28, top: 28}}><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" fill="none" stroke="#fff" strokeWidth="2" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="#fff" strokeWidth="2" strokeLinecap="round" /><path d="M8.6 15.2l2.3 2.3 4.6-4.6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
  <div style={{position: 'absolute', left: 190, top: 30, fontSize: 58, fontWeight: 720, letterSpacing: '-0.035em', color: F.karte, whiteSpace: 'nowrap'}}>{INHALT.meldung}</div>
  <div style={{position: 'absolute', left: 190, top: 110, fontSize: 42, fontWeight: 540, letterSpacing: '-0.02em', color: F.grau, whiteSpace: 'nowrap'}}>{text}</div>
  <div style={{position: 'absolute', right: 40, top: 44, fontSize: 30, fontWeight: 540, color: '#9A9BA3'}}>jetzt</div>
</>);
/** Die Café-Website im Browserfenster: Leiste, Startbild, drei Produkte, Reservierung. Baut sich gestaffelt auf und scrollt. */
const Fenster: React.FC<{f: number; scroll: number; druck: number}> = ({f, scroll, druck}) => {
  const a = (n: number, c: Feder = KLEIN) => fed(f, T.fenster + n, c); const kn = a(24, WORT);
  return (<>
    <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 84, background: F.treffer, opacity: a(2)}}>
      {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 34 + i * 30, top: 33, width: 18, height: 18, borderRadius: 9, background: '#4A4A50'}} />)}
      <div style={{position: 'absolute', left: 220, top: 16, width: 520, height: 52, borderRadius: 26, background: '#2A2A2E', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 28, fontWeight: 520, color: '#D5D6DB'}}><svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#9A9BA3" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#9A9BA3" strokeWidth="2.4" /></svg>{INHALT.adresse}</div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 84, width: 960, height: 1216, overflow: 'hidden', background: '#0E0E10'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 960, transform: `translateY(${-scroll}px)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1216, overflow: 'hidden'}}>
          <Img src={staticFile(INHALT.hero)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '42% 0%', opacity: a(1), transform: `translateY(${scroll * 0.25}px) scale(${1.16 - 0.1 * kl((f - T.fenster) / 120)})`, transformOrigin: '45% 30%'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(12,11,10,.5) 0%, rgba(12,11,10,0) 20%, rgba(12,11,10,0) 36%, rgba(12,11,10,.88) 66%, rgba(12,11,10,.97) 100%)'}} />
          <div style={{position: 'absolute', left: 48, top: 30, fontFamily: SERIF, fontSize: 60, color: '#fff', opacity: a(10), transform: `translateY(${(1 - a(10)) * -16}px)`}}>{INHALT.marke}</div>
          <div style={{position: 'absolute', right: 48, top: 52, width: 54, opacity: a(10)}}><div style={{height: 4, borderRadius: 2, background: '#fff'}} /><div style={{height: 4, borderRadius: 2, background: '#fff', marginTop: 12, marginLeft: 18}} /></div>
          <div style={{position: 'absolute', left: 58, top: 598, fontSize: 26, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,.72)', opacity: a(13)}}>{INHALT.unter}</div>
          <div style={{position: 'absolute', left: 52, top: 640, fontFamily: SERIF, fontSize: 184, lineHeight: 0.94, letterSpacing: '-0.02em', color: '#fff', whiteSpace: 'nowrap'}}>{INHALT.titel.map((t, i) => <div key={t}><Wort f={f} at={T.fenster + 14 + i * 4} i={i}>{t}</Wort></div>)}</div>
          <div style={{position: 'absolute', left: 56, top: 1052, width: 640, height: 124, borderRadius: 62, background: '#fff', transform: `translateY(${(1 - kn) * 46}px) scale(${0.9 + 0.1 * kn})`, opacity: kl(kn * 2)}}><div style={{position: 'absolute', left: 44, top: 0, lineHeight: '122px', fontSize: 56, fontWeight: 700, letterSpacing: '-0.035em', color: F.karte, whiteSpace: 'nowrap'}}>{INHALT.knopf}</div><Pfeil g={96} /></div>
        </div>
        {INHALT.produkte.map(([name, bild], i) => (<div key={name} style={{position: 'absolute', left: 24 + i * 312, top: 1296, width: 288}}>
          <div style={{width: 288, height: 360, borderRadius: 22, overflow: 'hidden'}}><Img src={staticFile(bild)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.12 - 0.1 * kl((f - T.scroll - i * 5) / 50)})`}} /></div>
          <div style={{marginTop: 14, fontFamily: SERIF, fontSize: 46, color: '#fff', textAlign: 'center'}}>{name}</div>
        </div>))}
        <div style={{position: 'absolute', left: 0, top: 1786, width: 960, height: 630, background: '#161618', boxShadow: 'inset 0 1.5px 0 rgba(244,245,247,.12)'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', fontSize: 26, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,.6)'}}>{INHALT.bereich}</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontFamily: SERIF, fontSize: 128, letterSpacing: '-0.02em', color: '#fff', whiteSpace: 'nowrap'}}>{INHALT.bereichTitel}</div>
          {f < T.rad && <div style={{position: 'absolute', left: 140, top: 330, width: 680, height: 140, borderRadius: 70, background: '#fff', transform: `scale(${1 - 0.05 * druck})`}}><KnopfInhalt /></div>}
        </div>
      </div>
    </div>
  </>);
};
