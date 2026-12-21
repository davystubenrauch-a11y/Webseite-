// FOAV Film 01 „0,3 Sekunden“ – nach marketing/pipeline/MASTER-PROMPT.md und BRIEF_INPUT (exports/2026-12-21_0-3-sekunden).
// Editorial Brand Film, 13 s, 60 Bilder/s. Kein Preis, kein Vergleich, kein Aufruf, kein KI-Hinweis im Bild.
// Farben: nur die FOAV-Tokens (design/tokens.css). Farbe kommt allein aus der Villa-Scogliera-Seite (FOAV-Beispielseite) und den Geräte-Plates.
// Texte liegen in der STRICT-Safe-Zone: y 288–1248, x 120–888; in y 840–1260 rechts nur bis x 780.
// Schnitte: 2,2 / 4,2 / 9,0 / 11,2 s. Im Beweis-Teil zwei Match-Cuts auf dem Puls (5,8 s in den Bildschirm, 7,4 s zurück ins Handy).
import React from 'react';
import { AbsoluteFill, Audio, Easing, getInputProps, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';

export const DUR_FRAMES = 780;                       // 13 s
// Die Zahl des Films an einer Stelle. Quelle offen (siehe post_manifest.json „open_notes“): für 0,05 s hier ms: 50, digits/text anpassen.
export const CLAIM = { ms: 300, text: '0,3 Sekunden.' };
const T = { truth: 132, proof: 252, villa: 348, phone: 444, state: 540, sign: 672 };
const COL = { studio: '#FAFAFA', surface: '#F3F3F5', muted: '#6E6E73', graphite: '#141416', obsidian: '#0A0B0E', onDark: '#F4F5F7' };
const SZ = { t: 288, b: 1248, l: 120, r: 888 };
const FONT = 'Geist, system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const EZ = Easing.bezier(0.16, 1, 0.3, 1);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const k = (f: number, a: number, b: number) => EZ(lin(f, a, b));
const inQ = (f: number, a: number, b: number) => Easing.in(Easing.cubic)(lin(f, a, b));
const io = (f: number, a: number, b: number) => Easing.inOut(Easing.cubic)(lin(f, a, b));

// Zeile, Wort für Wort aus der Maske (translateY 112 % → 0). Ein Wort mit * davor bekommt die Farbe „hi“.
const Line: React.FC<{ f: number; at: number; text: string; size: number; color: string; hi?: string; weight?: number; step?: number; track?: number; lh?: number; dur?: number }> = ({ f, at, text, size, color, hi, weight = 600, step = 3, track = -0.05, lh = 1.1, dur = 30 }) => (
  <div style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: `${track}em`, color, whiteSpace: 'nowrap', marginLeft: -size * 0.11 }}>
    {text.split(' ').map((w, i) => (
      <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: `0 ${size * 0.11}px ${size * 0.2}px`, marginBottom: -size * 0.2, marginRight: size * 0.03 }}>
        <span style={{ display: 'inline-block', color: w[0] === '*' ? hi : undefined, transform: `translateY(${(1 - k(f, at + i * step, at + i * step + dur)) * 114}%)` }}>{w.replace('*', '')}</span>
      </span>
    ))}
  </div>
);

