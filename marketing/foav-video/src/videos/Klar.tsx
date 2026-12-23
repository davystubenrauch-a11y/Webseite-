import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {EASE, FONT, LVOR} from '../tokens/foav-motion-tokens';

/** Website-Film im klaren Stil: heller Grund, eine Form, die sich verwandelt (Punkt → Adressleiste → Seite → Handy → Punkt). Nur Vektor, nichts Leuchtendes. */
const T = LVOR.klar;
const INK = '#1D1D1F'; const GRAU = '#86868B'; const GRUND = '#F5F5F7'; const BLAU = '#2F6BEA'; const BLOCK = '#E4E4E9';
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const kl = (v: number) => Math.min(1, Math.max(0, v));
const lauf = (f: number, a: number, b: number, e: (n: number) => number = EASE.inOut) => interpolate(f, [a, b], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const fed = (f: number, at: number, d = 17, s = 150, m = 1) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {damping: d, stiffness: s, mass: m}}));
const ruhig = (f: number, at: number) => (f < at ? 0 : spring({frame: f - at, fps: 60, config: {damping: 200, stiffness: 190, mass: 0.7}}));

/** Wörter kommen einzeln: steigen, werden scharf, die Zeile rückt nach. */
const Worte: React.FC<{f: number; zeilen: readonly string[]; at: number; out: number; y: number; size: number; schritt?: number; farbe?: string}> = ({f, zeilen, at, out, y, size, schritt = 7, farbe = INK}) => {
  if (f < at - 2 || f > out + 26) return null; const weg = lauf(f, out, out + 22, EASE.in); let n = 0;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y - (zeilen.length * size * 1.08) / 2, textAlign: 'center', fontFamily: FONT.family, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.035em', color: farbe, opacity: 1 - weg, transform: `translateY(${-70 * weg}px) scale(${1 - 0.06 * weg})`, filter: weg > 0.01 ? `blur(${14 * weg}px)` : undefined}}>
      {zeilen.map((z, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>
          {z.split(' ').map((w, j) => { const p = ruhig(f, at + n++ * schritt); return <span key={j} style={{display: 'inline-block', marginRight: '0.24em', opacity: kl(p * 1.6), transform: `translateY(${(1 - p) * size * 0.42}px)`, filter: p < 0.97 ? `blur(${(1 - p) * 12}px)` : undefined}}>{w}</span>; })}
        </div>
      ))}
    </div>
  );
};

