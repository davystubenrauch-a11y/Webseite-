import {loadFont} from '@remotion/fonts';
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/**
 * Die alte Seite im Website-Reel (Gründer 22.12.: „eine Seite, die viele schon haben und sich wundern, warum sie schlecht ist“).
 * Absichtlich keine Ruine, sondern eine gewöhnliche Baukasten-Seite: hübsches Foto, Willkommenstext, Karte als PDF, Tisch nur am Telefon.
 * Rendern: npm run stills -- Schirm-Alt 0 --only --scale=3 und Schirm-AltLang, dann als JPG nach public/screens/klar/.
 */
void loadFont({family: 'Lora', url: staticFile('fonts/baukasten/lora-latin-400-normal.woff2'), weight: '400'});
void loadFont({family: 'Open Sans', url: staticFile('fonts/baukasten/open-sans-latin-400-normal.woff2'), weight: '400'});
void loadFont({family: 'Open Sans', url: staticFile('fonts/baukasten/open-sans-latin-600-normal.woff2'), weight: '600'});

export const ALTSEITE = {w: 393, h: 852, lang: 1640} as const;
const BRAUN = '#8A6F5C';
const TEXT = '#5F5F5F';
const strich: React.CSSProperties = {width: 54, height: 2, backgroundColor: BRAUN, margin: '16px auto 22px'};
const Titel: React.FC<{readonly children: React.ReactNode}> = ({children}) => (
  <>
    <div style={{fontFamily: 'Lora', fontSize: 31, color: '#333333'}}>{children}</div>
    <div style={strich} />
  </>
);
const Absatz: React.FC<{readonly children: React.ReactNode}> = ({children}) => <div style={{fontSize: 16.5, lineHeight: 1.62, color: TEXT}}>{children}</div>;
const Knopf: React.FC<{readonly children: React.ReactNode}> = ({children}) => <div style={{display: 'inline-block', marginTop: 26, padding: '15px 30px', backgroundColor: BRAUN, color: '#FFFFFF', fontSize: 16, fontWeight: 600}}>{children}</div>;
const Pfeil: React.FC<{readonly links?: boolean}> = ({links}) => (
  <svg width="16" height="28" viewBox="0 0 16 28" style={{position: 'absolute', top: 226, [links ? 'left' : 'right']: 14}}>
    <path d={links ? 'M14 2 2 14l12 12' : 'M2 2l12 12L2 26'} fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2" />
  </svg>
);

export const AltSeite: React.FC<{readonly cookies: boolean}> = ({cookies}) => (
  <AbsoluteFill style={{backgroundColor: '#FFFFFF', fontFamily: 'Open Sans', textAlign: 'center'}}>
    <div style={{height: 122, flexShrink: 0, paddingTop: 58, position: 'relative', boxSizing: 'border-box'}}>
      <div style={{fontFamily: 'Lora', fontSize: 25, color: '#333333', lineHeight: '58px', textAlign: 'left', paddingLeft: 22}}>Café Morgenduft</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', right: 22, top: 78 + i * 8, width: 27, height: 2.6, backgroundColor: '#444444'}} />
      ))}
    </div>
    <div style={{position: 'relative', height: 470, flexShrink: 0, overflow: 'hidden'}}>
      <Img src={staticFile('screens/morgenduft/raum-01.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 66%', filter: 'brightness(1.18) saturate(0.72) contrast(0.92)'}} />
      <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.44)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 122, color: '#FFFFFF'}}>
        <div style={{fontFamily: 'Lora', fontSize: 43, lineHeight: 1.16}}>
          Herzlich
          <br />
          willkommen
        </div>
        <div style={{fontSize: 18, marginTop: 16}}>in unserem gemütlichen Café</div>
        <div style={{display: 'inline-block', marginTop: 28, padding: '12px 28px', border: '2px solid #FFFFFF', fontSize: 16, fontWeight: 600}}>Mehr erfahren</div>
      </div>
      <Pfeil links />
      <Pfeil />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 20, display: 'flex', gap: 10, justifyContent: 'center'}}>
        {[1, 0.45, 0.45].map((o, i) => (
          <div key={i} style={{width: 9, height: 9, borderRadius: 5, backgroundColor: '#FFFFFF', opacity: o}} />
        ))}
      </div>
    </div>
    <div style={{padding: '50px 30px 0'}}>
      <Titel>Über uns</Titel>
      <Absatz>Genießen Sie in gemütlicher Atmosphäre Kaffee und Kuchen für die ganze Familie. Unser freundliches Team freut sich auf Ihren Besuch!</Absatz>
    </div>
    <div style={{marginTop: 50, padding: '48px 30px 54px', backgroundColor: '#F5F2EF'}}>
      <Titel>Speisekarte</Titel>
      <Absatz>Unsere aktuelle Karte finden Sie hier zum Herunterladen.</Absatz>
      <Knopf>Speisekarte (PDF)</Knopf>
    </div>
    <div style={{padding: '48px 30px 54px'}}>
      <Titel>Reservierung</Titel>
      <Absatz>Reservierungen nehmen wir gerne telefonisch während unserer Öffnungszeiten entgegen.</Absatz>
      <Knopf>Jetzt anrufen</Knopf>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 116, backgroundColor: '#3A3532', color: 'rgba(255,255,255,0.75)', fontSize: 14, paddingTop: 34}}>© Café Morgenduft · Impressum · Datenschutz</div>
    {cookies ? (
      <div style={{position: 'absolute', left: 0, right: 0, top: ALTSEITE.h - 152, height: 152, backgroundColor: '#FFFFFF', boxShadow: '0 -4px 24px rgba(0,0,0,0.2)', textAlign: 'left', padding: '20px 22px', boxSizing: 'border-box'}}>
        <div style={{fontSize: 15, lineHeight: 1.45, color: TEXT}}>Diese Website verwendet Cookies, um Ihnen das beste Erlebnis zu bieten.</div>
        <div style={{display: 'flex', gap: 12, marginTop: 14}}>
          <div style={{flex: 1, textAlign: 'center', backgroundColor: BRAUN, color: '#FFFFFF', fontSize: 15, fontWeight: 600, padding: '10px 0'}}>Akzeptieren</div>
          <div style={{flex: 1, textAlign: 'center', border: '1.5px solid #C9C2BC', color: TEXT, fontSize: 15, padding: '9px 0'}}>Einstellungen</div>
        </div>
      </div>
    ) : null}
  </AbsoluteFill>
);
export const SchirmAlt: React.FC = () => <AltSeite cookies />;
export const SchirmAltLang: React.FC = () => <AltSeite cookies={false} />;