// ---------- Stoppuhr + Zeitachse (Hook). 0 … 0,5 s auf 768 px; läuft in Echtzeit und friert bei CLAIM.ms ein ----------
const RUN0 = 14;                                      // die Uhr läuft ab Bild 14 (0,23 s)
const STOP = RUN0 + Math.round(CLAIM.ms * 0.06);      // 0,30 s später = Bild 32
const AX = { x: SZ.l, w: SZ.r - SZ.l, y: 742, span: 0.5 };
const Timer: React.FC<{ f: number }> = ({ f }) => {
  const sec = cl((f - RUN0) / 60, 0, CLAIM.ms / 1000);
  const px = AX.w * sec / AX.span;
  const hit = k(f, STOP, STOP + 22);                  // der Moment des Einfrierens
  const flash = f >= STOP ? 1 - lin(f, STOP, STOP + 14) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: SZ.l - 14, top: 396, fontFamily: MONO, fontWeight: 100, fontSize: 286, lineHeight: 1, letterSpacing: '-0.06em', color: COL.onDark, whiteSpace: 'nowrap',
        fontVariantNumeric: 'tabular-nums', textShadow: flash > 0 ? `0 0 ${46 * flash}px rgba(244,245,247,${0.5 * flash})` : undefined }}>
        {sec.toFixed(2)}<span style={{ color: COL.muted, marginLeft: 6 }}>s</span>
      </div>
      {/* Grundlinie und Teilstriche: bauen sich in den ersten Bildern von links auf (Bewegung ab Bild 0) */}
      <div style={{ position: 'absolute', left: AX.x, top: AX.y, width: AX.w * k(f, -6, 18), height: 2, background: 'rgba(110,110,115,.7)' }} />
      {Array.from({ length: 51 }).map((_, i) => {
        const big = i % 10 === 0, mid = i % 5 === 0;
        const h = (big ? 30 : mid ? 19 : 10) * k(f, i * 0.26 - 4, i * 0.26 + 8);
        const done = i / 100 <= sec + 1e-6 && f >= RUN0;
        return <i key={i} style={{ position: 'absolute', left: AX.x + (AX.w * i) / 50 - 1, top: AX.y - h, width: 2, height: h, background: done ? COL.onDark : big ? 'rgba(110,110,115,.95)' : 'rgba(110,110,115,.6)' }} />;
      })}
      {[0, 1, 2, 3, 4, 5].map(n => (
        <span key={n} style={{ position: 'absolute', left: AX.x + (AX.w * n) / 5 - (n === 5 ? 58 : n === 0 ? 0 : 29), width: 58, top: AX.y + 16, textAlign: n === 0 ? 'left' : n === 5 ? 'right' : 'center', fontFamily: MONO, fontWeight: 300, fontSize: 22,
          color: n === Math.round(CLAIM.ms / 100) && f >= STOP ? COL.onDark : COL.muted, opacity: lin(f, n * 2.6, n * 2.6 + 8) }}>0.{n}</span>
      ))}
      {/* gelaufene Strecke + Zeiger */}
      <div style={{ position: 'absolute', left: AX.x, top: AX.y - 1, width: px, height: 4, background: COL.onDark }} />
      <div style={{ position: 'absolute', left: AX.x + px - 1.5, top: AX.y - 52, width: 3, height: 54, background: COL.onDark, boxShadow: flash > 0 ? `0 0 ${30 * flash}px rgba(244,245,247,${0.8 * flash})` : undefined }} />
      <i style={{ position: 'absolute', left: AX.x + px - 7, top: AX.y - 64, width: 14, height: 14, borderRadius: 7, background: COL.onDark, transform: `scale(${hit})`, boxShadow: flash > 0 ? `0 0 ${34 * flash}px rgba(244,245,247,${0.9 * flash})` : undefined }} />
    </>
  );
};

