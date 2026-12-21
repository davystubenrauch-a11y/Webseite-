import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../components/Grain';
import {Stage} from '../components/Stage';
import {useFontReady} from '../components/font';
import {COLOR, EASE, FILM2, TYPE} from '../tokens/foav-motion-tokens';
import {Bar, Letters} from './film2/basis';
import {AltesHandy, Frage, LichtDunkel, Suche} from './film2/dunkel';
import {KapitelWebsite, LichtHell, WanderndesBild} from './film2/hell';
import {FoavLogo, ramp} from './motionfilm/parts';

const F = FILM2;
const T = F.t;

const SERVICES = ['Websites', 'Werbevideos', 'Renderings', 'NFC-Platten'] as const;

/** Schluss: Der Punkt wird zum Logo, darunter die vier Leistungen. */
const Schluss: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = ramp(frame, T.logo, F.frames, 1, 1.05, EASE.drift);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', scale: drift}}>
      <FoavLogo start={T.logo} wordStart={T.word} color={COLOR.obsidian} size={230} />
      <div style={{display: 'flex', gap: 64, marginTop: 64}}>
        {SERVICES.map((name, i) => (
          <Letters key={name} text={name} start={T.services + i * T.servicesStagger} type={F.type.services} color={COLOR.obsidian} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Motion-Film, zweite Fassung: 1920×1200, 60 fps, 1200 Frames.
 * Ein Café, eine Geschichte: Der Gast sucht, findet die alte Seite, dann dieselbe Adresse mit den vier
 * Leistungen von FOAV. Das Bild wandert dabei durch: Foto auf der Website → Werbevideo → Raum → Tisch → Wand → Logo.
 */
export const FoavMotionFilm2: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const iris = ramp(frame, T.iris.from, T.iris.to, 0, 1, EASE.inOut);
  const dark = frame < T.iris.to;
  const light = frame >= T.iris.from;
  const labelDark = frame >= T.iris.to && !(frame >= T.chapters[2] + 14 && frame < T.chapters[2] + F.render.wipe2.from + 8);
  if (!ready) {
    return <AbsoluteFill style={{backgroundColor: COLOR.obsidian}} />;
  }
  return (
    <AbsoluteFill style={{backgroundColor: dark ? COLOR.obsidian : COLOR.studioWhite}}>
      {dark ? (
        <AbsoluteFill>
          <LichtDunkel />
          {frame >= T.hook && frame < T.morph.to ? <Suche /> : null}
          {frame >= T.morph.to - 2 && frame < T.question ? <AltesHandy /> : null}
          {frame >= T.question ? <Frage /> : null}
        </AbsoluteFill>
      ) : null}
      {light ? (
        <AbsoluteFill style={{clipPath: iris < 1 ? `circle(${iris * 1200}px at 50% 50%)` : undefined}}>
          <Stage variant="light" travelStart={T.iris.from} travelFrames={F.frames - T.iris.from} />
          <LichtHell />
          {frame < T.chapters[1] + 24 ? <KapitelWebsite /> : null}
          {frame >= T.chapters[1] && frame < T.collapse.to ? <WanderndesBild /> : null}
          {frame < T.wall + 16 ? <Bar /> : null}
          {frame >= T.logo ? <Schluss /> : null}
        </AbsoluteFill>
      ) : null}
      {frame >= T.hook ? (
        <div style={{position: 'absolute', left: F.margin, bottom: F.margin, fontFamily: TYPE.family, ...TYPE.label, fontSize: 24, color: labelDark ? COLOR.mutedGray : COLOR.textOnDark, opacity: labelDark ? 1 : 0.6}}>{F.labelText}</div>
      ) : null}
      <Grain />
    </AbsoluteFill>
  );
};
