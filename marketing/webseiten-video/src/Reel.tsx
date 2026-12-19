import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import TM from './timing.json';
import SFX from './sfx.json';

// ---------- Grundlagen ----------
const C = TM.cue;
const COL = { ink: '#0B0D12', white: '#F6F7FA', cobalt: '#2563EB', ice: '#60A5FA', red: '#EF4444', green: '#10B981' };
const EZ = Easing.bezier(0.22, 1, 0.36, 1);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const k = (t: number, a: number, b: number) => EZ(lin(t, a, b));
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.35) => k(t, a, a + fi) * (1 - k(t, b - fo, b));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const back = (x: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps - TM.AO; };
const FONT = 'Geist, Inter, system-ui, sans-serif';

// Szenenfenster (Sprachzeit)
const S = { hook: [0, 7.45], f1: [7.4, 13.62], f2: [13.6, 20.78], mob: [20.72, 26.62], fix: [26.6, 35.98], refs: [35.96, 41.38], fin: [41.36, 99] };

// ---------- Kinetische Typografie ----------
type KTP = { t: number; at: number; out?: number; text: string; size: number; y: number; weight?: number; color?: string; hl?: string[]; hlColor?: string; stagger?: number; lh?: number; align?: 'center' | 'left' };
const KT: React.FC<KTP> = ({ t, at, out = 999, text, size, y, weight = 700, color = COL.white, hl = [], hlColor, stagger = 0.065, lh = 1.04 }) => {
  const words = text.split(' ');
  const q = k(t, out, out + 0.35);
  if (t < at - 0.05 || q >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: -size * 0.035, color }}>
      {words.map((w, i) => {
        if (w === '|') return <br key={i} />;
        const p = k(t, at + i * stagger, at + i * stagger + 0.6);
        const isHl = hl.includes(w.replace(/[.,:!?]/g, ''));
        const st: React.CSSProperties = {
          display: 'inline-block', marginRight: size * 0.24, opacity: cl(p * 1.6) * (1 - q),
          transform: `translateY(${(1 - p) * size * 0.5 - q * 24}px) scale(${0.94 + 0.06 * p})`,
          filter: `blur(${(1 - p) * 14 + q * 10}px)`,
        };
        if (isHl) Object.assign(st, hlColor ? { color: hlColor } : { background: `linear-gradient(95deg, ${COL.ice}, ${COL.cobalt})`, WebkitBackgroundClip: 'text', color: 'transparent' });
        return <span key={i} style={st}>{w}</span>;
      })}
    </div>
  );
};

// Kleines Schild (Pill)
const Pill: React.FC<{ t: number; at: number; out?: number; x: number; y: number; tone: 'red' | 'green' | 'glass' | 'dark'; children: React.ReactNode; size?: number; center?: boolean }> = ({ t, at, out = 999, x, y, tone, children, size = 34, center }) => {
  const p = k(t, at, at + 0.45), q = k(t, out, out + 0.3);
  if (p <= 0 || q >= 1) return null;
  const bg = tone === 'red' ? 'rgba(239,68,68,.16)' : tone === 'green' ? 'rgba(16,185,129,.92)' : tone === 'dark' ? 'rgba(11,13,18,.82)' : 'rgba(255,255,255,.12)';
  const bd = tone === 'red' ? 'rgba(239,68,68,.75)' : tone === 'green' ? 'rgba(110,231,183,.9)' : 'rgba(255,255,255,.35)';
  const dot = tone === 'red' ? COL.red : tone === 'green' ? '#047857' : COL.ice;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, 0) scale(${0.6 + 0.4 * back(p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: cl(p * 2) * (1 - q),
      display: 'flex', alignItems: 'center', gap: 14, padding: `${size * 0.42}px ${size * 0.8}px ${size * 0.42}px ${size * 0.5}px`, borderRadius: 999, background: bg, border: `2px solid ${bd}`,
      backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', boxShadow: `0 18px 50px rgba(0,0,0,.28), 0 0 34px ${tone === 'red' ? 'rgba(239,68,68,.35)' : tone === 'green' ? 'rgba(16,185,129,.35)' : 'rgba(96,165,250,.25)'}`,
      fontFamily: FONT, fontWeight: 600, fontSize: size, letterSpacing: -0.5, color: '#fff', whiteSpace: 'nowrap' }}>
      <span style={{ width: size * 0.95, height: size * 0.95, borderRadius: '50%', background: dot, display: 'grid', placeItems: 'center', color: '#fff', fontSize: size * 0.6, fontWeight: 800 }}>
        {tone === 'red' ? '✕' : tone === 'green' ? '✓' : '•'}
      </span>
      {children}
    </div>
  );
};

// Mauszeiger mit Klick-Ring
const Cursor: React.FC<{ x: number; y: number; o: number; click?: number; t: number; color?: string; scale?: number }> = ({ x, y, o, click = -9, t, color = COL.red, scale = 1 }) => {
  const press = lin(t, click, click + 0.07) * (1 - lin(t, click + 0.09, click + 0.22));
  const ring = lin(t, click, click + 0.55);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, pointerEvents: 'none' }}>
      {ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: -60 * scale, top: -60 * scale, width: 120 * scale, height: 120 * scale, borderRadius: '50%', border: `${4 * scale}px solid ${color}`, opacity: 1 - ring, transform: `scale(${0.3 + 1.4 * EZ(ring)})`, boxShadow: `0 0 30px ${color}` }} />}
      <svg width={46 * scale} height={58 * scale} viewBox="0 0 46 58" style={{ transform: `scale(${1 - 0.18 * press})`, transformOrigin: '0 0', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.35))' }}>
        <path d="M3 3 L3 46 L14 35 L22 54 L30 50 L22 32 L38 32 Z" fill={color} stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------- Die schwache Demo-Website (fiktives „Bistro Lindner“) ----------
