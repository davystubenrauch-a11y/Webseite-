import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {EASE, REEL} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Geraete} from './reels/geraete';
import {bahn} from './reels/szene3d';
import {Farbraum} from './reels/farbraum';
import {Karte3D} from './reels/macbook';
import {CLIPS, morgenduft} from './reels/morgenduft';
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
const nr = (name: string, n: number) => Array.from({length: n}, (_, i) => `screens/morgenduft/${name}-${String(i + 1).padStart(2, '0')}.jpg`);
/** Alte Seite, danach Raum und Platz der neuen Seite (30 Bilder je Sekunde). */
const WEISS = '#FFFFFF';
const BILDER = ['screens/klar/alt.jpg', ...nr('raum', CLIPS.raum), ...nr('platz', CLIPS.platz)];
/** Bilder der bewegten Laptop-Seite, Reihenfolge wie in `reels/morgenduft.ts`. */
const SEITE = [...nr('strasse', CLIPS.strasse), ...nr('raum', CLIPS.raum), ...nr('platz', CLIPS.platz)];

export type WebsiteHook = 'neugier' | 'these' | 'frage';
type Paar = readonly [string, string];
const HOOKS: Record<WebsiteHook, readonly [Paar, Paar]> = {
  neugier: [['Dein Gast war auf', 'deiner Website.'], ['Gebucht hat er', 'woanders.']],
  these: [['Deine Website', 'kostet dich Gäste.'], ['Und keiner', 'sagt es dir.']],
  frage: [['Würdest du hier', 'einen Tisch buchen?'], ['Dein Gast', 'auch nicht.']],
};

/** Fenster, die sich vor die alte Seite schieben. */
const STURM: readonly Schild[] = [
  {kopf: 'Newsletter abonnieren?', zeile: 'Nichts mehr verpassen', knopf: 'Ja, gerne', hell: true, ort: [-0.36, 0.95, 0.34], dreh: 0.05, at: T.sturm, farbe: REEL.farbe.fenster[0]},
  {kopf: 'Mitteilungen erlauben?', zeile: 'Diese Seite möchte senden', knopf: 'Zulassen', hell: false, ort: [0.4, 0.3, 0.62], dreh: -0.05, at: T.sturm + 9, farbe: REEL.farbe.fenster[1]},
  {kopf: 'Speisekarte.pdf', zeile: 'Datei wird geladen', knopf: 'Öffnen', hell: true, ort: [-0.42, -0.28, 0.84], dreh: -0.04, at: T.sturm + 18, farbe: REEL.farbe.fenster[2]},
  {kopf: 'Standort freigeben?', zeile: 'Für die Anfahrt', knopf: 'Erlauben', hell: false, ort: [0.36, -0.82, 1.02], dreh: 0.06, at: T.sturm + 27, farbe: REEL.farbe.fenster[3]},
  {kopf: 'Unsere App laden', zeile: 'Noch bequemer', knopf: 'Jetzt laden', hell: true, ort: [-0.1, 0.62, 1.26], dreh: -0.03, at: T.sturm + 36, farbe: REEL.farbe.fenster[4]},
];
/** Karten, die nach dem Tipp aus dem Handy kommen. */
const BUCHUNG: readonly Schild[] = [
  {kopf: 'Tisch für zwei', zeile: 'Heute, 19:00', hell: true, ort: [-0.66, 0.62, 0.5], dreh: 0.04, breite: 1.1, at: T.tap + 26, farbe: '#FF4A1C'},
  {kopf: 'Bestätigt', zeile: 'Café Morgenduft', hell: false, ort: [0.5, 0.12, 0.62], dreh: -0.04, breite: 1.1, at: T.tap + 36, farbe: '#FF2F9A'},
];

/** Die Meldung vom Sperrbildschirm kommt groß nach vorn: Am Handy selbst wäre sie zu klein zum Lesen. */
const MELDUNG: readonly Schild[] = [{kopf: 'Tisch reserviert', zeile: 'Café nebenan · Heute, 19:00', hell: true, ort: [0, 0.17, 0.5], dreh: -0.02, breite: 1.95, at: T.meldungGross, farbe: '#5B3BFF'}];

const NAH_MASKE = 'linear-gradient(to bottom, black 26%, transparent 46%, transparent 58%, black 74%)';
const F = REEL.farbe;
const KANTEN = [[0, F.kante.kalt], [T.schnitt, F.kante.glut], [T.zurueck[1] - 14, F.kante.kalt]] as const;

