// FOAV Renderings-Reel (Sanierung, Renovierung, Immobilien) – nach marketing/pipeline/MASTER-PROMPT.md
// Palette Obsidian/Studio-Cream/1 Akzent (Cobalt), nur Geist, Texte in den STRICT-Safe-Zones (y 288–1248, x 120–888)
import React from 'react';
import { AbsoluteFill, Audio, Easing, getInputProps, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import TM from './timing.json';
import SFX from './sfx.json';

// ---------- Grundlagen ----------
const C = TM.cue;
const AO = TM.AO;
const COL = { obs: '#0A0B0E', cream: '#F4F1EA', txt: '#F4F5F7', acc: '#2563EB', accT: '#3B82F6', rim: '#60A5FA' };
const DEBUG_SAFE_ZONES = false;
const EZ = Easing.bezier(0.22, 1, 0.36, 1);
const SM = Easing.bezier(0.45, 0, 0.25, 1);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const k = (t: number, a: number, b: number) => EZ(lin(t, a, b));
const ks = (t: number, a: number, b: number) => SM(lin(t, a, b));
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => k(t, a, a + fi) * (1 - k(t, b - fo, b));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const FONT = 'Geist, system-ui, sans-serif';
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
  const pos: React.CSSProperties = al === 'center' ? { left: SZ.l, right: 1080 - SZ.r, textAlign: 'center' } : al === 'right' ? { right: 1080 - SZ.r, width: b.w ?? 768, textAlign: 'right' } : { left: SZ.l, width: b.w ?? 768, textAlign: 'left' };
  const col = b.dark ? COL.obs : COL.txt;
  const hasEm = (b.em ?? []).length > 0;
  return (
    <div style={{ position: 'absolute', top: b.top, ...pos, fontFamily: FONT, fontWeight: 700, fontSize: b.size, lineHeight: 1.04, letterSpacing: '-0.03em', color: col,
      textShadow: b.dark ? '0 2px 30px rgba(244,241,234,.8)' : '0 4px 26px rgba(0,0,0,.55), 0 0 90px rgba(0,0,0,.45)' }}>
      {words.map((w, i) => {
        if (w === '|') return <br key={i} />;
        const st = b.at + i * (3.5 / FPS);
        const p = k(t, st, st + 0.55);
        const q = k(t, b.out + i * (2.5 / FPS), b.out + i * (2.5 / FPS) + 0.38);
        const isEm = (b.em ?? []).includes(w.replace(/[.,:!?]/g, ''));
        const inner: React.CSSProperties = { display: 'inline-block', transform: `translateY(${(1 - p) * 110 - q * 110}%)`, filter: `blur(${((1 - p) * 8 + q * 8).toFixed(2)}px)` };
        if (hasEm && !isEm) inner.opacity = 0.58;
        return <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: `0 ${b.size * 0.22}px ${b.size * 0.16}px 0`, marginBottom: -b.size * 0.16 }}><span style={inner}>{w}</span></span>;
      })}
    </div>
  );
};

