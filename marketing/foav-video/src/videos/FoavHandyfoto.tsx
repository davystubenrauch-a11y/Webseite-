import {Audio, Video} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {audioFrames} from '../components/audio';
import {Grain} from '../components/Grain';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {CANVAS, COLOR, DUR, EASE, HANDYFOTO, TYPE, springIn, withAlpha} from '../tokens/foav-motion-tokens';
import {Smear} from './film2/basis';
import {Blitz, Farblicht, Lichtleck, Staub} from './raum/Effekte';
import {Oben} from './raum/Szenen';
import {ramp} from './raum/rampe';

/** Ein Handyfoto als Abzug → es lebt → Kamerafahrt → Makro in Zeitlupe → Milch → rückwärts zum selben Foto. Loop. */

const H = HANDYFOTO;
const T = H.t;

export type HandyfotoHook = 'neugier' | 'these' | 'ehrlich';
const HOOKS: Record<HandyfotoHook, readonly string[]> = {
  neugier: ['Was wird aus', 'einem Handyfoto?'],
  these: ['Das ist', 'kein Foto.'],
  ehrlich: ['Ein Handyfoto.', 'Mehr nicht.'],
};
/** Was wir dem Foto geben, während die Kamera fährt. */
const WORDS = ['Licht.', 'Dampf.', 'Kamerafahrt.'] as const;

export type HandyfotoProps = {readonly hookVariant: HandyfotoHook; readonly audio?: {readonly riser: number | null; readonly hit: number | null}};

export const calculateHandyfotoMetadata: CalculateMetadataFunction<HandyfotoProps> = async ({props}) => {
  const [riser, hit] = await Promise.all([audioFrames(H.audio.riser), audioFrames(H.audio.hit)]);
  return {props: {...props, audio: {riser, hit}}};
};

const fill: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: CANVAS.width, height: CANVAS.height, objectFit: 'fill'};
const fit = (m: readonly number[]): React.CSSProperties => ({...fill, transformOrigin: '0 0', transform: `matrix(${m.join(', ')})`});

/** Wie sehr das Bild gerade ein Abzug ist: 1 = mit Rand, 0 = randlos. */
const printAt = (f: number) => 1 - ramp(f, T.full - 4, T.full + H.print.grow, 0, 1, EASE.inOut) + ramp(f, T.back + 8, T.back + 8 + H.print.back, 0, 1, EASE.inOut);

/** Autofokus-Ecken, die sich um das Motiv zusammenziehen. */
const Fokus: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute', inset: 0}}>
      {H.focus.map(({x, y, w, h, at}) => {
        const p = springIn(frame, at, 'card');
        const out = ramp(frame, T.alive + 30, T.alive + 30 + DUR.textOut, 0, 1, EASE.in);
        const grow = (1 - p) * 90;
        const [l, t, r, b, c] = [x - grow, y - grow, x + w + grow, y + h + grow, 74];
        return (
          <path
            key={at}
            d={`M${l} ${t + c}V${t}H${l + c}M${r - c} ${t}H${r}V${t + c}M${r} ${b - c}V${b}H${r - c}M${l + c} ${b}H${l}V${b - c}`}
            fill="none"
            stroke={COLOR.studioWhite}
            strokeWidth={5}
            opacity={Math.min(1, p * 1.6) * (1 - out)}
          />
        );
      })}
    </svg>
  );
};

