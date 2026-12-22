import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {CANVAS, COLOR, EASE, PUNKT, SPIEL, TYPE, withAlpha} from '../tokens/foav-motion-tokens';
import {SEITE, SEITEN} from './motion/webseiten';
import {Foto, Zeiger, ab, an, bahn, farbe, io} from './motion/bausteine';
import {ramp} from './raum/rampe';
import {passt, wortbreite} from './reels/schrift';

/** Ein Punkt trägt den ganzen Film: Schalter → Mond → Suchfeld → Website → Uhrzeit → Nachricht → Sonne → Satzpunkt → O von FOAV → Schalter. */
const {width: W, height: H} = CANVAS;
const T = PUNKT;
const M = W / 2;
const D = COLOR.obsidian;
const L = COLOR.studioWhite;
const [TEAL, BLAU, , SONNE] = SPIEL;

/** Gedämpfte Feder von 0 auf 1, t in Frames. w = Tempo, z = Dämpfung (kleiner = mehr Nachschwingen). */
const feder = (t: number, w = 17, z = 0.72) => {
  if (t <= 0) return 0;
  const s = t / CANVAS.fps;
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(d * s) + ((z * w) / d) * Math.sin(d * s));
};
/** Wert, der von Stufe zu Stufe federt. Die Federn addieren sich, deshalb bleibt der Schwung über Stufen erhalten. */
const zug = (f: number, stufen: readonly (readonly [number, number])[], w?: number, z?: number) => stufen.reduce((a, [at, v], i) => (i ? a + (v - stufen[i - 1][1]) * feder(f - at, w, z) : v), 0);
const ton = (f: number, stufen: readonly (readonly [number, string])[], dauer = 12) => farbe(stufen.reduce((a, [at], i) => (i ? a + ramp(f, at, at + dauer, 0, 1, EASE.inOut) : 0), 0), stufen.map(([, c]) => c));

const text: React.CSSProperties = {fontFamily: TYPE.family, fontWeight: 600, letterSpacing: '-0.045em', whiteSpace: 'pre'};

/** Wörter hüpfen einzeln herein, die Zeile rückt dabei nach und bleibt mittig. */
const Hops: React.FC<{readonly f: number; readonly at: number; readonly out: number; readonly zeilen: readonly string[]; readonly size: number; readonly y: number; readonly farbe: string; readonly schritt?: number; readonly platz?: number}> = ({f, at, out, zeilen, size: wunsch, y, farbe: c, schritt = 7, platz = 0}) => {
  if (f < at || f > out + 24) return null;
  const size = passt(zeilen, wunsch, 600, 840);
  const luecke = size * 0.24;
  let n = 0;
  return (
    <>
      {zeilen.map((z, r) => {
        const w = z.split(' ');
        const erste = n;
        n += w.length;
        const breit = w.map((x) => wortbreite(x, size, 600));
        const da = w.map((_, i) => feder(f - at - (erste + i) * schritt, 26, 0.9));
        const letzte = r === zeilen.length - 1 ? platz : 0;
        const ganz = breit.reduce((a, b, i) => a + (b + (i ? luecke : 0)) * da[i], letzte);
        let x = M - ganz / 2;
        return w.map((wort, i) => {
          const t = f - at - (erste + i) * schritt;
          const hoch = feder(t, 19, 0.46);
          const q = ab(f, out + (erste + i) * 1.5, 14);
          const links = x + (i ? luecke * da[i] : 0);
          x = links + breit[i] * da[i];
          const u = (1 - Math.min(1, t / 9)) * 12 + q * 16;
          return t > 0 && q < 1 ? <div key={`${r}${i}`} style={{...text, position: 'absolute', left: links, top: y + r * size * 1.04 - size / 2, fontSize: size, lineHeight: 1, color: c, opacity: Math.min(1, t / 7) * (1 - q), filter: u > 0.3 ? `blur(${u}px)` : undefined, transform: `translateY(${(1 - hoch) * size * 0.75 - q * size * 0.5}px) rotate(${(1 - hoch) * 5}deg)`}}>{wort}</div> : null;
        });
      })}
    </>
  );
};