// Safe Zone STRICT (MASTER-PROMPT §8): Text nur in y 288–1248, x 120–888; in y 840–1260 rechts nur bis x 780 (TikTok-Knöpfe)
const SZ = { t: 288, b: 1248, l: 120, r: 888 };
const BEATS: Beat[] = [
  { at: -AO - 0.7, out: 4.3, text: 'Du entscheidest | blind.', size: 96, top: 520, align: 'center', em: ['blind'], focus: 0.3 },
  { at: 4.55, out: 6.45, text: 'Erst beim | Einzug.', size: 104, top: 970, em: ['Einzug'], focus: 0.5 },
  { at: 7.55, out: 9.4, text: 'Ein flacher | Grundriss.', size: 100, top: 320, dark: true, em: ['Grundriss'] },
  { at: C.raum, out: 11.25, text: 'Und das | Raumgefühl?', size: 100, top: 980, dark: true, em: ['Raumgefühl'] },
  { at: 14.15, out: 15.25, text: 'Das Ergebnis. | Vor der ersten | Fliese.', size: 84, top: 320, em: ['Fliese'], focus: 0.55 },
  { at: C.fehler, out: 21.15, text: 'Fehler | vermeiden.', size: 104, top: 980, em: ['vermeiden'], focus: 0.6 },
  { at: 21.95, out: 24.3, text: 'Klare Vorlage. | Für deine Handwerker.', size: 62, top: 320, em: ['Handwerker'] },
  { at: 24.72, out: 25.3, text: 'Bad.', size: 150, top: 320, em: [] },
  { at: C.wohn, out: 26.2, text: 'Wohnung.', size: 150, top: 320, align: 'right' },
  { at: C.haus - 0.04, out: 26.85, text: 'Haus.', size: 150, top: 320 },
  { at: C.sicher, out: 28.7, text: 'Du entscheidest | mit Sicherheit.', size: 88, top: 540, align: 'center', em: ['Sicherheit'], focus: true },
  { at: C.end + 0.15, out: 99, text: 'Dein Projekt, | bevor es entsteht.', size: 76, top: 520, align: 'center', em: ['entsteht'] },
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

// ---------- Hintergrund: Obsidian, ganz ruhiges kühles Licht (Problem = kühl, Ergebnis = warm aus dem Bild) ----------
const Back: React.FC<{ t: number }> = ({ t }) => {
  const blob = (x: number, y: number, r: number, c: string, a: number) => (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(circle, ${c} 0%, transparent 66%)`, opacity: a }} />
  );
  return (
    <AbsoluteFill style={{ background: COL.obs }}>
      <AbsoluteFill style={{ filter: 'blur(70px)' }}>
        {blob(300 + 90 * Math.sin(t * 0.21), 480 + 80 * Math.cos(t * 0.19), 700, 'rgba(244,241,234,.07)', 1)}
        {blob(820 + 80 * Math.cos(t * 0.23), 1480 + 90 * Math.sin(t * 0.27), 720, 'rgba(37,99,235,.07)', 1)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Studio-Cream-Fläche für die Grundriss-Szene: Lichtwisch rein, Rückblende raus
const Limestone: React.FC<{ t: number }> = ({ t }) => {
  const p = ks(t, C.wipe, C.wipe + 0.55);
  const out = k(t, C.snap - 0.3, C.snap + 0.05);
  if (p <= 0 || out >= 1) return null;
  const edge = 1080 * p;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: edge, background: `radial-gradient(ellipse at 50% 42%, #F7F6F3 0%, ${COL.cream} 58%, #E6E2D9 100%)` }} />
      {p < 1 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: edge - 160, width: 220, background: 'linear-gradient(90deg, rgba(247,246,243,0), rgba(255,255,255,.9) 70%, rgba(96,165,250,.28) 82%, rgba(96,165,250,0))', filter: 'blur(10px)' }} />}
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
const PlanSVG: React.FC<{ p: number; col?: string; w?: number }> = ({ p, col = COL.obs, w = 600 }) => {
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
  <div style={{ position: 'absolute', border: `1.6px solid ${COL.acc}`, background: 'linear-gradient(0deg, rgba(37,99,235,.13), rgba(37,99,235,.04))', boxShadow: `0 0 14px rgba(37,99,235,.22), inset 0 0 22px rgba(37,99,235,.08)`, opacity: cl(g * 3), ...style }}>{children}</div>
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
    <Stage keys={keys} frame={frame} dof={0.15 * win(t, 9.9, 11.3, 0.5, 0.3)} opacity={op}>
      <div style={{ position: 'absolute', left: 240, top: 600, width: 600, height: 800, transformStyle: 'preserve-3d', transform: `rotateX(${58 * tilt}deg) rotateZ(${-32 * tilt}deg)` }}>
        {/* Bodenschatten */}
        <div style={{ position: 'absolute', inset: -40, background: 'radial-gradient(ellipse, rgba(10,11,14,.14), transparent 70%)', opacity: tilt, filter: 'blur(20px)' }} />
        <PlanSVG p={draw} col={tilt > 0.5 ? '#2A2D33' : COL.obs} />
        {/* Wände */}
        <CadFace g={gb} style={{ left: 0, top: -WH, width: 600, height: WH, ...wall(`rotateX(-90deg) scaleY(${gb})`) }}>
          <div style={{ position: 'absolute', left: 200, top: 70, width: 200, height: 150, border: `1.4px solid ${COL.acc}`, opacity: k(t, 9.1, 9.4) }} />
          <div style={{ position: 'absolute', left: 345, top: 125, width: 50, height: 24, border: `1.4px solid ${COL.acc}`, opacity: k(t, 9.75, 10.0) }} />
        </CadFace>
        <CadFace g={gl} style={{ left: -WH, top: 0, width: WH, height: 800, transformOrigin: 'right center', transform: `rotateY(90deg) scaleX(${gl})` }}>
          <div style={{ position: 'absolute', right: 150, top: 40, width: 110, height: 200, border: `1.4px solid ${COL.acc}`, opacity: k(t, 9.3, 9.6) }} />
        </CadFace>
        <CadFace g={gr} style={{ left: 600, top: 0, width: WH, height: 800, transformOrigin: 'left center', transform: `rotateY(-90deg) scaleX(${gr})` }}>
          <div style={{ position: 'absolute', left: 150, top: 330, width: 120, height: 240, borderRadius: '50%', border: `1.6px solid ${COL.acc}`, boxShadow: `0 0 12px rgba(37,99,235,.3)`, opacity: k(t, 9.6, 9.9) }} />
        </CadFace>
        {/* Wanne */}
        <CadFace g={gt} style={{ left: 20, top: 20, width: 170, height: 460, transform: `translateZ(${110 * gt}px)` }}>
          <div style={{ position: 'absolute', left: 16, top: 18, right: 16, bottom: 18, borderRadius: 50, border: `1.2px solid ${COL.acc}` }} />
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
  { at: 17.35, s: 1.0, fx: 540, fy: 1000, rx: 6, ry: 6, st: 80 },
  { at: C.licht, s: 1.05, fx: 600, fy: 1040, rx: 4, ry: -6 },
  { at: C.fehler, s: 1.12, fx: 600, fy: 1000, rx: 6, ry: 6 },
  // Vorlage: Bild tritt zurück und bleibt fast ruhig, damit die Beschriftungen in der Safe Zone liegen
  { at: 21.3, s: 0.86, fx: 540, fy: 1100, rx: 3, ry: -4, st: 70 },
  { at: 22.6, s: 0.88, fx: 540, fy: 1100, rx: 2, ry: 3, st: 40 },
  { at: 23.7, s: 0.9, fx: 545, fy: 1095, rx: 2, ry: -2, st: 40 },
  { at: 24.3, s: 2.6, fx: 540, fy: 700, rx: 0, ry: 0, z: 250, st: 140 },
];
// Material-Beschriftungen (Bildkoordinaten 1200×1500): Punkt am Material, Beschriftung daneben
const NOTES = [
  { at: 22.25, dot: [192, 384], lab: [70, 470], a: [44, -10], name: 'Messing', spec: 'gebürstet' },
  { at: 22.55, dot: [470, 1060], lab: [360, 850], a: [8, 94], name: 'Schiefer', spec: 'anthrazit, matt' },
  { at: 22.85, dot: [850, 1190], lab: [340, 1135], a: [176, 62], name: 'Eiche', spec: 'natur geölt' },
];
const Note: React.FC<{ t: number; n: typeof NOTES[number] }> = ({ t, n }) => {
  const p = k(t, n.at, n.at + 0.6), q = k(t, 24.0, 24.3);
  if (p <= 0) return null;
  const dx = IX(n.dot[0]), dy = IY(n.dot[1]), lx = IX(n.lab[0]), ly = IY(n.lab[1]);
  const ax = lx + n.a[0], ay = ly + n.a[1];  // Linienanfang neben dem Text
  const len = Math.hypot(dx - ax, dy - ay);
  const ang = Math.atan2(dy - ay, dx - ax) * 180 / Math.PI;
  return (
    <div style={{ opacity: 1 - q }}>
      <div style={{ position: 'absolute', left: ax, top: ay, width: len * ks(t, n.at + 0.1, n.at + 0.6), height: 1.6, background: 'rgba(244,245,247,.75)', transformOrigin: '0 50%', transform: `rotate(${ang}deg)`, boxShadow: '0 0 6px rgba(0,0,0,.5)' }} />
      <div style={{ position: 'absolute', left: dx - 11, top: dy - 11, width: 22, height: 22, borderRadius: '50%', border: `2px solid ${COL.rim}`, background: 'rgba(10,11,14,.35)', transform: `scale(${0.4 + 0.6 * k(t, n.at + 0.4, n.at + 0.8)})`, opacity: k(t, n.at + 0.4, n.at + 0.6), boxShadow: `0 0 10px rgba(37,99,235,.55)` }}>
        <div style={{ position: 'absolute', left: 6, top: 6, width: 6, height: 6, borderRadius: '50%', background: COL.txt }} />
      </div>
      <div style={{ position: 'absolute', left: lx, top: ly, fontFamily: FONT, color: COL.txt, letterSpacing: '-0.03em', textShadow: '0 2px 14px rgba(0,0,0,.7)', opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${((1 - p) * 6).toFixed(2)}px)` }}>
        <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.05 }}>{n.name}</div>
        <div style={{ fontSize: 30, fontWeight: 500, opacity: 0.58, lineHeight: 1.2 }}>{n.spec}</div>
      </div>
    </div>
  );
};
const Act3: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, C.snap - 0.3, C.snap - 0.05) * (1 - k(t, 24.45, 24.6));
  if (op <= 0) return null;
  const sp = ks(t, C.scan0, C.scan1);
  const wireIn = k(t, C.snap - 0.1, C.snap + 0.15);
  const snapFlash = 1 - lin(t, C.snap, C.snap + 0.5);
  const tag = k(t, C.matClick, C.matClick + 0.7);
  const abend = ks(t, C.sl0 + 0.05, C.sl1 + 0.15);
  const vor = ks(t, 21.3, 22.1) * (1 - k(t, 24.0, 24.3));
  const roomBlur = 7 * (win(t, 17.3, 17.95, 0.3, 0.15) + win(t, 18.3, C.sl0 + 0.02, 0.25, 0.12));
  const imgStyle: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 45%' };
  const bright = (1 - roomBlur * 0.03) * (1 - 0.3 * vor);
  return (
    <Stage keys={ACT3} frame={frame} dof={focusAt(t)} opacity={op}>
      {/* Raumbild */}
      <div style={{ position: 'absolute', left: 0, top: 285, width: 1080, height: 1350, overflow: 'hidden', borderRadius: 6, boxShadow: '0 60px 140px rgba(0,0,0,.6)',
        filter: roomBlur > 0.2 || vor > 0 ? `blur(${roomBlur.toFixed(2)}px) brightness(${bright.toFixed(3)})` : undefined }}>
        <Img src={staticFile('bad-vorher.jpg')} style={imgStyle} />
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(100 - 100 * sp).toFixed(3)}% 0 0)` }}><Img src={staticFile('bad-nachher.jpg')} style={imgStyle} /></div>
        {tag > 0 && <div style={{ position: 'absolute', inset: 0, opacity: tag }}><Img src={staticFile('bad-schiefer-tag.jpg')} style={imgStyle} /></div>}
        {abend > 0 && <div style={{ position: 'absolute', inset: 0, opacity: abend }}><Img src={staticFile('bad-schiefer-abend.jpg')} style={imgStyle} /></div>}
        {/* warmer LED-Halo-Schimmer beim Abendlicht (Wärme aus dem Motiv) */}
        {abend > 0 && <div style={{ position: 'absolute', left: `${(1045 - 210) / 12}%`, top: `${(565 - 330) / 15}%`, width: `${420 / 12}%`, height: `${660 / 15}%`, borderRadius: '50%', background: 'radial-gradient(ellipse, transparent 48%, rgba(255,200,130,.5) 62%, transparent 74%)', mixBlendMode: 'screen', opacity: abend * (1 - vor) * (0.6 + 0.4 * Math.sin(t * 2.2)), filter: 'blur(8px)' }} />}
        {/* Wireframe rastet ein, verschwindet hinter dem Scan */}
        {wireIn > 0 && sp < 1 && <svg viewBox="0 0 1200 1500" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: wireIn, transform: `scale(${1 + 0.06 * (1 - wireIn)})`, clipPath: `inset(0 0 0 ${(100 * sp).toFixed(3)}%)` }}>
          <g fill="none" stroke={COL.rim} strokeWidth={2.2 + 2.5 * snapFlash} style={{ filter: `drop-shadow(0 0 ${5 + 8 * snapFlash}px rgba(37,99,235,.85))` }}>
            {WIRE.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} />)}
            <rect x={410} y={385} width={340} height={395} />
            <ellipse cx={1045} cy={565} rx={118} ry={260} />
            <rect x={568} y={990} width={154} height={185} rx={40} />
            <rect x={590} y={820} width={90} height={55} />
          </g>
          <rect width={1200} height={1500} fill="rgba(10,14,30,.22)" style={{ opacity: wireIn }} />
        </svg>}
        {/* Scan: weiße Lichtkante mit feinem Cobalt-Rimlight */}
        {sp > 0 && sp < 1 && <>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `calc(${(100 * sp).toFixed(3)}% - 220px)`, width: 220, background: 'linear-gradient(90deg, rgba(244,245,247,0), rgba(244,245,247,.16))' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `calc(${(100 * sp).toFixed(3)}% - 2px)`, width: 4, background: COL.txt, boxShadow: '0 0 16px 4px rgba(244,245,247,.55), 0 0 46px 14px rgba(96,165,250,.28)' }} />
        </>}
        {(() => { const s = lin(t, C.scan1, C.scan1 + 1.1); return s > 0 && s < 1 ? <div style={{ position: 'absolute', top: -200, bottom: -200, width: 260, left: `${-30 + 160 * s}%`, transform: 'rotate(16deg)', background: 'linear-gradient(90deg, transparent, rgba(255,250,240,.18), transparent)' }} /> : null; })()}
      </div>
      {NOTES.map((n, i) => <Note key={i} t={t} n={n} />)}
    </Stage>
  );
};

