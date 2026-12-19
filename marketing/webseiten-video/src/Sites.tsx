// Drei hochwertige Beispiel-Designs (fiktive Betriebe), live im Code gebaut.
import React from 'react';
import { Easing, Img, staticFile } from 'remotion';

const EZ = Easing.bezier(0.22, 1, 0.36, 1);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k = (t: number, a: number, b: number) => EZ(cl((t - a) / (b - a)));
export const SANS = 'Geist, Inter, system-ui, sans-serif';
export const SERIF = 'InstrumentSerif, Georgia, serif';

// Zeile, die von unten aus einer Maske gleitet
const Rise: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; d?: number }> = ({ t, at, children, style, d = 0.9 }) => {
  const p = k(t, at, at + d);
  return <div style={{ overflow: 'hidden', ...style }}><div style={{ transform: `translateY(${(1 - p) * 105}%)` }}>{children}</div></div>;
};
const Fade: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ t, at, children, style, y = 24 }) => {
  const p = k(t, at, at + 0.8);
  return <div style={{ ...style, opacity: p, transform: `${style?.transform ?? ''} translateY(${(1 - p) * y}px)` }}>{children}</div>;
};
const Stars: React.FC<{ size?: number; fill?: string }> = ({ size = 16, fill = '#E8C37A' }) => (
  <span style={{ display: 'inline-flex', gap: 3 }}>{Array.from({ length: 5 }).map((_, i) => (
    <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill={fill} /></svg>))}</span>
);
const green = (g: number) => (g > 0.01 ? `0 0 0 ${4 * g}px rgba(16,185,129,${0.95 * g}), 0 0 ${60 * g}px rgba(16,185,129,${0.6 * g})` : 'none');

// ================= Gastro: Bistro Lindner =================
const CREAM = '#F3ECE1', DARK = '#12100D';
export type BistroFx = { cta?: number; menu?: number; trust?: number; speed?: number };

