import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {FONT} from '../tokens/foav-motion-tokens';

/**
 * „Kreis“: Ein Kreis wandert durch den Film. Er ist das O in jedem Wort: erst ein echtes Foto (LOKAL), dann leer (ONLINE?),
 * dann füllt er als Farbe das Bild (Gefunden.), am Ende ist er das O in FOAV. Alles aus Code und vorhandenen Fotos.
 * Stand: vier Standbilder (Frame 0 bis 3) zur Freigabe, noch keine Animation. Texte in INHALT, Farben in F.
 */
export const F = {hell: '#F3F3F5', tinte: '#0A0B0E', grau: '#6E6E73', hellText: '#F4F5F7', blauTief: '#0A1BC4', blau: '#2563EB', blauHell: '#7CB2FF', warm: '#FF5A36'} as const;
export const INHALT = {
  wort1: ['L', 'O', 'KAL.'], unter1: 'Bei dir schmeckt’s.', foto: 'photos/satz-croissant.jpg',
  wort2: ['', 'O', 'NLINE?'], unter2: 'Da ist nichts.',
  wort3: 'Gefunden.', suche: 'Café in der Nähe', treffer: ['Dein Laden', 'Jetzt geöffnet'],
  logo: ['F', 'O', 'AV'], claim: ['Websites für', 'deinen Laden.'], netz: 'foav.de',
} as const;
const SERIF = '"Instrument Serif", Georgia, serif';

