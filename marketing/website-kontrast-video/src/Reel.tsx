// FOAV Video 01 „Website-Kontrast“ – nach marketing/pipeline/MASTER-PROMPT.md und BRIEF_INPUT (exports/2026-12-20_website-kontrast).
// Farben: nur die FOAV-Tokens (design/tokens.css). Farbe kommt allein aus den echten Bildschirmaufnahmen (SPIRULI).
// Texte liegen in der STRICT-Safe-Zone: y 288–1248, x 120–888; in y 840–1260 rechts nur bis x 780.
import React from 'react';
import { AbsoluteFill, Audio, Easing, getInputProps, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';

const FPS = 60;
export const DUR_FRAMES = 750;                       // 12,5 s
const T = { reveal: 108, proof: 330, cut2: 410, cut3: 490, cta: 570 };   // Bild-Nummern der Schnitte (1,8 / 5,5 / 6,83 / 8,17 / 9,5 s)
const COL = { studio: '#FAFAFA', surface: '#F3F3F5', muted: '#6E6E73', graphite: '#141416', obsidian: '#0A0B0E', onDark: '#F4F5F7' };
const SZ = { t: 288, b: 1248, l: 120, r: 888 };
const FONT = 'Geist, system-ui, sans-serif';
const EZ = Easing.bezier(0.22, 1, 0.36, 1);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const k = (f: number, a: number, b: number) => EZ(lin(f, a, b));
const sp = (f: number, at: number, damping = 18, stiffness = 110) => spring({ frame: f - at, fps: FPS, config: { damping, stiffness, mass: 1 } });

// Wort für Wort aus der Maske (translateY 110 % → 0). `em` = Fokus-Wörter (100 %), der Rest 58 %.
const Line: React.FC<{ f: number; at: number; text: string; size: number; color: string; em?: string[]; hard?: boolean; weight?: number }> = ({ f, at, text, size, color, em, hard, weight = 700 }) => (
  <div style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.04, letterSpacing: '-0.03em', color, textAlign: 'center' }}>
    {text.split(' ').map((w, i) => {
      if (w === '|') return <br key={i} />;
      const p = hard ? (f >= at ? 1 : 0) : k(f, at + i * 3, at + i * 3 + 28);
      const dim = em && !em.includes(w.replace(/[.,!?]/g, '')) ? 0.58 : 1;
      return (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: `0 ${size * 0.11}px ${size * 0.16}px`, marginBottom: -size * 0.16 }}>
          <span style={{ display: 'inline-block', opacity: dim, transform: `translateY(${(1 - p) * 110}%)` }}>{w}</span>
        </span>
      );
    })}
  </div>
);

