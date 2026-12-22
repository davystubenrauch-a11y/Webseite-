import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../components/Grain';
import {Phone3D, phoneSize} from '../components/Phone3D';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {COLOR, EASE, REEL, TYPE, springIn, withAlpha} from '../tokens/foav-motion-tokens';
import {Letters, Smear} from './film2/basis';
import {BewertungsScreen} from './motionfilm/screens';
import {Blitz, Farblicht, Lichtleck, Staub} from './raum/Effekte';
import {Oben} from './raum/Szenen';
import {ramp} from './raum/rampe';
import {Kleinzeile, Kreisblende, Oberlicht, Platte, Schlusskarte, Titel} from './reels/teile';

/** Der Gast ist begeistert, aber der Weg zur Bewertung ist lang → fünf Schritte → oder: einmal dranhalten. Loop. */

const T = REEL.nfc.t;
const PLATTE = 760;
const MITTE = {x: 540, y: 1190};

export type NfcHook = 'neugier' | 'these' | 'frage';
const HOOKS: Record<NfcHook, readonly [readonly string[], readonly string[]]> = {
  neugier: [['Dein Gast', 'war begeistert.'], ['Google weiß', 'nichts davon.']],
  these: [['Zufriedene Gäste', 'gehen leise.'], ['Google erfährt', 'es nie.']],
  frage: [['Warum bewertet', 'dich keiner?'], ['Weil es so', 'geht:']],
};

/** Café mit warmem Licht; beim zweiten Satz gehen die Lichter aus. */
const Cafe: React.FC<{readonly zeit: number}> = ({zeit}) => {
  const dunkel = ramp(zeit, T.hook2 - 4, T.hook2 + 8, 0, 1, EASE.inOut);
  const weg = ramp(zeit, T.hook2Out, T.hook2Out + 16, 0, 1, EASE.in);
  const v = weg > 0 && weg < 1 ? weg * 60 : 0;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      <Smear x={v} y={v} style={{inset: 0}}>
        <Img
          src={staticFile('photos/cafe-nachher.png')}
          style={{width: '100%', height: '100%', objectFit: 'cover', scale: 1.12 + 0.0009 * zeit + weg * 0.9, filter: `brightness(${1 - 0.72 * dunkel}) saturate(${1 - 0.75 * dunkel})`, opacity: 1 - weg}}
        />
      </Smear>
      <Staub opacity={zeit < 0 ? 0 : 0.7 * ramp(zeit, 0, 20, 0, 1, EASE.out) * (1 - dunkel)} seed="nfc-cafe" />
      <Oberlicht opacity={0.8} />
    </AbsoluteFill>
  );
};

const SCHRITTE = ['Google öffnen', 'Laden suchen', 'Profil finden', 'Runterscrollen', 'Bewertung schreiben'] as const;
/** Jede neue Karte landet vorn, die alten rutschen in die Tiefe. */
const Schritte: React.FC = () => {
  const frame = useCurrentFrame();
  const weg = ramp(frame, T.stepsOut, T.stepsOut + 18, 0, 1, EASE.in);
  return (
    <AbsoluteFill style={{perspective: 1500}}>
      <Farblicht name="foto" opacity={0.9 * (1 - weg) * ramp(frame, T.steps[0], T.steps[0] + 30, 0, 1, EASE.inOut)} x={50} y={60} size={96} />
      <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateY(${Math.sin(frame / 24) * 7}deg) rotateX(${7 + weg * 40}deg) scale(${1 - 0.5 * weg})`, transformOrigin: '50% 62%'}}>
        {SCHRITTE.map((text, i) => {
          const start = T.steps[i];
          if (frame < start) {
            return null;
          }
          const p = springIn(frame, start, 'card');
          const tiefe = T.steps.slice(i + 1).reduce((sum, s) => sum + springIn(frame, s, 'card'), 0);
          return (
            <div
              key={text}
              style={{
                position: 'absolute',
                left: 110,
                top: 1010,
                width: 860,
                height: 250,
                boxSizing: 'border-box',
                padding: '0 54px',
                borderRadius: 44,
                display: 'flex',
                alignItems: 'center',
                gap: 40,
                fontFamily: TYPE.family,
                backgroundColor: COLOR.studioWhite,
                color: COLOR.obsidian,
                boxShadow: `0 40px 90px ${withAlpha(COLOR.obsidian, 0.6)}`,
                opacity: Math.min(1, p * 2) * (1 - weg),
                filter: `brightness(${1 - tiefe * 0.15})`,
                transform: `translate3d(${(1 - p) * (i % 2 ? 900 : -900)}px, ${-tiefe * 128 + (1 - p) * 160}px, ${-tiefe * 190 + (1 - p) * 420}px) rotateZ(${(1 - p) * (i % 2 ? 24 : -24) + (i % 2 ? 1.2 : -1.2)}deg)`,
              }}
            >
              <div style={{width: 104, height: 104, flex: 'none', borderRadius: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: COLOR.obsidian, color: COLOR.textOnDark, fontSize: 54, fontWeight: 600}}>{i + 1}</div>
              <div style={{fontSize: 64, fontWeight: 600, letterSpacing: '-0.035em', whiteSpace: 'nowrap'}}>{text}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Frage: React.FC = () => {
  const frame = useCurrentFrame();
  const type = {...TYPE.hook, fontSize: 132};
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 380, scale: 1 + ramp(frame, T.question, T.white, 0, 0.1, EASE.drift)}}>
      <Letters text="Würdest du" start={T.question} type={type} color={COLOR.textOnDark} />
      <Letters text="das machen?" start={T.question + 9} type={type} color={COLOR.textOnDark} />
    </AbsoluteFill>
  );
};

/** Bildschirm des Handys: dunkel, nach dem Tippen öffnet sich die Bewertung aus der Mitte. */
const Bildschirm: React.FC = () => {
  const frame = useCurrentFrame();
  const auf = ramp(frame, T.tap + 6, T.tap + 26, 0, 1, EASE.out);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.graphiteCard, fontFamily: TYPE.family, color: COLOR.textOnDark, textAlign: 'center'}}>
        <div style={{marginTop: 150, fontSize: 92, fontWeight: 600, letterSpacing: '-0.04em'}}>14:32</div>
      </div>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${auf * 110}% at 50% 40%)`}}>
        <BewertungsScreen stars={[0, 1, 2, 3, 4].map((i) => springIn(frame, T.stars + i * T.starStep, 'card'))} />
      </div>
    </>
  );
};