const NAV = ['Home', 'Über uns', 'Infos', 'Galerie', 'Kontakt'];
const navX = (i: number) => 760 + i * 100 + 50; // Mitte jedes Menüpunkts (Seitenkoordinaten)
const TXT = 'Seit vielen Jahren steht unser Haus für Gastlichkeit, Herzlichkeit und eine Küche, die mit Liebe zubereitet wird. Wir legen großen Wert auf frische Zutaten und eine angenehme Atmosphäre, in der Sie sich rundum wohlfühlen können. Ob ein schneller Mittag, ein gemütlicher Abend mit Freunden oder eine Feier im kleinen Kreis – bei uns sind Sie jederzeit herzlich willkommen. Unser engagiertes Team freut sich darauf, Sie verwöhnen zu dürfen. ';
const INFO = 'Unsere Öffnungszeiten entnehmen Sie bitte dem folgenden Abschnitt bzw. den Aushängen vor Ort. Montag bis Freitag sind wir in der Regel ab dem späten Vormittag für Sie da, am Wochenende gelten gesonderte Zeiten, an Feiertagen kann es zu Abweichungen kommen. Zu unseren Leistungen gehören neben dem regulären Restaurantbetrieb auch Catering, Feiern und Veranstaltungen auf Anfrage. Für Reservierungen und Anfragen nutzen Sie bitte unser Kontaktformular auf der Kontaktseite oder schreiben Sie uns eine E-Mail. Bitte beachten Sie, dass Anfragen ggf. nicht sofort bearbeitet werden können. ';

const BadDesktop: React.FC<{ t: number; scroll: number; children?: React.ReactNode }> = ({ t, scroll, children }) => (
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
      <div style={{ position: 'absolute', left: 60, top: 1790, fontFamily: FONT, fontSize: 12, color: '#7a8fb0', textDecoration: 'underline' }}>Speisekarte (PDF, 3,1 MB)</div>
      {[0, 1, 2].map(i => <div key={i} style={{ position: 'absolute', left: 60 + i * 395, top: 1850, width: 370, height: 260, background: '#eceef1' }} />)}
      <div style={{ position: 'absolute', left: 60, top: 2160, fontFamily: FONT, fontSize: 13, color: '#b0b6bd' }}>© Bistro Lindner · Impressum · Datenschutz</div>
      {children}
    </div>
  </div>
);

const Cookie: React.FC<{ p: number }> = ({ p }) => p <= 0 ? null : (
  <div style={{ position: 'absolute', inset: 0, background: `rgba(20,24,30,${0.35 * p})` }}>
    <div style={{ position: 'absolute', left: 340, top: 210, width: 600, padding: '30px 34px', background: '#fff', borderRadius: 10, boxShadow: '0 20px 60px rgba(0,0,0,.3)', fontFamily: FONT, color: '#55606b', fontSize: 16, lineHeight: 1.55,
      transform: `translateY(${(1 - p) * 520}px)`, opacity: cl(p * 2) }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: '#333b44', marginBottom: 10 }}>Wir verwenden Cookies</div>
      Wir nutzen Cookies und ähnliche Technologien, um Ihnen ein optimales Nutzererlebnis zu bieten und Zugriffe zu analysieren. Weitere Informationen finden Sie in unserer Datenschutzerklärung.
      <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
        <div style={{ flex: 1, padding: '12px 0', textAlign: 'center', borderRadius: 6, background: '#eef0f3', fontWeight: 600 }}>Einstellungen</div>
        <div style={{ flex: 1, padding: '12px 0', textAlign: 'center', borderRadius: 6, background: '#8a96a3', color: '#fff', fontWeight: 600 }}>Alle akzeptieren</div>
      </div>
    </div>
  </div>
);

