import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {CANVAS, COLOR, EASE, FAHRT, TYPE, withAlpha} from '../tokens/foav-motion-tokens';
import {Foto, Leuchtrand, ab, an, io, mix} from './motion/bausteine';
import {SEITE, SEITEN} from './motion/webseiten';
import {wortbreite} from './reels/schrift';
import {ramp} from './raum/rampe';

/** Eine Einstellung ohne Schnitt: Suchfeld im Makro → es öffnet sich zur Website → Ebenen im Raum → Wand aus Websites. */
const {width: W, height: H} = CANVAS;
const T = FAHRT;
const L = COLOR.studioWhite;
const N = T.nacht;

/** Kamerabahn durch Stützpunkte ohne Halt und ohne Überschwingen (monotone kubische Kurve). */
type Punkt = readonly [f: number, cx: number, cy: number, z: number, rx: number, ry: number, rz: number];
const kurve = (f: number, k: readonly Punkt[], s: number) => {
  const n = k.length;
  if (f <= k[0][0]) return k[0][s];
  if (f >= k[n - 1][0]) return k[n - 1][s];
  const d = (i: number) => (k[i + 1][s] - k[i][s]) / (k[i + 1][0] - k[i][0]);
  const m = (i: number) => (i <= 0 ? d(0) : i >= n - 1 ? d(n - 2) : d(i - 1) * d(i) <= 0 ? 0 : (2 * d(i - 1) * d(i)) / (d(i - 1) + d(i)));
  const i = k.findIndex((p, j) => j < n - 1 && f < k[j + 1][0]);
  const h = k[i + 1][0] - k[i][0];
  const t = (f - k[i][0]) / h;
  const [t2, t3] = [t * t, t * t * t];
  return (2 * t3 - 3 * t2 + 1) * k[i][s] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * k[i + 1][s] + (t3 - t2) * h * m(i + 1);
};

/** Feine Zeile: Buchstaben kommen nacheinander aus dem Dunkel, ganz ruhig. */
const Zeile: React.FC<{readonly f: number; readonly at: number; readonly out: number; readonly text: string; readonly y: number; readonly size: number}> = ({f, at, out, text, y, size}) => {
  if (f < at || f > out + 34) return null;
  const spur = -0.042 + 0.012 * ramp(f, at, out + 34, 0, 1, (t) => t);
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: y, textAlign: 'center', fontFamily: TYPE.family, fontWeight: 500, fontSize: size, lineHeight: 1.1, letterSpacing: `${spur}em`, color: L, whiteSpace: 'pre'}}>
      {[...text].map((c, i) => {
        const p = an(f, at + i * 1.6, 40);
        const q = ab(f, out + i * 0.6, 24);
        const u = (1 - p) * 14 + q * 12;
        return <span key={i} style={{display: 'inline-block', opacity: p * (1 - q), filter: u > 0.2 ? `blur(${u}px)` : undefined, transform: `translateY(${(1 - p) * size * 0.28 - q * size * 0.2}px)`}}>{c === ' ' ? '\u00a0' : c}</span>;
      })}
    </div>
  );
};

const FRAGE = 'Hat dein Café eine Website?';
const FELD = {w: 900, h: 132, text: 54} as const;
const FENSTER = {w: 900, h: 1200} as const;
const breite = (s: string) => wortbreite(s, FELD.text, 500);
const kanteX = (n: number) => -FELD.w / 2 + 58 + breite(FRAGE.slice(0, n));