// ---------- Szene 1 (0–2,2 s): Hook auf Obsidian. Stoppuhr friert ein, dann die Zeile ----------
const Hook: React.FC<{ f: number; still?: boolean }> = ({ f, still }) => {
  const z = still ? 0 : io(f, 118, 156);               // ab 1,97 s zieht die Kamera hindurch
  return (
    <AbsoluteFill style={{ background: COL.obsidian, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: `${AX.x + AX.w * 0.6}px ${AX.y}px`, transform: `scale(${1 + 2.4 * z})`, opacity: still ? 1 : 1 - lin(f, 126, 150), filter: z > 0.02 ? `blur(${(z * 14).toFixed(2)}px)` : undefined }}>
        {/* langsame Fahrt: wächst von 96,5 % auf 100 %, linke Kante bleibt auf der Safe-Zone */}
        <AbsoluteFill style={{ transformOrigin: `${SZ.l}px ${AX.y}px`, transform: `scale(${still ? 1 : 0.965 + 0.035 * lin(f, 0, T.truth)})` }}>
          <Timer f={f} />
          <div style={{ position: 'absolute', left: SZ.l, top: 872 }}>
            <Line f={f} at={46} text={CLAIM.text} size={98} weight={700} color={COL.onDark} step={5} lh={1.04} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Szene 2 (2,2–4,2 s): Die Wahrheit. Drei Zeilen kommen aus der Tiefe, ein Wort in 100 % ----------
const TRUTH: [string, number][] = [['So schnell entscheidet jemand,', 8], ['ob dein Unternehmen', 25], ['*vertrauenswürdig wirkt.', 42]];
const Truth: React.FC<{ f: number }> = ({ f }) => {
  const g = f - T.truth;
  const depth = k(g, 0, 60);
  return (
    <AbsoluteFill style={{ transformOrigin: `${SZ.l}px 660px`, transform: `scale(${0.9 + 0.065 * depth + 0.035 * lin(g, 0, 148)})` }}>
      <div style={{ position: 'absolute', left: SZ.l, top: 548 }}>
        {TRUTH.map(([t, at], i) => <Line key={t} f={g} at={at} text={t} size={i === 2 ? 72 : 54} color={COL.muted} hi={COL.onDark} lh={i === 2 ? 1.3 : 1.24} track={-0.045} dur={26} />)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 3 (4,2–9,0 s): Der Beweis auf Studio-White. MacBook → in den Bildschirm → Architektur-Fahrt → zurück ins Handy ----------
const MAC = { w: 1134, h: 979, left: -27, top: 560, sx: 724, sy: 325 };   // sx/sy = Bildschirmmitte im Bild
const PHONE = { x: 540, y: 983 };                                          // Bildschirmmitte des Handys
const soft = 'linear-gradient(to right, transparent 0, #000 5%, #000 95%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 5%, #000 95%, transparent 100%)';
const Proof: React.FC<{ f: number }> = ({ f }) => {
  const g = f - T.proof, v = f - T.villa, m = f - T.phone;
  const wipe = k(g, 0, 30);                            // diagonaler Wisch: harte Kante, 0,5 s
  const X = -420 + 1920 * wipe, S = 400;
  const rise = k(g, 4, 104);                           // schwere Trägheit
  const z = inQ(g, 74, 100);                           // Match-Cut 1: in den Bildschirm hinein
  const out = inQ(v, 76, 100);                         // Match-Cut 2: die Fahrt beschleunigt ins Handy
  const land = k(m, -4, 52);
  return (
    <AbsoluteFill style={{ clipPath: wipe < 1 ? `polygon(0 0, ${X + S}px 0, ${X - S}px 1920px, 0 1920px)` : undefined }}>
      <AbsoluteFill style={{ background: COL.studio }} />
      {/* MacBook mit der Villa-Scogliera-Seite */}
      {g < 102 && (
        <div style={{ position: 'absolute', left: MAC.left, top: MAC.top, width: MAC.w, height: MAC.h, WebkitMaskImage: soft, maskImage: soft, WebkitMaskComposite: 'source-in', maskComposite: 'intersect',
          transformOrigin: `${MAC.sx}px ${MAC.sy}px`,
          transform: `translate(${(540 - MAC.left - MAC.sx) * z}px, ${(1 - rise) * 1320 + (960 - MAC.top - MAC.sy) * z}px) scale(${(1 + 0.05 * lin(g, 0, 100)) * (1 + 3.4 * z)})`, filter: z > 0 ? `blur(${(z * 20).toFixed(2)}px)` : undefined }}>
          <Img src={staticFile('mac.jpg')} style={{ width: MAC.w, height: MAC.h, display: 'block' }} />
        </div>
      )}
      {/* Architektur-Fahrt: randloses Standbild der Villa, die Kamera fährt weiter hinein. Die Pool-Ebene (unter y 1335) streckt sich etwas schneller: Tiefe */}
      {g >= 86 && m < 8 && (
        <AbsoluteFill style={{ opacity: lin(g, 87, 100), transformOrigin: '540px 1090px',
          transform: `translateY(${18 - 40 * lin(v, -10, 96)}px) scale(${1 + 0.08 * (1 - Math.pow(1 - lin(v, -14, 50), 3)) + 0.11 * lin(v, -10, 96) + 1.3 * out})`, filter: v < 16 || out > 0 ? `blur(${((1 - k(v, -10, 16)) * 20 + out * 18).toFixed(2)}px)` : undefined }}>
          <Img src={staticFile('villa.jpg')} style={{ position: 'absolute', left: 0, top: -8, width: 1080, height: 1935 }} />
          <Img src={staticFile('villa.jpg')} style={{ position: 'absolute', left: 0, top: -8, width: 1080, height: 1935, transformOrigin: '540px 1343px', transform: `scaleY(${1 + 0.085 * lin(v, -10, 96)})`,
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 1318px, #000 1368px)', maskImage: 'linear-gradient(to bottom, transparent 1318px, #000 1368px)' }} />
        </AbsoluteFill>
      )}
      {/* iPhone in der Hand: die Kamera kommt aus dem Bildschirm zurück, dann ruhiger Drift und sanfter Scroll */}
      {m >= -6 && (
        <AbsoluteFill style={{ opacity: lin(m, -6, 2) }}>
          <OffthreadVideo src={staticFile('clips/hand.mp4')} muted style={{ position: 'absolute', left: 0, top: -7, width: 1080, height: 1934, transformOrigin: `${PHONE.x}px ${PHONE.y + 7}px`,
            transform: `translate(${-7 + 14 * lin(m, 0, 96)}px, ${6 - 12 * lin(m, 0, 96)}px) scale(${2.5 - 1.32 * land + 0.035 * lin(m, 0, 96)})`, filter: m < 22 ? `blur(${((1 - k(m, -6, 22)) * 18).toFixed(2)}px)` : undefined }} />
        </AbsoluteFill>
      )}
      {/* der einzige Text des Abschnitts: steht nur auf heller Fläche (MacBook, Handy), nicht über dem Himmel der Villa */}
      <div style={{ position: 'absolute', left: SZ.l, top: 298, opacity: (1 - lin(g, 76, 88)) + lin(m, 30, 44) }}>
        <Line f={g} at={36} text="Stille verkauft." size={32} weight={500} color={COL.muted} step={4} track={-0.02} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 4 (9,0–11,2 s): Das Statement auf Surface-Gray. Die Seite läuft im schmalen Rahmen weiter ----------
const FR = { x: 120, y: 600, w: 620, h: 940 };       // schmaler Hochkant-Rahmen links der TikTok-Knöpfe (Bild darf unter die Textgrenze reichen)
const PAGE = { w: 780, bar: 86 };
const Statement: React.FC<{ f: number }> = ({ f }) => {
  const s = f - T.state;
  const sc = FR.w / PAGE.w;
  const y = 2725 + 3.4 * s;                                                // die Galerie der Seite, etwas ruhiger als im Handy (dort 5 px je Bild, src/scroll.json)
  return (
    <AbsoluteFill style={{ background: COL.surface }}>
      <div style={{ position: 'absolute', left: SZ.l, top: 306 }}>
        <Line f={s} at={3} text="Dein Produkt ist stark." size={66} weight={700} color={COL.obsidian} lh={1.14} />
        <Line f={s} at={44} text="Dein Auftritt sollte" size={66} weight={700} color={COL.obsidian} lh={1.14} />
        <Line f={s} at={53} text="es auch sein." size={66} weight={700} color={COL.obsidian} lh={1.14} />
      </div>
      <div style={{ position: 'absolute', left: FR.x, top: FR.y, width: FR.w, height: FR.h, overflow: 'hidden', background: COL.studio, boxShadow: `0 0 0 2px ${COL.obsidian}`,
        transformOrigin: '0 0', transform: `scale(${1.03 - 0.03 * k(s, 0, 40)})` }}>
        <Img src={staticFile('ref-villa-mob.webp')} style={{ position: 'absolute', left: 0, top: 0, width: FR.w, transform: `translateY(${(-y * sc).toFixed(2)}px)` }} />
      </div>
      {/* Passmarken am Rahmen */}
      {[[FR.x - 18, FR.y - 18], [FR.x + FR.w + 6, FR.y - 18]].map(([x, yy], i) => <i key={i} style={{ position: 'absolute', left: x, top: yy + 5, width: 12, height: 2, background: COL.muted, opacity: 0.7 }} />)}
    </AbsoluteFill>
  );
};

// ---------- Szene 5 (11,2–13,0 s): Signatur auf Obsidian. Nur das Logo, winzig darunter foav.de ----------
const Sign: React.FC<{ f: number }> = ({ f }) => {
  const c = f - T.sign;
  const p = k(c, 0, 36);
  return (
    <AbsoluteFill style={{ background: COL.obsidian }}>
      <AbsoluteFill style={{ transformOrigin: '540px 760px', transform: `scale(${1 + 0.03 * lin(c, 0, 108)})` }}>
        <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: 540, top: 742, width: 372, transform: `translate(-50%,-50%) scale(${1.06 - 0.06 * p})`, opacity: lin(c, 0, 12), filter: p < 1 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : undefined }} />
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 832, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 30, letterSpacing: '0.02em', color: COL.muted, opacity: lin(c, 34, 52) }}>foav.de</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.04 }) => (
  <AbsoluteFill style={{ opacity, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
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
const FontFace: React.FC = () => <style>{`@font-face{font-family:Geist;src:url(${staticFile('geist-latin.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:"JetBrains Mono";src:url(${staticFile('JetBrainsMono-Thin.ttf')}) format('truetype');font-weight:100}
@font-face{font-family:"JetBrains Mono";src:url(${staticFile('JetBrainsMono-Light.ttf')}) format('truetype');font-weight:300}`}</style>;

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: COL.obsidian, overflow: 'hidden' }}>
      <FontFace />
      <Sequence from={0} durationInFrames={T.truth + 40}><Hook f={f} /></Sequence>
      <Sequence from={T.truth} durationInFrames={T.proof - T.truth + 32}><Truth f={f} /></Sequence>
      <Sequence from={T.proof} durationInFrames={T.phone - 6 - T.proof}><Proof f={f} /></Sequence>
      {/* eigene Sequenz ab 6 Bilder vor dem Schnitt, damit der Handy-Clip dort mit Bild 0 beginnt */}
      <Sequence from={T.phone - 6} durationInFrames={T.state - T.phone + 6}><Proof f={f} /></Sequence>
      <Sequence from={T.state} durationInFrames={T.sign - T.state}><Statement f={f} /></Sequence>
      <Sequence from={T.sign}><Sign f={f} /></Sequence>
      <Grain frame={f} />
      <Audio src={staticFile('audio.mp3')} />
      <SafeZoneOverlay visible={getInputProps().debug === true} />
    </AbsoluteFill>
  );
};

// Titelbild: eingefrorene Stoppuhr + Hook-Zeile, alles im 3:4-Raster (y 240–1680) und im 1:1-Kern (y 420–1500)
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: COL.obsidian, overflow: 'hidden' }}>
    <FontFace />
    <AbsoluteFill style={{ transform: 'translateY(96px)' }}><Hook f={128} still /></AbsoluteFill>
    <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: SZ.l, top: 1330, width: 196 }} />
    <Grain frame={3} />
  </AbsoluteFill>
);