export const BistroDesktop: React.FC<{ t: number; t0: number; fx?: BistroFx }> = ({ t, t0, fx = {} }) => {
  const { cta = 0, menu = 0, trust = 0, speed = 0 } = fx;
  const tick = 'Mittagstisch  ✦  Abendkarte  ✦  Naturweine  ✦  Terrasse  ✦  Feiern  ✦  ';
  return (
    <div style={{ position: 'absolute', inset: 0, background: DARK, overflow: 'hidden', fontFamily: SANS, color: CREAM }}>
      <Img src={staticFile('gastro-tisch.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.14 - 0.1 * k(t, t0 - 0.3, t0 + 7)})`, filter: 'saturate(1.05) contrast(1.05)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(18,16,13,.92) 0%, rgba(18,16,13,.6) 45%, rgba(18,16,13,.15) 75%), linear-gradient(0deg, rgba(18,16,13,.9) 0%, rgba(18,16,13,0) 35%)' }} />
      {speed > 0 && <div style={{ position: 'absolute', left: 0, top: 0, height: 3, width: `${speed * 100}%`, background: 'linear-gradient(90deg, #F3ECE1, #10B981)', boxShadow: '0 0 14px #10B981', opacity: speed < 1 ? 1 : 0.0 }} />}
      {/* Navigation */}
      <Fade t={t} at={t0} style={{ position: 'absolute', left: 56, right: 56, top: 30, display: 'flex', alignItems: 'center' }} y={-14}>
        <div style={{ fontWeight: 600, fontSize: 19, letterSpacing: 7 }}>LINDNER</div>
        <div style={{ display: 'flex', gap: 38, marginLeft: 330, fontSize: 15, opacity: 0.85 }}><span>Speisekarte</span><span>Über uns</span><span>Kontakt</span></div>
        <div style={{ marginLeft: 'auto', padding: '12px 22px', borderRadius: 999, border: `1px solid rgba(243,236,225,.45)`, fontSize: 15, fontWeight: 500 }}>Tisch reservieren</div>
      </Fade>
      {/* Status-Zeile */}
      <Fade t={t} at={t0 + 0.35} style={{ position: 'absolute', left: 56, top: 128, display: 'flex', gap: 12 }}>
        <div style={{ padding: '9px 16px', borderRadius: 999, background: 'rgba(243,236,225,.1)', border: '1px solid rgba(243,236,225,.22)', backdropFilter: 'blur(14px)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 9 }}>
          <i style={{ width: 8, height: 8, borderRadius: '50%', background: '#34D399', boxShadow: '0 0 10px #34D399', display: 'block' }} />Heute geöffnet · 11–23 Uhr</div>
        <div style={{ padding: '9px 16px', borderRadius: 999, background: 'rgba(243,236,225,.1)', border: '1px solid rgba(243,236,225,.22)', backdropFilter: 'blur(14px)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 10, boxShadow: green(trust), transform: `scale(${1 + 0.06 * trust})`, transformOrigin: '0 50%' }}>
          <Stars size={14} />Google-Bewertungen</div>
      </Fade>
      {/* Titel */}
      <Fade t={t} at={t0 + 0.2} style={{ position: 'absolute', left: 60, top: 300, fontSize: 14, letterSpacing: 4, opacity: 0.8 }}>BISTRO & WEINBAR — MITTEN IN DER STADT</Fade>
      <Rise t={t} at={t0 + 0.25} style={{ position: 'absolute', left: 44, top: 318, height: 330 }}>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 262, lineHeight: 1.2, letterSpacing: -5 }}>Lindner</div>
      </Rise>
      <Fade t={t} at={t0 + 0.6} style={{ position: 'absolute', left: 62, top: 648, width: 520, fontSize: 21, lineHeight: 1.45, color: 'rgba(243,236,225,.82)' }}>Saisonale Küche, mittags und abends. Ihr Tisch ist nur einen Klick entfernt.</Fade>
      {/* Reservierung */}
      <Fade t={t} at={t0 + 0.75} style={{ position: 'absolute', left: 864, top: 400, width: 360, padding: 26, borderRadius: 26, background: 'rgba(24,21,17,.55)', border: '1px solid rgba(243,236,225,.22)', backdropFilter: 'blur(22px)', boxShadow: '0 30px 80px rgba(0,0,0,.45)' }} y={40}>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 34 }}>Tisch reservieren</div>
        {[['Datum', 'Heute'], ['Gäste', '2 Personen'], ['Uhrzeit', '19:30']].map(([a, b]) => (
          <div key={a} style={{ display: 'flex', justifyContent: 'space-between', padding: '13px 0', borderBottom: '1px solid rgba(243,236,225,.14)', fontSize: 16 }}><span style={{ opacity: 0.6 }}>{a}</span><span>{b}</span></div>))}
        <div style={{ marginTop: 18, padding: '16px 0', textAlign: 'center', borderRadius: 999, background: CREAM, color: DARK, fontWeight: 700, fontSize: 17, boxShadow: green(cta), transform: `scale(${1 + 0.05 * cta})` }}>Jetzt reservieren</div>
      </Fade>
      {/* Laufband */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 52, borderTop: '1px solid rgba(243,236,225,.16)', overflow: 'hidden', opacity: k(t, t0 + 0.9, t0 + 1.5) }}>
        <div style={{ position: 'absolute', top: 10, whiteSpace: 'nowrap', fontFamily: SERIF, fontStyle: 'italic', fontSize: 26, color: 'rgba(243,236,225,.7)', transform: `translateX(${-((t * 70) % 1100)}px)` }}>{tick + tick + tick}</div>
      </div>
      {/* Speisekarte (öffnet sofort) */}
      {menu > 0 && <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 540, background: CREAM, color: DARK, padding: '90px 54px', transform: `translateX(${(1 - menu) * 100}%)`, boxShadow: '-30px 0 80px rgba(0,0,0,.4)' }}>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, lineHeight: 1 }}>Speisekarte</div>
        <div style={{ fontSize: 14, letterSpacing: 3, opacity: 0.6, marginTop: 12 }}>ONLINE · OHNE PDF</div>
        {[['Mittagstisch', 'wechselnd, ab 11:30'], ['Abendkarte', 'ab 17:30'], ['Weine', 'offen & Flasche'], ['Desserts', 'hausgemacht']].map(([a, b], i) => (
          <div key={a} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '22px 0', borderBottom: '1px solid rgba(18,16,13,.15)', opacity: k(menu * 2, 0.6 + i * 0.12, 1 + i * 0.12) }}>
            <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: -0.5 }}>{a}</span><span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 22, opacity: 0.7 }}>{b}</span></div>))}
      </div>}
    </div>
  );
};

