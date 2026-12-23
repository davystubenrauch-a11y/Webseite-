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
export const INHALT = {
  satz1: ['Dein Laden', 'ist gut.'], satz2: ['Deine Website', 'auch?'], adresse: 'dein-laden.de', laden: 'Café Morgenduft',
  alt: ['Herzlich', 'willkommen'], altUnter: 'Ihr Café im Herzen der Stadt', neu: ['Frisch', 'gebacken.'], foto: 'photos/clip-milch.jpg',
} as const;
const FORM = {stiffness: 220, damping: 26} as const; const KLEIN = {stiffness: 400, damping: 28} as const;
const mix = (a: number, b: number, t: number) => a + (b - a) * t; const kl = (v: number) => Math.min(1, Math.max(0, v));
const fed = (f: number, at: number, c: {stiffness: number; damping: number} = FORM) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {...c, mass: 1}}));
const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const huegel = (f: number, a: number, b: number) => Math.sin(kl((f - a) / (b - a)) * Math.PI);
const breite = (t: string, size: number, weight: string, sperr: string) => measureText({text: t, fontFamily: FONT.family, fontSize: size, fontWeight: weight, letterSpacing: sperr}).width;

/** Kamera: folgt der Stelle, an der gerade etwas passiert. */
export const Camera: React.FC<{scale: number; x: number; y: number; children: React.ReactNode}> = ({scale, x, y, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 - x * scale}px, ${960 - y * scale}px) scale(${scale})`}}>{children}</div>
);
/** Die eine Form. Größe, Lage, Radius und Farbe kommen von außen (per spring gemischt). */
export const MorphShell: React.FC<{w: number; h: number; x: number; y: number; r: number; farbe: string; neig: number; druck: number; children: React.ReactNode}> = ({w, h, x, y, r, farbe, neig, druck, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: r, background: farbe, overflow: 'hidden', transform: `rotate(${neig}deg) scale(${1 - 0.04 * druck})`, boxShadow: '0 60px 120px rgba(10,11,14,.16), 0 12px 30px rgba(10,11,14,.08), 0 0 0 1.5px rgba(10,11,14,.05)'}}>{children}</div>
);
const Zeiger: React.FC<{x: number; y: number; s: number; da: number; druck: number}> = ({x, y, s, da, druck}) => (
  <svg width={84} height={84} viewBox="0 0 28 28" style={{position: 'absolute', left: x - 15, top: y - 7.5, transformOrigin: '15px 7.5px', transform: `scale(${s * (0.6 + 0.4 * da) * (1 - 0.16 * druck)})`, opacity: da, filter: 'drop-shadow(0 6px 8px rgba(10,11,14,.3))'}}><path d="M5 2.5v19.2l5.2-4.6 3.2 7.6 3.3-1.4-3.2-7.5h6.9z" fill={F.karte} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
);

const FW = 920; const FH = 1300; const BT = 196; const BH = 760; // Fenster, Banner darin
const FELD = 900; const RAND = 66; const SP = '-0.04em';

export const Eins: React.FC = () => {
  const f = useCurrentFrame(); const bereit = useFontReady(); if (!bereit) return <AbsoluteFill style={{background: F.grund}} />;
  // ── Suchfeld: zwei Zeilen, wächst in die Höhe, wenn die zweite beginnt ──
  const GR = Math.min(134, (FELD - 2 * RAND) / breite(INHALT.satz2[0], 1, '650', SP)); const ZH = Math.round(GR * 1.12);
  const voll1 = INHALT.satz1.join('\n'); const n1 = Math.min(voll1.length, Math.floor((Math.max(0, f - T.tipp1) * voll1.length) / T.tipp1Ende) + 1);
  const zeile2 = Math.round((T.tipp1Ende * (INHALT.satz1[0].length + 1)) / voll1.length) - 7; const pZeile = fed(f, zeile2);
  const feldH = 2 * RAND + ZH + ZH * pZeile; const pSatz = fed(f, T.satz2); const pKnopf = fed(f, T.satz2 + 8, KLEIN);
  // ── Form ──
  const pF = fed(f, T.fenster); const pB = fed(f, T.banner, {stiffness: 330, damping: 30});
  const w = mix(FELD, FW, pF); const h = mix(feldH, FH, pF); const r = mix(90, 44, pF); const y = mix(960, 975, pF);
  const neig = Math.sin(f / 70) * 0.35 - (pF - fed(f - 2, T.fenster)) * 1.2; const druck = huegel(f, T.klick, T.klick + 12);
  // ── Banner = der Knopf (eine Ebene, alles durchgehend gemischt) ──
  const K = 116; const bL = mix(w - 30 - K, 0, pB); const bT = mix(h - 30 - K, BT, pB); const bW = mix(K, w, pB); const bH = mix(K, BH, pB); const bR = mix(K / 2, 0, kl(pB * 1.15));
  const grauwert = (a: number, b: number) => Math.round(mix(a, b, kl(pB * 1.2))); const bFarbe = `rgb(${grauwert(20, 110)},${grauwert(20, 110)},${grauwert(22, 115)})`;
  // Überschrift im Banner
  const HS = 300 / breite(INHALT.alt[1], 1, '750', '-0.03em'); const HZ = HS * 1.1; const top = 975 - FH / 2; const hx = 540; const hy = top + BT + BH * 0.45;
  const w1 = breite(INHALT.alt[0], HS, '750', '-0.03em'); const w2 = breite(INHALT.alt[1], HS, '750', '-0.03em'); const y1 = hy - HZ / 2; const y2 = hy + HZ / 2;
  const mark = lauf(f, T.markiert, T.markiert + 22); const m1 = kl(mark * 2); const m2 = kl(mark * 2 - 1); const lp = lauf(f, T.loescht, T.loescht + 6, EASE.in);
  const neuVoll = INHALT.neu.join('\n'); const n2 = f < T.tipp2 ? 0 : Math.min(neuVoll.length, Math.floor((f - T.tipp2) / 3) + 1); const neuZeilen = neuVoll.slice(0, n2).split('\n');
  const wN2 = breite(INHALT.neu[1], HS, '750', '-0.03em'); const blink = Math.floor(f / 16) % 2 === 0;
  // ── Kamera ──
  const pZ = fed(f, T.nah, {stiffness: 200, damping: 26}); const cam = mix(1 + 0.05 * kl(f / T.klick) ** 0.9 + 0.012 * kl((f - T.klick) / 30), 2.7, pZ) - 0.08 * lauf(f, T.foto, T.frames) * pZ + 0.03 * kl((f - T.nah) / 140) * pZ;
  const cx = 540 + Math.sin(f / 90) * 4 * (1 - pZ) + (mark - 0.5) * 10 * pZ * (1 - lp); const cy = mix(mix(960, 975, pF), top + BT + BH / 2, pZ) + Math.sin(f / 50) * 3 * pZ;
  // ── Zeiger (Welt): Bogen zum Knopf, Klick bei Ankunft, dann zur Überschrift ──
  const kx = 540 + FELD / 2 - 30 - K / 2; const ky = 960 + (2 * RAND + 2 * ZH) / 2 - 30 - K / 2; const za = lauf(f, T.zeiger, T.klick, EASE.out); const zb = lauf(f, T.klick + 14, T.markiert - 2);
  let zx = mix(380, kx + 6, za) + Math.sin(za * Math.PI) * 150; let zy = mix(1480, ky + 8, za) + Math.sin(za * Math.PI) * 40;
  if (f >= T.klick + 14) { zx = mix(kx + 6, hx - w1 / 2 - 4, zb) - Math.sin(zb * Math.PI) * 60; zy = mix(ky + 8, y1 + 4, zb); }
  if (f >= T.markiert) { zx = m2 > 0 ? mix(hx + w1 / 2 + 4, hx + w2 / 2 + 4, EASE.inOut(m2)) : mix(hx - w1 / 2 - 4, hx + w1 / 2 + 4, m1); zy = mix(y1 + 4, y2 + 4, EASE.inOut(m2)); }
  const zDa = fed(f, T.zeiger, KLEIN) * (1 - lauf(f, T.loescht + 2, T.loescht + 12));
  const weg1 = lauf(f, T.klick, T.klick + 6, EASE.in); const da2 = kl((pF - 0.5) / 0.3); const da3 = kl((pF - 0.86) / 0.12); const pFoto = lauf(f, T.foto, T.foto + 46); const ox = bW / 2 + wN2 / 2 + 8; const oy = BH * 0.45 + HZ / 2;
  const zeile = (t: string, i: number) => { const m = i === 0 ? m1 : m2; return (
    <div key={i} style={{position: 'relative', height: HZ, lineHeight: `${HZ}px`, display: 'table', margin: '0 auto', whiteSpace: 'nowrap'}}>
      <span>{t}</span>
      {m > 0 && <div style={{position: 'absolute', left: -7, top: 2, bottom: 2, width: `calc(${m * 100}% + ${14 * m}px)`, overflow: 'hidden', background: F.hellText, borderRadius: 4}}><span style={{position: 'absolute', left: 7, top: -2, color: F.tief}}>{t}</span></div>}
    </div>); };
  return (
    <AbsoluteFill style={{background: F.grund, fontFamily: FONT.family, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(1000px 1000px at ${50 + 10 * Math.sin(f / 110)}% ${46 + 6 * Math.cos(f / 80)}%, ${F.weiss} 0%, rgba(250,250,250,0) 72%)`}} />
      <Camera scale={cam} x={cx} y={cy}>
        <MorphShell w={w} h={h} x={540} y={y} r={r} farbe="#FFFFFF" neig={neig} druck={druck}>
          {/* Suchfeld-Text */}
          {weg1 < 1 && <div style={{position: 'absolute', left: RAND, top: RAND, width: FELD - 2 * RAND, height: 2 * ZH, overflow: 'hidden', opacity: 1 - weg1, filter: weg1 > 0 ? `blur(${weg1 * 16}px)` : undefined, fontSize: GR, fontWeight: 650, letterSpacing: SP, color: F.karte, lineHeight: `${ZH}px`, whiteSpace: 'pre'}}>
            {pSatz < 0.99 && <div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-pSatz * 70}%)`, opacity: 1 - kl(pSatz * 2.2), filter: pSatz > 0.02 ? `blur(${kl(pSatz * 2) * 10}px)` : undefined}}>{voll1.slice(0, n1)}<span style={{fontWeight: 300, color: F.grau, opacity: n1 < voll1.length || blink ? 1 : 0.1}}>|</span></div>}
            {INHALT.satz2.map((zl, i) => { const p = fed(f, T.satz2 + 3 + i * 5, {stiffness: 300, damping: 26}); return <div key={i} style={{position: 'absolute', left: 0, top: i * ZH, transform: `translateY(${(1 - p) * 90}%)`, opacity: kl(p * 1.6), filter: p < 0.92 ? `blur(${(1 - kl(p)) * 10}px)` : undefined}}>{zl}</div>; })}
          </div>}
          {/* Fenster: Leiste, Menü und Inhalt unter dem Banner */}
          {da2 > 0 && <div style={{position: 'absolute', left: (w - FW) / 2, top: 0, width: FW, height: FH, opacity: da2, filter: da2 < 1 ? `blur(${(1 - da2) * 8}px)` : undefined, color: F.karte}}>
            <div style={{height: 100, background: F.weiss, borderBottom: `2px solid ${F.grund}`}}>{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 38 + i * 34, top: 40, width: 20, height: 20, borderRadius: 10, background: '#DADBE0'}} />)}<div style={{position: 'absolute', left: 230, right: 230, top: 22, height: 56, borderRadius: 28, background: F.grund, textAlign: 'center', lineHeight: '56px', fontSize: 28, fontWeight: 550, color: F.grau}}>{INHALT.adresse}</div></div>
            <div style={{height: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px'}}><div style={{fontSize: 34, fontWeight: 750, letterSpacing: '-0.02em'}}>{INHALT.laden}</div><div style={{display: 'flex', gap: 30, fontSize: 24, color: F.grau}}><span>Start</span><span>Über uns</span><span>Kontakt</span></div></div>
            <div style={{position: 'absolute', left: 0, right: 0, top: BT + BH + 44, opacity: da3, textAlign: 'center', fontSize: 42, fontWeight: 750, letterSpacing: '-0.025em'}}>Unsere Leistungen</div>
            <div style={{position: 'absolute', left: 50, right: 50, top: BT + BH + 124, opacity: da3, display: 'flex', gap: 26}}>{['Qualität', 'Tradition', 'Service'].map((t, i) => { const p = fed(f, T.banner + 20 + i * 3, KLEIN); return <div key={t} style={{flex: 1, textAlign: 'center', transform: `translateY(${(1 - p) * 40}px)`, opacity: kl(p * 2)}}><div style={{width: 84, height: 84, borderRadius: 42, background: F.grund, margin: '0 auto'}} /><div style={{fontSize: 28, fontWeight: 700, marginTop: 12}}>{t}</div></div>; })}</div>
          </div>}
          {/* Der Knopf wird zum Banner */}
          {pKnopf > 0 && <div style={{position: 'absolute', left: bL, top: bT, width: bW, height: bH, borderRadius: bR, background: bFarbe, overflow: 'hidden', transform: f < T.banner ? `scale(${pKnopf * (1 - 0.14 * druck)})` : undefined}}>
            {pB < 0.5 && <svg width="50" height="50" viewBox="0 0 36 36" style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -25, marginTop: -25, opacity: 1 - lauf(f, T.klick + 1, T.klick + 6)}}><path d="M8 18h20M19 9l9 9-9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            {/* Kaffeefoto breitet sich vom Textcursor aus */}
            {pFoto > 0 && (() => { const R = pFoto * 1000; const m = `radial-gradient(circle ${R}px at ${ox}px ${oy}px, #000 ${Math.max(0, R - 70)}px, transparent ${R}px)`; return <div style={{position: 'absolute', inset: 0, WebkitMaskImage: m, maskImage: m}}><Img src={staticFile(INHALT.foto)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.16 - 0.08 * pFoto})`}} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,11,14,.18), rgba(10,11,14,.42))'}} /></div>; })()}
            {pB > 0.3 && <div style={{position: 'absolute', left: '50%', top: '45%', width: 0, height: 0, opacity: kl((pB - 0.3) / 0.25), filter: pB < 0.7 ? `blur(${(0.7 - pB) * 20}px)` : undefined}}>
              <div style={{position: 'absolute', left: -400, width: 800, top: -HZ, color: '#fff', fontSize: HS, fontWeight: 750, letterSpacing: '-0.03em', textAlign: 'center'}}>
                {lp < 1 && <div style={{opacity: 1 - lp, filter: lp > 0 ? `blur(${lp * 8}px)` : undefined, transform: `scale(${1 - 0.06 * lp})`}}>{INHALT.alt.map(zeile)}</div>}
                {lp >= 1 && <div style={{whiteSpace: 'nowrap'}}>{[0, 1].map((i) => <div key={i} style={{height: HZ, lineHeight: `${HZ}px`}}>{neuZeilen[i] ?? ''}{i === neuZeilen.length - 1 && <span style={{display: 'inline-block', width: 3, height: HS * 0.86, marginLeft: 3, verticalAlign: '-0.1em', background: '#fff', opacity: n2 < neuVoll.length || blink ? 1 : 0.15}} />}</div>)}</div>}
                <div style={{fontSize: 19, fontWeight: 450, marginTop: 8, opacity: 0.85}}>{INHALT.altUnter}</div>
                <div style={{display: 'inline-block', marginTop: 16, padding: '9px 22px', background: 'rgba(250,250,250,.18)', border: '1.5px solid rgba(250,250,250,.6)', borderRadius: 5, fontSize: 16, fontWeight: 650}}>Mehr erfahren</div>
              </div>
            </div>}
          </div>}
        </MorphShell>
        {f >= T.zeiger && zDa > 0.01 && <Zeiger x={zx} y={zy} s={1.3 / cam} da={zDa} druck={druck} />}
      </Camera>
    </AbsoluteFill>
  );
};
