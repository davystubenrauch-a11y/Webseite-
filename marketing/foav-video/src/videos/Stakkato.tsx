import {Audio} from '@remotion/media';
import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {audioFrames} from '../components/audio';
import {Grain} from '../components/Grain';
import {SafeGuides} from '../components/SafeGuides';
import {Stage} from '../components/Stage';
import {WordBeat} from '../components/WordBeat';
import {BEAT, COLOR, DUR, EASE, STAGE, STAKKATO, TYPING, springIn} from '../tokens/foav-motion-tokens';
import {VOICE_SWITCHES} from './stakkato-voice';

/* ───────────── Text und Takt (prompts/1-stakkato.md) ───────────── */

export type HookVariant = 'neugier' | 'these';

/** Ein Bild: das große Wort, optional die kleine Zeile darüber (was davor schon gesagt wurde). */
type Unit = {readonly word: string; readonly above?: string; readonly accent?: boolean};

/**
 * Aufbau wie im Referenzvideo (refs/NOTES.md, ref3): eine Zeile, die eine Frage aufwirft und sich
 * dabei stapelt, dann einzelne Wörter als Antwort, jedes kürzer als das vorige, am Ende ein getipptes
 * Wort. Stand 21.12. nach zwei Fassungen, die die Gründer abgelehnt haben:
 * 1. "deine website ist kein flyer. sie ist empfang schaufenster …": kein lesbarer Satz.
 * 2. Sinn-Einheiten mit langen Standzeiten: kein Rhythmus, sagt zu viel, wirft keine Frage auf.
 * Jetzt: eine echte Frage, darauf Ein-Wort-Antworten, und das Ende gibt die Frage zurück.
 */
const TEXTS: Record<HookVariant, {readonly hook: readonly Unit[]; readonly end: readonly [string, string]}> = {
  neugier: {
    hook: [{word: 'was'}, {word: 'bringt', above: 'was'}, {word: 'dir'}, {word: 'deine'}, {word: 'website?', above: 'deine', accent: true}],
    end: ['oder', 'nichts?'],
  },
  these: {
    hook: [{word: 'eine'}, {word: 'gute', above: 'eine'}, {word: 'website', above: 'eine gute', accent: true}, {word: 'bringt'}, {word: 'dir', above: 'bringt'}],
    end: ['und', 'deine?'],
  },
};

/** Die Antworten: ein Wort pro Bild. */
const LIST = ['anfragen', 'termine', 'reservierungen', 'bestellungen', 'neukunden', 'stammkunden', 'empfehlungen', 'vertrauen', 'umsatz'] as const;

/**
 * Dauer pro Bild in Frames, nach dem Takt des Referenzvideos: jedes Wort kürzer als das vorige,
 * vor dem letzten Wort ein Atemzug, das letzte Wort wird getippt. Die Startframes werden daraus berechnet.
 */
const DURATIONS = [44, 40, 36, 32, 52, 30, 28, 26, 26, 24, 24, 22, 22, 20, 30, 78] as const;

const HOOK_WORDS = 5;
const TYPED = DURATIONS.length - 1; // das letzte Wort

type Beat = Unit & {readonly start: number; readonly frames: number};