export const BistroMobile: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => (
  <div style={{ position: 'absolute', inset: 0, background: DARK, overflow: 'hidden', fontFamily: SANS, color: CREAM }}>
    <Img src={staticFile('gastro-tisch.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 620, objectFit: 'cover', objectPosition: '62% 50%', transform: `scale(${1.15 - 0.1 * k(t, t0, t0 + 7)})` }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: 'linear-gradient(0deg, #12100D 0%, rgba(18,16,13,.35) 50%, rgba(18,16,13,.6) 100%)' }} />
    <div style={{ position: 'absolute', left: 26, top: 66, fontWeight: 600, fontSize: 16, letterSpacing: 6 }}>LINDNER</div>
    <div style={{ position: 'absolute', right: 26, top: 66, width: 26, height: 2, background: CREAM, boxShadow: `0 8px 0 ${CREAM}` }} />
    <div style={{ position: 'absolute', left: 26, top: 120, padding: '7px 13px', borderRadius: 999, background: 'rgba(243,236,225,.12)', border: '1px solid rgba(243,236,225,.25)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
      <i style={{ width: 7, height: 7, borderRadius: '50%', background: '#34D399', display: 'block' }} />Heute geöffnet · 11–23 Uhr</div>
    <div style={{ position: 'absolute', left: 26, top: 380, fontSize: 11, letterSpacing: 3, opacity: 0.8 }}>BISTRO & WEINBAR</div>
    <Rise t={t} at={t0 + 0.2} style={{ position: 'absolute', left: 18, top: 392, height: 150 }}><div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, lineHeight: 1.08, letterSpacing: -3 }}>Lindner</div></Rise>
    <div style={{ position: 'absolute', left: 26, right: 26, top: 552, fontSize: 15, lineHeight: 1.45, color: 'rgba(243,236,225,.8)' }}>Saisonale Küche, mittags und abends.</div>
    <div style={{ position: 'absolute', left: 26, right: 26, top: 620, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><Stars size={13} /><span style={{ opacity: 0.75 }}>Google-Bewertungen</span></div>
    {['Mittagstisch', 'Abendkarte', 'Weine'].map((a, i) => (
      <div key={a} style={{ position: 'absolute', left: 26, right: 26, top: 670 + i * 46, paddingBottom: 10, borderBottom: '1px solid rgba(243,236,225,.14)', fontFamily: SERIF, fontStyle: 'italic', fontSize: 24, display: 'flex', justifyContent: 'space-between' }}><span>{a}</span><span style={{ fontFamily: SANS, fontStyle: 'normal', fontSize: 16, opacity: 0.6 }}>→</span></div>))}
    <div style={{ position: 'absolute', left: 18, right: 18, bottom: 22, padding: '17px 0', textAlign: 'center', borderRadius: 999, background: CREAM, color: DARK, fontWeight: 700, fontSize: 17, boxShadow: '0 10px 30px rgba(0,0,0,.4)' }}>Tisch reservieren</div>
  </div>
);

// ================= Studio: Studio Kern (Innenarchitektur) =================
export const StudioDesktop: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const INK = '#1D1B18';
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#ECE7DF', overflow: 'hidden', fontFamily: SANS, color: INK }}>
      <div style={{ position: 'absolute', left: 56, right: 56, top: 32, display: 'flex', alignItems: 'baseline' }}>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 32 }}>Studio Kern</div>
        <div style={{ display: 'flex', gap: 36, marginLeft: 300, fontSize: 15 }}><span>Projekte</span><span>Leistungen</span><span>Studio</span></div>
        <div style={{ marginLeft: 'auto', fontSize: 15, fontWeight: 600, borderBottom: `2px solid ${INK}`, paddingBottom: 3 }}>Erstgespräch →</div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 150, fontSize: 13, letterSpacing: 4, opacity: 0.6 }}>INNENARCHITEKTUR & EINRICHTUNG</div>
      <Rise t={t} at={t0 + 0.15} style={{ position: 'absolute', left: 54, top: 182, height: 130 }}><div style={{ fontSize: 124, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>Räume,</div></Rise>
      <Rise t={t} at={t0 + 0.3} style={{ position: 'absolute', left: 56, top: 300, height: 150 }}><div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 140, lineHeight: 1, letterSpacing: -4 }}>die bleiben.</div></Rise>
      <Fade t={t} at={t0 + 0.6} style={{ position: 'absolute', left: 60, top: 480, width: 470, fontSize: 19, lineHeight: 1.5, opacity: 0.75 }}>Wir planen Wohnungen und Geschäftsräume, die sich nach Ihnen anfühlen. Vom ersten Entwurf bis zur letzten Leuchte.</Fade>
      <Fade t={t} at={t0 + 0.75} style={{ position: 'absolute', left: 60, top: 600, display: 'flex', gap: 14 }}>
        <div style={{ padding: '17px 30px', borderRadius: 999, background: INK, color: '#ECE7DF', fontWeight: 600, fontSize: 17 }}>Erstgespräch buchen</div>
        <div style={{ padding: '17px 26px', borderRadius: 999, border: `1.5px solid ${INK}`, fontWeight: 600, fontSize: 17 }}>Projekte ansehen</div>
      </Fade>
      <div style={{ position: 'absolute', left: 60, right: 600, top: 712, display: 'flex', gap: 30, fontSize: 14 }}>
        {['Analyse', 'Konzept', 'Umsetzung'].map((s, i) => <div key={s} style={{ flex: 1, borderTop: `1.5px solid ${INK}`, paddingTop: 10, opacity: k(t, t0 + 0.9 + i * 0.12, t0 + 1.4 + i * 0.12) }}><b style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 20, fontWeight: 400, marginRight: 8 }}>0{i + 1}</b>{s}</div>)}
      </div>
      <div style={{ position: 'absolute', left: 740, top: 108, width: 480, height: 650, borderRadius: '240px 240px 26px 26px', overflow: 'hidden', clipPath: `inset(${(1 - k(t, t0, t0 + 1.1)) * 100}% 0 0 0 round 240px 240px 26px 26px)` }}>
        <Img src={staticFile('studio-raum.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '42% 50%', transform: `scale(${1.2 - 0.12 * k(t, t0, t0 + 7)})` }} />
      </div>
      <Fade t={t} at={t0 + 1.0} style={{ position: 'absolute', left: 690, top: 640, padding: '14px 20px', borderRadius: 18, background: 'rgba(236,231,223,.85)', backdropFilter: 'blur(14px)', fontSize: 14, boxShadow: '0 20px 50px rgba(0,0,0,.15)' }}>
        <div style={{ opacity: 0.6, fontSize: 12, letterSpacing: 2 }}>PROJEKT</div><div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 24 }}>Wohnen im Altbau</div></Fade>
    </div>
  );
};

