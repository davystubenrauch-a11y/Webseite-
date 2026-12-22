import React from 'react';
import {AbsoluteFill, Img, interpolateColors, staticFile} from 'remotion';
import {CANVAS, COLOR, EASE, MOTION, SPIEL, TYPE, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import {passt, wortbreite} from '../reels/schrift';

/**
 * Werkzeugkasten der Motion-Reihe: Bewegungsideen aus den Raylight-Vorlagen, selbst gebaut und mit unseren Farben.
 * Verlauf (fließende Farbwolken) · Fokus (Wörter werden scharf) · Tippen (Schreibanimation) · Riese (Riesenwort zieht vorbei) · Leuchtrand (Licht läuft um eine Kante) · Glas · Zeiger.
 */
const {width: W, height: H} = CANVAS;
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const nr = (n: number) => String(n).padStart(4, '0');
export const io = (f: number, a: readonly number[]) => ramp(f, a[0], a[1], 0, 1, EASE.inOut);
export const an = (f: number, von: number, dauer = 34) => ramp(f, von, von + dauer, 0, 1, EASE.out);
export const ab = (f: number, von: number, dauer = 16) => ramp(f, von, von + dauer, 0, 1, EASE.in);
export const drift = (f: number, von: number, bis: number) => ramp(f, von, bis, 0, 1, EASE.drift);
export const deckend: React.CSSProperties = {position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'};
export const Foto: React.FC<{readonly src: string; readonly s?: number; readonly ort?: string; readonly style?: React.CSSProperties}> = ({src, s = 1, ort = '50% 50%', style}) => <Img src={staticFile(src)} style={{...deckend, objectPosition: ort, transform: `scale(${s})`, ...style}} />;

/** Fließende Farbwolken. Jede Wolke zieht auf ihrer eigenen Bahn; `takt` schiebt alle weiter, damit Szenen verschieden aussehen. */
export const Verlauf: React.FC<{readonly f: number; readonly farben: readonly string[]; readonly grund: string; readonly takt?: number; readonly kraft?: number; readonly schnell?: number}> = ({f, farben, grund, takt = 0, kraft = 1, schnell = 1}) => (
  <AbsoluteFill style={{backgroundColor: grund, overflow: 'hidden'}}>
    {farben.map((c, i) => {
      const w = (f / 210) * schnell + i * 1.9 + takt;
      const x = W * (0.5 + 0.52 * Math.cos(w * (0.8 + 0.13 * i)));
      const y = H * (0.5 + 0.5 * Math.sin(w * (1.05 - 0.1 * i) + i));
      const r = 1150 + 180 * Math.sin(w + i);
      return <div key={i} style={{position: 'absolute', left: x - r / 2, top: y - r / 2, width: r, height: r * 1.15, transform: `rotate(${w * 40}deg)`, backgroundImage: `radial-gradient(closest-side, ${withAlpha(c, 0.95 * kraft)}, ${withAlpha(c, 0.5 * kraft)} 45%, ${withAlpha(c, 0)})`}} />;
    })}
  </AbsoluteFill>
);

type Text = {readonly f: number; readonly at: number; readonly out: number; readonly size: number; readonly y: number; readonly farbe: string; /** Verlauf in der Schrift statt einer Farbe. */ readonly verlauf?: readonly string[]; readonly weight?: number; readonly x?: number; readonly max?: number};
const grund = (size: number, weight: number, y: number, h: number, zeilen: number, x: number): React.CSSProperties => ({position: 'absolute', left: x - 1000, width: 2000, top: y - (zeilen * h) / 2, textAlign: 'center', fontFamily: TYPE.family, fontWeight: weight, fontSize: size, lineHeight: `${h}px`, letterSpacing: '-0.045em', whiteSpace: 'pre'});
const schriftfarbe = (farbe: string, verlauf: readonly string[] | undefined, lage: number): React.CSSProperties => (verlauf ? {backgroundImage: `linear-gradient(100deg, ${verlauf.join(', ')})`, backgroundSize: '260% 100%', backgroundPosition: `${lage * 100}% 0`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {color: farbe});

/** Wort für Wort aus der Unschärfe nach oben in die Schärfe, beim Abgang weiter nach oben und wieder unscharf. */
export const Fokus: React.FC<Text & {readonly zeilen: readonly string[]; readonly stufe?: number}> = ({f, zeilen, at, out, size: wunsch, y, farbe, verlauf, weight = 600, stufe = 7, x = MOTION.mx, max = MOTION.textMax}) => {
  if (f < at || f > out + 22) return null;
  const size = passt(zeilen, wunsch, weight, max);
  const h = size * 1.1;
  let n = 0;
  return (
    <div style={{...grund(size, weight, y, h, zeilen.length, x), transform: `scale(${1 + 0.05 * drift(f, at, out + 20)})`}}>
      {zeilen.map((z) => (
        <div key={z}>
          {z.split(' ').map((w, k, alle) => {
            const i = n++;
            const p = an(f, at + i * stufe, 30);
            const q = ab(f, out + i * 2, 14);
            const u = (1 - p) * 22 + q * 20;
            return (
              <span key={k} style={{display: 'inline-block', padding: '0.08em 0.03em', margin: '-0.08em -0.03em', opacity: Math.min(1, p * 1.3) * (1 - q), filter: u > 0.3 ? `blur(${u}px)` : undefined, transform: `translateY(${((1 - p) * 0.55 - q * 0.6) * size}px) scale(${0.92 + 0.08 * p})`, ...schriftfarbe(farbe, verlauf, 1 - drift(f, at, out + 20))}}>
                {k < alle.length - 1 ? `${w} ` : w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Buchstabe für Buchstabe getippt, mit Schreibmarke. Der Text bleibt dabei mittig. */
export const Tippen: React.FC<Text & {readonly text: string; readonly tempo?: number}> = ({f, text, at, out, size: wunsch, y, farbe, weight = 600, tempo = 3, x = MOTION.mx, max = MOTION.textMax}) => {
  if (f < at || f > out + 16) return null;
  const size = passt([text], wunsch, weight, max);
  const n = Math.min(text.length, Math.floor((f - at) / tempo));
  const teil = text.slice(0, n);
  const q = ab(f, out, 14);
  const b = teil ? wortbreite(teil, size, weight) : 0;
  const an_ = n < text.length || Math.floor((f - at) / 20) % 2 === 0;
  return (
    <div style={{...grund(size, weight, y, size * 1.1, 1, x), opacity: 1 - q, transform: `translateY(${-q * 60}px)`, color: farbe}}>
      {teil}
      <div style={{position: 'absolute', left: 1000 + b / 2 + size * 0.05, top: size * 0.12, width: size * 0.06, height: size * 0.88, borderRadius: size, backgroundColor: SPIEL[1], opacity: an_ ? 1 : 0}} />
    </div>
  );
};

/** Riesenwort: viel höher als das Bild breit, zieht von rechts nach links vorbei, Buchstaben kippen nacheinander auf. */
export const Riese: React.FC<{readonly f: number; readonly wort: string; readonly at: number; readonly bis: number; readonly size: number; readonly y: number; readonly verlauf: readonly string[]}> = ({f, wort, at, bis, size, y, verlauf}) => {
  if (f < at || f > bis) return null;
  const ganz = wortbreite(wort, size, 700);
  // Erst schnell herein, dann Tempo halten und am Ende davonziehen.
  const p = 0.32 * an(f, at, 40) + 0.36 * ramp(f, at, bis, 0, 1, (t) => t) + 0.32 * ab(f, bis - 40, 40);
  const x = mix(W * 0.95, -ganz * 1.02, p);
  return (
    <div style={{position: 'absolute', left: 0, top: y - size * 0.62, height: size * 1.24, transform: `translateX(${x}px)`, fontFamily: TYPE.family, fontWeight: 700, fontSize: size, lineHeight: `${size * 1.24}px`, letterSpacing: '-0.045em', whiteSpace: 'pre', ...schriftfarbe('', verlauf, p)}}>
      {wort}
    </div>
  );
};

/** Licht, das um eine Kante läuft. `zug` 0…1 zeichnet die Kante auf, danach kreist ein heller Abschnitt. */
export const Leuchtrand: React.FC<{readonly w: number; readonly h: number; readonly r: number; readonly zug: number; readonly lauf: number; readonly farben: readonly string[]; readonly dick?: number; readonly id: string}> = ({w, h, r, zug, lauf, farben, dick = 4, id}) => {
  const d = `M ${w / 2} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;
  const winkel = lauf * 360;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id={id} gradientTransform={`rotate(${winkel} 0.5 0.5)`}>
          {farben.map((c, i) => <stop key={i} offset={i / (farben.length - 1)} stopColor={c} />)}
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth={dick * 7} pathLength={1} strokeDasharray={`${zug} 2`} style={{filter: `blur(${dick * 5}px)`, opacity: 0.6}} />
      <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth={dick} pathLength={1} strokeDasharray={`${zug} 2`} />
    </svg>
  );
};

/** Glasfläche: unscharfer Hintergrund, helle Kante oben links, dunkler Schatten nach unten. */
export const glas = (dunkel = false): React.CSSProperties => ({
  backgroundColor: dunkel ? MOTION.glasDunkel : MOTION.glasHell,
  backdropFilter: 'blur(28px) saturate(1.5)',
  boxShadow: `inset 0 2px 1px ${withAlpha(COLOR.studioWhite, dunkel ? 0.3 : 0.95)}, inset 0 -2px 2px ${withAlpha(COLOR.obsidian, dunkel ? 0.3 : 0.06)}, inset 0 0 0 1.5px ${withAlpha(COLOR.studioWhite, dunkel ? 0.12 : 0.5)}, 0 40px 90px ${MOTION.schatten}`,
});

/** Mauszeiger. `druck` 0…1 drückt ihn kurz zusammen, der Ring kommt vom Klick. */
export const Zeiger: React.FC<{readonly x: number; readonly y: number; readonly f: number; readonly klicks?: readonly number[]; readonly s?: number; readonly o?: number}> = ({x, y, f, klicks = [], s = 1, o = 1}) => {
  const druck = klicks.reduce((a, k) => a + ramp(f, k - 5, k, 0, 1, EASE.in) - ramp(f, k, k + 14, 0, 1, EASE.out), 0);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: o}}>
      {klicks.map((k) => {
        const p = an(f, k, 34);
        return p > 0 && p < 1 ? <div key={k} style={{position: 'absolute', left: -90, top: -90, width: 180, height: 180, borderRadius: 90, border: `${7 * (1 - p)}px solid ${SPIEL[1]}`, transform: `scale(${0.15 + 0.85 * p})`, opacity: 1 - p}} /> : null;
      })}
      <svg width={84 * s} height={100 * s} viewBox="0 0 42 50" style={{position: 'absolute', left: -6 * s, top: -4 * s, transform: `scale(${1 - 0.16 * druck})`, transformOrigin: '10% 6%', filter: `drop-shadow(0 10px 14px ${withAlpha(COLOR.obsidian, 0.35)})`}}>
        <path d="M3 2 L3 36 L12 28.5 L18 43 L25 40 L19 26 L31 25.5 Z" fill={COLOR.obsidian} stroke={COLOR.studioWhite} strokeWidth={2.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
/** Stelle auf einer gebogenen Bahn, wie eine echte Handbewegung. */
export const bahn = (a: readonly [number, number], b: readonly [number, number], p: number, bogen = 0.18): readonly [number, number] => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const k = Math.sin(p * Math.PI) * bogen;
  return [a[0] + dx * p - dy * k, a[1] + dy * p + dx * k];
};
export const farbe = (p: number, stufen: readonly string[]) => interpolateColors(p, stufen.map((_, i) => i), [...stufen]);