const Fenster: React.FC<{readonly f: number; readonly ry: number}> = ({f, ry}) => {
  const auf = io(f, T.auf);
  const [s0, s1, s2, s3] = T.schichten;
  const e = io(f, [s0 - 26, s1 + 20]) * (1 - io(f, [s2, s3]));
  const w = mix(FELD.w, FENSTER.w, auf);
  const h = mix(FELD.h, FENSTER.h, auf);
  const r = mix(FELD.h / 2, 46, auf);
  const n = Math.max(0, Math.min(FRAGE.length, Math.floor(ramp(f, T.tippen[0], T.tippen[1], 0, FRAGE.length + 0.99, (t) => t))));
  const weg = ab(f, T.enter, 18);
  const druck = ramp(f, T.enter - 8, T.enter, 0, 1, EASE.in) - ramp(f, T.enter, T.enter + 26, 0, 1, EASE.out);
  const bild = an(f, T.auf[0] + 8, 60);
  const bildNr = String(1 + (Math.floor(f / 4) % 36)).padStart(2, '0');
  const platz: React.CSSProperties = {position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h};
  const ebene = (z: number, p: number, style: React.CSSProperties, kind: React.ReactNode, key: string) => (p > 0 ? <div key={key} style={{position: 'absolute', transform: `translateZ(${z * e}px) translateY(${(1 - p) * 60}px)`, opacity: p, ...style}}>{kind}</div> : null);
  const glanz = 50 + ry * 2.6;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d', transform: `scale(${1 - 0.015 * druck})`}}>
      {/* Das Bild leuchtet auf den Raum dahinter */}
      <div style={{position: 'absolute', left: -w * 0.8, top: -h * 0.72, width: w * 1.6, height: h * 1.44, filter: 'blur(110px) saturate(1.3)', opacity: 0.5 * bild, transform: `translateZ(${-260 - 120 * e}px)`}}><div style={{position: 'absolute', inset: '16%', overflow: 'hidden'}}><Foto src="screens/morgenduft/platz-01.jpg" /></div></div>
      <div style={{...platz, borderRadius: r, overflow: 'hidden', transform: `translateZ(${-90 * e}px)`, backgroundColor: T.rauch, backgroundImage: `linear-gradient(180deg, ${withAlpha(L, 0.13)}, ${withAlpha(L, 0.03)} 60%, ${withAlpha(L, 0.07)})`, boxShadow: `inset 0 1.5px 0 ${withAlpha(L, 0.4)}, inset 0 0 0 1px ${withAlpha(L, 0.1)}, 0 70px 160px ${withAlpha(COLOR.obsidian, 0.8)}`}}>
        {bild > 0 ? <div style={{position: 'absolute', inset: 0, opacity: bild}}><Foto src={`screens/morgenduft/platz-${bildNr}.jpg`} ort="50% 72%" s={1.22 - 0.1 * bild - 0.06 * ramp(f, T.auf[0], T.frames, 0, 1, EASE.drift)} /><div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(180deg, ${withAlpha(N, 0.62)}, ${withAlpha(N, 0.12)} 46%, ${withAlpha(N, 0)} 66%, ${withAlpha(N, 0.5)})`}} /></div> : null}
        {/* Lichtstreif wandert mit dem Blickwinkel über das Glas */}
        <div style={{position: 'absolute', inset: '-30%', backgroundImage: `linear-gradient(112deg, ${withAlpha(L, 0)} ${glanz - 16}%, ${withAlpha(L, 0.13)} ${glanz}%, ${withAlpha(L, 0.03)} ${glanz + 3}%, ${withAlpha(L, 0)} ${glanz + 20}%)`}} />
      </div>
      <div style={{...platz, transform: `translateZ(${-90 * e}px)`}}><Leuchtrand id="fahrt" w={w} h={h} r={r} zug={1} lauf={f / 230 + 0.1} farben={[withAlpha(T.licht, 0), withAlpha(T.licht, 0), L, withAlpha(T.licht, 0), withAlpha(T.licht, 0)]} dick={2.2} /></div>
      {weg < 1 ? (
        <div style={{...platz, opacity: 1 - weg, transform: `translateY(${-weg * 30}px)`, fontFamily: TYPE.family, fontWeight: 500, fontSize: FELD.text, letterSpacing: '-0.045em', color: L, whiteSpace: 'pre'}}>
          <div style={{position: 'absolute', left: 58, top: 0, lineHeight: `${FELD.h}px`}}>{FRAGE.slice(0, n)}</div>
          <div style={{position: 'absolute', left: 58 + breite(FRAGE.slice(0, n)) + 5, top: 34, width: 4, height: 64, borderRadius: 3, backgroundColor: T.licht, boxShadow: `0 0 22px ${withAlpha(T.licht, 0.9)}`, opacity: n < FRAGE.length ? 1 : 0.5 + 0.5 * Math.cos(f / 7)}} />
          <div style={{position: 'absolute', right: 20, top: 20, width: 92, height: 92, borderRadius: 46, backgroundColor: L, opacity: 0.14 + 0.86 * an(f, 74, 26), transform: `scale(${1 - 0.12 * druck})`}}>
            <svg width={92} height={92} viewBox="0 0 48 48" fill="none" stroke={N} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M24 33 V16 M17 22.5 L24 15.5 L31 22.5" /></svg>
          </div>
        </div>
      ) : null}
      {ebene(60, an(f, s0 - 20, 40), {left: -392, top: -548, width: 784, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: TYPE.family, fontWeight: 500, fontSize: 25, letterSpacing: '-0.02em', color: L}, <><span style={{fontFamily: 'Instrument Serif', fontWeight: 400, fontSize: 42}}>Morgenduft</span><span style={{display: 'flex', gap: 40, opacity: 0.85}}><span>Karte</span><span>Räume</span><span>Kontakt</span></span></>, 'kopf')}
      {ebene(170, an(f, s0 - 10, 46), {left: -396, top: -400, width: 800, fontFamily: 'Instrument Serif', fontSize: 148, lineHeight: 0.95, letterSpacing: '-0.03em', color: L, whiteSpace: 'pre'}, 'Draußen Regen.\nDrinnen Kuchen.', 'titel')}
      {ebene(270, an(f, s0 + 6, 46), {left: -392, top: 452, width: 330, height: 88, borderRadius: 44, backgroundColor: L, color: N, fontFamily: TYPE.family, fontWeight: 550, fontSize: 32, letterSpacing: '-0.03em', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 ${20 + 50 * e}px ${40 + 60 * e}px ${withAlpha(COLOR.obsidian, 0.5)}`}, 'Platz wählen', 'knopf')}
      {ebene(380, an(f, s0 + 20, 46) * (1 - ab(f, s2 - 6, 30)), {left: 10, top: 300, width: 420, height: 118, borderRadius: 34, backgroundColor: withAlpha(T.rauch, 0.82), boxShadow: `inset 0 1.5px 0 ${withAlpha(L, 0.35)}, inset 0 0 0 1px ${withAlpha(L, 0.1)}, 0 60px 90px ${withAlpha(COLOR.obsidian, 0.6)}`, color: L, fontFamily: TYPE.family, letterSpacing: '-0.025em'}, <><div style={{position: 'absolute', left: 22, top: 22, width: 74, height: 74, borderRadius: 20, overflow: 'hidden'}}><Foto src="screens/morgenduft/platz-01.jpg" ort="50% 86%" /></div><div style={{position: 'absolute', left: 116, top: 25, fontSize: 30, fontWeight: 550}}>Tisch am Fenster</div><div style={{position: 'absolute', left: 116, top: 63, fontSize: 25, opacity: 0.65}}>Heute, 19:00</div></>, 'karte')}
    </div>
  );
};

