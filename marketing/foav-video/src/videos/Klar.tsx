import React from 'react';
import {AbsoluteFill, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';
import {POSEN, homografie, type Reihe} from '../licht/posen';

/**
 * Website-Film im klaren Stil. Erst eine echte, veraltete Seite mit ihren Fehlern, dann dreht sich die Karte zur neuen Seite:
 * sie baut sich auf, scrollt, nimmt eine Reservierung an, wird zum Handy. Zum Schluss Vorher gegen Nachher.
 * Alles HTML und Vektor; die Kamera steht nie still.
 */
const T = LVOR.klar;
const INK = '#141416'; const GRAU = '#6E6E73'; const HELL = '#FAFAFA'; const OBS = '#0A0B0E'; const BLAU = INK;
const SERIF = 'Instrument Serif';
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const kl = (v: number) => Math.min(1, Math.max(0, v));
const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const fed = (f: number, at: number, d = 17, s = 150, m = 1) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {damping: d, stiffness: s, mass: m}}));
const ruhig = (f: number, at: number) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {damping: 200, stiffness: 190, mass: 0.7}}));
const huegel = (f: number, a: number, b: number) => Math.sin(kl((f - a) / (b - a)) * Math.PI);
const foto = (n: string) => staticFile(`photos/${n}`);

