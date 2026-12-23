import React from 'react';
import {AbsoluteFill, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';

/**
 * Website-Film im klaren Stil. Erst eine echte, veraltete Seite mit ihren Fehlern, dann dreht sich die Karte zur neuen Seite:
 * sie baut sich auf, scrollt, nimmt eine Reservierung an, wird zum Handy. Zum Schluss Vorher gegen Nachher.
 * Alles HTML und Vektor; die Kamera steht nie still.
 */
const T = LVOR.klar;
const INK = '#1D1D1F'; const GRAU = '#86868B'; const HELL = '#F5F5F7'; const NACHT = '#0B0B0E'; const BLAU = '#2F6BEA';
const SERIF = 'Instrument Serif'; const ALT2 = '"DejaVu Sans", sans-serif';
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
  const ruck = lauf(f, 104, 150) * 250; const G = '#8A8F98'; const SANS = '"DejaVu Sans", sans-serif';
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
      <div style={{position: 'absolute', left: 30, right: 30, bottom: 24, background: '#fff', border: '1px solid #D8DCE2', borderRadius: 8, boxShadow: '0 8px 30px rgba(0,0,0,.18)', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 18, fontFamily: SANS, fontSize: 16, color: '#555', opacity: 1 - lauf(f, 92, 104)}}><div style={{flex: 1}}>Diese Website verwendet Cookies, um Ihnen das beste Erlebnis zu bieten.</div><div style={{padding: '10px 22px', background: '#5B7CB8', color: '#fff', borderRadius: 6, fontWeight: 700}}>Akzeptieren</div></div>
    </div>
  );
};

const VLEN = 360;
const KARTEN = [['clip-makro.jpg', 'Buttercroissant', 'Jeden Morgen frisch'], ['handyfoto.png', 'Frühstück', 'Croissant und Flat White'], ['gleich/kuchen.jpg', 'Apfelkuchen', 'Nach Hausrezept']] as const;
/** Die neue Seite. Fließt mit der Breite (Desktop → Handy), scrollt über `roll`. */
const NeueSeite: React.FC<{f: number; W: number; roll: number; druck: number; fertig: boolean; voll: number}> = ({f, W, roll, druck, fertig, voll}) => {
  const m = kl((760 - W) / 240); const rand = mix(44, 28, m); const hero = mix(mix(600, 640, m), 1090, voll); const kw = mix((W - 88 - 40) / 3, 290, m); let n = 0;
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
        <div style={{marginTop: 30, height: 96, borderRadius: 48, background: fertig ? '#fff' : BLAU, color: fertig ? INK : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 31, fontWeight: 650, letterSpacing: '-0.015em', transform: `scale(${1 - 0.06 * druck})`}}>{fertig ? 'Angefragt ✓' : 'Anfragen'}</div>
      </div>
      <div style={{padding: `34px ${rand}px 300px`, fontSize: 22, color: GRAU}}>Mo–Sa 7–18 Uhr · So 8–16 Uhr · Am Markt 4</div>
    </div>
  );
};

