import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, LVOR} from '../tokens/foav-motion-tokens';
import {F} from './Kreis';
import {Geraet} from '../components/geraet';
import {POP, SCHRIFT, fed, kl, lauf, mix} from './Zeig';

/**
 * „Raum“ (Renderings), dritte Bauweise: EINE Fläche, EINE Kamera, kein Schnitt und kein Szenenwechsel.
 * Alles liegt in einem Koordinatensystem (Einheit = Pixel des Raumbilds, das bei Zoom 1 das Bild füllt).
 * Die Kamera (KAMERA) fährt: aus dem Riesenwort in dessen Punkt (der Punkt IST das Raumbild) · bleibt, während der
 * Raum sich einrichtet · zieht zurück und gleitet an drei weiteren Räumen entlang · zieht weiter zurück: der letzte
 * Raum steckt in einem Handy. Kein Verkaufssatz; FOAV nur als kleine Adresse. Texte in INHALT, Zeiten in LVOR.raum.
 */
const T = LVOR.raum;
export const VERLAUF_RAUM = 'linear-gradient(115deg, #1A2BFF 0%, #2F5BFF 55%, #6E9BFF 100%)';
export const INHALT = {
  frage: ['Würdest', 'du', 'hier'], vorn: 'w', hinten: 'hnen?', clip: 'plates/wohnung-verwandlung-60.mp4', start: 'plates/wohnung-verwandlung-0.jpg', tempo: 1.4,
  knopf: ['Einrichten', 'Eingerichtet'], worte: [['Leer', -109], ['Kalt', -59], ['Teppich', 30], ['Sofa', 104], ['Tisch', 134], ['Sessel', 160], ['Vorhänge', 198], ['Licht', 240], ['Derselbe Raum', 292]] as const, jeder: ['Und', 'jetzt'], ende: 'plates/wohnung-verwandlung-ende.jpg',
  // Möbel in der Reihenfolge ihres Auftritts: [Datei, x, y, Breite, Höhe, Art, Ebene]
  teile: [['teppich', 70, 1160, 815, 255, 'roll', 1], ['sofa', 40, 1035, 335, 335, 'links', 6], ['tisch', 385, 1125, 250, 165, 'fall', 8], ['sessel', 600, 1020, 210, 200, 'rechts', 7], ['board', 790, 1060, 250, 275, 'rechts', 4], ['bild', 765, 785, 240, 335, 'fall', 3], ['pflanze', 280, 905, 150, 250, 'wachs', 5], ['lampe', 200, 885, 100, 195, 'wachs', 5], ['vorhang-l', 215, 630, 180, 455, 'vorhang', 0], ['vorhang-r', 645, 630, 190, 465, 'vorhang', 0]] as const,
  // Schildchen: [Text, x, y, Bild im Clip (bei Tempo 1)]
  schilder: [['Teppich', 330, 1500, 50], ['Sofa', 120, 1180, 118], ['Tisch', 560, 1330, 150], ['Sessel', 800, 1130, 196], ['Vorhänge', 560, 640, 226], ['Licht', 150, 860, 262]] as const,
  // [Name, vorher, nachher, Bildbreite, Bildhöhe, Spalten, Zeilen]: das Bild klappt in Kacheln um
  reihe: [['Bad', 'photos/haus/bad-vorher.jpg', 'photos/haus/bad-nachher.jpg', 1200, 1500, 6, 10], ['Haus', 'photos/haus/haus-vorher.jpg', 'photos/haus/haus-nachher.jpg', 1600, 904, 9, 1], ['Café', 'plates/cafe-verwandlung-0.jpg', 'plates/cafe-verwandlung-ende.jpg', 1080, 1920, 0, 0]] as const,
  cafeClip: 'plates/cafe-verwandlung-60.mp4', cafeTempo: 3.8,
  erste: 'Wohnung', marken: ['Vorher', 'Nachher'],
  schluss: ['Aus einem', 'Handyfoto.'], netz: 'foav.de',
} as const;
const AB = 1300; // Abstand der Karten in der Reihe
const FS = 1720; // Schriftgröße des Riesenworts: sein Punkt ist so groß wie das Raumbild breit
/** Kamera: [Bild, Mitte x, Mitte y, Zoom, Drehung]. Dazwischen weich; Zoom wird logarithmisch gemischt. */
const AN = (i: number) => T.reihe + i * T.schritt;
const KAMERA: readonly (readonly [number, number, number, number, number])[] = [
  [0, 2260, 960, 0.115, 0], [T.rein, 2260, 960, 0.124, 0], [T.da, 540, 960, 1, 0], [T.klick, 540, 1010, 1.06, 0.6], [T.klick + 8, 540, 1010, 1.0, 0], [T.fertig, 540, 950, 1.1, -0.6], [T.reihe - 1, 540, 950, 1.16, -0.6],
  [T.reihe, 540 + AB, 860, 0.62, 2], [AN(1) - 62, 540 + AB, 800, 0.74, 0], [AN(1) + 26, 540 + AB, 790, 0.79, -0.8],
  [AN(2) - 62, 540 + 2 * AB, 800, 0.74, 0], [AN(2) + 26, 540 + 2 * AB, 790, 0.79, 0.8],
  [AN(3) - 62, 540 + 3 * AB, 800, 0.74, 0], [T.handy, 540 + 3 * AB, 800, 0.8, 0],
  [T.ende, 540 + 3 * AB, 1790, 0.47, -2.5], [T.frames, 540 + 3 * AB, 1830, 0.44, 0],
];
/** Jede Strecke weich an- und abgebremst; beim Zoomen bleibt das Ziel ruhig im Bild. */
const kamera = (f: number) => {
  let i = 0; while (i < KAMERA.length - 2 && f >= KAMERA[i + 1][0]) i++;
  const a = KAMERA[i], b = KAMERA[i + 1]; const t = lauf(f, a[0], b[0], EASE.inOut); const z = Math.exp(mix(Math.log(a[3]), Math.log(b[3]), t));
  return {x: b[1] + ((a[1] - b[1]) * a[3] * (1 - t)) / z, y: b[2] + ((a[2] - b[2]) * a[3] * (1 - t)) / z, z, r: mix(a[4], b[4], t)};
};
const voll: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
const Schild: React.FC<{children: React.ReactNode; stil?: React.CSSProperties; gross?: number}> = ({children, stil, gross = 46}) => (
  <div style={{position: 'absolute', background: '#fff', borderRadius: 60, padding: `${gross * 0.34}px ${gross * 0.7}px`, ...SCHRIFT, fontSize: gross, color: F.tinte, boxShadow: '0 12px 30px rgba(10,11,14,.22)', display: 'flex', alignItems: 'center', gap: gross * 0.3, ...stil}}>{children}</div>
);
const Tupfen: React.FC<{g: number}> = ({g}) => <span style={{width: g, height: g, borderRadius: g, backgroundImage: VERLAUF_RAUM, display: 'inline-block'}} />;