/** Baut den Ablauf einer Variante und wirft einen Fehler, wenn ein Wort zu kurz steht. */
export const buildPlan = (variant: HookVariant) => {
  const text = TEXTS[variant];
  const units: Unit[] = [...text.hook, ...LIST.map((word) => ({word})), ...text.end.map((word) => ({word}))];
  if (units.length !== DURATIONS.length) {
    throw new Error(`Stakkato (${variant}): ${units.length} Wörter, aber ${DURATIONS.length} Dauern.`);
  }

  const frames: number[] = [...DURATIONS];
  const switches = VOICE_SWITCHES[variant];
  if (switches) {
    // Schnitte von Wort 1 bis 5 auf die gemessenen Wortanfänge legen. Die Summe der ersten fünf bleibt gleich.
    const hookEnd = DURATIONS.slice(0, HOOK_WORDS).reduce((a, b) => a + b, 0);
    const edges = [0, ...switches, hookEnd];
    for (let i = 0; i < HOOK_WORDS; i++) {
      frames[i] = edges[i + 1] - edges[i];
    }
  }

  const beats: Beat[] = [];
  let start = 0;
  frames.forEach((length, i) => {
    if (length < BEAT.minFrames) {
      throw new Error(`Stakkato (${variant}): Wort ${i + 1} "${units[i].word}" steht nur ${length} Frames. Mindestens ${BEAT.minFrames} (Schutz vor Flackern).`);
    }
    beats.push({...units[i], start, frames: length});
    start += length;
  });

  const hit = beats[TYPED].start; // Schlag: Start des letzten Wortes
  const typingEnd = hit + Array.from(beats[TYPED].word).length * TYPING.framesPerChar;
  const wordsEnd = start; // Summe aller Dauern
  const exitStart = wordsEnd + DUR.textOut;
  const loopStart = exitStart + DUR.textOut;
  return {beats, hit, typingEnd, wordsEnd, exitStart, loopStart, total: loopStart + STAKKATO.emptyFrames};
};

// Prüfung beim Start: jede Variante einmal bauen.
export const STAKKATO_FRAMES = (Object.keys(TEXTS) as HookVariant[]).map((variant) => buildPlan(variant).total)[0];

/* ───────────── Ton ───────────── */

export type StakkatoAudio = {
  /** Länge in Frames, null = Datei fehlt. */
  readonly riser: number | null;
  readonly hit: number | null;
  readonly tick: number | null;
  readonly voice: number | null;
};

export type StakkatoProps = {
  readonly hookVariant: HookVariant;
  readonly audio?: StakkatoAudio;
};

const FILES = {
  riser: 'audio/stakkato/riser.wav',
  hit: 'audio/stakkato/hit.wav',
  tick: 'audio/stakkato/tick.wav',
  voice: (variant: HookVariant) => `audio/stakkato/vo-hook-${variant}.wav`,
} as const;