const Worte: React.FC<{f: number; zeilen: readonly string[]; at: number; out: number; y: number; size: number; x?: number; schritt?: number; farbe?: string}> = ({f, zeilen, at, out, y, size, x = 540, schritt = 6, farbe = INK}) => {
  if (f < at - 2 || f > out + 22) return null; const weg = lauf(f, out, out + 18, EASE.in); let n = 0;
  return (
    <div style={{position: 'absolute', left: x - 540, width: 1080, top: y - (zeilen.length * size * 1.06) / 2, textAlign: 'center', fontFamily: FONT.family, fontWeight: 700, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.035em', color: farbe, opacity: 1 - weg, transform: `translateY(${-80 * weg}px) scale(${1 - 0.08 * weg})`, filter: weg > 0.01 ? `blur(${16 * weg}px)` : undefined}}>
      {zeilen.map((z, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>
          {z.split(' ').map((w, j) => { const p = fed(f, at + n++ * schritt, 15, 170); return <span key={j} style={{display: 'inline-block', marginRight: '0.24em', opacity: kl(p * 1.7), transform: `translateY(${(1 - p) * size * 0.5}px) scale(${0.86 + 0.14 * p})`, filter: p < 0.96 && p > 0 ? `blur(${kl(1 - p) * 14}px)` : undefined}}>{w}</span>; })}
        </div>
      ))}
    </div>
  );
};

/** Hinweis-Schild: knallt herein und bleibt leicht in Bewegung. */
const Schild: React.FC<{f: number; at: number; out: number; x: number; y: number; text: string; dreh: number; farbe: string; kreuz?: boolean}> = ({f, at, out, x, y, text, dreh, farbe, kreuz}) => {
  if (f < at || f > out + 16) return null; const p = fed(f, at, 11, 210); const weg = lauf(f, out, out + 14, EASE.in);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${dreh * (2 - p) + Math.sin(f / 22 + x) * 0.8}deg) scale(${mix(1.7, 1, p) * (1 - weg)})`, opacity: kl(p * 2) * (1 - weg), filter: p < 0.9 ? `blur(${(1 - kl(p)) * 10}px)` : undefined, background: farbe, color: '#fff', borderRadius: 40, padding: '18px 34px 18px 22px', display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT.family, fontWeight: 650, fontSize: 38, letterSpacing: '-0.02em', whiteSpace: 'nowrap', boxShadow: '0 18px 44px rgba(10,12,30,.28)'}}>
      <div style={{width: 44, height: 44, borderRadius: 22, background: 'rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="22" height="22" viewBox="0 0 22 22">{kreuz ? <path d="M4 4l14 14M18 4L4 18" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /> : <path d="M3 11.5l5.5 5.5L19 5.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />}</svg></div>
      {text}
    </div>
  );
};

/** Die alte Seite: eine ganz normale Baukasten-Seite. Nicht kaputt, nur austauschbar. */
const AlteSeite: React.FC<{f: number}> = ({f}) => {
  const ruck = lauf(f, 270, 320) * 250; const G = '#8A8F98'; const SANS = '"DejaVu Sans", sans-serif';
  const spalte = (t: string, i: number) => (
    <div key={t} style={{flex: 1, textAlign: 'center'}}>
      <div style={{width: 84, height: 84, borderRadius: 42, background: '#EEF1F5', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#5B7CB8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{i === 0 ? <path d="M20 5l4.6 9.6 10.4 1.4-7.6 7.2 1.9 10.3L20 28.6l-9.3 4.9 1.9-10.3L5 16l10.4-1.4z" /> : i === 1 ? <><circle cx="20" cy="20" r="14" /><path d="M20 11v9l6 4" /></> : <path d="M20 34S6 25.5 6 15.5A7.5 7.5 0 0120 11a7.5 7.5 0 0114 4.5C34 25.5 20 34 20 34z" />}</svg></div>
      <div style={{fontSize: 25, fontWeight: 700, marginTop: 14, color: '#333'}}>{t}</div>
      <div style={{fontSize: 17, lineHeight: 1.45, color: G, marginTop: 8}}>Hier steht ein kurzer Text über Ihr Unternehmen und Ihre Leistungen.</div>
    </div>);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -ruck, fontFamily: SANS, color: '#333'}}>
        <div style={{height: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid #E6E8EC'}}>
          <div style={{fontSize: 29, fontWeight: 700, color: '#3B5C99'}}>Café Morgenduft</div>
          <div style={{display: 'flex', gap: 30, fontSize: 19, color: '#555'}}><span style={{color: '#3B5C99'}}>Start</span><span>Über uns</span><span>Leistungen</span><span>Galerie</span><span>Kontakt</span></div>
        </div>
        <div style={{position: 'relative', height: 400, overflow: 'hidden'}}>
          <Img src={foto('gleich/cafe.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.75)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'rgba(40,52,74,.58)'}} />
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff'}}>
            <div style={{fontSize: 50, fontWeight: 700}}>Herzlich willkommen</div>
            <div style={{fontSize: 22, marginTop: 10, opacity: 0.9}}>Ihr Café im Herzen der Stadt</div>
            <div style={{marginTop: 26, padding: '14px 34px', background: '#5B7CB8', borderRadius: 6, fontSize: 20, fontWeight: 700}}>Mehr erfahren</div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 16, display: 'flex', justifyContent: 'center', gap: 10}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: i ? 'rgba(255,255,255,.45)' : '#fff'}} />)}</div>
        </div>
        <div style={{textAlign: 'center', padding: '44px 60px 0'}}><div style={{fontSize: 36, fontWeight: 700}}>Unsere Leistungen</div><div style={{width: 70, height: 4, background: '#5B7CB8', margin: '14px auto 0'}} /></div>
        <div style={{display: 'flex', gap: 30, padding: '34px 50px 0'}}>{['Qualität', 'Tradition', 'Service'].map(spalte)}</div>
        <div style={{margin: '46px 0 0', background: '#F4F6F9', padding: '40px 60px', textAlign: 'center'}}>
          <div style={{fontSize: 32, fontWeight: 700}}>Über uns</div>
          <div style={{fontSize: 18, lineHeight: 1.5, color: G, marginTop: 12}}>Willkommen auf unserer Website. Wir freuen uns über Ihren Besuch und stehen Ihnen bei Fragen gerne zur Verfügung. Für Reservierungen rufen Sie uns bitte an.</div>
          <div style={{display: 'inline-block', marginTop: 20, padding: '12px 30px', border: '2px solid #5B7CB8', color: '#5B7CB8', borderRadius: 6, fontSize: 18, fontWeight: 700}}>Kontakt aufnehmen</div>
        </div>
        <div style={{display: 'flex', gap: 12, padding: '30px 50px'}}>{['gleich/kuchen.jpg', 'clip-makro.jpg', 'handyfoto.png'].map((n) => <Img key={n} src={foto(n)} style={{flex: 1, minWidth: 0, height: 170, objectFit: 'cover', filter: 'saturate(.75)'}} />)}</div>
        <div style={{background: '#2D3748', color: '#B8C0CC', textAlign: 'center', fontSize: 16, padding: '26px 0 300px'}}>© Café Morgenduft · Impressum · Datenschutz<br /><span style={{opacity: 0.7}}>Erstellt mit einem Website-Baukasten</span></div>
      </div>
      <div style={{position: 'absolute', left: 30, right: 30, bottom: 24, background: '#fff', border: '1px solid #D8DCE2', borderRadius: 8, boxShadow: '0 8px 30px rgba(0,0,0,.18)', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 18, fontFamily: SANS, fontSize: 16, color: '#555', opacity: 1 - lauf(f, 250, 262)}}><div style={{flex: 1}}>Diese Website verwendet Cookies, um Ihnen das beste Erlebnis zu bieten.</div><div style={{padding: '10px 22px', background: '#5B7CB8', color: '#fff', borderRadius: 6, fontWeight: 700}}>Akzeptieren</div></div>
    </div>
  );
};

const VLEN = 360;
const KARTEN = [['clip-makro.jpg', 'Buttercroissant', 'Jeden Morgen frisch'], ['handyfoto.png', 'Frühstück', 'Croissant und Flat White'], ['gleich/kuchen.jpg', 'Apfelkuchen', 'Nach Hausrezept']] as const;
/** Die neue Seite. Fließt mit der Breite (Desktop → Handy), scrollt über `roll`. */
const NeueSeite: React.FC<{f: number; W: number; roll: number; druck: number; fertig: boolean; voll: number}> = ({f, W, roll, druck, fertig, voll}) => {
  const m = kl((760 - W) / 240); const rand = mix(44, 28, m); const hero = mix(mix(W > 1000 ? 560 : 600, 640, m), 1090, voll); const kw = mix((W - 88 - 40) / 3, 290, m); let n = 0;
  const bau = ruhig(f, T.neu + 2); const titel = ['Frisch gebacken.', 'Jeden Morgen.'];
  return (
    <div style={{position: 'absolute', left: 0, top: -roll, width: W, background: '#fff', fontFamily: FONT.family, color: INK}}>
      <div style={{position: 'relative', height: hero, overflow: 'hidden', background: '#222'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '120%', transform: `translateY(${roll * 0.32 - 40}px) scale(${mix(1.3, 1.04, bau)})`}}><Sequence from={T.neu - 8} layout="none"><Loop durationInFrames={VLEN} layout="none"><OffthreadVideo muted src={staticFile('plates/foto-milch-60.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Loop></Sequence></div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.42), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 46%, rgba(0,0,0,.62))'}} />
        <div style={{position: 'absolute', left: rand, right: rand, top: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff', opacity: ruhig(f, T.neu + 14) * (1 - voll), transform: `translateY(${(1 - ruhig(f, T.neu + 14)) * -30}px)`}}>
          <div style={{fontFamily: SERIF, fontSize: 46}}>Morgenduft</div>
          {m < 0.5 ? <div style={{display: 'flex', gap: 34, fontSize: 23, fontWeight: 500}}><span>Karte</span><span>Besuch</span><span>Reservieren</span></div> : <div style={{width: 40}}>{[0, 1].map((i) => <div key={i} style={{height: 4, borderRadius: 2, background: '#fff', margin: '8px 0'}} />)}</div>}
        </div>
        <div style={{position: 'absolute', left: mix(rand, 222, voll), bottom: mix(mix(46, 40, m), 400, voll), color: '#fff'}}>
          <div style={{fontFamily: SERIF, fontSize: mix(mix(100, 76, m), 66, voll), lineHeight: 1, letterSpacing: '-0.015em'}}>{titel.map((z, i) => <div key={i} style={{overflow: 'hidden', paddingBottom: 8}}>{z.split(' ').map((w, j) => { const p = ruhig(f, T.neu + 14 + n++ * 7); return <span key={j} style={{display: 'inline-block', marginRight: '0.22em', transform: `translateY(${(1 - p) * 110}%)`}}>{w}</span>; })}</div>)}</div>
          <div style={{display: 'inline-block', marginTop: 22, padding: '20px 36px', borderRadius: 40, background: '#fff', color: INK, fontSize: 27, fontWeight: 650, letterSpacing: '-0.015em', transformOrigin: '0 50%', transform: `scale(${fed(f, T.neu + 46, 12, 200) * mix(1, 0.7, voll)})`}}>Tisch reservieren</div>
        </div>
      </div>
      <div style={{padding: `44px ${rand}px 0`, height: 560, overflow: 'hidden'}}>
        <div style={{fontFamily: SERIF, fontSize: mix(60, 52, m), letterSpacing: '-0.01em'}}>Heute aus dem Ofen</div>
        <div style={{fontSize: 23, color: GRAU, marginTop: 4}}>Solange der Vorrat reicht.</div>
        <div style={{display: 'flex', gap: 20, marginTop: 26, transform: `translateX(${-m * Math.max(0, f - T.roll3 - 30) * 1.5}px)`}}>
          {KARTEN.map(([b, a, c], i) => { const p = fed(f, T.bilder + i * 7, 14, 150); return (
            <div key={a} style={{width: kw, flexShrink: 0, opacity: kl(p * 1.8), transform: `translateY(${(1 - p) * 120}px) scale(${0.9 + 0.1 * p})`}}>
              <div style={{height: 300, borderRadius: 26, overflow: 'hidden'}}><Img src={foto(b)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.25 - 0.2 * kl(p)})`}} /></div>
              <div style={{fontSize: 28, fontWeight: 650, marginTop: 14, letterSpacing: '-0.02em'}}>{a}</div><div style={{fontSize: 21, color: GRAU, marginTop: 2}}>{c}</div>
            </div>); })}
        </div>
      </div>
      <div style={{margin: `20px ${rand}px 0`, height: 380, borderRadius: 38, background: INK, color: '#fff', padding: '40px 40px 0', boxSizing: 'border-box'}}>
        <div style={{fontFamily: SERIF, fontSize: 54, lineHeight: 1}}>Tisch reservieren</div>
        <div style={{display: 'flex', gap: 12, marginTop: 26}}>{['Heute', '19:30 Uhr', '2 Personen'].map((c) => <div key={c} style={{padding: '14px 22px', borderRadius: 32, border: '2px solid rgba(255,255,255,.28)', fontSize: mix(24, 20, m), fontWeight: 500, whiteSpace: 'nowrap'}}>{c}</div>)}</div>
        <div style={{marginTop: 30, height: 96, borderRadius: 48, background: fertig ? 'transparent' : '#fff', border: '2px solid #fff', boxSizing: 'border-box', color: fertig ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 31, fontWeight: 650, letterSpacing: '-0.015em', transform: `scale(${1 - 0.06 * druck})`}}>{fertig ? 'Angefragt ✓' : 'Anfragen'}</div>
      </div>
      <div style={{padding: `34px ${rand}px 300px`, fontSize: 22, color: GRAU}}>Mo–Sa 7–18 Uhr · So 8–16 Uhr · Am Markt 4</div>
    </div>
  );
};