/** Das Foto und seine Clips in einem Rahmen, der vom Abzug zum Vollbild wächst und zurück. */
const Rahmen: React.FC = () => {
  const frame = useCurrentFrame();
  const P = H.print;
  if (frame >= T.makro && frame < T.back) {
    return null;
  }
  const at = (f: number) => {
    const k = printAt(f);
    const straight = springIn(f, T.alive, 'card') * (1 - ramp(f, T.back + 20, T.print + 24, 0, 1, EASE.inOut));
    const drift = ramp(f, 0, T.full, 0, P.drift, EASE.out) * (f < T.back ? 1 : 0);
    const dive = f < T.makro ? ramp(f, H.dive.from, T.makro, 0, H.dive.scale, EASE.in) : 0;
    return {k, s: (1 - (1 - P.scale) * k) * (1 + drift + dive), straight};
  };
  const now = at(frame);
  const zoom = Math.abs(at(frame + 0.5).s - at(frame - 0.5).s) * 340;
  const live = ramp(frame, T.alive, T.alive + 40, 0, 1, EASE.out) * (1 - ramp(frame, T.back + 20, T.print, 0, 1, EASE.inOut));
  const swing = Math.sin((frame - T.alive) / 20) * P.swing * now.k * live;
  const still = frame < T.alive || frame >= T.print;
  return (
    <Smear x={still ? 0 : zoom} y={still ? 0 : zoom} style={{inset: 0, perspective: 1500}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: `${H.dive.x}px ${H.dive.y}px`,
          transform: `rotateY(${swing}deg) rotateX(${-swing * 0.3}deg) rotateZ(${P.tilt * (1 - now.straight) * now.k}deg) scale(${now.s})`,
          borderRadius: P.radius * now.k,
          overflow: 'hidden',
          boxShadow: `0 0 0 ${P.border * now.k}px ${COLOR.studioWhite}, 0 90px 180px ${withAlpha(COLOR.obsidian, 0.8 * now.k)}`,
        }}
      >
        <Img src={staticFile(H.photo)} style={fill} />
        {frame >= T.alive && frame < T.full ? <Video name="Foto lebt" src={staticFile(H.clips.lebt)} from={T.alive} durationInFrames={T.full - T.alive} trimBefore={20} muted style={fit(H.fit.lebt)} /> : null}
        {frame >= T.full && frame < T.makro ? <Video name="Kamerafahrt" src={staticFile(H.clips.fahrt)} from={T.full} durationInFrames={T.makro - T.full} playbackRate={H.src.fahrt / (T.makro - T.full)} muted style={fit(H.fit.fahrt)} /> : null}
        {frame >= T.back && frame < T.print ? <Video name="Rückwärts" src={staticFile(H.clips.rueck)} from={T.back} playbackRate={H.src.fahrt / (T.print - T.back)} muted style={fit(H.fit.fahrt)} /> : null}
        {frame < T.full ? <Fokus /> : null}
        <div style={{position: 'absolute', inset: 0, opacity: now.k * live, backgroundImage: `linear-gradient(112deg, transparent ${40 + swing * 3}%, ${withAlpha(COLOR.studioWhite, 0.2)} ${52 + swing * 3}%, transparent ${64 + swing * 3}%)`}} />
      </div>
    </Smear>
  );
};

/** Makro: Einschlag auf Frame 450, dann bremst die Zeit, dann peitscht das Bild nach oben weg. */
const Makro: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < T.makro || frame >= H.whip.to) {
    return null;
  }
  const I = H.impact;
  const local = frame - T.makro;
  const hit = 1 - ramp(frame, T.makro, T.makro + I.frames, 0, 1, EASE.out);
  const shake = Math.sin(local * 1.9) * I.shake * hit * hit;
  const s = 1.06 + I.scale * hit + ramp(frame, T.slowIn, T.milch, 0, H.push, EASE.inOut);
  const y = (f: number) => -CANVAS.height * ramp(f, H.whip.from, H.whip.to, 0, 1, EASE.inOut);
  const v = Math.abs(y(frame + 0.5) - y(frame - 0.5));
  const clip = (name: string, src: string, from: number, to: number, trim: number, tail = 0) =>
    frame >= from && frame < to + tail ? <Video key={name} name={name} src={staticFile(src)} from={from} durationInFrames={to + tail - from} trimBefore={trim} muted style={fill} /> : null;
  return (
    <Smear x={hit * 24} y={hit * 24 + v * 0.5} style={{inset: 0}}>
      <AbsoluteFill style={{transform: `translate(${shake}px, ${y(frame) + shake * 0.6}px) scale(${s})`}}>
        {clip('Makro', H.clips.makro, T.makro, T.slowIn, H.src.makroFrom)}
        {clip('Zeitlupe', H.clips.zeitlupe, T.slowIn, T.slowOut, 0)}
        {clip('Makro weiter', H.clips.makro, T.slowOut, H.whip.to, H.src.makroTo)}
      </AbsoluteFill>
    </Smear>
  );
};

/** Ohne durationInFrames: Bei Tempo über 1 rechnet der Player die Länge in Quellbildern und hört zu früh auf. */
const Milch: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < H.whip.from || frame >= T.back) {
    return null;
  }
  const y = (f: number) => CANVAS.height * (1 - ramp(f, H.whip.from, H.whip.to, 0, 1, EASE.inOut));
  const v = Math.abs(y(frame + 0.5) - y(frame - 0.5));
  const z = ramp(frame, H.zoomOut.from, T.back, 0, 1, EASE.in);
  const s = 1.22 - ramp(frame, H.whip.from, H.zoomOut.from, 0, 0.16, EASE.out) + z * H.zoomOut.scale;
  return (
    <Smear x={z * H.zoomOut.blur} y={v * 0.5 + z * H.zoomOut.blur} style={{inset: 0}}>
      <AbsoluteFill style={{transformOrigin: '50% 62%', transform: `translateY(${y(frame)}px) scale(${s})`}}>
        <Video name="Milch" src={staticFile(H.clips.milch)} from={H.whip.from} trimBefore={H.src.milchFrom} playbackRate={H.src.milchRate} muted style={fill} />
      </AbsoluteFill>
    </Smear>
  );
};