const PW = 430;
const PH = phoneSize(PW).height;

const Loesung: React.FC = () => {
  const frame = useCurrentFrame();
  const fall = springIn(frame, T.land - 4, 'device');
  const stoss = frame >= T.land ? Math.exp(-(frame - T.land) / 9) * Math.sin((frame - T.land) * 0.9) * 14 : 0;
  // Handy: kommt von rechts, senkt sich auf die Platte, steigt nach dem Tippen groß in die Mitte.
  const an = springIn(frame, T.phone, 'device');
  const tief = ramp(frame, T.tap - 14, T.tap, 0, 1, EASE.in) - ramp(frame, T.tap, T.tap + 14, 0, 1, EASE.out);
  const hoch = ramp(frame, T.rise, T.rise + 30, 0, 1, EASE.inOut);
  const ab = ramp(frame, T.rateOut, T.rateOut + 20, 0, 1, EASE.in);
  const px = 540 + (1 - an) * 900 + 150 * (1 - hoch);
  const py = 1150 + (1 - an) * 260 + 130 * (1 - hoch) + 76 * hoch + tief * 34 + ab * 1500;
  const gross = 0.98 + 0.27 * hoch - 0.07 * tief;
  // Platte: liegt, weicht hinter dem Handy zurück, dreht sich danach zur Logo-Platte um.
  const dreh = ramp(frame, T.flip, T.flip + 34, 0, 1, EASE.inOut);
  const logo = dreh > 0.5;
  const zurueck = hoch * (1 - dreh);
  const seite = springIn(frame, T.side, 'device');
  const winkel = dreh * 180;
  const flipSpeed = dreh > 0 && dreh < 1 ? Math.sin(Math.PI * dreh) * 26 : 0;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Farblicht name="cafe" opacity={0.95 * fall} x={50} y={62} size={104} />
      <Lichtleck name="cafe" start={T.land} strength={0.8} />
      <AbsoluteFill style={{perspective: 1700, translate: `0px ${stoss}px`, filter: zurueck > 0.02 ? `blur(${zurueck * 10}px)` : undefined}}>
        {/* Ringe laufen von der Platte weg */}
        {[0, 9, 18].map((d) => {
          const r = ramp(frame, T.tap + d, T.tap + d + 44, 0, 1, EASE.out);
          const size = PLATTE * (0.7 + 1.1 * r);
          return r > 0 && r < 1 ? <div key={d} style={{position: 'absolute', left: MITTE.x - size / 2, top: MITTE.y - size / 2, width: size, height: size, borderRadius: '50%', border: `${10 * (1 - r) + 1}px solid ${COLOR.obsidian}`, opacity: (1 - r) * 0.8, transform: 'rotateX(38deg)'}} /> : null;
        })}
        {seite > 0.01 ? <Platte src="photos/nfc-logo-schwarz.png" edge={COLOR.graphiteCard} size={520} x={735 + (1 - seite) * 700} y={1490} rotateX={24} rotateY={-22 + Math.sin(frame / 28) * 6} rotateZ={8 + (1 - seite) * 60} glanz={0.3 + ((frame - T.side) / 90) * 0.7} /> : null}
        <Smear x={flipSpeed} style={{inset: 0}}>
          <AbsoluteFill style={{perspective: 1700}}>
            <Platte
              src={logo ? 'photos/nfc-morgenduft.png' : 'photos/nfc-google.png'}
              size={PLATTE}
              x={MITTE.x - 70 * seite}
              y={MITTE.y - 90 * seite}
              rotateX={(1 - fall) * 78 + 38 * (1 - dreh * 0.55) + Math.sin(frame / 33) * 3}
              rotateY={(logo ? winkel - 180 : winkel) + Math.sin(frame / 27) * 8}
              rotateZ={(1 - fall) * -50}
              scale={(1 + (1 - fall) * 1.5) * (1 - 0.16 * zurueck) + Math.sin(Math.PI * dreh) * 0.1}
              opacity={Math.min(1, fall * 3)}
              glanz={0.2 + (((frame - T.land) % 150) / 150) * 0.9}
            />
          </AbsoluteFill>
        </Smear>
      </AbsoluteFill>
      {frame >= T.phone && ab < 1 ? (
        <div style={{position: 'absolute', left: px - PW / 2, top: py - PH / 2, width: PW, height: PH, perspective: 1700}}>
          <Phone3D width={PW} scale={gross} rotateY={-30 * (1 - an) - 16 * (1 - hoch) + Math.sin(frame / 25) * 4} rotateX={30 * (1 - hoch) * an - tief * 8 + 3} rotateZ={14 * (1 - hoch) + ab * 12}>
            <Bildschirm />
          </Phone3D>
        </div>
      ) : null}
      <Staub opacity={0.5 * fall} seed="nfc-hell" />
      <Oben lines={['Oder so.']} start={T.so} out={T.soOut} color={COLOR.obsidian} max={168} />
      {frame >= T.hold ? <Oben lines={['Kurz', 'dranhalten.']} start={T.hold} stagger={8} out={T.holdOut} color={COLOR.obsidian} max={128} /> : null}
      {frame >= T.rate ? <Oben lines={['Direkt zur', 'Bewertung.']} start={T.rate} stagger={8} out={T.rateOut} color={COLOR.obsidian} max={128} /> : null}
      {frame >= T.logo ? <Oben lines={['Mit deinem', 'Logo.']} start={T.logo} stagger={8} out={T.logoOut} color={COLOR.obsidian} max={128} /> : null}
    </AbsoluteFill>
  );
};