// Schwache Seite am Handy (halb angepasst, träge)
const BadMobile: React.FC<{ t: number }> = ({ t }) => {
  const bar = 0.6 * k(t, C.handy + 0.6, C.stall);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden', fontFamily: 'Georgia, serif', color: '#8b939c' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, height: 6, width: `${bar * 100}%`, background: COL.red, boxShadow: `0 0 14px ${COL.red}` }} />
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

// ---------- Die neue FOAV-Version (gleiches fiktives Bistro) ----------
const Stars: React.FC<{ n?: number; size?: number; fill?: string }> = ({ n = 5, size = 22, fill = '#F5B301' }) => (
  <div style={{ display: 'flex', gap: 4 }}>{Array.from({ length: n }).map((_, i) => (
    <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill={fill} /></svg>))}</div>
);

const GoodDesktop: React.FC<{ t: number }> = ({ t }) => {
  const cta = win(t, C.fix1 + 0.05, C.fix2, 0.3, 0.6);
  const speed = k(t, C.fix3 + 0.05, C.fix3 + 0.35);
  const trust = win(t, C.trust, 36, 0.3, 0.4);
  const card = (x: number, glow: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 548, width: 272, height: 214, borderRadius: 22, background: '#fff', border: '1px solid #e4e7ee', padding: 24,
      boxShadow: `0 10px 30px rgba(15,23,42,.07), 0 0 0 ${3 * glow}px rgba(16,185,129,${0.9 * glow}), 0 0 ${40 * glow}px rgba(16,185,129,${0.5 * glow})` }}>{children}</div>
  );
  const lab = { fontSize: 15, color: '#64748b', fontWeight: 500 } as React.CSSProperties;
  const val = { fontSize: 26, color: COL.ink, fontWeight: 700, marginTop: 10, letterSpacing: -0.5 } as React.CSSProperties;
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: FONT, color: COL.ink, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, height: 4, width: `${speed * 100}%`, background: COL.green, boxShadow: `0 0 16px ${COL.green}`, opacity: 1 - k(t, C.fix3 + 1.2, C.fix3 + 1.6) }} />
      <div style={{ position: 'absolute', left: 60, top: 30, fontSize: 26, fontWeight: 800, letterSpacing: -0.8 }}>Bistro Lindner</div>
      <div style={{ position: 'absolute', left: 560, top: 38, display: 'flex', gap: 40, fontSize: 17, color: '#475569', fontWeight: 500 }}><span>Speisekarte</span><span>Öffnungszeiten</span><span>Kontakt</span></div>
      <div style={{ position: 'absolute', right: 60, top: 22, padding: '14px 26px', borderRadius: 999, background: COL.cobalt, color: '#fff', fontWeight: 700, fontSize: 17 }}>Tisch reservieren</div>
      <div style={{ position: 'absolute', left: 60, top: 128, fontSize: 16, fontWeight: 600, color: COL.cobalt, letterSpacing: 0.5 }}>BISTRO · MITTAGSTISCH & ABENDKARTE</div>
      <div style={{ position: 'absolute', left: 60, top: 162, width: 590, fontSize: 64, lineHeight: 1.02, fontWeight: 800, letterSpacing: -2.6 }}>Frisch gekocht. Mittags und abends.</div>
      <div style={{ position: 'absolute', left: 60, top: 310, width: 540, fontSize: 20, lineHeight: 1.45, color: '#475569' }}>Reservieren Sie mit einem Klick – oder rufen Sie direkt an.</div>
      <div style={{ position: 'absolute', left: 60, top: 400, display: 'flex', gap: 14 }}>
        <div style={{ padding: '18px 34px', borderRadius: 999, background: COL.cobalt, color: '#fff', fontWeight: 700, fontSize: 20, transform: `scale(${1 + 0.06 * cta})`, transformOrigin: '0 50%',
          boxShadow: `0 10px 30px rgba(37,99,235,.35), 0 0 0 ${5 * cta}px rgba(16,185,129,.9), 0 0 ${60 * cta}px rgba(16,185,129,.6)` }}>Tisch reservieren</div>
        <div style={{ padding: '18px 30px', borderRadius: 999, border: '2px solid #cbd5e1', fontWeight: 600, fontSize: 20 }}>Anrufen</div>
      </div>
      <div style={{ position: 'absolute', left: 690, top: 110, width: 530, height: 400, borderRadius: 26, overflow: 'hidden' }}>
        <Img src={staticFile('bistro.jpg')} style={{ width: 530, height: 400, objectFit: 'cover', objectPosition: '50% 60%' }} />
      </div>
      {card(60, 0, <><div style={lab}>Öffnungszeiten</div><div style={val}>Mo–Sa</div><div style={{ ...val, marginTop: 2 }}>11–22 Uhr</div></>)}
      {card(352, 0, <><div style={lab}>Speisekarte</div><div style={val}>Online lesen</div><div style={{ fontSize: 15, color: '#64748b', marginTop: 8 }}>ohne PDF, ohne Zoomen</div></>)}
      {card(644, speed * (1 - k(t, C.fix3 + 1.4, C.fix3 + 2)), <><div style={lab}>Ladezeit</div><div style={{ height: 12, borderRadius: 6, background: '#e2e8f0', marginTop: 22, overflow: 'hidden' }}><div style={{ width: `${speed * 100}%`, height: '100%', background: COL.green }} /></div><div style={{ ...val, color: COL.green }}>{speed >= 0.99 ? 'Sofort da' : ' '}</div></>)}
      {card(936, trust, <><div style={lab}>Google-Bewertungen</div><div style={{ marginTop: 16 }}><Stars /></div><div style={{ fontSize: 15, color: '#64748b', marginTop: 14, lineHeight: 1.4 }}>Ihre echten Bewertungen, direkt eingebunden</div></>)}
    </div>
  );
};

const GoodMobile: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: FONT, color: COL.ink, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 24, top: 66, fontSize: 21, fontWeight: 800, letterSpacing: -0.6 }}>Bistro Lindner</div>
    <div style={{ position: 'absolute', right: 24, top: 64, width: 30, height: 3, background: COL.ink, boxShadow: `0 9px 0 ${COL.ink}, 0 18px 0 ${COL.ink}` }} />
    <div style={{ position: 'absolute', left: 24, top: 124, fontSize: 12, fontWeight: 600, color: COL.cobalt, letterSpacing: 0.4 }}>BISTRO · MITTAGSTISCH & ABENDKARTE</div>
    <div style={{ position: 'absolute', left: 24, top: 148, width: 360, fontSize: 40, lineHeight: 1.02, fontWeight: 800, letterSpacing: -1.6 }}>Frisch gekocht. Mittags und abends.</div>
    <div style={{ position: 'absolute', left: 24, right: 24, top: 262, padding: '17px 0', textAlign: 'center', borderRadius: 999, background: COL.cobalt, color: '#fff', fontWeight: 700, fontSize: 18 }}>Tisch reservieren</div>
    <div style={{ position: 'absolute', left: 24, right: 24, top: 330, padding: '15px 0', textAlign: 'center', borderRadius: 999, border: '2px solid #cbd5e1', fontWeight: 600, fontSize: 17 }}>Anrufen</div>
    <div style={{ position: 'absolute', left: 24, right: 24, top: 400, height: 210, borderRadius: 20, overflow: 'hidden' }}><Img src={staticFile('bistro.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
    <div style={{ position: 'absolute', left: 24, right: 24, top: 628, display: 'flex', gap: 12 }}>
      <div style={{ flex: 1, borderRadius: 16, border: '1px solid #e4e7ee', padding: 14 }}><div style={{ fontSize: 12, color: '#64748b' }}>Heute geöffnet</div><div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>11–22 Uhr</div></div>
      <div style={{ flex: 1, borderRadius: 16, border: '1px solid #e4e7ee', padding: 14 }}><div style={{ fontSize: 12, color: '#64748b' }}>Google</div><div style={{ marginTop: 6 }}><Stars size={15} /></div></div>
    </div>
  </div>
);

// ---------- Rahmen: Browser & Handy ----------
const Browser: React.FC<{ w: number; h: number; dark?: boolean; children: React.ReactNode; glow?: number; label?: string }> = ({ w, h, dark, children, glow = 0.6, label = 'bistro-lindner.de' }) => (
  <div style={{ position: 'relative', width: w, height: h + 46, borderRadius: 20, background: dark ? '#14171f' : '#eef1f6', overflow: 'hidden',
    boxShadow: `0 50px 120px rgba(0,0,0,.45), 0 0 0 1.5px ${dark ? 'rgba(255,255,255,.12)' : 'rgba(15,23,42,.08)'}, 0 0 ${90 * glow}px rgba(37,99,235,${0.45 * glow})` }}>
    <div style={{ height: 46, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px' }}>
      {['#ff5f57', '#febc2e', '#28c840'].map(c => <i key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c, display: 'block', opacity: 0.85 }} />)}
      <div style={{ margin: '0 auto', transform: 'translateX(-30px)', padding: '6px 70px', borderRadius: 9, background: dark ? '#20242e' : '#fff', fontFamily: FONT, fontSize: 15, color: dark ? '#9aa3b2' : '#64748b' }}>{label}</div>
    </div>
    <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden' }}>{children}</div>
  </div>
);

const Phone: React.FC<{ w: number; h: number; children: React.ReactNode; glow?: number; dark?: boolean }> = ({ w, h, children, glow = 0.6, dark = true }) => (
  <div style={{ position: 'relative', width: w, height: h, borderRadius: w * 0.14, background: dark ? '#0b0c10' : '#e9edf3', padding: 12,
    boxShadow: `0 50px 120px rgba(0,0,0,.45), 0 0 0 2px ${dark ? '#3a3f4b' : '#cfd6e0'}, 0 0 ${90 * glow}px rgba(37,99,235,${0.45 * glow})` }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.115, overflow: 'hidden', background: '#fff' }}>
      {children}
      <div style={{ position: 'absolute', left: '50%', top: 12, width: w * 0.3, height: 30, marginLeft: -w * 0.15, borderRadius: 20, background: '#000' }} />
    </div>
  </div>
);