// ---------- Szene 1: Hook. Schneller Zoom-Out aus einer überladenen Standard-Website ins Dunkle ----------
const Clutter: React.FC = () => {
  const pale: React.CSSProperties = { filter: 'saturate(.3) contrast(.8) brightness(1.12)', objectFit: 'cover', width: '100%', height: '100%' };
  const box = (h: number, c = '#DEE2E6'): React.CSSProperties => ({ height: h, background: c, borderRadius: 3 });
  const txt = (n: number, w = '100%') => <div style={{ display: 'grid', gap: 7, width: w }}>{Array.from({ length: n }).map((_, i) => <div key={i} style={{ height: 8, background: '#C9CED4', width: `${92 - ((i * 37) % 30)}%` }} />)}</div>;
  return (
    <div style={{ width: 1080, height: 1500, background: '#EEF0F2', fontFamily: 'Arial, sans-serif', color: '#8A9099', overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,.6)' }}>
      <div style={{ height: 34, background: '#D5DAE0', display: 'flex', alignItems: 'center', gap: 22, padding: '0 20px', fontSize: 13 }}>
        <span>Herzlich willkommen auf unserer Homepage!</span><span style={{ marginLeft: 'auto' }}>Kontakt | Anfahrt | Impressum | Sitemap | Newsletter</span>
      </div>
      <div style={{ height: 96, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px', background: '#F6F7F8', borderBottom: '3px solid #C9CED4' }}>
        <div style={{ width: 150, height: 56, border: '2px solid #B4BAC2', display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 700 }}>IHR LOGO</div>
        {['Start', 'Über uns', 'Leistungen', 'Referenzen', 'Aktuelles', 'Team', 'Galerie', 'Karriere', 'Kontakt'].map(n => <span key={n} style={{ fontSize: 15, padding: '6px 8px', background: '#E3E6EA' }}>{n}</span>)}
      </div>
      <div style={{ height: 330, position: 'relative' }}>
        <Img src={staticFile('stock-1.jpg')} style={pale} />
        <div style={{ position: 'absolute', left: 40, top: 60, width: 520, padding: 22, background: 'rgba(255,255,255,.82)' }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: '#7B828C', lineHeight: 1.15 }}>Ihr kompetenter Partner für individuelle Lösungen seit vielen Jahren</div>
          <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>{['Mehr erfahren', 'Jetzt anfragen', 'Katalog (PDF)'].map(b => <span key={b} style={{ fontSize: 14, padding: '9px 12px', background: '#BFC5CC', color: '#fff' }}>{b}</span>)}</div>
        </div>
        <div style={{ position: 'absolute', right: 24, bottom: 16, display: 'flex', gap: 6 }}>{[0, 1, 2, 3, 4].map(i => <i key={i} style={{ width: 12, height: 12, borderRadius: 6, background: i ? '#fff' : '#9AA1AA' }} />)}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '230px 1fr 250px', gap: 18, padding: 18 }}>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div style={box(40, '#CDD2D8')} />{txt(9)}<div style={box(120)}><Img src={staticFile('stock-2.jpg')} style={pale} /></div>{txt(7)}<div style={box(54, '#D5DAE0')} />{txt(8)}
        </div>
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <div style={{ fontSize: 24, fontWeight: 700 }}>Aktuelles · Angebote · Neuigkeiten · Termine</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {[1, 2, 3, 2, 3, 1].map((n, i) => <div key={i} style={{ display: 'grid', gap: 8 }}><div style={{ height: 118 }}><Img src={staticFile(`stock-${n}.jpg`)} style={pale} /></div>{txt(4)}<span style={{ fontSize: 12, padding: '6px 8px', background: '#C9CED4', color: '#fff', justifySelf: 'start' }}>weiterlesen »</span></div>)}
          </div>
          <div style={{ ...box(70, '#E3E6EA'), display: 'grid', placeItems: 'center', fontSize: 16 }}>*** Sonderaktion *** Jetzt Newsletter abonnieren ***</div>
          {txt(10)}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}><div style={box(150)}><Img src={staticFile('stock-3.jpg')} style={pale} /></div><div>{txt(9)}</div></div>
        </div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div style={{ ...box(150, '#D9DDE2'), display: 'grid', placeItems: 'center', fontSize: 15 }}>Werbebanner</div>{txt(6)}
          <div style={{ ...box(96, '#CDD2D8'), display: 'grid', placeItems: 'center', fontSize: 14 }}>Besucherumfrage</div>{txt(8)}
          <div style={box(140)}><Img src={staticFile('stock-2.jpg')} style={pale} /></div>{txt(6)}
        </div>
      </div>
    </div>
  );
};
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const z = Easing.inOut(Easing.quad)(lin(f, 2, 44)); // Zoom-Out in 0,7 s
  const s = 2.3 * Math.pow(0.06 / 2.3, z);           // 2,3 → 0,06: exponentiell = fürs Auge gleichmäßig schnell
  const push = 1 + 0.06 * lin(f, 0, T.reveal);
  return (
    <AbsoluteFill style={{ background: COL.obsidian }}>
      <Img src={staticFile('dark.jpg')} style={{ position: 'absolute', left: 0, top: -8, width: 1080, opacity: 0.5 * k(f, 20, 70), transform: `scale(${push})` }} />
      <div style={{ position: 'absolute', left: 0, top: 210, width: 1080, height: 1500, transformOrigin: '50% 62%', transform: `scale(${s}) rotate(${-4 * z}deg)`, opacity: cl((s - 0.1) / 0.3), filter: `blur(${(z * (1 - z) * 22).toFixed(2)}px)` }}>
        <Clutter />
      </div>
      {/* Abdunklung, damit der Text ab Bild 0 lesbar ist */}
      <AbsoluteFill style={{ background: COL.obsidian, opacity: 0.6 * (1 - lin(f, 24, 44)) }} />
      <div style={{ position: 'absolute', left: SZ.l, width: SZ.r - SZ.l, top: 640, textShadow: '0 2px 30px rgba(10,11,14,.9)' }}>
        <Line f={f} at={0} hard text="Agenturen verlangen | ab 1.000 €." size={74} color={COL.onDark} em={['ab', '1000', '€']} />
      </div>
    </AbsoluteFill>
  );
};

// Geräte-Clip mit weichem Rand (kleinste Farbabweichung des Videos zur Fläche bleibt unsichtbar)
const Clip: React.FC<{ src: string; w: number; h: number; style?: React.CSSProperties }> = ({ src, w, h, style }) => {
  const m = 'linear-gradient(to right, transparent 0, #000 5%, #000 95%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 5%, #000 95%, transparent 100%)';
  return (
    <div style={{ position: 'absolute', width: w, height: h, WebkitMaskImage: m, maskImage: m, WebkitMaskComposite: 'source-in', maskComposite: 'intersect', ...style }}>
      <OffthreadVideo src={staticFile(src)} muted style={{ width: w, height: h, display: 'block' }} />
    </div>
  );
};

