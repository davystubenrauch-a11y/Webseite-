import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLOR, EASE, REEL} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Geraete} from './reels/geraete';
import {Raumlicht, Satz} from './reels/klar';
import {Klarfilm} from './reels/klarfilm';
import type {Paar} from './reels/klarfilm';
import {alteSeite, neueSeite} from './reels/schirme2';
import {Titel} from './reels/teile';

/**
 * Fassung „klar“ (22.12. abends, Stil wie FoavNfc): Der Gast geht, weil die Seite am Handy nervt →
 * Laptop klappt auf, die neue Seite → Handy, ein Tipp, ein Tisch. Geräte sind echte 3D-Körper.
 */
const N = REEL.web;
const T = N.t;

export type WebsiteHook = 'neugier' | 'these' | 'frage';
const HOOKS: Record<WebsiteHook, readonly [Paar, Paar]> = {
  neugier: [['Dein Gast', 'war da.'], ['Jetzt ist', 'er weg.']],
  these: [['Keiner wartet', 'auf deine Seite.'], ['Dein Gast', 'auch nicht.']],
  frage: [['Warum ruft', 'keiner an?'], ['Schau auf', 'dein Handy.']],
};
const ALT = ['screens/klar/alt.jpg'] as const;
const NEU = ['screens/klar/neu.jpg'] as const;

const Hell: React.FC = () => {
  const frame = useCurrentFrame();
  const scharf = ramp(frame, T.dot2 + 6, T.dot2 + 46, 0, 1, EASE.out);
  return (
    <>
      <Geraete teil="hell" cfg={N.hell} zeichne={neueSeite} bilder={NEU} laptop="screens/klar/desktop.jpg" style={{filter: scharf < 1 ? `blur(${(1 - scharf) * 16}px)` : undefined}} />
      <Satz zeilen={[{text: 'Oder so.', starts: T.so}]} zeit={frame} out={T.soOut} size={150} y={440} />
      <Satz zeilen={[{text: 'Ein Blick.', starts: T.a}]} zeit={frame} out={T.aOut} size={150} y={440} />
      <Satz zeilen={[{text: 'Ein Tipp.', starts: T.b}]} zeit={frame} out={T.bOut} size={150} y={440} />
      <Satz zeilen={[{text: 'Ein Tisch.', starts: T.c}]} zeit={frame} out={T.cOut} size={150} y={440} />
      <Satz zeilen={[{text: 'Derselbe Gast.', starts: T.end1}]} zeit={frame} out={T.endOut} size={112} y={420} />
      <Satz zeilen={[{text: 'Geblieben.', starts: T.end2}]} zeit={frame} out={T.endOut} size={112} y={548} farbe={COLOR.mutedGray} />
      <Satz zeilen={[{text: 'FOAV', starts: [T.marke]}]} zeit={frame} out={T.endOut} size={52} y={1640} weight={650} />
    </>
  );
};

export const FoavWebsite: React.FC<{readonly hookVariant: WebsiteHook}> = ({hookVariant}) => (
  <Klarfilm frames={N.frames} size={N.text} t={T} hooks={HOOKS[hookVariant]} worte={['Zu klein.', 'Zu voll.', 'Zu kompliziert.']} frage={['Was hätte', 'ihn gehalten?']} dunkel={<Geraete teil="dunkel" cfg={{...N.dunkel, t: T}} zeichne={alteSeite} bilder={ALT} />} hell={<Hell />} />
);

export const WebsiteCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
    <Raumlicht loop={N.frames} hoch={1} />
    <Geraete teil="hell" cfg={N.hell} zeichne={neueSeite} bilder={NEU} laptop="screens/klar/desktop.jpg" />
    <Titel lines={['Dein Gast', 'war da.']} color={COLOR.obsidian} />
  </AbsoluteFill>
);