type P2 = readonly [number, number];
const viereck = (reihe: Reihe, p: number, x: number, y: number, breite: number): {q: P2[]; s: number; i: number; t: number; l: number; o: number} => {
  const b = POSEN[reihe]; const n = b.ecken.length; const pp = kl(p) * (n - 1); const i = Math.min(n - 2, Math.floor(pp)); const t = pp - i; const s = breite / b.w; const l = x - (b.w * s) / 2; const o = y - (b.h * s) / 2;
  return {q: b.ecken[i].map((e, k) => [mix(e[0], b.ecken[i + 1][k][0], t) * s, mix(e[1], b.ecken[i + 1][k][1], t) * s] as const), s, i, t, l, o};
};
/** Gerät aus dem Studio (freigestellt gerechnet); nur der Bildschirm wird gezeichnet und liegt per Homografie auf dem Glas. */
const Geraet: React.FC<{reihe: Reihe; p: number; x: number; y: number; breite: number; W: number; H: number; radius?: number; an?: number; opacity?: number; neig?: number; children: React.ReactNode}> = ({reihe, p, x, y, breite, W, H, radius = 0, an = 1, opacity = 1, neig = 0, children}) => {
  const b = POSEN[reihe]; const v = viereck(reihe, p, x, y, breite); const h = homografie(v.q); const bild = (j: number) => staticFile(`studio/pose/${reihe}/${String(j).padStart(2, '0')}.webp`);
  const m = `matrix3d(${h[0] / W},${h[3] / W},0,${h[6] / W}, ${h[1] / H},${h[4] / H},0,${h[7] / H}, 0,0,1,0, ${h[2]},${h[5]},0,${h[8]})`;
  return (
    <div style={{position: 'absolute', left: v.l, top: v.o, width: b.w * v.s, height: b.h * v.s, opacity, transform: `rotate(${neig}deg)`, filter: 'drop-shadow(0 46px 50px rgba(8,12,30,.34))'}}>
      <Img src={bild(v.i)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
      {v.t > 0.02 && <Img src={bild(v.i + 1)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: v.t}} />}
      {an > 0.01 && <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: m, overflow: 'hidden', borderRadius: radius, mixBlendMode: 'screen', opacity: an, background: '#000'}}>{children}</div>}
    </div>
  );
};
const LW = 1100; const LH = 688; const HW = 440; const HH = 952;

