import {measureText} from '@remotion/layout-utils';
import React, {useId} from 'react';
import {interpolateColors} from 'remotion';
import {useFontReady} from '../../components/font';
import {EASE, REEL, SPIEL, TYPE, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';

/**
 * Bewegte Schrift nach ref1: Wörter fahren mit echter Bewegungsunschärfe (nur in Fahrtrichtung) herein und wieder hinaus (`Schub`),
 * ein Satzteil bleibt stehen und das letzte Wort rollt weiter (`Rolle`), ein Wort setzt sich an Hilfslinien zusammen (`Hilfslinien`).
 */
const B = REEL.schrift;
const spur = REEL.klar.spur;
export const wortbreite = (t: string, size: number, weight: number) => measureText({text: t, fontFamily: TYPE.family, fontSize: size, fontWeight: String(weight), letterSpacing: spur, validateFontIsLoaded: false}).width;
/** Größe, bei der die längste Zeile in `max` passt. */
export const passt = (zeilen: readonly string[], size: number, weight: number, max: number) => Math.min(size, ...zeilen.map((z) => (size * max) / wortbreite(z, size, weight)));

/** Unschärfe nur in Fahrtrichtung, Stärke in px. */
export const Wischer: React.FC<{readonly x?: number; readonly y?: number; readonly style?: React.CSSProperties; readonly children: React.ReactNode}> = ({x = 0, y = 0, style, children}) => {
  const id = `w${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const an = x > 0.6 || y > 0.6;
  return (
    <div style={{...style, filter: an ? `url(#${id})` : undefined}}>
      {an ? (
        <svg width="0" height="0" style={{position: 'absolute'}}>
          <filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} />
          </filter>
        </svg>
      ) : null}
      {children}
    </div>
  );
};
/** Farbe eines Worts bei der Ankunft: kommt farbig herein und wird neutral. */
const ankunftsfarbe = (seit: number, farbe: string, n: number, spiel: readonly string[] = SPIEL) => (seit >= B.farbe.bis ? farbe : interpolateColors(ramp(seit, B.farbe.ab, B.farbe.bis, 0, 1, EASE.inOut), [0, 1], [spiel[n % spiel.length], farbe]));
/** Welle durch alle Farben des Farbspiels: 0 = Ausgangsfarbe, 1 = Zielfarbe. */
const farbwelle = (p: number, von: string, zu: string, spiel: readonly string[] = SPIEL) => (p <= 0 ? von : p >= 1 ? zu : interpolateColors(p, [0, 0.2, 0.42, 0.62, 0.8, 1], [von, ...spiel, zu]));
/** Aufgehelltes Farbspiel für weiße Schrift auf Fotos: Dort ist das volle Blau zu dunkel zum Lesen. */
const SPIEL_HELL = SPIEL.map((f) => interpolateColors(0.55, [0, 1], [f, '#FFFFFF']));
const tempo = (f: (t: number) => number, t: number) => Math.min(B.unschaerfeMax, Math.abs(f(t + 0.5) - f(t - 0.5)) * B.unschaerfe);

type Basis = {readonly zeit: number; readonly out: number; readonly size: number; readonly y: number; readonly farbe: string; readonly weight?: number};

