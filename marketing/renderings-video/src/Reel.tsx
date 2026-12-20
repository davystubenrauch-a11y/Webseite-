// FOAV Renderings-Reel (Sanierung, Renovierung, Immobilien) – globaler Render-Standard, Quiet Luxury
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import TM from './timing.json';
import SFX from './sfx.json';

// ---------- Grundlagen ----------
const C = TM.cue;
const AO = TM.AO;
const COL = { esp: '#1A1816', lime: '#EAE4DA', brass: '#C6A16E', cad: '#60A5FA', cream: '#F4EFE7' };
const EZ = Easing.bezier(0.22, 1, 0.36, 1);
const SM = Easing.bezier(0.45, 0, 0.25, 1);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const k = (t: number, a: number, b: number) => EZ(lin(t, a, b));
const ks = (t: number, a: number, b: number) => SM(lin(t, a, b));
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => k(t, a, a + fi) * (1 - k(t, b - fo, b));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const FONT = 'Manrope, system-ui, sans-serif';
const SERIF = 'InstrumentSerif, Georgia, serif';
const FPS = 60;

// Bad-Foto (1200×1500) in Weltkoordinaten: 1080×1350, oben 285
const IX = (x: number) => 0.9 * x, IY = (y: number) => 285 + 0.9 * y;

// ---------- 3D-Kamera-Rig: schwer und ruhig (damping 22) ----------
type Key = { at: number; s: number; fx: number; fy: number; rx: number; ry: number; z?: number; d?: number; st?: number };
type Cam = { s: number; fx: number; fy: number; rx: number; ry: number; z: number };
const camAt = (keys: Key[], frame: number, drift = 1): Cam => {
  const c: Cam = { s: keys[0].s, fx: keys[0].fx, fy: keys[0].fy, rx: keys[0].rx, ry: keys[0].ry, z: keys[0].z ?? 0 };
  for (let i = 1; i < keys.length; i++) {
    const f0 = Math.round((keys[i].at + AO) * FPS);
    if (frame < f0) break;
    const p = spring({ frame: frame - f0, fps: FPS, config: { damping: keys[i].d ?? 22, stiffness: keys[i].st ?? 95, mass: 1 } });
    const a = keys[i - 1], b = keys[i];
    c.s += (b.s - a.s) * p; c.fx += (b.fx - a.fx) * p; c.fy += (b.fy - a.fy) * p;
    c.rx += (b.rx - a.rx) * p; c.ry += (b.ry - a.ry) * p; c.z += ((b.z ?? 0) - (a.z ?? 0)) * p;
  }
  const t = frame / FPS;
  c.rx += 1.0 * Math.sin(t * 0.61) * drift; c.ry += 1.4 * Math.sin(t * 0.47 + 1) * drift; c.s *= 1 + 0.012 * Math.sin(t * 0.8) * drift;
  return c;
};
const speedOf = (a: Cam, b: Cam) => Math.abs(a.fx - b.fx) * a.s + Math.abs(a.fy - b.fy) * a.s + Math.abs(a.s - b.s) * 900 + (Math.abs(a.rx - b.rx) + Math.abs(a.ry - b.ry)) * 14 + Math.abs(a.z - b.z) * 0.5;

const Stage: React.FC<{ keys: Key[]; frame: number; dof?: number; extraBlur?: number; opacity?: number; push?: number; children: React.ReactNode }> = ({ keys, frame, dof = 0, extraBlur = 0, opacity = 1, push = 1, children }) => {
  if (opacity <= 0.001) return null;
  const c = camAt(keys, frame), p = camAt(keys, frame - 1);
  const mb = cl((speedOf(c, p) - 3) * 0.2, 0, 16) + extraBlur;
  const blur = Math.sqrt(mb * mb + (14 * dof) ** 2);
  return (
    <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: '540px 960px', opacity, filter: blur > 0.3 || dof > 0 ? `blur(${blur.toFixed(2)}px) brightness(${(1 - 0.35 * dof).toFixed(3)})` : undefined }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformStyle: 'preserve-3d', transformOrigin: `${c.fx}px ${c.fy}px`,
        transform: `translate(${540 - c.fx}px, ${960 - c.fy}px) translateZ(${c.z}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) scale(${c.s * push})` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Kinetische Typo ----------
type Beat = { at: number; out: number; text: string; size: number; top: number; align?: 'left' | 'right' | 'center'; em?: string[]; focus?: boolean | number; dark?: boolean; w?: number };
const KT: React.FC<{ t: number; b: Beat }> = ({ t, b }) => {
  if (t < b.at - 0.02 || t > b.out + 0.6) return null;
  const words = b.text.split(' ');
  const al = b.align ?? 'left';
  const pos: React.CSSProperties = al === 'center' ? { left: 60, right: 60, textAlign: 'center' } : al === 'right' ? { right: 70, width: b.w ?? 940, textAlign: 'right' } : { left: 70, width: b.w ?? 940, textAlign: 'left' };
  const col = b.dark ? COL.esp : COL.cream;
  return (
    <div style={{ position: 'absolute', top: b.top, ...pos, fontFamily: FONT, fontWeight: 700, fontSize: b.size, lineHeight: 1.04, letterSpacing: -b.size * 0.035, color: col,
      textShadow: b.dark ? '0 2px 30px rgba(234,228,218,.7)' : '0 4px 26px rgba(0,0,0,.55), 0 0 90px rgba(0,0,0,.45)' }}>
      {words.map((w, i) => {
        if (w === '|') return <br key={i} />;
        const st = b.at + i * (3.5 / FPS);
        const p = k(t, st, st + 0.55);
        const q = k(t, b.out + i * (2.5 / FPS), b.out + i * (2.5 / FPS) + 0.38);
        const isEm = (b.em ?? []).includes(w.replace(/[.,:!?]/g, ''));
        const inner: React.CSSProperties = { display: 'inline-block', transform: `translateY(${(1 - p) * 110 - q * 110}%)`, filter: `blur(${((1 - p) * 8 + q * 8).toFixed(2)}px)` };
        if (isEm) Object.assign(inner, { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: '1.12em', letterSpacing: 0, color: b.dark ? '#8C6A3C' : COL.brass, paddingRight: '0.05em' });
        return <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: `0 ${b.size * 0.24}px ${b.size * 0.16}px 0`, marginBottom: -b.size * 0.16 }}><span style={inner}>{w}</span></span>;
      })}
    </div>
  );
};