export const Klar: React.FC = () => {
  const f = useCurrentFrame(); const bereit = useFontReady(); if (!bereit) return <AbsoluteFill style={{background: HELL}} />;
  const fo = f >= T.zurueck ? f - T.frames : f; const L = T.liste; const aktiv = f < L[1] ? 0 : f < L[2] ? 1 : 2;
  // ── Farbräume: Kreis öffnet sich von der Mitte ──
  const raeume = [[T.dreh + 8, OBS, 540, 1000], [T.beide, HELL, 540, 1200]] as const;
  const raum = (i: number) => lauf(f, raeume[i][0], raeume[i][0] + 34, EASE.inOut); const aufFarbe = f >= T.dreh + 24 && f < T.beide + 16; void aktiv; const schrift = aufFarbe ? '#FFFFFF' : INK;
  // ── Laptop ──
  const klappe = lauf(f, T.auf, T.auf + 62, EASE.out); const lp = f < T.dreh + 16 ? 0 : 0.22 + 0.5 * lauf(f, T.raus, T.handy, EASE.inOut) + 0.02 * Math.sin(f / 40);
  const lWeg = fed(f, T.handy - 6, 20, 90); const lDa = fed(f, T.beide, 18, 90, 1.1); const pb = fed(fo, T.leiste, 16, 130); const pWeg = lauf(f, T.auf - 6, T.auf + 22, EASE.inOut); const getippt = 'dein-laden.de'.slice(0, Math.max(0, Math.floor((f - T.tippt) / 4))); const lZu = lauf(f, T.zu, T.zu + 26, EASE.in);
  const lx = mix(mix(500, -700, lWeg), 470, lDa); const ly = mix(mix(1060, 1500, lWeg), 960, lDa) + lZu * 1400 + Math.sin(f / 50) * 8; const lb = mix(1320, 1120, lDa); const lNeig = mix(0, -14, lWeg) * (1 - lDa);
  const stoss = T.fehler.reduce((a, t) => a + huegel(f, t, t + 12) * 14, 0);
  const lRoll = (lauf(f, L[1] - 6, L[1] + 46) * 520 + lauf(f, L[2] - 6, L[2] + 46) * 470) * (1 - lauf(f, T.beide - 10, T.beide + 30));
  // ── Szene: die neue Seite bricht aus dem Bildschirm und füllt das Bild ──
  const eRein = lauf(f, T.dreh, T.dreh + 22, EASE.inOut); const eRaus = f < T.raus ? 0 : fed(f, T.raus, 20, 100, 1.1); const e = eRein * (1 - kl(eRaus));
  const lq = viereck('laptop-fahrt', f < T.dreh + 16 ? 0.22 : lp, lx, ly, lb); const qa = f < T.dreh + 16 ? viereck('laptop-auf', 1, 440, 1060 - stoss, 1300) : lq;
  const xs = qa.q.map((c) => c[0] + qa.l); const ys = qa.q.map((c) => c[1] + qa.o); const bx = Math.min(...xs); const by = Math.min(...ys); const bw = Math.max(...xs) - bx; const bh = Math.max(...ys) - by;
  const sx = mix(bx, 0, e); const sy = mix(by, 0, e); const sw = mix(bw, 1080, e); const sh = mix(bh, 1920, e); const szene = f >= T.dreh && (e > 0.004 || f < T.raus);
  let n = 0;
  // ── Handy ──
  const hDa = fed(f, T.handy + 4, 17, 85, 1.1); const hKlein = fed(f, T.beide, 18, 90, 1.1); const hp = mix(0.62, 0.4, kl(hDa)) + 0.035 * Math.sin(f / 46) + 0.08 * hKlein;
  const hx = mix(mix(1500, 540, hDa), 790, hKlein); const hy = mix(mix(1600, 1230, hDa), 1420, hKlein) + lZu * 1500 + Math.cos(f / 44) * 8; const hb = mix(mix(700, 900, hDa), 640, hKlein);
  const hRoll = lauf(f, T.roll3, T.roll3 + 80) * 770 * (1 - lauf(f, T.beide - 6, T.beide + 34)); const druck = huegel(f, T.tipp, T.tipp + 16); const fertig = f >= T.tipp + 8;
  const zp = lauf(f, T.zeiger, T.tipp - 2, EASE.inOut); const zweg = lauf(f, T.tipp + 18, T.tipp + 36, EASE.in);
  const me = fed(f, T.meldung, 14, 150) * (1 - lauf(f, T.beide - 26, T.beide - 10, EASE.in));
  const cam = 1 + 0.03 * kl((fo + 30) / 200) + 0.05 * huegel(f, T.tipp - 30, T.beide - 10) + 0.03 * kl((f - T.beide) / 110) * (1 - lZu);
  return (
    <AbsoluteFill style={{background: HELL, fontFamily: FONT.family, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(900px 900px at ${50 + 14 * Math.sin(f / 90)}% ${44 + 8 * Math.cos(f / 70)}%, #FFFFFF 0%, rgba(255,255,255,0) 70%)`}} />
      {raeume.map(([at, farbe, cx, cy], i) => f >= at && (i === raeume.length - 1 || f < raeume[i + 1][0] + 40) && (
        <div key={i} style={{position: 'absolute', inset: 0, background: farbe, clipPath: `circle(${raum(i) * 2300}px at ${cx}px ${cy}px)`}}>
          <div style={{position: 'absolute', inset: 0, background: `radial-gradient(1100px 1100px at ${50 + 20 * Math.sin(f / 80 + i)}% ${40 + 10 * Math.cos(f / 60)}%, rgba(${farbe === HELL ? '255,255,255,1' : '70,80,110,.38'}) 0%, rgba(255,255,255,0) 70%)`}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(10,20,50,.16))', opacity: farbe === HELL ? 0 : 1}} />
        </div>))}
      <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1060px', transform: `scale(${cam})`}}>
        {/* Laptop: klappt auf mit der alten Seite, später mit der neuen */}
        {f < T.dreh + 16 && f >= T.auf - 14 && (
          <Geraet reihe="laptop-auf" p={klappe} x={440} y={1060 - stoss + (1 - fed(f, T.auf - 12, 18, 90)) * 900} breite={1300} W={LW} H={LH} an={kl((klappe - 0.72) * 5)}><AlteSeite f={f} /></Geraet>
        )}
        {f >= T.dreh + 16 && f < T.zu + 30 && (lWeg < 0.98 || f >= T.beide) && (
          <Geraet reihe="laptop-fahrt" p={lp} x={lx} y={ly} breite={lb} W={LW} H={LH} neig={lNeig}><NeueSeite f={f} W={LW} roll={lRoll} druck={0} fertig={false} voll={0} /></Geraet>
        )}
        {f < T.dreh && f > T.auf && <>
          <Schild f={f} at={T.fehler[0]} out={T.dreh - 20} x={640} y={760} text="Vorlage wie tausend andere" dreh={4} farbe={INK} kreuz />
          <Schild f={f} at={T.fehler[1]} out={T.dreh - 16} x={330} y={1010} text="Hier steht Ihr Text" dreh={-4} farbe={INK} kreuz />
          <Schild f={f} at={T.fehler[2]} out={T.dreh - 12} x={640} y={1290} text="Reservieren? Nur per Anruf" dreh={3} farbe={INK} kreuz />
        </>}
        {/* Fotokarten springen aus dem Bildschirm */}
        {f >= T.karten && f < L[2] + 40 && KARTEN.map(([b, a], i) => { const p = fed(f, T.karten + i * 8, 13, 120); const weg = lauf(f, L[2] - 14 + i * 3, L[2] + 12 + i * 3, EASE.in); const ziel = [[205, 760, -8], [875, 800, 7], [560, 1580, -3]][i];
          return <div key={a} style={{position: 'absolute', left: mix(540, ziel[0], p) - 150, top: mix(1000, ziel[1], p) - 190 + Math.sin(f / 30 + i * 2) * 12 + weg * 1400, width: 300, borderRadius: 30, background: '#fff', padding: 12, boxSizing: 'border-box', boxShadow: '0 40px 80px rgba(6,30,40,.35)', opacity: kl(p * 2.2), transform: `rotate(${ziel[2] * p + weg * 30 * (i - 1)}deg) scale(${0.3 + 0.7 * p})`}}>
            <Img src={foto(b)} style={{width: '100%', height: 290, objectFit: 'cover', borderRadius: 20}} /><div style={{fontSize: 27, fontWeight: 650, color: INK, padding: '12px 8px 6px', letterSpacing: '-0.02em'}}>{a}</div></div>; })}
        {/* Handy */}
        {f >= T.handy && f < T.zu + 30 && (
          <Geraet reihe="handy-dreh" p={hp} x={hx} y={hy} breite={hb} W={HW} H={HH} radius={56}>
            <NeueSeite f={f} W={HW} roll={hRoll} druck={druck} fertig={fertig} voll={0} />
            {f >= T.zeiger && zweg < 1 && <div style={{position: 'absolute', left: mix(380, 220, zp) - 26, top: mix(900, 742, zp) - 26, width: 52, height: 52, borderRadius: 26, background: 'rgba(255,255,255,.35)', border: '3px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,.4)', opacity: kl((f - T.zeiger) / 10) * (1 - zweg), transform: `scale(${1 - 0.25 * druck})`}} />}
          </Geraet>
        )}
      </div>
      {/* Szene: bildschirmfüllender Einstieg der neuen Seite */}
      {szene && <div style={{position: 'absolute', left: sx, top: sy, width: sw, height: sh, borderRadius: mix(10, 0, kl(e * 1.5)), overflow: 'hidden', background: '#1a1410', opacity: f >= T.raus ? kl(e * 6) : 1, boxShadow: e < 0.98 ? '0 40px 120px rgba(0,0,0,.4)' : undefined}}>
        <Sequence from={T.neu - 8} layout="none"><OffthreadVideo muted src={staticFile('plates/foto-milch-60.mp4')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.16 - 0.1 * lauf(f, T.dreh, T.raus)})`}} /></Sequence>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.4), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6))'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: '50%', textAlign: 'center', color: '#fff', opacity: kl(e * 4 - 3), transform: `translateY(-10%) scale(${sw / 1080})`}}>
          <div style={{width: 1080, marginLeft: (sw - 1080) / 2}}>
            <div style={{fontFamily: SERIF, fontSize: 60, opacity: ruhig(f, T.neu + 6)}}>Morgenduft</div>
            <div style={{fontFamily: SERIF, fontSize: 138, lineHeight: 1, letterSpacing: '-0.015em', marginTop: 20}}>{['Frisch gebacken.', 'Jeden Morgen.'].map((z, i) => <div key={i} style={{overflow: 'hidden', paddingBottom: 12}}>{z.split(' ').map((w, j) => { const p = ruhig(f, T.neu + 12 + n++ * 7); return <span key={j} style={{display: 'inline-block', margin: '0 0.11em', transform: `translateY(${(1 - p) * 110}%)`}}>{w}</span>; })}</div>)}</div>
            <div style={{display: 'inline-block', marginTop: 34, padding: '26px 50px', borderRadius: 50, background: '#fff', color: INK, fontSize: 36, fontWeight: 650, letterSpacing: '-0.015em', transform: `scale(${fed(f, T.neu + 46, 12, 200)})`}}>Tisch reservieren</div>
          </div>
        </div>
      </div>}
      {/* Sätze stehen fest über allem */}
      {/* Hook: Punkt wird zur Adressleiste, die Adresse tippt sich */}
      {fo >= -60 && f < T.auf + 24 && <div style={{position: 'absolute', left: mix(540 - mix(36, 440, pb), 300, pWeg), top: mix(960, 860, pWeg) - 72, width: mix(mix(72, 880, pb), 280, pWeg), height: mix(mix(72, 144, pb), 40, pWeg), marginTop: mix(36, 0, pb), borderRadius: 80, background: pb < 0.3 ? INK : '#fff', boxShadow: '0 30px 70px rgba(10,11,14,.16), 0 2px 6px rgba(10,11,14,.08)', opacity: (1 - lauf(f, T.auf + 6, T.auf + 22)) * kl(fed(fo, -50, 12, 160) * 2), transform: `scale(${0.4 + 0.6 * kl(fed(fo, -50, 12, 160)) + 0.05 * Math.sin(f / 14) * (1 - kl(pb))})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 56, top: 0, lineHeight: '144px', fontSize: 62, fontWeight: 550, color: INK, letterSpacing: '-0.02em', whiteSpace: 'nowrap', opacity: kl(pb * 2 - 1) * (1 - pWeg)}}>{getippt}<span style={{opacity: Math.floor(f / 16) % 2 ? 0 : 1, fontWeight: 300, color: GRAU}}>|</span></div>
        <div style={{position: 'absolute', right: 18, top: 18, width: 108, height: 108, borderRadius: 54, background: INK, opacity: kl(pb * 2 - 1) * (1 - pWeg), transform: `scale(${0.6 + 0.4 * fed(f, T.tippt + 56, 10, 220)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="36" height="36" viewBox="0 0 36 36"><path d="M8 18h20M19 9l9 9-9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
      </div>}
      <Worte f={fo} zeilen={['Deine Website?']} at={-34} out={T.satz2 - 12} y={330} size={120} />
      <Worte f={f} zeilen={['Sieht aus wie', 'jede andere.']} at={T.satz2} out={T.dreh - 10} y={330} size={98} />
      <Worte f={f} zeilen={['Neu gebaut.']} at={T.satz3} out={L[0] - 8} y={330} size={110} farbe={schrift} />
      {/* Laufende Liste: das aktive Wort ist hell */}
      {f >= L[0] - 4 && f < T.handy + 10 && <div style={{position: 'absolute', left: 0, width: 1080, top: 150, height: 372, overflow: 'hidden', opacity: (1 - lauf(f, T.handy - 22, T.handy - 6, EASE.in)), WebkitMaskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent)', maskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent)'}}>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 124 - (fed(f, L[1] - 4, 17, 130) + fed(f, L[2] - 4, 17, 130)) * 124 + (1 - fed(f, L[0] - 4, 16, 120)) * 160}}>
          {['Dein Stil.', 'Deine Fotos.', 'Deine Reservierung.'].map((t, i) => { const a = fed(f, L[i] - 4, 16, 150) * (i < 2 ? 1 - fed(f, L[i + 1] - 4, 16, 150) : 1); return <div key={t} style={{height: 124, lineHeight: '124px', textAlign: 'center', fontSize: 100, whiteSpace: 'nowrap', fontWeight: 700, letterSpacing: '-0.035em', color: '#F4F5F7', opacity: 0.26 + 0.74 * a, transform: `scale(${0.8 + 0.2 * a})`, filter: a < 0.5 ? `blur(${(1 - a) * 2.5}px)` : undefined}}>{t}</div>; })}
        </div>
      </div>}
      <Worte f={f} zeilen={['Auch am Handy.']} at={T.satz5} out={T.satz4 - 12} y={300} size={104} farbe={schrift} />
      <Worte f={f} zeilen={['Und sie arbeitet', 'für dich.']} at={T.satz4} out={T.beide - 12} y={300} size={98} farbe={schrift} />
      {/* Zahl zählt hoch */}
      {f >= T.zahl - 2 && f < T.zu + 20 && <div style={{position: 'absolute', left: 0, width: 1080, top: 250, textAlign: 'center', opacity: 1 - lauf(f, T.zu - 14, T.zu + 4, EASE.in), transform: `translateY(${-60 * lauf(f, T.zu - 14, T.zu + 4, EASE.in)}px)`}}>
        <div style={{fontSize: 250, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, color: INK, transform: `scale(${0.7 + 0.3 * fed(f, T.zahl, 12, 170) + 0.05 * huegel(f, T.zahl + 40, T.zahl + 54)})`, opacity: kl(fed(f, T.zahl, 12, 170) * 2)}}>{Math.min(7, 1 + Math.floor(Math.max(0, f - T.zahl) / 7))}</div>
        <div style={{fontSize: 50, fontWeight: 600, letterSpacing: '-0.025em', color: GRAU, marginTop: 6, opacity: ruhig(f, T.zahl + 30), transform: `translateY(${(1 - ruhig(f, T.zahl + 30)) * 30}px)`}}>Tage bis zum ersten Entwurf</div>
      </div>}
      {me > 0.01 && <div style={{position: 'absolute', left: 150, top: mix(420, 600, me), width: 780, height: 136, borderRadius: 42, background: '#fff', boxShadow: '0 30px 80px rgba(6,20,60,.45)', opacity: kl(me * 1.6), transform: `scale(${0.8 + 0.2 * me}) rotate(${-2 * me}deg)`}}>
        <div style={{position: 'absolute', left: 24, top: 24, width: 88, height: 88, borderRadius: 24, background: BLAU, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="46" height="46" viewBox="0 0 46 46"><rect x="6" y="11" width="34" height="26" rx="5" fill="none" stroke="#fff" strokeWidth="3.5" /><path d="M7 14l16 13 16-13" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" /></svg></div>
        <div style={{position: 'absolute', left: 136, top: 26, fontSize: 34, fontWeight: 650, color: INK, letterSpacing: '-0.015em'}}>Neue Reservierung</div>
        <div style={{position: 'absolute', left: 136, top: 74, fontSize: 29, fontWeight: 450, color: GRAU}}>Heute, 19:30 Uhr · 2 Personen</div>
        <div style={{position: 'absolute', right: 32, top: 30, fontSize: 24, color: GRAU}}>jetzt</div>
      </div>}
      {f >= T.marke - 2 && f < T.zurueck + 24 && <div style={{position: 'absolute', left: 0, width: 1080, top: 860, textAlign: 'center', opacity: 1 - lauf(f, T.zurueck - 22, T.zurueck - 2, EASE.in), transform: `scale(${1 + 0.05 * kl((f - T.marke) / 140)})`}}>
        <div style={{fontSize: 176, fontWeight: 800, letterSpacing: '0.04em', color: INK, lineHeight: 1}}>{[...'FOAV'].map((b, i) => { const p = i === 1 ? fed(f, T.marke - 10, 10, 150) : fed(f, T.marke + i * 5, 13, 180); return <span key={i} style={{display: 'inline-block', opacity: kl(p * 1.6), transform: `translateY(${i === 1 ? 0 : (1 - p) * 90}px) scale(${(i === 1 ? 0.08 : 0.6) + (i === 1 ? 0.92 : 0.4) * p})`, filter: p < 0.95 ? `blur(${(1 - kl(p)) * 16}px)` : undefined}}>{b}</span>; })}</div>
        <div style={{marginTop: 26, fontSize: 46, fontWeight: 500, color: GRAU, letterSpacing: '-0.02em', opacity: ruhig(f, T.marke + 26), transform: `translateY(${(1 - ruhig(f, T.marke + 26)) * 30}px)`}}>Websites für deinen Laden.</div>
      </div>}
    </AbsoluteFill>
  );
};