// ---------- Hintergrund ----------
const Background: React.FC<{ t: number }> = ({ t }) => {
  const white = k(t, C.flash, C.flash + 0.25) * (1 - k(t, 35.75, 36.15));
  const fin = k(t, C.final - 0.1, C.final + 0.8);
  const blob = (x: number, y: number, r: number, c: string, a: number) => (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(circle, ${c} 0%, transparent 68%)`, opacity: a }} />
  );
  const diag = win(t, 7.4, 26.6, 0.6, 0.2);
  return (
    <AbsoluteFill style={{ background: COL.ink }}>
      <AbsoluteFill style={{ filter: 'blur(40px)' }}>
        {blob(220 + 120 * Math.sin(t * 0.37), 380 + 90 * Math.cos(t * 0.29), 620, 'rgba(37,99,235,.55)', 1 - 0.45 * diag)}
        {blob(880 + 90 * Math.cos(t * 0.31), 1500 + 120 * Math.sin(t * 0.33), 680, 'rgba(96,165,250,.38)', 1 - 0.5 * diag)}
        {blob(540 + 200 * Math.sin(t * 0.21), 1000, 520, 'rgba(37,99,235,.28)', 1)}
        {blob(540, 1000, 700, 'rgba(239,68,68,.10)', diag)}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: COL.white, opacity: white }}>
        <AbsoluteFill style={{ filter: 'blur(50px)' }}>
          {blob(540 + 160 * Math.sin(t * 0.4), 1050, 700, 'rgba(37,99,235,.30)', 1)}
          {blob(150, 300, 500, 'rgba(96,165,250,.35)', 1)}
          {blob(950, 1750, 520, 'rgba(37,99,235,.22)', 1)}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* Kobalt-Horizont im Finale */}
      <div style={{ position: 'absolute', left: -300, right: -300, top: 1500, height: 900, borderRadius: '50%', opacity: fin,
        background: 'radial-gradient(ellipse at 50% 0%, rgba(96,165,250,.95) 0%, rgba(37,99,235,.65) 18%, rgba(37,99,235,.15) 45%, transparent 70%)', filter: 'blur(10px)' }} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1535, height: 3, opacity: fin, background: 'linear-gradient(90deg, transparent, #bcd6ff, transparent)', boxShadow: '0 0 30px #60A5FA' }} />
    </AbsoluteFill>
  );
};

// ---------- Szene 1–4: Diagnose auf der Bühne ----------
const Diagnosis: React.FC<{ t: number }> = ({ t }) => {
  if (t > S.mob[1] + 0.3) return null;
  // Kamera der Browser-Bühne
  const enter = k(t, 0.0, 1.2);
  const z1 = k(t, C.f1 - 0.1, C.f1 + 0.9), z1o = k(t, C.f2 - 0.2, C.f2 + 0.6);
  const toPhone = k(t, C.handy - 0.05, C.handy + 0.85);
  const freeze = t >= C.click1 && t < C.kosten + 0.15;
  const tm = freeze ? C.click1 : t; // Bild friert ein
  let rx = mix(28, 12, enter) - 4 * z1 + 4 * z1o, ry = mix(-22, -9, enter) + 3 * Math.sin(tm * 0.5) + 6 * z1 - 6 * z1o, sc = mix(0.82, 0.98, enter) * (1 + 0.55 * z1 * (1 - z1o)), ty = mix(500, 0, enter) + 240 * z1 * (1 - z1o);
  rx = mix(rx, 8, toPhone); ry = mix(ry, -10 + 4 * Math.sin(t * 0.6), toPhone); sc = mix(sc, 1, toPhone); ty = mix(ty, 0, toPhone);
  const w = mix(960, 444, toPhone), h = mix(600, 900, toPhone), rad = mix(20, 62, toPhone);
  const out = k(t, C.flash - 0.15, C.flash + 0.05);
  // Seiten-Scroll (Fehler 2)
  const scroll = 980 * k(t, C.infoClick + 0.15, C.infoClick + 0.7) + 200 * k(t, C.infoClick + 0.7, C.cookie);
  const ck = k(t, C.cookie, C.cookie + 0.5);
  // Zeiger in Seitenkoordinaten
  const hops: [number, number, number][] = [[C.w1 - 0.25, navX(0), 46], [C.w1 + 0.35, navX(1), 46], [C.w2 - 0.1, navX(3), 46], [C.w2 + 0.4, navX(4), 46], [C.w3, navX(1), 46], [C.w3 + 0.35, navX(3), 50], [C.infoClick - 0.2, navX(2), 46]];
  let cx = 1100, cy = 700;
  if (t < C.f1) { const p = k(t, 1.2, C.click1 - 0.05); cx = mix(1150, 700, p); cy = mix(780, 330, p); }
  else if (t < C.f2) { // verloren über der Startfläche
    const p = lin(t, C.wo - 0.1, C.f2); cx = 640 + 260 * Math.sin(p * 9) * p; cy = 330 + 120 * Math.cos(p * 7) * p;
    if (t < C.wo - 0.1) { cx = 640; cy = 330; }
  } else {
    cx = navX(4); cy = 120;
    for (let i = 0; i < hops.length; i++) { const [ht, hx, hy] = hops[i]; const p = k(t, ht - 0.28, ht); if (p > 0) { const [px, py] = i ? [hops[i - 1][1], hops[i - 1][2]] : [cx, cy]; cx = mix(px, hx, p); cy = mix(py, hy, p); } }
    if (t > C.infoClick + 0.1) { cx = navX(2) + 40 * k(t, C.infoClick + 0.1, C.pdf - 0.4) + mix(0, -790, k(t, C.pdf - 0.45, C.pdf)); cy = 46 + scroll + mix(0, 1748, k(t, C.pdf - 0.45, C.pdf)) - (t > C.pdf - 0.45 ? 0 : 0); }
  }
  const curO = win(t, 1.0, C.handy, 0.3, 0.3) * (t > C.kosten && t < C.f1 - 0.1 ? 0 : 1);
  const curClick = t < C.f1 ? C.click1 : t < C.f2 ? -9 : t < C.pdf - 0.3 ? C.infoClick : C.pdf;
  // Scanlinie + roter Rahmen um den Slogan
  const scan = lin(t, C.scan, C.scan + 1.1);
  const frame = win(t, C.slogan, C.f2 - 0.1, 0.4, 0.3);
  const mob = k(t, C.handy + 0.25, C.handy + 0.65);
  const fr = freeze ? 1 - lin(t, C.click1, C.click1 + 0.5) * 0 : 0;
  return (
    <AbsoluteFill style={{ perspective: 2200, opacity: 1 - out, filter: freeze ? 'saturate(.15) contrast(1.05)' : undefined }}>
      <div style={{ position: 'absolute', left: 540, top: 1110, transform: `translate(-50%,-50%) translateY(${ty + 10 * Math.sin(tm * 1.3)}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc * (1 - 0.1 * out)})`, transformStyle: 'preserve-3d' }}>
        <div style={{ position: 'relative', width: w, height: h + 46 * (1 - toPhone), borderRadius: rad, overflow: 'hidden', background: toPhone > 0.5 ? '#0b0c10' : '#14171f', padding: 12 * toPhone,
          boxShadow: `0 60px 140px rgba(0,0,0,.55), 0 0 0 1.5px rgba(255,255,255,.14), 0 0 110px rgba(37,99,235,.35)` }}>
          {toPhone < 1 && <div style={{ height: 46 * (1 - toPhone), opacity: 1 - toPhone * 2, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', overflow: 'hidden' }}>
            {['#ff5f57', '#febc2e', '#28c840'].map(c => <i key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c, display: 'block', opacity: 0.85 }} />)}
            <div style={{ margin: '0 auto', transform: 'translateX(-30px)', padding: '6px 70px', borderRadius: 9, background: '#20242e', fontFamily: FONT, fontSize: 15, color: '#9aa3b2' }}>bistro-lindner.de</div>
          </div>}
          <div style={{ position: 'relative', width: '100%', height: toPhone > 0 ? `calc(100% - ${46 * (1 - toPhone)}px)` : h, borderRadius: 50 * toPhone, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 800, transform: `scale(${w / 1280})`, transformOrigin: '0 0', opacity: 1 - mob }}>
              <BadDesktop t={t} scroll={scroll}>
                {scan > 0 && scan < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 90 + scan * 560, height: 6, background: 'rgba(147,197,253,.9)', boxShadow: '0 0 30px 10px rgba(96,165,250,.6), 0 -80px 120px rgba(96,165,250,.18)' }} />}
                <div style={{ position: 'absolute', left: 330, top: 280, width: 620, height: 150, borderRadius: 14, border: `5px solid ${COL.red}`, opacity: frame, transform: `scale(${1.15 - 0.15 * k(t, C.slogan, C.slogan + 0.4)})`, boxShadow: `0 0 40px rgba(239,68,68,.6)` }} />
                <div style={{ position: 'absolute', left: 50, top: 1778, width: 210, height: 38, borderRadius: 8, border: `4px solid ${COL.red}`, opacity: win(t, C.pdf, C.handy, 0.25, 0.2), boxShadow: `0 0 30px rgba(239,68,68,.7)` }} />
                <Cursor x={cx} y={cy} o={curO} click={curClick} t={t} scale={1.5} />
              </BadDesktop>
              <Cookie p={ck} />
            </div>
            {mob > 0 && <div style={{ position: 'absolute', inset: 0, opacity: mob }}><div style={{ position: 'absolute', left: 0, top: 0, width: 420, height: 876, transform: `scale(${(w - 24) / 420})`, transformOrigin: '0 0' }}><BadMobile t={t} /></div></div>}
          </div>
          {toPhone > 0.6 && <div style={{ position: 'absolute', left: '50%', top: 24, width: 130, height: 34, marginLeft: -65, borderRadius: 20, background: '#000', opacity: (toPhone - 0.6) / 0.4 }} />}
        </div>
      </div>
      {/* Einfrieren: Sucher-Ecken */}
      {freeze && <AbsoluteFill>{[[150, 640, 0], [930, 640, 90], [930, 1520, 180], [150, 1520, 270]].map(([x, y, r]) => (
        <div key={r} style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, transform: `rotate(${r}deg)`, borderLeft: `6px solid ${COL.red}`, borderTop: `6px solid ${COL.red}` }} />))}</AbsoluteFill>}
    </AbsoluteFill>
  );
};

// Besucher-Punkte, die am Handy abspringen
const Drifters: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, C.handy + 0.6, C.flash - 0.1, 0.5, 0.3);
  if (a <= 0) return null;
  return (<AbsoluteFill>{Array.from({ length: 10 }).map((_, i) => {
    const ang = (i / 10) * Math.PI * 2 + 0.4, r0 = 360 + (i % 3) * 40;
    const g = k(t, C.drift + i * 0.08, C.drift + 0.5 + i * 0.08), d = k(t, C.drift + 0.4 + i * 0.08, C.drift + 1.6 + i * 0.08);
    const x = 540 + Math.cos(ang) * (r0 + 380 * d), y = 1080 + Math.sin(ang) * (r0 * 1.25 + 300 * d) + 8 * Math.sin(t * 2 + i);
    return (<div key={i} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', opacity: a * (1 - d),
      background: g > 0.5 ? '#4b5260' : COL.ice, boxShadow: g > 0.5 ? 'none' : '0 0 24px rgba(96,165,250,.8)', display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.3 * d})` }}>
      <svg width="30" height="30" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#fff" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="#fff" /></svg></div>);
  })}</AbsoluteFill>);
};

