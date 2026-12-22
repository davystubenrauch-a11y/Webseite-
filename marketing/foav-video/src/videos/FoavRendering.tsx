import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {COLOR, EASE, REEL, withAlpha} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Geraete} from './reels/geraete';
import {Satz} from './reels/klar';
import {wohnungSchirm} from './reels/schirme2';
import {Titel} from './reels/teile';

/**
 * Rendering-Reel, Stil „Tageslicht“ (22.12. nachts). Läuft unter der Id FoavWohnung.
 * Hook: „Diese Wohnung ist leer.“ steht über der eingerichteten Wohnung, eine Lichtlinie zeigt den leeren Raum.
 * Die Kamera fährt zurück (das Bild war ein Handy), die Linie richtet den Raum wieder ein, dann an Fotoabzügen entlang
 * zum Laptop mit dem Inserat und im Loop zurück ins Foto. Fotos aus Higgsfield (eigenes Material).
 */
const N = REEL.render;
const T = N.t;
const C = REEL.stil;

export type WohnungHook = 'neugier' | 'these' | 'frage';
const HOOKS: Record<WohnungHook, readonly [string, string]> = {
  neugier: ['Diese Wohnung', 'ist leer.'],
  these: ['Dieses Foto', 'gibt es nicht.'],
  frage: ['Ist diese', 'Wohnung leer?'],
};
const BILDER = ['photos/wohnung-vorher.png', 'photos/wohnung-nachher.png'] as const;
const KARTEN = ['photos/cafe-nachher.png', 'photos/rendering-1.jpg'] as const;
const still = {akzent: C.leise, weight: 600} as const;

const Buehne: React.FC = () => <AbsoluteFill style={{backgroundColor: C.creme, backgroundImage: `linear-gradient(to bottom, ${withAlpha(C.sand, 0)} 45%, ${C.sand} 100%)`}} />;
const Szene: React.FC = () => <Geraete teil="hell" cfg={N.hell} zeichne={wohnungSchirm} bilder={BILDER} laptop="screens/klar/inserat.jpg" karten={KARTEN} />;

export const FoavRendering: React.FC<{readonly hookVariant: WohnungHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const [h1, h2] = HOOKS[hookVariant];
  const hook = (zeit: number) => (
    <Satz zeilen={[{text: h1, starts: h1.split(' ').map((_, k) => T.hook[Math.min(1, k)])}, {text: h2, starts: h2.split(' ').map((_, k) => T.hook[2 + Math.min(1, k)])}]} zeit={zeit} out={T.hookOut} size={128} y={800} farbe="#FFFFFF" akzent={C.sand} weight={650} />
  );
  // Abdunklung hinter dem Hook, damit die weiße Schrift auf dem Foto sicher lesbar ist; am Loop-Ende kommt sie wieder.
  const dunkel = 1 - ramp(frame, T.hookOut - 10, T.hookOut + 14, 0, 1, EASE.inOut) + ramp(frame, N.frames - 44, N.frames - 8, 0, 1, EASE.inOut);
  return (
    <AbsoluteFill style={{backgroundColor: C.creme}}>
      <Buehne />
      <Szene />
      {dunkel > 0 ? <AbsoluteFill style={{opacity: dunkel, backgroundImage: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, 0.1)} 0%, ${withAlpha(COLOR.obsidian, 0.5)} 42%, ${withAlpha(COLOR.obsidian, 0.1)} 100%)`}} /> : null}
      {hook(frame)}
      {frame >= N.frames - 36 ? hook(frame - N.frames) : null}
      <Satz zeilen={[{text: 'Eingerichtet', starts: [T.a[0]]}, {text: 'am Bildschirm.', starts: [T.a[1], T.a[2]]}]} zeit={frame} out={T.aOut} size={112} y={400} {...still} />
      <Satz zeilen={[{text: 'Gleicher Raum.', starts: T.b}]} zeit={frame} out={T.bOut} size={124} y={400} {...still} />
      <Satz zeilen={[{text: 'Auch dein Café.', starts: T.c}]} zeit={frame} out={T.cOut} size={116} y={400} {...still} />
      <Satz zeilen={[{text: 'Auch dein Neubau.', starts: T.d}]} zeit={frame} out={T.dOut} size={104} y={400} {...still} />
      <Satz zeilen={[{text: 'Bereit fürs Inserat.', starts: T.e}]} zeit={frame} out={T.eOut} size={100} y={420} {...still} />
      <Satz zeilen={[{text: 'Virtuell eingerichtet', starts: T.end1}]} zeit={frame} out={T.endOut} size={96} y={400} {...still} />
      <Satz zeilen={[{text: 'von FOAV.', starts: T.end2}]} zeit={frame} out={T.endOut} size={96} y={512} farbe={C.leise} akzent={COLOR.obsidian} weight={600} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const RenderingCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.creme}}>
    <Freeze frame={0}>
      <Szene />
    </Freeze>
    <AbsoluteFill style={{backgroundColor: withAlpha(COLOR.obsidian, 0.3)}} />
    <Titel lines={['Diese Wohnung', 'ist leer.']} color="#FFFFFF" />
  </AbsoluteFill>
);