/** Walze: ein Wort rollt nach oben weg, das nächste rollt nach. */
const Walze: React.FC<{readonly f: number; readonly worte: readonly (readonly [number, string])[]; readonly out: number; readonly size: number; readonly y: number; readonly farbe: string}> = ({f, worte, out, size: wunsch, y, farbe: c}) => {
  const size = passt(worte.map(([, w]) => w), wunsch, 600, 840);
  return (
  <div style={{position: 'absolute', left: 0, width: W, top: y - size * 0.8, height: size * 1.6, WebkitMaskImage: 'linear-gradient(180deg, transparent, black 24%, black 76%, transparent)', maskImage: 'linear-gradient(180deg, transparent, black 24%, black 76%, transparent)'}}>
    {worte.map(([at, wort], i) => {
      const ende = worte[i + 1]?.[0] ?? out;
      if (f < at || f > ende + 30) return null;
      const p = feder(f - at, 20, 0.62);
      const q = feder(f - ende, 20, 0.9);
      const u = Math.abs(1 - p) * 16 + q * 16;
      return <div key={at} style={{...text, position: 'absolute', left: 0, width: W, textAlign: 'center', top: size * 0.3, fontSize: size, lineHeight: 1, color: c, opacity: 1 - Math.min(1, q * 1.1), filter: u > 0.4 ? `blur(${u}px)` : undefined, transform: `translateY(${((1 - p) - q) * size * 1.15}px)`}}>{wort}</div>;
    })}
  </div>
  );
};

