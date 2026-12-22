import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {EASE, REEL, withAlpha} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Geraete} from './reels/geraete';
import {Karte3D} from './reels/macbook';
import {morgenduft} from './reels/morgenduft';
import {Schilder, Wegflug} from './reels/schilder';
import type {Schild} from './reels/schilder';
import {webSchirm} from './reels/schirme2';
import {Rolle, Schub} from './reels/schrift';
import {Titel} from './reels/teile';

/**
 * Stil „Nachtstudio“, Fassung 2 (22.12.): Hook „Dein Gast war auf deiner Website. Gebucht hat er woanders.“
 * Das Handy ist ab Bild 0 da, der Gast wischt die Seite weg und sie fliegt aus dem Gerät. „Zu klein / voll / kompliziert“ rollt im Takt,
 * Fenster stapeln sich um das Handy. Schnitt: Laptop, Handy, ein Tipp, Karten der Buchung. Das Handy dreht sich in den Loop zurück.
 */
const N = REEL.web;
const T = N.t;
const C = REEL.stil;
const nr = (name: string, n: number) => Array.from({length: n}, (_, i) => `screens/morgenduft/${name}-${String(i + 1).padStart(2, '0')}.jpg`);
/** Alte Seite, danach der Milch-Film der neuen Seite (30 Bilder je Sekunde). */
const BILDER = ['screens/klar/alt.jpg', ...nr('milch', 80)];
/** Bilder der bewegten Laptop-Seite, Reihenfolge wie in `reels/morgenduft.ts`. */
const SEITE = ['screens/morgenduft/croissant.png', 'screens/morgenduft/raum.jpg', ...nr('makro', 60)];

export type WebsiteHook = 'neugier' | 'these' | 'frage';
type Paar = readonly [string, string];
const HOOKS: Record<WebsiteHook, readonly [Paar, Paar]> = {
  neugier: [['Dein Gast war auf', 'deiner Website.'], ['Gebucht hat er', 'woanders.']],
  these: [['Deine Website', 'kostet dich Gäste.'], ['Und keiner', 'sagt es dir.']],
  frage: [['Würdest du hier', 'einen Tisch buchen?'], ['Dein Gast', 'auch nicht.']],
};

/** Fenster, die sich vor die alte Seite schieben. */
const STURM: readonly Schild[] = [
  {kopf: 'Newsletter abonnieren?', zeile: 'Nichts mehr verpassen', knopf: 'Ja, gerne', hell: true, ort: [-0.36, 0.95, 0.34], dreh: 0.05, at: T.sturm},
  {kopf: 'Mitteilungen erlauben?', zeile: 'Diese Seite möchte senden', knopf: 'Zulassen', hell: false, ort: [0.4, 0.3, 0.62], dreh: -0.05, at: T.sturm + 9},
  {kopf: 'Speisekarte.pdf', zeile: 'Datei wird geladen', knopf: 'Öffnen', hell: true, ort: [-0.42, -0.28, 0.84], dreh: -0.04, at: T.sturm + 18},
  {kopf: 'Standort freigeben?', zeile: 'Für die Anfahrt', knopf: 'Erlauben', hell: false, ort: [0.36, -0.82, 1.02], dreh: 0.06, at: T.sturm + 27},
  {kopf: 'Unsere App laden', zeile: 'Noch bequemer', knopf: 'Jetzt laden', hell: true, ort: [-0.1, 0.62, 1.26], dreh: -0.03, at: T.sturm + 36},
];
/** Karten, die nach dem Tipp aus dem Handy kommen. */
const BUCHUNG: readonly Schild[] = [
  {kopf: 'Tisch für zwei', zeile: 'Heute, 19:00', hell: true, ort: [-0.66, 0.62, 0.5], dreh: 0.04, breite: 1.1, at: T.tap + 26},
  {kopf: 'Bestätigt', zeile: 'Café Morgenduft', hell: false, ort: [0.5, 0.12, 0.62], dreh: -0.04, breite: 1.1, at: T.tap + 36},
];