// Konfigurator-Dock (Bildschirm-Ebene, Safe Zone oben links: x 120–760, y 300–530)
const DK = { l: 120, t: 300, w: 640 };
const Dock: React.FC<{ t: number }> = ({ t }) => {
  const dock = win(t, 17.15, 21.4, 0.45, 0.35);
  if (dock <= 0) return null;
  const tag = k(t, C.matClick, C.matClick + 0.7);
  const abend = ks(t, C.sl0 + 0.05, C.sl1 + 0.15);
  const kp = SM(lin(t, C.sl0, C.sl1));
  const bSchiefer = { x: DK.l + 470, y: DK.t + 92 };
  const knob0 = { x: DK.l + 110, y: DK.t + 200 }, knob1 = { x: DK.l + 520, y: DK.t + 200 };
  let cx = 820, cy = 760;
  const p1 = k(t, 17.35, C.matClick - 0.05); cx = mix(820, bSchiefer.x, p1); cy = mix(760, bSchiefer.y, p1);
  const p2 = k(t, 18.35, C.sl0 - 0.02); cx = mix(cx, knob0.x, p2); cy = mix(cy, knob0.y, p2);
  if (t >= C.sl0) { cx = mix(knob0.x, knob1.x, kp); cy = knob0.y; }
  const curO = win(t, 17.3, 20.3, 0.3, 0.4);
  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <div style={{ position: 'absolute', left: DK.l, top: DK.t, width: DK.w, opacity: dock, transform: `translateY(${(1 - dock) * -50}px) rotateX(${(1 - dock) * 12}deg)`, transformOrigin: '50% 0' }}>
        <Glass t={t} sweepAt={17.5} r={32} style={{ background: 'linear-gradient(160deg, rgba(20,22,28,.62), rgba(10,11,14,.5))' }}>
          <div style={{ padding: '26px 32px 28px', fontFamily: FONT, color: COL.txt }}>
            <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: '0.04em', opacity: 0.58 }}>Material</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12, padding: 6, borderRadius: 999, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)' }}>
              {['Travertin', 'Schiefer'].map((n, i) => {
                const on = i === 0 ? 1 - tag : tag;
                return <div key={n} style={{ flex: 1, textAlign: 'center', padding: '14px 0', borderRadius: 999, fontSize: 30, fontWeight: 600, letterSpacing: '-0.03em', color: on > 0.5 ? COL.obs : 'rgba(244,245,247,.75)',
                  background: `rgba(244,241,234,${on})`, boxShadow: on > 0.5 ? `0 6px 18px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.7), 0 0 0 1.5px rgba(37,99,235,${0.9 * on})` : undefined }}>{n}</div>;
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22, fontSize: 20, fontWeight: 600, letterSpacing: '0.04em' }}>
              <span style={{ opacity: 0.58 }}>Licht</span><span style={{ color: COL.accT }}>{kp < 0.5 ? 'Tag' : 'Abend'}</span>
            </div>
            <div style={{ position: 'relative', height: 44, marginTop: 10 }}>
              <div style={{ position: 'absolute', left: 50, right: 50, top: 19, height: 6, borderRadius: 3, background: 'linear-gradient(90deg, #F4F1EA, #8E8A83 55%, #1A1C22)' }} />
              <div style={{ position: 'absolute', left: 50, top: 19, width: 410 * kp, height: 6, borderRadius: 3, background: COL.acc, opacity: 0.85 }} />
              <div style={{ position: 'absolute', left: 4, top: 4, fontSize: 26, opacity: 0.8 }}>☀︎</div>
              <div style={{ position: 'absolute', right: 4, top: 4, fontSize: 26, opacity: 0.8 }}>☾</div>
              <div style={{ position: 'absolute', top: 2, left: 50 + 410 * kp - 20, width: 40, height: 40, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #EDEBE6 60%, #C9C5BD)', boxShadow: `0 4px 12px rgba(0,0,0,.4), 0 0 ${8 + 18 * abend}px rgba(96,165,250,${0.2 + 0.35 * abend})` }} />
            </div>
          </div>
        </Glass>
      </div>
      <MacCursor x={cx} y={cy} o={curO} t={t} clicks={[C.matClick, C.sl0]} scale={1.3} />
    </AbsoluteFill>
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
            boxShadow: `0 0 0 1px rgba(244,245,247,.22), 0 40px 90px rgba(0,0,0,.55)`, borderRadius: 4, overflow: 'hidden' }}>
            <Img src={staticFile(f.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        );
      })}
    </Stage>
  );
};