const BEATS: Beat[] = [
  { at: C.blind - 0.85, out: 4.3, text: 'Du entscheidest | blind.', size: 124, top: 760, align: 'center', em: ['blind'], focus: true },
  { at: 4.55, out: 6.45, text: 'Erst beim | Einzug.', size: 112, top: 1430, em: ['Einzug'], focus: 0.5 },
  { at: 7.55, out: 9.4, text: 'Ein flacher | Grundriss.', size: 104, top: 210, dark: true, em: ['Grundriss'] },
  { at: C.raum, out: 11.25, text: 'Und das | Raumgefühl?', size: 112, top: 1490, align: 'right', dark: true, em: ['Raumgefühl'] },
  { at: 14.15, out: 15.25, text: 'Das Ergebnis. | Vor der ersten Fliese.', size: 92, top: 220, em: ['Fliese'], focus: 0.55 },
  { at: C.fehler, out: 21.15, text: 'Fehler | vermeiden.', size: 120, top: 230, align: 'right', em: ['vermeiden'], focus: 0.6 },
  { at: 21.95, out: 24.3, text: 'Klare Vorlage. | Für deine Handwerker.', size: 80, top: 120, align: 'center', em: ['Handwerker'] },
  { at: 24.72, out: 25.3, text: 'Bad.', size: 170, top: 1480, em: [] },
  { at: C.wohn, out: 26.2, text: 'Wohnung.', size: 170, top: 1480, align: 'right' },
  { at: C.haus - 0.04, out: 26.85, text: 'Haus.', size: 170, top: 1480 },
  { at: C.sicher, out: 28.7, text: 'Du entscheidest | mit Sicherheit.', size: 112, top: 800, align: 'center', em: ['Sicherheit'], focus: true },
  { at: C.end + 0.15, out: 99, text: 'Dein Projekt, | bevor es entsteht.', size: 104, top: 790, align: 'center', em: ['entsteht'] },
];
const focusAt = (t: number) => BEATS.reduce((m, b) => b.focus ? Math.max(m, (b.focus === true ? 1 : (b.focus as number)) * win(t, b.at - 0.05, b.out + 0.2, 0.3, 0.35)) : m, 0);

