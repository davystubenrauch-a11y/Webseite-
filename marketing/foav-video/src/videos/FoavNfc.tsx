import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Phone3D, phoneSize} from '../components/Phone3D';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {COLOR, EASE, REEL, TYPE, springIn, withAlpha} from '../tokens/foav-motion-tokens';
import {BewertungsScreen} from './motionfilm/screens';
import {ramp} from './raum/rampe';
import {Punktblende, Raumlicht, Satz, punktOrt} from './reels/klar';
import type {Zeile} from './reels/klar';
import {SuchScreen} from './reels/suche';
import {Platte, Titel} from './reels/teile';

/**
 * Fassung 4: klarer Produktfilm nach ref1/ref2. Ein Satz oder ein Gegenstand, jede Szene entsteht aus der vorigen:
 * Satzpunkt → dunkler Raum → Handy zeigt den langen Weg → Fragezeichenpunkt → Oberfläche der Platte →
 * Handy dreht sich dazu, tippt → fünf Sterne → durch den Bildschirm → Ring aus Logo-Platten → eine Platte.
 */
const N = REEL.nfc;
const T = N.t;
const Y = {mitte: 800, oben: 480};
const PLATTE = {x: 540, y: 1150, size: 700};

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

/* ───────────── Weißer Raum: Platte, Handy, Sterne ───────────── */
const PW = 640;
const PH = phoneSize(PW).height;

