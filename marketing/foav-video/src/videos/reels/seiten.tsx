import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLOR, TYPE} from '../../tokens/foav-motion-tokens';
import {AlteSeite, NeueSeite} from '../motionfilm/screens';

/**
 * Bildschirminhalte als Standbilder. Sie werden einmal gerendert (`npm run stills -- Schirm-… 0 --only --scale=…`)
 * und liegen dann als Bild in `public/screens/klar/`: Die 3D-Geräte brauchen Texturen, keine DOM-Elemente.
 */
export const LAPTOP = {w: 1512, h: 982} as const;

export const SchirmAlt: React.FC = () => <AlteSeite />;
export const SchirmNeu: React.FC = () => <NeueSeite />;

const seite: React.CSSProperties = {backgroundColor: COLOR.studioWhite, fontFamily: TYPE.family, color: COLOR.obsidian};
const Knopf: React.FC<{readonly children: React.ReactNode; readonly gross?: boolean}> = ({children, gross}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', height: gross ? 68 : 46, padding: `0 ${gross ? 38 : 24}px`, borderRadius: 40, backgroundColor: COLOR.obsidian, color: COLOR.textOnDark, fontSize: gross ? 21 : 16, fontWeight: 600}}>{children}</div>
);
const Leiste: React.FC<{readonly name: string; readonly punkte: readonly string[]; readonly knopf: string}> = ({name, punkte, knopf}) => (
  <div style={{position: 'absolute', left: 72, right: 72, top: 52, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
    <div style={{fontSize: 23, fontWeight: 650, letterSpacing: '-0.02em'}}>{name}</div>
    <div style={{display: 'flex', gap: 44, fontSize: 16, fontWeight: 500, color: COLOR.mutedGray}}>
      {punkte.map((p) => (
        <span key={p}>{p}</span>
      ))}
    </div>
    <Knopf>{knopf}</Knopf>
  </div>
);

/** Die neue Seite des erfundenen Cafés am Laptop. */
export const SeiteDesktop: React.FC = () => (
  <AbsoluteFill style={seite}>
    <Leiste name="Café Morgenduft" punkte={['Karte', 'Frühstück', 'Über uns', 'Kontakt']} knopf="Tisch reservieren" />
    <div style={{position: 'absolute', left: 72, top: 300, width: 640}}>
      <div style={{fontSize: 18, fontWeight: 500, color: COLOR.mutedGray, marginBottom: 22}}>Heute geöffnet bis 18:00</div>
      <div style={{fontSize: 92, lineHeight: 1.03, letterSpacing: '-0.042em', fontWeight: 600}}>
        Frisch gebacken.
        <br />
        Jeden Morgen.
      </div>
      <div style={{fontSize: 23, lineHeight: 1.45, color: COLOR.mutedGray, margin: '30px 0 40px', width: 500}}>Kaffee, Kuchen und Frühstück. Ein Tisch ist mit einem Tipp reserviert.</div>
      <Knopf gross>Tisch reservieren</Knopf>
    </div>
    <Img src={staticFile('photos/cafe-nachher.png')} style={{position: 'absolute', right: 72, top: 150, width: 640, height: 760, objectFit: 'cover', objectPosition: '50% 62%', borderRadius: 36}} />
  </AbsoluteFill>
);

const Balken: React.FC<{readonly w: number}> = ({w}) => <div style={{height: 13, width: w, borderRadius: 7, backgroundColor: '#E5E5E7', marginTop: 16}} />;

/** Inserat der eingerichteten Wohnung am Laptop. Ohne Preis, ohne Adresse. */
export const InseratDesktop: React.FC = () => (
  <AbsoluteFill style={seite}>
    <Leiste name="Wohnungen" punkte={['Mieten', 'Kaufen', 'Merkliste']} knopf="Anmelden" />
    <Img src={staticFile('photos/wohnung-nachher-licht.jpg')} style={{position: 'absolute', left: 72, top: 150, width: 800, height: 760, objectFit: 'cover', objectPosition: '50% 64%', borderRadius: 36}} />
    <div style={{position: 'absolute', left: 940, top: 190, width: 500}}>
      <div style={{fontSize: 18, fontWeight: 500, color: COLOR.mutedGray, marginBottom: 18}}>Altbau · 3 Zimmer</div>
      <div style={{fontSize: 60, lineHeight: 1.05, letterSpacing: '-0.04em', fontWeight: 600}}>
        Helle Wohnung
        <br />
        mit Parkett.
      </div>
      <div style={{marginTop: 40}}>
        <Balken w={440} />
        <Balken w={390} />
        <Balken w={300} />
      </div>
      <div style={{display: 'flex', gap: 14, margin: '44px 0'}}>
        {['3 Zimmer', 'Altbau', 'Parkett'].map((t) => (
          <div key={t} style={{height: 44, padding: '0 20px', borderRadius: 22, backgroundColor: COLOR.surfaceGray, display: 'flex', alignItems: 'center', fontSize: 16, fontWeight: 500}}>{t}</div>
        ))}
      </div>
      <Knopf gross>Besichtigung anfragen</Knopf>
    </div>
  </AbsoluteFill>
);