/** Dunkler Verlauf oben, nur damit helle Schrift auf dem Bild lesbar ist. */
const Verlauf: React.FC = () => <AbsoluteFill style={{backgroundImage: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, H.scrim)} 0%, ${withAlpha(COLOR.obsidian, H.scrim * 0.75)} 26%, ${withAlpha(COLOR.obsidian, 0)} 46%)`}} />;

const Credit: React.FC = () => {
  const frame = useCurrentFrame();
  const y = 115 * (1 - ramp(frame, T.credit, T.credit + DUR.textIn, 0, 1, EASE.out)) - 125 * ramp(frame, T.end + 4, T.end + 4 + DUR.textOut, 0, 1, EASE.in);
  return (
    <div style={{position: 'absolute', left: H.onPrint.x + 6, top: 622, overflow: 'hidden'}}>
      <div style={{...TYPE.label, fontFamily: TYPE.family, fontSize: 38, color: COLOR.textOnDark, translate: `0% ${y}%`}}>Werbevideo von FOAV.</div>
    </div>
  );
};

export const FoavHandyfoto: React.FC<HandyfotoProps> = ({hookVariant, audio}) => {
  const frame = useCurrentFrame();
  const k = printAt(frame);
  const riserStart = audio?.riser ? Math.max(0, T.makro - audio.riser) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {/* Farblicht hinter dem Abzug: das Foto selbst, stark weichgezeichnet. Bei Frame 0 und 839 gleich stark. */}
      <AbsoluteFill style={{opacity: k * 0.8, maskImage: H.halo, WebkitMaskImage: H.halo}}>
        <Img src={staticFile('photos/glow/foto.png')} style={{...fill, scale: 1.5, filter: 'blur(70px) saturate(1.9) brightness(0.75)'}} />
      </AbsoluteFill>
      <Rahmen />
      <Milch />
      <Makro />
      {frame >= T.full && frame < T.makro ? (
        <>
          <Farblicht name="cafe" opacity={ramp(frame, T.words[0], T.words[0] + 40, 0, 0.4, EASE.out)} x={10} y={40} size={90} blend="screen" />
          <Staub opacity={0.7} seed="fahrt" />
        </>
      ) : null}
      {frame >= T.makro && frame < T.back ? <Staub opacity={0.5} seed="makro" /> : null}
      <Verlauf />
      <Lichtleck name="foto" start={T.alive} strength={0.6} />
      <Lichtleck name="foto" start={T.full} strength={0.9} reverse />
      {T.words.map((at, i) => (
        <Lichtleck key={at} name="foto" start={at} strength={0.7} reverse={i % 2 === 1} />
      ))}
      <Lichtleck name="foto" start={T.makro + 2} strength={0.9} />
      <Lichtleck name="foto" start={T.back} strength={0.8} reverse />
      <Blitz at={T.alive} strength={0.8} frames={14} />
      <Blitz at={T.makro} strength={0.9} frames={16} />
      <Blitz at={T.back} strength={0.6} frames={12} />

      {frame < T.full ? <Oben lines={HOOKS[hookVariant]} start={T.hook} out={T.hookOut} max={H.size.hook} left={H.onPrint.x} width={H.onPrint.width} /> : null}
      {WORDS.map((word, i) => (frame >= T.words[i] && frame < T.wordsOut[i] + 24 ? <Oben key={word} lines={[word]} start={T.words[i]} out={T.wordsOut[i]} max={H.size.word} /> : null))}
      {frame >= T.noShoot && frame < T.milch + 12 ? <Oben lines={['Kein Dreh.']} start={T.noShoot} out={T.noShootOut} max={H.size.word} /> : null}
      {frame >= T.noStudio && frame < T.back + 8 ? <Oben lines={['Kein Studio.']} start={T.noStudio} out={T.noStudioOut} max={H.size.word} /> : null}
      {frame >= T.same ? (
        <>
          <Oben lines={['Dasselbe', 'Foto.']} start={T.same} out={T.end} max={H.size.end} left={H.onPrint.x} width={H.onPrint.width} />
          <Credit />
        </>
      ) : null}

      <Watermark color={COLOR.textOnDark} />
      {audio?.riser ? <Audio name="Riser" src={staticFile(H.audio.riser)} from={riserStart} trimBefore={Math.max(0, audio.riser - T.makro)} durationInFrames={T.makro - riserStart} /> : null}
      {audio?.hit ? <Audio name="Schlag" src={staticFile(H.audio.hit)} from={T.makro} /> : null}
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};
