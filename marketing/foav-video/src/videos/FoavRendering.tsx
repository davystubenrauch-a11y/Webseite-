import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {COLOR, EASE, REEL, withAlpha} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {RenderingBuehne} from './reels/rendering3d';
import {Hilfslinien, Rolle, Schub} from './reels/schrift';
import {Titel} from './reels/teile';

/**
 * Rendering-Reel, Stil „Tageslicht“, Fassung 2 (22.12.). Läuft unter der Id FoavWohnung.
 * Hook „Dieses Foto wurde nie gemacht.“ → Lamellen drehen das Bild auf den leeren Raum → Handy → Lichtlinie richtet ein →
 * Ring aus Bildern → Laptop mit Inserat → das Foto löst sich und füllt wieder das Bild (Loop). Fotos: eigenes Material.
 */
const N = REEL.render;
const T = N.t;
const C = REEL.stil;

export type WohnungHook = 'neugier' | 'these' | 'frage';
const HOOKS: Record<WohnungHook, readonly [string, string]> = {
  neugier: ['Dieses Foto', 'wurde nie gemacht.'],
  these: ['Diese Möbel', 'gibt es nicht.'],
  frage: ['Was stimmt an', 'diesem Foto nicht?'],
};
const KARTEN = ['wohnung', 'haus-tag', 'bad', 'cafe', 'villa', 'haus-nacht', 'cafe-2', 'haus-abend'].map((n) => `photos/ring/${n}.jpg`);

const Buehne: React.FC = () => <AbsoluteFill style={{backgroundColor: C.creme, backgroundImage: `linear-gradient(to bottom, ${withAlpha(C.sand, 0)} 45%, ${C.sand} 100%)`}} />;

export const FoavRendering: React.FC<{readonly hookVariant: WohnungHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const hook = (zeit: number) => <Schub zeilen={HOOKS[hookVariant]} starts={T.hook} zeit={zeit} out={T.hookOut} size={132} y={800} farbe="#FFFFFF" glanz={T.glanz} akzent={C.glanz} weight={650} />;
  // Abdunklung hinter dem Hook, damit die weiße Schrift auf dem Foto sicher lesbar ist; am Loop-Ende kommt sie wieder.
  const dunkel = 1 - ramp(frame, T.hookOut - 6, T.hookOut + 16, 0, 1, EASE.inOut) + ramp(frame, N.frames - 56, N.frames - 14, 0, 1, EASE.inOut);
  const ink = COLOR.obsidian;
  return (
    <AbsoluteFill style={{backgroundColor: C.creme}}>
      <Buehne />
      <RenderingBuehne karten={KARTEN} />
      {dunkel > 0 ? <AbsoluteFill style={{opacity: dunkel, backgroundImage: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, 0.12)} 0%, ${withAlpha(COLOR.obsidian, 0.52)} 42%, ${withAlpha(COLOR.obsidian, 0.1)} 100%)`}} /> : null}
      {hook(frame)}
      {frame >= N.frames + T.hook[0] ? hook(frame - N.frames) : null}
      <Schub zeilen={['So sieht sie', 'wirklich aus.']} starts={T.a} zeit={frame} out={T.aOut} size={116} y={390} farbe={ink} />
      <Hilfslinien wort="Eingerichtet." at={T.linien} zeit={frame} out={T.linienOut} size={132} y={400} farbe={ink} linie={C.leise} />
      <Schub zeilen={['Auch für']} starts={T.auch} zeit={frame} out={T.ringOut - 8} size={76} y={800} farbe={C.leise} max={420} />
      <Rolle worte={['Cafés.', 'Neubauten.', 'Bäder.']} ats={T.sorten} zeit={frame} out={T.ringOut - 6} size={94} y={892} farbe={ink} />
      <Schub zeilen={['Bereit fürs Inserat.']} starts={T.e} zeit={frame} out={T.eOut} size={104} y={430} farbe={ink} />
      <Schub zeilen={['Virtuell eingerichtet', 'von FOAV.']} starts={T.end} zeit={frame} out={T.endOut} size={104} y={440} farbe={ink} farben={[ink, C.leise]} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const RenderingCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.creme}}>
    <Freeze frame={0}>
      <RenderingBuehne karten={KARTEN} />
    </Freeze>
    <AbsoluteFill style={{backgroundColor: withAlpha(COLOR.obsidian, 0.3)}} />
    <Titel lines={['Dieses Foto wurde', 'nie gemacht.']} color="#FFFFFF" />
  </AbsoluteFill>
);