/** Bild klappt in Kacheln von vorher zu nachher um: jede Kachel dreht sich um ihre Achse, die Welle läuft von links oben. */
const Klappen: React.FC<{vor: string; nach: string; bw: number; bh: number; sp: number; ze: number; t: number}> = ({vor, nach, bw, bh, sp, ze, t}) => {
  const m = Math.max(1080 / bw, 1920 / bh); const gw = bw * m; const gh = bh * m; const ox = (1080 - gw) / 2; const oy = (1920 - gh) / 2; const kw = 1080 / sp; const kh = 1920 / ze;
  return (<>{Array.from({length: sp * ze}, (_, n) => { const c = n % sp; const r = Math.floor(n / sp); const d = (c / sp + (ze > 1 ? r / ze : 0)) / (ze > 1 ? 2 : 1); const e = kl((t * 1.7 - d) / 0.7); const w = EASE.inOut(e); const hoch = Math.sin(w * Math.PI);
    const bild = (src: string) => <Img src={staticFile(src)} style={{position: 'absolute', left: ox - c * kw + 0.5, top: oy - r * kh + 0.5, width: gw, height: gh, maxWidth: 'none'}} />;
    const platz: React.CSSProperties = {position: 'absolute', left: c * kw - 0.5, top: r * kh - 0.5, width: kw + 1, height: kh + 1};
    if (e <= 0 || e >= 1) return <div key={n} style={{...platz, overflow: 'hidden'}}>{bild(e <= 0 ? vor : nach)}</div>;
    const seite = (hinten: boolean): React.CSSProperties => ({position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', transform: hinten ? 'rotateY(180deg)' : undefined});
    return <div key={n} style={{...platz, perspective: 1400, zIndex: 2}}><div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `scale(${1 - 0.14 * hoch}) rotateY(${w * 180}deg)`, boxShadow: `0 ${30 * hoch}px ${60 * hoch}px rgba(0,0,0,${0.35 * hoch})`}}><div style={seite(false)}>{bild(vor)}</div><div style={seite(true)}>{bild(nach)}</div></div></div>; })}</>);
};

