import {measureText} from '@remotion/layout-utils';
import React from 'react';
import {AbsoluteFill, interpolateColors, useCurrentFrame} from 'remotion';
import {useFontReady} from '../../components/font';
import {COLOR, EASE, REEL, SPIEL, TYPE, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';

/**
 * Klarer Produktfilm-Stil (nach ref1 und ref2): weißer oder fast schwarzer Raum, ein Gegenstand oder ein Satz,
 * Wörter kommen aus der Unschärfe und schieben die Zeile auf, Szenen gehen über den Satzpunkt ineinander über.
 * Keine Partikel, keine Splitter, keine Lichtstreifen, kein Wackeln.
 */
const K = REEL.klar;

export type Zeile = {readonly text: string; /** Startframe je Wort. */ readonly starts: readonly number[]};
// Buchstaben stehen einzeln im Bild (ohne Unterschneidung), deshalb wird auch einzeln gemessen.
const breite = (text: string, size: number, weight: number) => Array.from(text).reduce((sum, char) => sum + (char === ' ' ? size * 0.235 : measureText({text: char, fontFamily: TYPE.family, fontSize: size, fontWeight: String(weight), letterSpacing: K.spur}).width), 0);

const lage = (zeile: Zeile, size: number, weight: number, zeit: number) => {
  const worte = zeile.text.split(' ');
  const luecke = size * 0.235;
  let x = 0;
  const teile = worte.map((wort, i) => {
    const auf = ramp(zeit, zeile.starts[i] - 5, zeile.starts[i] + 23, 0, 1, EASE.out);
    const w = breite(wort, size, weight);
    const links = x;
    x += auf * (w + luecke);
    return {wort, links, w, start: zeile.starts[i]};
  });
  return {teile, breite: x - luecke};
};

/** Mittiger Satz. Die Zeile schiebt sich für jedes neue Wort auf, jedes neue Wort kommt in einer anderen Farbe des Farbspiels an und wird dann ruhig. */
export const Satz: React.FC<{
  readonly zeilen: readonly Zeile[];
  readonly zeit: number;
  readonly out: number;
  readonly size: number;
  /** Mitte des Blocks. */
  readonly y: number;
  readonly x?: number;
  readonly dunkel?: boolean;
  readonly weight?: number;
  readonly farbe?: string;
  /** Farbe, in der ein neues Wort ankommt (Standard: Farbspiel reihum). */
  readonly akzent?: string;
  /** Der letzte Punkt bleibt weg, weil er als Kreis weiterlebt. */
  readonly ohnePunkt?: boolean;
}> = ({zeilen, zeit, out, size, y, x = 540, dunkel = false, weight = K.weight, farbe, akzent: eigen, ohnePunkt = false}) => {
  const bereit = useFontReady();
  const erster = Math.min(...zeilen.flatMap((z) => z.starts));
  const weg = ramp(zeit, out, out + 13, 0, 1, EASE.in);
  if (!bereit || zeit < erster || weg >= 1) {
    return null;
  }
  const ruhe = farbe ?? (dunkel ? COLOR.textOnDark : COLOR.obsidian);
  const hoehe = size * K.zeile;
  return (
    <div style={{position: 'absolute', left: x, top: y - (zeilen.length * hoehe) / 2, fontFamily: TYPE.family, fontWeight: weight, fontSize: size, lineHeight: `${hoehe}px`, letterSpacing: K.spur, whiteSpace: 'pre', transform: `scale(${1 + 0.035 * ramp(zeit, erster, out, 0, 1, (t) => t) + 0.1 * weg})`, transformOrigin: '0px 50%', opacity: 1 - weg, filter: weg > 0 ? `blur(${weg * 16}px)` : undefined}}>
      {zeilen.map((zeile, n) => {
        const l = lage(zeile, size, weight, zeit);
        const davor = zeilen.slice(0, n).reduce((sum, z) => sum + z.starts.length, 0);
        return (
          <div key={n} style={{position: 'relative', height: hoehe}}>
            {l.teile.map(({wort, links, start}, i) => (
              <span key={i} style={{position: 'absolute', left: links - l.breite / 2, top: 0}}>
                {Array.from(wort).map((char, k, alle) => {
                  const p = ramp(zeit, start + k * 1.3, start + k * 1.3 + 20, 0, 1, EASE.out);
                  const f = ramp(zeit, start + k * 1.3 + 8, start + k * 1.3 + 36, 0, 1, EASE.inOut);
                  const punkt = ohnePunkt && n === zeilen.length - 1 && i === l.teile.length - 1 && k === alle.length - 1;
                  return (
                    <span key={k} style={{display: 'inline-block', color: interpolateColors(f, [0, 1], [eigen ?? SPIEL[(davor + i) % SPIEL.length], ruhe]), opacity: punkt ? 0 : p, transform: p < 1 ? `translateY(${(1 - p) * size * 0.22}px)` : undefined, filter: p < 0.985 ? `blur(${(1 - p) * 14}px)` : undefined}}>
                      {char}
                    </span>
                  );
                })}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/** Ort des Schlusspunkts eines fertig stehenden Satzes. */
export const punktOrt = (zeilen: readonly Zeile[], size: number, y: number, weight: number = K.weight) => {
  const text = zeilen[zeilen.length - 1].text;
  const w = breite(text, size, weight);
  const z = breite(text.slice(-1), size, weight);
  const hoehe = size * K.zeile;
  return {x: 540 + (w / 2 - z / 2) * 1.035, y: y + ((zeilen.length * hoehe) / 2 - hoehe + size * (0.905 + (K.zeile - 1.1) / 2) - size * 0.06) * 1};
};

/** Der Punkt am Satzende löst sich, gleitet in die Mitte und wird zum nächsten Raum. */
export const Punktblende: React.FC<{readonly at: number; readonly von: {readonly x: number; readonly y: number}; readonly children: React.ReactNode}> = ({at, von, children}) => {
  const frame = useCurrentFrame();
  if (frame < at) {
    return null;
  }
  const hin = ramp(frame, at, at + 26, 0, 1, EASE.inOut);
  const auf = ramp(frame, at + 8, at + 38, 0, 1, EASE.inOut);
  const x = von.x + (540 - von.x) * hin;
  const y = von.y + (900 - von.y) * hin;
  const r = 7 + 12 * hin * (1 - auf) + 1160 * auf * auf;
  return <AbsoluteFill style={{clipPath: auf < 1 ? `circle(${r}px at ${x}px ${y}px)` : undefined}}>{children}</AbsoluteFill>;
};

/** Raum: Weiß mit weichem Farbdunst am unteren Rand oder fast Schwarz mit ruhigem farbigem Licht. Läuft im Loop. */
export const Raumlicht: React.FC<{readonly dunkel?: boolean; readonly loop: number; readonly hoch?: number}> = ({dunkel = false, loop, hoch = 0}) => {
  const frame = useCurrentFrame();
  const a = (frame / loop) * Math.PI * 2;
  const fleck = (x: number, y: number, w: number, h: number, farbe: string, k: number) => `radial-gradient(ellipse ${w}% ${h}% at ${x}% ${y}%, ${withAlpha(farbe, k)} 0%, ${withAlpha(farbe, k * 0.72)} 25%, ${withAlpha(farbe, k * 0.3)} 55%, ${withAlpha(farbe, k * 0.07)} 80%, ${withAlpha(farbe, 0)} 100%)`;
  const [eins, zwei, drei] = dunkel ? K.dunst.dunkel : K.dunst.hell;
  const m = dunkel ? 1 : 0.95;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: dunkel ? K.nacht : COLOR.studioWhite,
        backgroundImage: dunkel
          ? [fleck(50 + Math.sin(a * 4) * 26, 62 + Math.cos(a * 3) * 8, 88, 36 + hoch * 12, eins, 0.75), fleck(18 - Math.sin(a * 3) * 22, 104, 90, 34, zwei, 0.55), fleck(94 + Math.cos(a * 4) * 16, 88, 70, 30, drei, 0.4)].join(',')
          : [fleck(16 + Math.sin(a * 4) * 22, 104 - hoch * 14, 74, 32, eins, m), fleck(84 + Math.cos(a * 3) * 22, 102 - hoch * 14, 78, 30, zwei, m), fleck(52 + Math.sin(a * 5) * 34, 108 - hoch * 14, 66, 24, drei, m)].join(','),
      }}
    />
  );
};
