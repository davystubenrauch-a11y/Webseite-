import React from 'react';
import {measureText} from '@remotion/layout-utils';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';

/**
 * „Kreis“: Ein Kreis wandert durch den Film. Er ist das O in jedem Wort: erst ein echtes Foto (LOKAL), dann leer (ONLINE?),
 * dann füllt er als Farbe das Bild (Gefunden.), am Ende ist er das O in FOAV. Alles aus Code und vorhandenen Fotos.
 * Der Kreis ist ein einziges Element (Ort, Größe, Inhalt ändern sich, kein Schnitt). Texte in INHALT, Farben in F, Zeiten in LVOR.kreis.
 */
export const F = {hell: '#F3F3F5', tinte: '#0A0B0E', grau: '#6E6E73', hellText: '#F4F5F7', blauTief: '#0A1BC4', blau: '#2563EB', blauHell: '#7CB2FF', warm: '#FF5A36'} as const;
export const INHALT = {
  wort1: ['L', 'O', 'KAL.'], unter1: ['Bei', 'dir', 'schmeckt’s.'], foto: 'photos/satz-croissant.jpg',
  wort2: ['', 'O', 'NLINE?'], unter2: ['Da', 'ist', 'nichts.'],
  wort3: 'Gefunden.', suche: 'Café in der Nähe', treffer: ['Dein Laden', 'Jetzt geöffnet'],
  logo: ['F', 'O', 'AV'], claim: [['Websites', 'für'], ['deinen', 'Laden.']], netz: 'foav.de',
} as const;
const SERIF = '"Instrument Serif", Georgia, serif';