/** Kaltes Blau für die alte Seite, harter Umschnitt in die Glut. Am Ende öffnet sich hinter dem Handy wieder das Blau. */
const Buehne: React.FC = () => {
  const frame = useCurrentFrame();
  const auf = ramp(frame, T.zurueck[0], T.zurueck[1], 0, 1, EASE.inOut);
  const glut = frame >= T.schnitt && auf < 1;
  const r = auf * 130;
  const maske = `radial-gradient(circle at 60% 52%, black ${r - 26}%, transparent ${r}%)`;
  return (
    <AbsoluteFill>
      {glut ? <Farbraum raum={F.glut} dauer={N.frames} /> : null}
      {!glut || auf > 0 ? <Farbraum raum={F.kalt} dauer={N.frames} style={glut ? {maskImage: maske, WebkitMaskImage: maske} : undefined} /> : null}
    </AbsoluteFill>
  );
};
const Ebene: React.FC<{readonly nur: 'laptop' | 'handy'; readonly style?: React.CSSProperties}> = ({nur, style}) => (
  <Geraete
    teil="hell"
    nur={nur}
    style={style}
    cfg={{...N.hell, kanten: KANTEN}}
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
        <Schilder liste={MELDUNG} bis={T.meldungBis} />
        <Schilder liste={STURM} bis={T.spotsOut - 10} flucht={2.2} />
        <Schilder liste={BUCHUNG} bis={T.worteOut - 14} />
      </>
    )}
  />
);
/** Zwei Ebenen wie bei einer echten Kamera: Steht das Handy vorn, liegt der Laptop außerhalb der Schärfe. */
const Szene: React.FC = () => {
  const frame = useCurrentFrame();
  const laptop = frame >= T.schnitt && frame <= T.zurueck[1];
  const handy = frame < T.schnitt || frame >= N.hell.handy.mass[2][0];
  const nah = frame >= N.nah.von && frame < N.nah.bis;
  const weich = bahn(frame, N.schaerfe);
  return (
    <AbsoluteFill>
      {laptop ? <Ebene nur="laptop" style={weich > 0.2 ? {filter: `blur(${weich}px)`} : undefined} /> : null}
      {nah ? <Ebene nur="laptop" style={{filter: `blur(${N.nah.staerke}px)`, maskImage: NAH_MASKE, WebkitMaskImage: NAH_MASKE}} /> : null}
      {handy ? <Ebene nur="handy" /> : null}
    </AbsoluteFill>
  );
};

export const FoavWebsite: React.FC<{readonly hookVariant: WebsiteHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const [eins, zwei] = HOOKS[hookVariant];
  const hook = (zeit: number) => <Schub zeilen={eins} starts={T.hookA} zeit={zeit} out={T.hookAOut} size={112} y={440} farbe={WEISS} glanz={T.glanz} akzent={F.schrift.welleKalt} weight={650} />;
  const spot = T.spots.reduce((n, s, i) => (frame >= s ? i : n), -1);
  return (
    <AbsoluteFill style={{backgroundColor: F.kalt.grund}}>
      <Buehne />
      <Szene />
      {hook(frame)}
      {frame >= N.frames + T.hookA[0] ? hook(frame - N.frames) : null}
      <Schub zeilen={zwei} starts={T.hookB} zeit={frame} out={T.hookBOut} size={128} y={440} farbe={WEISS} farben={[F.schrift.kalt, WEISS]} weight={650} />
      <Schub zeilen={['Und du?', 'Merkst es nicht mal.']} starts={T.du} zeit={frame} out={T.duOut} size={120} y={440} farbe={WEISS} farben={[WEISS, F.schrift.kalt]} weight={650} />
      {spot >= 0 && frame < T.spotsOut + 8 ? <Rolle fest="Zu" worte={['klein.', 'voll.', 'kompliziert.']} ats={T.spots} zeit={frame} out={T.spotsOut - 6} size={N.gross[2]} y={410} farbe={F.schrift.kalt} farbeWort={WEISS} weight={650} /> : null}
      <Schub zeilen={['Oder so.']} starts={T.so} zeit={frame} out={T.soOut - 6} size={170} y={440} farbe={WEISS} weight={650} />
      <Schub zeilen={['So einladend', 'wie dein Café.']} starts={T.wie} zeit={frame} out={T.wieOut - 6} size={116} y={440} farbe={WEISS} farben={[F.schrift.glut, WEISS]} weight={650} />
      <Rolle fest="Ein" worte={['Blick.', 'Tipp.', 'Tisch.']} ats={T.worte} zeit={frame} out={T.worteOut} size={150} y={430} farbe={F.schrift.glut} farbeWort={WEISS} weight={650} />
      <Schub zeilen={['Und du', 'siehst es sofort.']} starts={T.sofort} zeit={frame} out={T.sofortOut} size={120} y={420} farbe={WEISS} farben={[WEISS, F.schrift.glut]} weight={650} />
      <Schub zeilen={['Derselbe Gast.', 'Geblieben.']} starts={T.end} zeit={frame} out={T.endOut} size={120} y={500} farbe={WEISS} glanz={T.endGlanz} akzent={F.schrift.welleGlut} weight={650} />
      <Schub zeilen={['FOAV']} starts={[T.marke]} zeit={frame} out={T.endOut} size={52} y={298} farbe={WEISS} weight={650} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const WebsiteCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: F.kalt.grund}}>
    <Freeze frame={40}>
      <Buehne />
      <Szene />
    </Freeze>
    <Titel lines={['Dein Gast war auf', 'deiner Website.']} color={WEISS} />
  </AbsoluteFill>
);
