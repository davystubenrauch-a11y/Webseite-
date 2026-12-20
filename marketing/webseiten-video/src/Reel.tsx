// FOAV Webseiten-Reel v2 – nach dem globalen Render-Standard (marketing/brain/render-standard.md)
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import TM from './timing.json';
import SFX from './sfx.json';
import { BistroDesktop, BistroMobile, StudioDesktop, ServiceDesktop, SERIF } from './Sites';

// ---------- Grundlagen ----------
const C = TM.cue;
const AO = TM.AO;
const COL = { ink: '#0B0D12', white: '#F6F7FA', cobalt: '#2563EB', ice: '#60A5FA', red: '#EF4444', soft: '#F87171' };
const EZ = Easing.bezier(0.22, 1, 0.36, 1);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const k = (t: number, a: number, b: number) => EZ(lin(t, a, b));
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => k(t, a, a + fi) * (1 - k(t, b - fo, b));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const FONT = 'Geist, Inter, system-ui, sans-serif';
const FPS = 60;

// ---------- 3D-Kamera-Rig (Federn mit leichtem Overshoot) ----------
type Key = { at: number; s: number; fx: number; fy: number; rx: number; ry: number; z?: number; d?: number; st?: number };
type Cam = { s: number; fx: number; fy: number; rx: number; ry: number; z: number };
const camAt = (keys: Key[], frame: number, drift = 1): Cam => {
  const c: Cam = { s: keys[0].s, fx: keys[0].fx, fy: keys[0].fy, rx: keys[0].rx, ry: keys[0].ry, z: keys[0].z ?? 0 };
  for (let i = 1; i < keys.length; i++) {
    const f0 = Math.round((keys[i].at + AO) * FPS);
    if (frame < f0) break;
    const p = spring({ frame: frame - f0, fps: FPS, config: { damping: keys[i].d ?? 15, stiffness: keys[i].st ?? 120, mass: 1 } });
    const a = keys[i - 1], b = keys[i];
    c.s += (b.s - a.s) * p; c.fx += (b.fx - a.fx) * p; c.fy += (b.fy - a.fy) * p;
    c.rx += (b.rx - a.rx) * p; c.ry += (b.ry - a.ry) * p; c.z += ((b.z ?? 0) - (a.z ?? 0)) * p;
  }
  const t = frame / FPS;
  c.rx += 1.3 * Math.sin(t * 0.71) * drift; c.ry += 1.8 * Math.sin(t * 0.53 + 1) * drift; c.s *= 1 + 0.014 * Math.sin(t * 0.9) * drift;
  return c;
};
const speedOf = (a: Cam, b: Cam) => Math.abs(a.fx - b.fx) * a.s + Math.abs(a.fy - b.fy) * a.s + Math.abs(a.s - b.s) * 900 + (Math.abs(a.rx - b.rx) + Math.abs(a.ry - b.ry)) * 14 + Math.abs(a.z - b.z) * 0.6;

// Bühne: Rig + Bewegungsunschärfe + Tiefenschärfe
const Stage: React.FC<{ keys: Key[]; frame: number; dof?: number; extraBlur?: number; opacity?: number; children: React.ReactNode }> = ({ keys, frame, dof = 0, extraBlur = 0, opacity = 1, children }) => {
  if (opacity <= 0.001) return null;
  const c = camAt(keys, frame), p = camAt(keys, frame - 1);
  const mb = cl((speedOf(c, p) - 3) * 0.2, 0, 16) + extraBlur;
  const blur = Math.sqrt(mb * mb + (14 * dof) ** 2);
  return (
    <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: '540px 960px', opacity, filter: blur > 0.3 || dof > 0 ? `blur(${blur.toFixed(2)}px) brightness(${(1 - 0.35 * dof).toFixed(3)})` : undefined }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformStyle: 'preserve-3d', transformOrigin: `${c.fx}px ${c.fy}px`,
        transform: `translate(${540 - c.fx}px, ${960 - c.fy}px) translateZ(${c.z}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) scale(${c.s})` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Kinetische Typo (Maske, Wort für Wort) ----------
type Beat = { at: number; out: number; text: string; size: number; top: number; align?: 'left' | 'right' | 'center'; serif?: boolean; hl?: string[]; tone?: 'bad' | 'good'; focus?: boolean | number; w?: number };
const KT: React.FC<{ t: number; b: Beat }> = ({ t, b }) => {
  const words = b.text.split(' ');
  if (t < b.at - 0.02 || t > b.out + 0.6) return null;
  const al = b.align ?? 'left';
  const pos: React.CSSProperties = al === 'center' ? { left: 60, right: 60, textAlign: 'center' } : al === 'right' ? { right: 70, width: b.w ?? 900, textAlign: 'right' } : { left: 70, width: b.w ?? 900, textAlign: 'left' };
  let line = 0;
  return (
    <div style={{ position: 'absolute', top: b.top, ...pos, fontFamily: b.serif ? SERIF : FONT, fontStyle: b.serif ? 'italic' : 'normal', fontWeight: b.serif ? 400 : 800, fontSize: b.size, lineHeight: 1.02, letterSpacing: b.serif ? -b.size * 0.02 : -b.size * 0.04, color: COL.white, textShadow: '0 4px 24px rgba(0,0,0,.55), 0 0 90px rgba(0,0,0,.5)' }}>
      {words.map((w, i) => {
        if (w === '|') { line++; return <br key={i} />; }
        const st = b.at + i * (3.5 / FPS);
        const p = k(t, st, st + 0.5);
        const q = k(t, b.out + i * (2.5 / FPS), b.out + i * (2.5 / FPS) + 0.35);
        const isHl = (b.hl ?? []).includes(w.replace(/[.,:!?]/g, ''));
        const inner: React.CSSProperties = { display: 'inline-block', transform: `translateY(${(1 - p) * 110 - q * 110}%)`, filter: `blur(${((1 - p) * 8 + q * 8).toFixed(2)}px)` };
        if (isHl) Object.assign(inner, b.tone === 'bad' ? { color: COL.soft } : { background: `linear-gradient(100deg, #BFDBFE, ${COL.ice} 40%, ${COL.cobalt})`, WebkitBackgroundClip: 'text', color: 'transparent', paddingRight: '0.06em' });
        return <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: `0 ${b.size * 0.12}px ${b.size * 0.14}px 0`, marginBottom: -b.size * 0.14 }}><span style={inner}>{w}</span></span>;
      })}
    </div>
  );
};