export const Raum: React.FC = () => {
  const f = useCurrentFrame();
  useFontReady();
  const k = kamera(f); const k0 = kamera(f - 1);
  const tempo = Math.hypot((k.x - k0.x) * k.z, (k.y - k0.y) * k.z) + Math.abs(Math.log(k.z / k0.z)) * 900; const unscharf = Math.min(7, Math.max(0, tempo - 14) * 0.16);
  // Punkt → Bild: der Kreis um das Raumbild öffnet sich, während die Kamera hineinfährt
  const offen = lauf(f, T.rein + 22, T.da, EASE.inOut);
  const eck = lauf(f, T.reihe, T.reihe + 30) * 80;
  const druck = fed(f, T.klick, {stiffness: 400, damping: 14}); const fertig = fed(f, T.fertig, POP);
  const cx = lauf(f, T.da + 4, T.klick - 2, EASE.out); const raus = lauf(f, T.klick + 10, T.klick + 40, EASE.in);
  const bezel = fed(f, T.handy, {stiffness: 110, damping: 20}); const eng = lauf(f, T.handy, T.handy + 14, EASE.inOut);
  const kipp = lauf(f, T.handy + 22, T.frames, EASE.out); const da = fed(f, T.handy + 6, {stiffness: 200, damping: 20});
  return (
    <AbsoluteFill style={{background: f >= T.reihe ? F.tinte : F.hell, overflow: 'hidden'}}>
      {/* zurück ins Helle: heller Kreis wächst hinter dem Handy */}
      {f >= T.handy && <AbsoluteFill style={{background: F.hell, clipPath: `circle(${lauf(f, T.handy + 2, T.handy + 34, EASE.inOut) * 2300}px at 540px 960px)`}} />}
      <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: `translate(540px, 960px) scale(${k.z}) rotate(${k.r}deg) translate(${-k.x}px, ${-k.y}px)`, filter: unscharf > 0.3 ? `blur(${unscharf / k.z}px)` : undefined}}>
        {/* Riesenwort; sein Punkt ist das Raumbild */}
        {f >= T.wort && f < T.da + 6 && [[INHALT.vorn, {left: -20070, width: 20000, textAlign: 'right'}, 0], [INHALT.hinten, {left: 1150, width: 20000, textAlign: 'left'}, 2]].map(([txt, lage2, ab], n) => <div key={n} style={{position: 'absolute', top: 1500 - 0.77 * FS, whiteSpace: 'nowrap', ...SCHRIFT, fontWeight: 800, fontSize: FS, color: F.tinte, ...(lage2 as React.CSSProperties)}}>
          {(txt as string).split('').map((bst, i) => { const e = fed(f, T.wort + ((ab as number) + i) * 3, {stiffness: 220, damping: 17}); return <span key={i} style={{display: 'inline-block', opacity: kl(e * 3), transform: `translateY(${(1 - e) * ((i + n) % 2 ? 900 : -900)}px)`, ...(bst === '?' ? {color: '#2F5BFF'} : {})}}>{bst}</span>; })}
        </div>)}
        {/* Reihe: drei weitere Räume, rechts vom Raumbild */}
        {f >= T.reihe - 10 && INHALT.reihe.map(([name, vor, nach, bw, bh, sp, ze], i) => { const an = T.reihe + (i + 1) * T.schritt; const w = lauf(f, an - 50, an + 4, EASE.inOut); const letzte = i === 2; const weg = letzte ? 0 : bezel; return (
          <div key={i} style={{position: 'absolute', left: AB * (i + 1), top: (1 - fed(f, T.reihe + 6 + i * 6, {stiffness: 120, damping: 17})) * 900, width: 1080, height: 1920, opacity: 1 - weg, perspective: 3000}}>
            <div style={{position: 'absolute', left: 0, top: -330, ...SCHRIFT, fontWeight: 800, fontSize: 230, color: '#fff', opacity: (1 - bezel) * kl(fed(f, an - 70, POP) * 3), transform: `translateY(${(1 - fed(f, an - 70, POP)) * 120}px)`}}>{name}</div>
            <div style={{position: 'absolute', inset: 0, transform: `rotateY(${Math.max(-26, Math.min(26, ((AB * (i + 1) + 540 - k.x) / AB) * -22)) * (1 - (letzte ? eng : 0))}deg) scale(${1 - 0.06 * Math.min(1, Math.abs(AB * (i + 1) + 540 - k.x) / AB)})`, borderRadius: 80 + (letzte ? 40 * eng : 0), overflow: 'hidden', background: F.tinte, boxShadow: letzte ? undefined : '0 50px 120px rgba(10,11,14,.22)', clipPath: letzte ? `inset(0 ${98 * eng}px round ${80 + 40 * eng}px)` : undefined, opacity: letzte && f >= T.handy + 16 ? 0 : 1}}>
              {letzte ? (<>
                <Img src={staticFile(f < an - 62 ? vor : nach)} style={voll} />
                {f >= an - 62 && f < an - 62 + 300 / INHALT.cafeTempo && <Sequence from={an - 62} layout="none"><OffthreadVideo muted src={staticFile(INHALT.cafeClip)} playbackRate={INHALT.cafeTempo} style={voll} /></Sequence>}
              </>) : <Klappen vor={vor} nach={nach} bw={bw} bh={bh} sp={sp} ze={ze} t={lauf(f, an - 56, an + 16, (x) => x)} />}
              <Schild gross={62} stil={{left: 50, bottom: 50, zIndex: 5, opacity: 1 - (letzte ? bezel : 0)}}><Tupfen g={26} />{INHALT.marken[w > 0.5 ? 1 : 0]}</Schild>
            </div>
          </div>); })}
        {/* das Raumbild: Punkt des Worts, dann Vollbild, dann erste Karte der Reihe */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: f < T.wort + 3 ? 0 : 1 - bezel, transform: `scale(${f < T.rein ? fed(f, T.wort + 3, {stiffness: 220, damping: 17}) : 1})`}}>
          {f >= T.reihe - 10 && <div style={{position: 'absolute', left: 0, top: -330, ...SCHRIFT, fontWeight: 800, fontSize: 230, color: '#fff', opacity: kl(fed(f, T.reihe + 4, POP) * 3), transform: `translateY(${(1 - fed(f, T.reihe + 4, POP)) * 120}px)`}}>{INHALT.erste}</div>}
          <div style={{position: 'absolute', inset: 0, clipPath: offen < 1 ? `inset(${(1 - offen) * 420}px 0px round ${(1 - offen) * 540}px)` : undefined, borderRadius: eck, overflow: 'hidden', boxShadow: eck > 1 ? '0 50px 120px rgba(10,11,14,.22)' : undefined}}>
            <Img src={staticFile(INHALT.start)} style={voll} />
            {f >= T.klick + 4 && f < T.klick + 4 + 356 / INHALT.tempo && <Sequence from={T.klick + 4} layout="none"><OffthreadVideo muted src={staticFile(INHALT.clip)} playbackRate={INHALT.tempo} style={voll} /></Sequence>}
            {f >= T.klick + 4 + 356 / INHALT.tempo && <Img src={staticFile(INHALT.ende)} style={voll} />}
            {/* ein großes Wort je Möbelstück; Wechsel mit Unschärfe von unten nach oben */}
            {INHALT.worte.map(([w, b0], i) => { const an = T.klick + 4 + b0 / INHALT.tempo; const ab = i + 1 < INHALT.worte.length ? T.klick + 4 + INHALT.worte[i + 1][1] / INHALT.tempo : T.fertig - 6; if (f < an - 2 || f > ab + 14) return null; const e = fed(f, an, {stiffness: 200, damping: 20}); const w0 = lauf(f, ab, ab + 12, EASE.in);
              return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', zIndex: 10, ...SCHRIFT, fontWeight: 800, fontSize: w.length > 9 ? 124 : 170, whiteSpace: 'nowrap', color: F.tinte, opacity: kl(e * 2.5) * (1 - w0), filter: `blur(${(1 - Math.min(1, e)) * 18 + w0 * 18}px)`, transform: `translateY(${(1 - e) * 90 - w0 * 90}px)`}}>{w}<span style={{color: '#2F5BFF'}}>.</span></div>; })}
            {/* Ring beim Klick */}
            {f >= T.klick && f < T.klick + 40 && <div style={{position: 'absolute', left: 540 - 80, top: 1710 - 80, width: 160, height: 160, borderRadius: 80, border: '10px solid #2F5BFF', zIndex: 10, opacity: 1 - lauf(f, T.klick, T.klick + 40, EASE.out), transform: `scale(${1 + 9 * lauf(f, T.klick, T.klick + 40, EASE.out)})`}} />}
            {/* Knopf und Zeiger */}
            {f >= T.da - 10 && f < T.reihe + 16 && <div style={{position: 'absolute', left: 250, top: 1640, width: 580, height: 140, borderRadius: 70, background: fertig > 0.5 ? F.tinte : '#fff', color: fertig > 0.5 ? '#fff' : F.tinte, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, ...SCHRIFT, fontSize: 68, zIndex: 11, boxShadow: '0 20px 50px rgba(10,11,14,.3)', opacity: 1 - lauf(f, T.reihe, T.reihe + 14), transform: `translateY(${(1 - fed(f, T.da - 6, POP)) * 300}px) scale(${1 - 0.1 * Math.sin(Math.min(1, druck) * Math.PI) + 0.06 * Math.sin(Math.min(1, fertig) * Math.PI)})`}}>
              <Tupfen g={30} />{INHALT.knopf[fertig > 0.5 ? 1 : 0]}
              {f > T.klick + 6 && f < T.fertig && <span style={{position: 'absolute', left: 0, bottom: 0, height: 10, borderRadius: 5, width: `${lauf(f, T.klick + 6, T.fertig, (x) => x) * 100}%`, backgroundImage: VERLAUF_RAUM}} />}
            </div>}
            {f >= T.da && raus < 1 && <svg width={90} height={110} viewBox="0 0 18 22" style={{position: 'absolute', zIndex: 12, left: mix(980, 650, cx) + raus * 500, top: mix(2000, 1700, cx) + raus * 400, transform: `scale(${1 - 0.18 * Math.sin(Math.min(1, druck) * Math.PI)})`, transformOrigin: '0 0'}}><path d="M1 1 L1 17 L5.4 13.2 L8.4 20 L11.2 18.8 L8.3 12.2 L14 12 Z" fill={F.tinte} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" /></svg>}
          </div>
        </div>
        {/* echtes Handy (Studio-Aufnahme): legt sich um das Café-Bild und kippt dann leicht nach hinten */}
        {f >= T.handy + 6 && <div style={{position: 'absolute', left: 0, top: 0, opacity: kl(da * 2.5), transform: `scale(${1.12 - 0.12 * da})`, transformOrigin: `${AB * 3 + 540}px 960px`}}>
          <Geraet reihe="handy-lieg" p={1 - 0.42 * Math.sin(Math.min(1, kipp * 1.5) * Math.PI) * (1 - 0.35 * kipp) - 0.22 * kipp} x={AB * 3 + 540} y={960} breite={2237} W={884} H={1920} radius={120}><Img src={staticFile(INHALT.reihe[2][2])} style={{...voll, transform: `scale(${1.02 + 0.0004 * (f - T.handy)})`}} /></Geraet>
        </div>}
        {/* Schluss: unter dem Handy */}
        {f >= T.handy + 24 && <div style={{position: 'absolute', left: AB * 3 - 600, top: 2190, width: 2280, textAlign: 'center', ...SCHRIFT, fontWeight: 800, fontSize: 290, lineHeight: 1.06}}>
          {INHALT.schluss.map((z, i) => { const e = fed(f, T.handy + 28 + i * 10, {stiffness: 220, damping: 19}); return <div key={i} style={{opacity: kl(e * 3), transform: `translateY(${(1 - e) * 200}px)`, ...(i ? {backgroundImage: VERLAUF_RAUM, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {color: F.tinte})}}>{z}</div>; })}
          <div style={{display: 'flex', justifyContent: 'center', marginTop: 90}}><div style={{background: F.tinte, color: '#fff', borderRadius: 120, padding: '40px 90px', fontSize: 130, fontWeight: 700, transform: `scale(${fed(f, T.ende + 6, POP)})`}}>{INHALT.netz.slice(0, Math.round(INHALT.netz.length * lauf(f, T.ende + 14, T.ende + 44, (x) => x)))}</div></div>
        </div>}
      </div>
      {f < T.wort + 12 && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - lauf(f, T.wort - 6, T.wort + 8, EASE.in), filter: `blur(${lauf(f, T.wort - 6, T.wort + 8, EASE.in) * 20}px)`, transform: `scale(${1 + 0.25 * lauf(f, T.wort - 6, T.wort + 8, EASE.in)})`}}>
        <div style={{...SCHRIFT, fontWeight: 700, fontSize: 104, color: F.tinte, display: 'flex', gap: 30}}>{INHALT.frage.map((w, i) => { const e = fed(f, 3 + i * 11, {stiffness: 210, damping: 20}); return <span key={i} style={{display: 'inline-block', opacity: kl(e * 2.5), filter: `blur(${(1 - Math.min(1, e)) * 12}px)`, transform: `translateY(${(1 - e) * 60}px)`}}>{w}</span>; })}</div>
      </AbsoluteFill>}
      {f >= T.fertig + 6 && f < T.reihe + 16 && <AbsoluteFill style={{background: F.tinte, clipPath: `circle(${lauf(f, T.fertig + 6, T.fertig + 26, EASE.inOut) * 2300}px at 540px 1840px)`, opacity: 1 - lauf(f, T.reihe, T.reihe + 14, EASE.inOut), alignItems: 'center', justifyContent: 'center'}}>
        <div style={{...SCHRIFT, fontWeight: 800, fontSize: 150, color: '#fff', display: 'flex', gap: 36}}>{INHALT.jeder.map((w, i) => { const e = fed(f, T.fertig + 20 + i * 8, {stiffness: 210, damping: 19}); return <span key={i} style={{display: 'inline-block', opacity: kl(e * 2.5), filter: `blur(${(1 - Math.min(1, e)) * 16}px)`, transform: `translateY(${(1 - e) * 110}px)`}}>{w}{i === 1 && <span style={{color: '#2F5BFF'}}>?</span>}</span>; })}</div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};