// ---------- Akt 5: Endkarte (alles in der Safe Zone, Mittelachse x 504) ----------
const CX = (SZ.l + SZ.r) / 2;
const ACT5: Key[] = [
  { at: 28.85, s: 0.7, fx: 540, fy: 960, rx: 18, ry: -14, z: -200 },
  { at: C.end, s: 1.0, fx: 540, fy: 960, rx: 4, ry: 3, z: 0, d: 18, st: 90 },
  { at: C.foav, s: 1.02, fx: 540, fy: 960, rx: 3, ry: -3 },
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
      {/* das Ergebnis bleibt im Bild: fertiges Bad unten, läuft nach oben weich in Obsidian aus */}
      <div style={{ position: 'absolute', left: 0, top: 800, width: 1080, height: 1120, overflow: 'hidden', opacity: op * k(t, C.end - 0.1, C.end + 1.2),
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 10%, rgba(0,0,0,.5) 36%, #000 58%)', maskImage: 'linear-gradient(to bottom, transparent 10%, rgba(0,0,0,.5) 36%, #000 58%)' }}>
        <Img src={staticFile('bad-schiefer-abend.jpg')} style={{ width: 1080, height: 1350, marginTop: -230, transform: `scale(${1.1 - 0.06 * ks(t, C.end, C.end + 5)})`, transformOrigin: '50% 60%', filter: 'brightness(.82)' }} />
      </div>
      {/* weiches Studio-Licht hinter dem Logo */}
      <div style={{ position: 'absolute', left: CX - 520, top: 640 - 520, width: 1040, height: 1040, borderRadius: '50%', background: 'radial-gradient(circle, rgba(244,241,234,.10) 0%, transparent 62%)', opacity: op * logo }} />
      <Stage keys={ACT5} frame={frame} opacity={op} push={push}>
        <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: CX, top: 420, width: 300, transform: `translate(-50%,-50%) translateZ(${80 * (1 - logo)}px) scale(${1.12 - 0.12 * logo})`, opacity: logo, filter: `blur(${((1 - logo) * 14).toFixed(2)}px)` }} />
        {pill > 0 && <div style={{ position: 'absolute', left: CX, top: 788, transform: `translate(-50%,-50%) translateZ(${40 * (1 - pill)}px) scale(${(0.88 + 0.12 * pill) * (1 - 0.035 * press)})`, opacity: pill }}>
          <Glass t={t} sweepAt={30.6} r={999} style={{ border: '1px solid rgba(244,245,247,.24)', boxShadow: `inset 0 1px 0 rgba(255,255,255,.45), 0 2px 6px rgba(0,0,0,.2), 0 20px 50px rgba(0,0,0,.35), 0 0 0 ${1.5 + 2 * press}px rgba(37,99,235,.85), 0 0 ${18 + 30 * press}px rgba(37,99,235,.35)` }}>
            <div style={{ padding: '24px 50px', fontFamily: FONT, fontWeight: 600, fontSize: 42, letterSpacing: '-0.03em', color: COL.txt, whiteSpace: 'nowrap' }}>Rendering anfragen →</div>
          </Glass>
        </div>}
        <div style={{ position: 'absolute', left: SZ.l, width: SZ.r - SZ.l, top: 892, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 64, letterSpacing: '-0.03em', color: COL.txt, opacity: url, transform: `translateY(${(1 - url) * 30}px)`, filter: `blur(${((1 - url) * 8).toFixed(2)}px)` }}>foav.de</div>
        <MacCursor x={mix(760, 600, cp)} y={mix(1120, 800, cp)} o={win(t, C.click - 0.95, 40, 0.3, 0.3)} t={t} clicks={[C.click]} scale={1.5} />
      </Stage>
    </>
  );
};