const Ende: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
    <Farblicht name="cafe" opacity={0.75} x={50} y={46} size={92} />
    <Schlusskarte src="photos/nfc-1-gross.jpg" start={T.end} quadrat />
    <Oben lines={['Ein Tipp.', 'Statt fünf Schritte.']} start={T.end1} stagger={T.end2 - T.end1} out={T.endOut} color={COLOR.obsidian} max={118} />
    <Kleinzeile text="NFC-Platte von FOAV." start={T.credit} out={T.endOut} top={582} />
  </AbsoluteFill>
);

export const FoavNfc: React.FC<{readonly hookVariant: NfcHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const [eins, zwei] = HOOKS[hookVariant];
  return (
    <AbsoluteFill style={{backgroundColor: frame < T.white ? COLOR.obsidian : COLOR.studioWhite}}>
      {frame < T.hook2Out + 16 ? <Cafe zeit={frame} /> : null}
      {frame >= T.steps[0] && frame < T.stepsOut + 18 ? <Schritte /> : null}
      {frame < T.hook1Out + 20 ? <Oben lines={eins} start={T.hook1} stagger={6} out={T.hook1Out} max={118} /> : null}
      {frame >= T.hook2 && frame < T.hook2Out + 24 ? <Oben lines={zwei} start={T.hook2} stagger={6} out={T.hook2Out} max={118} /> : null}
      {frame >= T.question && frame < T.white ? <Frage /> : null}
      {frame >= T.land - 4 && frame < T.end ? <Loesung /> : null}
      {frame >= T.end ? <Ende /> : null}
      <Blitz at={T.land} strength={0.9} />
      <Blitz at={T.end} strength={0.7} />
      <Kreisblende start={T.loop}>
        <Cafe zeit={frame - REEL.nfc.frames} />
      </Kreisblende>
      <Watermark color={frame >= T.white && frame < T.loop + 26 ? COLOR.obsidian : COLOR.textOnDark} />
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const NfcCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
    <Farblicht name="cafe" opacity={0.95} x={50} y={62} size={104} />
    <AbsoluteFill style={{perspective: 1700}}>
      <Platte src="photos/nfc-google.png" size={820} x={540} y={1190} rotateX={30} rotateY={-10} glanz={0.32} />
    </AbsoluteFill>
    <Titel lines={['Google weiß', 'nichts davon.']} color={COLOR.obsidian} />
    <Grain />
  </AbsoluteFill>
);
