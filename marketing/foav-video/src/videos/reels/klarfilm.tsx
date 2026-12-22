import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useFontReady} from '../../components/font';
import {SafeGuides} from '../../components/SafeGuides';
import {COLOR, EASE, REEL, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import {Punktblende, Raumlicht, Satz, punktOrt} from './klar';
import type {Zeile} from './klar';

/**
 * Gerüst der klaren Geräte-Reels: Satz auf Weiß → Punkt wird zum dunklen Raum (Problem am Handy, drei Wörter) →
 * Frage → Punkt wird zum weißen Raum (Lösung) → Loop zurück zum ersten Satz.
 */
export type Paar = readonly [string, string];
export type KlarT = {readonly hook1: readonly number[]; readonly dot1: number; readonly hook2: readonly number[]; readonly hook2Out: number; readonly phone: number; readonly spots: readonly number[]; readonly down: number; readonly question: readonly number[]; readonly dot2: number};
const Y = 800;

/** Verteilt die Startframes auf die Wörter zweier Zeilen. */
export const satz = (paar: Paar, starts: readonly number[]): readonly Zeile[] => {
  let i = 0;
  return paar.map((text, n) => ({text, starts: text.split(' ').map((_, k, a) => (n === 0 ? starts[Math.min(i++, starts.length - 1)] : starts[starts.length - a.length + k]))}));
};

export const Klarfilm: React.FC<{
  readonly frames: number;
  readonly size: number;
  readonly t: KlarT;
  readonly hooks: readonly [Paar, Paar];
  readonly worte: readonly string[];
  readonly frage: Paar;
  readonly dunkel: React.ReactNode;
  readonly hell: React.ReactNode;
}> = ({frames, size, t: T, hooks: [eins, zwei], worte, frage, dunkel, hell}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const FRAGE = satz(frage, T.question);
  const hook = (zeit: number) => <Satz zeilen={satz(eins, T.hook1)} zeit={zeit} out={T.dot1} size={size} y={Y} ohnePunkt={zeit >= T.dot1} />;
  const da = ramp(frame, T.phone, T.phone + 46, 0, 1, EASE.out);
  const weg = ramp(frame, T.down, T.down + 26, 0, 1, EASE.in);
  const aktiv = T.spots.reduce((n, s, i) => (frame >= s - 6 ? i : n), 0);
  const hoch = 0.5 - 0.5 * Math.cos((frame / frames) * Math.PI * 4);
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Raumlicht loop={frames} hoch={hoch} />
      {frame < T.dot1 + 40 ? hook(frame) : null}
      {frame < T.dot2 + 40 ? (
        <Punktblende at={T.dot1} von={punktOrt(satz(eins, T.hook1), size, Y)}>
          <Raumlicht dunkel loop={frames} hoch={ramp(frame, T.phone, T.phone + 60, 0, 1, EASE.inOut)} />
          <Satz zeilen={satz(zwei, T.hook2)} zeit={frame} out={T.hook2Out} size={size} y={Y} dunkel />
          {frame >= T.phone && frame <= T.down + 30 ? (
            <>
              {dunkel}
              <AbsoluteFill style={{backgroundImage: `linear-gradient(to bottom, ${REEL.klar.nacht} 0%, ${withAlpha(REEL.klar.nacht, 0.94)} 24%, ${withAlpha(REEL.klar.nacht, 0)} 35%)`, opacity: da * (1 - weg)}} />
              {worte.map((text, i) => (
                <Satz key={text} zeilen={[{text, starts: text.split(' ').map((_, k) => T.spots[i] - 4 + k * 4)}]} zeit={frame} out={(i < worte.length - 1 ? T.spots[i + 1] : T.down) - 15} size={92} y={452} dunkel />
              ))}
              <div style={{position: 'absolute', left: 540 - 30 * worte.length, top: 546, width: 60 * worte.length, display: 'flex', gap: 10, opacity: ramp(frame, T.spots[0] - 8, T.spots[0] + 8, 0, 1, EASE.out) * (1 - weg)}}>
                {worte.map((s, i) => (
                  <div key={s} style={{flex: 1, height: 5, borderRadius: 3, backgroundColor: withAlpha(COLOR.textOnDark, 0.2), overflow: 'hidden'}}>
                    <div style={{height: '100%', width: `${100 * (i > aktiv ? 0 : ramp(frame, T.spots[i] - 6, T.spots[i] + 34, 0, 1, EASE.inOut))}%`, backgroundColor: COLOR.textOnDark}} />
                  </div>
                ))}
              </div>
            </>
          ) : null}
          <Satz zeilen={FRAGE} zeit={frame} out={T.dot2} size={size} y={Y} dunkel />
        </Punktblende>
      ) : null}
      {frame >= T.dot2 ? (
        <Punktblende at={T.dot2} von={punktOrt(FRAGE, size, Y)}>
          <Raumlicht loop={frames} hoch={hoch} />
          {hell}
        </Punktblende>
      ) : null}
      {/* Loop: Der erste Satz baut sich schon wieder auf, das letzte Bild geht nahtlos in Frame 0 über. */}
      {frame >= frames - 34 ? hook(frame - frames) : null}
      <SafeGuides />
    </AbsoluteFill>
  );
};