const Tippen: React.FC = () => {
  const frame = useCurrentFrame();
  const zurueck = ramp(frame, T.dot2 + 14, T.dot2 + 78, 0, 1, EASE.out);
  const platteWeg = ramp(frame, T.near, T.near + 26, 0, 1, EASE.inOut);
  const an = ramp(frame, T.turn, T.tap - 4, 0, 1, EASE.inOut);
  const druck = ramp(frame, T.tap - 9, T.tap, 0, 1, EASE.in) - ramp(frame, T.tap, T.tap + 16, 0, 1, EASE.out);
  const nah = ramp(frame, T.near, T.near + 38, 0, 1, EASE.inOut);
  const durch = ramp(frame, T.durch, T.durch + 26, 0, 1, EASE.in);
  const licht = ramp(frame, T.tap, T.tap + 16, 0, 1, EASE.out);
  const ring = ramp(frame, T.tap, T.tap + 40, 0, 1, EASE.out);
  const drift = (frame - T.dot2) * 0.05;
  const s = 0.62 + 0.26 * nah + 0.05 * ramp(frame, T.near + 38, T.durch, 0, 1, EASE.drift);
  const x = 1500 - 820 * an - 140 * nah;
  const y = 1130 + 90 * (1 - an) + 24 * druck + 150 * nah;
  return (
    <>
      {platteWeg < 1 ? (
        <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '50% 60%', opacity: 1 - platteWeg, filter: platteWeg > 0 ? `blur(${platteWeg * 22}px)` : undefined}}>
          <Platte src="photos/nfc-google.png" size={PLATTE.size} x={PLATTE.x - an * 90} y={PLATTE.y + an * 40 + druck * 8} scale={1 + 3.4 * (1 - zurueck) ** 1.5 + platteWeg * 0.25} rotateX={52 - 24 * zurueck + drift} rotateY={-38 + 26 * zurueck + drift * 1.6} rotateZ={-64 * (1 - zurueck) - 4} glanz={ramp(frame, T.dot2 + 40, T.dot2 + 120, -0.3, 1.4, EASE.drift)} />
        </AbsoluteFill>
      ) : null}
      {ring > 0 && ring < 1 ? <div style={{position: 'absolute', left: 450 - 620 * ring, top: 1190 - 470 * ring, width: 1240 * ring, height: 940 * ring, boxSizing: 'border-box', borderRadius: '50%', border: `2px solid ${REEL.klar.akzent}`, opacity: (1 - ring) * 0.7}} /> : null}
      {frame >= T.turn && durch < 1 ? (
        <AbsoluteFill style={{perspective: 2000, perspectiveOrigin: '50% 60%', opacity: 1 - ramp(durch, 0.55, 1, 0, 1, EASE.inOut)}}>
          <div style={{position: 'absolute', left: x - PW / 2, top: y - PH / 2, width: PW, height: PH, transformStyle: 'preserve-3d', transform: `scale3d(${s + durch * 4}, ${s + durch * 4}, ${s + durch * 4})`, transformOrigin: '50% 78%'}}>
            <Phone3D width={PW} shadow={0} rotateY={-22 * (1 - nah) + 205 * (1 - an) + Math.sin((frame - T.near) / 24) * 4 * nah * (1 - durch)} rotateX={(20 - 8 * druck) * (1 - nah) + 3 * nah * (1 - durch)} rotateZ={10 * (1 - nah)}>
              <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.obsidian, color: COLOR.textOnDark, fontFamily: TYPE.family, textAlign: 'center'}}>
                <div style={{marginTop: 150, fontSize: 88, fontWeight: 550, letterSpacing: '-0.045em'}}>14:32</div>
              </div>
              <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - licht) * 100}%)`}}>
                <BewertungsScreen stars={[0, 1, 2, 3, 4].map((i) => springIn(frame, T.stars + i * T.starStep, 'card'))} />
              </div>
            </Phone3D>
          </div>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{backgroundImage: `linear-gradient(to bottom, ${COLOR.studioWhite} 0%, ${withAlpha(COLOR.studioWhite, 0.92)} 26%, ${withAlpha(COLOR.studioWhite, 0)} 36%)`, opacity: nah * (1 - durch)}} />
      <Satz zeilen={[{text: 'Oder so.', starts: T.so}]} zeit={frame} out={T.soOut} size={150} y={Y.oben} />
      <Satz zeilen={[{text: 'Einmal', starts: [T.dran[0]]}, {text: 'dranhalten.', starts: [T.dran[1]]}]} zeit={frame} out={T.dranOut} size={N.text} y={Y.oben} />
      <Satz zeilen={[{text: 'Direkt zur', starts: [T.direkt[0], T.direkt[1]]}, {text: 'Bewertung.', starts: [T.direkt[2]]}]} zeit={frame} out={T.direktOut} size={104} y={420} />
    </>
  );
};

/* ───────────── Ring aus Logo-Platten → eine Platte ───────────── */
const LOGOS = ['nfc-morgenduft', 'nfc-logo-schwarz', 'nfc-logo-weiss'] as const;
const ANZAHL = 9;

const Ring: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < T.ring) {
    return null;
  }
  const zu = ramp(frame, T.zusammen, T.zusammen + 34, 0, 1, EASE.inOut);
  const weg = ramp(frame, T.endOut, T.endOut + 20, 0, 1, EASE.in);
  const dreh = -90 + ramp(frame, T.ring, T.ring + 60, -150, 0, EASE.out) + (frame - T.ring) * 0.42 + zu * 70;
  return (
    <AbsoluteFill style={{perspective: 1900, perspectiveOrigin: '50% 50%'}}>
      {Array.from({length: ANZAHL}, (_, k) => ANZAHL - 1 - k).map((i) => {
        const da = ramp(frame, T.ring + i * 1.6, T.ring + 44 + i * 1.6, 0, 1, EASE.out);
        const a = ((i / ANZAHL) * 360 + dreh) * (Math.PI / 180);
        const held = i === 0;
        const x = 540 + Math.cos(a) * 385 * da * (1 - zu);
        const y = 880 + 250 * zu + Math.sin(a) * 610 * da * (1 - zu);
        const sicht = held ? 1 - weg : da * (1 - ramp(zu, 0.55, 0.95, 0, 1, EASE.inOut));
        if (sicht <= 0) {
          return null;
        }
        const size = 560;
        const s = (held ? 0.43 + 0.75 * zu + 0.04 * ramp(frame, T.zusammen + 34, T.endOut, 0, 1, EASE.drift) - weg * 0.25 : 0.43) * (0.3 + 0.7 * da);
        const blur = (1 - da) * 16 + (held ? weg * 24 : 0);
        return (
          <div key={i} style={{position: 'absolute', inset: 0, transformStyle: blur > 0.3 ? 'flat' : 'preserve-3d', filter: blur > 0.3 ? `blur(${blur}px)` : undefined, perspective: blur > 0.3 ? 1900 : undefined}}>
            <Platte src={`photos/${LOGOS[i % 3]}.png`} edge={i % 3 === 1 ? COLOR.graphiteCard : COLOR.surfaceGray} size={size} x={x} y={y} scale={s} opacity={Math.min(1, da * 2) * sicht} rotateX={14 * zu + Math.sin(a) * -16 * (1 - zu)} rotateY={Math.cos(a) * 24 * (1 - zu) + (held ? zu * (-20 + (frame - T.zusammen) * 0.32) : 0)} rotateZ={0} glanz={held ? ramp(frame, T.zusammen + 20, T.endOut + 6, -0.3, 1.4, EASE.drift) : -1} />
          </div>
        );
      })}
    </AbsoluteFill>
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

      {frame < T.dot2 + 40 ? (
        <Punktblende at={T.dot2} von={punktOrt(FRAGE, N.text, Y.mitte)}>
          <Raumlicht loop={N.frames} hoch={0.5 - 0.5 * Math.cos((frame / N.frames) * Math.PI * 4)} />
          <Tippen />
        </Punktblende>
      ) : frame < T.durch + 30 ? (
        <Tippen />
      ) : null}

      <Ring />
      <Satz zeilen={[{text: 'Mit deinem', starts: [T.logo[0], T.logo[1]]}, {text: 'Logo.', starts: [T.logo[2]]}]} zeit={frame} out={T.zusammen - 4} size={92} y={880} />
      <Satz zeilen={[{text: 'Ein Tipp.', starts: T.end1}]} zeit={frame} out={T.endOut} size={150} y={430} />
      <Satz zeilen={[{text: 'Statt fünf Schritte.', starts: T.end2}]} zeit={frame} out={T.endOut} size={72} y={566} farbe={COLOR.mutedGray} />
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