// Eine Aussage pro Beat. focus = Text ist das Fokus-Element (Bühne bekommt Tiefenschärfe)
const BEATS: Beat[] = [
  { at: -AO - 1.0, out: 2.45, text: 'Diese Website | sieht okay aus.', size: 96, top: 210, focus: 0.45 },
  { at: C.passtDoch, out: 3.35, text: 'Passt doch.', size: 230, top: 760, align: 'center', serif: true, focus: true },
  { at: C.kosten, out: 7.25, text: 'Genau das | kostet Kunden.', size: 104, top: 1430, hl: ['Kunden.', 'Kunden'], tone: 'bad', focus: true },
  { at: C.f1text, out: 11.75, text: 'Was bietest | du an?', size: 110, top: 200 },
  { at: 11.9, out: 13.45, text: 'Wo klickt | man?', size: 120, top: 1440, align: 'right' },
  { at: C.w1, out: C.w2 - 0.12, text: 'Öffnungszeiten?', size: 100, top: 1450 },
  { at: C.w2, out: C.w3 - 0.12, text: 'Leistungen?', size: 110, top: 220, align: 'right' },
  { at: C.w3, out: C.versteckt - 0.15, text: 'Kontakt?', size: 120, top: 1460, align: 'center' },
  { at: C.versteckt, out: C.pdf - 0.2, text: 'Alles versteckt.', size: 170, top: 800, align: 'center', serif: true, focus: true },
  { at: C.pdf, out: 20.75, text: 'Speisekarte | als PDF.', size: 96, top: 1470, hl: ['PDF.'], tone: 'bad' },
  { at: C.unleserlich, out: C.traege - 0.1, text: 'Unleserlich.', size: 130, top: 230, focus: 0.75 },
  { at: C.traege, out: 25.25, text: 'Träge.', size: 160, top: 1450, align: 'right', focus: 0.75 },
  { at: 25.35, out: 26.45, text: 'Kein Vertrauen.', size: 150, top: 820, align: 'center', serif: true, hl: ['Vertrauen.'], tone: 'bad', focus: true },
  { at: C.umdrehen, out: 27.95, text: 'Wir drehen | das um.', size: 200, top: 700, align: 'center', serif: true, hl: ['um.'], focus: true },
  { at: C.fix1, out: 30.15, text: 'Klares Angebot. | Ab Sekunde eins.', size: 96, top: 1450, hl: ['Angebot.'] },
  { at: C.fix2, out: 31.8, text: 'Sauber auf | jedem Handy.', size: 100, top: 200, hl: ['Handy.'] },
  { at: C.fix3, out: 33.25, text: 'Lädt sofort.', size: 130, top: 1480, align: 'right', hl: ['sofort.'] },
  { at: C.trust, out: 35.7, text: 'Ein Design, dem | man vertraut.', size: 100, top: 210, hl: ['vertraut.'], focus: 0.5 },
  { at: C.anfragen, out: 41.0, text: 'Seiten, die | Anfragen bringen.', size: 112, top: 820, align: 'center', hl: ['Anfragen'], focus: true },
  { at: 41.65, out: 43.3, text: 'Schau dir deine | Seite ehrlich an.', size: 92, top: 1240, align: 'center', hl: ['ehrlich'] },
];
const focusAt = (t: number) => BEATS.reduce((m, b) => b.focus ? Math.max(m, (b.focus === true ? 1 : (b.focus as number)) * win(t, b.at - 0.05, b.out + 0.2, 0.3, 0.35)) : m, 0);

