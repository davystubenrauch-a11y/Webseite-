import {fitText} from '@remotion/layout-utils';
import {Audio, Video} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {audioFrames} from '../components/audio';
import {useFontReady} from '../components/font';
import {Grain} from '../components/Grain';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {CANVAS, COLOR, DUR, EASE, LABEL, TYPE, TYPE_SAFE, WOHNUNG, springIn, withAlpha} from '../tokens/foav-motion-tokens';
import {Letters, Smear} from './film2/basis';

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

type Stop = {readonly s: number; readonly x: number; readonly y: number};
/** Bildlage: Punkt p des Fotos liegt bei t + p · s. */
type View = {readonly s: number; readonly tx: number; readonly ty: number};
const view = ({s, x, y}: Stop): View => ({s, tx: x * (1 - s), ty: y * (1 - s)});
const mixView = (a: View, b: View, p: number): View => ({s: a.s + (b.s - a.s) * p, tx: a.tx + (b.tx - a.tx) * p, ty: a.ty + (b.ty - a.ty) * p});
const ramp = (frame: number, from: number, to: number, a: number, b: number, easing: (t: number) => number) => interpolate(frame, [from, to], [a, b], {easing, ...clamp});

/** Von Station zu Station, jede Fahrt gefedert ohne Wippen. */
const follow = (frame: number, start: View, stops: readonly (Stop & {readonly at: number})[]): View => {
  let current = start;
  let previous = start;
  for (const stop of stops) {
    const next = view(stop);
    const p = springIn(frame, stop.at, 'camera');
    current = {s: current.s + (next.s - previous.s) * p, tx: current.tx + (next.tx - previous.tx) * p, ty: current.ty + (next.ty - previous.ty) * p};
    previous = next;
  }
  return current;
};

const HOOK_FROM = view(C.hook.from);
const CARD_VIEW: View = {s: C.card.s, tx: (CANVAS.width / 2) * (1 - C.card.s), ty: C.card.ty};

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
    const px = at.tx + 545 * at.s;
    const py = at.ty + 860 * at.s;
    return {s, tx: px - 545 * s, ty: py - 860 * s};
  }
  if (frame < T.after) {
    return follow(frame, view(C.start), C.during);
  }
  const last = view(C.during[C.during.length - 1]);
  const small = mixView(last, CARD_VIEW, ramp(frame, C.card.from, C.card.to, 0, 1, EASE.inOut));
  const push = 1 + ramp(frame, C.card.to, T.loop, 0, C.card.push, EASE.drift);
  const pushed = {s: small.s * push, tx: small.tx - (CANVAS.width / 2) * small.s * (push - 1), ty: small.ty - 1100 * small.s * (push - 1)};
  return mixView(pushed, HOOK_FROM, ramp(frame, T.loop, T.loop + C.card.back, 0, 1, EASE.inOut));
};

type Point = {readonly x: number; readonly y: number};

/** Stelle im Foto → Stelle im Bild bei der Kamera dieses Frames. */
const project = (p: Point, v: View): Point => ({x: v.tx + p.x * v.s, y: v.ty + p.y * v.s});

