import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';
import {Camera} from './Eins';

/**
 * „Satz“: ein durchgehender Satz, erzählt über viele kleine UI-Elemente. Freie große Wörter und UI wechseln sich ab,
 * hell und dunkel wechseln. Texte und Fotos stehen in INHALT, Zeiten in LVOR.satz, Farben in F.
 */
const T = LVOR.satz;
export const F = {hell: '#F3F3F5', weiss: '#FAFAFA', grau: '#6E6E73', karte: '#141416', tief: '#0A0B0E', hellText: '#F4F5F7'} as const;
export const INHALT = {
  satz1: [['Dein', 'Laden'], ['ist', 'gut.']], pille: ['Und', 'online?'], uhr: '22:47', uhrVor: '22:46', satz2: [['Jemand', 'sucht'], ['dich.']],
  suche: 'Café in der Nähe', treffer: [['Café nebenan', '200 m'], ['Café gegenüber', '350 m']], satz3: ['Du', 'fehlst.'], croissant: 'photos/clip-makro.jpg',
} as const;
type Feder = {stiffness: number; damping: number};
const FORM: Feder = {stiffness: 220, damping: 26}; const KLEIN: Feder = {stiffness: 400, damping: 28}; const WORT: Feder = {stiffness: 300, damping: 19}; const POP: Feder = {stiffness: 320, damping: 17};
const mix = (a: number, b: number, t: number) => a + (b - a) * t; const kl = (v: number) => Math.min(1, Math.max(0, v));
const fed = (f: number, at: number, c: Feder = FORM) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {...c, mass: 1}}));
const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** Kippen beim Verwandeln: schlägt aus und federt auf 0 zurück. */
const kipp = (f: number, at: number, grad: number) => grad * (fed(f, at, {stiffness: 420, damping: 30}) - fed(f, at + 2, {stiffness: 110, damping: 11}));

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