// ---------- Bausteine ----------
// Schlanker macOS-Zeiger mit Klick-Welle
const MacCursor: React.FC<{ x: number; y: number; o: number; t: number; clicks: number[]; scale?: number }> = ({ x, y, o, t, clicks, scale = 1 }) => {
  if (o <= 0) return null;
  const last = clicks.filter(c => t >= c).pop() ?? -9;
  const press = lin(t, last, last + 0.06) * (1 - lin(t, last + 0.08, last + 0.2));
  const r = lin(t, last, last + 0.6);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {r > 0 && r < 1 && [0, 0.12].map(dl => { const rr = lin(t, last + dl, last + dl + 0.55); return rr > 0 && rr < 1 ? <div key={dl} style={{ position: 'absolute', left: -44, top: -44, width: 88, height: 88, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,.9)', opacity: (1 - rr) * 0.9, transform: `scale(${0.2 + 1.3 * EZ(rr)})`, boxShadow: '0 0 18px rgba(255,255,255,.35)' }} /> : null; })}
      <svg width={30} height={44} viewBox="0 0 30 44" style={{ transform: `scale(${1 - 0.14 * press})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.35)) drop-shadow(0 1px 1px rgba(0,0,0,.4))' }}>
        <path d="M2 2 L2 33 L9.5 26 L14.5 38 L19 36 L14 24.5 L24.5 24.5 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// Glas-Karte mit Specular-Kante und diagonalem Licht-Sweep
const Glass: React.FC<{ t: number; sweepAt?: number; style?: React.CSSProperties; children: React.ReactNode; r?: number }> = ({ t, sweepAt = -9, style, children, r = 28 }) => {
  const sw = lin(t, sweepAt, sweepAt + 1.1);
  return (
    <div style={{ position: 'relative', borderRadius: r, overflow: 'hidden', background: 'linear-gradient(160deg, rgba(255,255,255,.16), rgba(255,255,255,.05))', backdropFilter: 'blur(24px) saturate(1.3)', WebkitBackdropFilter: 'blur(24px) saturate(1.3)',
      border: '1px solid rgba(255,255,255,.18)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(255,255,255,.06), 0 2px 6px rgba(0,0,0,.18), 0 18px 40px rgba(0,0,0,.28), 0 50px 120px rgba(0,0,0,.35)', ...style }}>
      {children}
      {sw > 0 && sw < 1 && <div style={{ position: 'absolute', top: -60, bottom: -60, width: 120, left: `${-30 + 160 * sw}%`, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent)' }} />}
    </div>
  );
};

// Browser-Rahmen
const Browser: React.FC<{ w: number; h: number; children: React.ReactNode; label: string; glow?: number }> = ({ w, h, children, label, glow = 0.5 }) => (
  <div style={{ position: 'relative', width: w, height: h + 46, borderRadius: 22, background: '#14171f', overflow: 'hidden',
    boxShadow: `inset 0 1px 0 rgba(255,255,255,.12), 0 0 0 1px rgba(255,255,255,.1), 0 30px 60px rgba(0,0,0,.35), 0 80px 160px rgba(0,0,0,.45), 0 0 ${120 * glow}px rgba(37,99,235,${0.35 * glow})` }}>
    <div style={{ height: 46, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px' }}>
      {['#ff5f57', '#febc2e', '#28c840'].map(c => <i key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c, display: 'block', opacity: 0.85 }} />)}
      <div style={{ margin: '0 auto', transform: 'translateX(-30px)', padding: '6px 70px', borderRadius: 9, background: '#20242e', fontFamily: FONT, fontSize: 15, color: '#9aa3b2' }}>{label}</div>
    </div>
    <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden' }}>{children}</div>
  </div>
);

const Phone: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => (
  <div style={{ position: 'relative', width: w, height: h, borderRadius: w * 0.14, background: '#0b0c10', padding: 12,
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,.2), 0 0 0 2px #3a3f4b, 0 40px 80px rgba(0,0,0,.45), 0 90px 180px rgba(0,0,0,.4), 0 0 90px rgba(37,99,235,.35)' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.115, overflow: 'hidden', background: '#fff' }}>
      {children}
      <div style={{ position: 'absolute', left: '50%', top: 12, width: w * 0.3, height: 30, marginLeft: -w * 0.15, borderRadius: 20, background: '#000' }} />
    </div>
  </div>
);

// ---------- Die „normal schlechte“ Demo-Website (fiktives Bistro Lindner, vorher) ----------
const NAV = ['Home', 'Über uns', 'Infos', 'Galerie', 'Kontakt'];
const navX = (i: number) => 760 + i * 100 + 50;
const TXT = 'Seit vielen Jahren steht unser Haus für Gastlichkeit, Herzlichkeit und eine Küche, die mit Liebe zubereitet wird. Wir legen großen Wert auf frische Zutaten und eine angenehme Atmosphäre, in der Sie sich rundum wohlfühlen können. Ob ein schneller Mittag, ein gemütlicher Abend mit Freunden oder eine Feier im kleinen Kreis – bei uns sind Sie jederzeit herzlich willkommen. Unser engagiertes Team freut sich darauf, Sie verwöhnen zu dürfen. ';
const INFO = 'Unsere Öffnungszeiten entnehmen Sie bitte dem folgenden Abschnitt bzw. den Aushängen vor Ort. Montag bis Freitag sind wir in der Regel ab dem späten Vormittag für Sie da, am Wochenende gelten gesonderte Zeiten, an Feiertagen kann es zu Abweichungen kommen. Zu unseren Leistungen gehören neben dem regulären Restaurantbetrieb auch Catering, Feiern und Veranstaltungen auf Anfrage. Für Reservierungen und Anfragen nutzen Sie bitte unser Kontaktformular auf der Kontaktseite oder schreiben Sie uns eine E-Mail. ';

const BadDesktop: React.FC<{ scroll: number; children?: React.ReactNode }> = ({ scroll, children }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#fff' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 2600, transform: `translateY(${-scroll}px)`, fontFamily: 'Georgia, serif', color: '#8b939c' }}>
      <div style={{ position: 'absolute', left: 60, top: 26, fontSize: 30, color: '#5b636c', letterSpacing: 1 }}>Bistro Lindner</div>
      {NAV.map((n, i) => <div key={n} style={{ position: 'absolute', left: 760 + i * 100, top: 36, width: 100, textAlign: 'center', fontFamily: FONT, fontSize: 15, color: '#a3abb4' }}>{n}</div>)}
      <div style={{ position: 'absolute', left: 0, top: 90, width: 1280, height: 560, overflow: 'hidden' }}>
        <Img src={staticFile('bistro.jpg')} style={{ width: 1280, height: 560, objectFit: 'cover', objectPosition: '50% 60%' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,.28)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 205, textAlign: 'center', fontFamily: FONT, fontWeight: 300, fontSize: 52, lineHeight: 1.2, color: 'rgba(255,255,255,.88)' }}>Willkommen –<br />Qualität aus Leidenschaft</div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 700, fontSize: 30, color: '#6b737c' }}>Über uns</div>
      <div style={{ position: 'absolute', left: 60, top: 750, width: 1160, fontSize: 16, lineHeight: 1.65 }}>{TXT + TXT + TXT}</div>
      <div style={{ position: 'absolute', left: 60, top: 1060, fontSize: 30, color: '#6b737c' }}>Infos</div>
      <div style={{ position: 'absolute', left: 60, top: 1110, width: 1160, fontSize: 16, lineHeight: 1.65 }}>{INFO + TXT + INFO + TXT + INFO}</div>
      <div style={{ position: 'absolute', left: 60, top: 1790, fontFamily: FONT, fontSize: 12, color: '#7a8fb0', textDecoration: 'underline' }}>Speisekarte (PDF)</div>
      {[0, 1, 2].map(i => <div key={i} style={{ position: 'absolute', left: 60 + i * 395, top: 1850, width: 370, height: 260, background: '#eceef1' }} />)}
      <div style={{ position: 'absolute', left: 60, top: 2160, fontFamily: FONT, fontSize: 13, color: '#b0b6bd' }}>© Bistro Lindner · Impressum · Datenschutz</div>
      {children}
    </div>
  </div>
);

const Cookie: React.FC<{ p: number }> = ({ p }) => p <= 0 ? null : (
  <div style={{ position: 'absolute', inset: 0, background: `rgba(20,24,30,${0.35 * p})` }}>
    <div style={{ position: 'absolute', left: 340, top: 210, width: 600, padding: '30px 34px', background: '#fff', borderRadius: 10, boxShadow: '0 20px 60px rgba(0,0,0,.3)', fontFamily: FONT, color: '#55606b', fontSize: 16, lineHeight: 1.55, transform: `translateY(${(1 - p) * 520}px)`, opacity: cl(p * 2) }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: '#333b44', marginBottom: 10 }}>Wir verwenden Cookies</div>
      Wir nutzen Cookies und ähnliche Technologien, um Ihnen ein optimales Nutzererlebnis zu bieten und Zugriffe zu analysieren. Weitere Informationen finden Sie in unserer Datenschutzerklärung.
      <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
        <div style={{ flex: 1, padding: '12px 0', textAlign: 'center', borderRadius: 6, background: '#eef0f3', fontWeight: 600 }}>Einstellungen</div>
        <div style={{ flex: 1, padding: '12px 0', textAlign: 'center', borderRadius: 6, background: '#8a96a3', color: '#fff', fontWeight: 600 }}>Alle akzeptieren</div>
      </div>
    </div>
  </div>
);

const BadMobile: React.FC<{ t: number }> = ({ t }) => {
  const bar = 0.6 * k(t, C.handy + 0.6, C.stall);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden', fontFamily: 'Georgia, serif', color: '#8b939c' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, height: 6, width: `${bar * 100}%`, background: '#9aa3ad' }} />
      <div style={{ position: 'absolute', left: 22, top: 70, fontSize: 21, color: '#5b636c' }}>Bistro Lindner</div>
      <div style={{ position: 'absolute', left: 200, top: 76, fontFamily: FONT, fontSize: 9, color: '#a3abb4', whiteSpace: 'nowrap' }}>Home &nbsp; Über uns &nbsp; Infos &nbsp; Galerie &nbsp; Kontakt</div>
      <div style={{ position: 'absolute', left: 0, top: 112, width: 420, height: 270, background: '#e6e9ed', overflow: 'hidden' }}>
        <Img src={staticFile('bistro.jpg')} style={{ width: 420, height: 270, objectFit: 'cover', clipPath: 'inset(0 0 58% 0)', opacity: 0.9 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: FONT, fontWeight: 300, fontSize: 14, color: 'rgba(255,255,255,.85)' }}>Willkommen – Qualität aus Leidenschaft</div>
      </div>
      <div style={{ position: 'absolute', left: 22, top: 404, width: 112, padding: '7px 8px', border: '1px solid #b6bec7', fontFamily: FONT, fontSize: 13, lineHeight: 1.2, color: '#6b737c' }}>Speisekarte als PDF herunter&shy;laden</div>
      <div style={{ position: 'absolute', left: 22, top: 500, width: 376, fontSize: 10, lineHeight: 1.5 }}>{TXT + INFO + TXT + INFO}</div>
    </div>
  );
};

// ---------- Hintergrund: atmende Aurora-Mesh ----------
const Aurora: React.FC<{ t: number }> = ({ t }) => {
  const diag = win(t, 7.4, 26.6, 0.8, 0.4), open = k(t, C.umdrehen, C.umdrehen + 1.5), fin = k(t, C.final - 0.2, C.final + 1.2);
  const blob = (x: number, y: number, r: number, c: string, a: number, br: number) => (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(circle at 50% 50%, ${c} 0%, transparent 66%)`, opacity: a, transform: `scale(${1 + 0.08 * Math.sin(t * br)})` }} />
  );
  return (
    <AbsoluteFill style={{ background: COL.ink }}>
      <AbsoluteFill style={{ filter: 'blur(60px)' }}>
        {blob(200 + 140 * Math.sin(t * 0.31), 360 + 110 * Math.cos(t * 0.27), 640, 'rgba(37,99,235,.55)', 0.75 - 0.35 * diag + 0.2 * open, 0.6)}
        {blob(900 + 110 * Math.cos(t * 0.29), 1520 + 130 * Math.sin(t * 0.33), 700, 'rgba(96,165,250,.40)', 0.7 - 0.35 * diag + 0.25 * open, 0.45)}
        {blob(560 + 220 * Math.sin(t * 0.19), 980 + 120 * Math.cos(t * 0.23), 560, 'rgba(79,70,229,.30)', 0.8, 0.5)}
        {blob(760 + 160 * Math.cos(t * 0.25), 520 + 90 * Math.sin(t * 0.41), 460, 'rgba(191,219,254,.18)', 0.5 + 0.4 * open, 0.7)}
        {blob(540, 1050, 760, 'rgba(239,68,68,.12)', diag, 0.4)}
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: -300, right: -300, top: 1520, height: 900, borderRadius: '50%', opacity: fin, background: 'radial-gradient(ellipse at 50% 0%, rgba(147,197,253,.9) 0%, rgba(37,99,235,.6) 18%, rgba(37,99,235,.14) 45%, transparent 70%)', filter: 'blur(14px)', transform: `scale(${1 + 0.03 * Math.sin(t * 0.8)})` }} />
    </AbsoluteFill>
  );
};

// ---------- Akt 1: Diagnose (Browser → Handy) ----------
// Welt-Koordinaten: Browser 960×600 (Seite 1280×800 · 0,75), Mitte (540, 1110)
const PX = (x: number) => 60 + 0.75 * x, PY = (y: number) => 833 + 0.75 * y;
const ACT1: Key[] = [
  { at: -AO, s: 2.7, fx: 540, fy: PY(355), rx: 10, ry: -16 },
  { at: 0.25, s: 1.15, fx: 540, fy: 1120, rx: 16, ry: -20, d: 17 },
  { at: C.passtDoch, s: 0.9, fx: 540, fy: 1130, rx: 10, ry: -8 },
  { at: C.click1, s: 1.04, fx: 540, fy: 1110, rx: 6, ry: -4, d: 12, st: 260 },
  { at: C.kosten, s: 0.86, fx: 540, fy: 1010, rx: 20, ry: 18 },
  { at: C.f1 - 0.05, s: 2.3, fx: 540, fy: PY(355), rx: 6, ry: 12, st: 150 },
  { at: C.f1text, s: 1.9, fx: 560, fy: PY(330), rx: 8, ry: -6 },
  { at: C.slogan, s: 2.55, fx: 540, fy: PY(360), rx: 4, ry: 6 },
  { at: C.wo - 0.1, s: 1.3, fx: 560, fy: 980, rx: 12, ry: -14 },
  { at: C.f2 - 0.05, s: 2.4, fx: PX(navX(2)), fy: PY(60), rx: 10, ry: -16, st: 150 },
  { at: C.w2 - 0.2, s: 2.5, fx: PX(navX(3)), fy: PY(70), rx: 8, ry: -8 },
  { at: C.w3 - 0.2, s: 2.4, fx: PX(navX(1)), fy: PY(70), rx: 10, ry: 4 },
  { at: C.infoClick, s: 1.05, fx: 540, fy: 1110, rx: 18, ry: 10, st: 140 },
  { at: C.cookie + 0.1, s: 1.6, fx: 540, fy: PY(330), rx: 6, ry: -8 },
  { at: C.pdf - 0.15, s: 2.9, fx: PX(120), fy: PY(610), rx: 4, ry: 12, st: 150 },
  { at: C.handy, s: 1.4, fx: 540, fy: 1110, rx: 6, ry: -16 },
  { at: C.unleserlich - 0.1, s: 2.1, fx: 540, fy: 1260, rx: 4, ry: 8 },
  { at: C.traege - 0.1, s: 1.6, fx: 540, fy: 760, rx: 10, ry: -10 },
  { at: C.drift, s: 1.3, fx: 540, fy: 1110, rx: 8, ry: 16 },
  { at: 26.2, s: 6.0, fx: 540, fy: 1110, rx: 0, ry: 0, z: 300, d: 26, st: 170 },
];
const Act1: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = 1 - k(t, 26.45, 26.7);
  if (op <= 0) return null;
  const toPhone = k(t, C.handy - 0.05, C.handy + 0.85);
  const freeze = t >= C.click1 && t < C.kosten + 0.15;
  const w = mix(960, 444, toPhone), h = mix(600, 900, toPhone), rad = mix(22, 62, toPhone);
  const scroll = 980 * k(t, C.infoClick + 0.15, C.infoClick + 0.7) + 200 * k(t, C.infoClick + 0.7, C.cookie);
  const scrollV = Math.abs(scroll - (980 * k(t - 1 / FPS, C.infoClick + 0.15, C.infoClick + 0.7) + 200 * k(t - 1 / FPS, C.infoClick + 0.7, C.cookie)));
  const ck = k(t, C.cookie, C.cookie + 0.5);
  const mob = k(t, C.handy + 0.25, C.handy + 0.65);
  const swipe = k(t, C.drift + 0.1, C.drift + 0.75);
  // Zeiger (Seitenkoordinaten)
  const hops: [number, number, number][] = [[C.w1 - 0.25, navX(0), 46], [C.w1 + 0.35, navX(1), 46], [C.w2 - 0.1, navX(3), 46], [C.w2 + 0.4, navX(4), 46], [C.w3, navX(1), 46], [C.w3 + 0.35, navX(3), 50], [C.infoClick - 0.2, navX(2), 46]];
  let cx = 1100, cy = 700;
  if (t < C.f1) { const p = k(t, 0.8, C.click1 - 0.05); cx = mix(1150, 700, p); cy = mix(760, 330, p); }
  else if (t < C.f2) { const p = lin(t, C.wo - 0.1, C.f2); cx = 640 + 260 * Math.sin(p * 9) * p; cy = 330 + 120 * Math.cos(p * 7) * p; if (t < C.wo - 0.1) { cx = 640; cy = 330; } }
  else {
    cx = navX(4); cy = 120;
    for (let i = 0; i < hops.length; i++) { const [ht, hx, hy] = hops[i]; const p = k(t, ht - 0.28, ht); if (p > 0) { const [px, py] = i ? [hops[i - 1][1], hops[i - 1][2]] : [cx, cy]; cx = mix(px, hx, p); cy = mix(py, hy, p); } }
    if (t > C.infoClick + 0.1) { cx = navX(2) + 40 * k(t, C.infoClick + 0.1, C.pdf - 0.4) + mix(0, -790, k(t, C.pdf - 0.45, C.pdf)); cy = 46 + scroll + mix(0, 1748, k(t, C.pdf - 0.45, C.pdf)); }
  }
  const curO = win(t, 0.6, C.handy, 0.3, 0.3) * (t > C.kosten && t < C.f1 - 0.1 ? 0 : 1);
  const scan = lin(t, C.scan, C.scan + 1.1);
  const frameRed = win(t, C.slogan, C.f2 - 0.1, 0.4, 0.3);
  return (
    <Stage keys={ACT1} frame={frame} dof={focusAt(t)} opacity={op} extraBlur={cl(scrollV * 0.06, 0, 6)}>
      <div style={{ position: 'absolute', left: 540, top: 1110, transform: 'translate(-50%,-50%)', filter: freeze ? 'saturate(.12) contrast(1.05)' : undefined }}>
        <div style={{ position: 'relative', width: w, height: h + 46 * (1 - toPhone), borderRadius: rad, overflow: 'hidden', background: toPhone > 0.5 ? '#0b0c10' : '#14171f', padding: 12 * toPhone,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,.14), 0 0 0 1px rgba(255,255,255,.12), 0 40px 80px rgba(0,0,0,.4), 0 90px 180px rgba(0,0,0,.45), 0 0 120px rgba(37,99,235,.3)' }}>
          {toPhone < 1 && <div style={{ height: 46 * (1 - toPhone), opacity: 1 - toPhone * 2, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', overflow: 'hidden' }}>
            {['#ff5f57', '#febc2e', '#28c840'].map(c => <i key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c, display: 'block', opacity: 0.85 }} />)}
            <div style={{ margin: '0 auto', transform: 'translateX(-30px)', padding: '6px 70px', borderRadius: 9, background: '#20242e', fontFamily: FONT, fontSize: 15, color: '#9aa3b2' }}>Bistro Lindner</div>
          </div>}
          <div style={{ position: 'relative', width: '100%', height: toPhone > 0 ? `calc(100% - ${46 * (1 - toPhone)}px)` : h, borderRadius: 50 * toPhone, overflow: 'hidden', background: '#e9ecf0' }}>
            {/* Zurück-Wisch am Handy: Seite gleitet weg, dahinter eine leere Suchliste */}
            {swipe > 0 && <div style={{ position: 'absolute', inset: 0, background: '#f2f3f5' }}>{[0, 1, 2, 3, 4, 5].map(i => <div key={i} style={{ position: 'absolute', left: 30, right: 30 + (i % 3) * 40, top: 140 + i * 120, height: 18, borderRadius: 9, background: '#dde1e6' }} />)}</div>}
            <div style={{ position: 'absolute', inset: 0, transform: `translateX(${swipe * 105}%)`, boxShadow: swipe > 0 ? '-30px 0 60px rgba(0,0,0,.25)' : undefined }}>
              <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 800, transform: `scale(${w / 1280})`, transformOrigin: '0 0', opacity: 1 - mob }}>
                <BadDesktop scroll={scroll}>
                  {scan > 0 && scan < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 90 + scan * 560, height: 4, background: 'rgba(191,219,254,.95)', boxShadow: '0 0 30px 10px rgba(96,165,250,.5), 0 -80px 120px rgba(96,165,250,.16)' }} />}
                  <div style={{ position: 'absolute', left: 330, top: 280, width: 620, height: 150, borderRadius: 14, border: `3px solid ${COL.soft}`, opacity: frameRed * 0.9, transform: `scale(${1.12 - 0.12 * k(t, C.slogan, C.slogan + 0.45)})` }} />
                  <div style={{ position: 'absolute', left: 48, top: 1780, width: 140, height: 34, borderRadius: 8, border: `2.5px solid ${COL.soft}`, opacity: win(t, C.pdf, C.handy, 0.25, 0.2) }} />
                  <MacCursor x={cx} y={cy} o={curO} t={t} clicks={[C.click1, C.w1, C.w2, C.w3, C.infoClick, C.pdf]} scale={1.25} />
                </BadDesktop>
                <Cookie p={ck} />
              </div>
              {mob > 0 && <div style={{ position: 'absolute', inset: 0, opacity: mob }}><div style={{ position: 'absolute', left: 0, top: 0, width: 420, height: 876, transform: `scale(${(w - 24) / 420})`, transformOrigin: '0 0' }}><BadMobile t={t} /></div></div>}
            </div>
          </div>
          {toPhone > 0.6 && <div style={{ position: 'absolute', left: '50%', top: 24, width: 130, height: 34, marginLeft: -65, borderRadius: 20, background: '#000', opacity: (toPhone - 0.6) / 0.4 }} />}
        </div>
      </div>
    </Stage>
  );
};