// ---------- Bausteine ----------
const MacCursor: React.FC<{ x: number; y: number; o: number; t: number; clicks: number[]; scale?: number }> = ({ x, y, o, t, clicks, scale = 1 }) => {
  if (o <= 0) return null;
  const last = clicks.filter(c => t >= c).pop() ?? -9;
  const press = lin(t, last, last + 0.06) * (1 - lin(t, last + 0.08, last + 0.2));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {[0, 0.12].map(dl => { const rr = lin(t, last + dl, last + dl + 0.55); return rr > 0 && rr < 1 ? <div key={dl} style={{ position: 'absolute', left: -44, top: -44, width: 88, height: 88, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,.9)', opacity: (1 - rr) * 0.9, transform: `scale(${0.2 + 1.3 * EZ(rr)})`, boxShadow: '0 0 18px rgba(255,255,255,.3)' }} /> : null; })}
      <svg width={30} height={44} viewBox="0 0 30 44" style={{ transform: `scale(${1 - 0.14 * press})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.35)) drop-shadow(0 1px 1px rgba(0,0,0,.4))' }}>
        <path d="M2 2 L2 33 L9.5 26 L14.5 38 L19 36 L14 24.5 L24.5 24.5 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Glass: React.FC<{ t: number; sweepAt?: number; style?: React.CSSProperties; children: React.ReactNode; r?: number }> = ({ t, sweepAt = -9, style, children, r = 28 }) => {
  const sw = lin(t, sweepAt, sweepAt + 1.2);
  return (
    <div style={{ position: 'relative', borderRadius: r, overflow: 'hidden', background: 'linear-gradient(160deg, rgba(255,250,240,.16), rgba(255,250,240,.05))', backdropFilter: 'blur(24px) saturate(1.2)', WebkitBackdropFilter: 'blur(24px) saturate(1.2)',
      border: '1px solid rgba(255,255,255,.18)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(255,255,255,.05), 0 2px 6px rgba(0,0,0,.2), 0 18px 40px rgba(0,0,0,.3), 0 50px 120px rgba(0,0,0,.38)', ...style }}>
      {children}
      {sw > 0 && sw < 1 && <div style={{ position: 'absolute', top: -80, bottom: -80, width: 130, left: `${-30 + 160 * sw}%`, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, transparent, rgba(255,240,215,.28), transparent)' }} />}
    </div>
  );
};

// ---------- Hintergrund: Espresso mit atmendem warmen Licht ----------
const Back: React.FC<{ t: number }> = ({ t }) => {
  const core = 1 - k(t, C.wipe, C.wipe + 0.4);
  const blob = (x: number, y: number, r: number, c: string, a: number, br: number) => (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(circle, ${c} 0%, transparent 66%)`, opacity: a, transform: `scale(${1 + 0.08 * Math.sin(t * br)})` }} />
  );
  return (
    <AbsoluteFill style={{ background: COL.esp }}>
      <AbsoluteFill style={{ filter: 'blur(60px)' }}>
        {blob(260 + 120 * Math.sin(t * 0.27), 420 + 100 * Math.cos(t * 0.23), 640, 'rgba(198,161,110,.30)', 0.8, 0.5)}
        {blob(860 + 100 * Math.cos(t * 0.25), 1500 + 120 * Math.sin(t * 0.31), 700, 'rgba(150,100,60,.32)', 0.8, 0.4)}
        {blob(540 + 160 * Math.sin(t * 0.17), 960 + 110 * Math.cos(t * 0.21), 560, 'rgba(234,228,218,.10)', 0.7, 0.55)}
      </AbsoluteFill>
      {/* warmer Lichtkern im Hook, atmet */}
      <div style={{ position: 'absolute', left: 540 - 620, top: 960 - 620, width: 1240, height: 1240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,160,.42) 0%, rgba(198,161,110,.18) 35%, transparent 68%)', opacity: core * (0.75 + 0.25 * Math.sin(t * 1.4)), filter: 'blur(20px)' }} />
    </AbsoluteFill>
  );
};

// Kalkstein-Fläche für die Grundriss-Szene: Lichtwisch rein, Rückblende raus
const Limestone: React.FC<{ t: number }> = ({ t }) => {
  const p = ks(t, C.wipe, C.wipe + 0.55);
  const out = k(t, C.snap - 0.3, C.snap + 0.05);
  if (p <= 0 || out >= 1) return null;
  const edge = 1080 * p;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: edge, background: `radial-gradient(ellipse at 50% 45%, #F2EDE5 0%, ${COL.lime} 55%, #DDD5C8 100%)` }} />
      {p < 1 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: edge - 160, width: 220, background: 'linear-gradient(90deg, rgba(255,236,200,0), rgba(255,236,200,.85) 70%, rgba(198,161,110,.6) 80%, rgba(198,161,110,0))', filter: 'blur(10px)' }} />}
    </AbsoluteFill>
  );
};

// ---------- Akt 1: Hook (altes Bad kippt riesig durchs Bild) ----------
const ACT1: Key[] = [
  { at: -AO, s: 2.6, fx: IX(560), fy: IY(820), rx: 18, ry: -28, z: 0 },
  { at: -0.1, s: 1.45, fx: 540, fy: 980, rx: 10, ry: 16, d: 20, st: 70 },
  { at: 1.2, s: 1.32, fx: IX(760), fy: IY(980), rx: 8, ry: -12, st: 70 },
  { at: C.blind - 0.9, s: 1.12, fx: 540, fy: 960, rx: 6, ry: -8 },
  { at: 4.4, s: 1.5, fx: IX(330), fy: IY(1000), rx: 8, ry: 12, st: 80 },
  { at: C.passt - 0.15, s: 2.5, fx: IX(580), fy: IY(560), rx: 0, ry: 0, st: 60 },
];
const Act1: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = 1 - k(t, C.wipe, C.wipe + 0.5);
  if (op <= 0) return null;
  const freeze = k(t, C.passt - 0.15, C.passt + 0.2);
  return (
    <Stage keys={ACT1} frame={frame} dof={focusAt(t)} opacity={op}>
      <div style={{ position: 'absolute', left: 0, top: 285, width: 1080, height: 1350, overflow: 'hidden', borderRadius: 6, boxShadow: '0 60px 140px rgba(0,0,0,.6)',
        filter: `saturate(${1 - 0.85 * freeze}) contrast(${1 + 0.06 * freeze}) brightness(${1 - 0.12 * freeze})` }}>
        <Img src={staticFile('bad-vorher.jpg')} style={{ width: 1080, height: 1350 }} />
      </div>
    </Stage>
  );
};

// ---------- Grundriss (600×800) ----------
const pathLen = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
const PlanSVG: React.FC<{ p: number; col?: string; w?: number }> = ({ p, col = COL.esp, w = 600 }) => {
  const d = (a: number, b: number) => pathLen(k(p, a, b));
  return (
    <svg width={w} height={w * 800 / 600} viewBox="-10 -10 620 820" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <g fill="none" stroke={col} strokeLinecap="round" strokeLinejoin="round">
        <path d="M200 0 H0 V800 H200 M400 0 H600 V800 H220" strokeWidth={10} {...d(0, 0.45)} />
        <path d="M200 0 H400" strokeWidth={2} {...d(0.25, 0.45)} />
        <path d="M200 10 H400 M200 -8 H400" strokeWidth={1.5} {...d(0.3, 0.5)} />
        <path d="M20 20 H190 V480 H20 Z" strokeWidth={2.5} {...d(0.35, 0.6)} />
        <rect x={38} y={40} width={134} height={420} rx={50} strokeWidth={1.5} style={{ opacity: k(p, 0.5, 0.65) }} />
        <path d="M330 20 V120 Q370 168 410 120 V20" strokeWidth={2.5} {...d(0.45, 0.65)} />
        <path d="M440 300 H580 V600 H440 Z" strokeWidth={2.5} {...d(0.5, 0.7)} />
        <ellipse cx={510} cy={450} rx={40} ry={70} strokeWidth={1.5} style={{ opacity: k(p, 0.62, 0.75) }} />
        <path d="M20 780 A180 180 0 0 1 200 600" strokeWidth={1.5} strokeDasharray="6 8" style={{ opacity: k(p, 0.6, 0.8) }} />
        <path d="M200 780 V600" strokeWidth={2} {...d(0.6, 0.8)} />
      </g>
      <g fontFamily={FONT} fontSize={17} fontWeight={600} fill={col} letterSpacing={2} style={{ opacity: k(p, 0.7, 0.95) * 0.75 }}>
        <text x={105} y={260} textAnchor="middle" transform="rotate(-90 105 260)">WANNE</text>
        <text x={370} y={200} textAnchor="middle">WC</text>
        <text x={510} y={640} textAnchor="middle">WASCHTISCH</text>
        <text x={300} y={-26} textAnchor="middle">FENSTER</text>
      </g>
    </svg>
  );
};

