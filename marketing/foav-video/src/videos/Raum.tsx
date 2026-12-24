import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, LVOR} from '../tokens/foav-motion-tokens';
import {F} from './Kreis';
import {Clip, Farbfeld, POP, SCHRIFT, Woerter, fed, kl, lauf, mix} from './Zeig';

/**
 * „Raum“: Film nur über Renderings. Zeigt nur, was passiert (leerer Raum wird eingerichtet); kein Verkaufssatz,
 * FOAV nur als kleine Adresse am Schluss. Ein durchgehender Film ohne Schnitt, jede Szene geht aus einem Teil der
 * vorigen hervor: Punkt wird Bild · Bild wird Kachel · Buchstabe wird Fenster · Vollbild wird Karte · Karte wird
 * dunkler Kreis · Kreis wird Adresse. Texte in INHALT, Zeiten in LVOR.raum.
 */
const T = LVOR.raum;
export const VERLAUF_RAUM = 'linear-gradient(115deg, #0A4D5C 0%, #12A594 30%, #9BE6D2 52%, #FFB59E 78%, #FF5A36 100%)';
const GRUND = '#12A594';
export const INHALT = {
  gross1: 'Leer', leer: 'photos/wohnung-vorher.png', frage: ['Wer', 'zieht', 'hier', 'ein?'],
  kacheln: ['photos/haus/bad-vorher.jpg', 'photos/haus/haus-vorher.jpg', 'photos/haus/cafe-vorher.jpg'],
  titel2: ['Leere', 'Räume'], titel2b: ['schwer', 'vorstellbar.'],
  zeile3: 'Dasselbe', wort3: ['F', 'to.'],
  clip: 'plates/wohnung-verwandlung-60.mp4', titel4: 'Eingerichtet.',
  liste: ['Bad', 'Haus', 'Café'],
  paare: [['photos/haus/bad-vorher.jpg', 'photos/haus/bad-nachher.jpg'], ['photos/haus/haus-vorher.jpg', 'photos/haus/haus-nachher.jpg'], ['photos/haus/cafe-vorher.jpg', 'photos/haus/cafe-nachher.jpg']],
  marken: ['Vorher', 'Nachher'],
  titel6: ['Aus', 'einem'], titel6b: ['Handyfoto.'],
  schluss: ['Mehr', 'braucht', 'es nicht.'], netz: 'foav.de',
} as const;
const vt: React.CSSProperties = {backgroundImage: VERLAUF_RAUM, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
const bild: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
const HART = {stiffness: 150, damping: 20};
/** Rechteck zwischen zwei Lagen mischen. */
type R = {x: number; y: number; w: number; h: number; r: number};
const VOLL: R = {x: 0, y: 0, w: 1080, h: 1920, r: 0};
const KACHEL: R = {x: 40, y: 120, w: 470, h: 564, r: 50};
const KARTE: R = {x: 90, y: 400, w: 900, h: 1330, r: 70};
const lage = (a: R, b: R, t: number): React.CSSProperties => ({position: 'absolute', left: mix(a.x, b.x, t), top: mix(a.y, b.y, t), width: mix(a.w, b.w, t), height: mix(a.h, b.h, t), borderRadius: mix(a.r, b.r, t), overflow: 'hidden'});
const ORTE: readonly [number, number, number, number][] = [[570, 190, 460, 5], [60, 1180, 480, 4], [560, 1230, 470, -4]];
const PUNKT = {x: 872, y: 1040}; // der Punkt hinter „Leer“
const O = {x: 418, y: 1077, d: 152}; // das erste o in „Foto.“
const MITTE = {x: 540, y: 1065}; // Mitte der Karte

export const Raum: React.FC = () => {
  const f = useCurrentFrame();
  useFontReady();
  const st = T.schritt;
  // 1 → 2: Punkt wird Bild
  const a1 = fed(f, 0, {stiffness: 140, damping: 16});
  const iris = lauf(f, T.iris, T.iris + 26, EASE.inOut);
  // 2 → 3: Bild wird Kachel
  const klein = fed(f, T.kachel, HART);
  const weg3 = lauf(f, T.foto - 16, T.foto, EASE.in);
  // 3 → 4: Buchstabe wird Fenster
  const auf = lauf(f, T.fenster, T.fenster + 40, EASE.inOut);
  // 4 → 5: Vollbild wird Karte
  const karte = fed(f, T.liste, HART);
  // 5 → 6: Karte wird dunkler Kreis, 6 → 7: Kreis wird Adresse
  const dunkel = lauf(f, T.dunkel, T.dunkel + 28, EASE.inOut);
  const pille = fed(f, T.pille, {stiffness: 120, damping: 18});
  const lL = f - T.liste - 40;
  return (
    <AbsoluteFill style={{background: F.hell, overflow: 'hidden'}}>
      {/* 1 Riesenwort mit Punkt */}
      {f < T.iris + 30 && <>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 760, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 360, color: F.tinte, opacity: kl(a1 * 2) * (1 - iris), transform: `translateX(-40px) scale(${0.6 + 0.4 * a1 + 0.0006 * f})`, filter: `blur(${(1 - kl(a1 * 1.5)) * 30}px)`}}>{INHALT.gross1}</div>
        <div style={{position: 'absolute', left: PUNKT.x - 36, top: PUNKT.y - 36, width: 72, height: 72, borderRadius: 36, backgroundImage: VERLAUF_RAUM, transform: `scale(${fed(f, 14, POP) * (1 + 0.25 * Math.sin(f / 5) * lauf(f, 30, T.iris))})`}} />
      </>}
      {/* 2 leerer Raum: wächst aus dem Punkt, wird dann zur Kachel */}
      {f >= T.iris && f < T.foto && (() => { const r = mix(36, 1500, iris); return (
        <div style={{position: 'absolute', inset: 0, clipPath: f < T.kachel ? `circle(${r}px at ${PUNKT.x}px ${PUNKT.y}px)` : undefined, opacity: 1 - weg3, transform: `translateX(${-weg3 * 700}px) rotate(${-5 * klein}deg)`}}>
          <div style={{...lage(VOLL, KACHEL, klein), boxShadow: `0 24px 60px rgba(10,11,14,${0.2 * klein})`}}><Img src={staticFile(INHALT.leer)} style={{...bild, transform: `scale(${1.02 + 0.0012 * Math.min(f, T.kachel)})`}} /></div>
        </div>); })()}
      {f >= T.iris + 24 && f < T.kachel + 6 && <div style={{position: 'absolute', left: 0, width: 1080, top: 150, display: 'flex', justifyContent: 'center', opacity: 1 - lauf(f, T.kachel - 8, T.kachel + 4)}}><div style={{background: '#fff', borderRadius: 90, padding: '34px 64px', color: F.tinte, transform: `scale(${fed(f, T.iris + 24, POP)})`}}><Woerter f={f} an={T.iris + 28} w={INHALT.frage} stil={{fontSize: 100, fontWeight: 800}} takt={5} /></div></div>}
      {/* 3 Kacheln */}
      {f >= T.kachel && f < T.foto && <>
        {INHALT.kacheln.map((src, i) => { const [x, y, g, r] = ORTE[i]; const e = fed(f, T.kachel + 8 + i * 5, POP); const l = f - T.kachel; return <div key={i} style={{position: 'absolute', left: x + weg3 * (x > 400 ? 700 : -700), top: y + (y < 800 ? -1 : 1) * 0.2 * l + 8 * Math.sin((l + i * 20) / 24), width: g, height: g * 1.2, borderRadius: 50, overflow: 'hidden', boxShadow: '0 24px 60px rgba(10,11,14,.2)', opacity: kl(e * 3) * (1 - weg3), transform: `scale(${0.3 + 0.7 * e}) rotate(${r * e}deg)`}}><Img src={staticFile(src)} style={bild} /></div>; })}
        <div style={{position: 'absolute', left: 0, width: 1080, top: 790, opacity: 1 - weg3, transform: `scale(${1 - 0.2 * weg3})`}}>
          <div style={{color: F.tinte}}><Woerter f={f} an={T.kachel + 14} w={INHALT.titel2} stil={{fontSize: 170, fontWeight: 800}} /></div>
          <div style={{color: F.grau, marginTop: 14}}><Woerter f={f} an={T.kachel + 60} w={INHALT.titel2b} stil={{fontSize: 104}} takt={5} /></div>
        </div>
      </>}
      {/* 4 „Dasselbe Foto.“: das o ist ein Fenster in den Raum */}
      {f >= T.foto && f < T.fenster + 44 && (() => { const e = fed(f, T.foto + 12, {stiffness: 300, damping: 19}); const raus = lauf(f, T.fenster, T.fenster + 16, EASE.in); const s: React.CSSProperties = {position: 'absolute', top: 940, ...SCHRIFT, fontWeight: 800, fontSize: 270, color: F.tinte, opacity: kl(e * 3) * (1 - raus)}; return (<>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 720, color: F.grau, opacity: 1 - raus}}><Woerter f={f} an={T.foto + 2} w={[INHALT.zeile3]} stil={{fontSize: 170, fontWeight: 800}} /></div>
        <div style={{...s, right: 1080 - (O.x - O.d / 2 - 10), transform: `translateX(${(1 - e) * -200 - raus * 400}px)`}}>{INHALT.wort3[0]}</div>
        <div style={{...s, left: O.x + O.d / 2 + 10, transform: `translateX(${(1 - e) * 200 + raus * 600}px)`}}>{INHALT.wort3[1]}</div>
      </>); })()}
      {/* Fenster: erst Kreis im Wort, dann Vollbild mit dem Clip, dann Karte */}
      {f >= T.foto + 8 && f < T.liste + st + 60 && (() => { const pop = fed(f, T.foto + 16, POP); const r = mix(O.d / 2 * pop, 1500, auf); const k = Math.min(1, Math.max(0.2, r / 400)); const raus = fed(f, T.liste + 40, {stiffness: 130, damping: 18}); return (
        <div style={{position: 'absolute', inset: 0, clipPath: f < T.fenster + 42 ? `circle(${r}px at ${O.x}px ${O.y}px)` : undefined, transform: `translateX(${-raus * 1300}px) rotate(${-raus * 6}deg)`}}>
          {karte > 0.002 && <div style={{position: 'absolute', left: mix(0, KARTE.x, karte) - 30, top: mix(0, KARTE.y, karte) - 30, width: mix(1080, KARTE.w, karte) + 60, height: mix(1920, KARTE.h, karte) + 60, opacity: karte}}><Farbfeld f={f} v={VERLAUF_RAUM} grund={GRUND} stil={{inset: 0, borderRadius: 100, filter: 'blur(10px)'}} /></div>}
          <div style={{...lage(VOLL, KARTE, karte), transform: `scale(${k})`, transformOrigin: `${O.x}px ${O.y}px`, boxShadow: `0 40px 90px rgba(10,11,14,${0.25 * karte})`}}>
            {f < T.fenster ? <Img src={staticFile(INHALT.leer)} style={bild} /> : <Clip von={T.fenster} src={INHALT.clip} ab={0} stil={{position: 'absolute', inset: 0}} />}
          </div>
        </div>); })()}
      {f >= T.wohnt && f < T.liste + 20 && <div style={{position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', justifyContent: 'center', opacity: 1 - lauf(f, T.liste, T.liste + 12)}}><div style={{background: '#fff', borderRadius: 90, padding: '34px 70px', color: F.tinte, transform: `scale(${fed(f, T.wohnt, POP)})`}}><Woerter f={f} an={T.wohnt + 3} w={[INHALT.titel4]} stil={{fontSize: 124, fontWeight: 800}} /></div></div>}
      {/* 5 drei Räume: Reiter oben, Karten wechseln, ein Strich wischt von vorher zu nachher */}
      {f >= T.liste && f < T.dunkel + 30 && <>
        <div style={{position: 'absolute', left: 110, top: 150, display: 'flex', gap: 56}}>
          {INHALT.liste.map((t, i) => { const e = fed(f, T.liste + 6 + i * 4, POP); const an = fed(lL, i * st, POP) * (1 - (i < 2 ? fed(lL, (i + 1) * st, POP) : 0)); return <div key={i} style={{...SCHRIFT, fontSize: 124, fontWeight: 800, color: `rgba(10,11,14,${mix(0.25, 1, an)})`, opacity: kl(e * 3), transform: `translateY(${(1 - e) * -90}px) scale(${1 + 0.06 * an})`, position: 'relative'}}>{t}<span style={{position: 'absolute', left: 0, right: 0, bottom: -22, height: 12, borderRadius: 6, backgroundImage: VERLAUF_RAUM, transform: `scaleX(${an})`, transformOrigin: '0 50%'}} /></div>; })}
        </div>
        {[0, 1, 2].map((i) => { const hk = {stiffness: 130, damping: 18}; const rein = fed(lL, i * st, hk); const raus = i < 2 ? fed(lL, (i + 1) * st, hk) : 0; if (lL < i * st || raus > 0.99) return null; const ll = lL - i * st; const w = lauf(ll, 30, 80); return (
          <div key={i} style={{position: 'absolute', left: KARTE.x + (1 - rein) * 1300 - raus * 1300, top: KARTE.y, width: KARTE.w, height: KARTE.h, transform: `rotate(${(1 - rein) * 6 - raus * 6}deg)`}}>
            <Farbfeld f={ll + i * 80} v={VERLAUF_RAUM} grund={GRUND} stil={{inset: -30, borderRadius: 100, filter: 'blur(10px)'}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 70, overflow: 'hidden', background: '#fff', boxShadow: '0 40px 90px rgba(10,11,14,.25)'}}>
              <Img src={staticFile(INHALT.paare[i][0])} style={{...bild, transform: `scale(${1.03 + 0.0006 * ll})`}} />
              <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - w) * 100}% 0 0)`}}><Img src={staticFile(INHALT.paare[i][1])} style={{...bild, transform: `scale(${1.03 + 0.0006 * ll})`}} /></div>
              <div style={{position: 'absolute', top: 0, bottom: 0, left: w * KARTE.w - 5, width: 10, background: '#fff', boxShadow: '0 0 30px rgba(0,0,0,.4)', opacity: w > 0.005 && w < 0.995 ? 1 : 0}} />
              <div style={{position: 'absolute', left: 40, bottom: 40, background: '#fff', borderRadius: 50, padding: '18px 40px', ...SCHRIFT, fontSize: 60, color: F.tinte}}>{INHALT.marken[w > 0.5 ? 1 : 0]}</div>
            </div>
          </div>); })}
      </>}
      {/* 6 dunkler Kreis wächst aus der Karte, 7 schrumpft zur Adresse */}
      {f >= T.dunkel && (() => { const r = mix(0, 1300, dunkel); const ziel = {x: 340, y: 1130, w: 400, h: 130}; const voll = {x: MITTE.x - r, y: MITTE.y - r, w: 2 * r, h: 2 * r}; const n = Math.round(INHALT.netz.length * lauf(f, T.pille + 26, T.pille + 56, (x) => x)); return (<>
        <div style={{position: 'absolute', left: mix(voll.x, ziel.x, pille), top: mix(voll.y, ziel.y, pille), width: mix(voll.w, ziel.w, pille), height: mix(voll.h, ziel.h, pille), borderRadius: mix(r, 65, pille), background: F.tinte, display: 'flex', alignItems: 'center', justifyContent: 'center', ...SCHRIFT, fontSize: 76, color: '#fff'}}>{f >= T.pille + 20 ? INHALT.netz.slice(0, n) : ''}</div>
        {f < T.pille + 14 && <div style={{position: 'absolute', left: 0, width: 1080, top: 770, opacity: 1 - lauf(f, T.pille - 4, T.pille + 10), transform: `scale(${1 + 0.0008 * (f - T.dunkel)})`}}>
          <div style={{color: '#fff'}}><Woerter f={f} an={T.dunkel + 24} w={INHALT.titel6} stil={{fontSize: 170, fontWeight: 800}} /></div>
          <div style={{...vt, marginTop: 20, opacity: f >= T.dunkel + 36 ? 1 : 0}}><Woerter f={f} an={T.dunkel + 36} w={INHALT.titel6b} stil={{fontSize: 170, fontWeight: 800}} /></div>
        </div>}
        {f >= T.pille + 8 && <div style={{position: 'absolute', left: 0, width: 1080, top: 640, color: F.tinte, transform: `scale(${1 + 0.0005 * (f - T.pille)})`}}>
          <Woerter f={f} an={T.pille + 10} w={INHALT.schluss.slice(0, 2)} stil={{fontSize: 134, fontWeight: 800}} /><div style={{height: 20}} /><Woerter f={f} an={T.pille + 22} w={INHALT.schluss.slice(2)} stil={{fontSize: 134, fontWeight: 800}} />
        </div>}
      </>); })()}
    </AbsoluteFill>
  );
};
