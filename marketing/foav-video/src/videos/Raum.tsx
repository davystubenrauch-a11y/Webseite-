import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, LVOR} from '../tokens/foav-motion-tokens';
import {F} from './Kreis';
import {Clip, Farbfeld, POP, SCHRIFT, Szene, WEICH, Woerter, fed, kl, lauf, mix} from './Zeig';

/**
 * „Raum“: Film nur über Renderings. Zeigt nur, was passiert (leerer Raum wird eingerichtet); kein Verkaufssatz, keine Aufforderung, FOAV nur als kleine Adresse am Schluss.
 * Bausteine aus Zeig.tsx, eigene Farben (VERLAUF_RAUM). Texte in INHALT, Zeiten in LVOR.raum.
 */
const T = LVOR.raum;
export const VERLAUF_RAUM = 'linear-gradient(115deg, #0A4D5C 0%, #12A594 30%, #9BE6D2 52%, #FFB59E 78%, #FF5A36 100%)';
const GRUND = '#12A594';
export const INHALT = {
  gross1: 'Leer.', leer: 'photos/wohnung-vorher.png', frage: ['Wer', 'zieht', 'hier', 'ein?'],
  kacheln: ['photos/wohnung-vorher.png', 'photos/haus/bad-vorher.jpg', 'photos/haus/haus-vorher.jpg', 'photos/haus/cafe-vorher.jpg'],
  titel2: ['Leere', 'Räume'], titel2b: ['schwer', 'vorstellbar.'],
  gross3: 'Schau.',
  clip: 'plates/wohnung-verwandlung-60.mp4', titel4: ['Dasselbe', 'Foto.'], titel4b: ['Eingerichtet.'],
  liste: ['Bad', 'Haus', 'Café'],
  paare: [['photos/haus/bad-vorher.jpg', 'photos/haus/bad-nachher.jpg'], ['photos/haus/haus-vorher.jpg', 'photos/haus/haus-nachher.jpg'], ['photos/haus/cafe-vorher.jpg', 'photos/haus/cafe-nachher.jpg']],
  marken: ['Vorher', 'Nachher'],
  titel6: ['Aus', 'einem', 'Handyfoto.'],
  schluss: ['Mehr', 'braucht', 'es nicht.'], netz: 'foav.de',
} as const;
const vt: React.CSSProperties = {backgroundImage: VERLAUF_RAUM, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
const ORTE: readonly [number, number, number, number][] = [[40, 120, 470, -5], [570, 190, 460, 5], [60, 1180, 480, 4], [560, 1230, 470, -4]];
const bild: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};