// ---------- Szene 5–6: Umbau + Live-Fixes ----------
const Rebuild: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.flash - 0.1 || t > S.fix[1] + 0.3) return null;
  const out = k(t, 35.7, 36.05);
  // Blöcke ziehen sich auseinander und rasten im Raster ein
  const blocks = [
    { f: [430, 760, 300, 140, -14], to: [100, 640, 430, 300] }, { f: [660, 900, 260, 90, 10], to: [560, 640, 420, 300] },
    { f: [380, 1180, 320, 200, 7], to: [100, 960, 270, 214] }, { f: [700, 1240, 220, 160, -9], to: [396, 960, 270, 214] },
    { f: [520, 1420, 280, 110, 4], to: [692, 960, 290, 214] },
  ];
  const asm = k(t, C.flash + 0.05, C.flash + 0.95);
  const show = k(t, C.flash + 0.75, C.flash + 1.25);
  // Kamera auf der neuen Seite
  const split = k(t, C.fix2 - 0.1, C.fix2 + 0.7);
  const bx = mix(540, 400, split), bs = mix(0.75, 0.58, split);
  const ry = -10 + 4 * Math.sin(t * 0.45), rx = 9 + 2 * Math.sin(t * 0.37);
  const ph = k(t, C.fix2 + 0.05, C.fix2 + 0.75);
  // Zeiger
  const pts: [number, number, number][] = [[C.fix1, 190, 968], [C.fix2, 860, 1080], [C.fix3, 481, 1085], [C.trust, 650, 1085]];
  let cx = 980, cy = 1500;
  for (let i = 0; i < pts.length; i++) { const p = k(t, pts[i][0] - 0.55, pts[i][0] - 0.05); if (p > 0) { const [px, py] = i ? [pts[i - 1][1], pts[i - 1][2]] : [980, 1500]; cx = mix(px, pts[i][1], p); cy = mix(py, pts[i][2], p); } }
  const curClick = t < C.fix2 - 0.2 ? C.fix1 : t < C.fix3 - 0.2 ? C.fix2 : t < C.trust - 0.2 ? C.fix3 : C.trust;
  return (
    <AbsoluteFill style={{ perspective: 2400, opacity: 1 - out }}>
      {asm < 1 && blocks.map((b, i) => {
        const p = k(t, C.flash + 0.05 + i * 0.05, C.flash + 0.85 + i * 0.05), burst = Math.sin(Math.PI * p) * 90;
        const [fx, fy, fw, fh, fr] = b.f, [tx, ty, tw, th] = b.to;
        return <div key={i} style={{ position: 'absolute', left: mix(fx - fw / 2, tx, p) + (i % 2 ? burst : -burst), top: mix(fy - fh / 2, ty, p), width: mix(fw, tw, p), height: mix(fh, th, p), borderRadius: mix(6, 22, p),
          transform: `rotate(${fr * (1 - p)}deg)`, background: p > 0.6 ? '#fff' : '#d5dae2', border: `2px solid rgba(37,99,235,${0.6 * p})`, boxShadow: `0 20px 60px rgba(37,99,235,${0.25 * p})`, opacity: 1 - show }} />;
      })}
      {show > 0 && <div style={{ position: 'absolute', left: bx, top: 920, transform: `translate(-50%,-50%) rotateX(${rx}deg) rotateY(${ry}deg) scale(${bs * (0.92 + 0.08 * show)})`, opacity: show }}>
        <Browser w={1280} h={800} glow={0.8} label="bistro-lindner.de"><GoodDesktop t={t} /></Browser>
      </div>}
      {ph > 0 && <div style={{ position: 'absolute', left: 850, top: 1010, transform: `translate(-50%,-50%) rotateY(${-16 + 4 * Math.sin(t * 0.5)}deg) rotateX(6deg) translateY(${(1 - ph) * 500}px) scale(${0.62 * (0.9 + 0.1 * ph)})`, opacity: ph }}>
        <Phone w={420} h={880} glow={0.9}><GoodMobile /></Phone>
      </div>}
      {/* Sync-Linie zwischen Handy und Desktop */}
      {ph > 0 && <div style={{ position: 'absolute', left: 640, top: 1000, width: 110 * ph, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${COL.ice}, ${COL.green})`, boxShadow: `0 0 20px ${COL.green}`, opacity: win(t, C.fix2 + 0.4, C.fix3 + 0.6, 0.3, 0.4) }} />}
      <Cursor x={cx} y={cy} o={win(t, C.fix1 - 0.8, 35.6, 0.3, 0.3)} click={curClick} t={t} color={COL.ink} scale={1.2} />
      <Pill t={t} at={C.fix1 + 0.05} x={90} y={1460} tone="green" size={32}>Klares Angebot · CTA sofort sichtbar</Pill>
      <Pill t={t} at={C.fix2 + 0.05} x={90} y={1560} tone="green" size={32}>Mobile-First · Handy & Desktop synchron</Pill>
      <Pill t={t} at={C.fix3 + 0.05} x={90} y={1660} tone="green" size={32}>Vertrauen & Speed · lädt sofort</Pill>
    </AbsoluteFill>
  );
};

// ---------- Szene 7: Referenzen-Fächer ----------
const REFS = [
  { img: 'ref-1.jpg', label: 'Ferienvilla · Buchungsseite', url: 'villa-scogliera' },
  { img: 'ref-2.jpg', label: 'Getränkemarke · Online-Shop', url: 'spiruli' },
  { img: 'ref-3.jpg', label: 'Agentur · foav.de', url: 'foav.de' },
];
const Refs: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S.refs[0], S.refs[1], 0.3, 0.35);
  if (a <= 0) return null;
  const ins = [C.gastro, C.studio, C.dienst];
  const spin = lin(t, C.refs, S.refs[1]);
  return (
    <AbsoluteFill style={{ perspective: 2000, opacity: a }}>
      {[0, 1, 2].map(i => {
        const p = k(t, ins[i] - 0.05, ins[i] + 0.75), nx = i < 2 ? k(t, ins[i + 1], ins[i + 1] + 0.6) : 0;
        const X = [470, 610, 500][i], Y = [790, 1105, 1420][i], RZ = [-5, 4, -3][i];
        const x = X + (1 - p) * (i % 2 ? 700 : -700) + 6 * Math.sin(t * 0.9 + i), y = Y + 8 * Math.sin(t * 1.2 + i * 2) - 14 * spin;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotateY(${(1 - p) * (i % 2 ? -50 : 50) + (i % 2 ? -8 : 8)}deg) rotateZ(${RZ * p}deg) scale(${0.52 * (1 - 0.04 * nx)})`, filter: `blur(${2.5 * nx}px) brightness(${1 - 0.18 * nx})`, opacity: cl(p * 2) }}>
            <Browser w={1200} h={780} dark glow={1 - 0.6 * nx} label={REFS[i].url}><Img src={staticFile(REFS[i].img)} style={{ width: 1200, height: 780, objectFit: 'cover', objectPosition: 'top' }} /></Browser>
            <div style={{ position: 'absolute', [i % 2 ? 'left' : 'right']: -30, top: -52, padding: '20px 40px', borderRadius: 999, background: 'rgba(11,13,18,.78)', border: '2px solid rgba(147,197,253,.55)', backdropFilter: 'blur(18px)', fontFamily: FONT, fontWeight: 600, fontSize: 52, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 0 40px rgba(37,99,235,.45)' }}>{REFS[i].label}</div>
          </div>
        );
      })}
      {[['Gastro', C.gastro, 200], ['Studio', C.studio, 540], ['Dienstleistung', C.dienst, 880]].map(([w, at, x]) => (
        <Pill key={w as string} t={t} at={at as number} out={C.anfragen - 0.3} x={x as number} y={1740} tone="glass" size={36} center>{w}</Pill>
      ))}
    </AbsoluteFill>
  );
};