// ---------- Akt 2: Umdrehen + Live-Fixes ----------
// Browser 1280×846 · 0,62 → links 143, oben 598. Welt = (143 + 0,62·x, 598 + 0,62·y) mit y inkl. 46 px Leiste
const BX = (x: number) => 143 + 0.62 * x, BY = (y: number) => 598 + 0.62 * (y + 46);
const ACT2: Key[] = [
  { at: 26.55, s: 0.5, fx: 540, fy: 860, rx: 10, ry: 180, z: -200 },
  { at: C.umdrehen, s: 0.92, fx: 540, fy: 880, rx: 10, ry: -10, z: 0, d: 13, st: 110 },
  { at: C.fix1 - 0.1, s: 2.5, fx: BX(1044), fy: BY(645), rx: 6, ry: -12, st: 140 },
  { at: C.fix2 - 0.1, s: 1.05, fx: 640, fy: 1000, rx: 8, ry: 14 },
  { at: C.fix3 - 0.12, s: 1.7, fx: BX(900), fy: BY(300), rx: 2, ry: -4, st: 170 },
  { at: C.trust - 0.1, s: 2.6, fx: BX(420), fy: BY(146), rx: 6, ry: 10 },
  { at: 34.9, s: 1.0, fx: 600, fy: 960, rx: 12, ry: -10 },
  { at: 35.75, s: 3.2, fx: 540, fy: 900, rx: 0, ry: 0, z: 200, d: 24, st: 170 },
];
const Act2: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, 26.5, 26.65) * (1 - k(t, 35.95, 36.15));
  if (op <= 0) return null;
  const ph = k(t, C.fix2 + 0.05, C.fix2 + 0.75), phOut = k(t, C.fix3 - 0.1, C.fix3 + 0.4);
  const deskBlur = 12 * win(t, C.fix2 + 0.2, C.fix3 + 0.1, 0.4, 0.3);
  const fx = { cta: win(t, C.fix1 + 0.05, C.fix2, 0.3, 0.6) * 0, menu: k(t, C.fix3 + 0.02, C.fix3 + 0.32) * (1 - k(t, C.trust - 0.15, C.trust + 0.25)), speed: k(t, C.fix3, C.fix3 + 0.28), trust: 0 };
  // Zeiger in Welt-Koordinaten
  const pts: [number, number, number][] = [[C.fix1, BX(1060), BY(650)], [C.trust, BX(440), BY(150)]];
  let cx = BX(1200), cy = BY(780);
  for (let i = 0; i < pts.length; i++) { const p = k(t, pts[i][0] - 0.6, pts[i][0] - 0.05); if (p > 0) { const [px, py] = i ? [pts[i - 1][1], pts[i - 1][2]] : [cx, cy]; cx = mix(px, pts[i][1], p); cy = mix(py, pts[i][2], p); } }
  const curO = win(t, C.fix1 - 0.8, C.fix2, 0.3, 0.2) + win(t, C.trust - 0.7, 35.4, 0.3, 0.3);
  const cta = win(t, C.fix1 + 0.05, C.fix2 + 0.2, 0.25, 0.5);
  return (
    <Stage keys={ACT2} frame={frame} dof={focusAt(t)} opacity={op}>
      {/* Karte mit zwei Seiten: hinten die alte Seite, vorn die neue */}
      <div style={{ position: 'absolute', left: 143, top: 598, width: 794, height: 553, transformStyle: 'preserve-3d' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
          <div style={{ width: 1280, height: 846, transform: 'scale(0.62)', transformOrigin: '0 0', filter: 'saturate(.2) brightness(.8)' }}><Browser w={1280} h={800} label="Bistro Lindner" glow={0.2}><BadDesktop scroll={0} /></Browser></div>
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', filter: deskBlur > 0.2 ? `blur(${deskBlur}px) brightness(${1 - deskBlur * 0.025})` : undefined }}>
          <div style={{ width: 1280, height: 846, transform: 'scale(0.62)', transformOrigin: '0 0' }}>
            <Browser w={1280} h={800} label="Bistro Lindner" glow={0.8}><BistroDesktop t={t} t0={C.umdrehen + 0.25} fx={fx} />
              {/* CTA-Licht */}
              {cta > 0 && <div style={{ position: 'absolute', left: 864 - 30, top: 600 - 30, width: 420, height: 110, borderRadius: 999, background: 'radial-gradient(ellipse, rgba(191,219,254,.55), transparent 70%)', opacity: cta, filter: 'blur(6px)' }} />}
            </Browser>
          </div>
        </div>
      </div>
      {/* Handy davor (Fokus), Desktop dahinter unscharf */}
      {ph > 0 && phOut < 1 && <div style={{ position: 'absolute', left: 800, top: 1180, transform: `translate(-50%,-50%) translateZ(${120 + 80 * (1 - ph)}px) rotateY(${-18 + 10 * ph}deg) rotateX(6deg) translateY(${(1 - ph) * 700}px) scale(0.66)`, opacity: ph * (1 - phOut) }}>
        <Phone w={420} h={880}><BistroMobile t={t} t0={C.fix2} /></Phone>
      </div>}
      <MacCursor x={cx} y={cy} o={cl(curO)} t={t} clicks={[C.fix1, C.trust]} scale={0.8} />
    </Stage>
  );
};

// ---------- Akt 3: Referenzen (Kamera fährt durch drei Beispiel-Designs) ----------
const REFS = [
  { C: BistroDesktop, word: 'Gastro', sub: 'Bistro & Weinbar', label: 'Bistro Lindner', x: 400, y: 680, z: 0, ry: 14 },
  { C: StudioDesktop, word: 'Studio', sub: 'Innenarchitektur', label: 'Studio Kern', x: 680, y: 1060, z: -260, ry: -12 },
  { C: ServiceDesktop, word: 'Dienstleistung', sub: 'Badsanierung', label: 'Huber Bad & Raum', x: 420, y: 1440, z: -520, ry: 10 },
];
const ACT3: Key[] = [
  { at: 36.0, s: 0.45, fx: 400, fy: 680, rx: 18, ry: 30, z: -300 },
  { at: C.gastro, s: 1.05, fx: 400, fy: 680, rx: 8, ry: -10, z: 0, d: 14 },
  { at: C.studio - 0.1, s: 1.05, fx: 680, fy: 1060, rx: 6, ry: 12, z: 260, st: 140 },
  { at: C.dienst - 0.1, s: 1.05, fx: 420, fy: 1440, rx: 8, ry: -10, z: 520, st: 140 },
  { at: C.anfragen - 0.1, s: 0.62, fx: 540, fy: 1060, rx: 16, ry: 14, z: 260 },
  { at: 41.05, s: 2.8, fx: 540, fy: 1060, rx: 0, ry: 0, z: 500, d: 24, st: 170 },
];
const Act3: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, 35.98, 36.15) * (1 - k(t, 41.25, 41.45));
  if (op <= 0) return null;
  const ins = [C.gastro, C.studio, C.dienst];
  // Fokus-Index (springt mit der Kamera), für Tiefenschärfe pro Karte
  const fi = t < C.studio - 0.1 ? 0 : t < C.dienst - 0.1 ? k(t, C.studio - 0.1, C.studio + 0.4) : 1 + k(t, C.dienst - 0.1, C.dienst + 0.4);
  const all = k(t, C.anfragen - 0.1, C.anfragen + 0.4);
  return (
    <Stage keys={ACT3} frame={frame} dof={focusAt(t) * 0.8} opacity={op}>
      {REFS.map((r, i) => {
        const p = k(t, ins[i] - 0.35, ins[i] + 0.5);
        const d = Math.abs(i - fi) * (1 - all);
        const bl = cl(d * 14, 0, 16);
        return (
          <div key={i} style={{ position: 'absolute', left: r.x, top: r.y, transformStyle: 'preserve-3d', transform: `translate(-50%,-50%) translateZ(${r.z}px) rotateY(${r.ry * (1 - 0.6 * p)}deg) translateY(${(1 - p) * 160}px)`, opacity: cl(p * 1.6) }}>
            <div style={{ filter: bl > 0.3 ? `blur(${bl.toFixed(2)}px) brightness(${(1 - 0.35 * cl(d)).toFixed(3)})` : undefined }}>
              <div style={{ width: 640, height: 423, position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 846, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
                  <Browser w={1280} h={800} label={r.label} glow={1 - 0.6 * cl(d)}>{React.createElement(r.C, { t, t0: ins[i] - 0.7 })}</Browser>
                </div>
              </div>
              <div style={{ position: 'absolute', [i % 2 ? 'right' : 'left']: -40, bottom: -46, transform: `translateZ(60px) translateY(${(1 - k(t, ins[i] + 0.1, ins[i] + 0.6)) * 40}px)`, opacity: k(t, ins[i] + 0.1, ins[i] + 0.5) }}>
                <Glass t={t} sweepAt={ins[i] + 0.35} r={24}>
                  <div style={{ padding: '18px 30px', display: 'flex', alignItems: 'baseline', gap: 14, fontFamily: FONT, whiteSpace: 'nowrap' }}>
                    <span style={{ fontWeight: 800, fontSize: 46, letterSpacing: -1.5, color: '#fff' }}>{r.word}</span>
                    <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 34, color: 'rgba(219,234,254,.85)' }}>{r.sub}</span>
                  </div>
                </Glass>
              </div>
            </div>
          </div>
        );
      })}
    </Stage>
  );
};