// CAD-Wand: steht senkrecht auf dem Grundriss, wächst nach oben
const CadFace: React.FC<{ style: React.CSSProperties; g: number; children?: React.ReactNode }> = ({ style, g, children }) => g <= 0 ? null : (
  <div style={{ position: 'absolute', border: `1.6px solid ${COL.cad}`, background: 'linear-gradient(0deg, rgba(96,165,250,.16), rgba(96,165,250,.05))', boxShadow: `0 0 18px rgba(96,165,250,.35), inset 0 0 24px rgba(96,165,250,.12)`, opacity: cl(g * 3), ...style }}>{children}</div>
);
const WH = 300;
const Act2: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, C.wipe + 0.15, C.wipe + 0.5) * (1 - k(t, C.snap - 0.25, C.snap + 0.05));
  if (op <= 0) return null;
  const draw = lin(t, C.wipe + 0.2, 8.05);
  const tilt = spring({ frame: frame - Math.round((8.05 + AO) * FPS), fps: FPS, config: { damping: 22, stiffness: 70 } });
  const g = (a: number) => ks(t, a, a + 0.65);
  const gb = g(8.55), gl = g(8.75), gr = g(8.95), gt = g(9.25), gv = g(9.5), gw = g(9.7);
  const keys: Key[] = [
    { at: C.wipe - 0.1, s: 2.3, fx: 540, fy: 700, rx: 4, ry: -6 },
    { at: 7.6, s: 1.0, fx: 540, fy: 980, rx: 0, ry: 0, st: 70 },
    { at: C.raum, s: 1.12, fx: 560, fy: 900, rx: 2, ry: 8, st: 60 },
    { at: C.snap - 0.3, s: 1.9, fx: 540, fy: 900, rx: 0, ry: 0, z: 200, st: 120 },
  ];
  const wall = (extra: string): React.CSSProperties => ({ transformOrigin: 'bottom', transform: extra });
  return (
    <Stage keys={keys} frame={frame} dof={0.35 * win(t, 9.9, 11.3, 0.5, 0.3)} opacity={op}>
      <div style={{ position: 'absolute', left: 240, top: 600, width: 600, height: 800, transformStyle: 'preserve-3d', transform: `rotateX(${58 * tilt}deg) rotateZ(${-32 * tilt}deg)` }}>
        {/* Bodenschatten */}
        <div style={{ position: 'absolute', inset: -40, background: 'radial-gradient(ellipse, rgba(26,24,22,.16), transparent 70%)', opacity: tilt, filter: 'blur(20px)' }} />
        <PlanSVG p={draw} col={tilt > 0.5 ? '#3B342D' : COL.esp} />
        {/* Wände */}
        <CadFace g={gb} style={{ left: 0, top: -WH, width: 600, height: WH, ...wall(`rotateX(-90deg) scaleY(${gb})`) }}>
          <div style={{ position: 'absolute', left: 200, top: 70, width: 200, height: 150, border: `1.4px solid ${COL.cad}`, opacity: k(t, 9.1, 9.4) }} />
          <div style={{ position: 'absolute', left: 345, top: 125, width: 50, height: 24, border: `1.4px solid ${COL.cad}`, opacity: k(t, 9.75, 10.0) }} />
        </CadFace>
        <CadFace g={gl} style={{ left: -WH, top: 0, width: WH, height: 800, transformOrigin: 'right center', transform: `rotateY(90deg) scaleX(${gl})` }}>
          <div style={{ position: 'absolute', right: 150, top: 40, width: 110, height: 200, border: `1.4px solid ${COL.cad}`, opacity: k(t, 9.3, 9.6) }} />
        </CadFace>
        <CadFace g={gr} style={{ left: 600, top: 0, width: WH, height: 800, transformOrigin: 'left center', transform: `rotateY(-90deg) scaleX(${gr})` }}>
          <div style={{ position: 'absolute', left: 150, top: 330, width: 120, height: 240, borderRadius: '50%', border: `1.6px solid ${COL.cad}`, boxShadow: `0 0 16px rgba(96,165,250,.5)`, opacity: k(t, 9.6, 9.9) }} />
        </CadFace>
        {/* Wanne */}
        <CadFace g={gt} style={{ left: 20, top: 20, width: 170, height: 460, transform: `translateZ(${110 * gt}px)` }}>
          <div style={{ position: 'absolute', left: 16, top: 18, right: 16, bottom: 18, borderRadius: 50, border: `1.2px solid ${COL.cad}` }} />
        </CadFace>
        <CadFace g={gt} style={{ left: 190 - 110, top: 20, width: 110, height: 460, transformOrigin: 'right center', transform: `rotateY(90deg) scaleX(${gt})` }} />
        {/* Waschtisch (schwebend) */}
        <CadFace g={gv} style={{ left: 440, top: 300, width: 140, height: 300, transform: `translateZ(${170 * gv}px)` }} />
        <CadFace g={gv} style={{ left: 440 - 60, top: 300, width: 60, height: 300, transformOrigin: 'right center', transform: `translateZ(${110 * gv}px) rotateY(90deg)` }} />
        {/* Hänge-WC */}
        <CadFace g={gw} style={{ left: 330, top: 20, width: 80, height: 125, borderRadius: '0 0 40px 40px', transform: `translateZ(${82 * gw}px)` }} />
      </div>
    </Stage>
  );
};

