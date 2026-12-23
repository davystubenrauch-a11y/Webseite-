import React from 'react';
import {measureText} from '@remotion/layout-utils';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';

/**
 * „Eins“: Im ganzen Film gibt es nur ein Objekt. Es verwandelt sich ohne Schnitt
 * (Suchfeld → Browserfenster → Handy → Buchungskarte → Mitteilung → Logo). Der Text steht im Objekt.
 * Texte und Fotos stehen in INHALT, Zeiten in LVOR.eins, Farben in F.
 */
const T = LVOR.eins;
export const F = {grund: '#F3F3F5', weiss: '#FAFAFA', grau: '#6E6E73', karte: '#141416', tief: '#0A0B0E', hellText: '#F4F5F7'} as const;
export const INHALT = {satz1: 'Dein Laden ist gut.', satz2: 'Deine Website auch?', adresse: 'dein-laden.de', laden: 'Café Morgenduft', alt: 'Herzlich willkommen', altUnter: 'Ihr Café im Herzen der Stadt', foto: 'photos/gleich/cafe.jpg'} as const;
const FORM = {stiffness: 220, damping: 26} as const; const KLEIN = {stiffness: 400, damping: 28} as const;
const mix = (a: number, b: number, t: number) => a + (b - a) * t; const kl = (v: number) => Math.min(1, Math.max(0, v));
const fed = (f: number, at: number, c: {stiffness: number; damping: number} = FORM) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {...c, mass: 1}}));
const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const huegel = (f: number, a: number, b: number) => Math.sin(kl((f - a) / (b - a)) * Math.PI);
const breite = (t: string, size: number, weight = '650') => measureText({text: t, fontFamily: FONT.family, fontSize: size, fontWeight: weight, letterSpacing: '-0.03em'}).width;