// ================= Dienstleistung: Huber Bad & Raum =================
export const ServiceDesktop: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const INK = '#0D0F12', Y = '#FFC83D';
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden', fontFamily: SANS, color: INK }}>
      <div style={{ height: 38, background: INK, color: '#fff', fontSize: 13, display: 'flex', alignItems: 'center', padding: '0 56px', gap: 30 }}>
        <span>Badsanierung aus einer Hand</span><span style={{ opacity: 0.6 }}>Beratung vor Ort</span><span style={{ marginLeft: 'auto', opacity: 0.8 }}>Mo–Fr 7–17 Uhr</span></div>
      <div style={{ position: 'absolute', left: 56, right: 56, top: 62, display: 'flex', alignItems: 'center' }}>
        <div style={{ fontWeight: 900, fontSize: 28, letterSpacing: -1 }}>HUBER<span style={{ fontWeight: 400, fontSize: 18, marginLeft: 10, letterSpacing: 0 }}>Bad & Raum</span></div>
        <div style={{ display: 'flex', gap: 34, marginLeft: 240, fontSize: 15, fontWeight: 500 }}><span>Leistungen</span><span>Ablauf</span><span>Referenzen</span></div>
        <div style={{ marginLeft: 'auto', padding: '13px 22px', borderRadius: 12, background: Y, fontWeight: 700, fontSize: 15 }}>Kostenlose Beratung</div>
      </div>
      <Rise t={t} at={t0 + 0.15} style={{ position: 'absolute', left: 52, top: 170, height: 118 }}><div style={{ fontSize: 112, fontWeight: 800, letterSpacing: -5.5, lineHeight: 1 }}>Ihr neues Bad.</div></Rise>
      <Rise t={t} at={t0 + 0.3} style={{ position: 'absolute', left: 52, top: 284, height: 118 }}><div style={{ fontSize: 112, fontWeight: 800, letterSpacing: -5.5, lineHeight: 1, color: '#B8BEC7' }}>Ohne Chaos.</div></Rise>
      <Fade t={t} at={t0 + 0.6} style={{ position: 'absolute', left: 58, top: 430, width: 520, fontSize: 19, lineHeight: 1.5, color: '#4B5563' }}>Planung, Fliesen, Sanitär und Elektro – ein Ansprechpartner, ein fester Ablauf, ein sauberes Ergebnis.</Fade>
      <Fade t={t} at={t0 + 0.75} style={{ position: 'absolute', left: 58, top: 548, display: 'flex', gap: 12 }}>
        <div style={{ padding: '18px 28px', borderRadius: 14, background: Y, fontWeight: 700, fontSize: 17 }}>Beratung anfragen</div>
        <div style={{ padding: '18px 26px', borderRadius: 14, border: `2px solid ${INK}`, fontWeight: 700, fontSize: 17 }}>Anrufen</div>
      </Fade>
      <div style={{ position: 'absolute', left: 58, right: 640, top: 664, display: 'flex', gap: 14 }}>
        {['Beratung', 'Planung', 'Einbau'].map((s, i) => <div key={s} style={{ flex: 1, padding: '14px 16px', borderRadius: 14, background: '#F3F4F6', fontSize: 15, fontWeight: 600, opacity: k(t, t0 + 0.9 + i * 0.12, t0 + 1.4 + i * 0.12) }}>
          <span style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, borderRadius: 8, background: Y, marginRight: 10, fontSize: 13 }}>{i + 1}</span>{s}</div>)}
      </div>
      <div style={{ position: 'absolute', left: 690, top: 140, width: 534, height: 620, borderRadius: 30, overflow: 'hidden', clipPath: `inset(0 0 0 ${(1 - k(t, t0, t0 + 1.0)) * 100}% round 30px)` }}>
        <Img src={staticFile('bad.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.15 - 0.1 * k(t, t0, t0 + 7)})` }} />
      </div>
      <Fade t={t} at={t0 + 1.0} style={{ position: 'absolute', left: 640, top: 600, padding: '16px 20px', borderRadius: 18, background: '#fff', boxShadow: '0 24px 60px rgba(13,15,18,.18)', fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: 12, background: Y, fontSize: 18 }}>✓</span>
        <span>Fester Ansprechpartner<br /><span style={{ fontWeight: 400, color: '#6B7280', fontSize: 13 }}>vom Aufmaß bis zur Abnahme</span></span></Fade>
    </div>
  );
};
