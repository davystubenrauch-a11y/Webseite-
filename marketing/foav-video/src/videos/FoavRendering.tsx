import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLOR, EASE, REEL} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Geraete} from './reels/geraete';
import {Raumlicht, Satz} from './reels/klar';
import {Klarfilm} from './reels/klarfilm';
import type {Paar} from './reels/klarfilm';
import {inserat, wandel} from './reels/schirme2';
import {Titel} from './reels/teile';

/**
 * Rendering-Reel, Fassung „klar“ (22.12. abends, Stil wie FoavNfc). Läuft unter der Id FoavWohnung:
 * Inserat mit leerer Wohnung am Handy → gleiche Wohnung, eine Lichtlinie richtet sie ein →
 * Ring aus Fotoabzügen → Laptop mit dem fertigen Inserat. Fotos aus Higgsfield (eigenes Material).
 */
const N = REEL.render;
const T = N.t;

export type WohnungHook = 'neugier' | 'these' | 'frage';
const HOOKS: Record<WohnungHook, readonly [Paar, Paar]> = {
  neugier: [['Diese Wohnung', 'steht leer.'], ['Und keiner', 'fragt an.']],
  these: [['Leere Räume', 'wirken klein.'], ['Und keiner', 'fragt an.']],
  frage: [['Warum will', 'sie keiner?'], ['Schau auf', 'das Inserat.']],
};
const LEER = 'photos/wohnung-vorher.png';
const VOLL = 'photos/wohnung-nachher.png';
const KARTEN = [VOLL, 'photos/rendering-1.jpg', 'photos/cafe-nachher.png', LEER] as const;

const Hell: React.FC = () => {
  const frame = useCurrentFrame();
  const scharf = ramp(frame, T.dot2 + 6, T.dot2 + 46, 0, 1, EASE.out);
  return (
    <>
      <Geraete teil="hell" cfg={N.hell} zeichne={wandel} bilder={[LEER, VOLL]} laptop="screens/klar/inserat.jpg" karten={KARTEN} style={{filter: scharf < 1 ? `blur(${(1 - scharf) * 16}px)` : undefined}} />
      <Satz zeilen={[{text: 'Gleiche Wohnung.', starts: T.a}]} zeit={frame} out={T.aOut} size={104} y={335} />
      <Satz zeilen={[{text: 'Nur eingerichtet.', starts: T.b}]} zeit={frame} out={T.bOut} size={104} y={335} />
      <Satz zeilen={[{text: 'Nichts umgebaut.', starts: T.c}]} zeit={frame} out={T.cOut} size={104} y={400} />
      <Satz zeilen={[{text: 'Bereit fürs Inserat.', starts: T.d}]} zeit={frame} out={T.dOut} size={100} y={440} />
      <Satz zeilen={[{text: 'Virtuell eingerichtet', starts: T.end1}]} zeit={frame} out={T.endOut} size={96} y={420} />
      <Satz zeilen={[{text: 'von FOAV.', starts: T.end2}]} zeit={frame} out={T.endOut} size={96} y={532} farbe={COLOR.mutedGray} />
    </>
  );
};

export const FoavRendering: React.FC<{readonly hookVariant: WohnungHook}> = ({hookVariant}) => (
  <Klarfilm frames={N.frames} size={N.text} t={T} hooks={HOOKS[hookVariant]} worte={['Wirkt klein.', 'Kein Maßstab.', 'Kalt.']} frage={['Und derselbe', 'Raum so?']} dunkel={<Geraete teil="dunkel" cfg={{...N.dunkel, t: T}} zeichne={inserat} bilder={[LEER]} />} hell={<Hell />} />
);

export const RenderingCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
    <Raumlicht loop={N.frames} hoch={1} />
    <Geraete teil="hell" cfg={N.hell} zeichne={wandel} bilder={[LEER, VOLL]} laptop="screens/klar/inserat.jpg" karten={KARTEN} />
    <Titel lines={['Gleiche Wohnung.', 'Nichts umgebaut.']} color={COLOR.obsidian} />
  </AbsoluteFill>
);