/** Kamera: folgt der Stelle, an der gerade etwas passiert. */
export const Camera: React.FC<{scale: number; x: number; y: number; children: React.ReactNode}> = ({scale, x, y, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 - x * scale}px, ${960 - y * scale}px) scale(${scale})`}}>{children}</div>
);
/** Die eine Form. Größe, Lage, Radius und Farbe kommen von außen (per spring gemischt). */
export const MorphShell: React.FC<{w: number; h: number; x: number; y: number; r: number; farbe: string; neig: number; druck: number; children: React.ReactNode}> = ({w, h, x, y, r, farbe, neig, druck, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: r, background: farbe, overflow: 'hidden', transform: `rotate(${neig}deg) scale(${1 - 0.045 * druck})`, boxShadow: '0 60px 120px rgba(10,11,14,.16), 0 12px 30px rgba(10,11,14,.08), 0 0 0 1.5px rgba(10,11,14,.05)'}}>{children}</div>
);
const Zeiger: React.FC<{x: number; y: number; s: number; da: number; druck: number}> = ({x, y, s, da, druck}) => (
  <svg width={84} height={84} viewBox="0 0 28 28" style={{position: 'absolute', left: x - 12, top: y - 6, transformOrigin: '12px 6px', transform: `scale(${s * da * (1 - 0.16 * druck)})`, opacity: kl(da * 2), filter: 'drop-shadow(0 6px 8px rgba(10,11,14,.3))'}}><path d="M5 2.5v19.2l5.2-4.6 3.2 7.6 3.3-1.4-3.2-7.5h6.9z" fill={F.karte} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
);

export const Eins: React.FC = () => {
  const f = useCurrentFrame(); const bereit = useFontReady(); if (!bereit) return <AbsoluteFill style={{background: F.grund}} />;
  const GR = 76; // Schrift im Suchfeld
  // ── Suchfeld: wächst mit jedem Buchstaben ──
  const n1 = (g: number) => Math.min(INHALT.satz1.length, Math.floor(Math.max(0, g - T.tipp1) / 3) + 1); const getippt = INHALT.satz1.slice(0, n1(f));
  const bTipp = [0, 1, 2].reduce((a, k) => a + breite(INHALT.satz1.slice(0, n1(f - k)), GR), 0) / 3; const b2 = breite(INHALT.satz2, GR);
  const pSatz = fed(f, T.satz2); const pKnopf = fed(f, T.satz2 + 14, KLEIN);
  const nahe = lauf(f, T.klick - 34, T.klick - 6); const feldW = 150 + mix(Math.max(220, bTipp), b2, pSatz) + 56 + 128 * pKnopf; const feldH = 176;
  // ── Zustände der Form ──
  const pF = fed(f, T.fenster); const FW = 960; const FH = 1300;
  const w = mix(feldW, FW, pF); const h = mix(feldH, FH, pF); const r = mix(88, 46, pF); const y = mix(960, 990, pF);
  const tempo = pF - fed(f - 2, T.fenster); const neig = -tempo * 26 + Math.sin(f / 70) * 0.5; const druck = huegel(f, T.klick, T.klick + 14);
  const top = y - h / 2;
  // ── Zeiger (Weltkoordinaten) ──
  const kx = 540 + feldW / 2 - 88; const zDa = fed(f, T.zeiger, KLEIN); const zp = lauf(f, T.zeiger + 4, T.klick - 4);
  const hy = top + 100 + 96 + 250; const mark = lauf(f, T.markiert, T.markiert + 26); const bAlt = breite(INHALT.alt, 74, '750');
  const zu = lauf(f, T.fenster + 30, T.markiert - 4); const zx = f < T.fenster + 30 ? mix(700, kx + 10, zp) + Math.sin(zp * Math.PI) * 50 : mix(kx + 10, 540 - bAlt / 2 - 6, zu) + mark * (bAlt + 12);
  const zy = f < T.fenster + 30 ? mix(1180, 968, zp) : mix(968, hy + 44, zu) + Math.sin(zu * Math.PI) * -60;
  // ── Kamera ──
  const nah = fed(f, T.nah, {stiffness: 90, damping: 22}); const voll = Math.min(1.9, 900 / feldW) * (1 + 0.05 * nahe); const cam = mix(voll, 1, kl(pF * 1.4)) * (1 + 0.03 * kl(f / 170)) + 0.36 * nah + 0.05 * kl((f - T.markiert) / 60); const cx = 540 + Math.sin(f / 90) * 6 + mark * 20 * nah; const cy = mix(960, hy + 10, nah);
  const weg1 = lauf(f, T.fenster, T.fenster + 7, EASE.in); const da2 = kl((pF - 0.6) / 0.3); const lp = lauf(f, T.loescht, T.loescht + 7, EASE.in); const geloescht = lp >= 1; const blink = Math.floor(f / 18) % 2 === 0;
  return (
    <AbsoluteFill style={{background: F.grund, fontFamily: FONT.family, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(1000px 1000px at ${50 + 10 * Math.sin(f / 110)}% ${46 + 6 * Math.cos(f / 80)}%, ${F.weiss} 0%, rgba(250,250,250,0) 72%)`}} />
      <Camera scale={cam} x={cx} y={cy}>
        <MorphShell w={w} h={h} x={540} y={y} r={r} farbe="#FFFFFF" neig={neig} druck={druck}>
          {/* Suchfeld */}
          {weg1 < 1 && <div style={{position: 'absolute', left: 0, top: 0, width: feldW, height: feldH, opacity: 1 - weg1, filter: weg1 > 0 ? `blur(${weg1 * 14}px)` : undefined}}>
            <svg width="68" height="68" viewBox="0 0 34 34" style={{position: 'absolute', left: 50, top: 54}}><circle cx="14.5" cy="14.5" r="9.5" fill="none" stroke={F.grau} strokeWidth="3.6" /><path d="M22 22l8 8" stroke={F.grau} strokeWidth="3.6" strokeLinecap="round" /></svg>
            <div style={{position: 'absolute', left: 150, top: 0, height: feldH, width: 1200, overflow: 'hidden', fontSize: GR, fontWeight: 650, letterSpacing: '-0.03em', color: F.karte, lineHeight: `${feldH}px`, whiteSpace: 'nowrap'}}>
              <div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-pSatz * 110}%)`, opacity: 1 - kl(pSatz * 1.6), filter: pSatz > 0.02 && pSatz < 0.98 ? `blur(${huegel(pSatz, 0, 1) * 8}px)` : undefined}}>{getippt}<span style={{fontWeight: 300, color: F.grau, opacity: n1(f) < INHALT.satz1.length || blink ? 1 : 0}}>|</span></div>
              <div style={{position: 'absolute', left: 0, top: 0}}>{INHALT.satz2.split(' ').map((wort, i) => { const p = fed(f, T.satz2 + 2 + i * 4, {stiffness: 260, damping: 24}); return <span key={i} style={{display: 'inline-block', marginRight: '0.24em', transform: `translateY(${(1 - p) * 110}%)`, opacity: kl(p * 1.8), filter: p < 0.9 ? `blur(${(1 - kl(p)) * 8}px)` : undefined}}>{wort}</span>; })}</div>
            </div>
            <div style={{position: 'absolute', left: feldW - 152, top: 24, width: 128, height: 128, borderRadius: 64, background: F.karte, transform: `scale(${pKnopf * (1 + 0.1 * nahe) * (1 - 0.16 * druck)})`, opacity: f >= T.fenster ? 0 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="52" height="52" viewBox="0 0 36 36"><path d="M8 18h20M19 9l9 9-9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          </div>}
          {f >= T.fenster && da2 < 1 && <div style={{position: 'absolute', left: mix(feldW - 152, 0, pF), top: mix(24, 196, pF), width: mix(128, w, pF), height: mix(128, 500, pF), borderRadius: mix(64, 0, kl(pF * 1.3)), background: `rgb(${Math.round(mix(20, 92, kl(pF * 2.2)))},${Math.round(mix(20, 94, kl(pF * 2.2)))},${Math.round(mix(22, 102, kl(pF * 2.2)))})`, opacity: 1 - da2}} />}
          {/* Browserfenster mit der Standard-Website (feste Maße, Form deckt auf) */}
          {da2 > 0 && <div style={{position: 'absolute', left: (w - FW) / 2, top: (h - FH) / 2, width: FW, height: FH, opacity: da2, filter: da2 < 1 ? `blur(${(1 - da2) * 10}px)` : undefined, transform: `scale(${0.94 + 0.06 * da2})`, color: F.karte}}>
            <div style={{height: 100, background: F.weiss, borderBottom: `2px solid ${F.grund}`}}>{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 38 + i * 34, top: 40, width: 20, height: 20, borderRadius: 10, background: '#DADBE0'}} />)}<div style={{position: 'absolute', left: 250, right: 250, top: 22, height: 56, borderRadius: 28, background: F.grund, textAlign: 'center', lineHeight: '56px', fontSize: 28, fontWeight: 550, color: F.grau}}>{INHALT.adresse}</div></div>
            <div style={{height: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px'}}><div style={{fontSize: 34, fontWeight: 750, letterSpacing: '-0.02em'}}>{INHALT.laden}</div><div style={{display: 'flex', gap: 30, fontSize: 24, color: F.grau}}><span>Start</span><span>Über uns</span><span>Kontakt</span></div></div>
            <div style={{position: 'relative', height: 500, overflow: 'hidden', background: '#8D9099'}}>
              <Img src={staticFile(INHALT.foto)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(.8) brightness(.9)', transform: `scale(${1.06 + 0.02 * Math.sin(f / 60)})`}} />
              <div style={{position: 'absolute', inset: 0, background: 'rgba(60,62,70,.62)'}} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center', color: '#fff'}}>
                <div style={{position: 'relative', display: 'inline-block', fontSize: 74, fontWeight: 750, letterSpacing: '-0.03em', lineHeight: '96px', height: 96}}>
                  {!geloescht && mark > 0 && <div style={{position: 'absolute', left: -8, top: 4, height: 88, width: (bAlt + 16) * mark * (1 - lp), background: 'rgba(250,250,250,.34)', borderRadius: 8}} />}
                  <span style={{position: 'relative', display: 'inline-block', opacity: 1 - lp, filter: lp > 0 ? `blur(${lp * 12}px)` : undefined, transform: `scale(${1 - 0.08 * lp})`}}>{INHALT.alt}</span>
                  {geloescht && <div style={{position: 'absolute', left: '50%', top: 8, width: 5, height: 80, background: '#fff', opacity: blink ? 1 : 0.15, transform: `scaleY(${fed(f, T.loescht + 6, KLEIN)})`}} />}
                </div>
                <div style={{fontSize: 30, marginTop: 8, opacity: 0.85}}>{INHALT.altUnter}</div>
                <div style={{display: 'inline-block', marginTop: 30, padding: '18px 40px', background: 'rgba(250,250,250,.22)', border: '2px solid rgba(250,250,250,.6)', borderRadius: 8, fontSize: 26, fontWeight: 650}}>Mehr erfahren</div>
              </div>
            </div>
            <div style={{textAlign: 'center', padding: '50px 0 0', fontSize: 44, fontWeight: 750, letterSpacing: '-0.025em'}}>Unsere Leistungen</div>
            <div style={{display: 'flex', gap: 30, padding: '40px 56px 0'}}>{['Qualität', 'Tradition', 'Service'].map((t, i) => { const p = fed(f, T.fenster + 22 + i * 4, KLEIN); return <div key={t} style={{flex: 1, textAlign: 'center', transform: `translateY(${(1 - p) * 50}px)`, opacity: kl(p * 2)}}><div style={{width: 104, height: 104, borderRadius: 52, background: F.grund, margin: '0 auto'}} /><div style={{fontSize: 32, fontWeight: 700, marginTop: 18}}>{t}</div><div style={{fontSize: 22, lineHeight: 1.4, color: F.grau, marginTop: 8}}>Hier steht Ihr Text über Ihr Unternehmen.</div></div>; })}</div>
            <div style={{margin: '56px 56px 0', height: 200, borderRadius: 14, background: F.grund}} />
          </div>}
        </MorphShell>
        {f >= T.zeiger && <Zeiger x={zx} y={zy} s={1.5 / Math.pow(cam, 0.5)} da={zDa} druck={druck + huegel(f, T.loescht, T.loescht + 12)} />}
      </Camera>
    </AbsoluteFill>
  );
};