/** Wand aus Websites: drei Spalten, die äußeren drehen sich zur Kamera, jede zieht in ihre Richtung. */
const Wand: React.FC<{readonly f: number}> = ({f}) => {
  const [a, b] = T.wand;
  if (f < a - 10) return null;
  const s = 900 / SEITE.w;
  const h = SEITE.h * s;
  const zug = ramp(f, a, T.frames, 0, 1, (t) => t) * 420;
  const kachel = (spalte: number, k: number, y: number) => {
    // Nachbarn sind nie gleich; die Hauptseite (0) kommt nur in der Mitte vor.
    const nummer = spalte === 0 ? (k < 0 ? 3 : 4) + (Math.abs(k) - 1) * 2 : spalte < 0 ? k + 8 : k + 6;
    const Seite = SEITEN[1 + (nummer % 7)];
    const p = an(f, a + Math.abs(k) * 5 + Math.abs(spalte) * 7, b - a);
    const fern = Math.max(0, Math.abs(y) - 620) / 60 + Math.abs(spalte) * 2.5;
    return p > 0 ? (
      <div key={`${spalte}${k}`} style={{position: 'absolute', left: spalte * 1010 - 450, top: y - h / 2, width: 900, height: h, borderRadius: 36, overflow: 'hidden', opacity: p, filter: fern > 0.3 ? `blur(${Math.min(34, fern)}px)` : undefined, transform: `translateZ(${Math.abs(spalte) * 190 - (1 - p) * 700}px) rotateY(${spalte * -17}deg)`, boxShadow: `0 60px 140px ${withAlpha(COLOR.obsidian, 0.7)}`}}>
        <div style={{width: SEITE.w, height: SEITE.h, transform: `scale(${s})`, transformOrigin: '0 0'}}><Seite /></div>
        <div style={{position: 'absolute', inset: 0, borderRadius: 36, boxShadow: `inset 0 1.5px 0 ${withAlpha(L, 0.45)}, inset 0 0 0 1px ${withAlpha(L, 0.12)}`}} />
      </div>
    ) : null;
  };
  return (
    <>
      {[-3, -2, -1, 0, 1, 2, 3].flatMap((k) => [kachel(-1, k, k * 730 + 160 - zug), kachel(1, k, k * 730 - 200 + zug)])}
      {[-3, -2, -1, 1, 2, 3].map((k) => kachel(0, k, Math.sign(k) * (FENSTER.h / 2 + 84 + h / 2 + (Math.abs(k) - 1) * 730)))}
    </>
  );
};