// ---------- Akt 4: Finale ----------
const ACT4: Key[] = [
  { at: 41.2, s: 0.55, fx: 540, fy: 960, rx: 22, ry: -18, z: -200 },
  { at: C.final, s: 1.0, fx: 540, fy: 960, rx: 6, ry: 4, z: 0, d: 13, st: 110 },
  { at: C.foav - 0.1, s: 1.06, fx: 540, fy: 1080, rx: 4, ry: -4 },
  { at: C.finalClick, s: 1.03, fx: 540, fy: 1100, rx: 3, ry: 2, d: 11, st: 260 },
];
const Act4: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const op = k(t, 41.3, 41.5);
  if (op <= 0) return null;
  const logo = k(t, C.final, C.final + 0.9);
  const cta = k(t, C.foav - 0.15, C.foav + 0.45);
  const cp = k(t, C.finalClick - 0.85, C.finalClick - 0.05);
  const press = Math.sin(Math.PI * lin(t, C.finalClick, C.finalClick + 0.2));
  return (
    <Stage keys={ACT4} frame={frame} opacity={op}>
      <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: 540, top: 640, width: 620, transform: `translate(-50%,-50%) translateZ(${80 * (1 - logo)}px) scale(${1.15 - 0.15 * logo})`, opacity: logo, filter: `blur(${((1 - logo) * 14).toFixed(2)}px) drop-shadow(0 0 40px rgba(96,165,250,.5))` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 38, letterSpacing: 1, color: 'rgba(246,247,250,.7)', opacity: k(t, C.final + 0.4, C.final + 1.0) }}>Focus on Aesthetic Value</div>
      {cta > 0 && <div style={{ position: 'absolute', left: 540, top: 1100, transform: `translate(-50%,-50%) translateZ(${40 * (1 - cta)}px) scale(${(0.86 + 0.14 * cta) * (1 - 0.035 * press)})`, opacity: cta }}>
        <Glass t={t} sweepAt={C.foav + 0.2} r={999} style={{ boxShadow: `inset 0 1px 0 rgba(255,255,255,.5), 0 2px 6px rgba(0,0,0,.2), 0 20px 50px rgba(0,0,0,.3), 0 0 ${60 + 50 * press}px rgba(96,165,250,.55)` }}>
          <div style={{ padding: '30px 58px', fontFamily: FONT, fontWeight: 700, fontSize: 52, letterSpacing: -1.2, color: '#fff', whiteSpace: 'nowrap' }}>Website checken lassen →</div>
        </Glass>
      </div>}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, letterSpacing: -3, color: COL.white, opacity: cta, transform: `translateY(${(1 - cta) * 30}px)`, filter: `blur(${((1 - cta) * 8).toFixed(2)}px)` }}>foav.de</div>
      <MacCursor x={mix(860, 640, cp)} y={mix(1500, 1110, cp)} o={win(t, C.finalClick - 0.95, 47, 0.3, 0.3)} t={t} clicks={[C.finalClick]} scale={1.5} />
    </Stage>
  );
};

