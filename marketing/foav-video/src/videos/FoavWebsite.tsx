import React from 'react';
import {AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {COLOR, EASE, REEL} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Geraete} from './reels/geraete';
import {bahn} from './reels/szene3d';
import {Farbraum} from './reels/farbraum';
import {Karte3D} from './reels/macbook';
import {CLIPS, morgenduft} from './reels/morgenduft';
import {Schilder, Wegflug} from './reels/schilder';
import type {Schild} from './reels/schilder';
import {webSchirm} from './reels/schirme2';
import {Gewicht, Kante, Rolle, Schub} from './reels/schrift';
import {Titel} from './reels/teile';

/**
 * Fassung „Farbspiel“ (22.12.): Räume und Schrift neutral, Farben laufen nur durch Licht, Wörter in Bewegung und Buchungen. Hook „Dein Gast war auf deiner Website. Gebucht hat er woanders.“
 * Das Handy ist ab Bild 0 da, der Gast wischt die Seite weg und sie fliegt aus dem Gerät. „Nur Floskeln / PDF / Telefon“ rollt im Takt,
 * drei Karten zeigen den Weg des Gastes bis zum Café nebenan. Schnitt: Laptop, Handy, ein Tipp, Karten der Buchung. Das Handy dreht sich in den Loop zurück.
 */
const N = REEL.web;
const T = N.t;
const F = REEL.farbe;
const nr = (name: string, n: number) => Array.from({length: n}, (_, i) => `screens/morgenduft/${name}-${String(i + 1).padStart(2, '0')}.jpg`);
/** Alte Seite, danach Raum und Platz der neuen Seite (30 Bilder je Sekunde). */
const WEISS = '#FFFFFF';
const INK = COLOR.obsidian;
const BILDER = ['screens/klar/alt.jpg', 'screens/klar/alt-lang.jpg', ...nr('raum', CLIPS.raum), ...nr('platz', CLIPS.platz)];
/** Bilder der bewegten Laptop-Seite, Reihenfolge wie in `reels/morgenduft.ts`. */
const SEITE = [...nr('strasse', CLIPS.strasse), ...nr('raum', CLIPS.raum), ...nr('platz', CLIPS.platz)];

export {BILDER as webBilder, SEITE as webSeite};
export type WebsiteHook = 'neugier' | 'these' | 'frage';
type Paar = readonly [string, string];
const HOOKS: Record<WebsiteHook, readonly [Paar, Paar]> = {
  neugier: [['Dein Gast war auf', 'deiner Website.'], ['Gebucht hat er', 'woanders.']],
  these: [['Deine Website', 'kostet dich Gäste.'], ['Und keiner', 'sagt es dir.']],
  frage: [['Würdest du hier', 'einen Tisch buchen?'], ['Dein Gast', 'auch nicht.']],
};

/** Was der Gast auf dem Weg zum Tisch erlebt. Nur die letzte Karte leuchtet: Dort klappt es, nebenan. */
const STURM: readonly Schild[] = [
  {kopf: 'Speisekarte.pdf', zeile: 'Wird heruntergeladen', knopf: 'Öffnen', hell: false, ort: [-0.38, 0.92, 0.34], dreh: 0.05, at: T.sturm},
  {kopf: 'Café Morgenduft', zeile: 'Keine Antwort', knopf: 'Erneut anrufen', hell: true, ort: [0.36, 0.34, 0.62], dreh: -0.05, at: T.sturm + 11},
  {kopf: 'Café nebenan', zeile: 'Tisch frei um 19:00', knopf: 'Jetzt reservieren', hell: true, ort: [-0.14, -0.34, 1.0], dreh: 0.03, breite: 1.4, at: T.sturm + 24, bunt: true},
];
/** Karten, die nach dem Tipp aus dem Handy kommen. */
const BUCHUNG: readonly Schild[] = [
  {kopf: 'Tisch für zwei', zeile: 'Heute, 19:00', hell: true, ort: [-0.66, 0.62, 0.5], dreh: 0.04, breite: 1.1, at: T.tap + 26, bunt: true},
  {kopf: 'Bestätigt', zeile: 'Café Morgenduft', hell: false, ort: [0.5, 0.12, 0.62], dreh: -0.04, breite: 1.1, at: T.tap + 36, bunt: true},
];

/** Die Meldung vom Sperrbildschirm kommt groß nach vorn: Am Handy selbst wäre sie zu klein zum Lesen. */
const MELDUNG: readonly Schild[] = [{kopf: 'Tisch reserviert', zeile: 'Café nebenan · Heute, 19:00', hell: true, ort: [0, 0.17, 0.5], dreh: -0.02, breite: 1.95, at: T.meldungGross, bunt: true}];

const NAH_MASKE = 'linear-gradient(to bottom, black 26%, transparent 46%, transparent 58%, black 74%)';
const KANTEN = [[0, F.kante.neutral], [T.schnitt, F.kante.hell], [T.zurueck[1] - 14, F.kante.neutral]] as const;

