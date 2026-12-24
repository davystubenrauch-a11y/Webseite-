import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, LVOR} from '../tokens/foav-motion-tokens';
import {F} from './Kreis';
import {POP, SCHRIFT, fed, kl, lauf, mix} from './Zeig';

/**
 * „Raum“ (Renderings), dritte Bauweise: EINE Fläche, EINE Kamera, kein Schnitt und kein Szenenwechsel.
 * Alles liegt in einem Koordinatensystem (Einheit = Pixel des Raumbilds, das bei Zoom 1 das Bild füllt).
 * Die Kamera (KAMERA) fährt: aus dem Riesenwort in dessen Punkt (der Punkt IST das Raumbild) · bleibt, während der
 * Raum sich einrichtet · zieht zurück und gleitet an drei weiteren Räumen entlang · zieht weiter zurück: der letzte
 * Raum steckt in einem Handy. Kein Verkaufssatz; FOAV nur als kleine Adresse. Texte in INHALT, Zeiten in LVOR.raum.
 */
const T = LVOR.raum;
export const VERLAUF_RAUM = 'linear-gradient(115deg, #0A4D5C 0%, #12A594 30%, #9BE6D2 52%, #FFB59E 78%, #FF5A36 100%)';
export const INHALT = {
  wort: 'Leer', clip: 'plates/wohnung-verwandlung-60.mp4', start: 'plates/wohnung-verwandlung-0.jpg', tempo: 1.4,
  knopf: ['Einrichten', 'Eingerichtet'],
  // Schildchen: [Text, x, y, Bild im Clip (bei Tempo 1)]
  schilder: [['Teppich', 330, 1500, 50], ['Sofa', 120, 1180, 118], ['Tisch', 560, 1330, 150], ['Sessel', 800, 1130, 196], ['Vorhänge', 560, 640, 226], ['Licht', 150, 860, 262]] as const,
  reihe: [['Bad', 'photos/haus/bad-vorher.jpg', 'photos/haus/bad-nachher.jpg'], ['Haus', 'photos/haus/haus-vorher.jpg', 'photos/haus/haus-nachher.jpg'], ['Café', 'photos/haus/cafe-vorher.jpg', 'photos/haus/cafe-nachher.jpg']] as const,
  erste: 'Wohnung', marken: ['Vorher', 'Nachher'],
  schluss: ['Aus einem', 'Handyfoto.'], netz: 'foav.de',
} as const;
const AB = 1300; // Abstand der Karten in der Reihe
const FS = 5400; // Schriftgröße des Riesenworts: sein Punkt ist so groß wie das Raumbild breit
/** Kamera: [Bild, Mitte x, Mitte y, Zoom, Drehung]. Dazwischen weich; Zoom wird logarithmisch gemischt. */
const KAMERA: readonly (readonly [number, number, number, number, number])[] = [
  [0, -5200, -700, 0.16, -4], [T.rein, -4700, -500, 0.082, 0], [T.da, 540, 960, 1, 0], [T.klick, 540, 1010, 1.06, 0.6], [T.fertig, 540, 930, 1.14, -0.6],
  [T.reihe + 34, 540 + AB * 0.2, 800, 0.72, 1.5], [T.reihe + T.schritt, 540 + AB, 800, 0.72, 0], [T.reihe + 2 * T.schritt, 540 + 2 * AB, 800, 0.72, 0], [T.reihe + 3 * T.schritt, 540 + 3 * AB, 800, 0.72, 0],
  [T.ende, 540 + 3 * AB, 1790, 0.47, -2.5], [T.frames, 540 + 3 * AB, 1830, 0.44, 0],
];
const kamera = (f: number) => {
  let i = 0; while (i < KAMERA.length - 2 && f >= KAMERA[i + 1][0]) i++;
  const a = KAMERA[i], b = KAMERA[i + 1]; const t = lauf(f, a[0], b[0], EASE.inOut);
  return {x: mix(a[1], b[1], t), y: mix(a[2], b[2], t), z: Math.exp(mix(Math.log(a[3]), Math.log(b[3]), t)), r: mix(a[4], b[4], t)};
};
const voll: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
const Schild: React.FC<{children: React.ReactNode; stil?: React.CSSProperties; gross?: number}> = ({children, stil, gross = 46}) => (
  <div style={{position: 'absolute', background: '#fff', borderRadius: 60, padding: `${gross * 0.34}px ${gross * 0.7}px`, ...SCHRIFT, fontSize: gross, color: F.tinte, boxShadow: '0 12px 30px rgba(10,11,14,.22)', display: 'flex', alignItems: 'center', gap: gross * 0.3, ...stil}}>{children}</div>
);
const Tupfen: React.FC<{g: number}> = ({g}) => <span style={{width: g, height: g, borderRadius: g, backgroundImage: VERLAUF_RAUM, display: 'inline-block'}} />;

