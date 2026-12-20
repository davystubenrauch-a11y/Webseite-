// FOAV Video 01 „Der 15.000-€-Reality-Check“ – nach marketing/pipeline/MASTER-PROMPT.md und BRIEF_INPUT (exports/2026-12-20_website-kontrast).
// Farben: nur die FOAV-Tokens (design/tokens.css). Farbe kommt allein aus der gezeigten Website (Villa Scogliera, FOAV-Beispielseite) und den Geräte-Plates.
// Texte liegen in der STRICT-Safe-Zone: y 288–1248, x 120–888; in y 840–1260 rechts nur bis x 780. Kein KI-Hinweis im Bild.
// Schnitte liegen auf dem Beat (100 BPM, 36 Bilder): 1,8 / 4,2 / 8,4 / 11,4 / 14,7 s.
import React from 'react';
import { AbsoluteFill, Audio, Easing, getInputProps, Img, interpolateColors, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';

export const DUR_FRAMES = 1080;                      // 18 s
const T = { loop: 108, hero: 252, mob: 504, bill: 684, cta: 882 };
const COL = { studio: '#FAFAFA', surface: '#F3F3F5', muted: '#6E6E73', graphite: '#141416', obsidian: '#0A0B0E', onDark: '#F4F5F7', line: '#E5E5E7' };
const SZ = { t: 288, b: 1248, l: 120, r: 888 };
const FONT = 'Geist, system-ui, sans-serif';
const EZ = Easing.bezier(0.16, 1, 0.3, 1);           // laut Brief, ohne Nachfedern
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const k = (f: number, a: number, b: number) => EZ(lin(f, a, b));
const inQ = (f: number, a: number, b: number) => Easing.in(Easing.cubic)(lin(f, a, b));

// Zeile, Wort für Wort aus der Maske (translateY 110 % → 0)
const Line: React.FC<{ f: number; at: number; text: string; size: number; color: string; weight?: number; align?: 'left' | 'center'; step?: number }> = ({ f, at, text, size, color, weight = 700, align = 'center', step = 2 }) => (
  <div style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.04em', color, textAlign: align, marginLeft: align === 'left' ? -size * 0.11 : 0 }}>
    {text.split(' ').map((w, i) => w === '|' ? <br key={i} /> : (
      <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: `0 ${size * 0.11}px ${size * 0.18}px`, marginBottom: -size * 0.18 }}>
        <span style={{ display: 'inline-block', transform: `translateY(${(1 - k(f, at + i * step, at + i * step + 26)) * 112}%)` }}>{w}</span>
      </span>
    ))}
  </div>
);

// Überladene Standard-Website (erfunden, entsättigt), Bühne für den Hook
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