export const Satz: React.FC = () => {
  const f = useCurrentFrame(); const bereit = useFontReady(); if (!bereit) return <AbsoluteFill style={{background: F.hell}} />;
  // ── Federn der Abschnitte ──
  const pZu = lauf(f, T.zu, T.zu + 9, EASE.in); const pFoto = fed(f, T.foto, POP); const pP = fed(f, T.pille); const pC = fed(f, T.karte); const pD = fed(f, T.dunkel); const dunkel = lauf(f, T.dunkel, T.dunkel + 10);
  // ── Die Form: Pille → schwarze Karte → Suchfeld ──
  const PX = 250; const PY = 900; // Foto-Mitte
  const wP = 716 * pP; const w = mix(mix(wP, 700, pC), 520, pD); const h = mix(mix(176, 400, pC), 112, pD); const r = mix(mix(88, 64, pC), 56, pD);
  const cx = mix(PX + wP / 2, 540, pC); const cy = mix(mix(PY, 720, pC), 760, pD); const grauW = Math.round(mix(mix(255, 20, kl(pC * 1.3)), 255, kl(pD * 1.3)));
  const neig = kipp(f, T.pille, -4) + kipp(f, T.karte, 7) + kipp(f, T.dunkel, -6);
  const weg1 = lauf(f, T.karte, T.karte + 5, EASE.in); const weg2 = lauf(f, T.dunkel, T.dunkel + 5, EASE.in);
  const fotoWeg = lauf(f, T.karte, T.karte + 6, EASE.in);
  // ── Kamera ──
  const pSchw = fed(f, T.schwenk, {stiffness: 46, damping: 15});
  const kam = (g: number) => mix(1.1, 1.03, fed(g, 0, {stiffness: 30, damping: 14})) + 0.11 * fed(g, T.foto, {stiffness: 120, damping: 20}) - 0.13 * fed(g, T.karte, {stiffness: 120, damping: 20}) - 0.01 * fed(g, T.dunkel) + 0.6 * fed(g, T.nah, {stiffness: 170, damping: 24}) + 0.018 * Math.sin(g / 55);
  const cam = kam(f); const tempo = Math.abs(cam - kam(f - 1));
  const kx = mix(470, 540, fed(f, 3, {stiffness: 50, damping: 14})) + 5 * Math.sin(f / 80); const ky = mix(mix(mix(mix(800, 880, fed(f, 20, {stiffness: 60, damping: 16})), 900, pFoto), 905, pC), 760, pD) + 388 * pSchw + 4 * Math.sin(f / 60);
  // ── Inhalt ──
  const getippt = INHALT.suche.slice(0, Math.max(0, Math.floor((f - T.tippt) / 2))); const blink = Math.floor(f / 16) % 2 === 0;
  const minute = fed(f, T.minute, {stiffness: 300, damping: 22});
  const bg = `rgb(${Math.round(mix(243, 10, dunkel))},${Math.round(mix(243, 11, dunkel))},${Math.round(mix(245, 14, dunkel))})`;
  return (
    <AbsoluteFill style={{background: bg, fontFamily: FONT.family, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - dunkel, background: `radial-gradient(1000px 1000px at ${50 + 10 * Math.sin(f / 110)}% ${46 + 6 * Math.cos(f / 80)}%, ${F.weiss} 0%, rgba(250,250,250,0) 72%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: dunkel, background: `radial-gradient(900px 900px at ${50 + 8 * Math.sin(f / 90)}% 46%, rgba(70,78,104,.3) 0%, rgba(10,11,14,0) 70%)`}} />
      <div style={{position: 'absolute', inset: 0, filter: tempo > 0.012 ? `blur(${Math.min(7, tempo * 90)}px)` : undefined}}>
        <Camera scale={cam} x={kx} y={ky}>
          {/* 0,0–1,4 s: freie Wörter, ziehen sich zum Foto zusammen */}
          {f < T.zu + 10 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${PX}px ${PY}px`, transform: `scale(${1 - 0.82 * pZu})`, opacity: 1 - pZu * pZu, filter: pZu > 0 ? `blur(${pZu * 14}px)` : undefined}}>
            <Zeilen f={f} zeilen={INHALT.satz1} at={[-5, -1, 21, 25]} y={720} size={150} farbe={F.karte} />
          </div>}
          {/* Die Form */}
          {pP > 0.01 && <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: r, background: `rgb(${grauW},${grauW},${Math.min(255, grauW + 2)})`, overflow: 'hidden', transform: `rotate(${neig}deg)`, boxShadow: dunkel > 0.5 ? '0 30px 80px rgba(0,0,0,.5)' : '0 50px 100px rgba(10,11,14,.16), 0 10px 26px rgba(10,11,14,.08), 0 0 0 1.5px rgba(10,11,14,.05)'}}>
            {/* Pille: Und online? */}
            {weg1 < 1 && <div style={{position: 'absolute', left: 152, top: 0, height: 176, lineHeight: '176px', fontSize: 88, fontWeight: 720, letterSpacing: '-0.04em', color: F.karte, whiteSpace: 'nowrap', display: 'flex', gap: '0.22em', opacity: 1 - weg1, filter: weg1 > 0 ? `blur(${weg1 * 12}px)` : undefined}}>{INHALT.pille.map((t, i) => <Wort key={t} f={f} at={T.pille + 9 + i * 4} i={i + 1}>{t}</Wort>)}</div>}
            {/* Karte: große Uhr */}
            {f >= T.karte + 3 && weg2 < 1 && <div style={{position: 'absolute', left: (w - 700) / 2, top: (h - 400) / 2, width: 700, height: 400, opacity: 1 - weg2, filter: weg2 > 0 ? `blur(${weg2 * 12}px)` : undefined, color: F.hellText}}>
              <div style={{position: 'absolute', left: 56, top: 44, display: 'flex', alignItems: 'center', gap: 14, fontSize: 36, fontWeight: 560, color: '#9A9BA3', opacity: fed(f, T.karte + 12, KLEIN), transform: `translateY(${(1 - fed(f, T.karte + 12, KLEIN)) * 20}px)`}}><svg width="34" height="34" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="#9A9BA3" /></svg>Samstag</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 118, height: 230, display: 'flex', justifyContent: 'center', fontSize: 214, fontWeight: 740, letterSpacing: '-0.05em', lineHeight: '230px', fontVariantNumeric: 'tabular-nums'}}>
                {INHALT.uhr.split('').map((z, i) => { const p = fed(f, T.karte + 5 + i * 2, WORT); const letzte = i === INHALT.uhr.length - 1; return (
                  <span key={i} style={{display: 'inline-block', position: 'relative', height: 230, overflow: 'hidden', transform: `translateY(${(1 - p) * 70}px)`, opacity: kl(p * 2) * (z === ':' ? 0.55 + 0.45 * (Math.floor(f / 30) % 2) : 1), filter: p < 0.85 ? `blur(${(1 - p) * 10}px)` : undefined}}>
                    <span style={{display: 'block', transform: letzte ? `translateY(${-minute * 230}px)` : undefined}}>{letzte ? INHALT.uhrVor.slice(-1) : z}</span>
                    {letzte && <span style={{display: 'block', position: 'absolute', left: 0, top: 230, transform: `translateY(${-minute * 230}px)`}}>{z}</span>}
                  </span>); })}
              </div>
            </div>}
            {/* Suchfeld */}
            {f >= T.dunkel + 5 && <div style={{position: 'absolute', left: (w - 520) / 2, top: (h - 112) / 2, width: 520, height: 112, opacity: fed(f, T.dunkel + 6, KLEIN)}}>
              <svg width="40" height="40" viewBox="0 0 34 34" style={{position: 'absolute', left: 34, top: 36}}><circle cx="14.5" cy="14.5" r="9.5" fill="none" stroke={F.grau} strokeWidth="3.8" /><path d="M22 22l8 8" stroke={F.grau} strokeWidth="3.8" strokeLinecap="round" /></svg>
              <div style={{position: 'absolute', left: 92, top: 0, lineHeight: '112px', fontSize: 42, fontWeight: 640, letterSpacing: '-0.03em', color: F.karte, whiteSpace: 'nowrap'}}>{getippt}<span style={{display: 'inline-block', width: 3, height: 44, marginLeft: 3, verticalAlign: '-0.14em', background: F.karte, opacity: getippt.length < INHALT.suche.length || blink ? 1 : 0.12}} /></div>
            </div>}
          </div>}
          {/* Rundes Croissant-Foto: zieht in die Karte ein */}
          {f >= T.foto && fotoWeg < 1 && <div style={{position: 'absolute', left: mix(PX, 540, fotoWeg) - 125, top: mix(PY, 720, fotoWeg) - 125, width: 250, height: 250, borderRadius: 125, overflow: 'hidden', transform: `scale(${pFoto * (1 - fotoWeg)}) rotate(${(1 - pFoto) * -30 + kipp(f, T.pille, 5)}deg)`, boxShadow: '0 30px 60px rgba(10,11,14,.22), 0 0 0 6px #fff'}}>
            <Img src={staticFile(INHALT.croissant)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.25 - 0.1 * kl((f - T.foto) / 80)})`}} />
          </div>}
          {/* 2,8–4,4 s: Jemand sucht dich. */}
          {f >= T.karte && f < T.dunkel + 12 && <Zeilen f={f} zeilen={INHALT.satz2} at={[T.karte + 22, T.karte + 26, T.karte + 30]} y={985} size={138} farbe={dunkel > 0.4 ? F.hellText : F.karte} raus={T.dunkel - 2} />}
          {/* Treffer, leerer Platz */}
          {INHALT.treffer.map(([name, weit], i) => { const p = fed(f, T.treffer[i], WORT); if (p <= 0) return null; return (
            <div key={name} style={{position: 'absolute', left: 280, top: 842 + i * 136, width: 520, height: 116, borderRadius: 30, background: F.karte, boxShadow: '0 0 0 1.5px rgba(244,245,247,.08)', transform: `translateY(${(1 - p) * 46}px) scale(${0.94 + 0.06 * p})`, opacity: kl(p * 2), filter: p < 0.8 ? `blur(${(1 - p) * 8}px)` : undefined}}>
              <div style={{position: 'absolute', left: 26, top: 26, width: 64, height: 64, borderRadius: 32, background: '#26272C'}}><svg width="30" height="30" viewBox="0 0 24 24" style={{position: 'absolute', left: 17, top: 17}}><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="#9A9BA3" /></svg></div>
              <div style={{position: 'absolute', left: 112, top: 22, fontSize: 36, fontWeight: 680, letterSpacing: '-0.03em', color: F.hellText, whiteSpace: 'nowrap'}}>{name}</div>
              <div style={{position: 'absolute', left: 112, top: 68, fontSize: 22, fontWeight: 500, color: '#8A8B93'}}>{weit}</div>
            </div>); })}
          {f >= T.leer && (() => { const p = fed(f, T.leer, POP); return <div style={{position: 'absolute', left: 280, top: 842 + 2 * 136, width: 520, height: 116, borderRadius: 30, border: '3.5px dashed rgba(244,245,247,.7)', background: 'rgba(244,245,247,.05)', boxSizing: 'border-box', transform: `scale(${0.86 + 0.14 * p}) rotate(${kipp(f, T.leer, 3)}deg)`, opacity: kl(p * 2) * (0.8 + 0.2 * Math.sin(f / 8))}} />; })()}
          {f >= T.fehlst - 2 && <div style={{position: 'absolute', left: 0, width: 1080, top: 1258, display: 'flex', justifyContent: 'center', gap: '0.22em', fontSize: 86, fontWeight: 760, letterSpacing: '-0.045em', color: F.hellText, whiteSpace: 'nowrap'}}>{INHALT.satz3.map((t, i) => <Wort key={t} f={f} at={T.fehlst + i * 5} i={i}>{t}</Wort>)}</div>}
        </Camera>
      </div>
    </AbsoluteFill>
  );
};