// ---------- KI-Kennzeichnung (EU AI Act Art. 50): dezentes Eck-Label in der Safe Zone ----------
const KiLabel: React.FC<{ t: number }> = ({ t }) => {
  const light = ks(t, C.wipe, C.wipe + 0.55) * (1 - k(t, C.snap - 0.3, C.snap + 0.05));
  const c = Math.round(244 - (244 - 10) * light);
  return (
    <div style={{ position: 'absolute', left: SZ.l, top: 1210, fontFamily: FONT, fontSize: 19, fontWeight: 500, letterSpacing: '0.01em', color: `rgb(${c},${c + 1},${c + 3})`, opacity: 0.6,
      textShadow: light > 0.5 ? 'none' : '0 1px 6px rgba(0,0,0,.6)' }}>KI-Visualisierung</div>
  );
};

// ---------- Debug: Safe-Zone-Overlay (im Final-Render aus) ----------
export const SafeZoneOverlay: React.FC<{ visible: boolean }> = ({ visible }) => !visible ? null : (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SZ.t, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: SZ.b, bottom: 0, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: 0, width: SZ.l, top: SZ.t, height: SZ.b - SZ.t, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: SZ.r, right: 0, top: SZ.t, height: SZ.b - SZ.t, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: 780, width: SZ.r - 780, top: 840, height: SZ.b - 840, background: 'rgba(255,140,0,.3)' }} />
  </AbsoluteFill>
);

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
    <AbsoluteFill style={{ background: COL.obs, overflow: 'hidden' }}>
      <style>{`@font-face{font-family:Geist;src:url(${staticFile('geist-latin.woff2')}) format('woff2');font-weight:100 900}`}</style>
      <Back t={t} />
      <Limestone t={t} />
      <Act1 t={t} frame={frame} />
      <Act2 t={t} frame={frame} />
      <Act3 t={t} frame={frame} />
      <Act4 t={t} frame={frame} />
      <Act5 t={t} frame={frame} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 48%, transparent 55%, rgba(0,0,0,.45) 100%)', pointerEvents: 'none' }} />
      <Dock t={t} />
      <AbsoluteFill>{BEATS.map((b, i) => <KT key={i} t={t} b={b} />)}</AbsoluteFill>
      <KiLabel t={t} />
      <Grain frame={frame} />
      <SafeZoneOverlay visible={DEBUG_SAFE_ZONES || getInputProps().debug === true} />
      <Sound />
    </AbsoluteFill>
  );
};