/** Schaut vor dem Render nach, welche Tondateien da sind. Fehlende bleiben stumm. */
export const calculateStakkatoMetadata: CalculateMetadataFunction<StakkatoProps> = async ({props}) => {
  const [riser, hit, tick, voice] = await Promise.all([
    audioFrames(FILES.riser),
    audioFrames(FILES.hit),
    audioFrames(FILES.tick),
    audioFrames(FILES.voice(props.hookVariant)),
  ]);
  return {props: {...props, audio: {riser, hit, tick, voice}}};
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ───────────── Bild ───────────── */

/** Breite, in die ein Wort passen muss, damit es auch mit Ankunft und Drift in TYPE_SAFE bleibt. */
const FIT = BEAT.maxWidth / Math.max(BEAT.scaleFrom, 1 + STAKKATO.wordDrift);
const FIT_ACCENT = BEAT.maxWidth / Math.max(BEAT.scaleFrom, (1 + STAKKATO.wordDrift) * (1 + STAKKATO.punch));

type Point = {readonly x: number; readonly y: number};

const WordShot: React.FC<{
  readonly beat: Beat;
  readonly index: number;
  readonly spot: Point;
  /** Frames, die das letzte Wort nach dem Tippen stehen bleibt, bevor es abgeht. */
  readonly exitAt?: number;
}> = ({beat, index, spot, exitAt}) => {
  const frame = useCurrentFrame();
  const light = index % 2 === 0;
  const accent = beat.accent === true;
  const typed = index === TYPED;
  const length = Array.from(beat.word).length;

  // Tippen: ein Zeichen alle 4 Frames, danach blinkt der Cursor-Strich zweimal.
  const typingEnd = length * TYPING.framesPerChar;
  const sinceTyping = frame - typingEnd;
  const cycle = TYPING.blinkOn + TYPING.blinkOff;
  const cursor = sinceTyping < 0 || (sinceTyping < TYPING.blinks * cycle && sinceTyping % cycle < TYPING.blinkOn);

  return (
    // Genau eine Bewegung der ganzen Stage, und nur bei flyer.: Punch-in.
    <AbsoluteFill style={{scale: accent ? 1 + STAKKATO.punch * springIn(frame, 0, 'micro') : 1}}>
      <Stage variant={light ? 'light' : 'dark'} spot={spot} />
      <WordBeat
        word={beat.word}
        color={light ? COLOR.obsidian : COLOR.textOnDark}
        maxFontSize={accent ? STAKKATO.accentFontSize : BEAT.maxFontSize}
        maxWidth={accent ? FIT_ACCENT : FIT}
        drift={{amount: STAKKATO.wordDrift, end: exitAt ?? beat.frames}}
        typed={typed ? {chars: Math.min(length, Math.floor(frame / TYPING.framesPerChar) + 1), cursor} : undefined}
        out={exitAt}
        lift={STAKKATO.lift}
        above={beat.above}
      />
    </AbsoluteFill>
  );
};

export const Stakkato: React.FC<StakkatoProps> = ({hookVariant, audio}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const plan = buildPlan(hookVariant);
  if (plan.total !== durationInFrames) {
    throw new Error(`Stakkato: Ablauf hat ${plan.total} Frames, die Komposition ${durationInFrames}.`);
  }

  // Lichtfleck: wandert über alle Wörter diagonal und steht im letzten Frame wieder am Startpunkt (Loop).
  const travel =
    frame < plan.loopStart
      ? interpolate(frame, [0, plan.loopStart], [0, 1], {easing: EASE.drift, ...clamp})
      : interpolate(frame, [plan.loopStart, plan.total], [STAKKATO.loopSpotShare, 0], {easing: EASE.out, ...clamp});
  const spot = {
    x: STAGE.spotFrom.x + (STAGE.spotTo.x - STAGE.spotFrom.x) * travel,
    y: STAGE.spotFrom.y + (STAGE.spotTo.y - STAGE.spotFrom.y) * travel,
  };

  const riserStart = audio?.riser ? Math.max(0, plan.hit - audio.riser) : 0;
  const ticks = Array.from(plan.beats[TYPED].word).map((_, i) => plan.hit + i * TYPING.framesPerChar);

  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      {plan.beats.map((beat, i) => {
        const last = i === TYPED;
        return (
          <Sequence
            key={beat.start}
            name={`${i + 1} ${beat.word}`}
            from={beat.start}
            durationInFrames={last ? plan.loopStart - beat.start : beat.frames}
          >
            <WordShot beat={beat} index={i} spot={spot} exitAt={last ? plan.exitStart - beat.start : undefined} />
          </Sequence>
        );
      })}

      <Sequence name="Leer (Loop)" from={plan.loopStart} durationInFrames={plan.total - plan.loopStart}>
        <Stage variant="light" spot={spot} />
      </Sequence>

      {/* Ton. Fehlt eine Datei, bleibt die Stelle stumm. Ab typingEnd ist es still. */}
      {audio?.voice ? (
        <Audio name="Stimme" src={staticFile(FILES.voice(hookVariant))} from={STAKKATO.voiceStart} volume={STAKKATO.volume.voice} />
      ) : null}
      {audio?.riser ? (
        <Audio
          name="Riser"
          src={staticFile(FILES.riser)}
          from={riserStart}
          trimBefore={Math.max(0, audio.riser - plan.hit)}
          durationInFrames={plan.hit - riserStart}
          volume={interpolate(frame, [riserStart, plan.hit], [STAKKATO.volume.riserFrom, STAKKATO.volume.riserTo], clamp)}
        />
      ) : null}
      {audio?.hit ? (
        <Audio name="Schlag" src={staticFile(FILES.hit)} from={plan.hit} durationInFrames={plan.typingEnd - plan.hit} volume={STAKKATO.volume.hit} />
      ) : null}
      {audio?.tick
        ? ticks.map((at) => (
            <Audio
              key={at}
              name="Tick"
              src={staticFile(FILES.tick)}
              from={at}
              durationInFrames={Math.min(audio.tick ?? 0, plan.typingEnd - at)}
              volume={STAKKATO.volume.tick}
            />
          ))
        : null}

      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};