// ---------- Szene 8: Finale ----------
const Final: React.FC<{ t: number }> = ({ t }) => {
  const p = k(t, C.final, C.final + 0.9);
  if (p <= 0) return null;
  const pill = k(t, C.final + 0.6, C.final + 1.2), url = k(t, C.foav - 0.1, C.foav + 0.4);
  const ring = lin(t, C.finalClick, C.finalClick + 0.9);
  const cp = k(t, C.finalClick - 0.9, C.finalClick - 0.05);
  return (
    <AbsoluteFill>
      <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: 540, top: 700, width: 640, transform: `translate(-50%,-50%) scale(${1.25 - 0.25 * p})`, opacity: p, filter: `blur(${(1 - p) * 20}px) drop-shadow(0 0 40px rgba(96,165,250,.55))` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', fontFamily: FONT, fontWeight: 400, fontSize: 40, letterSpacing: 1, color: 'rgba(246,247,250,.75)', opacity: k(t, C.final + 0.4, C.final + 1.0) }}>Focus on Aesthetic Value</div>
      <div style={{ position: 'absolute', left: 540, top: 1010, transform: `translate(-50%,0) scale(${(0.7 + 0.3 * back(pill)) * (1 - 0.04 * Math.sin(Math.PI * lin(t, C.finalClick, C.finalClick + 0.2)))})`, opacity: pill,
        padding: '30px 56px', borderRadius: 999, background: COL.white, color: COL.ink, fontFamily: FONT, fontWeight: 700, fontSize: 50, letterSpacing: -1, whiteSpace: 'nowrap',
        boxShadow: `0 20px 60px rgba(37,99,235,.45), 0 0 ${40 + 60 * (ring > 0 && ring < 1 ? 1 - ring : 0)}px rgba(96,165,250,.8)` }}>Website checken lassen →</div>
      {ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: 540 - 300, top: 1070 - 300, width: 600, height: 600, borderRadius: '50%', border: '3px solid rgba(147,197,253,.9)', opacity: 1 - ring, transform: `scale(${0.3 + 1.2 * EZ(ring)})`, boxShadow: '0 0 40px rgba(96,165,250,.8)' }} />}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 76, letterSpacing: -2, color: COL.white, opacity: url, transform: `translateY(${(1 - url) * 40}px)`, filter: `blur(${(1 - url) * 10}px)` }}>foav.de</div>
      <Cursor x={mix(900, 720, cp)} y={mix(1450, 1085, cp)} o={win(t, C.finalClick - 1.0, 46, 0.3, 0.3)} click={C.finalClick} t={t} color={COL.white} scale={1.3} />
    </AbsoluteFill>
  );
};

