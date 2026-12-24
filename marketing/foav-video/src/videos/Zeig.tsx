import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';
import {F, Kugel} from './Kreis';

/**
 * „Zeig“: FOAV stellt sich vor. Aufbau und Rhythmus folgen einem Produktfilm, den die Gründer als Vorbild geschickt haben
 * (Riesenwort, Farbfeld, Kacheln, Kugel, Liste mit Bild daneben, Schalter, laufende Liste, Adresse). Wörter, Bilder, Clips
 * und Farben sind unsere eigenen. Texte in INHALT, Zeiten in LVOR.zeig, Farben in F und VERLAUF.
 */
const T = LVOR.zeig;
export const VERLAUF = `linear-gradient(115deg, ${F.blauTief} 0%, ${F.blau} 28%, ${F.blauHell} 52%, #FF8A5C 78%, ${F.warm} 100%)`;
export const INHALT = {
  gross1: 'Du', feld1: 'hast etwas', feld2: 'aufgebaut.',
  titel2: ['Ein', 'Café.'], clip2: 'plates/cafe-verwandlung-60.mp4',
  titel3: ['Einen', 'Laden.'], titel3b: ['Das', 'sollte', 'man', 'sehen.'],
  kacheln: ['cafe', 'essen', 'kuchen', 'laden', 'garten', 'haus', 'bad', 'wohnung'].map((n) => `photos/gleich/${n}.jpg`),
  gross4: 'Jetzt', marken: ['Website', 'Werbevideo', 'Rendering', 'Bewertungen'],
  vor: 'Das ist', logo: 'FOAV', adresse: 'dein-laden.de',
  liste: ['Websites', 'Werbevideos', 'Renderings', 'NFC-Platten'],
  bild: {web: 'screens/klar/neu.jpg', film: 'plates/foto-lebt-60.mp4', raum: 'plates/wohnung-verwandlung-60.mp4', platte: 'photos/nfc-1-gross.jpg'},
  schalter: ['Alles', 'aus', 'einer', 'Hand'],
  aufgaben: ['Texte schreiben', 'Fotos aufbereiten', 'Animationen bauen', 'Fürs Handy anpassen', 'Hosting einrichten', 'Impressum anlegen', 'Clips schneiden', 'Räume einrichten', 'Platten gravieren'],
  zusage: ['Entwurf', 'in', '7', 'Tagen.'], fest: ['Festpreis.', 'Kein', 'Abo.'], netz: 'foav.de',
} as const;
export type Feder = {stiffness: number; damping: number};
export const WORT: Feder = {stiffness: 300, damping: 19}; export const POP: Feder = {stiffness: 320, damping: 17}; export const WEICH: Feder = {stiffness: 170, damping: 22};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t; export const kl = (v: number) => Math.min(1, Math.max(0, v));
export const fed = (f: number, at: number, c: Feder = WEICH) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {...c, mass: 1}}));
export const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const SCHRIFT: React.CSSProperties = {fontFamily: FONT.family, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap'};
export const verlaufText: React.CSSProperties = {backgroundImage: VERLAUF, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};

/** Wörter kommen einzeln, abwechselnd von oben und unten. */
export const Woerter: React.FC<{f: number; an: number; w: readonly string[]; stil?: React.CSSProperties; takt?: number}> = ({f, an, w, stil, takt = 5}) => (
  <div style={{display: 'flex', justifyContent: 'center', gap: '0.24em', ...SCHRIFT, ...stil}}>
    {w.map((t, i) => { const e = fed(f, an + i * takt, WORT); return <span key={i} style={{display: 'inline-block', opacity: kl(e * 3), transform: `translateY(${(1 - e) * (i % 2 ? 80 : -80)}px)`, filter: `blur(${(1 - kl(e * 1.6)) * 12}px)`}}>{t}</span>; })}
  </div>
);
/** Szene mit eigener Zeit; geht am Ende nach vorn weg. */
export const Szene: React.FC<{f: number; von: number; bis: number; grund?: string; children: (l: number, dauer: number) => React.ReactNode}> = ({f, von, bis, grund, children}) => {
  if (f < von || f >= bis) return null;
  const weg = lauf(f, bis - 9, bis, EASE.in);
  return <AbsoluteFill style={{background: grund}}><AbsoluteFill style={{opacity: 1 - weg, transform: `scale(${1 + 0.1 * weg})`, filter: weg > 0.01 ? `blur(${weg * 14}px)` : undefined}}>{children(f - von, bis - von)}</AbsoluteFill></AbsoluteFill>;
};
/** Farbfeld mit weichen Streifen, das atmet. */
export const Farbfeld: React.FC<{f: number; stil?: React.CSSProperties; v?: string; grund?: string}> = ({f, stil, v = VERLAUF, grund = F.blau}) => (
  <div style={{position: 'absolute', overflow: 'hidden', background: grund, ...stil}}>
    <div style={{position: 'absolute', inset: '-30%', backgroundImage: v, transform: `rotate(${f * 0.5}deg) scale(1.4)`, filter: 'blur(40px)'}} />
    <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,.16) 0 2px, rgba(255,255,255,0) 2px 46px)', opacity: 0.5}} />
  </div>
);
export const Clip: React.FC<{von: number; src: string; ab?: number; stil?: React.CSSProperties}> = ({von, src, ab = 0, stil}) => (
  <Sequence from={von} layout="none"><OffthreadVideo muted src={staticFile(src)} startFrom={ab} style={{width: '100%', height: '100%', objectFit: 'cover', ...stil}} /></Sequence>
);
const ORTE: readonly [number, number, number, number][] = [[80, 330, 250, -7], [760, 300, 230, 6], [30, 570, 210, 5], [830, 1010, 220, -5], [120, 1180, 240, 6], [740, 1150, 260, -6], [420, 250, 200, 3], [440, 1330, 210, -3]];

