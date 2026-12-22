import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {COLOR, EASE, REEL, withAlpha} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Farbraum} from './reels/farbraum';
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

export type WohnungHook = 'neugier' | 'these' | 'frage';
const HOOKS: Record<WohnungHook, readonly [string, string]> = {
  neugier: ['Dieses Foto', 'wurde nie gemacht.'],
  these: ['Diese Möbel', 'gibt es nicht.'],
  frage: ['Was stimmt an', 'diesem Foto nicht?'],
};
const KARTEN = ['wohnung', 'haus-tag', 'bad', 'cafe', 'villa', 'haus-nacht', 'cafe-2', 'haus-abend'].map((n) => `photos/ring/${n}.jpg`);

const F = REEL.farbe;
/** Die Nacht zieht von links über den Raum und am Ende nach rechts wieder ab. `innen` = Teil in der Nacht, sonst der Teil am Tag. */
const nachtMaske = (frame: number, innen: boolean): React.CSSProperties => {
  const an = ramp(frame, T.abend, T.nacht + 30, -40, 140, EASE.inOut);
  const ab = ramp(frame, T.neuOut, T.neuOut + 44, -40, 140, EASE.inOut);
  const [a, b] = innen ? ['black', 'transparent'] : ['transparent', 'black'];
  const maske = ab > -40 ? `linear-gradient(100deg, ${b} ${ab}%, ${a} ${ab + 34}%)` : `linear-gradient(100deg, ${a} ${an - 30}%, ${b} ${an}%)`;
  return {maskImage: maske, WebkitMaskImage: maske};
};

/** Der leere Raum steht in blassem Licht. Die Lichtlinie, die einrichtet, flutet auch den Raum mit Farbe. */
const Buehne: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ramp(frame, T.wipe2 + 4, T.wipe2 + T.wipeLen + 16, 0, 1, EASE.inOut);
  const x = p * 140;
  const maske = `linear-gradient(100deg, black ${x - 40}%, transparent ${x}%)`;
  return (
    <AbsoluteFill>
      {p < 1 ? <Farbraum raum={F.blass} dauer={N.frames} /> : null}
      {p > 0 ? <Farbraum raum={F.flut} dauer={N.frames} style={p < 1 ? {maskImage: maske, WebkitMaskImage: maske} : undefined} /> : null}
      {frame >= T.abend && frame < T.neuOut + 44 ? <Farbraum raum={F.abend} dauer={N.frames} style={nachtMaske(frame, true)} /> : null}
    </AbsoluteFill>
  );
};

export const FoavRendering: React.FC<{readonly hookVariant: WohnungHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const hook = (zeit: number) => <Schub zeilen={HOOKS[hookVariant]} starts={T.hook} zeit={zeit} out={T.hookOut} size={132} y={800} farbe="#FFFFFF" glanz={T.glanz} akzent="#FF9BD2" weight={650} />;
  // Abdunklung hinter dem Hook, damit die weiße Schrift auf dem Foto sicher lesbar ist; am Loop-Ende kommt sie wieder.
  const dunkel = 1 - ramp(frame, T.hookOut - 6, T.hookOut + 16, 0, 1, EASE.inOut) + ramp(frame, N.frames - 56, N.frames - 14, 0, 1, EASE.inOut);
  const ink = COLOR.obsidian;
  return (
    <AbsoluteFill style={{backgroundColor: F.flut.grund}}>
      <Buehne />
      <RenderingBuehne karten={KARTEN} />
      {dunkel > 0 ? <AbsoluteFill style={{opacity: dunkel, mixBlendMode: 'multiply', backgroundImage: `radial-gradient(ellipse 95% 27% at 50% 44%, ${withAlpha('#241428', 0.7)} 0%, ${withAlpha('#241428', 0.46)} 45%, ${withAlpha('#241428', 0)} 100%)`}} /> : null}
      {hook(frame)}
      {frame >= N.frames + T.hook[0] ? hook(frame - N.frames) : null}
      <Schub zeilen={['So sieht sie', 'wirklich aus.']} starts={T.a} zeit={frame} out={T.aOut} size={116} y={390} farbe={ink} />
      <Schub zeilen={['Würdest du hier', 'einziehen?']} starts={T.b} zeit={frame} out={T.bOut} size={112} y={390} farbe={ink} farben={[ink, F.schrift.flut]} />
      <Hilfslinien wort="Eingerichtet." at={T.linien} zeit={frame} out={T.linienOut} size={132} y={400} farbe={ink} linie={F.schrift.flut} />
      <Schub zeilen={['Auch für']} starts={T.auch} zeit={frame} out={T.ringOut - 8} size={76} y={800} farbe={F.schrift.flut} max={420} />
      <Rolle worte={['Cafés.', 'Bäder.', 'Neubauten.']} ats={T.sorten} zeit={frame} out={T.ringOut - 6} size={94} y={892} farbe={ink} />
      <Schub zeilen={['Noch nicht gebaut.']} starts={T.neuA} zeit={frame} out={T.neuAOut} size={112} y={470} farbe={ink} />
      {[ink, '#FFFFFF'].map((farbe, i) => (
        <AbsoluteFill key={farbe} style={nachtMaske(frame, i === 1)}>
          <Schub zeilen={['Schon zu sehen.']} starts={T.neuB} zeit={frame} out={T.neuBOut} size={124} y={470} farbe={farbe} />
        </AbsoluteFill>
      ))}
      <Schub zeilen={['Bereit fürs Inserat.']} starts={T.e} zeit={frame} out={T.eOut} size={104} y={430} farbe={ink} />
      <Schub zeilen={['Virtuell eingerichtet', 'von FOAV.']} starts={T.end} zeit={frame} out={T.endOut} size={104} y={440} farbe={ink} farben={[ink, F.schrift.flut]} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const RenderingCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: F.flut.grund}}>
    <Freeze frame={0}>
      <RenderingBuehne karten={KARTEN} />
    </Freeze>
    <AbsoluteFill style={{backgroundColor: withAlpha(COLOR.obsidian, 0.3)}} />
    <Titel lines={['Dieses Foto wurde', 'nie gemacht.']} color="#FFFFFF" />
  </AbsoluteFill>
);
