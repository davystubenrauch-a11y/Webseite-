import {fitText} from '@remotion/layout-utils';
import {Audio, Video} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {audioFrames} from '../../components/audio';
import {useFontReady} from '../../components/font';
import {Grain} from '../../components/Grain';
import {SafeGuides} from '../../components/SafeGuides';
import {Watermark} from '../../components/Watermark';
import {CANVAS, COLOR, DUR, EASE, LABEL, TYPE, TYPE_SAFE, EFFEKT, springIn, withAlpha} from '../../tokens/foav-motion-tokens';
import {Letters, Smear} from '../film2/basis';
import type {GlowName} from '../film2/basis';
import {Blitz, Farblicht, Lichtleck, Staub} from './Effekte';
import {Duell, Nahaufnahmen} from './Szenen';
import type {Ecke} from './Szenen';
import {ramp} from './rampe';

/**
 * Serie "Gleicher Ort.", Modus Raum: derselbe Ort vorher und nachher.
 * Frage 1 (Hook) → drei Mängel → Frage 2 → Weiß → Verwandlung mit den drei Gegenstücken → Auflösung → Loop.
 * `baueRaum` macht daraus eine Komposition; Wohnung und Café unterscheiden sich nur in Werten, Texten und Linien.
 */

type Paar = readonly [string, string];
type Point = {readonly x: number; readonly y: number};
type Grund = 'dark' | 'light';
type Fahrt = Stop & {readonly at: number};

export type RaumWerte = {
  readonly frames: number;
  readonly photos: {readonly before: string; readonly after: string};
  readonly video: string;
  readonly videoFit: readonly number[];
  readonly videoTail: number;
  readonly t: Readonly<
    Record<
      | 'hookLine1'
      | 'hookLine2'
      | 'hookOut'
      | 'push'
      | 'labelsOut'
      | 'question'
      | 'white'
      | 'video'
      | 'labelsAfterOut'
      | 'after'
      | 'endLine1'
      | 'endLine2'
      | 'credit'
      | 'loop'
      | 'wipeFrames'
      | 'details'
      | 'detailStep'
      | 'duell'
      | 'duellEnd',
      number
    >
  > & {
    readonly labels: readonly number[];
    readonly labelsAfter: readonly number[];
    readonly leaks: readonly number[];
  };
  readonly camera: {
    readonly hook: {readonly from: Stop; readonly to: Stop};
    readonly before: readonly Fahrt[];
    readonly dive: {
      readonly from: number;
      readonly s: number;
      readonly blur: number;
      readonly x: number;
      readonly y: number;
    };
    readonly start: Stop;
    readonly during: readonly Fahrt[];
    readonly card: Readonly<Record<'s' | 'ty' | 'top' | 'side' | 'radius' | 'from' | 'to' | 'back' | 'push' | 'pushY', number>>;
  };
  readonly callout: Readonly<Record<'fontSize' | 'radius' | 'padX' | 'padY', number>>;
  readonly question: {readonly fontSize: number};
  readonly answer: Readonly<Record<'top' | 'maxWidth' | 'maxSize', number>>;
  readonly gradient: Readonly<Record<'from' | 'to' | 'alpha' | 'rest' | 'settleFrames', number>>;
  readonly scrim: {readonly alpha: number; readonly frames: number};
  readonly hook: {readonly maxWidth: number; readonly gap: number};
  readonly end: {readonly creditGap: number};
  readonly edge: number;
  readonly labels: readonly {
    readonly before: string;
    readonly after: string;
    readonly card: Point;
    readonly side: 'left' | 'right';
    readonly target: Point;
    readonly targetAfter?: Point;
    readonly on: {readonly before: Grund; readonly after: Grund};
  }[];
  readonly audio: {
    readonly riser: string;
    readonly hit: string;
    readonly tick: string;
  };
  readonly volume: Readonly<Record<'riserFrom' | 'riserTo' | 'hit' | 'tick', number>>;
  readonly glow: {readonly before: GlowName; readonly after: GlowName; readonly leak: GlowName};
  readonly flicker: boolean;
  readonly ecken: readonly Ecke[];
};

export type RaumTexte<H extends string> = {
  readonly hooks: Record<H, Paar>;
  readonly question: Paar;
  /** Frage im Duell (vorher gegen nachher). */
  readonly duell: Paar;
  readonly answer: Paar;
  readonly credit: string;
};

