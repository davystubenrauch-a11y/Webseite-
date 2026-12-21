import {fitText} from '@remotion/layout-utils';
import {Audio, Video} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {audioFrames} from '../components/audio';
import {useFontReady} from '../components/font';
import {Grain} from '../components/Grain';
import {Label} from '../components/Label';
import {LineReveal} from '../components/LineReveal';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {CANVAS, COLOR, DUR, EASE, TYPE, TYPE_SAFE, WOHNUNG, withAlpha} from '../tokens/foav-motion-tokens';

/**
 * Serie "Gleicher Ort.", Modus Raum: dieselbe Wohnung leer und eingerichtet.
 * Frage 1 (Hook) → drei Mängel → Frage 2 "Und derselbe Raum so?" → Weiß → Verwandlung
 * mit den drei Gegenstücken → Auflösung "Gleiche Wohnung. Nur eingerichtet." → Loop.
 */

const T = WOHNUNG.t;
const C = WOHNUNG.camera;
const END = WOHNUNG.frames - 1;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type WohnungHook = 'neugier' | 'these' | 'frage';

/** Hook-Zeilen für Frame 6–90. Der Rest des Videos ist bei allen Varianten gleich. */
const HOOKS: Record<WohnungHook, readonly [string, string]> = {
  neugier: ['Gleiche Wohnung.', 'Nichts umgebaut.'],
  these: ['Leere Räume verkaufen', 'sich schlecht.'],
  frage: ['Warum will diese', 'Wohnung keiner?'],
};
const QUESTION = ['Und derselbe', 'Raum so?'] as const;
const ANSWER = ['Gleiche Wohnung.', 'Nur eingerichtet.'] as const;
const CREDIT = 'Virtuell eingerichtet von FOAV.';

export type WohnungAudio = {
  /** Länge in Frames, null = Datei fehlt. */
  readonly riser: number | null;
  readonly hit: number | null;
  readonly tick: number | null;
};

export type WohnungProps = {
  readonly hookVariant: WohnungHook;
  readonly audio?: WohnungAudio;
  /** Länge des Videos in Frames, damit es auf genau 360 Frames gestreckt wird. */
  readonly videoFrames?: number;
};

/** Schaut vor dem Render nach, welche Tondateien da sind und wie lang das Video ist. */
export const calculateWohnungMetadata: CalculateMetadataFunction<WohnungProps> = async ({props}) => {
  const [riser, hit, tick, videoFrames] = await Promise.all([
    audioFrames(WOHNUNG.audio.riser),
    audioFrames(WOHNUNG.audio.hit),
    audioFrames(WOHNUNG.audio.tick),
    audioFrames(WOHNUNG.video),
  ]);
  return {props: {...props, audio: {riser, hit, tick}, videoFrames: videoFrames ?? undefined}};
};

/* ───────────── Kamera ───────────── */

const drift = (frame: number, from: number, to: number, a: number, b: number) =>
  interpolate(frame, [from, to], [a, b], {easing: EASE.drift, ...clamp});

/** Scale des Raums um die Bildmitte. Auf Frame 779 steht wieder der Wert von Frame 0. */
const scaleAt = (frame: number) => {
  if (frame < T.push) return drift(frame, 0, T.push, C.start, C.hookEnd);
  if (frame < T.white) return drift(frame, T.push, T.white, C.hookEnd, C.pushEnd);
  if (frame < T.after) return drift(frame, T.video, T.after, C.videoFrom, C.videoTo);
  if (frame < T.loop) return drift(frame, T.after, T.loop, C.videoTo, C.videoTo + C.afterPush);
  return drift(frame, T.loop, END, C.videoTo + C.afterPush, C.start);
};

type Point = {readonly x: number; readonly y: number};
const CENTER = {x: CANVAS.width / 2, y: CANVAS.height / 2};

/** Stelle im Foto → Stelle im Bild bei der Kamera dieses Frames. */
const project = (p: Point, scale: number): Point => ({
  x: CENTER.x + (p.x - CENTER.x) * scale,
  y: CENTER.y + (p.y - CENTER.y) * scale,
});

const Shot: React.FC<{readonly children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{scale: scaleAt(frame), transformOrigin: '50% 50%'}}>{children}</AbsoluteFill>;
};

/** Beide Fotos füllen das Bild ohne Beschnitt: So liegen sie deckungsgleich. */
const photo: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: CANVAS.width, height: CANVAS.height, objectFit: 'fill'};

/* ───────────── Raum ───────────── */