// ---------- Akt 3: Raum (Wireframe, Messing-Scan, Makro, Konfigurator, Vorlage) ----------
const WIRE: [number, number, number, number][] = [
  [135, 270, 840, 270], [840, 270, 840, 1160], [135, 270, 135, 950], [350, 1160, 840, 1160], [40, 180, 135, 270], [1060, 0, 840, 270],
  [840, 1160, 1010, 1500], [350, 1160, 260, 1500], [50, 945, 350, 945], [350, 945, 350, 1330], [785, 905, 1200, 905], [785, 905, 785, 1375], [785, 1375, 1200, 1375],
];
const ACT3: Key[] = [
  { at: C.snap - 0.35, s: 0.82, fx: 540, fy: 960, rx: 12, ry: -18, z: -150 },
  { at: C.snap, s: 1.0, fx: 540, fy: 960, rx: 3, ry: -3, z: 0, d: 16, st: 200 },
  { at: C.scan0, s: 1.04, fx: 540, fy: 960, rx: 2, ry: 5, st: 40 },
  { at: C.scan1, s: 1.08, fx: 540, fy: 940, rx: 2, ry: -2, d: 18, st: 140 },
  { at: C.macro, s: 3.1, fx: IX(1050), fy: IY(560), rx: 4, ry: -10, st: 55 },
  { at: 16.2, s: 3.6, fx: IX(600), fy: IY(1060), rx: 2, ry: 8, st: 55 },
  { at: 16.9, s: 3.3, fx: IX(1160), fy: IY(640), rx: 0, ry: -6, st: 55 },
  { at: 17.35, s: 1.0, fx: 540, fy: 960, rx: 6, ry: 6, st: 80 },
  { at: C.licht, s: 1.05, fx: 600, fy: 1000, rx: 4, ry: -6 },
  { at: C.fehler, s: 1.14, fx: 620, fy: 1080, rx: 6, ry: 6 },
  { at: 21.3, s: 0.8, fx: 540, fy: 930, rx: 16, ry: -18 },
  { at: 22.4, s: 1.0, fx: 540, fy: 900, rx: 10, ry: 10 },
  { at: 23.6, s: 1.2, fx: 560, fy: 1180, rx: 8, ry: -6 },
  { at: 24.3, s: 2.6, fx: 540, fy: 700, rx: 0, ry: 0, z: 250, st: 140 },
];
const SHEET = { l: 110, t: 330, w: 860, h: 1200 };
const SLOT = { l: 150, t: 430, w: 780, h: 560 };
const Act3: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, C.snap - 0.3, C.snap - 0.05) * (1 - k(t, 24.45, 24.6));
  if (op <= 0) return null;
  const sp = ks(t, C.scan0, C.scan1);
  const wireIn = k(t, C.snap - 0.1, C.snap + 0.15);
  const snapFlash = 1 - lin(t, C.snap, C.snap + 0.5);
  const tag = k(t, C.matClick, C.matClick + 0.7);
  const abend = ks(t, C.sl0 + 0.05, C.sl1 + 0.15);
  const sheet = ks(t, 21.3, 22.15);
  // Bildrahmen: Vollbild → Platz auf der Vorlage
  const R = { l: mix(0, SLOT.l, sheet), t: mix(285, SLOT.t, sheet), w: mix(1080, SLOT.w, sheet), h: mix(1350, SLOT.h, sheet) };
  const roomBlur = 7 * (win(t, 17.3, 17.95, 0.3, 0.15) + win(t, 18.3, C.sl0 + 0.02, 0.25, 0.12));
  const dock = win(t, 17.15, 21.4, 0.45, 0.35);
  // Zeiger (Weltkoordinaten)
  const DK = { l: 120, t: 1440 };
  const bSchiefer = { x: DK.l + 430, y: DK.t + 92 };
  const knob0 = { x: DK.l + 110, y: DK.t + 222 }, knob1 = { x: DK.l + 520, y: DK.t + 222 };
  const knob = lin(t, C.sl0, C.sl1);
  const kp = SM(knob);
  let cx = 980, cy = 1800;
  const p1 = k(t, 17.35, C.matClick - 0.05); cx = mix(980, bSchiefer.x, p1); cy = mix(1800, bSchiefer.y, p1);
  const p2 = k(t, 18.35, C.sl0 - 0.02); cx = mix(cx, knob0.x, p2); cy = mix(cy, knob0.y, p2);
  if (t >= C.sl0) { cx = mix(knob0.x, knob1.x, kp); cy = knob0.y; }
  const curO = win(t, 17.3, 20.3, 0.3, 0.4);
  const imgStyle: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 45%' };
  return (
    <Stage keys={ACT3} frame={frame} dof={focusAt(t)} opacity={op}>
      {/* Vorlage (Papier) */}
      {sheet > 0 && <div style={{ position: 'absolute', left: SHEET.l, top: SHEET.t, width: SHEET.w, height: SHEET.h, background: `linear-gradient(170deg, #F3EEE6, ${COL.lime})`, borderRadius: 10, opacity: sheet, transform: `translateZ(${-20 * (1 - sheet)}px)`,
        boxShadow: '0 2px 4px rgba(0,0,0,.2), 0 30px 60px rgba(0,0,0,.35), 0 80px 160px rgba(0,0,0,.4)' }}>
        <div style={{ position: 'absolute', left: 40, top: 40, right: 40, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 19, fontWeight: 700, letterSpacing: 3.5, color: '#4A4239' }}>
          <span>BAD · VARIANTE SCHIEFER · ABEND</span><span style={{ color: '#8C6A3C' }}>VORLAGE</span>
        </div>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 78, height: 1.5, background: COL.brass, opacity: 0.8 }} />
        <div style={{ position: 'absolute', left: 40, top: 700, width: 300, height: 400, opacity: k(t, 21.7, 22.2) }}><PlanSVG p={1} col="#3B342D" w={300} /></div>
        {[['Schiefer', 'anthrazit, matt', '#2E2F31'], ['Eiche', 'natur geölt', '#C39A6B'], ['Messing', 'gebürstet', COL.brass]].map(([n, s, c], i) => (
          <div key={n} style={{ position: 'absolute', left: 420, top: 730 + i * 130, display: 'flex', alignItems: 'center', gap: 26, opacity: k(t, 22.0 + i * 0.15, 22.5 + i * 0.15), transform: `translateY(${(1 - k(t, 22.0 + i * 0.15, 22.5 + i * 0.15)) * 20}px)` }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: c, boxShadow: 'inset 0 2px 6px rgba(255,255,255,.25), 0 6px 16px rgba(0,0,0,.25)' }} />
            <div style={{ fontFamily: FONT }}><div style={{ fontSize: 34, fontWeight: 700, color: COL.esp, letterSpacing: -0.5 }}>{n}</div><div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 28, color: '#7A6A58' }}>{s}</div></div>
          </div>
        ))}
      </div>}
      {/* Raumbild */}
      <div style={{ position: 'absolute', left: R.l, top: R.t, width: R.w, height: R.h, overflow: 'hidden', borderRadius: mix(6, 4, sheet), boxShadow: sheet > 0.5 ? '0 4px 14px rgba(0,0,0,.25)' : '0 60px 140px rgba(0,0,0,.6)',
        filter: roomBlur > 0.2 ? `blur(${roomBlur.toFixed(2)}px) brightness(${1 - roomBlur * 0.03})` : undefined }}>
        <Img src={staticFile('bad-vorher.jpg')} style={imgStyle} />
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(100 - 100 * sp).toFixed(3)}% 0 0)` }}><Img src={staticFile('bad-nachher.jpg')} style={imgStyle} /></div>
        {tag > 0 && <div style={{ position: 'absolute', inset: 0, opacity: tag }}><Img src={staticFile('bad-schiefer-tag.jpg')} style={imgStyle} /></div>}
        {abend > 0 && <div style={{ position: 'absolute', inset: 0, opacity: abend }}><Img src={staticFile('bad-schiefer-abend.jpg')} style={imgStyle} /></div>}
        {/* warmer LED-Halo-Schimmer beim Abendlicht */}
        {abend > 0 && sheet < 1 && <div style={{ position: 'absolute', left: `${(1045 - 210) / 12}%`, top: `${(565 - 330) / 15}%`, width: `${420 / 12}%`, height: `${660 / 15}%`, borderRadius: '50%', background: 'radial-gradient(ellipse, transparent 48%, rgba(255,200,130,.55) 62%, transparent 74%)', mixBlendMode: 'screen', opacity: abend * (1 - sheet) * (0.6 + 0.4 * Math.sin(t * 2.2)), filter: 'blur(8px)' }} />}
        {/* Wireframe rastet ein, verschwindet hinter dem Scan */}
        {wireIn > 0 && sp < 1 && <svg viewBox="0 0 1200 1500" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: wireIn, transform: `scale(${1 + 0.06 * (1 - wireIn)})`, clipPath: `inset(0 0 0 ${(100 * sp).toFixed(3)}%)` }}>
          <g fill="none" stroke={COL.cad} strokeWidth={2.4 + 3 * snapFlash} style={{ filter: `drop-shadow(0 0 ${6 + 10 * snapFlash}px rgba(96,165,250,.9))` }}>
            {WIRE.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} />)}
            <rect x={410} y={385} width={340} height={395} />
            <ellipse cx={1045} cy={565} rx={118} ry={260} />
            <rect x={568} y={990} width={154} height={185} rx={40} />
            <rect x={590} y={820} width={90} height={55} />
          </g>
          <rect width={1200} height={1500} fill="rgba(20,40,80,.18)" style={{ opacity: wireIn }} />
        </svg>}
        {/* Messing-Scanner */}
        {sp > 0 && sp < 1 && <>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `calc(${(100 * sp).toFixed(3)}% - 240px)`, width: 240, background: 'linear-gradient(90deg, rgba(198,161,110,0), rgba(255,220,160,.28))' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `calc(${(100 * sp).toFixed(3)}% - 3px)`, width: 6, background: 'linear-gradient(180deg, #E9CF9F, #C6A16E 50%, #E9CF9F)', boxShadow: '0 0 24px 8px rgba(214,178,120,.7), 0 0 80px 30px rgba(198,161,110,.35)' }} />
        </>}
        {/* Sweep nach dem Reveal */}
        {(() => { const s = lin(t, C.scan1, C.scan1 + 1.1); return s > 0 && s < 1 ? <div style={{ position: 'absolute', top: -200, bottom: -200, width: 260, left: `${-30 + 160 * s}%`, transform: 'rotate(16deg)', background: 'linear-gradient(90deg, transparent, rgba(255,236,200,.22), transparent)' }} /> : null; })()}
      </div>
      {/* Konfigurator-Dock */}
      {dock > 0 && <div style={{ position: 'absolute', left: DK.l, top: DK.t, width: 640, transform: `translateZ(${90 + 60 * (1 - dock)}px) translateY(${(1 - dock) * 80}px)`, opacity: dock }}>
        <Glass t={t} sweepAt={17.5} r={34} style={{ background: 'linear-gradient(160deg, rgba(40,34,28,.55), rgba(26,24,22,.42))' }}>
          <div style={{ padding: '30px 34px 34px', fontFamily: FONT, color: COL.cream }}>
            <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: 4, opacity: 0.6 }}>MATERIAL</div>
            <div style={{ display: 'flex', gap: 12, marginTop: 14, padding: 6, borderRadius: 999, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)' }}>
              {['Travertin', 'Schiefer'].map((n, i) => {
                const on = i === 0 ? 1 - tag : tag;
                return <div key={n} style={{ flex: 1, textAlign: 'center', padding: '16px 0', borderRadius: 999, fontSize: 30, fontWeight: 700, letterSpacing: -0.4, color: on > 0.5 ? COL.esp : 'rgba(244,239,231,.8)',
                  background: `linear-gradient(160deg, rgba(233,207,159,${on}), rgba(198,161,110,${on}))`, boxShadow: on > 0.5 ? '0 6px 20px rgba(198,161,110,.35), inset 0 1px 0 rgba(255,255,255,.5)' : undefined }}>{n}</div>;
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 30, fontSize: 17, fontWeight: 700, letterSpacing: 4 }}>
              <span style={{ opacity: 0.6 }}>LICHT</span><span style={{ opacity: 0.85, color: COL.brass }}>{kp < 0.5 ? 'TAG' : 'ABEND'}</span>
            </div>
            <div style={{ position: 'relative', height: 44, marginTop: 14 }}>
              <div style={{ position: 'absolute', left: 50, right: 50, top: 19, height: 6, borderRadius: 3, background: 'linear-gradient(90deg, #F5E6C4, #C6A16E 55%, #3A2B1E)' }} />
              <div style={{ position: 'absolute', left: 0, top: 6, fontSize: 24 }}>☀︎</div>
              <div style={{ position: 'absolute', right: 0, top: 6, fontSize: 24 }}>☾</div>
              <div style={{ position: 'absolute', top: 2, left: 50 + 410 * kp - 20, width: 40, height: 40, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #EFE3CC 60%, #C6A16E)', boxShadow: `0 4px 12px rgba(0,0,0,.4), 0 0 ${10 + 30 * abend}px rgba(255,200,130,${0.3 + 0.5 * abend})` }} />
            </div>
          </div>
        </Glass>
      </div>}
      <MacCursor x={cx} y={cy} o={curO} t={t} clicks={[C.matClick, C.sl0]} scale={1.3} />
    </Stage>
  );
};

// ---------- Akt 4: Galerie (Zoom-Through) ----------
const FRAMES = [
  { src: 'bad-schiefer-abend.jpg', x: 540, y: 900, w: 560, h: 700, z: 0, ry: 0 },
  { src: 'wohnung.jpg', x: 330, y: 820, w: 820, h: 459, z: -1000, ry: 12 },
  { src: 'haus-abend.jpg', x: 690, y: 1080, w: 800, h: 600, z: -2000, ry: -10 },
];
const ACT4: Key[] = [
  { at: 24.35, s: 1.9, fx: 540, fy: 900, rx: 6, ry: -8, z: -350 },
  { at: 24.55, s: 1.05, fx: 540, fy: 900, rx: 4, ry: -6, z: 0, d: 20, st: 110 },
  { at: C.wohn - 0.1, s: 1.0, fx: 330, fy: 820, rx: 4, ry: 10, z: 1000, st: 120 },
  { at: C.haus - 0.1, s: 1.0, fx: 690, fy: 1080, rx: 4, ry: -8, z: 2000, st: 120 },
  { at: C.sicher - 0.05, s: 0.72, fx: 540, fy: 960, rx: 12, ry: 16, z: 350, d: 24, st: 70 },
  { at: 28.7, s: 2.4, fx: 540, fy: 980, rx: 0, ry: 0, z: 2300, d: 24, st: 140 },
];
const Act4: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, 24.4, 24.55) * (1 - k(t, 28.85, 29.05));
  if (op <= 0) return null;
  const cz = camAt(ACT4, frame).z;
  return (
    <Stage keys={ACT4} frame={frame} dof={focusAt(t)} opacity={op}>
      {FRAMES.map((f, i) => {
        const rel = f.z + cz;
        const o = 1 - k(rel, 450, 900);
        if (o <= 0.001) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: f.x - f.w / 2, top: f.y - f.h / 2, width: f.w, height: f.h, transform: `translateZ(${f.z}px) rotateY(${f.ry}deg)`, opacity: o,
            boxShadow: `0 0 0 1px rgba(198,161,110,.55), 0 40px 90px rgba(0,0,0,.55), 0 0 60px rgba(198,161,110,.12)`, borderRadius: 4, overflow: 'hidden' }}>
            <Img src={staticFile(f.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        );
      })}
    </Stage>
  );
};

// ---------- Akt 5: Endkarte ----------
const ACT5: Key[] = [
  { at: 28.85, s: 0.7, fx: 540, fy: 960, rx: 18, ry: -14, z: -200 },
  { at: C.end, s: 1.0, fx: 540, fy: 960, rx: 4, ry: 3, z: 0, d: 18, st: 90 },
  { at: C.foav, s: 1.02, fx: 540, fy: 1040, rx: 3, ry: -3 },
];
const Act5: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, 28.9, 29.1);
  if (op <= 0) return null;
  const logo = k(t, C.end, C.end + 1.0);
  const pill = k(t, 30.25, 30.85);
  const url = k(t, C.foav - 0.05, C.foav + 0.45);
  const press = Math.sin(Math.PI * lin(t, C.click, C.click + 0.2));
  const push = 1 + 0.04 * ks(t, C.click, C.click + 2.2);
  const cp = k(t, C.click - 0.85, C.click - 0.05);
  return (
    <>
      {/* Messing-Lichtkante unten */}
      <div style={{ position: 'absolute', left: -100, right: -100, top: 1700, height: 4, opacity: op * k(t, C.end, C.end + 1.2), background: 'linear-gradient(90deg, transparent, #E9CF9F 30%, #C6A16E 50%, #E9CF9F 70%, transparent)', boxShadow: '0 0 30px 6px rgba(198,161,110,.55), 0 -60px 160px 40px rgba(198,161,110,.18)' }} />
      <Stage keys={ACT5} frame={frame} opacity={op} push={push}>
        <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: 540, top: 560, width: 520, transform: `translate(-50%,-50%) translateZ(${80 * (1 - logo)}px) scale(${1.12 - 0.12 * logo})`, opacity: logo, filter: `blur(${((1 - logo) * 14).toFixed(2)}px) drop-shadow(0 0 40px rgba(198,161,110,.35))` }} />
        {pill > 0 && <div style={{ position: 'absolute', left: 540, top: 1180, transform: `translate(-50%,-50%) translateZ(${40 * (1 - pill)}px) scale(${(0.88 + 0.12 * pill) * (1 - 0.035 * press)})`, opacity: pill }}>
          <Glass t={t} sweepAt={30.6} r={999} style={{ border: '1px solid rgba(198,161,110,.55)', boxShadow: `inset 0 1px 0 rgba(255,255,255,.45), 0 2px 6px rgba(0,0,0,.2), 0 20px 50px rgba(0,0,0,.35), 0 0 ${40 + 50 * press}px rgba(198,161,110,.45)` }}>
            <div style={{ padding: '30px 60px', fontFamily: FONT, fontWeight: 700, fontSize: 50, letterSpacing: -1, color: COL.cream, whiteSpace: 'nowrap' }}>Rendering anfragen →</div>
          </Glass>
        </div>}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1310, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, letterSpacing: -2.5, color: COL.cream, opacity: url, transform: `translateY(${(1 - url) * 30}px)`, filter: `blur(${((1 - url) * 8).toFixed(2)}px)` }}>foav.de</div>
        <MacCursor x={mix(880, 680, cp)} y={mix(1560, 1190, cp)} o={win(t, C.click - 0.95, 40, 0.3, 0.3)} t={t} clicks={[C.click]} scale={1.5} />
      </Stage>
    </>
  );
};

// ---------- Film-Grain ----------
const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ opacity: 0.045, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
    <svg width="1080" height="1920">
      <filter id={`g${frame % 24}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="1080" height="1920" filter={`url(#g${frame % 24})`} />
    </svg>
  </AbsoluteFill>
);