export type RaumAudio = {
  /** Länge in Frames, null = Datei fehlt. */
  readonly riser: number | null;
  readonly hit: number | null;
  readonly tick: number | null;
};

export type RaumProps<H extends string> = {
  readonly hookVariant: H;
  readonly audio?: RaumAudio;
  /** Länge des Videos in Frames, damit es auf genau die Einstellung gestreckt wird. */
  readonly videoFrames?: number;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
type Stop = {readonly s: number; readonly x: number; readonly y: number};
/** Bildlage: Punkt p des Fotos liegt bei t + p · s. */
type View = {readonly s: number; readonly tx: number; readonly ty: number};
const view = ({s, x, y}: Stop): View => ({
  s,
  tx: x * (1 - s),
  ty: y * (1 - s),
});
const mixView = (a: View, b: View, p: number): View => ({
  s: a.s + (b.s - a.s) * p,
  tx: a.tx + (b.tx - a.tx) * p,
  ty: a.ty + (b.ty - a.ty) * p,
});

/** Beide Fotos füllen das Bild ohne Beschnitt: So liegen sie deckungsgleich. */
const photo: React.CSSProperties = {
  position: 'absolute',
  left: 0,
  top: 0,
  width: CANVAS.width,
  height: CANVAS.height,
  objectFit: 'fill',
};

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

export const baueRaum = <H extends string>(W: RaumWerte, text: RaumTexte<H>, Linien: React.FC) => {
  const T = W.t;
  const C = W.camera;
  const END = W.frames - 1;

  /** Schaut vor dem Render nach, welche Tondateien da sind und wie lang das Video ist. */
  const calculateMetadata: CalculateMetadataFunction<RaumProps<H>> = async ({props}) => {
    const [riser, hit, tick, videoFrames] = await Promise.all([audioFrames(W.audio.riser), audioFrames(W.audio.hit), audioFrames(W.audio.tick), audioFrames(W.video)]);
    return {
      props: {
        ...props,
        audio: {riser, hit, tick},
        videoFrames: videoFrames ?? undefined,
      },
    };
  };

  /* ───────────── Kamera ───────────── */

  /** Von Station zu Station, jede Fahrt gefedert ohne Wippen. */
  const follow = (frame: number, start: View, stops: readonly (Stop & {readonly at: number})[]): View => {
    let current = start;
    let previous = start;
    for (const stop of stops) {
      const next = view(stop);
      const p = springIn(frame, stop.at, 'camera');
      current = {
        s: current.s + (next.s - previous.s) * p,
        tx: current.tx + (next.tx - previous.tx) * p,
        ty: current.ty + (next.ty - previous.ty) * p,
      };
      previous = next;
    }
    return current;
  };

  const HOOK_FROM = view(C.hook.from);
  const CARD_VIEW: View = {
    s: C.card.s,
    tx: (CANVAS.width / 2) * (1 - C.card.s),
    ty: C.card.ty,
  };

  /** Wie weit das Bild zur Karte geschrumpft ist (0…1). Auf Frame 779 ist es wieder randlos. */
  const cardAt = (frame: number) => ramp(frame, C.card.from, C.card.to, 0, 1, EASE.inOut) * (1 - ramp(frame, T.loop, T.loop + C.card.back, 0, 1, EASE.inOut));

  /** Lage des Raums in jedem Frame. Auf Frame 779 steht wieder der Wert von Frame 0. */
  const viewAt = (frame: number): View => {
    if (frame < T.white) {
      const hook = mixView(HOOK_FROM, view(C.hook.to), ramp(frame, 0, T.push, 0, 1, EASE.out));
      const at = follow(frame, hook, C.before);
      const dive = ramp(frame, C.dive.from, T.white, 0, C.dive.s, EASE.in);
      const s = at.s * (1 + dive);
      // Der Sturz geht auf das Fenster zu.
      const px = at.tx + C.dive.x * at.s;
      const py = at.ty + C.dive.y * at.s;
      return {s, tx: px - C.dive.x * s, ty: py - C.dive.y * s};
    }
    if (frame < T.after) {
      return follow(frame, view(C.start), C.during);
    }
    const last = view(C.during[C.during.length - 1]);
    const small = mixView(last, CARD_VIEW, ramp(frame, C.card.from, C.card.to, 0, 1, EASE.inOut));
    const push = 1 + ramp(frame, C.card.to, T.loop, 0, C.card.push, EASE.drift);
    const pushed = {
      s: small.s * push,
      tx: small.tx - (CANVAS.width / 2) * small.s * (push - 1),
      ty: small.ty - C.card.pushY * small.s * (push - 1),
    };
    return mixView(pushed, HOOK_FROM, ramp(frame, T.loop, T.loop + C.card.back, 0, 1, EASE.inOut));
  };

  /** Stelle im Foto → Stelle im Bild bei der Kamera dieses Frames. */
  const project = (p: Point, v: View): Point => ({
    x: v.tx + p.x * v.s,
    y: v.ty + p.y * v.s,
  });

  /** Der Raum mit Kamera. Schnelle Fahrten verwischen in Fahrtrichtung. */
  const Shot: React.FC<{readonly children: React.ReactNode}> = ({children}) => {
    const frame = useCurrentFrame();
    const v = viewAt(frame);
    return (
      <AbsoluteFill
        style={{
          transformOrigin: '0 0',
          transform: `translate(${v.tx}px, ${v.ty}px) scale(${v.s})`,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  };

  /* ───────────── Raum ───────────── */

  /** Verlauf unten, nur damit die Schrift lesbar ist. Gehört zum Vorher-Bild. */
  const Gradient: React.FC = () => {
    const frame = useCurrentFrame();
    const g = W.gradient;
    const strength = frame >= T.loop ? 1 : interpolate(frame, [T.hookOut, T.hookOut + g.settleFrames], [1, g.rest], {easing: EASE.inOut, ...clamp});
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
          opacity: interpolate(frame, [T.labelsOut, T.labelsOut + W.scrim.frames], [0, W.scrim.alpha], {easing: EASE.inOut, ...clamp}),
        }}
      />
    );
  };

  const Room: React.FC<{readonly videoFrames?: number}> = ({videoFrames}) => {
    const frame = useCurrentFrame();
    const span = T.after - T.video;
    const wipe = interpolate(frame, [T.loop, T.loop + T.wipeFrames], [0, 1], {
      easing: EASE.inOut,
      ...clamp,
    });
    const beforeVisible = frame < T.white || frame >= T.loop;
    const card = cardAt(frame);
    const K = C.card;
    const near = (f: number) => viewAt(Math.max(0, Math.min(END, f)));
    // Wie schnell sich Mitte und Rand bewegen (nicht über die Schnitte auf 250, 262 und 622 hinweg messen).
    const cut = [T.white, T.video, T.after].some((c) => frame === c || frame === c - 1 || frame === T.duellEnd || frame === T.duellEnd - 1);
    const mid = project({x: 540, y: 960}, near(frame + 0.5));
    const was = project({x: 540, y: 960}, near(frame - 0.5));
    const zoom = Math.abs(near(frame + 0.5).s - near(frame - 0.5).s) * 320;
    const moveX = cut || frame === 0 || frame === END ? 0 : Math.abs(mid.x - was.x) + zoom;
    const moveY = cut || frame === 0 || frame === END ? 0 : Math.abs(mid.y - was.y) + zoom;
    const dive = ramp(frame, C.dive.from, T.white, 0, C.dive.blur, EASE.in) * (frame < T.white ? 1 : 0);
    const edgeX = CANVAS.width * (1 - wipe);
    // Alte Röhren flackern: kurze, feste Aussetzer rund um das zweite Schild.
    const flicker = W.flicker ? (EFFEKT.flicker.find(([at, length]) => frame >= T.labels[1] + at && frame < T.labels[1] + at + length)?.[2] ?? 0) : 0;

    return (
      <AbsoluteFill
        style={{
          transform: card > 0 ? `perspective(${EFFEKT.duell.perspective}px) rotateY(${Math.sin((frame - T.duellEnd) / 26) * EFFEKT.karte.y * card}deg) rotateX(${EFFEKT.karte.x * card}deg)` : undefined,
          transformOrigin: '50% 70%',
          clipPath: card > 0 ? `inset(${K.top * card}px ${K.side * card}px 0px ${K.side * card}px round ${K.radius * card}px ${K.radius * card}px 0px 0px)` : undefined,
        }}
      >
        {beforeVisible ? (
          <>
            <Smear x={moveX + dive * 3} y={moveY + dive * 3} style={{inset: 0}}>
              <Shot>
                <Img src={staticFile(W.photos.before)} style={photo} />
              </Shot>
            </Smear>
            <Gradient />
            {flicker > 0 ? <AbsoluteFill style={{backgroundColor: COLOR.obsidian, opacity: flicker}} /> : null}
            {frame >= T.labels[0] && frame < T.labelsOut + DUR.textOut ? (
              <Shot>
                <Linien />
              </Shot>
            ) : null}
            {frame < T.white ? <Scrim /> : null}
          </>
        ) : null}

        {frame >= T.video && frame < T.after ? (
          <Smear x={moveX} y={moveY} style={{inset: 0}}>
            <Shot>
              <Video
                name="Verwandlung"
                src={staticFile(W.video)}
                from={T.video}
                durationInFrames={span}
                // Die letzten Bilder der Datei liefert der Decoder nicht (Frame 621 bliebe leer). Sie sind ohnehin
                // Wiederholungen des Endbilds, deshalb endet die Einstellung ein paar Bilder vor dem Dateiende.
                playbackRate={((videoFrames ?? span) - W.videoTail) / span}
                muted
                style={{
                  ...photo,
                  transformOrigin: '0 0',
                  transform: `matrix(${W.videoFit.join(', ')})`,
                }}
              />
            </Shot>
          </Smear>
        ) : null}

        {frame >= T.duellEnd && wipe < 1 ? (
          // Nachher wird von rechts nach links wieder zu Vorher: Der rechte Rand des Ausschnitts wandert nach links.
          <AbsoluteFill style={{clipPath: `inset(0 ${wipe * 100}% 0 0)`}}>
            <Smear x={moveX} y={moveY} style={{inset: 0}}>
              <Shot>
                <Img src={staticFile(W.photos.after)} style={photo} />
              </Shot>
            </Smear>
          </AbsoluteFill>
        ) : null}
        {wipe > 0 && wipe < 1 ? (
          <>
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: edgeX,
                width: 260,
                backgroundImage: `linear-gradient(to left, transparent, ${withAlpha(COLOR.studioWhite, 0.4)})`,
                opacity: Math.sin(Math.PI * wipe),
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: edgeX - W.edge,
                width: W.edge * 2,
                backgroundColor: COLOR.studioWhite,
                boxShadow: `0 0 34px 8px ${withAlpha(COLOR.studioWhite, 0.75)}`,
              }}
            />
          </>
        ) : null}
        {/* Der Schlag auf 262: Das Weiß reißt auf. */}
        {frame >= T.video && frame < T.video + 26 ? (
          <AbsoluteFill
            style={{
              backgroundColor: COLOR.studioWhite,
              opacity: ramp(frame, T.video - 1, T.video + 25, 0.9, 0, EASE.out),
            }}
          />
        ) : null}
      </AbsoluteFill>
    );
  };

  /* ───────────── Beschriftungen ───────────── */

  /** Schild mit 1-px-Linie und Punkt an der gemeinten Stelle; von dort läuft beim Ankommen ein Ring aus. */
  const Schild: React.FC<{
    readonly text: string;
    readonly at: Point;
    readonly target: Point;
    readonly start: number;
    readonly out: number;
    readonly side: 'left' | 'right';
    readonly line: string;
  }> = ({text, at, target, start, out, side, line}) => {
    const frame = useCurrentFrame();
    const gone = ramp(frame, out, out + DUR.textOut, 0, 1, EASE.in);
    const p = springIn(frame, start, 'card');
    const ring = ramp(frame, start, start + 34, 0, 1, EASE.out);
    const q = Math.min(1, p) * (1 - gone);
    const K = W.callout;
    if (frame < start) {
      return null;
    }
    return (
      <>
        <svg width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute', left: 0, top: 0}}>
          <line x1={target.x} y1={target.y} x2={target.x + (at.x - target.x) * q} y2={target.y + (at.y - target.y) * q} stroke={line} strokeWidth={LABEL.line} />
          <circle cx={target.x} cy={target.y} r={9 * q} fill={line} />
          <circle cx={target.x} cy={target.y} r={12 + 64 * ring} fill="none" stroke={line} strokeWidth={4 * (1 - ring)} opacity={(1 - ring) * (1 - gone)} />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: at.x,
            top: at.y,
            transformOrigin: side === 'right' ? '100% 50%' : '0% 50%',
            transform: `translate(${side === 'right' ? '-100%' : '0%'}, -50%) translateY(${(1 - p) * 46}px) scale(${0.7 + 0.3 * p - gone * 0.2})`,
            opacity: Math.min(1, p * 1.8) * (1 - gone),
            filter: p < 0.97 || gone > 0 ? `blur(${(Math.max(0, 1 - p) + gone) * 12}px)` : undefined,
            padding: `${K.padY}px ${K.padX}px`,
            borderRadius: K.radius,
            backgroundColor: COLOR.graphiteCard,
            boxShadow: `0 24px 50px ${withAlpha(COLOR.obsidian, 0.35)}`,
            color: COLOR.textOnDark,
            fontFamily: TYPE.family,
            fontSize: K.fontSize,
            lineHeight: TYPE.label.lineHeight,
            letterSpacing: '-0.02em',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {text}
        </div>
      </>
    );
  };

  const Callouts: React.FC<{readonly phase: 'before' | 'after'}> = ({phase}) => {
    const frame = useCurrentFrame();
    const v = viewAt(phase === 'after' ? Math.min(frame, T.after - 1) : frame);
    const starts = phase === 'before' ? T.labels : T.labelsAfter;
    const out = phase === 'before' ? T.labelsOut : T.labelsAfterOut;
    return (
      <>
        {W.labels.map((label, i) => (
          <Schild
            key={label.before}
            text={label[phase]}
            at={label.card}
            target={project(phase === 'after' ? (label.targetAfter ?? label.target) : label.target, v)}
            start={starts[i]}
            out={out}
            side={label.side}
            line={label.on[phase] === 'dark' ? COLOR.textOnDark : COLOR.obsidian}
          />
        ))}
      </>
    );
  };

  /* ───────────── Schrift ───────────── */

  /** Hook unten links. Zeile 1 ab Frame 6, Zeile 2 ab Frame 48. */
  const Hook: React.FC<{readonly lines: readonly [string, string]}> = ({lines}) => {
    const ready = useFontReady();
    const fontSize = ready
      ? Math.min(
          TYPE.hook.fontSize,
          ...lines.map(
            (text) =>
              fitText({
                text,
                withinWidth: W.hook.maxWidth,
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
      <div
        style={{
          position: 'absolute',
          left: TYPE_SAFE.x,
          bottom: safeBottom + labelHeight + W.hook.gap,
        }}
      >
        <Letters text={lines[0]} start={T.hookLine1} out={T.hookOut} type={type} color={COLOR.textOnDark} />
        <Letters text={lines[1]} start={T.hookLine2} out={T.hookOut + 4} type={type} color={COLOR.textOnDark} />
      </div>
    );
  };

  /** Frage 2, mittig in TYPE_SAFE, auf dem abgedunkelten Raum. Der Schnitt auf Weiß nimmt sie mit. */
  const Question: React.FC = () => {
    const frame = useCurrentFrame();
    const type = {...TYPE.hook, fontSize: W.question.fontSize};
    const grow = 1 + ramp(frame, T.question, T.white, 0, 0.06, EASE.drift);
    return (
      <div
        style={{
          position: 'absolute',
          left: TYPE_SAFE.x,
          top: TYPE_SAFE.y,
          width: TYPE_SAFE.width,
          height: TYPE_SAFE.height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          scale: grow,
        }}
      >
        <Letters text={text.question[0]} start={T.question - 6} type={type} color={COLOR.textOnDark} />
        <Letters text={text.question[1]} start={T.question + 2} type={type} color={COLOR.textOnDark} />
      </div>
    );
  };

  /** Auflösung: Das Bild ist zur Karte geworden, darüber steht der Satz groß auf Weiß. */
  const Answer: React.FC = () => {
    const frame = useCurrentFrame();
    const ready = useFontReady();
    const A = W.answer;
    const fontSize = ready
      ? Math.min(
          A.maxSize,
          ...text.answer.map(
            (text) =>
              fitText({
                text,
                withinWidth: A.maxWidth,
                fontFamily: TYPE.family,
                fontWeight: TYPE.hook.fontWeight,
                letterSpacing: TYPE.hook.letterSpacing,
                validateFontIsLoaded: true,
              }).fontSize,
          ),
        )
      : A.maxSize;
    const type = {...TYPE.hook, fontSize};
    return (
      <div style={{position: 'absolute', left: TYPE_SAFE.x, top: A.top}}>
        <Letters text={text.answer[0]} start={T.endLine1} out={T.loop - 4} type={type} color={COLOR.obsidian} />
        <Letters text={text.answer[1]} start={T.endLine2} out={T.loop} type={type} color={COLOR.obsidian} />
        <div style={{overflow: 'hidden', marginTop: W.end.creditGap}}>
          <div
            style={{
              ...small,
              color: COLOR.obsidian,
              translate: interpolate(frame, [T.credit, T.credit + DUR.textIn, T.loop, T.loop + DUR.textOut], ['0% 110%', '0% 0%', '0% 0%', '0% -125%'], {easing: [EASE.out, EASE.inOut, EASE.in], ...clamp}),
            }}
          >
            {text.credit}
          </div>
        </div>
      </div>
    );
  };

  /* ───────────── Ton ───────────── */

  const Sound: React.FC<{readonly audio?: RaumAudio}> = ({audio}) => {
    const frame = useCurrentFrame();
    const riserStart = audio?.riser ? Math.max(0, T.white - audio.riser) : 0;
    const v = W.volume;

    // Fehlt eine Datei, bleibt die Stelle stumm. Frame 250–262 ist immer still.
    return (
      <>
        {audio?.tick ? T.labels.map((at) => <Audio key={at} name="Tick" src={staticFile(W.audio.tick)} from={at} durationInFrames={Math.min(audio.tick ?? 0, T.white - at)} volume={v.tick} />) : null}
        {audio?.riser ? (
          <Audio
            name="Riser"
            src={staticFile(W.audio.riser)}
            from={riserStart}
            trimBefore={Math.max(0, audio.riser - T.white)}
            durationInFrames={T.white - riserStart}
            volume={interpolate(frame, [riserStart, T.white], [v.riserFrom, v.riserTo], clamp)}
          />
        ) : null}
        {audio?.hit ? <Audio name="Schlag" src={staticFile(W.audio.hit)} from={T.video} volume={v.hit} /> : null}
      </>
    );
  };

  /* ───────────── Komposition ───────────── */

  const Komposition: React.FC<RaumProps<H>> = ({hookVariant, audio, videoFrames}) => {
    const frame = useCurrentFrame();

    return (
      // Studio-White ist der Grund: Frame 250–262 zeigt nur ihn und das Korn.
      <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
        {frame >= T.duellEnd ? <Farblicht name={W.glow.after} opacity={0.75 * cardAt(frame)} x={50} y={46} size={92} /> : null}
        {frame < T.after || frame >= T.duellEnd ? <Room videoFrames={videoFrames} /> : null}
        {frame < T.white ? <Staub opacity={ramp(frame, 0, 30, 0, 0.55, EASE.out)} seed="vor" /> : null}
        {frame >= T.video && frame < T.after ? (
          <>
            <Farblicht name={W.glow.after} opacity={ramp(frame, T.video + 60, T.after, 0, 0.3, EASE.inOut)} x={14} y={34} size={80} blend="screen" />
            <Staub opacity={0.65} seed="nach" />
            {T.leaks.map((at, i) => (
              <Lichtleck key={at} name={W.glow.leak} start={at} strength={0.8} reverse={i % 2 === 1} />
            ))}
          </>
        ) : null}
        <Nahaufnahmen photos={W.photos} ecken={W.ecken} start={T.details} step={T.detailStep} glow={W.glow.after} leak={W.glow.leak} />
        <Duell photos={W.photos} frage={text.duell} start={T.duell} end={T.duellEnd} glow={W.glow.after} last={view(C.during[C.during.length - 1])} />
        <Blitz at={T.after} strength={0.6} frames={10} />
        <Blitz at={T.duellEnd} strength={0.75} />

        {frame < T.white ? <Callouts phase="before" /> : null}
        {frame >= T.video && frame < T.after ? <Callouts phase="after" /> : null}

        {frame < T.push + DUR.textOut ? <Hook lines={text.hooks[hookVariant]} /> : null}
        {frame >= T.question && frame < T.white ? <Question /> : null}
        {frame >= T.duellEnd ? <Answer /> : null}

        {/* Auf dem Foto ist Muted-Gray nicht zu lesen (die Decke ist selbst grau): dort Obsidian, auf den dunklen Szenen hell, auf Weiß Muted-Gray. */}
        <Watermark color={frame >= T.white && frame < T.video ? COLOR.mutedGray : frame >= T.after && frame < T.duellEnd ? COLOR.textOnDark : COLOR.obsidian} />

        <Sound audio={audio} />
        <Grain />
        <SafeGuides />
      </AbsoluteFill>
    );
  };

  return {Komposition, calculateMetadata};
};