/** Flüssige Farbkugel aus weichen Farbflecken, ganz aus Code. */
export const Kugel: React.FC<{d: number; f?: number; glanz?: number}> = ({d, f = 0, glanz = 1}) => {
  const fleck = (x: number, y: number, g: number, c: string, o = 1): React.CSSProperties => ({position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${g}%`, height: `${g}%`, borderRadius: '50%', background: c, opacity: o, filter: `blur(${d * 0.09}px)`});
  const w = f / 40;
  return (
    <div style={{width: d, height: d, borderRadius: '50%', overflow: 'hidden', position: 'relative', background: F.blauTief, boxShadow: `0 ${d * 0.1}px ${d * 0.28}px rgba(37,99,235,${0.38 * glanz})`}}>
      <div style={fleck(-8 + 6 * Math.sin(w), 34 + 5 * Math.cos(w), 82, F.blau)} />
      <div style={fleck(34 + 8 * Math.cos(w * 0.8), -18 + 6 * Math.sin(w * 1.2), 70, F.blauHell, 0.95)} />
      <div style={{...fleck(50 + 5 * Math.sin(w * 1.3), 52 + 6 * Math.cos(w * 0.7), 62, F.warm, 0.8), filter: `blur(${d * 0.16}px)`}} />
      <div style={fleck(8, 62, 44, '#061089', 0.9)} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', opacity: glanz, background: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,.75), rgba(255,255,255,0) 30%), radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(3,8,60,.55) 100%)'}} />
    </div>
  );
};


const T = LVOR.kreis;
type Feder = {stiffness: number; damping: number};
const WEICH: Feder = {stiffness: 170, damping: 22}; const WORT: Feder = {stiffness: 300, damping: 19}; const POP: Feder = {stiffness: 320, damping: 17};
const mix = (a: number, b: number, t: number) => a + (b - a) * t; const kl = (v: number) => Math.min(1, Math.max(0, v));
const fed = (f: number, at: number, c: Feder = WEICH) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {...c, mass: 1}}));
const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const breite = (t: string, size: number) => (t ? measureText({text: t, fontFamily: FONT.family, fontSize: size, fontWeight: '800', letterSpacing: '-0.045em'}).width : 0);

/** Wort mit Platz für den Kreis: liefert die Lage der beiden Wortteile und die Mitte des Kreises. */
const satz = (teile: readonly string[], size: number, gross: number, y: number) => {
  const d = size * 0.76 * gross; const platz = size * 0.8 * Math.max(1, gross * 0.92) + size * 0.024;
  const a = breite(teile[0], size); const b = breite(teile[2], size); const x0 = (1080 - (a + platz + b)) / 2;
  return {size, d, y, xa: x0, xb: x0 + a + platz, cx: x0 + a + platz / 2, cy: y};
};
const W1 = satz(INHALT.wort1, 232, 1.9, 850); const W2 = satz(INHALT.wort2, 226, 1.0, 870); const W4 = satz(INHALT.logo, 330, 1.04, 760);
const VOLL = {cx: 540, cy: 960, d: 2700};

/** Wortteil, der von der Seite einschlägt und nach oben verschwindet. */
const Teil: React.FC<{f: number; text: string; x: number; y: number; size: number; farbe: string; an: number; ab?: number; von: number}> = ({f, text, x, y, size, farbe, an, ab = 9999, von}) => {
  const e = fed(f, an, WORT); const w = lauf(f, ab, ab + 9, EASE.in);
  if (!text || f < an || w >= 1) return null;
  return <div style={{position: 'absolute', left: x, top: y - size / 2, fontFamily: FONT.family, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: '-0.045em', color: farbe, whiteSpace: 'nowrap', opacity: kl(e * 3) * (1 - w), transform: `translate(${(1 - e) * von}px, ${-w * 120}px) scale(${1 - 0.06 * w})`, filter: `blur(${(1 - kl(e * 1.6)) * 16 + w * 10}px)`}}>{text}</div>;
};
/** Zeile, deren Wörter einzeln und abwechselnd von oben und unten kommen. */
const Zeile: React.FC<{f: number; woerter: readonly string[]; y: number; an: number; ab?: number; stil: React.CSSProperties; abstand?: number}> = ({f, woerter, y, an, ab = 9999, stil, abstand = 0.26}) => {
  const w = lauf(f, ab, ab + 9, EASE.in);
  if (f < an || w >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', gap: `${abstand}em`, whiteSpace: 'nowrap', opacity: 1 - w, transform: `translateY(${-w * 80}px)`, ...stil}}>
      {woerter.map((t, i) => { const e = fed(f, an + i * 5, WORT); return <span key={i} style={{display: 'inline-block', opacity: kl(e * 3), transform: `translateY(${(1 - e) * (i % 2 ? 70 : -70)}px)`, filter: `blur(${(1 - kl(e * 1.6)) * 12}px)`}}>{t}</span>; })}
    </div>
  );
};

export const Kreis: React.FC = () => {
  const f = useCurrentFrame();
  useFontReady();
  // Der Kreis: vier Lagen, dazwischen Federn
  const p12 = fed(f, T.dunkel); const p23 = lauf(f, T.waechst, T.farbe + 6, EASE.inOut); const p34 = fed(f, T.zurueck, {stiffness: 120, damping: 20});
  const schweb = 7 * Math.sin(f / 23);
  let cx = mix(W1.cx, W2.cx, p12); let cy = mix(W1.cy, W2.cy, p12); let d = mix(W1.d, W2.d, p12);
  cx = mix(cx, VOLL.cx, p23); cy = mix(cy, VOLL.cy, p23); d = d * Math.pow(VOLL.d / d, p23);
  cx = mix(cx, W4.cx, p34); cy = mix(cy, W4.cy, p34); d = d * Math.pow(W4.d / d, kl(p34));
  const rein = fed(f, 0, POP); d *= rein * (1 + 0.0004 * Math.min(f, T.dunkel)) * (1 + 0.05 * Math.sin(kl((f - T.fuellt) / 10) * Math.PI));
  const foto = 1 - lauf(f, T.dunkel - 2, T.dunkel + 10); const ring = lauf(f, T.dunkel + 2, T.dunkel + 14) * (1 - lauf(f, T.fuellt, T.fuellt + 8)); const kugel = lauf(f, T.fuellt - 2, T.fuellt + 8);
  const gross = kl(p23 * (1 - p34 * 1.4));
  const dunkel = f < T.farbe ? lauf(f, T.dunkel, T.dunkel + 10) : 0;
  const schub = 1 + 0.035 * (f < T.dunkel ? f / T.dunkel : f < T.waechst ? (f - T.dunkel) / (T.waechst - T.dunkel) : f < T.zurueck ? (f - T.farbe) / (T.zurueck - T.farbe) : kl((f - T.zurueck) / 280));
  // Bild 3: Suche
  const z3 = 1 - lauf(f, T.zurueck - 12, T.zurueck - 2, EASE.in);
  const pille = fed(f, T.pille, POP); const zeichen = Math.round(INHALT.suche.length * lauf(f, T.tippt, T.tippt + 40, (n) => n)); const treffer = fed(f, T.treffer, POP);
  const pille2 = fed(f, T.pille2, POP);
  return (
    <AbsoluteFill style={{background: F.hell, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: F.tinte, opacity: dunkel}} />
      <div style={{position: 'absolute', left: W2.cx - 350, top: W2.cy - 350, width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,.22), rgba(37,99,235,0) 68%)', opacity: dunkel * (0.7 + 0.3 * Math.sin(f / 14))}} />
      <AbsoluteFill style={{transform: `scale(${schub})`, transformOrigin: '50% 46%'}}>
        <Teil f={f} text={INHALT.wort1[0]} x={W1.xa} y={W1.y} size={W1.size} farbe={F.tinte} an={T.wort1} ab={T.dunkel - 6} von={-160} />
        <Teil f={f} text={INHALT.wort1[2]} x={W1.xb} y={W1.y} size={W1.size} farbe={F.tinte} an={T.wort1 + 5} ab={T.dunkel - 4} von={160} />
        <Zeile f={f} woerter={INHALT.unter1} y={W1.y + 200} an={T.unter1} ab={T.dunkel - 8} stil={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 108, lineHeight: 1, color: F.grau}} />
        <Teil f={f} text={INHALT.wort2[2]} x={W2.xb} y={W2.y} size={W2.size} farbe={F.hellText} an={T.wort2} ab={T.waechst + 6} von={220} />
        <Zeile f={f} woerter={INHALT.unter2} y={W2.y + 150} an={T.unter2} ab={T.waechst} stil={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 108, lineHeight: 1, color: 'rgba(244,245,247,.6)'}} />
        <div style={{position: 'absolute', left: cx - d / 2, top: cy - d / 2 + schweb * (1 - gross), width: d, height: d}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', opacity: foto, boxShadow: '0 40px 90px rgba(60,35,10,.32), 0 6px 18px rgba(0,0,0,.14)'}}><Img src={staticFile(INHALT.foto)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + 0.0009 * f}) rotate(${-4 + f * 0.05}deg)`}} /></div>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `${Math.max(4, d * 0.045)}px dashed rgba(244,245,247,.55)`, boxSizing: 'border-box', opacity: ring, transform: `rotate(${f * 0.6}deg) scale(${1 + 0.04 * Math.sin(f / 9)})`}} />
          <div style={{position: 'absolute', left: '50%', top: '50%', width: 600, height: 600, marginLeft: -300, marginTop: -300, opacity: kugel, transform: `scale(${d / 600})`}}><Kugel d={600} f={f} glanz={1 - gross} /></div>
        </div>
        {f >= T.wort3 - 4 && z3 > 0 && (
          <div style={{position: 'absolute', inset: 0, opacity: z3, transform: `translateY(${(1 - z3) * -60}px)`}}>
            <div style={{position: 'absolute', left: 0, width: 1080, top: 590, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 268, lineHeight: 1, color: '#fff', letterSpacing: '-0.02em', whiteSpace: 'nowrap'}}>
              {INHALT.wort3.split('').map((c, i) => { const e = fed(f, T.wort3 + i * 2.2, WORT); return <span key={i} style={{display: 'inline-block', opacity: kl(e * 3), transform: `translateY(${(1 - e) * 110}px) rotate(${(1 - e) * 8}deg)`, filter: `blur(${(1 - kl(e * 1.5)) * 14}px)`}}>{c}</span>; })}
            </div>
            <div style={{position: 'absolute', left: 140, top: 940, width: 800, height: 132, borderRadius: 66, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 46px', boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(3,8,60,.35)', opacity: kl(pille * 3), transform: `scale(${0.6 + 0.4 * pille}) rotate(${(1 - pille) * -5}deg)`}}>
              <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke={F.grau} strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5 21 21" /></svg>
              <span style={{fontFamily: FONT.family, fontWeight: 600, fontSize: 58, letterSpacing: '-0.03em', color: F.tinte, marginLeft: 26, whiteSpace: 'pre'}}>{INHALT.suche.slice(0, zeichen)}</span>
              <span style={{width: 4, height: 62, background: F.blau, marginLeft: 4, opacity: f < T.treffer && Math.floor(f / 16) % 2 === 0 ? 1 : f < T.tippt + 40 ? 1 : 0}} />
            </div>
            <div style={{position: 'absolute', left: 140, top: 1100, width: 800, height: 190, borderRadius: 44, background: 'rgba(255,255,255,.18)', border: '2px solid rgba(255,255,255,.45)', display: 'flex', alignItems: 'center', padding: '0 44px', boxSizing: 'border-box', opacity: kl(treffer * 3), transform: `translateY(${(1 - treffer) * 90}px) rotate(${(1 - treffer) * 4}deg)`}}>
              <div style={{width: 104, height: 104, borderRadius: '50%', overflow: 'hidden', flex: 'none'}}><Img src={staticFile(INHALT.foto)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
              <div style={{marginLeft: 34, fontFamily: FONT.family, color: '#fff', opacity: lauf(f, T.treffer + 2, T.treffer + 10)}}>
                <div style={{fontWeight: 700, fontSize: 66, letterSpacing: '-0.035em', lineHeight: 1.05}}>{INHALT.treffer[0]}</div>
                <div style={{fontWeight: 500, fontSize: 44, letterSpacing: '-0.02em', opacity: 0.85, marginTop: 6}}>{INHALT.treffer[1]}</div>
              </div>
            </div>
          </div>
        )}
        <Teil f={f} text={INHALT.logo[0]} x={W4.xa} y={W4.y} size={W4.size} farbe={F.tinte} an={T.logo} von={-200} />
        <Teil f={f} text={INHALT.logo[2]} x={W4.xb} y={W4.y} size={W4.size} farbe={F.tinte} an={T.logo + 5} von={200} />
        <Zeile f={f} woerter={INHALT.claim[0]} y={W4.y + 230} an={T.claim} abstand={0.22} stil={{fontFamily: FONT.family, fontWeight: 700, fontSize: 124, lineHeight: 1, letterSpacing: '-0.045em', color: F.tinte}} />
        <Zeile f={f} woerter={INHALT.claim[1]} y={W4.y + 358} an={T.claim + 10} abstand={0.22} stil={{fontFamily: FONT.family, fontWeight: 700, fontSize: 124, lineHeight: 1, letterSpacing: '-0.045em', color: F.tinte}} />
        <div style={{position: 'absolute', left: 345, top: W4.y + 560, width: 390, height: 124, borderRadius: 62, background: F.tinte, color: F.hellText, fontFamily: FONT.family, fontWeight: 700, fontSize: 60, letterSpacing: '-0.03em', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: kl(pille2 * 3), transform: `scale(${0.5 + 0.5 * pille2})`}}><span style={{opacity: lauf(f, T.pille2 + 3, T.pille2 + 10)}}>{INHALT.netz}</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