/** Tiefenschärfe über das ganze Bild: scharf in der Mitte, weich zu den Rändern. */
const Tiefe: React.FC<{readonly px: number; readonly mitte: number; readonly halb: number}> = ({px, mitte, halb}) => {
  if (px < 0.4) return null;
  const maske = (g: number) => `linear-gradient(180deg, black ${mitte - halb - g}%, transparent ${mitte - halb + 4}%, transparent ${mitte + halb - 4}%, black ${mitte + halb + g}%)`;
  return <>{[[0.45, 10], [1, 26]].map(([k, g]) => <AbsoluteFill key={k} style={{backdropFilter: `blur(${px * k}px)`, WebkitMaskImage: maske(g), maskImage: maske(g)}} />)}</>;
};

export const Kamerafahrt: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  const [t0, t1] = T.tippen;
  const start = kanteX(FRAGE.length * (0 - t0) / (t1 - t0));
  const K: readonly Punkt[] = [
    [0, start - 90, 0, 1060, 14, -26, -7],
    [70, kanteX(FRAGE.length) - 190, 0, 900, 8, -16, -3],
    [122, 0, 0, 40, 2, -4, 0],
    [150, 0, 0, -120, 3, 6, 0],
    [214, 20, -110, -330, 9, 25, -3],
    [318, -10, -130, -210, 13, -27, 4],
    [404, 0, -90, 120, 4, -7, 1],
    [440, 0, -40, -40, 3, 0, 0],
    [540, 0, 30, -2500, 20, 16, -9],
    [T.frames, 0, -60, -2150, 13, -9, -5],
  ];
  const k = (s: number) => kurve(f, K, s);
  const tiefe = 26 * (1 - io(f, [84, 122]));
  const dunkel = io(f, [T.marke - 26, T.marke + 20]);
  return (
    <AbsoluteFill style={{backgroundColor: N, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: W / 2 - 1100 - k(5) * 14, top: H * 0.36 - 1100 + k(4) * 10, width: 2200, height: 2200, backgroundImage: `radial-gradient(closest-side, ${withAlpha(T.licht, 0.2)}, ${withAlpha(T.licht, 0.07)} 45%, ${withAlpha(T.licht, 0)})`}} />
      <AbsoluteFill style={{perspective: T.blick}}>
        <div style={{position: 'absolute', left: W / 2, top: H / 2, transformStyle: 'preserve-3d', transform: `translateZ(${k(3)}px) rotateZ(${k(6)}deg) rotateX(${k(4)}deg) rotateY(${k(5)}deg) translate3d(${-k(1)}px, ${-k(2)}px, 0)`}}>
          <Wand f={f} />
          <Fenster f={f} ry={k(5)} />
        </div>
      </AbsoluteFill>
      <Tiefe px={tiefe} mitte={50} halb={f < 200 ? 9 : 20} />
      <AbsoluteFill style={{backgroundImage: `linear-gradient(180deg, ${withAlpha(N, 0.92)} 8%, ${withAlpha(N, 0.55)} 24%, ${withAlpha(N, 0)} 42%)`, opacity: Math.max(an(f, T.satz[0] - 20, 50) * (1 - ab(f, T.satz[1], 40)) * 0.8, an(f, T.satz2[0] - 20, 50))}} />
      <AbsoluteFill style={{backgroundImage: `radial-gradient(70% 62% at 50% 48%, ${withAlpha(N, 0)} 55%, ${withAlpha(N, 0.75)})`}} />
      <AbsoluteFill style={{backgroundColor: N, opacity: dunkel * 0.9}} />
      <Zeile f={f} at={T.satz[0]} out={T.satz[1]} text="Jetzt schon." y={300} size={112} />
      <Zeile f={f} at={T.satz2[0]} out={T.satz2[1]} text="Jede anders." y={300} size={112} />
      <Zeile f={f} at={T.marke} out={T.frames + 60} text="FOAV" y={H / 2 - 130} size={120} />
    </AbsoluteFill>
  );
};