/** Flüssige Farbkugel aus weichen Farbflecken, ganz aus Code. */
export const Kugel: React.FC<{d: number; f?: number}> = ({d, f = 0}) => {
  const fleck = (x: number, y: number, g: number, c: string, o = 1): React.CSSProperties => ({position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${g}%`, height: `${g}%`, borderRadius: '50%', background: c, opacity: o, filter: `blur(${d * 0.09}px)`});
  const w = f / 40;
  return (
    <div style={{width: d, height: d, borderRadius: '50%', overflow: 'hidden', position: 'relative', background: F.blauTief, boxShadow: `0 ${d * 0.1}px ${d * 0.28}px rgba(37,99,235,.38)`}}>
      <div style={fleck(-8 + 6 * Math.sin(w), 34 + 5 * Math.cos(w), 82, F.blau)} />
      <div style={fleck(34 + 8 * Math.cos(w * 0.8), -18 + 6 * Math.sin(w * 1.2), 70, F.blauHell, 0.95)} />
      <div style={{...fleck(50 + 5 * Math.sin(w * 1.3), 52 + 6 * Math.cos(w * 0.7), 62, F.warm, 0.8), filter: `blur(${d * 0.16}px)`}} />
      <div style={fleck(8, 62, 44, '#061089', 0.9)} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,.75), rgba(255,255,255,0) 30%), radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(3,8,60,.55) 100%)'}} />
    </div>
  );
};

/** Ein Wort, in dem das O durch ein Bild ersetzt ist. `gross` = wie weit der Kreis über die Buchstabenhöhe hinausragt. */
const Wort: React.FC<{teile: readonly string[]; size: number; farbe: string; gross?: number; children: (d: number) => React.ReactNode}> = ({teile, size, farbe, gross = 1, children}) => {
  const d = size * 0.76 * gross;
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.family, fontWeight: 800, fontSize: size, letterSpacing: '-0.045em', lineHeight: 1, color: farbe, whiteSpace: 'nowrap'}}>
      <span>{teile[0]}</span>
      <span style={{width: size * 0.8 * Math.max(1, gross * 0.92), height: size * 0.76, margin: `0 ${size * 0.012}px`, position: 'relative', display: 'inline-block'}}>
        <span style={{position: 'absolute', left: '50%', top: '50%', width: d, height: d, marginLeft: -d / 2, marginTop: -d / 2, display: 'block'}}>{children(d)}</span>
      </span>
      <span>{teile[2]}</span>
    </div>
  );
};
const Unter: React.FC<{farbe: string; children: React.ReactNode}> = ({farbe, children}) => (
  <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 104, lineHeight: 1, color: farbe, textAlign: 'center', marginTop: 54, letterSpacing: '-0.01em'}}>{children}</div>
);
const Mitte: React.FC<{y?: number; children: React.ReactNode}> = ({y = 900, children}) => (
  <div style={{position: 'absolute', left: 0, width: 1080, top: y, transform: 'translateY(-50%)'}}>{children}</div>
);

export const Kreis: React.FC = () => {
  const f = useCurrentFrame();
  useFontReady();
  const bild = Math.min(3, Math.floor(f));
  if (bild === 0)
    return (
      <AbsoluteFill style={{background: F.hell}}>
        <Mitte>
          <Wort teile={INHALT.wort1} size={232} farbe={F.tinte} gross={1.9}>
            {(d) => <div style={{width: d, height: d, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 40px 90px rgba(60,35,10,.32), 0 6px 18px rgba(0,0,0,.14)'}}><Img src={staticFile(INHALT.foto)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>}
          </Wort>
          <Unter farbe={F.grau}>{INHALT.unter1}</Unter>
        </Mitte>
      </AbsoluteFill>
    );
  if (bild === 1)
    return (
      <AbsoluteFill style={{background: F.tinte}}>
        <div style={{position: 'absolute', left: 190, top: 560, width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,.20), rgba(37,99,235,0) 68%)', transform: 'translateX(-300px)'}} />
        <Mitte>
          <Wort teile={INHALT.wort2} size={226} farbe={F.hellText} gross={1.0}>
            {(d) => <div style={{width: d, height: d, borderRadius: '50%', border: `${d * 0.045}px dashed rgba(244,245,247,.5)`, boxSizing: 'border-box', background: 'rgba(255,255,255,.03)'}} />}
          </Wort>
          <Unter farbe="rgba(244,245,247,.55)">{INHALT.unter2}</Unter>
        </Mitte>
      </AbsoluteFill>
    );
  if (bild === 2)
    return (
      <AbsoluteFill style={{background: F.blauTief, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -700, top: -300, transform: 'scale(1)'}}><Kugel d={2500} f={f} /></div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(4,10,80,.25), rgba(4,10,80,0) 40%, rgba(4,10,80,.3))'}} />
        <Mitte y={880}>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 268, lineHeight: 1, color: '#fff', textAlign: 'center', letterSpacing: '-0.02em'}}>{INHALT.wort3}</div>
          <div style={{margin: '76px auto 0', width: 800, height: 132, borderRadius: 66, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 46px', boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(3,8,60,.35)'}}>
            <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke={F.grau} strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5 21 21" /></svg>
            <span style={{fontFamily: FONT.family, fontWeight: 600, fontSize: 58, letterSpacing: '-0.03em', color: F.tinte, marginLeft: 26}}>{INHALT.suche}</span>
          </div>
          <div style={{margin: '26px auto 0', width: 800, height: 190, borderRadius: 44, background: 'rgba(255,255,255,.16)', border: '2px solid rgba(255,255,255,.4)', display: 'flex', alignItems: 'center', padding: '0 44px', boxSizing: 'border-box'}}>
            <div style={{width: 104, height: 104, borderRadius: '50%', overflow: 'hidden', flex: 'none'}}><Img src={staticFile(INHALT.foto)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
            <div style={{marginLeft: 34, fontFamily: FONT.family, color: '#fff'}}>
              <div style={{fontWeight: 700, fontSize: 66, letterSpacing: '-0.035em', lineHeight: 1.05}}>{INHALT.treffer[0]}</div>
              <div style={{fontWeight: 500, fontSize: 44, letterSpacing: '-0.02em', opacity: 0.85, marginTop: 6}}>{INHALT.treffer[1]}</div>
            </div>
          </div>
        </Mitte>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: F.hell}}>
      <Mitte y={900}>
        <Wort teile={INHALT.logo} size={330} farbe={F.tinte} gross={1.04}>{(d) => <Kugel d={d} f={f} />}</Wort>
        <div style={{fontFamily: FONT.family, fontWeight: 700, fontSize: 124, lineHeight: 1.02, letterSpacing: '-0.045em', color: F.tinte, textAlign: 'center', marginTop: 70}}>{INHALT.claim[0]}<br />{INHALT.claim[1]}</div>
        <div style={{margin: '64px auto 0', width: 390, height: 124, borderRadius: 62, background: F.tinte, color: F.hellText, fontFamily: FONT.family, fontWeight: 700, fontSize: 60, letterSpacing: '-0.03em', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{INHALT.netz}</div>
      </Mitte>
    </AbsoluteFill>
  );
};
