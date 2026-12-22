import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {REEL, withAlpha} from '../tokens/foav-motion-tokens';
import {Geraete} from './reels/geraete';
import {Satz} from './reels/klar';
import type {Zeile} from './reels/klar';
import {webSchirm} from './reels/schirme2';
import {Titel} from './reels/teile';

/**
 * Stil „Nachtstudio“ (22.12. nachts, Gründer: nicht alle Reels im selben Stil): schwarzer Raum, riesige Schrift hinter dem Gerät,
 * harte Schnitte im Takt. Hook als Aufforderung („Öffne mal deine Website. Am Handy.“), drei Makro-Einstellungen auf die alte Seite,
 * Schnitt: Laptop klappt im Dunkeln auf, Handy, ein Tipp, ein Tisch.
 */
const N = REEL.web;
const T = N.t;
const C = REEL.stil;
const BILDER = ['screens/klar/alt.jpg', 'screens/klar/neu.jpg'] as const;

export type WebsiteHook = 'neugier' | 'these' | 'frage';
type Paar = readonly [string, string];
const HOOKS: Record<WebsiteHook, readonly [Paar, string]> = {
  neugier: [['Öffne mal', 'deine Website.'], 'Am Handy.'],
  these: [['Dein Gast sieht', 'deine Website.'], 'Am Handy.'],
  frage: [['Wie sieht deine', 'Website aus?'], 'Am Handy.'],
};
/** Zeile 1 nimmt die ersten Startframes, Zeile 2 die folgenden; weitere Wörter folgen im Abstand von 6 Frames. */
const zeilen = (paar: Paar, starts: readonly number[]): readonly Zeile[] => {
  const a = paar[0].split(' ').length;
  const start = (i: number) => (i < starts.length ? starts[i] : starts[starts.length - 1] + (i - starts.length + 1) * 6);
  return paar.map((text, n) => ({text, starts: text.split(' ').map((_, k) => start(n === 0 ? k : a + k))}));
};
const WORTE = ['Zu klein.', 'Zu voll.', 'Zu kompliziert.'] as const;
const hell = {dunkel: true, farbe: C.creme, akzent: C.leise, weight: 650} as const;

const Buehne: React.FC = () => {
  const frame = useCurrentFrame();
  const a = (frame / N.frames) * Math.PI * 2;
  return <AbsoluteFill style={{backgroundColor: C.nacht, backgroundImage: `radial-gradient(ellipse 80% 42% at ${50 + Math.sin(a * 2) * 18}% ${34 + Math.cos(a * 3) * 6}%, ${withAlpha(C.creme, 0.13)} 0%, ${withAlpha(C.creme, 0.05)} 45%, ${withAlpha(C.creme, 0)} 100%)`}} />;
};

export const FoavWebsite: React.FC<{readonly hookVariant: WebsiteHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const [eins, zwei] = HOOKS[hookVariant];
  const spot = T.spots.reduce((n, s, i) => (frame >= s ? i : n), -1);
  return (
    <AbsoluteFill style={{backgroundColor: C.nacht}}>
      <Buehne />
      {/* Hinter dem Gerät: das zweite Hook-Wort und die drei Mängel, riesig, vom Handy angeschnitten */}
      <Satz zeilen={[{text: zwei, starts: T.hookB}]} zeit={frame} out={T.hookBOut} size={196} y={560} {...hell} />
      {spot >= 0 && frame < T.spotsOut ? <Satz key={spot} zeilen={[{text: WORTE[spot], starts: WORTE[spot].split(' ').map((_, k) => T.spots[spot] + k * 3)}]} zeit={frame} out={9999} size={N.gross[spot]} y={[470, 380, 420][spot]} {...hell} /> : null}
      {frame >= T.weg && frame < T.wegOut ? <Satz zeilen={[{text: 'Weg.', starts: [T.weg]}]} zeit={frame} out={9999} size={330} y={860} {...hell} /> : null}

      <Geraete teil="hell" cfg={N.hell} zeichne={webSchirm} bilder={BILDER} laptop="screens/klar/desktop.jpg" />

      <Satz zeilen={zeilen(eins, T.hookA)} zeit={frame} out={T.hookAOut} size={124} y={620} {...hell} />
      {/* Loop: Der Hook baut sich am Ende wieder auf, damit Bild 0 schon Schrift zeigt. */}
      {frame >= N.frames - 28 ? <Satz zeilen={zeilen(eins, T.hookA)} zeit={frame - N.frames} out={T.hookAOut} size={124} y={620} {...hell} /> : null}
      {frame < T.weg ? <Satz zeilen={[{text: 'Und dein Gast?', starts: T.gast}]} zeit={frame} out={9999} size={124} y={470} {...hell} /> : null}
      <Satz zeilen={[{text: 'Oder so.', starts: T.so}]} zeit={frame} out={T.soOut} size={150} y={440} {...hell} />
      <Satz zeilen={[{text: 'Ein Blick.', starts: T.a}]} zeit={frame} out={T.aOut} size={150} y={440} {...hell} />
      <Satz zeilen={[{text: 'Ein Tipp.', starts: T.b}]} zeit={frame} out={T.bOut} size={150} y={440} {...hell} />
      <Satz zeilen={[{text: 'Ein Tisch.', starts: T.c}]} zeit={frame} out={T.cOut} size={150} y={440} {...hell} />
      <Satz zeilen={[{text: 'Derselbe Gast.', starts: T.end1}]} zeit={frame} out={T.endOut} size={112} y={420} {...hell} />
      <Satz zeilen={[{text: 'Geblieben.', starts: T.end2}]} zeit={frame} out={T.endOut} size={112} y={548} dunkel farbe={C.leise} akzent={C.creme} weight={650} />
      <Satz zeilen={[{text: 'FOAV', starts: [T.marke]}]} zeit={frame} out={T.endOut} size={52} y={1640} {...hell} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const WebsiteCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.nacht}}>
    <Freeze frame={700}>
      <Buehne />
      <Geraete teil="hell" cfg={N.hell} zeichne={webSchirm} bilder={BILDER} laptop="screens/klar/desktop.jpg" />
    </Freeze>
    <Titel lines={['Öffne mal', 'deine Website.']} color={C.creme} />
  </AbsoluteFill>
);