// ---------- Szene 1 (0–1,8 s): Hook auf Obsidian. Standard-Website schräg im Raum, Push-In, bei 1,6 s Wisch ins Dunkle ----------
const WORDS: [string, number][][] = [[['Eine', 0], ['Website', 9]], [['für', 18], ['bis', 27], ['zu', 36]], [['15.000\u00a0€.', 48]]];
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const push = 1 + 0.18 * k(f, 0, 96);
  const w = inQ(f, 96, 108);                           // Whip-Out
  return (
    <AbsoluteFill style={{ background: COL.obsidian }}>
      <svg width="0" height="0" style={{ position: 'absolute' }}><filter id="whip" x="-50%" width="200%"><feGaussianBlur stdDeviation={`${(w * 110).toFixed(1)} 0`} /></filter></svg>
      <AbsoluteFill style={{ overflow: 'hidden', filter: w > 0 ? 'url(#whip)' : undefined, transform: `translateX(${-w * 1900}px)` }}>
        <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: '50% 42%' }}>
          <div style={{ position: 'absolute', left: 0, top: 170, width: 1080, height: 1500, transformOrigin: '50% 46%', transform: `scale(${push}) rotateX(16deg) rotateY(-24deg) rotateZ(6deg)` }}>
            <Clutter />
          </div>
        </AbsoluteFill>
        <Grain frame={f} opacity={0.5} />
        <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 36%, rgba(10,11,14,.74) 0%, rgba(10,11,14,.5) 60%, rgba(10,11,14,.86) 100%)` }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: SZ.l, width: SZ.r - SZ.l, top: 478, textAlign: 'center', fontFamily: FONT, color: COL.onDark, letterSpacing: '-0.04em', fontWeight: 700,
        textShadow: '0 2px 34px rgba(10,11,14,.95)', transform: `translateX(${-w * 1500}px)`, opacity: 1 - w * w, filter: w > 0 ? 'url(#whip)' : undefined }}>
        {WORDS.map((row, r) => (
          <div key={r} style={{ fontSize: r === 2 ? 150 : 84, lineHeight: r === 2 ? 1.02 : 1.1 }}>
            {row.map(([word, at]) => {
              const p = k(f, at, at + 14);
              return <span key={word} style={{ display: 'inline-block', margin: '0 0.11em', opacity: f >= at ? 1 : 0, transform: r === 2 ? `scale(${1.08 - 0.08 * p})` : `translateY(${(1 - p) * 14}px)` }}>{word}</span>;
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 2 (1,8–4,2 s): Open Loop auf Studio-White. Linie zeichnet sich von oben nach unten ----------
const LOOP_LINES: [string, number][] = [['Schau dir an,', 0], ['was du bei uns', 9], ['stattdessen', 18], ['bekommst.', 27]];
const Loop: React.FC<{ f: number }> = ({ f }) => {
  const g = f - T.loop;
  const draw = k(g, 0, 54), out = inQ(g, 128, 144);
  return (
    <AbsoluteFill style={{ background: COL.studio }}>
      <div style={{ position: 'absolute', left: 148, width: 3, top: 1140 * out, height: 1140 * (draw - out), background: COL.obsidian }} />
      <div style={{ position: 'absolute', left: 204, top: 468, opacity: 1 - out, transform: `translateY(${-out * 60}px)` }}>
        {LOOP_LINES.map(([t, at]) => <Line key={t} f={g} at={at} text={t} size={88} color={COL.obsidian} align="left" />)}
        <div style={{ marginTop: 40 }}><Line f={g} at={54} text="Und warte auf den Preis | am Ende." size={46} weight={500} color={COL.muted} align="left" step={1} /></div>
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

// ---------- Szene 3 (4,2–8,4 s): Hero-Reveal. MacBook gleitet von unten herein, auf dem Bildschirm die Villa-Scogliera-Seite ----------
const MAC = { w: 1134, h: 979, left: -27, top: 520, sx: 724, sy: 325 };   // sx/sy = Bildschirmmitte im Clip
const PHONE = { x: 540, y: 1030 };                                          // Bildschirmmitte des Handys in Szene 4
const Hero: React.FC<{ f: number }> = ({ f }) => {
  const g = f - T.hero;
  const rise = k(g, 0, 96);                            // schwere Trägheit: 1,6 s
  const zoom = 1 + 0.12 * Easing.inOut(Easing.quad)(lin(g, 20, 240));
  const z = inQ(g, 236, 258);                          // Match-Cut: in den Bildschirm hinein
  const tone = lin(g, 60, 200);                        // Studio-White → Surface-Gray (multipliziert, damit der Clip mitgeht)
  const pill = k(g, 72, 100);
  return (
    <AbsoluteFill style={{ background: COL.studio, opacity: 1 - lin(g, 252, 258) }}>
      <Clip src="clips/mac_villa.mp4" w={MAC.w} h={MAC.h} style={{ left: MAC.left, top: MAC.top, transformOrigin: `${MAC.sx}px ${MAC.sy}px`,
        transform: `translate(${(PHONE.x - MAC.left - MAC.sx) * z}px, ${(1 - rise) * 1250 + (PHONE.y - MAC.top - MAC.sy) * z}px) scale(${zoom * (1 + 2.1 * z)})`, filter: z > 0 ? `blur(${(z * 18).toFixed(2)}px)` : undefined }} />
      <AbsoluteFill style={{ background: 'rgb(248,248,250)', mixBlendMode: 'multiply', opacity: tone }} />
      <div style={{ position: 'absolute', left: SZ.l, top: 340, display: 'inline-flex', alignItems: 'center', gap: 18, padding: '20px 36px 20px 28px', borderRadius: 999, background: COL.studio,
        boxShadow: `0 0 0 2px ${COL.line}, 0 16px 36px -18px rgba(10,11,14,.26)`, fontFamily: FONT, fontWeight: 600, fontSize: 46, letterSpacing: '-0.04em', color: COL.obsidian, whiteSpace: 'nowrap',
        opacity: lin(g, 72, 82) * (1 - z), transform: `translateY(${(1 - pill) * 26}px)` }}>
        <i style={{ width: 16, height: 16, borderRadius: 8, background: COL.obsidian, flex: 'none' }} />Kein Baukasten
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 4 (8,4–11,4 s): Mobile-Proof. Handy in der Hand, die mobile Ansicht wird gescrollt ----------
const Mobile: React.FC<{ f: number }> = ({ f }) => {
  const m = f - T.mob;
  const e = k(m, 0, 30);
  const t2 = lin(m, 108, 122);
  return (
    <AbsoluteFill style={{ background: COL.surface }}>
      <OffthreadVideo src={staticFile('clips/hand_villa.mp4')} muted style={{ position: 'absolute', left: 0, top: 33, width: 1080, height: 1934, transformOrigin: `${PHONE.x}px ${PHONE.y - 33}px`,
        transform: `scale(${1.5 - 0.5 * e + 0.02 * lin(m, 0, 180)})`, filter: e < 1 ? `blur(${((1 - e) * 16).toFixed(2)}px)` : undefined }} />
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(243,243,245,.94) 0, rgba(243,243,245,.9) 420px, rgba(243,243,245,0) 560px)' }} />
      <div style={{ position: 'absolute', left: SZ.l, width: SZ.r - SZ.l, top: 306 }}>
        <Line f={m} at={36} text="In 7 Tagen live." size={84} color={interpolateColors(t2, [0, 1], [COL.obsidian, COL.muted])} />
        <div style={{ marginTop: 14 }}><Line f={m} at={108} text="Ohne monatliches Hosting-Abo." size={47} weight={600} color={COL.obsidian} step={1} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 5 (11,4–14,7 s): Die Rechnung. Karte auf Obsidian ----------
const Strike: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>{children}
    <i style={{ position: 'absolute', left: '-2%', top: '54%', height: '0.06em', minHeight: 3, width: `${104 * p}%`, background: COL.muted, borderRadius: 2 }} />
  </span>
);
const Bill: React.FC<{ f: number }> = ({ f }) => {
  const b = f - T.bill;
  const card = k(b, 0, 34), price = k(b, 90, 112), host = k(b, 126, 150);
  const lab: React.CSSProperties = { fontSize: 30, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' };
  return (
    <AbsoluteFill style={{ background: COL.obsidian }}>
      <div style={{ position: 'absolute', left: SZ.l, width: SZ.r - SZ.l, top: 420, padding: '50px 54px 54px', boxSizing: 'border-box', borderRadius: 40, background: COL.graphite,
        boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.10), 0 60px 120px -40px rgba(0,0,0,.8)', fontFamily: FONT, letterSpacing: '-0.04em',
        opacity: lin(b, 0, 10), transform: `translateY(${(1 - card) * 70}px) scale(${1 + 0.025 * lin(b, 0, 198)})`, transformOrigin: '50% 50%' }}>
        <div style={{ color: COL.muted, opacity: 1 - 0.22 * lin(b, 60, 80) }}>
          <div style={lab}>Agentur</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.08, marginTop: 14 }}><Strike p={k(b, 42, 64)}>bis zu 15.000&nbsp;€</Strike></div>
          <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.2, marginTop: 6 }}><Strike p={k(b, 50, 70)}>+ Monatsgebühr</Strike></div>
        </div>
        <div style={{ height: 2, background: 'rgba(255,255,255,.10)', margin: '44px 0 42px' }} />
        <div style={{ color: COL.onDark }}>
          <div style={{ ...lab, opacity: lin(b, 72, 80) }}>FOAV</div>
          <div style={{ fontSize: 118, fontWeight: 700, lineHeight: 1.04, marginTop: 12, opacity: lin(b, 90, 94), transform: `translateY(${(1 - price) * 34}px)` }}>ab 399&nbsp;€</div>
          <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.2, marginTop: 12, opacity: lin(b, 126, 134), transform: `translateY(${(1 - host) * 20}px)` }}>0&nbsp;€ Hosting/Monat</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 6 (14,7–18 s): CTA auf Studio-White. Logo, ein Button, eine Zeile ----------
const Cta: React.FC<{ f: number }> = ({ f }) => {
  const c = f - T.cta;
  const logo = k(c, 0, 30), btn = k(c, 36, 62), ring = lin(c, 90, 126);
  return (
    <AbsoluteFill style={{ background: COL.studio }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.03 * lin(c, 0, 198)})`, transformOrigin: '50% 42%' }}>
        <Img src={staticFile('foav-logo-dark.svg')} style={{ position: 'absolute', left: 540, top: 640, width: 430, transform: `translate(-50%,-50%) scale(${1.05 - 0.05 * logo})`, filter: logo < 1 ? `blur(${((1 - logo) * 7).toFixed(2)}px)` : undefined }} />
        <div style={{ position: 'absolute', left: 540, top: 816, transform: `translate(-50%,-50%) translateY(${(1 - btn) * 30}px)`, opacity: lin(c, 36, 44),
          padding: '26px 74px', borderRadius: 999, background: COL.obsidian, color: COL.onDark, fontFamily: FONT, fontWeight: 600, fontSize: 56, letterSpacing: '-0.04em', whiteSpace: 'nowrap',
          boxShadow: `0 0 0 ${26 * ring}px rgba(10,11,14,${0.10 * (1 - ring)}), 0 24px 44px -22px rgba(10,11,14,.5)` }}>foav.de</div>
        <div style={{ position: 'absolute', left: SZ.l, width: SZ.r - SZ.l, top: 912 }}><Line f={c} at={72} text="Festpreis vorab. | Antwort in 24 h." size={44} weight={500} color={COL.muted} step={1} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.04 }) => (
  <AbsoluteFill style={{ opacity, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
    <svg width="1080" height="1920">
      <filter id={`g${frame % 24}${opacity > 0.1 ? 'h' : ''}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="1080" height="1920" filter={`url(#g${frame % 24}${opacity > 0.1 ? 'h' : ''})`} />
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
      {/* Sequenzen, damit jedes Video bei seinem Schnitt mit Bild 0 beginnt. Der Hero liegt 6 Bilder über dem Handy (Match-Cut). */}
      <Sequence from={0} durationInFrames={T.loop}><Hook f={f} /></Sequence>
      <Sequence from={T.loop} durationInFrames={T.hero - T.loop}><Loop f={f} /></Sequence>
      <Sequence from={T.mob} durationInFrames={T.bill - T.mob}><Mobile f={f} /></Sequence>
      <Sequence from={T.hero} durationInFrames={T.mob - T.hero + 6}><Hero f={f} /></Sequence>
      <Sequence from={T.bill} durationInFrames={T.cta - T.bill}><Bill f={f} /></Sequence>
      <Sequence from={T.cta}><Cta f={f} /></Sequence>
      <Grain frame={f} />
      <Audio src={staticFile('audio.mp3')} />
      <SafeZoneOverlay visible={getInputProps().debug === true} />
    </AbsoluteFill>
  );
};

// Titelbild: Hook-Zeile + Hero-Motiv, alles im 3:4-Raster (y 240–1680) und im 1:1-Kern (y 420–1500)
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: COL.studio, overflow: 'hidden' }}>
    <FontFace />
    <div style={{ position: 'absolute', left: 90, right: 90, top: 440, fontFamily: FONT, fontWeight: 700, letterSpacing: '-0.04em', color: COL.obsidian, textAlign: 'center' }}>
      <div style={{ fontSize: 76, lineHeight: 1.1 }}>Eine Website für bis zu</div>
      <div style={{ fontSize: 172, lineHeight: 1.04 }}>15.000&nbsp;€.</div>
    </div>
    <Img src={staticFile('cover-mac.jpg')} style={{ position: 'absolute', left: -27, top: 790, width: 1134 }} />
    <Img src={staticFile('foav-logo-dark.svg')} style={{ position: 'absolute', left: 540, top: 1590, width: 220, transform: 'translateX(-50%)' }} />
  </AbsoluteFill>
);