export const Zeig: React.FC = () => {
  const f = useCurrentFrame();
  useFontReady();
  const st = T.schritt;
  return (
    <AbsoluteFill style={{background: F.hell, overflow: 'hidden'}}>
      {/* 1 Riesenwort, dann Farbfeld, das zur Pille wird */}
      <Szene f={f} von={0} bis={T.s2}>{(l) => { const a = fed(l, 0, {stiffness: 140, damping: 16}); const raus = lauf(l, 44, 54, EASE.in); const feld = fed(l, 50, WEICH); const eng = fed(l, 100, POP); return (<>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 640, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 560, ...verlaufText, backgroundSize: '160% 160%', backgroundPosition: `${l * 1.2}% 50%`, opacity: kl(a * 2) * (1 - raus), transform: `scale(${0.5 + 0.5 * a + raus * 0.5})`, filter: `blur(${(1 - kl(a * 1.5)) * 30 + raus * 20}px)`}}>{INHALT.gross1}</div>
        {l >= 50 && <Farbfeld f={l} stil={{left: mix(90, 190, eng), top: mix(700, 800, eng), width: mix(900, 700, eng), height: mix(500, 200, eng), borderRadius: mix(250, 100, eng), opacity: kl(feld * 2), transform: `scale(${0.7 + 0.3 * feld})`, filter: `blur(${mix(26, 0, eng)}px)`}} />}
        {l >= 56 && l < 104 && <div style={{position: 'absolute', left: 0, width: 1080, top: 890, color: '#fff', opacity: 1 - lauf(l, 96, 104)}}><Woerter f={l} an={58} w={INHALT.feld1.split(' ')} stil={{fontSize: 130}} /></div>}
        {l >= 100 && <div style={{position: 'absolute', left: 0, width: 1080, top: 843, color: '#fff'}}><Woerter f={l} an={104} w={[INHALT.feld2]} stil={{fontSize: 116}} /></div>}
      </>); }}</Szene>
      {/* 2 Farbe füllt das Bild, Clip steigt als Karte auf */}
      <Szene f={f} von={T.s2} bis={T.s3}>{(l) => { const k = fed(l, 10, {stiffness: 150, damping: 18}); return (<>
        <Farbfeld f={l + 150} stil={{inset: 0, transform: `scale(${mix(0.3, 1, lauf(l, 0, 12, EASE.out))})`, borderRadius: mix(300, 0, lauf(l, 0, 12))}} />
        <div style={{position: 'absolute', left: 0, width: 1080, top: 300, color: '#fff'}}><Woerter f={l} an={8} w={INHALT.titel2} stil={{fontSize: 190, fontWeight: 800}} /></div>
        <div style={{position: 'absolute', left: 150, top: 560, width: 780, height: 1060, borderRadius: 70, overflow: 'hidden', boxShadow: '0 60px 120px rgba(4,10,80,.5)', transform: `translateY(${(1 - k) * 900}px) rotate(${(1 - k) * 9 + 1.5 * Math.sin(l / 30)}deg) scale(${1 + 0.0004 * l})`}}><Clip von={T.s2} src={INHALT.clip2} ab={150} /></div>
      </>); }}</Szene>
      {/* 3 Kacheln um ein Wort */}
      <Szene f={f} von={T.s3} bis={T.s4}>{(l) => (<>
        {INHALT.kacheln.map((src, i) => { const [x, y, g, r] = ORTE[i]; const e = fed(l, 2 + i * 3, POP); const dx = (x + g / 2 - 540) * 0.0009 * l; const dy = (y + g / 2 - 900) * 0.0009 * l; return <div key={i} style={{position: 'absolute', left: x + dx, top: y + dy + 8 * Math.sin((l + i * 20) / 24), width: g, height: g * 1.15, borderRadius: 40, overflow: 'hidden', boxShadow: '0 24px 60px rgba(10,11,14,.18)', opacity: kl(e * 3), transform: `scale(${0.3 + 0.7 * e}) rotate(${r * e}deg)`}}><Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>; })}
        {l < 84 && <div style={{position: 'absolute', left: 0, width: 1080, top: 830, color: F.tinte, opacity: 1 - lauf(l, 76, 84)}}><Woerter f={l} an={10} w={INHALT.titel3} stil={{fontSize: 150, fontWeight: 800}} /></div>}
        {l >= 80 && <div style={{position: 'absolute', left: 0, width: 1080, top: 860, color: F.tinte}}><Woerter f={l} an={84} w={INHALT.titel3b} stil={{fontSize: 84}} takt={4} /></div>}
      </>)}</Szene>
      {/* 4 Riesenwort */}
      <Szene f={f} von={T.s4} bis={T.s5}>{(l) => { const a = fed(l, 0, {stiffness: 160, damping: 15}); return <div style={{position: 'absolute', left: 0, width: 1080, top: 690, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 400, ...verlaufText, backgroundSize: '180% 180%', backgroundPosition: `${l * 1.6}% 50%`, opacity: kl(a * 2), transform: `translateX(${(1 - a) * -500}px) skewX(${(1 - a) * -14}deg) scale(${1 + 0.0012 * l})`, filter: `blur(${(1 - kl(a * 1.4)) * 26}px)`}}>{INHALT.gross4}</div>; }}</Szene>
      {/* 5 Kugel mit Marken */}
      <Szene f={f} von={T.s5} bis={T.s6}>{(l) => { const a = fed(l, 0, POP); const d = 520 * a * (1 + 0.0008 * l); return (<>
        <div style={{position: 'absolute', left: 540 - d / 2, top: 900 - d / 2 + 10 * Math.sin(l / 20), width: d, height: d}}><div style={{width: 600, height: 600, transform: `scale(${d / 600})`, transformOrigin: '0 0'}}><Kugel d={600} f={l * 2} /></div></div>
        {INHALT.marken.map((t, i) => { const e = fed(l, 16 + i * 9, POP); const w = (-0.9 + i * 1.75) + l * 0.004; const x = 540 + Math.cos(w) * 400 * (i % 2 ? 1 : 0.9); const y = 900 + Math.sin(w) * 520; return <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * e})`, opacity: kl(e * 3), background: '#fff', borderRadius: 50, padding: '22px 40px', boxShadow: '0 16px 40px rgba(10,11,14,.14)', ...SCHRIFT, fontSize: 56, color: F.tinte, display: 'flex', alignItems: 'center', gap: 18}}><span style={{width: 20, height: 20, borderRadius: 10, backgroundImage: VERLAUF}} />{t}</div>; })}
      </>); }}</Szene>
      {/* 6 Vorstellung */}
      <Szene f={f} von={T.s6} bis={T.s7}>{(l) => (<>
        {l < 40 && <div style={{position: 'absolute', left: 0, width: 1080, top: 820, opacity: 1 - lauf(l, 32, 40), ...verlaufText}}><Woerter f={l} an={2} w={INHALT.vor.split(' ')} stil={{fontSize: 170, fontWeight: 800}} /></div>}
        {l >= 36 && <div style={{position: 'absolute', left: 0, width: 1080, top: 760, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 320, color: F.tinte, transform: `scale(${0.7 + 0.3 * fed(l, 36, POP) + 0.0006 * l})`, opacity: kl(fed(l, 36, POP) * 3)}}>{INHALT.logo}</div>}
      </>)}</Szene>
      {/* 7 Adresse tippen */}
      <Szene f={f} von={T.s7} bis={T.s8}>{(l) => { const n = Math.round(INHALT.adresse.length * lauf(l, 22, 70, (x) => x)); const hoch = lauf(l, 104, 134, EASE.in); return (<>
        <Farbfeld f={l + 60} stil={{inset: 0, transform: `scale(${mix(0.2, 1, lauf(l, 0, 12, EASE.out))})`, borderRadius: mix(400, 0, lauf(l, 0, 12))}} />
        <div style={{position: 'absolute', left: 90, top: 800 - hoch * 1500, width: 900, height: 210, borderRadius: 105, background: 'rgba(255,255,255,.22)', border: '3px solid rgba(255,255,255,.55)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 70px', transform: `scale(${0.6 + 0.4 * fed(l, 8, POP)}) scale(${1 + 0.0005 * l})`, opacity: kl(fed(l, 8, POP) * 3), filter: `blur(${hoch * 10}px)`}}>
          <span style={{...SCHRIFT, fontSize: 118, color: '#fff'}}>{INHALT.adresse.slice(0, n)}</span><span style={{width: 6, height: 120, background: '#fff', marginLeft: 6, opacity: l < 76 || Math.floor(l / 14) % 2 ? 1 : 0}} />
        </div>
      </>); }}</Szene>
      {/* 8 Liste mit Bild: das Herzstück */}
      <Szene f={f} von={T.s8} bis={T.s9}>{(l) => (<>
        <div style={{position: 'absolute', left: 90, top: 270}}>
          {INHALT.liste.map((t, i) => { const e = fed(l, 4 + i * 4, WORT); const an = fed(l, i * st + (i ? 0 : 20), POP) * (1 - fed(l, (i + 1) * st, POP) * (i < 3 ? 1 : 0)); return <div key={i} style={{...SCHRIFT, fontSize: 104, height: 118, color: `rgba(10,11,14,${mix(0.28, 1, an)})`, opacity: kl(e * 3), transform: `translateX(${(1 - e) * -120 + an * 54}px)`, position: 'relative'}}><span style={{position: 'absolute', left: -50, top: 40, width: 30, height: 30, borderRadius: 15, backgroundImage: VERLAUF, transform: `scale(${an})`}} />{t}</div>; })}
        </div>
        {[0, 1, 2, 3].map((i) => { const rein = fed(l, i * st + 8, {stiffness: 130, damping: 18}); const raus = i < 3 ? fed(l, (i + 1) * st, {stiffness: 130, damping: 18}) : 0; if (l < i * st || raus > 0.99) return null; const ll = l - i * st; return (
          <div key={i} style={{position: 'absolute', left: 170, top: 790 + (1 - rein) * 1300 - raus * 1500, width: 740, height: 880, transform: `rotate(${(1 - rein) * 7 - raus * 7}deg)`}}>
            <Farbfeld f={ll + i * 80} stil={{inset: -34, borderRadius: 96, filter: 'blur(10px)'}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 64, overflow: 'hidden', background: '#fff', boxShadow: '0 40px 90px rgba(10,11,14,.22)'}}>
              {i === 0 && <Img src={staticFile(INHALT.bild.web)} style={{width: '100%', transform: `translateY(${-lauf(ll, 40, 130) * 620}px)`}} />}
              {i === 1 && <Clip von={T.s8 + st} src={INHALT.bild.film} ab={20} />}
              {i === 2 && <Clip von={T.s8 + 2 * st} src={INHALT.bild.raum} ab={120} />}
              {i === 3 && <Img src={staticFile(INHALT.bild.platte)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.001 * ll})`}} />}
            </div>
          </div>); })}
      </>)}</Szene>
      {/* 9 Schalter */}
      <Szene f={f} von={T.s9} bis={T.s11}>{(l) => { const a = fed(l, 0, POP); const an = fed(l, 34, POP); return (<>
        {INHALT.kacheln.map((src, i) => { const [x, y, g, r] = ORTE[i]; const e = fed(l, 40 + i * 3, POP); const rand = [x < 400 ? -60 : 60, y < 800 ? -80 : 80]; return <div key={i} style={{position: 'absolute', left: x + rand[0], top: y + rand[1] + (y > 600 && y < 1000 ? (i % 2 ? 300 : -330) : 0), width: g, height: g * 1.15, borderRadius: 40, overflow: 'hidden', opacity: kl(e * 3), transform: `scale(${0.3 + 0.7 * e}) rotate(${r}deg)`, boxShadow: '0 24px 60px rgba(10,11,14,.18)'}}><Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>; })}
        <div style={{position: 'absolute', left: 0, width: 1080, top: 760, color: F.tinte}}><Woerter f={l} an={36} w={INHALT.schalter} stil={{fontSize: 92}} takt={4} /></div>
        <div style={{position: 'absolute', left: 400, top: 900, width: 280, height: 150, borderRadius: 75, background: an > 0.5 ? undefined : '#C9C9CF', backgroundImage: an > 0.5 ? VERLAUF : undefined, transform: `scale(${a})`, boxShadow: '0 16px 40px rgba(10,11,14,.16)'}}><div style={{position: 'absolute', top: 15, left: 15 + an * 130, width: 120, height: 120, borderRadius: 60, background: '#fff', boxShadow: '0 6px 16px rgba(0,0,0,.2)'}} /></div>
      </>); }}</Szene>
      {/* 11 laufende Liste */}
      <Szene f={f} von={T.s11} bis={T.s12}>{(l) => { const pos = INHALT.aufgaben.reduce((s, _, i) => s + fed(l, 10 + i * 17, {stiffness: 260, damping: 24}), 0); return (
        <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, WebkitMaskImage: 'linear-gradient(180deg, transparent 12%, #000 34%, #000 62%, transparent 84%)', maskImage: 'linear-gradient(180deg, transparent 12%, #000 34%, #000 62%, transparent 84%)'}}>
          {[...INHALT.aufgaben, ...INHALT.aufgaben].map((t, i) => { const y = 900 + (i - pos) * 150; const nah = kl(1 - Math.abs(i - pos)); return <div key={i} style={{position: 'absolute', left: 190, top: y - 50, ...SCHRIFT, fontSize: 92, color: `rgba(10,11,14,${mix(0.25, 1, nah)})`, transform: `translateX(${nah * 30}px)`}}><span style={{position: 'absolute', left: -62, top: 32, width: 30, height: 30, borderRadius: 15, backgroundImage: VERLAUF, transform: `scale(${nah})`}} />{t}</div>; })}
        </div>); }}</Szene>
      {/* 12 Zusage */}
      <Szene f={f} von={T.s12} bis={T.s14}>{(l) => <div style={{position: 'absolute', left: 0, width: 1080, top: 830, color: F.tinte, transform: `scale(${1 + 0.0006 * l})`}}><Woerter f={l} an={2} w={INHALT.zusage} stil={{fontSize: 104, fontWeight: 800}} /></div>}</Szene>
      {/* 14 Festpreis */}
      <Szene f={f} von={T.s14} bis={T.s16}>{(l) => (<>
        <Farbfeld f={l} stil={{left: 0, width: 1080, top: 1920 - fed(l, 20, WEICH) * 760, height: 900, filter: 'blur(30px)'}} />
        <div style={{position: 'absolute', left: 0, width: 1080, top: 700, color: F.tinte}}><Woerter f={l} an={2} w={[INHALT.fest[0]]} stil={{fontSize: 200, fontWeight: 800}} /></div>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 920, ...verlaufText}}><Woerter f={l} an={22} w={INHALT.fest.slice(1)} stil={{fontSize: 200, fontWeight: 800}} /></div>
      </>)}</Szene>
      {/* 16 Adresse */}
      {f >= T.s16 && (() => { const l = f - T.s16; const n = Math.round(INHALT.netz.length * lauf(l, 6, 36, (x) => x)); const k = fed(l, 44, POP); return (<>
        <div style={{position: 'absolute', left: 540 - 130, top: 560 + 8 * Math.sin(l / 22), width: 260, height: 260, transform: `scale(${k})`}}><div style={{width: 600, height: 600, transform: 'scale(0.4333)', transformOrigin: '0 0'}}><Kugel d={600} f={l * 2} /></div></div>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 880, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 190, color: F.tinte, transform: `scale(${1 + 0.0003 * l})`}}>{INHALT.netz.slice(0, n)}<span style={{display: 'inline-block', width: 8, height: 170, background: F.blau, marginLeft: 8, verticalAlign: 'middle', opacity: l < 40 || Math.floor(l / 16) % 2 ? 1 : 0}} /></div>
      </>); })()}
    </AbsoluteFill>
  );
};