export const Klar: React.FC = () => {
  const f = useCurrentFrame(); const bereit = useFontReady(); if (!bereit) return <AbsoluteFill style={{background: HELL}} />;
  const fo = f >= T.zurueck ? f - T.frames : f; // alte Seite: Ende läuft in den Anfang
  // ── Grund: hell → Nacht (Kreis öffnet sich bei der Drehung) → hell ──
  const nacht = lauf(f, T.dreh + 12, T.dreh + 50, EASE.inOut); const tag = lauf(f, T.handy - 8, T.handy + 32, EASE.inOut); const dunkel = nacht > 0.5 && tag < 0.5; const schrift = dunkel ? '#FFFFFF' : INK;
  // ── Kamera: schiebt immer, zwei schnelle Züge auf Details ──
  const zug1 = lauf(f, T.zoom, T.zoom + 9, EASE.in) * (1 - lauf(f, T.roll2 - 14, T.roll2 + 12)); const zug2 = lauf(f, T.tipp - 34, T.tipp - 22, EASE.in) * (1 - lauf(f, T.tipp + 12, T.tipp + 34));
  const schub = 0.05 * kl((fo + 40) / 240) + 0.04 * kl((f - T.neu) / 340) * (1 - tag) + 0.05 * kl((f - T.handy) / 260) * (f >= T.handy ? 1 : 0);
  const cam = 1 + schub + 0.36 * zug1 + 0.3 * zug2 - 0.05 * huegel(f, T.dreh - 6, T.dreh + 34) + 0.06 * fed(f, T.faellt + 6, 13, 160) * (1 - lauf(f, T.zu, T.zu + 20));
  const cx = 540; const cyK = mix(mix(960, 1180, zug1), 1290, zug2);
  // ── Alte Karte ──
  const altDa = fo >= -44 && fo < T.dreh + 16; const altRein = fed(fo, -40, 17, 120); const dreh = lauf(f, T.dreh, T.dreh + 15, EASE.in); const stoss = T.fehler.reduce((a, t) => a + huegel(f, t, t + 12) * 0.018, 0);
  // ── Neue Form: Karte → Handy → Punkt ──
  const neuDa = f >= T.dreh + 14 && f < T.marke + 16; const auf = fed(f, T.dreh + 15, 15, 120); const p3 = fed(f, T.handy, 17, 105, 1.1); const p4 = lauf(f, T.zu, T.zu + 24, EASE.inOut);
  const w = mix(mix(920, 500, p3), 46, p4); const h = mix(mix(1080, 1060, p3), 46, p4); const rad = mix(mix(44, 82, p3), 23, p4); const rand = 12 * kl(p3) * (1 - p4); const voll = f < T.raus ? 1 : 1 - fed(f, T.raus, 19, 95, 1.1); const kopf = 70 * (1 - kl(p3 * 1.5)) * (1 - kl(voll));
  const vgl = fed(f, T.vergleich, 18, 110) * (1 - fed(f, T.faellt + 4, 15, 130)); const fx = 540 + 205 * vgl; const fs = 1 - 0.2 * vgl; const fy = mix(1010, 960, p4);
  const yaw = -90 * (1 - auf) + Math.sin(f / 44) * 3.2 * (1 - kl(voll)) + huegel(f, T.handy, T.handy + 50) * -16 + 7 * vgl; const pitch = Math.cos(f / 58) * 2 + huegel(f, T.handy, T.handy + 50) * 5;
  const zurueck = lauf(f, T.handy - 12, T.handy + 26); const roll = (lauf(f, T.roll1, T.roll1 + 52) * 520 + lauf(f, T.roll2, T.roll2 + 50) * 170) * (1 - zurueck) + lauf(f, T.roll3, T.roll3 + 84) * 760 - lauf(f, T.vergleich - 10, T.vergleich + 40) * 760;
  const druck = huegel(f, T.tipp, T.tipp + 16); const fertig = f >= T.tipp + 8;
  const zp = lauf(f, T.zeiger, T.tipp - 2, EASE.inOut); const zweg = lauf(f, T.tipp + 20, T.tipp + 40, EASE.in); const zx = mix(960, 610, zp) + 60 * Math.sin(zp * Math.PI); const zy = mix(1700, 1318, zp);
  const me = fed(f, T.meldung, 15, 150) * (1 - lauf(f, T.handy - 30, T.handy - 14, EASE.in));
  // Alte Karte im Vergleich (klein, links), fällt dann weg
  const fall = lauf(f, T.faellt, T.faellt + 30, EASE.in); const altKlein = f >= T.vergleich - 2 && f < T.faellt + 32; const ak = fed(f, T.vergleich + 4, 16, 120);
  return (
    <AbsoluteFill style={{background: HELL, fontFamily: FONT.family, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(900px 900px at ${50 + 14 * Math.sin(f / 90)}% ${44 + 8 * Math.cos(f / 70)}%, #FFFFFF 0%, rgba(255,255,255,0) 70%)`}} />
      {nacht > 0 && tag < 1 && <div style={{position: 'absolute', inset: 0, background: NACHT, clipPath: tag > 0 ? `circle(${(1 - tag) * 1300}px at 540px 1010px)` : `circle(${nacht * 1300}px at 540px 1010px)`}}><div style={{position: 'absolute', inset: 0, background: `radial-gradient(1000px 1000px at ${50 + 18 * Math.sin(f / 80)}% ${52 + 8 * Math.cos(f / 60)}%, #1B2238 0%, rgba(11,11,14,0) 70%)`}} /></div>}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cyK}px`, transform: `scale(${cam})`}}>
        {altDa && (
          <div style={{position: 'absolute', left: 80, top: 480, width: 920, height: 1060, borderRadius: 14, overflow: 'hidden', background: '#fff', boxShadow: '0 50px 110px rgba(20,22,40,.22), 0 2px 8px rgba(20,22,40,.1)', opacity: kl(altRein * 2), transform: `perspective(2200px) translateY(${(1 - altRein) * 620}px) rotateY(${-7 + Math.sin(fo / 46) * 3 + dreh * 96}deg) rotateX(${(1 - altRein) * 24 + Math.cos(fo / 52) * 1.8}deg) scale(${(1 + stoss) * (1 - 0.2 * dreh)})`, filter: dreh > 0.04 ? `blur(${dreh * 7}px)` : undefined}}>
            <div style={{height: 54, background: '#F1F3F5', borderBottom: '1px solid #DDE0E4', display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px'}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#CDD1D7'}} />)}<div style={{flex: 1, marginLeft: 16, height: 32, borderRadius: 16, background: '#fff', fontFamily: ALT2, fontSize: 17, lineHeight: '32px', paddingLeft: 16, color: '#777'}}>cafe-morgenduft.baukasten-seite.de</div></div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 54, bottom: 0}}><AlteSeite f={fo} /></div>
          </div>
        )}
        {altDa && <>
          <Schild f={f} at={T.fehler[0]} out={T.dreh - 22} x={640} y={640} text="Vorlage wie tausend andere" dreh={5} farbe={INK} kreuz />
          <Schild f={f} at={T.fehler[1]} out={T.dreh - 18} x={330} y={1010} text="Hier steht Ihr Text" dreh={-4} farbe={INK} kreuz />
          <Schild f={f} at={T.fehler[2]} out={T.dreh - 14} x={700} y={1370} text="Reservieren? Nur per Anruf" dreh={3} farbe={INK} kreuz />
        </>}
        {altKlein && (
          <div style={{position: 'absolute', left: 80, top: 480, width: 920, height: 1060, borderRadius: 14, overflow: 'hidden', background: '#fff', boxShadow: '0 40px 90px rgba(20,22,40,.2)', opacity: kl(ak * 2), transform: `translate(${mix(-900, -262, ak)}px, ${fall * 1500 - 20}px) perspective(2200px) rotateY(${12 - 6 * ak}deg) rotate(${-4 - fall * 26}deg) scale(0.46)`, filter: 'saturate(.8)'}}><AlteSeite f={f - T.vergleich} /></div>
        )}
        {neuDa && (
          <div style={{position: 'absolute', left: fx - w / 2, top: fy - h / 2, width: w, height: h, borderRadius: rad + rand, background: rand > 0.5 ? '#141416' : p4 > 0.75 ? BLAU : '#fff', opacity: 1 - lauf(f, T.marke - 4, T.marke + 12), transform: `perspective(2200px) rotateY(${yaw}deg) rotateX(${pitch}deg) scale(${(0.8 + 0.2 * kl(auf)) * fs * mix(1, 1.98, voll)})`, filter: auf < 0.9 ? `blur(${(1 - kl(auf)) * 8}px)` : undefined, boxShadow: dunkel ? '0 60px 140px rgba(0,0,0,.6), 0 0 0 1.5px rgba(255,255,255,.08)' : '0 50px 120px rgba(20,22,40,.2), 0 2px 8px rgba(20,22,40,.08)'}}>
            <div style={{position: 'absolute', left: rand, top: rand, width: w - 2 * rand, height: h - 2 * rand, borderRadius: rad, background: p4 > 0.75 ? BLAU : '#fff', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: kopf, width: w - 2 * rand, height: h - 2 * rand - kopf, overflow: 'hidden', opacity: 1 - kl(p4 * 2.4)}}><NeueSeite f={f} W={w - 2 * rand} roll={roll} druck={druck} fertig={fertig} voll={kl(voll)} /></div>
              {kopf > 1 && <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: kopf, background: '#FBFBFD', borderBottom: '1.5px solid #E8E8ED'}}>{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 28 + i * 26, top: kopf / 2 - 8, width: 16, height: 16, borderRadius: 8, background: '#D9D9DE'}} />)}<div style={{position: 'absolute', left: '50%', marginLeft: -180, top: kopf / 2 - 21, width: 360, height: 42, borderRadius: 21, background: '#F0F0F3', textAlign: 'center', lineHeight: '42px', fontSize: 22, fontWeight: 500, color: GRAU}}>morgenduft.de</div></div>}
              {p3 > 0.3 && <div style={{position: 'absolute', left: '50%', marginLeft: -62, top: 18, width: 124, height: 36, borderRadius: 18, background: '#141416', opacity: kl(p3 * 2 - 1) * (1 - kl(p4 * 3))}} />}
            </div>
          </div>
        )}
        {neuDa && <>
          <Schild f={f} at={T.satz3 + 34} out={T.roll1 - 6} x={770} y={640} text="Dein Stil" dreh={4} farbe={BLAU} />
          <Schild f={f} at={T.bilder + 34} out={T.roll2 - 16} x={690} y={830} text="Deine Fotos" dreh={-3} farbe={BLAU} />
        </>}
        {f >= T.zeiger && zweg < 1 && <div style={{position: 'absolute', left: zx - 34, top: zy - 34, width: 68, height: 68, borderRadius: 34, background: 'rgba(255,255,255,.3)', border: '3px solid rgba(255,255,255,.95)', boxShadow: '0 6px 18px rgba(0,0,0,.3)', opacity: kl((f - T.zeiger) / 10) * (1 - zweg), transform: `scale(${1 - 0.24 * druck})`}} />}
      </div>
      {/* Sätze und Meldung stehen fest über der Kamera */}
      <Worte f={fo} zeilen={['Deine Website?']} at={-34} out={T.satz2 - 12} y={330} size={120} />
      <Worte f={f} zeilen={['Sieht aus wie', 'jede andere.']} at={T.satz2} out={T.dreh - 8} y={330} size={98} />
      <Worte f={f} zeilen={['Neu gebaut.', 'Für deinen Laden.']} at={T.satz3} out={T.zoom - 8} y={330} size={98} farbe={schrift} />
      <Worte f={f} zeilen={['Und sie arbeitet', 'für dich.']} at={T.satz4} out={T.handy - 16} y={330} size={98} farbe={schrift} />
      <Worte f={f} zeilen={['Auch am Handy.']} at={T.satz5} out={T.vergleich - 12} y={330} size={104} farbe={schrift} />
      <Worte f={f} zeilen={['Vorher.']} at={T.vergleich + 4} out={T.faellt - 6} y={420} size={84} x={292} farbe={GRAU} />
      <Worte f={f} zeilen={['Nachher.']} at={T.vergleich + 16} out={T.zu - 10} y={mix(420, 330, fed(f, T.faellt + 4, 16, 130))} size={mix(84, 110, fed(f, T.faellt + 4, 16, 130))} x={mix(745, 540, fed(f, T.faellt + 4, 16, 130))} />
      {me > 0.01 && <div style={{position: 'absolute', left: 150, top: mix(300, 500, me), width: 780, height: 136, borderRadius: 42, background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.45)', opacity: kl(me * 1.6), transform: `scale(${0.8 + 0.2 * me})`}}>
        <div style={{position: 'absolute', left: 24, top: 24, width: 88, height: 88, borderRadius: 24, background: BLAU, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="46" height="46" viewBox="0 0 46 46"><rect x="6" y="11" width="34" height="26" rx="5" fill="none" stroke="#fff" strokeWidth="3.5" /><path d="M7 14l16 13 16-13" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" /></svg></div>
        <div style={{position: 'absolute', left: 136, top: 26, fontSize: 34, fontWeight: 650, color: INK, letterSpacing: '-0.015em'}}>Neue Reservierung</div>
        <div style={{position: 'absolute', left: 136, top: 74, fontSize: 29, fontWeight: 450, color: GRAU}}>Heute, 19:30 Uhr · 2 Personen</div>
        <div style={{position: 'absolute', right: 32, top: 30, fontSize: 24, color: GRAU}}>jetzt</div>
      </div>}
      {f >= T.marke - 2 && f < T.zurueck + 24 && <div style={{position: 'absolute', left: 0, width: 1080, top: 860, textAlign: 'center', opacity: 1 - lauf(f, T.zurueck - 22, T.zurueck - 2, EASE.in), transform: `scale(${1 + 0.05 * kl((f - T.marke) / 140)})`}}>
        <div style={{fontSize: 176, fontWeight: 800, letterSpacing: '0.04em', color: INK, lineHeight: 1}}>{[...'FOAV'].map((b, i) => { const p = fed(f, T.marke + i * 5, 13, 180); return <span key={i} style={{display: 'inline-block', opacity: kl(p * 1.6), transform: `translateY(${(1 - p) * 90}px) scale(${0.6 + 0.4 * p})`, filter: p < 0.95 ? `blur(${(1 - kl(p)) * 16}px)` : undefined}}>{b}</span>; })}</div>
        <div style={{marginTop: 26, fontSize: 46, fontWeight: 500, color: GRAU, letterSpacing: '-0.02em', opacity: ruhig(f, T.marke + 26), transform: `translateY(${(1 - ruhig(f, T.marke + 26)) * 30}px)`}}>Websites für deinen Laden.</div>
      </div>}
    </AbsoluteFill>
  );
};
