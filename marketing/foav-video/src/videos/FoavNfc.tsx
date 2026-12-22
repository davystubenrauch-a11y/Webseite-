import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Phone3D, phoneSize} from '../components/Phone3D';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {COLOR, EASE, REEL, withAlpha} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Punktblende, Raumlicht, Satz, punktOrt} from './reels/klar';
import type {Zeile} from './reels/klar';
import {SuchScreen} from './reels/suche';
import {Szene3D} from './reels/szene3d';
import {Platte, Titel} from './reels/teile';

/**
 * Fassung 4: klarer Produktfilm nach ref1/ref2. Ein Satz oder ein Gegenstand, jede Szene entsteht aus der vorigen:
 * Satzpunkt → dunkler Raum → Handy zeigt den langen Weg → Fragezeichenpunkt → Oberfläche der Platte →
 * Handy dreht sich dazu, tippt → fünf Sterne → durch den Bildschirm → Ring aus Logo-Platten → eine Platte.
 */
const N = REEL.nfc;
const T = N.t;
const Y = {mitte: 800, oben: 480};

export type NfcHook = 'neugier' | 'these' | 'frage';
type Paar = readonly [string, string];
const HOOKS: Record<NfcHook, readonly [Paar, Paar]> = {
  neugier: [['Dein Gast', 'war begeistert.'], ['Google weiß', 'nichts davon.']],
  these: [['Zufriedene Gäste', 'gehen leise.'], ['Google erfährt', 'es nie.']],
  frage: [['Warum bewertet', 'dich keiner?'], ['Weil es', 'so geht.']],
};
/** Verteilt die Startframes auf die Wörter zweier Zeilen (gleich viele Wörter wie Starts oder weniger). */
const satz = (paar: Paar, starts: readonly number[]): readonly Zeile[] => {
  let i = 0;
  return paar.map((text, n) => ({text, starts: text.split(' ').map((_, k, a) => (n === 0 ? starts[Math.min(i++, starts.length - 1)] : starts[starts.length - a.length + k]))}));
};
const FRAGE = satz(['Würdest du', 'das machen?'], T.question);

/* ───────────── Handy im Dunkeln: fünf Schritte ───────────── */
const SW = 640;
const SH = phoneSize(SW).height;
const SCHRITTE = ['Google öffnen', 'Laden suchen', 'Profil finden', 'Runterscrollen', 'Bewertung schreiben'] as const;
/** s = Größe, fy = Punkt im Gerät (0…1), der auf Höhe 1180 landet. */
const BLICKE = [
  {s: 1, fy: 0.42, rx: 14, ry: -16, rz: 3},
  {s: 1.34, fy: 0.3, rx: 20, ry: 14, rz: -3},
  {s: 1.12, fy: 0.36, rx: 10, ry: -18, rz: 2},
  {s: 0.96, fy: 0.48, rx: 24, ry: 20, rz: -4},
  {s: 1.3, fy: 0.42, rx: 8, ry: -10, rz: 1},
] as const;