export const Raum: React.FC = () => {
  const f = useCurrentFrame();
  useFontReady();
  const st = T.schritt;
  return (
    <AbsoluteFill style={{background: F.hell, overflow: 'hidden'}}>
      {/* 1 Riesenwort, dann der leere Raum fast bildfüllend */}
      <Szene f={f} von={0} bis={T.s2}>{(l) => { const a = fed(l, 0, {stiffness: 140, damping: 16}); const raus = lauf(l, 38, 48, EASE.in); const k = fed(l, 42, {stiffness: 150, damping: 19}); return (<>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 700, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 380, ...vt, backgroundSize: '160% 160%', backgroundPosition: `${l * 1.4}% 50%`, opacity: kl(a * 2) * (1 - raus), transform: `scale(${0.5 + 0.5 * a + raus * 0.6})`, filter: `blur(${(1 - kl(a * 1.5)) * 30 + raus * 20}px)`}}>{INHALT.gross1}</div>
        {l >= 42 && <div style={{position: 'absolute', left: 90, top: 420 + (1 - k) * 1700, width: 900, height: 1340, transform: `rotate(${(1 - k) * 8}deg)`}}>
          <Farbfeld f={l} v={VERLAUF_RAUM} grund={GRUND} stil={{inset: -30, borderRadius: 100, filter: 'blur(10px)'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 70, overflow: 'hidden', boxShadow: '0 40px 90px rgba(10,11,14,.25)'}}><Img src={staticFile(INHALT.leer)} style={{...bild, transform: `scale(${1.02 + 0.0012 * l})`}} /></div>
        </div>}
        {l >= 60 && <div style={{position: 'absolute', left: 0, width: 1080, top: 190, color: F.tinte}}><Woerter f={l} an={62} w={INHALT.frage} stil={{fontSize: 124, fontWeight: 800}} takt={5} /></div>}
      </>); }}</Szene>
      {/* 2 vier leere Räume als Kacheln */}
      <Szene f={f} von={T.s2} bis={T.s3}>{(l) => (<>
        {INHALT.kacheln.map((src, i) => { const [x, y, g, r] = ORTE[i]; const e = fed(l, 2 + i * 5, POP); const dy = (y < 800 ? -1 : 1) * 0.25 * l; return <div key={i} style={{position: 'absolute', left: x, top: y + dy + 8 * Math.sin((l + i * 20) / 24), width: g, height: g * 1.2, borderRadius: 50, overflow: 'hidden', boxShadow: '0 24px 60px rgba(10,11,14,.2)', opacity: kl(e * 3), transform: `scale(${0.3 + 0.7 * e}) rotate(${r * e}deg)`, filter: `saturate(${mix(1, 0.35, lauf(l, 50, 90))})`}}><Img src={staticFile(src)} style={bild} /></div>; })}
        <div style={{position: 'absolute', left: 0, width: 1080, top: 790, color: F.tinte}}><Woerter f={l} an={10} w={INHALT.titel2} stil={{fontSize: 170, fontWeight: 800}} /></div>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 970, color: F.grau}}><Woerter f={l} an={56} w={INHALT.titel2b} stil={{fontSize: 104}} takt={5} /></div>
      </>)}</Szene>
      {/* 3 Wende */}
      <Szene f={f} von={T.s3} bis={T.s4}>{(l) => { const a = fed(l, 0, {stiffness: 160, damping: 15}); return <div style={{position: 'absolute', left: 0, width: 1080, top: 760, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 260, ...vt, backgroundSize: '180% 180%', backgroundPosition: `${l * 1.6}% 50%`, opacity: kl(a * 2), transform: `translateX(${(1 - a) * -500}px) skewX(${(1 - a) * -14}deg) scale(${1 + 0.0014 * l})`, filter: `blur(${(1 - kl(a * 1.4)) * 26}px)`}}>{INHALT.gross3}</div>; }}</Szene>
      {/* 4 der Raum richtet sich ein, fast bildfüllend */}
      <Szene f={f} von={T.s4} bis={T.s5}>{(l) => { const k = fed(l, 6, {stiffness: 130, damping: 18}); const gross = lauf(l, 150, 210); return (<>
        <Farbfeld f={l + 90} v={VERLAUF_RAUM} grund={GRUND} stil={{inset: 0, transform: `scale(${mix(0.3, 1, lauf(l, 0, 12, EASE.out))})`, borderRadius: mix(300, 0, lauf(l, 0, 12))}} />
        <div style={{position: 'absolute', left: mix(110, 40, gross), top: mix(470, 250, gross) + (1 - k) * 1700, width: mix(860, 1000, gross), height: mix(1300, 1560, gross), borderRadius: 70, overflow: 'hidden', boxShadow: '0 60px 120px rgba(2,40,50,.5)', transform: `rotate(${(1 - k) * 8 + 1.2 * Math.sin(l / 34) * (1 - gross)}deg)`}}><Clip von={T.s4} src={INHALT.clip} ab={0} /></div>
        {l < 150 && <div style={{position: 'absolute', left: 0, width: 1080, top: 210, color: '#fff', opacity: 1 - lauf(l, 140, 150)}}><Woerter f={l} an={10} w={INHALT.titel4} stil={{fontSize: 124, fontWeight: 800}} /></div>}
        {l >= 236 && <div style={{position: 'absolute', left: 90, top: 1540, background: '#fff', borderRadius: 80, padding: '30px 60px', boxShadow: '0 20px 50px rgba(0,0,0,.25)', transform: `scale(${fed(l, 236, POP)})`, color: F.tinte}}><Woerter f={l} an={238} w={INHALT.titel4b} stil={{fontSize: 120, fontWeight: 800}} /></div>}
      </>); }}</Szene>
      {/* 5 drei Räume, je ein Strich wischt von vorher zu nachher */}
      <Szene f={f} von={T.s5} bis={T.s6}>{(l) => (<>
        <div style={{position: 'absolute', left: 110, top: 150, display: 'flex', gap: 56}}>
          {INHALT.liste.map((t, i) => { const e = fed(l, 4 + i * 4, POP); const an = fed(l, i * st + (i ? 0 : 16), POP) * (1 - (i < 2 ? fed(l, (i + 1) * st, POP) : 0)); return <div key={i} style={{...SCHRIFT, fontSize: 124, fontWeight: 800, color: `rgba(10,11,14,${mix(0.25, 1, an)})`, opacity: kl(e * 3), transform: `translateY(${(1 - e) * -90}px) scale(${1 + 0.06 * an})`, position: 'relative'}}>{t}<span style={{position: 'absolute', left: 0, right: 0, bottom: -22, height: 12, borderRadius: 6, backgroundImage: VERLAUF_RAUM, transform: `scaleX(${an})`, transformOrigin: '0 50%'}} /></div>; })}
        </div>
        {[0, 1, 2].map((i) => { const rein = fed(l, i * st + 6, {stiffness: 130, damping: 18}); const raus = i < 2 ? fed(l, (i + 1) * st, {stiffness: 130, damping: 18}) : 0; if (l < i * st || raus > 0.99) return null; const ll = l - i * st; const w = lauf(ll, 34, 84); const B = 900; return (
          <div key={i} style={{position: 'absolute', left: 90 + (1 - rein) * 1200 - raus * 1300, top: 400, width: B, height: 1330, transform: `rotate(${(1 - rein) * 6 - raus * 6}deg)`}}>
            <Farbfeld f={ll + i * 80} v={VERLAUF_RAUM} grund={GRUND} stil={{inset: -30, borderRadius: 100, filter: 'blur(10px)'}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 70, overflow: 'hidden', background: '#fff', boxShadow: '0 40px 90px rgba(10,11,14,.25)'}}>
              <Img src={staticFile(INHALT.paare[i][0])} style={{...bild, transform: `scale(${1.03 + 0.0006 * ll})`}} />
              <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - w) * 100}% 0 0)`}}><Img src={staticFile(INHALT.paare[i][1])} style={{...bild, transform: `scale(${1.03 + 0.0006 * ll})`}} /></div>
              <div style={{position: 'absolute', top: 0, bottom: 0, left: w * B - 5, width: 10, background: '#fff', boxShadow: '0 0 30px rgba(0,0,0,.4)', opacity: w > 0.005 && w < 0.995 ? 1 : 0}} />
              <div style={{position: 'absolute', left: 40, bottom: 40, background: '#fff', borderRadius: 50, padding: '18px 40px', ...SCHRIFT, fontSize: 60, color: F.tinte}}>{INHALT.marken[w > 0.5 ? 1 : 0]}</div>
            </div>
          </div>); })}
      </>)}</Szene>
      {/* 6 wie */}
      <Szene f={f} von={T.s6} bis={T.s7}>{(l) => <div style={{position: 'absolute', left: 0, width: 1080, top: 760, transform: `scale(${1 + 0.0008 * l})`}}>
        <div style={{color: F.tinte}}><Woerter f={l} an={2} w={INHALT.titel6.slice(0, 2)} stil={{fontSize: 170, fontWeight: 800}} /></div>
        <div style={{...vt, marginTop: 20}}><Woerter f={l} an={16} w={INHALT.titel6.slice(2)} stil={{fontSize: 170, fontWeight: 800}} /></div>
      </div>}</Szene>
      {/* 7 Frage an den Zuschauer, Adresse klein */}
      {f >= T.s7 && (() => { const l = f - T.s7; const n = Math.round(INHALT.netz.length * lauf(l, 70, 100, (x) => x)); const p = fed(l, 60, POP); return (<>
        <Farbfeld f={l} v={VERLAUF_RAUM} grund={GRUND} stil={{left: 0, width: 1080, top: 1920 - fed(l, 10, WEICH) * 700, height: 900, filter: 'blur(30px)'}} />
        <div style={{position: 'absolute', left: 0, width: 1080, top: 620, color: F.tinte, transform: `scale(${1 + 0.0005 * l})`}}>
          <Woerter f={l} an={2} w={INHALT.schluss.slice(0, 2)} stil={{fontSize: 134, fontWeight: 800}} /><div style={{height: 20}} /><Woerter f={l} an={14} w={INHALT.schluss.slice(2)} stil={{fontSize: 134, fontWeight: 800}} />
        </div>
        <div style={{position: 'absolute', left: 340, top: 1130, width: 400, height: 130, borderRadius: 65, background: F.tinte, transform: `scale(${p})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...SCHRIFT, fontSize: 76, color: '#fff'}}>{INHALT.netz.slice(0, n)}</div>
      </>); })()}
    </AbsoluteFill>
  );
};