// ---------- Szene 2: Reveal. MacBook schwenkt ins Bild und zeigt die echte Website ----------
const Reveal: React.FC<{ f: number }> = ({ f }) => {
  const g = f - T.reveal;
  const e = sp(g, 2, 20, 70);
  const drift = lin(g, 40, 222);
  return (
    <AbsoluteFill style={{ background: COL.studio }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, perspective: 1600 }}>
        <Clip src="clips/mac_reveal.mp4" w={1134} h={978} style={{ left: -27, top: 640, transformOrigin: '50% 60%',
          transform: `translateX(${(1 - e) * 980}px) rotateY(${(1 - e) * -26}deg) rotateZ(${(1 - e) * 3}deg) scale(${0.94 + 0.06 * e + 0.035 * drift})`, filter: `blur(${((1 - e) * 10).toFixed(2)}px)` }} />
      </div>
      <div style={{ position: 'absolute', left: SZ.l, width: SZ.r - SZ.l, top: 300 }}>
        <Line f={g} at={4} text="Wir machen’s | besser." size={104} color={COL.obsidian} />
        <div style={{ marginTop: 26 }}><Line f={g} at={50} text="Festpreis. Kein Abo." size={42} weight={500} color={COL.muted} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 3: Proof-Cuts auf Surface-Gray, je Schnitt eine Pill ----------
const Pill: React.FC<{ g: number; text: string }> = ({ g, text }) => {
  const p = sp(g, 3, 14, 200);
  return (
    <div style={{ position: 'absolute', left: SZ.l, top: 316, display: 'inline-flex', alignItems: 'center', gap: 18, padding: '20px 34px 20px 28px', borderRadius: 999, background: COL.studio,
      boxShadow: '0 1px 2px rgba(10,11,14,.06), 0 14px 34px -14px rgba(10,11,14,.28), inset 0 0 0 1px rgba(10,11,14,.06)', fontFamily: FONT, fontWeight: 600, fontSize: 44, letterSpacing: '-0.03em', color: COL.obsidian,
      transform: `scale(${0.86 + 0.14 * p})`, transformOrigin: '0 50%', opacity: cl(g / 3), whiteSpace: 'nowrap' }}>
      <i style={{ width: 16, height: 16, borderRadius: 8, background: COL.obsidian, flex: 'none' }} />{text}
    </div>
  );
};
const Proof: React.FC<{ f: number }> = ({ f }) => {
  const cut = f < T.cut2 ? 0 : f < T.cut3 ? 1 : 2;
  const g = f - [T.proof, T.cut2, T.cut3][cut];
  const hit = 1 + 0.035 * (1 - k(g, 0, 22));         // kurzer Punch auf den Schnitt
  const slow = 1 + 0.02 * lin(g, 0, 80);
  return (
    <AbsoluteFill style={{ background: COL.surface }}>
      {cut === 0 && <div style={{ position: 'absolute', left: 60, top: 470, width: 960, height: 960, borderRadius: 36, overflow: 'hidden', transform: `scale(${hit * slow})`,
        boxShadow: '0 2px 6px rgba(10,11,14,.10), 0 40px 90px -30px rgba(10,11,14,.38), 0 0 0 1px rgba(10,11,14,.08)' }}>
        <OffthreadVideo src={staticFile('clips/desk_scroll.mp4')} muted style={{ position: 'absolute', left: -288, top: 0, width: 1536, height: 960 }} />
      </div>}
      {cut === 1 && <Clip src="clips/iphone_scroll.mp4" w={920} h={1392} style={{ left: 80, top: 370, transformOrigin: '50% 50%', transform: `scale(${hit * slow})` }} />}
      {cut === 2 && <Clip src="clips/mac_load.mp4" w={1134} h={978} style={{ left: -27, top: 520, transformOrigin: '50% 55%', transform: `scale(${hit * slow})` }} />}
      <Pill key={cut} g={g} text={['0 € Hosting im Monat', 'In 7 Tagen live', 'Festpreis vorab'][cut]} />
    </AbsoluteFill>
  );
};

// ---------- Szene 4: CTA. Logo und ein einziger Button ----------
const Cursor: React.FC<{ x: number; y: number; o: number; press: number }> = ({ x, y, o, press }) => o <= 0 ? null : (
  <svg width={45} height={66} viewBox="0 0 30 44" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${1 - 0.14 * press})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.5))' }}>
    <path d="M2 2 L2 33 L9.5 26 L14.5 38 L19 36 L14 24.5 L24.5 24.5 Z" fill="#F4F5F7" stroke="#0A0B0E" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