/** Der Raum mit Kamera. Schnelle Fahrten verwischen in Fahrtrichtung. */
const Shot: React.FC<{readonly children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const v = viewAt(frame);
  return (
    <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${v.tx}px, ${v.ty}px) scale(${v.s})`}}>
      {children}
    </AbsoluteFill>
  );
};

/** Beide Fotos füllen das Bild ohne Beschnitt: So liegen sie deckungsgleich. */
const photo: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: CANVAS.width, height: CANVAS.height, objectFit: 'fill'};

/* ───────────── Linien im Raum ───────────── */

const LINE = WOHNUNG.lines;

/** Zu jedem Schild zeichnet sich eine Linienfigur in den Raum: Bodenraster, Maß an der Wand, Fensterrahmen. */
const RaumLinien: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = (at: number, extra = 0) => ramp(frame, at + extra, at + extra + LINE.draw, 0, 1, EASE.out);
  const gone = ramp(frame, T.labelsOut, T.labelsOut + DUR.textOut, 0, 1, EASE.in);
  const [floorAt, wallAt, windowAt] = T.labels;
  const F = LINE.floor;
  const rays = Array.from({length: 9}, (_, i) => {
    const x = 240 + i * 75.6;
    const k = (F.front - F.vanish.y) / (F.back - F.vanish.y);
    return {x1: x, x2: F.vanish.x + (x - F.vanish.x) * k};
  });
  const rows = [F.back, 1212, 1280, 1378, 1520, 1720];
  const W = LINE.wall;
  const ticks = 14;
  const dim = (from: number) => 1 - 0.65 * ramp(frame, from, from + 20, 0, 1, EASE.inOut);
  const stroke = {stroke: COLOR.studioWhite, strokeWidth: LINE.width, fill: 'none', pathLength: 1, strokeDasharray: 1} as const;
  return (
    <svg width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - gone, filter: `drop-shadow(0 0 10px ${withAlpha(COLOR.studioWhite, 0.55)})`}}>
      <clipPath id="boden">
        <path d="M240 1165H848L1012 1305L1040 1900H52L62 1312Z" />
      </clipPath>
      <g clipPath="url(#boden)" opacity={0.85 * dim(wallAt)}>
        {rays.map((ray, i) => (
          <line key={i} x1={ray.x1} y1={F.back} x2={ray.x2} y2={F.front} {...stroke} strokeDashoffset={1 - draw(floorAt, i)} />
        ))}
        {rows.map((y, i) => (
          <line key={y} x1={40} y1={y} x2={1050} y2={y} {...stroke} strokeDashoffset={1 - draw(floorAt, 3 + i * 2)} />
        ))}
      </g>
      <g opacity={dim(windowAt)}>
        <line x1={W.x} y1={W.bottom} x2={W.x} y2={W.top} {...stroke} stroke={COLOR.obsidian} strokeDashoffset={1 - draw(wallAt)} />
        {Array.from({length: ticks + 1}, (_, i) => {
          const y = W.bottom + ((W.top - W.bottom) * i) / ticks;
          const l = (i % 7 === 0 ? 46 : 22) * draw(wallAt, 2 + i);
          return <line key={i} x1={W.x - l / 2} x2={W.x + l / 2} y1={y} y2={y} stroke={COLOR.obsidian} strokeWidth={LINE.width} />;
        })}
      </g>
      {LINE.windows.map((w, i) => (
        <rect key={w.x} x={w.x - 9} y={w.y - 9} width={w.w + 18} height={w.h + 18} rx={8} {...stroke} strokeWidth={LINE.width + 1} strokeDashoffset={1 - draw(windowAt, i * 5)} />
      ))}
    </svg>
  );
};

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
  const card = cardAt(frame);
  const K = C.card;
  const near = (f: number) => viewAt(Math.max(0, Math.min(END, f)));
  // Wie schnell sich Mitte und Rand bewegen (nicht über die Schnitte auf 250, 262 und 622 hinweg messen).
  const cut = [T.white, T.video, T.after].some((c) => frame === c || frame === c - 1);
  const mid = project({x: 540, y: 960}, near(frame + 0.5));
  const was = project({x: 540, y: 960}, near(frame - 0.5));
  const zoom = Math.abs(near(frame + 0.5).s - near(frame - 0.5).s) * 320;
  const moveX = cut || frame === 0 || frame === END ? 0 : Math.abs(mid.x - was.x) + zoom;
  const moveY = cut || frame === 0 || frame === END ? 0 : Math.abs(mid.y - was.y) + zoom;
  const dive = ramp(frame, C.dive.from, T.white, 0, C.dive.blur, EASE.in) * (frame < T.white ? 1 : 0);
  const edgeX = CANVAS.width * (1 - wipe);

  return (
    <AbsoluteFill style={{clipPath: card > 0 ? `inset(${K.top * card}px ${K.side * card}px 0px ${K.side * card}px round ${K.radius * card}px ${K.radius * card}px 0px 0px)` : undefined}}>
      {beforeVisible ? (
        <>
          <Smear x={moveX + dive * 3} y={moveY + dive * 3} style={{inset: 0}}>
            <Shot>
              <Img src={staticFile(WOHNUNG.photos.before)} style={photo} />
            </Shot>
          </Smear>
          <Gradient />
          {frame >= T.labels[0] && frame < T.labelsOut + DUR.textOut ? (
            <Shot>
              <RaumLinien />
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
        </Smear>
      ) : null}

      {frame >= T.after && wipe < 1 ? (
        // Nachher wird von rechts nach links wieder zu Vorher: Der rechte Rand des Ausschnitts wandert nach links.
        <AbsoluteFill style={{clipPath: `inset(0 ${wipe * 100}% 0 0)`}}>
          <Smear x={moveX} y={moveY} style={{inset: 0}}>
            <Shot>
              <Img src={staticFile(WOHNUNG.photos.after)} style={photo} />
            </Shot>
          </Smear>
        </AbsoluteFill>
      ) : null}
      {wipe > 0 && wipe < 1 ? (
        <>
          <div style={{position: 'absolute', top: 0, bottom: 0, left: edgeX, width: 260, backgroundImage: `linear-gradient(to left, transparent, ${withAlpha(COLOR.studioWhite, 0.4)})`, opacity: Math.sin(Math.PI * wipe)}} />
          <div style={{position: 'absolute', top: 0, bottom: 0, left: edgeX - WOHNUNG.edge, width: WOHNUNG.edge * 2, backgroundColor: COLOR.studioWhite, boxShadow: `0 0 34px 8px ${withAlpha(COLOR.studioWhite, 0.75)}`}} />
        </>
      ) : null}
      {/* Der Schlag auf 262: Das Weiß reißt auf. */}
      {frame >= T.video && frame < T.video + 26 ? <AbsoluteFill style={{backgroundColor: COLOR.studioWhite, opacity: ramp(frame, T.video - 1, T.video + 25, 0.9, 0, EASE.out)}} /> : null}
    </AbsoluteFill>
  );
};

/* ───────────── Beschriftungen ───────────── */

/** Schild mit 1-px-Linie und Punkt an der gemeinten Stelle; von dort läuft beim Ankommen ein Ring aus. */
const Schild: React.FC<{readonly text: string; readonly at: Point; readonly target: Point; readonly start: number; readonly out: number; readonly side: 'left' | 'right'; readonly line: string}> = ({text, at, target, start, out, side, line}) => {
  const frame = useCurrentFrame();
  const gone = ramp(frame, out, out + DUR.textOut, 0, 1, EASE.in);
  const p = springIn(frame, start, 'card');
  const ring = ramp(frame, start, start + 34, 0, 1, EASE.out);
  const q = Math.min(1, p) * (1 - gone);
  const K = WOHNUNG.callout;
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
      {WOHNUNG.labels.map((label, i) => (
        <Schild
          key={label.before}
          text={label[phase]}
          at={label.card}
          target={project(label.target, v)}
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
      <Letters text={lines[0]} start={T.hookLine1} out={T.hookOut} type={type} color={COLOR.textOnDark} />
      <Letters text={lines[1]} start={T.hookLine2} out={T.hookOut + 4} type={type} color={COLOR.textOnDark} />
    </div>
  );
};

/** Frage 2, mittig in TYPE_SAFE, auf dem abgedunkelten Raum. Der Schnitt auf Weiß nimmt sie mit. */
const Question: React.FC = () => {
  const frame = useCurrentFrame();
  const type = {...TYPE.hook, fontSize: WOHNUNG.question.fontSize};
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
      <Letters text={QUESTION[0]} start={T.question - 6} type={type} color={COLOR.textOnDark} />
      <Letters text={QUESTION[1]} start={T.question + 2} type={type} color={COLOR.textOnDark} />
    </div>
  );
};

/** Auflösung: Das Bild ist zur Karte geworden, darüber steht der Satz groß auf Weiß. */
const Answer: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const A = WOHNUNG.answer;
  const fontSize = ready
    ? Math.min(A.maxSize, ...ANSWER.map((text) => fitText({text, withinWidth: A.maxWidth, fontFamily: TYPE.family, fontWeight: TYPE.hook.fontWeight, letterSpacing: TYPE.hook.letterSpacing, validateFontIsLoaded: true}).fontSize))
    : A.maxSize;
  const type = {...TYPE.hook, fontSize};
  return (
    <div style={{position: 'absolute', left: TYPE_SAFE.x, top: A.top}}>
      <Letters text={ANSWER[0]} start={T.endLine1} out={T.loop - 4} type={type} color={COLOR.obsidian} />
      <Letters text={ANSWER[1]} start={T.endLine2} out={T.loop} type={type} color={COLOR.obsidian} />
      <div style={{overflow: 'hidden', marginTop: WOHNUNG.end.creditGap}}>
        <div
          style={{
            ...small,
            color: COLOR.obsidian,
            translate: interpolate(
              frame,
              [T.credit, T.credit + DUR.textIn, T.loop, T.loop + DUR.textOut],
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