const Buehne: React.FC = () => {
  const frame = useCurrentFrame();
  const a = (frame / N.frames) * Math.PI * 2;
  const x = 50 + Math.sin(a * 2) * 18;
  // Das Licht der neuen Seite wärmt den Raum, sobald der Laptop angeht.
  const an = ramp(frame, T.schnitt + 20, T.schnitt + 64, 0, 1, EASE.inOut) * (1 - ramp(frame, T.endOut - 6, T.endOut + 30, 0, 1, EASE.inOut));
  const licht = (farbe: string, k: number, form: string) => `radial-gradient(ellipse ${form}, ${withAlpha(farbe, k)} 0%, ${withAlpha(farbe, k * 0.62)} 28%, ${withAlpha(farbe, k * 0.22)} 58%, ${withAlpha(farbe, 0)} 100%)`;
  return (
    <AbsoluteFill style={{backgroundColor: C.nacht}}>
      <AbsoluteFill style={{backgroundImage: licht(C.creme, 0.15, `85% 46% at ${x}% ${42 + Math.cos(a * 3) * 5}%`)}} />
      <AbsoluteFill style={{opacity: an, backgroundImage: licht(C.warm, 0.42, `95% 44% at ${52 + Math.sin(a * 5) * 10}% 56%`)}} />
    </AbsoluteFill>
  );
};
const Szene: React.FC = () => (
  <Geraete
    teil="hell"
    cfg={N.hell}
    zeichne={webSchirm}
    bilder={BILDER}
    laptop="screens/klar/desktop.jpg"
    karten={SEITE}
    laptopZeichne={morgenduft}
    amHandy={([alt]) => (
      <>
        <Wegflug at={T.weg}>
          <group scale={1.376}>
            <Karte3D tex={alt} hoehe={852 / 393} />
          </group>
        </Wegflug>
        <Schilder liste={STURM} bis={T.spotsOut - 10} flucht={2.2} />
        <Schilder liste={BUCHUNG} bis={T.worteOut} />
      </>
    )}
  />
);

export const FoavWebsite: React.FC<{readonly hookVariant: WebsiteHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const [eins, zwei] = HOOKS[hookVariant];
  const hook = (zeit: number) => <Schub zeilen={eins} starts={T.hookA} zeit={zeit} out={T.hookAOut} size={112} y={440} farbe={C.creme} glanz={T.glanz} akzent={C.glanz} weight={650} />;
  const spot = T.spots.reduce((n, s, i) => (frame >= s ? i : n), -1);
  return (
    <AbsoluteFill style={{backgroundColor: C.nacht}}>
      <Buehne />
      <Szene />
      {hook(frame)}
      {frame >= N.frames + T.hookA[0] ? hook(frame - N.frames) : null}
      <Schub zeilen={zwei} starts={T.hookB} zeit={frame} out={T.hookBOut} size={128} y={440} farbe={C.creme} farben={[C.leise, C.creme]} weight={650} />
      {spot >= 0 && frame < T.spotsOut + 8 ? <Rolle fest="Zu" worte={['klein.', 'voll.', 'kompliziert.']} ats={T.spots} zeit={frame} out={T.spotsOut - 6} size={N.gross[2]} y={410} farbe={C.leise} farbeWort={C.creme} weight={650} /> : null}
      <Schub zeilen={['Oder so.']} starts={T.so} zeit={frame} out={T.soOut - 6} size={150} y={440} farbe={C.creme} weight={650} />
      <Rolle fest="Ein" worte={['Blick.', 'Tipp.', 'Tisch.']} ats={T.worte} zeit={frame} out={T.worteOut} size={150} y={430} farbe={C.leise} farbeWort={C.creme} weight={650} />
      <Schub zeilen={['Derselbe Gast.', 'Geblieben.']} starts={T.end} zeit={frame} out={T.endOut} size={120} y={470} farbe={C.creme} glanz={T.endGlanz} akzent={C.glanz} weight={650} />
      <Schub zeilen={['FOAV']} starts={[T.marke]} zeit={frame} out={T.endOut} size={52} y={1640} farbe={C.creme} weight={650} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const WebsiteCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.nacht}}>
    <Freeze frame={40}>
      <Buehne />
      <Szene />
    </Freeze>
    <Titel lines={['Dein Gast war auf', 'deiner Website.']} color={C.creme} />
  </AbsoluteFill>
);