export const Raum: React.FC = () => {
  const f = useCurrentFrame();
  useFontReady();
  const k = kamera(f);
  // Punkt → Bild: der Kreis um das Raumbild öffnet sich, während die Kamera hineinfährt
  const offen = lauf(f, T.rein + 14, T.da - 4, EASE.inOut); const radius = mix(540, 1160, offen);
  const eck = lauf(f, T.reihe, T.reihe + 30) * 80;
  const druck = fed(f, T.klick, {stiffness: 400, damping: 14}); const fertig = fed(f, T.fertig, POP);
  const cx = lauf(f, T.da + 4, T.klick - 2, EASE.out); const raus = lauf(f, T.klick + 10, T.klick + 40, EASE.in);
  const bezel = fed(f, T.handy, {stiffness: 110, damping: 20});
  const clipBild = (f - T.klick - 4) * INHALT.tempo;
  return (
    <AbsoluteFill style={{background: F.hell, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: `translate(540px, 960px) scale(${k.z}) rotate(${k.r}deg) translate(${-k.x}px, ${-k.y}px)`}}>
        {/* Riesenwort; sein Punkt ist das Raumbild */}
        {f < T.da + 6 && <div style={{position: 'absolute', left: -20300, width: 20000, top: 1500 - 0.77 * FS, textAlign: 'right', ...SCHRIFT, fontWeight: 800, fontSize: FS, color: F.tinte}}>
          {INHALT.wort.split('').map((b, i) => { const e = fed(f, 2 + i * 4, {stiffness: 220, damping: 17}); return <span key={i} style={{display: 'inline-block', opacity: kl(e * 3), transform: `translateY(${(1 - e) * (i % 2 ? 2600 : -2600)}px) rotate(${(1 - e) * (i % 2 ? 8 : -8)}deg)`}}>{b}</span>; })}
        </div>}
        {/* Reihe: drei weitere Räume, rechts vom Raumbild */}
        {f >= T.reihe - 10 && INHALT.reihe.map(([name, vor, nach], i) => { const an = T.reihe + (i + 1) * T.schritt; const w = lauf(f, an - 44, an + 12, EASE.inOut); const letzte = i === 2; const weg = letzte ? 0 : bezel; return (
          <div key={i} style={{position: 'absolute', left: AB * (i + 1), top: 0, width: 1080, height: 1920, opacity: 1 - weg}}>
            <div style={{position: 'absolute', left: 0, top: -330, ...SCHRIFT, fontWeight: 800, fontSize: 230, color: F.tinte, opacity: (1 - bezel) * kl(fed(f, an - 70, POP) * 3), transform: `translateY(${(1 - fed(f, an - 70, POP)) * 120}px)`}}>{name}</div>
            {letzte && <div style={{position: 'absolute', left: -56 * bezel, top: -56 * bezel, right: -56 * bezel, bottom: -56 * bezel, borderRadius: 80 + 70 * bezel, background: F.tinte, boxShadow: `0 60px 140px rgba(10,11,14,${0.35 * bezel})`}} />}
            <div style={{position: 'absolute', inset: 0, borderRadius: 80, overflow: 'hidden', background: '#ddd', boxShadow: letzte ? undefined : '0 50px 120px rgba(10,11,14,.22)'}}>
              <Img src={staticFile(vor)} style={{...voll, transform: `scale(${1.04 + 0.0004 * (f - an)})`}} />
              <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - w) * 100}% 0 0)`}}><Img src={staticFile(nach)} style={{...voll, transform: `scale(${1.04 + 0.0004 * (f - an)})`}} /></div>
              <div style={{position: 'absolute', top: 0, bottom: 0, left: w * 1080 - 6, width: 12, background: '#fff', boxShadow: '0 0 40px rgba(0,0,0,.4)', opacity: w > 0.004 && w < 0.996 ? 1 : 0}}><div style={{position: 'absolute', left: -44, top: 900, width: 100, height: 100, borderRadius: 50, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,.3)'}} /></div>
              <Schild gross={62} stil={{left: 50, bottom: 50, opacity: 1 - (letzte ? bezel : 0)}}><Tupfen g={26} />{INHALT.marken[w > 0.5 ? 1 : 0]}</Schild>
            </div>
            {letzte && <div style={{position: 'absolute', left: 390, top: 34, width: 300, height: 76, borderRadius: 38, background: F.tinte, transform: `scale(${bezel})`}} />}
          </div>); })}
        {/* das Raumbild: Punkt des Worts, dann Vollbild, dann erste Karte der Reihe */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - bezel}}>
          {f >= T.reihe - 10 && <div style={{position: 'absolute', left: 0, top: -330, ...SCHRIFT, fontWeight: 800, fontSize: 230, color: F.tinte, opacity: kl(fed(f, T.reihe + 4, POP) * 3), transform: `translateY(${(1 - fed(f, T.reihe + 4, POP)) * 120}px)`}}>{INHALT.erste}</div>}
          <div style={{position: 'absolute', inset: 0, clipPath: offen < 1 ? `circle(${radius}px at 540px 960px)` : undefined, borderRadius: eck, overflow: 'hidden', boxShadow: eck > 1 ? '0 50px 120px rgba(10,11,14,.22)' : undefined}}>
            <Img src={staticFile(INHALT.start)} style={voll} />
            <Sequence from={T.klick + 4} layout="none"><OffthreadVideo muted src={staticFile(INHALT.clip)} playbackRate={INHALT.tempo} style={voll} /></Sequence>
            {/* Schildchen zu jedem Möbelstück */}
            {INHALT.schilder.map(([t, x, y, b], i) => { const e = fed(clipBild, b, POP); const weg = lauf(clipBild, b + 70, b + 90, EASE.in); if (clipBild < b || weg >= 1) return null; return <Schild key={i} stil={{left: x, top: y + (1 - e) * 40 - weg * 30, opacity: kl(e * 3) * (1 - weg), transform: `scale(${0.5 + 0.5 * e})`}}><Tupfen g={20} />{t}</Schild>; })}
            {/* Knopf und Zeiger */}
            {f >= T.da - 10 && f < T.reihe + 16 && <div style={{position: 'absolute', left: 250, top: 1640, width: 580, height: 140, borderRadius: 70, background: fertig > 0.5 ? F.tinte : '#fff', color: fertig > 0.5 ? '#fff' : F.tinte, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, ...SCHRIFT, fontSize: 68, boxShadow: '0 20px 50px rgba(10,11,14,.3)', opacity: 1 - lauf(f, T.reihe, T.reihe + 14), transform: `translateY(${(1 - fed(f, T.da - 6, POP)) * 300}px) scale(${1 - 0.1 * Math.sin(Math.min(1, druck) * Math.PI) + 0.06 * Math.sin(Math.min(1, fertig) * Math.PI)})`}}>
              <Tupfen g={30} />{INHALT.knopf[fertig > 0.5 ? 1 : 0]}
              {f > T.klick + 6 && f < T.fertig && <span style={{position: 'absolute', left: 0, bottom: 0, height: 10, borderRadius: 5, width: `${lauf(f, T.klick + 6, T.fertig, (x) => x) * 100}%`, backgroundImage: VERLAUF_RAUM}} />}
            </div>}
            {f >= T.da && raus < 1 && <svg width={90} height={110} viewBox="0 0 18 22" style={{position: 'absolute', left: mix(980, 650, cx) + raus * 500, top: mix(2000, 1700, cx) + raus * 400, transform: `scale(${1 - 0.18 * Math.sin(Math.min(1, druck) * Math.PI)})`, transformOrigin: '0 0'}}><path d="M1 1 L1 17 L5.4 13.2 L8.4 20 L11.2 18.8 L8.3 12.2 L14 12 Z" fill={F.tinte} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" /></svg>}
          </div>
        </div>
        {/* Schluss: unter dem Handy */}
        {f >= T.handy + 10 && <div style={{position: 'absolute', left: AB * 3 - 600, top: 2190, width: 2280, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 290, lineHeight: 1.06}}>
          {INHALT.schluss.map((z, i) => { const e = fed(f, T.handy + 16 + i * 10, {stiffness: 220, damping: 19}); return <div key={i} style={{opacity: kl(e * 3), transform: `translateY(${(1 - e) * 200}px)`, ...(i ? {backgroundImage: VERLAUF_RAUM, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {color: F.tinte})}}>{z}</div>; })}
          <div style={{display: 'flex', justifyContent: 'center', marginTop: 90}}><div style={{background: F.tinte, color: '#fff', borderRadius: 120, padding: '40px 90px', fontSize: 130, fontWeight: 700, transform: `scale(${fed(f, T.ende + 6, POP)})`}}>{INHALT.netz.slice(0, Math.round(INHALT.netz.length * lauf(f, T.ende + 14, T.ende + 44, (x) => x)))}</div></div>
        </div>}
      </div>
    </AbsoluteFill>
  );
};