// ---------- Ton ----------
const Sound: React.FC = () => {
  const { fps } = useVideoConfig();
  const speaking = (t: number) => TM.lines.some(([a, b]) => t >= a - 0.12 && t <= b + 0.2);
  return (
    <>
      <Sequence from={Math.round(AO * fps)}><Audio src={staticFile('voiceover_renderings.mp3')} volume={1} /></Sequence>
      <Audio src={staticFile('music_renderings.mp3')} volume={(f) => { const t = f / fps - AO; return speaking(t) ? 0.17 : 0.34; }} />
      {(SFX as [string, number, number][]).map(([n, at, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(3.2 * fps)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * 0.55} /></Sequence>
      ))}
    </>
  );
};

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS - AO;
  return (
    <AbsoluteFill style={{ background: COL.esp, overflow: 'hidden' }}>
      <style>{`@font-face{font-family:Manrope;src:url(${staticFile('manrope.woff2')}) format('woff2');font-weight:200 800}@font-face{font-family:InstrumentSerif;font-style:italic;src:url(${staticFile('instrument-serif-italic.woff2')}) format('woff2')}`}</style>
      <Back t={t} />
      <Limestone t={t} />
      <Act1 t={t} frame={frame} />
      <Act2 t={t} frame={frame} />
      <Act3 t={t} frame={frame} />
      <Act4 t={t} frame={frame} />
      <Act5 t={t} frame={frame} />
      <AbsoluteFill>{BEATS.map((b, i) => <KT key={i} t={t} b={b} />)}</AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 48%, transparent 55%, rgba(0,0,0,.45) 100%)', pointerEvents: 'none' }} />
      <Grain frame={frame} />
      <Sound />
    </AbsoluteFill>
  );
};