// ---------- Animiertes SVG-Film-Grain ----------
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
  const speaking = (t: number) => TM.lines.some(([a, b]) => t >= (a as number) - 0.12 && t <= (b as number) + 0.18);
  return (
    <>
      <Sequence from={Math.round(AO * fps)}><Audio src={staticFile('voiceover_webseiten.mp3')} volume={1} /></Sequence>
      <Audio src={staticFile('music_webseiten.mp3')} volume={(f) => { const t = f / fps - AO; return speaking(t) ? 0.16 : 0.3; }} />
      {(SFX as [string, number, number][]).map(([n, at, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(3.6 * fps)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * 0.55} /></Sequence>
      ))}
    </>
  );
};

// ---------- Ganzes Video ----------
export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS - AO;
  return (
    <AbsoluteFill style={{ background: COL.ink, overflow: 'hidden' }}>
      <style>{`@font-face{font-family:Geist;src:url(${staticFile('geist-latin.woff2')}) format('woff2');font-weight:100 900}@font-face{font-family:InstrumentSerif;font-style:italic;src:url(${staticFile('instrument-serif-italic.woff2')}) format('woff2')}`}</style>
      <Aurora t={t} />
      <Act1 t={t} frame={frame} />
      <Act2 t={t} frame={frame} />
      <Act3 t={t} frame={frame} />
      <Act4 t={t} frame={frame} />
      <AbsoluteFill>{BEATS.map((b, i) => <KT key={i} t={t} b={b} />)}</AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 48%, transparent 52%, rgba(0,0,0,.5) 100%)', pointerEvents: 'none' }} />
      <Grain frame={frame} />
      <Sound />
    </AbsoluteFill>
  );
};