const Schritte: React.FC = () => {
  const frame = useCurrentFrame();
  let b: {s: number; fy: number; rx: number; ry: number; rz: number} = {...BLICKE[0]};
  T.steps.slice(1).forEach((s, i) => {
    const p = ramp(frame, s - 12, s + 24, 0, 1, EASE.inOut);
    const n = BLICKE[i + 1];
    b = {s: b.s + (n.s - b.s) * p, fy: b.fy + (n.fy - b.fy) * p, rx: b.rx + (n.rx - b.rx) * p, ry: b.ry + (n.ry - b.ry) * p, rz: b.rz + (n.rz - b.rz) * p};
  });
  const da = ramp(frame, T.phone, T.phone + 46, 0, 1, EASE.out);
  const weg = ramp(frame, T.down, T.down + 26, 0, 1, EASE.in);
  const w = SW * b.s;
  const h = SH * b.s;
  const treibt = (frame - T.phone) * 0.035;
  if (frame < T.phone || weg >= 1) {
    return null;
  }
  const aktiv = T.steps.reduce((n, s, i) => (frame >= s - 6 ? i : n), 0);
  return (
    <>
      <AbsoluteFill style={{perspective: 2200, perspectiveOrigin: '50% 60%'}}>
        <Phone3D width={w} stage="dark" shadow={0} rotateX={b.rx + (1 - da) * 34 + weg * 30} rotateY={b.ry + treibt} rotateZ={b.rz} style={{left: 540 - w / 2, top: 1220 - h * b.fy + (1 - da) * 1300 + weg * 1700}}>
          <SuchScreen />
        </Phone3D>
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundImage: `linear-gradient(to bottom, ${REEL.klar.nacht} 0%, ${withAlpha(REEL.klar.nacht, 0.94)} 24%, ${withAlpha(REEL.klar.nacht, 0)} 35%)`, opacity: da * (1 - weg)}} />
      {SCHRITTE.map((text, i) => (
        <Satz key={text} zeilen={[{text, starts: text.split(' ').map((_, k) => T.steps[i] - 4 + k * 4)}]} zeit={frame} out={(i < 4 ? T.steps[i + 1] : T.down) - 15} size={80} y={452} dunkel />
      ))}
      {/* Fortschritt: fünf feine Striche füllen sich */}
      <div style={{position: 'absolute', left: 390, top: 540, width: 300, display: 'flex', gap: 10, opacity: ramp(frame, T.steps[0] - 8, T.steps[0] + 8, 0, 1, EASE.out) * (1 - weg)}}>
        {SCHRITTE.map((s, i) => (
          <div key={s} style={{flex: 1, height: 5, borderRadius: 3, backgroundColor: withAlpha(COLOR.textOnDark, 0.2), overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${100 * (i > aktiv ? 0 : ramp(frame, T.steps[i] - 6, T.steps[i] + 30, 0, 1, EASE.inOut))}%`, backgroundColor: COLOR.textOnDark}} />
          </div>
        ))}
      </div>
    </>
  );
};

/* ───────────── Weißer Raum: echte 3D-Szene, darüber die Sätze ───────────── */
const Loesung: React.FC = () => {
  const frame = useCurrentFrame();
  const scharf = ramp(frame, T.dot2 + 6, T.dot2 + 50, 0, 1, EASE.out);
  return (
    <>
      <Szene3D style={{filter: scharf < 1 ? `blur(${(1 - scharf) * 16}px)` : undefined}} />
      <Satz zeilen={[{text: 'Oder so.', starts: T.so}]} zeit={frame} out={T.soOut} size={150} y={Y.oben} />
      <Satz zeilen={[{text: 'Einmal', starts: [T.dran[0]]}, {text: 'dranhalten.', starts: [T.dran[1]]}]} zeit={frame} out={T.dranOut} size={N.text} y={Y.oben} />
      <Satz zeilen={[{text: 'Direkt zur', starts: [T.direkt[0], T.direkt[1]]}, {text: 'Bewertung.', starts: [T.direkt[2]]}]} zeit={frame} out={T.direktOut} size={104} y={430} />
      <Satz zeilen={[{text: 'Mit deinem', starts: [T.logo[0], T.logo[1]]}, {text: 'Logo.', starts: [T.logo[2]]}]} zeit={frame} out={T.logoOut} size={N.text} y={Y.oben} />
      <Satz zeilen={[{text: 'Ein Tipp.', starts: T.end1}]} zeit={frame} out={T.endOut} size={150} y={430} />
      <Satz zeilen={[{text: 'Statt fünf Schritte.', starts: T.end2}]} zeit={frame} out={T.endOut} size={72} y={566} farbe={COLOR.mutedGray} />
    </>
  );
};

const HookEins: React.FC<{readonly paar: Paar; readonly zeit: number}> = ({paar, zeit}) => <Satz zeilen={satz(paar, T.hook1)} zeit={zeit} out={T.dot1} size={N.text} y={Y.mitte} ohnePunkt={zeit >= T.dot1} />;

export const FoavNfc: React.FC<{readonly hookVariant: NfcHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  // Erst messen, wenn die Hausschrift da ist: Vorher gemessene Wortbreiten wären die der Ersatzschrift.
  const bereit = useFontReady();
  const [eins, zwei] = HOOKS[hookVariant];
  const dunkel = frame > T.dot1 + 26 && frame < T.dot2 + 24;
  if (!bereit) {
    return null;
  }
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Raumlicht loop={N.frames} hoch={0.5 - 0.5 * Math.cos((frame / N.frames) * Math.PI * 4)} />
      {frame < T.dot1 + 40 ? <HookEins paar={eins} zeit={frame} /> : null}
      {frame >= N.frames - 34 ? <HookEins paar={eins} zeit={frame - N.frames} /> : null}

      {frame < T.dot2 + 40 ? (
        <Punktblende at={T.dot1} von={punktOrt(satz(eins, T.hook1), N.text, Y.mitte)}>
          <Raumlicht dunkel loop={N.frames} hoch={ramp(frame, T.phone, T.phone + 60, 0, 1, EASE.inOut)} />
          <Satz zeilen={satz(zwei, T.hook2)} zeit={frame} out={T.hook2Out} size={N.text} y={Y.mitte} dunkel />
          <Schritte />
          <Satz zeilen={FRAGE} zeit={frame} out={T.dot2} size={N.text} y={Y.mitte} dunkel ohnePunkt={false} />
        </Punktblende>
      ) : null}

      {frame >= T.dot2 ? (
        <Punktblende at={T.dot2} von={punktOrt(FRAGE, N.text, Y.mitte)}>
          <Raumlicht loop={N.frames} hoch={0.5 - 0.5 * Math.cos((frame / N.frames) * Math.PI * 4)} />
          <Loesung />
        </Punktblende>
      ) : null}
      <Watermark color={dunkel ? COLOR.textOnDark : COLOR.mutedGray} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const NfcCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
    <Raumlicht loop={REEL.nfc.frames} hoch={1} />
    <AbsoluteFill style={{perspective: 1700}}>
      <Platte src="photos/nfc-google.png" size={820} x={540} y={1190} rotateX={30} rotateY={-10} glanz={0.32} />
    </AbsoluteFill>
    <Titel lines={['Google weiß', 'nichts davon.']} color={COLOR.obsidian} />
  </AbsoluteFill>
);