/** Verlauf unten, nur damit die Schrift lesbar ist. Gehört zum Vorher-Bild. */
const Gradient: React.FC = () => {
  const frame = useCurrentFrame();
  const g = WOHNUNG.gradient;
  const strength =
    frame >= T.loop
      ? 1
      : interpolate(frame, [T.hookOut, T.hookOut + g.settleFrames], [1, g.rest], {easing: EASE.inOut, ...clamp});
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, 0)} ${g.from * 100}%, ${withAlpha(COLOR.obsidian, g.alpha * strength)} ${g.to * 100}%)`,
      }}
    />
  );
};

/** Abdunkeln für die Frage in der Mitte (Frame 198–250). */
const Scrim: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLOR.obsidian,
        opacity: interpolate(frame, [T.labelsOut, T.labelsOut + WOHNUNG.scrim.frames], [0, WOHNUNG.scrim.alpha], {easing: EASE.inOut, ...clamp}),
      }}
    />
  );
};

const Room: React.FC<{readonly videoFrames?: number}> = ({videoFrames}) => {
  const frame = useCurrentFrame();
  const span = T.after - T.video;
  const wipe = interpolate(frame, [T.loop, T.loop + T.wipeFrames], [0, 1], {easing: EASE.inOut, ...clamp});
  const beforeVisible = frame < T.white || frame >= T.loop;

  return (
    <>
      {beforeVisible ? (
        <>
          <Shot>
            <Img src={staticFile(WOHNUNG.photos.before)} style={photo} />
          </Shot>
          <Gradient />
          {frame < T.white ? <Scrim /> : null}
        </>
      ) : null}

      {frame >= T.video && frame < T.after ? (
        <Shot>
          <Video
            name="Verwandlung"
            src={staticFile(WOHNUNG.video)}
            from={T.video}
            durationInFrames={span}
            // Die letzten Bilder der Datei liefert der Decoder nicht (Frame 621 bliebe leer). Sie sind ohnehin
            // Wiederholungen des Endbilds, deshalb endet die Einstellung ein paar Bilder vor dem Dateiende.
            playbackRate={((videoFrames ?? span) - WOHNUNG.videoTail) / span}
            muted
            style={{...photo, transformOrigin: '0 0', transform: `matrix(${WOHNUNG.videoFit.join(', ')})`}}
          />
        </Shot>
      ) : null}

      {frame >= T.after ? (
        // Nachher wird von rechts nach links wieder zu Vorher: Der rechte Rand des Ausschnitts wandert nach links.
        <AbsoluteFill style={{clipPath: `inset(0 ${wipe * 100}% 0 0)`}}>
          <Shot>
            <Img src={staticFile(WOHNUNG.photos.after)} style={photo} />
          </Shot>
        </AbsoluteFill>
      ) : null}
      {wipe > 0 && wipe < 1 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: CANVAS.width * (1 - wipe) - WOHNUNG.edge / 2,
            width: WOHNUNG.edge,
            height: CANVAS.height,
            backgroundColor: COLOR.textOnDark,
          }}
        />
      ) : null}
    </>
  );
};

/* ───────────── Beschriftungen ───────────── */

const Callouts: React.FC<{readonly phase: 'before' | 'after'}> = ({phase}) => {
  const frame = useCurrentFrame();
  const scale = scaleAt(frame);
  const starts = phase === 'before' ? T.labels : T.labelsAfter;
  const out = phase === 'before' ? T.labelsOut : T.labelsAfterOut;

  return (
    <>
      {WOHNUNG.labels.map((label, i) => (
        <Label
          key={label.before}
          text={label[phase]}
          at={label.card}
          target={project(label.target, scale)}
          start={starts[i]}
          out={out}
          side={label.side}
          lineColor={label.on[phase] === 'dark' ? COLOR.textOnDark : COLOR.obsidian}
        />
      ))}
    </>
  );
};

/* ───────────── Schrift ───────────── */

const safeBottom = CANVAS.height - (TYPE_SAFE.y + TYPE_SAFE.height);
const labelHeight = TYPE.label.fontSize * TYPE.label.lineHeight;

const small: React.CSSProperties = {
  fontFamily: TYPE.family,
  fontSize: TYPE.label.fontSize,
  lineHeight: TYPE.label.lineHeight,
  letterSpacing: TYPE.label.letterSpacing,
  fontWeight: TYPE.label.fontWeight,
  color: COLOR.mutedGray,
};

/** Hook unten links über dem Wort "Beispiel". Zeile 1 ab Frame 6, Zeile 2 ab Frame 48. */
const Hook: React.FC<{readonly lines: readonly [string, string]}> = ({lines}) => {
  const ready = useFontReady();
  const fontSize = ready
    ? Math.min(
        TYPE.hook.fontSize,
        ...lines.map(
          (text) =>
            fitText({
              text,
              withinWidth: WOHNUNG.hook.maxWidth,
              fontFamily: TYPE.family,
              fontWeight: TYPE.hook.fontWeight,
              letterSpacing: TYPE.hook.letterSpacing,
              validateFontIsLoaded: true,
            }).fontSize,
        ),
      )
    : TYPE.hook.fontSize;
  const type = {...TYPE.hook, fontSize};

  return (
    <div style={{position: 'absolute', left: TYPE_SAFE.x, bottom: safeBottom + labelHeight + WOHNUNG.hook.gap}}>
      <LineReveal lines={[lines[0]]} start={T.hookLine1} out={T.hookOut} type={type} />
      <LineReveal lines={[lines[1]]} start={T.hookLine2} out={T.hookOut + DUR.lineStagger} type={type} />
    </div>
  );
};

/** Frage 2, mittig in TYPE_SAFE, auf dem abgedunkelten Raum. Der Schnitt auf Weiß nimmt sie mit. */
const Question: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: TYPE_SAFE.x,
      top: TYPE_SAFE.y,
      width: TYPE_SAFE.width,
      height: TYPE_SAFE.height,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <LineReveal lines={QUESTION} start={T.question} type={TYPE.hook} align="center" />
  </div>
);

/** Auflösung oben auf der hellen Decke, damit der eingerichtete Raum frei bleibt. */
const Answer: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: TYPE_SAFE.x, top: WOHNUNG.end.top}}>
      <LineReveal lines={[ANSWER[0]]} start={T.endLine1} out={T.loop} type={TYPE.hook} color={COLOR.obsidian} />
      <LineReveal lines={[ANSWER[1]]} start={T.endLine2} out={T.loop + DUR.lineStagger} type={TYPE.hook} color={COLOR.obsidian} />
      <div style={{overflow: 'hidden', marginTop: WOHNUNG.end.creditGap}}>
        <div
          style={{
            ...small,
            color: COLOR.obsidian,
            translate: interpolate(
              frame,
              [T.credit, T.credit + DUR.textIn, T.loop + DUR.lineStagger, T.loop + DUR.lineStagger + DUR.textOut],
              ['0% 110%', '0% 0%', '0% 0%', '0% -125%'],
              {easing: [EASE.out, EASE.inOut, EASE.in], ...clamp},
            ),
          }}
        >
          {CREDIT}
        </div>
      </div>
    </div>
  );
};

/* ───────────── Ton ───────────── */

const Sound: React.FC<{readonly audio?: WohnungAudio}> = ({audio}) => {
  const frame = useCurrentFrame();
  const riserStart = audio?.riser ? Math.max(0, T.white - audio.riser) : 0;
  const v = WOHNUNG.volume;

  // Fehlt eine Datei, bleibt die Stelle stumm. Frame 250–262 ist immer still.
  return (
    <>
      {audio?.tick
        ? T.labels.map((at) => (
            <Audio key={at} name="Tick" src={staticFile(WOHNUNG.audio.tick)} from={at} durationInFrames={Math.min(audio.tick ?? 0, T.white - at)} volume={v.tick} />
          ))
        : null}
      {audio?.riser ? (
        <Audio
          name="Riser"
          src={staticFile(WOHNUNG.audio.riser)}
          from={riserStart}
          trimBefore={Math.max(0, audio.riser - T.white)}
          durationInFrames={T.white - riserStart}
          volume={interpolate(frame, [riserStart, T.white], [v.riserFrom, v.riserTo], clamp)}
        />
      ) : null}
      {audio?.hit ? <Audio name="Schlag" src={staticFile(WOHNUNG.audio.hit)} from={T.video} volume={v.hit} /> : null}
    </>
  );
};

/* ───────────── Komposition ───────────── */

export const FoavWohnung: React.FC<WohnungProps> = ({hookVariant, audio, videoFrames}) => {
  const frame = useCurrentFrame();

  return (
    // Studio-White ist der Grund: Frame 250–262 zeigt nur ihn und das Korn.
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Room videoFrames={videoFrames} />

      {frame < T.white ? <Callouts phase="before" /> : null}
      {frame >= T.video && frame < T.after + DUR.textOut ? <Callouts phase="after" /> : null}

      {frame < T.push + DUR.textOut ? <Hook lines={HOOKS[hookVariant]} /> : null}
      {frame >= T.question && frame < T.white ? <Question /> : null}
      {frame >= T.after ? <Answer /> : null}

      <div style={{...small, position: 'absolute', left: TYPE_SAFE.x, bottom: safeBottom}}>{WOHNUNG.labelText}</div>
      {/* Auf dem Foto ist Muted-Gray nicht zu lesen (die Decke ist selbst grau): dort Obsidian, auf Weiß Muted-Gray. */}
      <Watermark color={frame >= T.white && frame < T.video ? COLOR.mutedGray : COLOR.obsidian} />

      <Sound audio={audio} />
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};