type R = readonly [number, number, number, number, number];
const rm = (a: R, b: R, t: number): R => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t), mix(a[4], b[4], t)];
const Kasten: React.FC<{r: R; bg?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({r, bg, children, style}) => <div style={{position: 'absolute', left: r[0], top: r[1], width: Math.max(0, r[2]), height: Math.max(0, r[3]), borderRadius: r[4], background: bg, overflow: 'hidden', ...style}}>{children}</div>;

/** Die Seite in der Form. e: 0 Baukasten-Gerüst … 1 fertig gestaltet. Rechnet aus Breite und Höhe, fließt also beim Verwandeln mit. */
const Seite: React.FC<{f: number; W: number; H: number; e: (i: number) => number; druck: number; fertig: number}> = ({W, H, e, druck, fertig}) => {
  const schmal = kl((760 - W) / 240); const m = 44; const hh = H * mix(0.52, 0.44, schmal);
  const bild = rm([m, 96, W - 2 * m, 300, 26], [0, 0, W, hh, 0], e(0));
  const t1 = rm([m, 440, W * 0.62, 46, 12], [m, hh + mix(46, 40, schmal), W - 2 * m, 150, 0], e(1));
  const t2 = rm([m, 510, W * 0.42, 30, 10], [m, hh + mix(212, 196, schmal), W - 2 * m, mix(44, 84, schmal), 0], e(2));
  const kw = (W - 2 * m - 40) / 3; const ky = hh + mix(300, 312, schmal);
  const k = [0, 1, 2].map((i) => rm([m + i * (kw + 20), 590, kw, H - 640, 22], i === 0 ? [m, ky, mix(330, W - 2 * m, schmal), 92, 46] : [mix(m + 354 + (i - 1) * 222, m + (i - 1) * ((W - 2 * m + 16) / 2), schmal), ky + mix(14, 116, schmal), mix(206, (W - 2 * m - 16) / 2, schmal), 64, 32], e(3 + i)));
  const hs = mix(66, 58, schmal);
  return (
    <>
      <Kasten r={bild} bg={BLOCK}><Img src={staticFile('photos/clip-milch.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: kl(e(0) * 1.4), transform: `scale(${1.12 - 0.12 * e(0)})`}} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.34), rgba(0,0,0,0) 34%)', opacity: e(0)}} /></Kasten>
      {/* Kopfzeile: erst graue Striche, dann Name und Menü */}
      <div style={{position: 'absolute', left: m, top: 34, right: m, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{position: 'relative', width: 260, height: 40}}><div style={{position: 'absolute', left: 0, top: 8, width: 150, height: 24, borderRadius: 8, background: BLOCK, opacity: 1 - e(0)}} /><div style={{position: 'absolute', left: 0, top: -6, fontFamily: 'Instrument Serif', fontSize: 44, color: '#fff', opacity: e(0), whiteSpace: 'nowrap'}}>Morgenduft</div></div>
        <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>{[0, 1, 2].map((i) => <div key={i} style={{width: mix(54, 40, schmal), height: mix(18, 5, e(0)), borderRadius: 9, background: e(0) > 0.5 ? '#fff' : BLOCK, opacity: schmal > 0.5 && e(0) > 0.5 ? 0.95 : 1, display: schmal > 0.6 && i === 2 ? 'none' : 'block'}} />)}</div>
      </div>
      <Kasten r={t1} bg={`rgba(228,228,233,${1 - e(1)})`} style={{overflow: 'visible'}}><div style={{fontFamily: 'Instrument Serif', fontSize: hs, lineHeight: 1.06, color: INK, letterSpacing: '-0.01em', opacity: kl(e(1) * 1.5 - 0.3), whiteSpace: 'nowrap'}}>Frisch gebacken.<br />Jeden Morgen.</div></Kasten>
      <Kasten r={t2} bg={`rgba(228,228,233,${1 - e(2)})`} style={{overflow: 'visible'}}><div style={{fontFamily: FONT.family, fontSize: 28, fontWeight: 450, color: GRAU, opacity: kl(e(2) * 1.5 - 0.3), whiteSpace: schmal > 0.5 ? 'normal' : 'nowrap', lineHeight: 1.3}}>Croissants, Kaffee und ein Platz am Fenster.</div></Kasten>
      <Kasten r={[k[0][0] - (fertig * 0) , k[0][1], k[0][2], k[0][3], k[0][4]]} bg={e(3) > 0.5 ? (fertig > 0.5 ? BLAU : INK) : BLOCK} style={{transform: `scale(${1 - 0.07 * druck})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{fontFamily: FONT.family, fontWeight: 600, fontSize: 30, color: '#fff', opacity: kl(e(3) * 2 - 1), whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>{fertig > 0.5 ? 'Angefragt ✓' : 'Tisch reservieren'}</div></Kasten>
      {[1, 2].map((i) => <Kasten key={i} r={k[i]} bg={e(3 + i) > 0.5 ? '#F0F0F3' : BLOCK} style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{fontFamily: FONT.family, fontWeight: 500, fontSize: 24, color: INK, opacity: kl(e(3 + i) * 2 - 1), whiteSpace: 'nowrap'}}>{i === 1 ? 'Mo–Sa 7–18 Uhr' : 'Speisekarte'}</div></Kasten>)}
    </>
  );
};

export const Klar: React.FC = () => {
  const f0 = useCurrentFrame(); const bereit = useFontReady(); if (!bereit) return <AbsoluteFill style={{background: GRUND}} />;
  const ende = f0 >= T.zurueck; const f = f0;
  // ── Form: Punkt → Leiste → Karte → Handy → Punkt ──
  const da = fed(f, T.punkt, 13, 190); const p1 = fed(f, T.leiste, 17, 130); const p2 = fed(f, T.karte, 19, 110, 1.1); const p3 = fed(f, T.handy, 18, 105, 1.1); const p4 = lauf(f, T.zu, T.zu + 26, EASE.inOut);
  const w = mix(mix(mix(mix(44, 800, p1), 920, p2), 520, p3), 44, p4); const h = mix(mix(mix(mix(44, 136, p1), 1010, p2), 1060, p3), 44, p4); const rad = Math.min(w, h) / 2 < 70 ? Math.min(w, h) / 2 : mix(mix(68, 46, p2), 84, p3) * (1 - p4) + 22 * p4;
  const cy = mix(mix(860, 990, p2), 960, p4); const rand = 12 * kl(p3) * (1 - p4); const kipp = Math.sin(kl((f - T.karte) / 46) * Math.PI) * 5 + Math.sin(kl((f - T.handy) / 46) * Math.PI) * -6;
  const bg = p1 < 0.06 || p4 > 0.8 ? BLAU : '#FFFFFF'; const sichtbar = f >= T.punkt && f < T.marke + 16; const formA = da * (1 - lauf(f, T.marke - 4, T.marke + 14));
  const leisteA = kl(p1 * 2 - 0.6) * (1 - kl(p2 * 3)); const url = 'dein-laden.de'; const zeichen = Math.floor(kl((f - T.tippt) / 44) * url.length); const druck0 = Math.sin(kl((f - (T.karte - 12)) / 14) * Math.PI);
  const kopf = 78 * kl(p2) * (1 - kl(p3 * 1.4)); const iw = w - 2 * rand; const ih = h - 2 * rand - kopf; const e = (i: number) => fed(f, T.echt + i * 5, 20, 120);
  const druck = Math.sin(kl((f - T.tipp) / 16) * Math.PI); const fertig = f >= T.tipp + 8 ? 1 : 0;
  // Zeiger
  const zp = lauf(f, T.zeiger, T.tipp - 2, EASE.inOut); const zweg = lauf(f, T.tipp + 22, T.tipp + 44, EASE.in); const zx = mix(900, 300, zp) + 40 * Math.sin(zp * Math.PI); const zy = mix(1560, cy - h / 2 + kopf + ih * 0.5 + 345, zp);
  // Meldung
  const me = fed(f, T.meldung, 16, 140) * (1 - lauf(f, T.handy - 34, T.handy - 14, EASE.in));
  const marke = [...'FOAV'];
  return (
    <AbsoluteFill style={{background: GRUND, fontFamily: FONT.family}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(900px 900px at 50% 46%, #FFFFFF 0%, rgba(255,255,255,0) 70%)'}} />
      <Worte f={ende ? f - T.frames : f} zeilen={['Deine Website', 'sieht aus wie', 'jede andere?']} at={-40} out={T.raus} y={860} size={112} />
      <Worte f={f} zeilen={['Ein Baukasten?']} at={T.satz1} out={T.echt - 14} y={356} size={92} farbe={GRAU} />
      <Worte f={f} zeilen={['Für dich gebaut.']} at={T.echt + 10} out={T.zeiger + 22} y={356} size={92} />
      <Worte f={f} zeilen={['Und sie arbeitet.']} at={T.tipp + 14} out={T.handy - 18} y={356} size={92} />
      <Worte f={f} zeilen={['Auch am Handy.']} at={T.handy + 12} out={T.zu - 14} y={340} size={92} />
      {sichtbar && (
        <div style={{position: 'absolute', left: 540 - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: rad + rand, background: rand > 0.5 ? '#111113' : bg, opacity: formA, transform: `perspective(2400px) rotateY(${kipp}deg) scale(${(0.4 + 0.6 * da) * (1 - 0.04 * druck0)})`, boxShadow: `0 ${mix(6, 50, kl(p2))}px ${mix(18, 120, kl(p2))}px rgba(20,22,40,${mix(0.16, 0.13, kl(p2))}), 0 2px 6px rgba(20,22,40,.06)`}}>
          <div style={{position: 'absolute', left: rand, top: rand, width: iw, height: h - 2 * rand, borderRadius: rad, background: bg, overflow: 'hidden'}}>
            {/* Adressleiste */}
            {leisteA > 0.01 && <div style={{position: 'absolute', inset: 0, opacity: leisteA}}>
              <div style={{position: 'absolute', left: 54, top: '50%', transform: 'translateY(-50%)', fontSize: 50, fontWeight: 500, letterSpacing: '-0.02em', color: INK, whiteSpace: 'nowrap'}}>{url.slice(0, zeichen)}<span style={{display: 'inline-block', width: 4, height: 54, marginLeft: 4, verticalAlign: -8, background: BLAU, opacity: zeichen < url.length || Math.floor(f / 18) % 2 ? 1 : 0}} /></div>
              <div style={{position: 'absolute', right: 18, top: '50%', width: 100, height: 100, marginTop: -50, borderRadius: 50, background: BLAU, transform: `scale(${fed(f, T.leiste + 10, 12, 200) * (1 - 0.14 * druck0)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="44" height="44" viewBox="0 0 44 44"><path d="M9 22h24M23 11l11 11-11 11" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            </div>}
            {/* Browser-Kopf */}
            {kopf > 1 && <div style={{position: 'absolute', left: 0, top: 0, width: iw, height: kopf, background: '#FBFBFD', borderBottom: '1.5px solid #E8E8ED', opacity: kl(p2 * 2 - 0.8)}}>{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 30 + i * 28, top: kopf / 2 - 8, width: 16, height: 16, borderRadius: 8, background: '#D9D9DE'}} />)}<div style={{position: 'absolute', left: iw / 2 - 190, top: kopf / 2 - 22, width: 380, height: 44, borderRadius: 22, background: '#F0F0F3', textAlign: 'center', lineHeight: '44px', fontSize: 23, fontWeight: 500, color: GRAU}}>{url}</div></div>}
            {p2 > 0.2 && <div style={{position: 'absolute', left: 0, top: kopf, width: iw, height: ih, opacity: kl(p2 * 2.4 - 1) * (1 - kl(p4 * 3))}}><Seite f={f} W={iw} H={ih} e={e} druck={druck} fertig={fertig} /></div>}
            {/* Handy: Insel */}
            {p3 > 0.3 && <div style={{position: 'absolute', left: iw / 2 - 62, top: 20, width: 124, height: 36, borderRadius: 18, background: '#111113', opacity: kl(p3 * 2 - 1) * (1 - kl(p4 * 3))}} />}
          </div>
        </div>
      )}
      {/* Zeiger */}
      {f >= T.zeiger && zweg < 1 && <div style={{position: 'absolute', left: zx - 34, top: zy - 34, width: 68, height: 68, borderRadius: 34, background: 'rgba(29,29,31,.22)', border: '3px solid rgba(255,255,255,.9)', boxShadow: '0 6px 18px rgba(0,0,0,.18)', opacity: kl((f - T.zeiger) / 10) * (1 - zweg), transform: `scale(${1 - 0.22 * druck})`}} />}
      {/* Meldung */}
      {me > 0.01 && <div style={{position: 'absolute', left: 170, top: mix(330, 452, me), width: 740, height: 128, borderRadius: 40, background: 'rgba(255,255,255,.96)', boxShadow: '0 24px 70px rgba(20,22,40,.2), 0 2px 6px rgba(20,22,40,.06)', opacity: kl(me * 1.6), transform: `scale(${0.86 + 0.14 * me})`}}>
        <div style={{position: 'absolute', left: 22, top: 22, width: 84, height: 84, borderRadius: 22, background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="46" height="46" viewBox="0 0 46 46"><rect x="6" y="11" width="34" height="26" rx="5" fill="none" stroke="#fff" strokeWidth="3.5" /><path d="M7 14l16 13 16-13" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" /></svg></div>
        <div style={{position: 'absolute', left: 128, top: 24, fontSize: 32, fontWeight: 650, color: INK, letterSpacing: '-0.015em'}}>Neue Reservierung</div>
        <div style={{position: 'absolute', left: 128, top: 68, fontSize: 28, fontWeight: 450, color: GRAU}}>Heute, 19:30 Uhr · 2 Personen</div>
        <div style={{position: 'absolute', right: 30, top: 28, fontSize: 24, color: GRAU}}>jetzt</div>
      </div>}
      {/* Marke */}
      {f >= T.marke - 2 && f < T.zurueck + 24 && <div style={{position: 'absolute', left: 0, width: 1080, top: 868, textAlign: 'center', opacity: 1 - lauf(f, T.zurueck - 16, T.zurueck + 6, EASE.in)}}>
        <div style={{fontSize: 168, fontWeight: 800, letterSpacing: '0.04em', color: INK, lineHeight: 1}}>{marke.map((b, i) => { const p = fed(f, T.marke + i * 5, 15, 170); return <span key={i} style={{display: 'inline-block', opacity: kl(p * 1.6), transform: `translateY(${(1 - p) * 70}px) scale(${0.7 + 0.3 * p})`, filter: p < 0.96 ? `blur(${(1 - kl(p)) * 14}px)` : undefined}}>{b}</span>; })}</div>
        <div style={{marginTop: 26, fontSize: 44, fontWeight: 500, color: GRAU, letterSpacing: '-0.02em', opacity: ruhig(f, T.marke + 26), transform: `translateY(${(1 - ruhig(f, T.marke + 26)) * 24}px)`}}>Websites für deinen Laden.</div>
      </div>}
    </AbsoluteFill>
  );
};