// ---------- Überschriften je Szene ----------
const Headlines: React.FC<{ t: number }> = ({ t }) => {
  const white = t > C.flash && t < 35.95;
  const ink = white ? COL.ink : COL.white;
  return (
    <AbsoluteFill>
      <KT t={t} at={0.1} out={C.click1 - 0.05} text="Diese Website sieht eigentlich okay aus." size={88} y={250} />
      <KT t={t} at={C.kosten} out={C.f1 - 0.3} text="Und genau das kostet sie Kunden." size={92} y={250} hl={['Kunden']} hlColor={COL.red} />
      <Pill t={t} at={C.f1} out={C.f2 - 0.3} x={540} y={170} tone="red" size={34} center>Fehler 1 · Die ersten 3 Sekunden</Pill>
      <KT t={t} at={C.f1text} out={C.f2 - 0.3} text="Was bietest du an? | Wo klickt man?" size={84} y={280} />
      <Pill t={t} at={C.badge1} out={C.f2 - 0.3} x={540} y={1530} tone="dark" size={36} center>Kein klares Angebot · Kein Button sichtbar</Pill>
      <Pill t={t} at={C.f2} out={C.handy - 0.3} x={540} y={170} tone="red" size={34} center>Fehler 2 · Versteckte Infos</Pill>
      {[['Öffnungszeiten?', C.w1, 80], ['Leistungen?', C.w2, 400], ['Kontakt?', C.w3, 690]].map(([w, at, x]) => (
        <Pill key={w as string} t={t} at={at as number} out={C.versteckt - 0.25} x={x as number} y={300} tone="glass" size={34}>{w}</Pill>))}
      <KT t={t} at={C.versteckt} out={C.handy - 0.3} text="Zu viele Klicks. | Zu viel Text." size={84} y={280} />
      <Pill t={t} at={C.pin1} out={C.handy - 0.3} x={70} y={1530} tone="red" size={34}>3 Klicks zu viel</Pill>
      <Pill t={t} at={C.pin2} out={C.handy - 0.3} x={460} y={1630} tone="red" size={34}>Popup blockiert den Blick</Pill>
      <Pill t={t} at={C.handy + 0.1} out={C.flash - 0.2} x={540} y={170} tone="red" size={34} center>Fehler 3 · Am Handy</Pill>
      <KT t={t} at={C.unleserlich} out={C.flash - 0.2} text="Unleserlich. Träge. | Kein Vertrauen." size={80} y={280} hl={['Unleserlich', 'Träge', 'Vertrauen']} hlColor="#fca5a5" stagger={0.55} />
      <Pill t={t} at={C.drift + 0.2} out={C.flash - 0.2} x={540} y={1690} tone="red" size={34} center>Handy-Besucher springen ab</Pill>
      <KT t={t} at={C.umdrehen} out={C.fix1 - 0.2} text="Wir drehen das um." size={130} y={330} color={ink} hl={['um']} />
      <KT t={t} at={C.fix1} out={C.fix2 - 0.15} text="Klares Angebot ab Sekunde eins." size={80} y={240} color={ink} hl={['Sekunde', 'eins']} />
      <KT t={t} at={C.fix2} out={C.fix3 - 0.15} text="Sauber auf jedem Handy." size={86} y={240} color={ink} hl={['Handy']} />
      <KT t={t} at={C.fix3} out={C.trust - 0.15} text="Blitzschnelle Ladezeit." size={86} y={240} color={ink} hl={['Blitzschnelle']} />
      <KT t={t} at={C.trust} out={35.65} text="Ein Design, dem man sofort vertraut." size={80} y={240} color={ink} hl={['vertraut']} />
      <KT t={t} at={C.refs + 0.05} out={C.anfragen - 0.3} text="Von lokalem Studio bis starke Marke." size={86} y={250} hl={['starke', 'Marke']} />
      <KT t={t} at={C.anfragen} out={C.final - 0.1} text="Seiten, die Anfragen bringen." size={92} y={250} hl={['Anfragen']} />
      <KT t={t} at={41.57} out={99} text="Schau dir deine Seite ehrlich an." size={64} y={300} weight={600} />
    </AbsoluteFill>
  );
};