/** Inhalt im Körper: wird scharf und wieder unscharf. */
const Drin: React.FC<{readonly f: number; readonly at: number; readonly out: number; readonly children: React.ReactNode}> = ({f, at, out, children}) => {
  if (f < at || f > out + 10) return null;
  const p = an(f, at, 18);
  const q = ab(f, out, 9);
  const u = (1 - p) * 14 + q * 14;
  return <div style={{position: 'absolute', inset: 0, opacity: p * (1 - q), filter: u > 0.3 ? `blur(${u}px)` : undefined, transform: `scale(${0.9 + 0.1 * p + 0.06 * q})`}}>{children}</div>;
};
const Haken: React.FC<{readonly p: number; readonly s: number; readonly c: string}> = ({p, s, c}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.8 L10 17.6 L19.4 7" pathLength={1} strokeDasharray={`${p} 2`} opacity={p > 0 ? 1 : 0} /></svg>;

const SATZ = ['Deine Website', 'schläft nie'] as const;
const SATZGR = 146;
const FRAGE = 'Frühstück morgen?';
const ZEITEN = ['8:00', '8:15', '8:30', '8:45', '9:00', '9:15', '9:30', '9:45', '10:00'];
const POST = [['Tisch für zwei', 'Morgen, 9:30'], ['Torte bestellt', 'Abholung Samstag'], ['Neue Anfrage', 'Feier für zwölf'], ['Tisch für vier', 'Morgen, 10:00'], ['Neue Anfrage', 'Kaffee fürs Büro'], ['Tisch für zwei', 'Morgen, 11:15']] as const;
const POSTH = 158;
const POSTFARBE = [TEAL, SONNE, BLAU, TEAL, BLAU, TEAL];
const Post: React.FC<{readonly i: number}> = ({i}) => (
  <div style={{...text, color: D}}>
    <div style={{position: 'absolute', left: 28, top: 28, width: 102, height: 102, borderRadius: 32, backgroundColor: POSTFARBE[i], display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Haken p={1} s={62} c={L} /></div>
    <div style={{position: 'absolute', left: 160, top: 33, fontSize: 48, lineHeight: 1}}>{POST[i][0]}</div>
    <div style={{position: 'absolute', left: 160, top: 90, fontSize: 36, lineHeight: 1, fontWeight: 450, letterSpacing: '-0.03em', color: COLOR.mutedGray}}>{POST[i][1]}</div>
  </div>
);
/** Neue Nachrichten schieben die alten nach oben. */
const postY = (f: number, i: number) => 1130 - T.stapel.slice(i).reduce((a, at) => a + 182 * feder(f - at, 18, 0.66), 0);

const Bild: React.FC<{readonly f: number}> = ({f}) => {
  const satzBreite = wortbreite(SATZ[1], passt([...SATZ], SATZGR, 600, 860), 600);
  const satzG = passt([...SATZ], SATZGR, 600, 860);
  const foav = 230;
  const [bf, ba, bv] = ['F', 'A', 'V'].map((c) => wortbreite(c, foav, 600));
  const o = foav * 0.76;
  const enge = foav * 0.05;
  const markeB = bf + o + ba + bv + enge * 2;
  const oX = M - markeB / 2 + bf + enge + o / 2;

  const W0 = T.welten[0];
  const KH = (860 * SEITE.h) / SEITE.w;
  const dichG = 250;
  const dichX = M + wortbreite('Für dich', dichG * 0.8, 600) / 2 + 26;

  // Der Punkt: Ort, Größe, Rundung, Farbe über den ganzen Film
  const x = zug(f, [[0, M + 155], [T.schalter, M - 155], [T.mondAb, M], [T.klein, M + satzBreite / 2 + 6], [W0, M], [T.dich, dichX], [T.marke, oX], [T.zurueck, M + 155]], 17, 0.68);
  const y = f >= T.stapel[0] && f < T.sammeln ? postY(f, 0) : zug(f, [[0, 1010], [T.mondAb, 640], [T.faellt, 960], [T.seite, 900], [T.uhr, 800], [T.fertig, 1090], [T.sammeln, 960], [T.sonne, 720], [T.landen - 20, 860 + satzG * 1.04 + satzG * 0.3], [W0, 1030], [T.dich, 860 + dichG * 0.8 * 0.31], [T.marke, 900], [T.zurueck, 1010]], 16, 0.7);
  const b = zug(f, [[0, 250], [T.mondAb, 320], [T.faellt, 150], [T.feld, 880], [T.seite, 740], [T.uhr, 620], [T.fertig, 640], [T.stapel[0], 880], [T.sammeln, 84], [T.sonne, 400], [T.klein, satzG * 0.19], [W0, 860], [T.dich, dichG * 0.8 * 0.2], [T.marke, o], [T.zurueck, 250]], 17, 0.66);
  const h = zug(f, [[0, 250], [T.mondAb, 320], [T.faellt, 150], [T.feld, 164], [T.seite, 1090], [T.uhr, 560], [T.fertig, 176], [T.stapel[0], POSTH], [T.sammeln, 84], [T.sonne, 400], [T.klein, satzG * 0.19], [W0, KH], [T.dich, dichG * 0.8 * 0.2], [T.marke, o], [T.zurueck, 250]], 14, 0.62);
  const r = zug(f, [[0, 200], [T.feld, 90], [T.seite, 76], [T.uhr, 80], [T.fertig, 90], [T.stapel[0], 54], [T.sammeln, 60], [T.sonne, 240], [W0, 48], [T.dich, 90], [T.marke, 240]], 16, 0.9);
  const vorher = (g: number) => zug(g, [[0, M + 155], [T.schalter, M - 155], [T.mondAb, M], [T.klein, M + satzBreite / 2 + 6], [W0, M], [T.dich, dichX], [T.marke, oX], [T.zurueck, M + 155]], 17, 0.68);
  const vx = vorher(f) - vorher(f - 1);
  // Beim Verwandeln kippt der Körper kurz und schwingt aus
  const kipp = [T.feld, T.seite, T.uhr, T.fertig, T.stapel[0], ...T.welten, T.dich].reduce((a, at, i) => a + (f > at ? (i % 2 ? -1 : 1) * 9 * Math.exp(-(f - at) / 13) * Math.sin((f - at) / 7) : 0), 0);
  // Satzpunkt: fällt und staucht sich beim Aufkommen
  const stauch = f > T.landen && f < W0 ? 0.42 * Math.exp(-(f - T.landen) / 9) * Math.cos((f - T.landen) / 4.5) : 0;
  const c = ton(f, [[0, L], [T.mondAb, T.mond], [T.feld - 6, L], [T.fertig, TEAL], [T.stapel[0], L], [T.sammeln + 6, SONNE], [W0 + 22, D], [T.dich, SONNE], [T.zurueck, L]]);
  const nacht = f >= T.nachtAb && f < T.sonne + 90;
  const druck = (at: number) => ramp(f, at - 5, at, 0, 1, EASE.in) - ramp(f, at, at + 16, 0, 1, EASE.out);
  const loch = Math.max(0, feder(f - T.marke - 10, 15, 0.6) - feder(f - T.zurueck + 10, 22, 0.95));
  const himmel = io(f, [T.sonne - 14, T.sonne + 62]);
  // Satzpunkt hüpft weiter: Er schläft nie. Die Sonne steigt und schlägt im Takt.
  const sprung = T.huepfen.reduce((a, at, i) => { const t = (f - at) / 16; return t > 0 && t < 1 ? a + 4 * t * (1 - t) * (i ? 32 : 54) : a; }, 0);
  const druecken = T.huepfen.reduce((a, at) => (f > at + 16 ? 0.34 * Math.exp(-(f - at - 16) / 6) * Math.cos((f - at - 16) / 4) : a), 0);
  const herz = f > T.morgen[0] && f < T.klein ? 0.09 * Math.exp(-((f - T.morgen[0]) % 30) / 8) * ramp(f, T.morgen[0] + 20, T.morgen[0] + 30, 0, 1, EASE.out) : 0;
  const steigt = f > T.sonne && f < T.klein + 30 ? 46 * Math.sin((f - T.sonne) / 34) * (1 - ramp(f, T.klein, T.klein + 30, 0, 1, EASE.inOut)) : 0;
  // Das O schaut nach links, nach rechts und blinzelt
  const blick = (-0.17 * an(f, T.marke + 34, 12) + 0.34 * an(f, T.marke + 50, 12) - 0.17 * an(f, T.marke + 68, 10)) * o;
  const lid = 1 - 0.9 * (an(f, T.marke + 62, 5) - an(f, T.marke + 68, 8));
  const breit = Math.max(4, b);
  const hoch = Math.max(4, h);

  // Knopf: sitzt im Suchfeld, wird zum Knopf der Website, dann unter der Uhrzeit
  const kx = zug(f, [[T.feld, M + 358], [T.seite, M]], 17, 0.7);
  const ky = zug(f, [[T.feld, 960], [T.seite, 1344], [T.uhr, 1170], [T.fertig, 1090]], 16, 0.68);
  const kb = zug(f, [[T.feld, 0], [T.feld + 24, 122], [T.seite, 640], [T.uhr, 620], [T.fertig, 300]], 17, 0.68);
  const kh = zug(f, [[T.feld, 0], [T.feld + 24, 122], [T.uhr, 142]], 17, 0.68);

  // Schalter-Schiene
  const wieder = feder(f - T.wieder, 16, 0.66);
  const schiene = (1 - ramp(f, T.nachtAb, T.nachtAb + 16, 0, 1, EASE.in)) * (f < 400 ? 1 : 0) + wieder;
  const [zx, zy] = f < T.schalter + 12 ? bahn([1120, 1700], [M + 190, 1060], io(f, [8, T.schalter - 6]), 0.16) : bahn([M + 190, 1060], [1180, 1560], io(f, [T.schalter + 12, T.schalter + 44]), -0.14);
  const kopf = (cc: string) => (
    <>
      <Hops f={f < 600 ? f + 60 : f} at={f < 600 ? 0 : T.wieder - 4} out={f < 600 ? T.nachtAb + 62 : 4000} zeilen={['Dein Laden hat']} size={112} y={470} farbe={cc} schritt={6} />
      <Walze f={f < 600 ? f + 100 : f} worte={f < 600 ? [[0, 'offen.'], [T.schalter + 100, 'zu.']] : [[T.wieder + 12, 'offen.']]} out={f < 600 ? T.nachtAb + 102 : 4000} size={250} y={660} farbe={cc} />
    </>
  );
  return (
    <AbsoluteFill style={{backgroundColor: T.tag, overflow: 'hidden'}}>
      {f < 120 || f > T.zurueck ? kopf(D) : null}
      {schiene > 0.01 ? <div style={{position: 'absolute', left: M - 310, top: 1010 - 155, width: 620, height: 310, borderRadius: 155, backgroundColor: f < 400 ? ton(f, [[0, TEAL], [T.schalter + 2, T.grau]]) : TEAL, opacity: Math.min(1, schiene), transform: `scale(${f < 400 ? 1 : 0.4 + 0.6 * wieder})`, boxShadow: `inset 0 10px 30px ${withAlpha(D, 0.12)}`}} /> : null}

      {/* Nacht wächst aus dem Schalterknopf */}
      {nacht ? (
        <AbsoluteFill style={f < T.nachtAb + 44 ? (() => { const R = ramp(f, T.nachtAb, T.nachtAb + 40, 90, 1700, EASE.in); const m = `radial-gradient(circle at ${x}px ${y}px, black ${R}px, transparent ${R + 26 + R * 0.06}px)`; return {WebkitMaskImage: m, maskImage: m}; })() : undefined}>
          <AbsoluteFill style={{backgroundColor: T.nacht}} />
          <div style={{position: 'absolute', left: x - 1000, top: y - 1000, width: 2000, height: 2000, backgroundImage: `radial-gradient(closest-side, ${ton(f, [[0, withAlpha(BLAU, 0.42)], [T.fertig, withAlpha(TEAL, 0.42)], [T.stapel[0], withAlpha(BLAU, 0.42)], [T.sammeln, withAlpha(SONNE, 0.42)]], 24)}, ${withAlpha(BLAU, 0.1)} 55%, ${withAlpha(BLAU, 0)})`}} />
          {f < 130 ? kopf(L) : null}
          {/* Himmel: die Kamera fährt von der Nacht in den Morgen */}
          {himmel > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: H * (1 - 2.5 * himmel), height: H * 2.5, backgroundImage: `linear-gradient(180deg, ${withAlpha(T.nacht, 0)}, ${SPIEL[1]} 14%, ${SPIEL[2]} 26%, ${T.dunst} 42%, ${T.tag} 62%)`}} /> : null}
        </AbsoluteFill>
      ) : null}

      {/* Welten: jede Raumfarbe wächst hinter der Karte hervor */}
      {[...T.welten, T.dich].map((at, i) => {
        if (f < at || f > (i > 3 ? T.marke : (T.welten[i + 1] ?? T.dich) + 36)) return null;
        const R = ramp(f, at, at + 34, 60, 1750, EASE.inOut);
        const m = R > 1700 ? undefined : `radial-gradient(circle at ${M}px 1030px, black ${R}px, transparent ${R + 20 + R * 0.05}px)`;
        return <AbsoluteFill key={at} style={{backgroundColor: i > 3 ? T.tag : T.raum[i], WebkitMaskImage: m, maskImage: m}} />;
      })}
      {f >= W0 && f < T.dich + 20 ? (() => {
        const c2 = ton(f, [[0, L], [T.welten[2] + 8, D], [T.welten[3] + 10, L]], 14);
        const p = feder(f - W0 - 6, 19, 0.5);
        const q = ab(f, T.dich - 4, 14);
        return (
          <>
            <div style={{...text, position: 'absolute', left: 0, width: W, top: 335, textAlign: 'center', fontSize: 104, lineHeight: 1, color: c2, opacity: Math.min(1, Math.max(0, f - W0 - 6) / 7) * (1 - q), transform: `translateY(${(1 - p) * 80 - q * 50}px)`}}>Für</div>
            <Walze f={f} worte={T.welten.map((at, i) => [at + 6, T.berufe[i]] as const)} out={T.dich - 6} size={190} y={590} farbe={c2} />
          </>
        );
      })() : null}
      <Hops f={f} at={T.dich + 8} out={T.dichEnde} zeilen={['Für dich']} size={dichG * 0.8} y={860} farbe={D} platz={0} />
      <Hops f={f} at={T.schlaf[0]} out={T.schlaf[1]} zeilen={['Du schläfst.']} size={168} y={960} farbe={L} />
      <Hops f={f} at={T.nicht[0]} out={T.nicht[1]} zeilen={['Deine Website', 'nicht.']} size={160} y={560} farbe={L} />
      <Walze f={f} worte={[[T.fertig + 4, 'Gebucht.'], [T.stapel[1], 'Bestellt.'], [T.stapel[2], 'Gefragt.']]} out={T.stapel[3] - 5} size={180} y={375} farbe={L} />

      {/* weitere Nachrichten */}
      {[1, 2, 3, 4, 5].map((i) => {
        const at = T.stapel[i - 1];
        if (f < at || f > T.sammeln + 34) return null;
        const p = feder(f - at, 18, 0.62);
        const e = feder(f - T.sammeln - (5 - i) * 2, 15, 0.9);
        const py = postY(f, i) * (1 - e) + 960 * e;
        return <div key={i} style={{position: 'absolute', left: M - 440, top: py - POSTH / 2, width: 880, height: POSTH, borderRadius: 54, backgroundColor: L, transform: `translateY(${(1 - p) * 420}px) scale(${(0.7 + 0.3 * p) * (1 - 0.92 * e)}) rotate(${(1 - p) * (i % 2 ? 7 : -7)}deg)`, opacity: Math.min(1, (f - at) / 6) * (1 - ramp(e, 0.75, 1, 0, 1, EASE.in)), boxShadow: `0 30px 60px ${withAlpha(D, 0.3)}`}}><Post i={i} /></div>;
      })}

      {/* Der Punkt */}
      <div style={{position: 'absolute', left: x - breit / 2, top: y - hoch / 2 - sprung - steigt, width: breit, height: hoch, borderRadius: Math.min(Math.max(r, 2), breit / 2, hoch / 2), overflow: 'hidden', backgroundColor: c, transformOrigin: f > T.landen && f < W0 ? '50% 100%' : '50% 50%', transform: `perspective(1600px) rotateY(${f > T.seite && f < T.uhr ? 9 * Math.sin((f - T.seite) / 24) : 0}deg) rotate(${kipp}deg) scale(${(1 + Math.min(0.5, Math.abs(vx) / 90) + stauch + druecken + herz) * (1 - 0.05 * druck(T.druck))}, ${(1 - Math.min(0.24, Math.abs(vx) / 160) - stauch - druecken + herz) * (f > T.marke && f < T.zurueck ? lid : 1) * (1 - 0.05 * druck(T.druck))})`, boxShadow: f > T.sonne - 10 && f < T.klein + 20 ? `0 0 ${160 * himmel}px ${withAlpha(SONNE, 0.55)}` : (f > T.klein && f < W0) || (f > T.dich + 14 && f < T.zurueck) ? undefined : `0 ${hoch > 400 ? 60 : 16}px ${hoch > 400 ? 120 : 40}px ${withAlpha(D, nacht && f < T.sonne ? 0.07 : 0.26)}`}}>
        {/* Mond: Schatten schiebt sich davor */}
        {f > T.mondAb && f < T.feld - 4 ? <div style={{position: 'absolute', left: `${zug(f, [[T.mondAb, -120], [T.mondAb + 8, -34], [T.faellt - 4, -130]], 12, 0.8)}%`, top: `${-10 + 3 * Math.sin(f / 16)}%`, width: '104%', height: '104%', borderRadius: '50%', backgroundColor: '#141C33', filter: 'blur(5px)'}} /> : null}
        <Drin f={f} at={T.feld + 4} out={T.druck + 2}>
          <div style={{...text, position: 'absolute', left: 58, top: 0, lineHeight: `${hoch}px`, fontSize: 64, fontWeight: 500, color: D}}>
            {FRAGE.slice(0, Math.floor(ramp(f, T.tippen[0], T.tippen[1], 0, FRAGE.length + 0.9, (t) => t)))}<span style={{display: 'inline-block', width: 5, height: 66, marginLeft: 6, verticalAlign: '-11px', borderRadius: 4, backgroundColor: BLAU}} />
          </div>
        </Drin>
        <Drin f={f} at={T.seite} out={T.uhr - 2}>
          <Foto src={`screens/morgenduft/platz-${String(1 + (Math.floor(f / 4) % 36)).padStart(2, '0')}.jpg`} ort="50% 74%" s={1.24 - 0.16 * an(f, T.seite, 90)} />
          <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(180deg, ${withAlpha(D, 0.6)}, ${withAlpha(D, 0.05)} 55%, ${withAlpha(D, 0.45)})`}} />
          <div style={{position: 'absolute', left: 50, right: 50, top: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: L, fontFamily: TYPE.family, fontSize: 28, fontWeight: 500, opacity: an(f, T.seite + 12, 24)}}><span style={{fontFamily: 'Instrument Serif', fontSize: 46, fontWeight: 400}}>Morgenduft</span><span>Karte</span></div>
          {['Draußen Regen.', 'Drinnen Kuchen.'].map((z, i) => <div key={z} style={{position: 'absolute', left: 48, top: 150 + i * 114, fontFamily: 'Instrument Serif', fontSize: 122, letterSpacing: '-0.035em', lineHeight: 1, whiteSpace: 'pre', color: L, opacity: an(f, T.seite + 14 + i * 7, 16), transform: `translateY(${(1 - feder(f - T.seite - 14 - i * 7, 15, 0.6)) * 90}px)`}}>{z}</div>)}
        </Drin>
        <Drin f={f} at={T.uhr + 4} out={T.fertig - 4}>
          <div style={{position: 'absolute', left: 40, right: 40, top: 215, height: 130, borderRadius: 36, backgroundColor: withAlpha(D, 0.06)}} />
          {ZEITEN.map((z, i) => {
            const lage = i - 6 * ramp(f, T.dreh[0], T.dreh[1], 0, 1, EASE.out);
            const nah = Math.max(0, 1 - Math.abs(lage) / 2.2);
            return nah > 0 ? <div key={z} style={{...text, position: 'absolute', left: 0, right: 0, textAlign: 'center', top: 280 - 55, fontSize: 110, lineHeight: 1, color: D, opacity: nah ** 1.7, transform: `perspective(700px) translateY(${Math.sin(lage * 0.62) * 230}px) rotateX(${-lage * 34}deg) scale(${0.72 + 0.28 * nah})`}}>{z}</div> : null;
          })}
        </Drin>
        <Drin f={f} at={T.fertig + 4} out={T.stapel[0] - 6}>
          <div style={{...text, position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, color: L, fontSize: 78}}><Haken p={an(f, T.fertig + 12, 22)} s={92} c={L} />Reserviert</div>
        </Drin>
        <Drin f={f} at={T.stapel[0]} out={T.sammeln - 2}><Post i={0} /></Drin>
        {f >= W0 && f < T.dich + 12 ? T.welten.map((at, i) => {
          const Seite = SEITEN[T.seiten[i]];
          const p = i ? feder(f - at, 15, 0.82) : 1;
          const q = i < 3 ? feder(f - T.welten[i + 1], 15, 0.82) : 0;
          if (f < at || q > 0.998) return null;
          const u = i ? 0 : (1 - an(f, W0 + 3, 16)) * 16;
          return (
            <div key={at} style={{position: 'absolute', left: breit / 2 - 430, top: hoch / 2 - KH / 2, width: 860, height: KH, transform: `translateY(${((1 - p) - q * 0.35) * KH}px) scale(${1 - 0.12 * q})`, opacity: (i ? 1 : an(f, W0 + 3, 12)) * (1 - ab(f, T.dich, 10)), filter: u > 0.3 ? `blur(${u}px)` : q > 0.02 ? `brightness(${1 - 0.5 * q})` : undefined}}>
              <div style={{width: SEITE.w, height: SEITE.h, transform: `scale(${860 / SEITE.w})`, transformOrigin: '0 0'}}><Seite /></div>
            </div>
          );
        }) : null}
        {loch > 0.01 ? <div style={{position: 'absolute', left: '50%', top: '50%', width: o * 0.6 * loch, height: o * 0.6 * loch, borderRadius: '50%', backgroundColor: T.tag, transform: `translate(-50%, -50%) translateX(${blick}px)`}} /> : null}
      </div>

      {/* Knopf */}
      {f > T.feld && f < T.fertig + 14 ? (
        <div style={{position: 'absolute', left: kx - Math.max(1, kb) / 2, top: ky - Math.max(1, kh) / 2, width: Math.max(1, kb), height: Math.max(1, kh), borderRadius: 80, overflow: 'hidden', backgroundColor: ton(f, [[0, BLAU], [T.fertig - 4, TEAL]]), opacity: 1 - ab(f, T.fertig + 2, 10), transform: `scale(${1 - 0.09 * (druck(T.druck) + druck(T.tipp) + druck(T.tipp2))}) rotate(${-kipp * 0.6}deg)`, ...text, color: L}}>
          <Drin f={f} at={T.feld + 22} out={T.druck + 4}><svg width="100%" height="100%" viewBox="0 0 48 48" fill="none" stroke={L} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><path d="M24 33 V16 M17 22.5 L24 15.5 L31 22.5" /></svg></Drin>
          <Drin f={f} at={T.seite + 14} out={T.uhr - 2}><div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50}}>Platz wählen</div></Drin>
          <Drin f={f} at={T.uhr + 10} out={T.fertig - 2}><div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54}}>Reservieren</div></Drin>
        </div>
      ) : null}
      {/* Fingertipp */}
      {([[T.tipp, 1344], [T.tipp2, 1170]] as const).map(([at, ty]) => {
        const p = an(f, at - 12, 12);
        const q = an(f, at, 24);
        return f > at - 12 && f < at + 24 ? <div key={at} style={{position: 'absolute', left: M + 90 - 65, top: ty - 65, width: 130, height: 130, borderRadius: 65, backgroundColor: withAlpha(L, 0.5 * p * (1 - q)), border: `4px solid ${withAlpha(L, 0.9 * p * (1 - q))}`, transform: `scale(${1.5 - 0.6 * p + 0.9 * q})`}} /> : null;
      })}

      <Hops f={f} at={T.morgen[0]} out={T.morgen[1]} zeilen={['Guten Morgen.']} size={168} y={1080} farbe={D} />
      <Hops f={f} at={T.nie[0]} out={T.nie[1]} zeilen={SATZ} size={SATZGR} y={860} farbe={D} schritt={9} platz={satzG * 0.3} />
      {/* FOAV wächst aus dem O */}
      {f > T.marke && f < T.zurueck + 26 ? (['F', 'A', 'V'] as const).map((z, i) => {
        const p = feder(f - T.marke - 10 - i * 4, 15, 0.64) - feder(f - T.zurueck + 4 + i * 2, 20, 0.95);
        const ziel = [oX - o / 2 - enge - bf, oX + o / 2 + enge, oX + o / 2 + enge + ba][i];
        const breite = [bf, ba, bv][i];
        return <div key={z} style={{...text, position: 'absolute', left: (oX - breite / 2) * (1 - p) + ziel * p, top: 900 - foav / 2, fontSize: foav, lineHeight: 1, letterSpacing: 0, color: D, opacity: Math.max(0, Math.min(1, p * 1.5 - 0.3)), transform: `scale(${0.3 + 0.7 * p})`}}>{z}</div>;
      }) : null}
      {f < 96 ? <Zeiger f={f} x={zx} y={zy} klicks={[T.schalter]} s={1.25} /> : null}
    </AbsoluteFill>
  );
};

export const Punkt: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  const w = (f / T.frames) * Math.PI * 2;
  const schub = T.schub.reduce((a, [von, bis, um]) => a + um * (ramp(f, von, bis, 0, 1, (t) => 1 - (1 - t) ** 1.5) - ramp(f, bis, bis + 22, 0, 1, EASE.inOut)), 0);
  return <AbsoluteFill style={{backgroundColor: T.tag, overflow: 'hidden'}}><AbsoluteFill style={{transform: `translateY(${7 * Math.sin(w * 9)}px) scale(${1.034 + 0.016 * Math.sin(w * 7) + schub}) rotate(${0.5 * Math.sin(w * 5)}deg)`, transformOrigin: '50% 42%'}}><Bild f={f} /></AbsoluteFill><SafeGuides /></AbsoluteFill>;
};