/** Zeilen, deren Wörter nacheinander von rechts hereinfahren (nie durch schon stehende Wörter hindurch). Beim Abgang ziehen die Zeilen in Gegenrichtung davon. */
export const Schub: React.FC<Basis & {readonly zeilen: readonly string[]; readonly starts: readonly number[]; readonly farben?: readonly string[]; readonly max?: number; /** Ab hier läuft eine Farbwelle durch die Wörter. */ readonly glanz?: number; /** Schrift steht auf einem Foto: Farben aufhellen. */ readonly aufFoto?: boolean}> = ({zeilen, starts, zeit, out, size: wunsch, y, farbe, farben, weight = 600, max = 800, glanz, aufFoto = false}) => {
  if (!useFontReady() || zeit < starts[0] || zeit > out + B.abgang) {
    return null;
  }
  const size = passt(zeilen, wunsch, weight, max);
  const h = size * 1.12;
  let n = 0;
  return (
    <div style={{position: 'absolute', left: 540, top: y - (zeilen.length * h) / 2, fontFamily: TYPE.family, fontWeight: weight, fontSize: size, lineHeight: `${h}px`, letterSpacing: spur, whiteSpace: 'pre', transform: `scale(${1 + 0.04 * ramp(zeit, starts[0], out + B.abgang, 0, 1, EASE.drift)})`}}>
      {zeilen.map((zeile, i) => {
        const worte = zeile.split(' ');
        const ganz = wortbreite(zeile, size, weight);
        let x = -ganz / 2;
        const seite = i % 2 ? 1 : -1;
        const raus = (t: number) => ramp(t, out + i * 2, out + i * 2 + B.abgang - 4, 0, 1, EASE.in) * seite * B.weit;
        return (
          <div key={i} style={{position: 'relative', height: h}}>
            {worte.map((wort, k) => {
              const s = n < starts.length ? starts[n] : starts[starts.length - 1] + (n - starts.length + 1) * 6;
              n++;
              const links = x;
              x += wortbreite(`${wort} `, size, weight);
              const rein = (t: number) => (1 - ramp(t, s, s + B.ankunft, 0, 1, EASE.out)) * size * B.anlauf;
              const lage = (t: number) => rein(t) + raus(t);
              const g = glanz === undefined ? 0 : ramp(zeit, glanz + k * 6 + i * 12, glanz + k * 6 + i * 12 + 48, 0, 1, EASE.inOut);
              const nr = n;
              const f = farben?.[i] ?? farbe;
              return (
                <Wischer key={k} x={tempo(lage, zeit)} style={{position: 'absolute', left: links, top: 0, opacity: ramp(zeit, s, s + 7, 0, 1, EASE.out) * (1 - ramp(zeit, out + B.abgang - 9, out + B.abgang - 1, 0, 1, EASE.in)), transform: `translateX(${lage(zeit)}px)`, color: g > 0 ? farbwelle(g, f, f, aufFoto ? SPIEL_HELL : SPIEL) : ankunftsfarbe(zeit - s, f, nr, aufFoto ? SPIEL_HELL : SPIEL)}}>
                  {wort}
                </Wischer>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** „Ein“ bleibt stehen, das letzte Wort rollt von unten nach: Blick. → Tipp. → Tisch. Ohne `fest` rollt nur das Wort. */
export const Rolle: React.FC<Basis & {readonly fest?: string; readonly worte: readonly string[]; readonly ats: readonly number[]; readonly farbeWort?: string}> = ({fest = '', worte, ats, zeit, out, size, y, farbe, farbeWort = farbe, weight = 600}) => {
  if (!useFontReady() || zeit < ats[0] || zeit > out + B.abgang) {
    return null;
  }
  const h = size * 1.44;
  const breiten = worte.map((w) => wortbreite(w, size, weight));
  const festB = fest ? wortbreite(`${fest} `, size, weight) : 0;
  const breite = breiten.reduce((b, w, i) => (i === 0 ? w : b + (w - b) * ramp(zeit, ats[i] - 12, ats[i] + 6, 0, 1, EASE.inOut)), 0);
  const da = ramp(zeit, ats[0], ats[0] + B.ankunft, 0, 1, EASE.out);
  const weg = ramp(zeit, out, out + B.abgang - 4, 0, 1, EASE.in);
  return (
    <div style={{position: 'absolute', left: 540 - (festB + breite) / 2, top: y - h / 2, height: h, fontFamily: TYPE.family, fontWeight: weight, fontSize: size, lineHeight: `${h}px`, letterSpacing: spur, whiteSpace: 'pre', color: farbe, transform: `translateY(${-weg * size * 0.8}px)`, opacity: 1 - weg}}>
      {fest ? <Wischer x={tempo((t) => (1 - ramp(t, ats[0], ats[0] + B.ankunft, 0, 1, EASE.out)) * size * B.anlauf, zeit)} style={{position: 'absolute', left: 0, transform: `translateX(${-(1 - da) * size * B.anlauf}px)`, opacity: Math.min(1, da * 1.6)}}>{fest}</Wischer> : null}
      <div style={{position: 'absolute', left: festB - 60, top: 0, width: 900, height: h, overflow: 'hidden', maskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 88%, transparent 100%)'}}>
        {worte.map((wort, i) => {
          const lage = (t: number) => (1 - ramp(t, ats[i] - 2, ats[i] + 20, 0, 1, EASE.out)) * h - (i < worte.length - 1 ? ramp(t, ats[i + 1] - 6, ats[i + 1] + 14, 0, 1, EASE.inOut) * h : 0);
          const p = lage(zeit);
          return Math.abs(p) >= h - 0.5 ? null : (
            <Wischer key={wort} y={tempo(lage, zeit)} style={{position: 'absolute', left: 60, top: 0, transform: `translateY(${p}px)`, color: ankunftsfarbe(zeit - ats[i], farbeWort, i)}}>
              {wort}
            </Wischer>
          );
        })}
      </div>
    </div>
  );
};

/** Ein Wort setzt sich an Hilfslinien zusammen wie in einer Konstruktionszeichnung: Buchstaben gleiten aus weitem Abstand an ihren Platz. */
export const Hilfslinien: React.FC<Basis & {readonly wort: string; readonly at: number; readonly linie: string}> = ({wort, at, zeit, out, size, y, farbe, linie, weight = 600}) => {
  if (!useFontReady() || zeit < at || zeit > out + B.abgang) {
    return null;
  }
  const h = size * 1.12;
  const ganz = wortbreite(wort, size, weight);
  const zu = ramp(zeit, at + 6, at + 46, 0, 1, EASE.inOut);
  const an = ramp(zeit, at, at + 18, 0, 1, EASE.out);
  const linienWeg = ramp(zeit, at + 48, at + 68, 0, 1, EASE.inOut);
  const weg = ramp(zeit, out, out + B.abgang - 4, 0, 1, EASE.in);
  const buchstaben = Array.from(wort);
  const mitte = (buchstaben.length - 1) / 2;
  const lagen = buchstaben.map((_, i) => {
    const x = wortbreite(buchstaben.slice(0, i).join('') || ' ', size, weight) - (i === 0 ? wortbreite(' ', size, weight) : 0) - ganz / 2;
    return x + (i - mitte) * (1 - zu) * size * B.sperrung;
  });
  const ende = lagen[lagen.length - 1] + wortbreite(buchstaben[buchstaben.length - 1], size, weight);
  const strich = (x: number, i: number) => {
    const p = ramp(zeit, at + i * 1.2, at + i * 1.2 + 22, 0, 1, EASE.out) * (1 - linienWeg);
    return <div key={`l${i}`} style={{position: 'absolute', left: x, top: h / 2 - 300 * p, width: 2, height: 600 * p, backgroundImage: `linear-gradient(to bottom, ${withAlpha(linie, 0)}, ${linie} 35%, ${linie} 65%, ${withAlpha(linie, 0)})`}} />;
  };
  const quer = 620 * an * (1 - linienWeg);
  return (
    <div style={{position: 'absolute', left: 540, top: y - h / 2, height: h, fontFamily: TYPE.family, fontWeight: weight, fontSize: size, lineHeight: `${h}px`, letterSpacing: spur, whiteSpace: 'pre', color: farbe, opacity: 1 - weg, transform: `scale(${1 + 0.08 * weg})`}}>
      {[...lagen, ende].map(strich)}
      {[0.2, 0.845].map((k) => (
        <div key={k} style={{position: 'absolute', left: -quer, width: 2 * quer, top: h * k, height: 2, backgroundImage: `linear-gradient(to right, ${withAlpha(linie, 0)}, ${linie} 20%, ${linie} 80%, ${withAlpha(linie, 0)})`}} />
      ))}
      {buchstaben.map((b, i) => (
        <Wischer key={i} x={zu > 0 && zu < 1 ? 4 * Math.sin(zu * Math.PI) * Math.min(1, Math.abs(i - mitte) / 3) : 0} style={{position: 'absolute', left: lagen[i], top: 0, opacity: ramp(zeit, at + i * 1.4, at + i * 1.4 + 12, 0, 1, EASE.out)}}>
          {b}
        </Wischer>
      ))}
    </div>
  );
};

/** Zeilen steigen Buchstabe für Buchstabe hinter einer unsichtbaren Kante hoch und verschwinden beim Abgang nach oben. */
export const Kante: React.FC<Basis & {readonly zeilen: readonly string[]; readonly starts: readonly number[]; readonly farben?: readonly string[]; readonly max?: number}> = ({zeilen, starts, zeit, out, size: wunsch, y, farbe, farben, weight = 600, max = 800}) => {
  if (!useFontReady() || zeit < starts[0] || zeit > out + B.abgang) {
    return null;
  }
  const size = passt(zeilen, wunsch, weight, max);
  const h = size * 1.12;
  const K = B.kante;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - (zeilen.length * h) / 2, textAlign: 'center', fontFamily: TYPE.family, fontWeight: weight, fontSize: size, lineHeight: `${h}px`, letterSpacing: spur, whiteSpace: 'pre', transform: `scale(${1 + 0.04 * ramp(zeit, starts[0], out + B.abgang, 0, 1, EASE.drift)})`}}>
      {zeilen.map((zeile, i) => (
        <div key={zeile} style={{height: h * 1.16, marginBottom: -h * 0.16, overflow: 'hidden', color: farben?.[i] ?? farbe}}>
          {Array.from(zeile).map((b, k) => {
            const s = starts[i] + k * K.stufe;
            const lage = (t: number) => ((1 - ramp(t, s, s + K.dauer, 0, 1, EASE.out)) * 1.15 - ramp(t, out + k * 0.25, out + k * 0.25 + 11, 0, 1, EASE.in) * 1.2) * h;
            return (
              <span key={k} style={{display: 'inline-block', color: ankunftsfarbe(zeit - s, farben?.[i] ?? farbe, Math.floor((k / zeile.length) * SPIEL.length)), transform: `translateY(${lage(zeit)}px) rotate(${(1 - ramp(zeit, s, s + K.dauer, 0, 1, EASE.out)) * K.neigung}deg)`, transformOrigin: '0% 100%', filter: tempo(lage, zeit) > 0.6 ? `blur(${Math.min(5, tempo(lage, zeit) * 0.3)}px)` : undefined}}>
                {b}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/**
 * Die Strichstärke trägt den Sinn (Geist ist stufenlos): Eine Welle läuft durch die Buchstaben und macht das Wort dünn und blass
 * („Merkst es nicht mal.“) oder schwer („Geblieben.“). `von`/`bis` = Gewicht je Zeile, ohne Eintrag bleibt die Zeile stehen.
 */
export const Gewicht: React.FC<Basis & {readonly zeilen: readonly string[]; readonly starts: readonly number[]; readonly welle: number; readonly verlauf: readonly (readonly [number, number])[]; readonly farben: readonly (readonly [string, string])[]; /** Zeilen, durch die mit der Welle die Farben laufen. */ readonly bunt?: readonly boolean[]; readonly max?: number}> = ({zeilen, starts, welle, verlauf, zeit, out, size: wunsch, y, farbe, farben, bunt, max = 800}) => {
  if (!useFontReady() || zeit < starts[0] || zeit > out + B.abgang) {
    return null;
  }
  const size = Math.min(...zeilen.map((z, i) => passt([z], wunsch, Math.max(...verlauf[i]), max)));
  const h = size * 1.12;
  const G = B.gewicht;
  const weg = ramp(zeit, out, out + B.abgang - 3, 0, 1, EASE.in);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - (zeilen.length * h) / 2, textAlign: 'center', fontFamily: TYPE.family, fontSize: size, lineHeight: `${h}px`, letterSpacing: spur, whiteSpace: 'pre', color: farbe, opacity: 1 - weg, filter: weg > 0 ? `blur(${weg * 18}px)` : undefined, transform: `scale(${1 + 0.04 * ramp(zeit, starts[0], out + B.abgang, 0, 1, EASE.drift) + weg * 0.06})`}}>
      {zeilen.map((zeile, i) => (
        <div key={zeile} style={{height: h}}>
          {Array.from(zeile).map((b, k) => {
            const da = ramp(zeit, starts[i] + k * G.stufe, starts[i] + k * G.stufe + G.dauer, 0, 1, EASE.out);
            const p = ramp(zeit, welle + k * G.welle, welle + k * G.welle + G.wellenDauer, 0, 1, EASE.inOut);
            const [a, e] = verlauf[i];
            return (
              <span key={k} style={{fontWeight: Math.round(a + (e - a) * p), color: bunt?.[i] ? farbwelle(ramp(zeit, welle + k * G.welle, welle + k * G.welle + G.wellenDauer * 1.8, 0, 1, EASE.inOut), farben[i][0], farben[i][1]) : interpolateColors(p, [0, 1], [farben[i][0], farben[i][1]]), opacity: da, filter: da < 1 ? `blur(${(1 - da) * 14}px)` : undefined}}>
                {b}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