// ---------- Ton ----------
const Sound: React.FC = () => {
  const { fps } = useVideoConfig();
  const speaking = (t: number) => TM.lines.some(([a, b]) => t >= (a as number) - 0.1 && t <= (b as number) + 0.15);
  return (
    <>
      <Sequence from={Math.round(TM.AO * fps)}><Audio src={staticFile('voiceover_webseiten.mp3')} volume={1} /></Sequence>
      <Audio src={staticFile('music_webseiten.mp3')} volume={(f) => { const t = f / fps - TM.AO; const open = t > C.umdrehen; return (speaking(t) ? 0.16 : 0.26) * (open ? 1.25 : 1); }} />
      {(SFX as [string, number, number][]).map(([n, at, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)} durationInFrames={Math.round(3.2 * fps)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * 0.55} /></Sequence>
      ))}
    </>
  );
};

// ---------- Ganzes Video ----------
export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const flash = Math.max(0, 1 - Math.abs(t - C.flash - 0.03) / 0.22);
  const fz = Math.max(0, 1 - Math.abs(t - C.click1 - 0.02) / 0.12);
  const punch = [C.click1, C.f1, C.f2, C.handy, C.flash, C.refs, C.final].reduce((s, c) => s + (t >= c ? 0.035 * Math.exp(-(t - c) * 6) : 0), 0);
  return (
    <AbsoluteFill style={{ background: COL.ink, overflow: 'hidden' }}>
      <style>{`@font-face{font-family:Geist;src:url(${staticFile('geist-latin.woff2')}) format('woff2');font-weight:100 900}`}</style>
      <AbsoluteFill style={{ transform: `scale(${1 + punch})` }}>
        <Background t={t} />
        <Diagnosis t={t} />
        <Drifters t={t} />
        <Rebuild t={t} />
        <Refs t={t} />
        <Final t={t} />
        <Headlines t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: flash * 0.95 + fz * 0.5, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.45) 100%)', opacity: t > C.flash && t < 35.95 ? 0.25 : 1 }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, backgroundPosition: `${(f * 37) % 512}px ${(f * 61) % 512}px`, opacity: 0.045, mixBlendMode: 'overlay' }} />
      <Sound />
    </AbsoluteFill>
  );
};