const CLICK = 100;                                   // Bild des Klicks innerhalb der Szene (11,17 s)
const Cta: React.FC<{ f: number }> = ({ f }) => {
  const g = f - T.cta;
  const logo = k(g, 0, 26), btn = sp(g, 30, 14, 170);
  const press = Math.sin(Math.PI * lin(g, CLICK, CLICK + 12));
  const cp = k(g, CLICK - 46, CLICK - 4);
  const push = 1 + 0.035 * lin(g, 0, 180);
  return (
    <AbsoluteFill style={{ background: COL.obsidian }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 40%' }}>
        <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: 540, top: 600, width: 400, transform: `translate(-50%,-50%) scale(${1.08 - 0.08 * logo})`, opacity: cl(g / 2), filter: `blur(${((1 - logo) * 8).toFixed(2)}px)` }} />
        <div style={{ position: 'absolute', left: 540, top: 800, transform: `translate(-50%,-50%) scale(${(0.8 + 0.2 * btn) * (1 - 0.05 * press)})`, opacity: cl((g - 30) / 4),
          padding: '26px 68px', borderRadius: 999, background: COL.studio, color: COL.obsidian, fontFamily: FONT, fontWeight: 600, fontSize: 54, letterSpacing: '-0.03em', whiteSpace: 'nowrap',
          boxShadow: `0 0 0 ${10 * press}px rgba(244,245,247,${0.16 * press})` }}>foav.de</div>
        <Cursor x={640 - 60 * cp} y={1010 - 190 * cp} o={cl((g - (CLICK - 50)) / 8)} press={press} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ opacity: 0.04, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
    <svg width="1080" height="1920">
      <filter id={`g${frame % 24}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="1080" height="1920" filter={`url(#g${frame % 24})`} />
    </svg>
  </AbsoluteFill>
);
const SafeZoneOverlay: React.FC<{ visible: boolean }> = ({ visible }) => !visible ? null : (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SZ.t, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: SZ.b, bottom: 0, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: 0, width: SZ.l, top: SZ.t, height: SZ.b - SZ.t, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: SZ.r, right: 0, top: SZ.t, height: SZ.b - SZ.t, background: 'rgba(255,0,0,.22)' }} />
    <div style={{ position: 'absolute', left: 780, width: SZ.r - 780, top: 840, height: SZ.b - 840, background: 'rgba(255,140,0,.3)' }} />
  </AbsoluteFill>
);
const FontFace: React.FC = () => <style>{`@font-face{font-family:Geist;src:url(${staticFile('geist-latin.woff2')}) format('woff2');font-weight:100 900}`}</style>;

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: COL.obsidian, overflow: 'hidden' }}>
      <FontFace />
      {/* Sequenzen, damit jedes Video bei seinem Schnitt mit Bild 0 beginnt */}
      <Sequence from={0} durationInFrames={T.reveal}><Hook f={f} /></Sequence>
      <Sequence from={T.reveal} durationInFrames={T.proof - T.reveal}><Reveal f={f} /></Sequence>
      <Sequence from={T.proof} durationInFrames={T.cut2 - T.proof}><Proof f={f} /></Sequence>
      <Sequence from={T.cut2} durationInFrames={T.cut3 - T.cut2}><Proof f={f} /></Sequence>
      <Sequence from={T.cut3} durationInFrames={T.cta - T.cut3}><Proof f={f} /></Sequence>
      <Sequence from={T.cta}><Cta f={f} /></Sequence>
      <Grain frame={f} />
      <Audio src={staticFile('audio.mp3')} />
      <SafeZoneOverlay visible={getInputProps().debug === true} />
    </AbsoluteFill>
  );
};

// Titelbild: Hero-Motiv + die Zeile aus dem Brief, alles im 3:4-Raster (y 240–1680) und im 1:1-Kern (y 420–1500)
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: COL.studio, overflow: 'hidden' }}>
    <FontFace />
    <div style={{ position: 'absolute', left: 90, right: 90, top: 470, fontFamily: FONT, fontWeight: 700, fontSize: 128, lineHeight: 1.02, letterSpacing: '-0.03em', color: COL.obsidian, textAlign: 'center' }}>Wir machen’s<br />besser.</div>
    <Img src={staticFile('cover-mac.jpg')} style={{ position: 'absolute', left: -27, top: 760, width: 1134 }} />
    <Img src={staticFile('foav-logo-dark.svg')} style={{ position: 'absolute', left: 540, top: 1590, width: 220, transform: 'translateX(-50%)' }} />
  </AbsoluteFill>
);