/** Graphit für die alte Seite, harter Umschnitt ins helle Studio. Am Ende öffnet sich hinter dem Handy wieder das Graphit. */
const Buehne: React.FC = () => {
  const frame = useCurrentFrame();
  const auf = ramp(frame, T.zurueck[0], T.zurueck[1], 0, 1, EASE.inOut);
  const hell = frame >= T.schnitt && auf < 1;
  const r = auf * 130;
  const maske = `radial-gradient(circle at 60% 52%, black ${r - 26}%, transparent ${r}%)`;
  return (
    <AbsoluteFill>
      {hell ? <Farbraum raum={F.hell} dauer={N.frames} /> : null}
      {!hell || auf > 0 ? <Farbraum raum={F.graphit} dauer={N.frames} style={hell ? {maskImage: maske, WebkitMaskImage: maske} : undefined} /> : null}
      {(['kuehl', 'warm', 'alle'] as const).map((art) => {
        const an = bahn(frame, N.licht[art]);
        return an > 0.005 ? <Farbraum key={art} raum={F[art]} dauer={N.frames} style={{opacity: an}} /> : null;
      })}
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

/** Bilder aus Blender (`studio/dreh.py`, 30 je Sekunde) statt der three.js-Geräte; Raum und Schatten sind schon darin. */
const Gedreht: React.FC = () => {
  const frame = useCurrentFrame();
  return <Img src={staticFile(`studio/web/${String(frame - (frame % 2)).padStart(4, '0')}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%'}} />;
};

export const FoavWebsite: React.FC<{readonly hookVariant: WebsiteHook; readonly gedreht?: boolean}> = ({hookVariant, gedreht}) => {
  const frame = useCurrentFrame();
  const bereit = useFontReady();
  if (!bereit) {
    return null;
  }
  const [eins, zwei] = HOOKS[hookVariant];
  const hook = (zeit: number) => <Schub zeilen={eins} starts={T.hookA} zeit={zeit} out={T.hookAOut} size={112} y={440} farbe={WEISS} glanz={T.glanz} weight={650} />;
  const spot = T.spots.reduce((n, s, i) => (frame >= s ? i : n), -1);
  return (
    <AbsoluteFill style={{backgroundColor: F.graphit.grund}}>
      {gedreht ? <Gedreht /> : <><Buehne /><Szene /></>}
      {hook(frame)}
      {frame >= N.frames + T.hookA[0] ? hook(frame - N.frames) : null}
      <Kante zeilen={zwei} starts={[T.hookB[0], T.hookB[3]]} zeit={frame} out={T.hookBOut} size={128} y={440} farbe={WEISS} weight={650} />
      <Gewicht zeilen={['Und du?', 'Merkst es nicht mal.']} starts={[T.du[0], T.du[1]]} welle={T.duWelle} verlauf={[[650, 650], [650, 120]]} farben={[[WEISS, WEISS], [WEISS, F.schrift.blass]]} zeit={frame} out={T.duOut} size={120} y={440} farbe={WEISS} />
      {spot >= 0 && frame < T.spotsOut + 8 ? <Rolle fest="Nur" worte={['Floskeln.', 'PDF.', 'Telefon.']} ats={T.spots} zeit={frame} out={T.spotsOut - 6} size={N.gross[2]} y={410} farbe={F.schrift.leise} farbeWort={WEISS} weight={650} /> : null}
      <Kante zeilen={['Oder so.']} starts={[T.so[0]]} zeit={frame} out={T.soOut - 6} size={190} y={440} farbe={WEISS} weight={650} />
      <Schub zeilen={['So einladend', 'wie dein Café.']} starts={T.wie} zeit={frame} out={T.wieOut - 6} size={116} y={440} farbe={INK} weight={650} />
      <Rolle fest="Ein" worte={['Blick.', 'Tipp.', 'Tisch.']} ats={T.worte} zeit={frame} out={T.worteOut} size={150} y={430} farbe={COLOR.mutedGray} farbeWort={INK} weight={650} />
      <Schub zeilen={['Und du', 'siehst es sofort.']} starts={T.sofort} zeit={frame} out={T.sofortOut} size={120} y={420} farbe={INK} weight={650} />
      <Gewicht zeilen={['Derselbe Gast.', 'Geblieben.']} starts={[T.end[0], T.end[2]]} welle={T.endGlanz - 6} verlauf={[[600, 600], [200, 800]]} farben={[[INK, INK], [INK, INK]]} bunt={[false, true]} zeit={frame} out={T.endOut} size={120} y={500} farbe={INK} />
      <Schub zeilen={['FOAV']} starts={[T.marke]} zeit={frame} out={T.endOut} size={52} y={298} farbe={INK} weight={650} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const WebsiteCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: F.graphit.grund}}>
    <Freeze frame={40}>
      <Buehne />
      <Szene />
    </Freeze>
    <Titel lines={['Dein Gast war auf', 'deiner Website.']} color={WEISS} />
  </AbsoluteFill>
);
