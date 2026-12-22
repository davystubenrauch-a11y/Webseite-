import {ThreeCanvas} from '@remotion/three';
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {CANVAS, COLOR, EASE, GROSS, KURZ, SPIEL, TYPE, withAlpha} from '../tokens/foav-motion-tokens';
import {Oben, Versatz, Wortfenster} from './KurzReels';
import {ramp} from './raum/rampe';
import {Raumlicht} from './reels/klar';
import {Hilfslinien, Kante, Rolle, Schub} from './reels/schrift';
import {Farbstudio, Platte, Stern3D, useBild} from './reels/szene3d';

/** Ein Film für alle vier Angebote. Jede Szene wächst aus der vorigen: Foto wird Karte, Karte wird Wand, Rahmen wird Fläche, Buchung wird Farbe. */
const {width: W, height: H} = CANVAS;
const G = GROSS;
const M = W / 2;
const GEW = KURZ.text.gewicht;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const nr = (n: number) => String(n).padStart(4, '0');
const io = (f: number, a: readonly number[]) => ramp(f, a[0], a[1], 0, 1, EASE.inOut);
const an = (f: number, von: number, dauer: number) => ramp(f, von, von + dauer, 0, 1, EASE.out);
const ab = (f: number, von: number, dauer: number) => ramp(f, von, von + dauer, 0, 1, EASE.in);
const voll: React.CSSProperties = {position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'};
const Foto: React.FC<{readonly src: string; readonly s?: number; readonly ort?: string}> = ({src, s = 1, ort = '50% 50%'}) => <Img src={staticFile(src)} style={{...voll, objectPosition: ort, transform: `scale(${s})`}} />;
/** Blender-Aufnahme mit 60 Bildern je Sekunde (die ungeraden Bilder kommen aus scripts/zwischenbild.py). */
const studio = (bild: number) => `studio/web60/${nr(Math.floor(bild))}.jpg`;
const klip = (name: string, bild: number, laenge: number) => {
  // Vor und zurück, damit kein Clip springt.
  const n = Math.max(0, Math.floor(bild)) % (2 * laenge - 2);
  return `studio/klip/${name}/${nr(n < laenge ? n : 2 * laenge - 2 - n)}.jpg`;
};
/** Karte mit Mittelpunkt, alles über transform. */
const Karte: React.FC<{readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly r?: number; readonly t?: string; readonly o?: number; readonly style?: React.CSSProperties; readonly children: React.ReactNode}> = ({x, y, w, h, r = 36, t = '', o = 1, style, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: r, overflow: 'hidden', opacity: o, transform: t, ...style}}>{children}</div>
);

/* ───── 1. Hook: Dein Laden ist schön. ───── */
const FOTOS = ['photos/cafe-nachher.png', 'photos/werbevideo-1.jpg', 'photos/ring/cafe-2.jpg'];
const Hook: React.FC<{readonly f: number}> = ({f}) => {
  const p = io(f, G.hook.klein);
  const n = G.hook.fotos.filter((a) => f >= a).length - 1;
  const w = mix(W, 300, p);
  const h = mix(H, 650, p);
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      <Karte x={M} y={H / 2} w={w} h={h} r={26 * p}>
        {FOTOS.map((src, i) => {
          if (i > n) return null;
          // Jedes neue Foto schiebt sich mit Schwung über das alte, mal von rechts, mal von unten.
          const q = i === 0 ? 1 : an(f, G.hook.fotos[i] - 4, 26);
          return (
            <AbsoluteFill key={src} style={{transform: i === 1 ? `translateX(${(1 - q) * 100}%)` : `translateY(${(1 - q) * 100}%)`, overflow: 'hidden'}}>
              <AbsoluteFill style={{transform: i === 1 ? `translateX(${-(1 - q) * 45}%)` : `translateY(${-(1 - q) * 45}%)`}}>
                <Foto src={src} s={1.06 + 0.16 * ramp(f, G.hook.fotos[i] - 4, G.hook.fotos[i] + 70, 0, 1, EASE.drift)} ort={i === 2 ? '30% 50%' : '50% 50%'} />
              </AbsoluteFill>
            </AbsoluteFill>
          );
        })}
        <Oben kraft={0.72 * (1 - p)} />
      </Karte>
      <Versatz>
        <Schub zeilen={['Dein Laden ist']} starts={[-16, -14, -12]} zeit={f} out={112} size={112} y={400} farbe={COLOR.textOnDark} weight={GEW} aufFoto />
        <Rolle worte={['schön.', 'gemütlich.', 'besonders.']} ats={[-12, 40, 80]} zeit={f} out={114} size={164} y={556} farbe={COLOR.textOnDark} weight={700} />
      </Versatz>
    </AbsoluteFill>
  );
};

/* ───── 2. Und online? Das Foto dreht sich um und geht in einer Wand aus gleichen Seiten unter ───── */
const ALT = ['alt1', 'alt2', 'alt3'];
const Wand: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.wand;
  const weg = io(f, T.weg);
  const rein = ramp(f, T.rein[0], T.rein[1], 0, 1, EASE.in);
  const s = mix(1, 0.5, weg) * Math.exp(rein * 3.2);
  const kipp = weg * (1 - rein);
  const dreh = io(f, [T.bild - 24, T.bild + 14]);
  const lauf = ramp(f, T.weg[0], T.rein[1], 0, 1, EASE.inOut) * 1100;
  const schritt = 690;
  return (
    <AbsoluteFill style={{perspective: 1700}}>
      <AbsoluteFill style={{transform: `scale(${s}) rotateX(${20 * kipp}deg) rotateZ(${-12 * kipp}deg)`, transformStyle: 'preserve-3d'}}>
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((c) => {
          const richtung = c === 0 ? 0 : c % 2 ? -1 : 1;
          const da = c === 0 ? 1 : an(f, T.weg[0] - 6 + Math.abs(c) * 9, 40);
          return (
            <div key={c} style={{position: 'absolute', left: M + c * 340 - 150, top: H / 2 - 325, transform: `translateY(${richtung * ((lauf % schritt) + (1 - da) * 1900)}px)`}}>
              {[-3, -2, -1, 0, 1, 2, 3].map((r) => {
                const mitte = c === 0 && r === 0;
                if (c === 0 && !mitte && f < T.weg[0]) return null;
                const q = c === 0 && !mitte ? an(f, T.weg[0] + 4 + Math.abs(r) * 6, 30) : 1;
                return mitte ? (
                  <div key={r} style={{position: 'absolute', width: 300, height: 650, transformStyle: 'preserve-3d', transform: `rotateY(${dreh * 180}deg)`}}>
                    <Img src={staticFile(FOTOS[2])} style={{...voll, objectPosition: '30% 50%', borderRadius: 26, backfaceVisibility: 'hidden'}} />
                    <Img src={staticFile('screens/kurz/alt1.jpg')} style={{...voll, borderRadius: 26, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden'}} />
                  </div>
                ) : (
                  <Img key={r} src={staticFile(`screens/kurz/${ALT[(((r + c + 30) % 3) + 3) % 3]}.jpg`)} style={{position: 'absolute', top: r * schritt + (1 - q) * r * 500, width: 300, height: 650, borderRadius: 26, opacity: q}} />
                );
              })}
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundColor: withAlpha(COLOR.obsidian, 0.6 * io(f, [138, 158]))}} />
      <Versatz>
        <Kante zeilen={['Und online?']} starts={[128]} zeit={f} out={T.satz[1] - 6} size={140} y={400} farbe={COLOR.textOnDark} weight={700} />
        <Schub zeilen={['Sieht er aus', 'wie alle.']} starts={[T.satz[1], T.satz[1] + 5, T.satz[1] + 10, T.satz[1] + 30, T.satz[1] + 36]} zeit={f} out={T.rein[0] - 2} size={150} y={760} farbe={COLOR.textOnDark} weight={700} aufFoto glanz={T.satz[1] + 46} />
      </Versatz>
      <AbsoluteFill style={{backgroundColor: COLOR.studioWhite, opacity: ab(f, T.rein[0] + 14, 16)}} />
    </AbsoluteFill>
  );
};

/* ───── 3. Hilfslinien spannen einen Rahmen auf, der Rahmen wird zur Farbfläche ───── */
const Rahmen: React.FC<{readonly f: number}> = ({f}) => {
  const zu = an(f, G.linien.zu[0], 34);
  const auf = io(f, G.linien.auf);
  const b = {l: mix(-20, 92, zu), r: mix(W + 20, 912, zu), o: mix(-20, 610, zu), u: mix(H + 20, 920, zu)};
  const k = {l: mix(b.l, 0, auf), r: mix(b.r, W, auf), o: mix(b.o, 0, auf), u: mix(b.u, H, auf)};
  const fuell = io(f, [G.linien.auf[0] - 12, G.linien.auf[0] + 6]);
  const linie = COLOR.obsidian;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: k.l, top: mix(k.u, k.o, fuell), width: k.r - k.l, height: (k.u - k.o) * fuell, backgroundColor: SPIEL[1]}} />
      {auf < 1
        ? [k.l, k.r].map((x, i) => <div key={i} style={{position: 'absolute', left: x - 1.5, top: 0, width: 3, height: H, backgroundColor: linie}} />)
        : null}
      {auf < 1 ? [k.o, k.u].map((y, i) => <div key={i} style={{position: 'absolute', top: y - 1.5, left: 0, height: 3, width: W, backgroundColor: linie}} />) : null}
      {auf < 0.2 ? [[k.l, k.o], [k.r, k.o], [k.l, k.u], [k.r, k.u]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x - 13, top: y - 13, width: 26, height: 26, backgroundColor: linie, transform: `rotate(${mix(180, 45, zu)}deg) scale(${zu})`}} />) : null}
      <Versatz>
        <Hilfslinien wort="Das ändern" at={G.linien.von + 8} zeit={f} out={G.linien.auf[0] - 24} size={128} y={690} farbe={COLOR.obsidian} linie={withAlpha(COLOR.obsidian, 0)} weight={GEW} />
        <Kante zeilen={['wir.']} starts={[G.linien.von + 36]} zeit={f} out={G.linien.auf[0] - 22} size={150} y={842} farbe={COLOR.obsidian} weight={750} />
      </Versatz>
    </AbsoluteFill>
  );
};

/* ───── 4. Website: Laufschrift reißt auf, dahinter das MacBook ───── */
const Laufschrift: React.FC<{readonly f: number; readonly wort: string; readonly von: number; readonly tor: readonly number[]; readonly grund: string}> = ({f, wort, von, tor, grund}) => {
  const t = io(f, tor);
  return (
    <>
      {[-1, 1].map((seite) => (
        <div key={seite} style={{position: 'absolute', left: 0, width: W, top: seite < 0 ? 0 : H / 2, height: H / 2, overflow: 'hidden', backgroundColor: grund, transform: `translateY(${seite * t * 101}%)`}}>
          <div style={{position: 'absolute', left: 0, top: seite < 0 ? 0 : -H / 2, width: W, height: H, fontFamily: TYPE.family, fontWeight: 800, letterSpacing: '-0.05em', color: COLOR.studioWhite, whiteSpace: 'nowrap'}}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const q = an(f, von - 8 + i * 3, 30);
              const x = (i % 2 ? -1 : 1) * ((f - von - 30) * 5 + (1 - q) * 900) - 985;
              return (
                <div key={i} style={{position: 'absolute', top: i * 240, left: 0, fontSize: 236, lineHeight: '240px', transform: `translateX(${x}px)`, opacity: i === 3 || i === 4 ? 1 : 0.22}}>
                  {`${wort} ${wort} ${wort} ${wort}`}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
};
const Website: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.website;
  const s = (von: number, bis: number, a: number, b: number) => ramp(f, von, bis, a, b, EASE.drift);
  const stoss = (von: number) => 1 + 0.14 * (1 - an(f, von, 26));
  const karte = io(f, T.karte);
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {f < T.laptop ? (
        <Foto src={studio(484 + Math.max(0, f - T.makro))} s={s(T.makro, T.laptop, 1.02, 1.12)} />
      ) : f < T.handy ? (
        <Foto src={studio(568 + (f - T.laptop))} s={s(T.laptop, T.handy, 1, 1.05) * stoss(T.laptop)} />
      ) : f < T.buchung ? (
        <Foto src={studio(706 + (f - T.handy))} s={s(T.handy, T.buchung, 1, 1.05)} />
      ) : (
        <Foto src={studio(846 + Math.min(96, f - T.buchung))} s={s(T.buchung, 820, 1, 1.05)} />
      )}
      <Versatz>
        <Schub zeilen={['Zeigt deinen', 'Laden.']} starts={[T.laptop + 6, T.laptop + 12, T.laptop + 30]} zeit={f} out={T.handy - 12} size={130} y={440} farbe={COLOR.obsidian} weight={GEW} />
        <Kante zeilen={['Nimmt', 'Gäste an.']} starts={[T.handy + 10, T.handy + 26]} zeit={f} out={T.buchung - 10} size={130} y={420} farbe={COLOR.obsidian} weight={GEW} />
        <Schub zeilen={['Auch am', 'Ruhetag.']} starts={[T.buchung + 10, T.buchung + 16, T.buchung + 34]} zeit={f} out={T.karte[0] + 2} size={140} y={420} farbe={COLOR.obsidian} weight={700} glanz={T.buchung + 42} />
      </Versatz>
      {f < T.tor[1] ? <Laufschrift f={f} wort="Website" von={T.von + 20} tor={T.tor} grund={SPIEL[1]} /> : null}
      {/* Die Buchung aus dem Kalender wächst zur Farbfläche. */}
      {f >= T.karte[0] ? (
        <div style={{position: 'absolute', left: mix(360, -40, karte), top: mix(1575, -40, karte), width: mix(465, W + 80, karte), height: mix(155, H + 220, karte), borderRadius: 40, background: `linear-gradient(100deg, ${SPIEL[0]}, ${SPIEL[1]} 45%, ${SPIEL[2]} 70%, ${SPIEL[3]})`}} />
      ) : null}
    </AbsoluteFill>
  );
};

/* ───── 5. Räume: durch den Buchstaben, dann Streifen, dann Kartenstapel ───── */
const STREIFEN = [0, 1, 2, 3, 4, 5];
const Raeume: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.raum;
  const flug = io(f, T.flug);
  const klipBild = ramp(f, T.klip[0], T.klip[1] - 8, 0, 180, EASE.inOut);
  const sb = W / 6;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {f < T.klip[0] ? (
        <Wortfenster wort="LEER." src={klip('wohnung', 0, 181)} ziel={0.155} zoom={0.12 * (1 - an(f, T.wort, 40)) + 0.02 * ramp(f, T.wort, T.flug[1], 0, 1, EASE.drift) + 0.98 * flug} drift={0} />
      ) : f < T.weg[0] ? (
        <>
          <Foto src={klip('wohnung', klipBild, 181)} s={1.02 + 0.1 * ramp(f, T.klip[0], T.klip[1] + 20, 0, 1, EASE.drift)} />
          <Oben kraft={0.6 * an(f, T.klip[0], 20)} />
        </>
      ) : null}
      <Versatz>
        <Kante zeilen={['Wird zum', 'Zuhause.']} starts={[T.klip[0] + 14, T.klip[0] + 34]} zeit={f} out={T.streifen - 6} size={138} y={440} farbe={COLOR.textOnDark} weight={GEW} />
      </Versatz>
      {f >= T.streifen ? (
        <AbsoluteFill style={{perspective: 2200}}>
          {STREIFEN.map((i) => {
            const rein = an(f, T.streifen + i * 3, 26);
            const d = io(f, [T.dreh + i * 5, T.dreh + 26 + i * 5]);
            const weg = ab(f, T.weg[0] + (5 - i) * 2, 14);
            const seite = i % 2 ? 1 : -1;
            const bild = (src: string, hinten: boolean) => (
              <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', transform: hinten ? 'rotateY(180deg)' : undefined}}>
                <Img src={staticFile(src)} style={{position: 'absolute', left: -i * sb, top: 0, width: W, height: H, objectFit: 'cover', transform: `scale(${1.02 + 0.06 * ramp(f, T.streifen, T.weg[1], 0, 1, EASE.drift)})`}} />
              </div>
            );
            return (
              <div key={i} style={{position: 'absolute', left: i * sb, top: 0, width: sb + 1, height: H, transformStyle: 'preserve-3d', transform: `translateY(${seite * ((1 - rein) * -H + weg * H * 1.05)}px) rotateY(${d * 180}deg)`}}>
                {bild('photos/cafe-vorher.png', false)}
                {bild('photos/cafe-nachher.png', true)}
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}
      {f >= T.streifen && f < T.weg[1] ? <Oben kraft={0.66 * an(f, T.streifen + 10, 20) * (1 - ab(f, T.weg[0], 14))} /> : null}
      <Versatz>
        <Schub zeilen={['Vom alten Café']} starts={[T.streifen + 10, T.streifen + 14, T.streifen + 18]} zeit={f} out={T.dreh + 14} size={118} y={420} farbe={COLOR.textOnDark} weight={GEW} aufFoto />
        <Kante zeilen={['zum Lieblingsort.']} starts={[T.dreh + 26]} zeit={f} out={T.weg[0] - 4} size={118} y={420} farbe={COLOR.textOnDark} weight={GEW} />
      </Versatz>
    </AbsoluteFill>
  );
};
/** Wortrad wie eine Anzeigetafel: Das nächste Wort kippt von unten herein, das alte nach oben weg. */
const Rad: React.FC<{readonly f: number; readonly worte: readonly string[]; readonly ats: readonly number[]; readonly out: number; readonly y: number; readonly size: number}> = ({f, worte, ats, out, y, size}) => (
  <div style={{position: 'absolute', left: 0, width: W, top: y - size * 0.72, height: size * 1.44, perspective: 900, fontFamily: TYPE.family, fontWeight: 700, fontSize: size, lineHeight: `${size * 1.44}px`, letterSpacing: '-0.04em', textAlign: 'center', color: COLOR.studioWhite}}>
    {worte.map((w, i) => {
      const rein = an(f, ats[i] + 2, 24);
      const raus = ab(f, (ats[i + 1] ?? out) - 6, 12);
      return rein > 0 && raus < 1 ? <div key={w} style={{position: 'absolute', inset: 0, opacity: rein * (1 - raus), transform: `translateY(${((1 - rein) * 0.7 - raus * 0.7) * size}px) rotateX(${(1 - rein) * -80 + raus * 80}deg)`}}>{w}</div> : null;
    })}
  </div>
);
const HAUS = ['grundstueck', 'tag', 'abend', 'nacht'];
const Haus: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.raum;
  const gross = io(f, T.voll);
  return (
    <AbsoluteFill style={{backgroundColor: SPIEL[0], perspective: 1500}}>
      <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 100%, ${withAlpha(SPIEL[2], 0.75)}, ${withAlpha(SPIEL[2], 0)})`}} />
      {HAUS.map((h, i) => {
        const da = an(f, T.karten[i] - 4, 34);
        // Jede neue Karte schiebt die älteren nach hinten oben.
        const tiefe = T.karten.slice(i + 1).reduce((a, t) => a + an(f, t - 4, 34), 0);
        if (da <= 0) return null;
        const letzte = i === 3;
        const w = letzte ? mix(900, H * 1.34, gross) : 900;
        const hh = letzte ? mix(1000, H, gross) : 1000;
        return (
          <Karte key={h} x={M} y={mix(1130, H / 2, letzte ? gross : 0)} w={w} h={hh} r={48 * (letzte ? 1 - gross : 1)} t={`translateY(${(1 - da) * 1500 - tiefe * 92}px) translateZ(${-tiefe * 190}px) rotateX(${(1 - da) * -38 + tiefe * 2}deg)`} o={tiefe > 2.6 ? Math.max(0, 1 - (tiefe - 2.6) * 3) : 1}>
            <Foto src={`photos/neubau/${h}.jpg`} ort="58% 50%" s={1.02 + 0.1 * ramp(f, T.karten[i], T.karten[i] + 90, 0, 1, EASE.drift)} />
          </Karte>
        );
      })}
      <Versatz>
        <Rad f={f} worte={['Eine Wiese.', 'Morgens.', 'Abends.', 'Nachts.']} ats={T.karten} out={T.voll[0]} y={390} size={156} />
      </Versatz>
    </AbsoluteFill>
  );
};

/* ───── 6. Aus dem Handyfoto wird ein Film ───── */
const Filmteil: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.film;
  const da = an(f, T.foto[0], 34);
  const auf = io(f, T.auf);
  const knips = ramp(f, T.knips - 5, T.knips, 0, 1, EASE.in) - ramp(f, T.knips, T.knips + 12, 0, 1, EASE.out);
  const w = mix(660, W, auf);
  const h = mix(880, H, auf);
  const cx = M;
  const cy = mix(1090, H / 2, auf);
  const ecke = 54;
  const rand = mix(38, -120, auf) - knips * 26;
  const namen = [['milch', 185], ['makro', 156], ['lebt', 156]] as const;
  return (
    <AbsoluteFill style={{backgroundColor: SPIEL[3]}}>
      <AbsoluteFill style={{background: `radial-gradient(100% 60% at 20% 0%, ${withAlpha(COLOR.studioWhite, 0.4)}, ${withAlpha(COLOR.studioWhite, 0)})`}} />
      {f < T.ring ? (
        <>
          <Karte x={cx} y={cy} w={w} h={h} r={40 * (1 - auf)} t={`translate(${(1 - da) * 900}px, ${(1 - da) * -500}px) rotate(${(1 - da) * 38 - 4 * (1 - auf)}deg) scale(${1 - knips * 0.06})`}>
            <Foto src={klip('fahrt', Math.max(0, f - T.auf[0]), 152)} s={1.02 + 0.06 * ramp(f, T.foto[0], T.auf[0], 0, 1, EASE.drift)} />
            <Oben kraft={0.7 * auf} />
          </Karte>
          {auf < 1
            ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => (
                <div key={i} style={{position: 'absolute', left: cx + a * (w / 2 + rand) - ecke / 2, top: cy + b * (h / 2 + rand) - ecke / 2, width: ecke, height: ecke, opacity: an(f, T.foto[1] - 14 + i * 3, 14), transform: `rotate(${i * 90}deg) scale(${1.6 - 0.6 * an(f, T.foto[1] - 14 + i * 3, 20)})`, borderLeft: `7px solid ${COLOR.obsidian}`, borderTop: `7px solid ${COLOR.obsidian}`}} />
              ))
            : null}
        </>
      ) : null}
      {f >= T.baender && f < T.ring + 26
        ? namen.map(([name, n], i) => {
            const rein = an(f, T.baender + i * 6, 26);
            const weg = ab(f, T.ring - 8 + i * 3, 14);
            const seite = i % 2 ? 1 : -1;
            return (
              <div key={name} style={{position: 'absolute', left: 0, top: i * 640, width: W, height: 640, overflow: 'hidden', transform: `translateX(${seite * ((1 - rein) * W - weg * W)}px)`}}>
                <Img src={staticFile(klip(name, 20 + (f - T.baender), n))} style={{position: 'absolute', width: W, height: H, left: 0, top: [-760, -560, -520][i], transform: `scale(1.1) translateX(${seite * (f - T.baender) * -0.7}px)`}} />
              </div>
            );
          })
        : null}
      {f >= T.ring + 4 ? <Ring f={f} /> : null}
      <Versatz>
        <Schub zeilen={['Ein Handyfoto']} starts={[T.foto[0] + 8, T.foto[0] + 14]} zeit={f} out={T.auf[0] - 4} size={124} y={420} farbe={COLOR.obsidian} weight={GEW} />
        <Kante zeilen={['wird zum Film.']} starts={[T.auf[0] + 12]} zeit={f} out={T.baender - 12} size={132} y={420} farbe={COLOR.textOnDark} weight={GEW} />
        <Schub zeilen={['Ohne Drehtag.']} starts={[T.ring + 14, T.ring + 22]} zeit={f} out={T.ende - 12} size={128} y={420} farbe={COLOR.obsidian} weight={700} />
      </Versatz>
    </AbsoluteFill>
  );
};
/** Karussell: neun laufende Clips auf einem Zylinder. */
const Ring: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.film;
  const da = an(f, T.ring + 4, 44);
  const w = 430;
  const radius = 640;
  const dreh = -(f - T.ring) * 1.7 - (1 - da) * 150;
  const bilder = [klip('milch', (f - T.ring) * 0.5 + 60, 185), 'photos/werbevideo-1.jpg', klip('lebt', (f - T.ring) * 0.5 + 30, 156), 'photos/ring/cafe-2.jpg', klip('makro', (f - T.ring) * 0.5, 156), 'photos/cafe-nachher.png', klip('fahrt', (f - T.ring) * 0.5 + 80, 152), 'photos/wohnung-nachher-licht.jpg'];
  return (
    <AbsoluteFill style={{perspective: 1700}}>
      <div style={{position: 'absolute', left: M, top: 1120, transformStyle: 'preserve-3d', transform: `translateZ(-560px) translateY(${(1 - da) * 1400}px) rotateX(-9deg) rotateY(${dreh}deg)`}}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} style={{position: 'absolute', left: -w / 2, top: -382, width: w, height: 764, borderRadius: 34, overflow: 'hidden', transform: `rotateY(${i * 45}deg) translateZ(${radius}px)`}}>
            <Img src={staticFile(bilder[i])} style={voll} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ───── 7. Der Gast: Platte rollt durchs Bild, kommt zurück, Funkringe, Sterne ───── */
const K = {abstand: 10.4, fov: 26, r: 1.9};
const px = H / (2 * Math.tan(((K.fov / 2) * Math.PI) / 180) * K.abstand);
const rollX = (f: number) => ramp(f, G.gast.rollt[0], G.gast.rollt[1], 5, -5, EASE.inOut);
const Buehne: React.FC = () => {
  const f = useCurrentFrame();
  const T = G.gast;
  const roh = useBild('photos/nfc-google.png');
  const tex = useMemo(() => {
    if (!roh) return null;
    const t = roh.clone();
    t.repeat.set(0.965, 0.965);
    t.offset.set(0.0175, 0.0175);
    t.needsUpdate = true;
    return t;
  }, [roh]);
  const erste = f < T.kommt[0];
  const k = an(f, T.kommt[0], 50);
  const leg = io(f, [T.kommt[0] + 30, T.kommt[0] + 72]);
  const druck = ramp(f, T.tipp - 7, T.tipp, 0, 1, EASE.in) - ramp(f, T.tipp, T.tipp + 20, 0, 1, EASE.out);
  const weg = ab(f, T.weg[0], T.weg[1] - T.weg[0]);
  const x = erste ? rollX(f) : 0;
  return (
    <>
      <Farbstudio farben={['#A3C0F2', '#FACBAD', '#A2DBD5']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.2} />
      <group position={[x, erste ? 0 : mix(5.2, 0.1, k) - leg * 1.45 - druck * 0.12, 0]} scale={(erste ? 2.6 : K.r * (1 - 0.16 * leg)) * (1 - weg)} rotation={erste ? [0, 0.3, 0] : [mix(-3.2, 0, k) - leg * 0.82, (1 - k) * 2.4 + 0.08 * Math.sin(f / 22), weg * 3]}>
        <group rotation={[0, 0, erste ? -x / 2.6 : 0]}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <Platte tex={tex} dunkel={false} />
          </group>
          {[0, 1, 2, 3].map((i) => {
            const p = an(f, T.tipp + i * 7, 46);
            return p > 0 && p < 1 ? (
              <mesh key={i} position={[0, 0, 0.2 + p * 0.55]}>
                <ringGeometry args={[0.35 + p * 1.2, 0.375 + p * 1.2, 128]} />
                <meshBasicMaterial color={SPIEL[i % 4]} transparent opacity={(1 - p) * 0.95} side={THREE.DoubleSide} toneMapped={false} />
              </mesh>
            ) : null;
          })}
        </group>
      </group>
      {[0, 1, 2, 3, 4].map((i) => {
        const s = T.sterne + i * 7;
        const p = an(f, s, 38);
        const z = ab(f, T.weg[0] - 4 + i * 2, 18);
        return p > 0 && z < 1 && !erste ? (
          <group key={i} position={[mix(0, (i - 2) * 0.395 - 0.09, p), mix(-1.4, 0.72 - Math.abs(i - 2) * 0.06, p) + Math.sin(p * Math.PI) * 0.5 + 0.04 * Math.sin((f + i * 9) / 11), 1.1 * (1 - z)]} rotation={[0.1 * Math.sin((f + i * 7) / 13), (1 - p) * 7 + 0.25 * Math.sin((f + i * 11) / 17), 0]} scale={0.168 * p * (1 - z)}>
            <Stern3D />
          </group>
        ) : null;
      })}
    </>
  );
};
const Gast: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.gast;
  const kante = f < T.rollt[1] ? Math.min(W, Math.max(0, M + rollX(f) * px)) : 0;
  return (
    <>
      <AbsoluteFill style={{clipPath: `inset(0 0 0 ${kante}px)`, backgroundColor: COLOR.studioWhite}}>
        <Raumlicht loop={240} hoch={0.5 + 0.5 * io(f, [T.kommt[0], T.tipp])} />
        <Versatz>
          <Kante zeilen={['Und dein', 'Gast?']} starts={[T.rollt[0] + 18, T.rollt[0] + 28]} zeit={f} out={T.kommt[0]} size={170} y={760} farbe={COLOR.obsidian} weight={700} />
          <Schub zeilen={['Handy dran.']} starts={[T.kommt[0] + 34, T.kommt[0] + 42]} zeit={f} out={T.sterne - 6} size={140} y={430} farbe={COLOR.obsidian} weight={700} />
          <Kante zeilen={['Direkt zu Google.']} starts={[T.sterne + 8]} zeit={f} out={T.weg[0] + 2} size={116} y={430} farbe={COLOR.obsidian} weight={700} />
        </Versatz>
      </AbsoluteFill>
      <ThreeCanvas width={W} height={H} style={{position: 'absolute', inset: 0}} gl={{antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1}} camera={{fov: K.fov, near: 0.05, far: 80, position: [0, 0, K.abstand]}}>
        <Buehne />
      </ThreeCanvas>
    </>
  );
};

/* ───── 8. Alles fliegt durch einen Tunnel zusammen: Damit man dich sieht. ───── */
const ALLES = ['photos/cafe-nachher.png', 'photos/neubau/abend.jpg', 'photos/werbevideo-1.jpg', 'photos/wohnung-nachher-licht.jpg', 'studio/handy/0730.jpg', 'photos/clip-milch.jpg', 'photos/ring/cafe-2.jpg', 'photos/neubau/nacht.jpg', 'photos/ring/bad.jpg', 'studio/web60/0640.jpg', 'photos/clip-makro.jpg', 'photos/neubau/tag.jpg'];
const Ende: React.FC<{readonly f: number}> = ({f}) => {
  const T = G.ende;
  const flug = io(f, T.flug);
  const raus = ab(f, T.sog[1] - 16, 16);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{backgroundColor: COLOR.obsidian, opacity: io(f, [T.sog[0], T.sog[0] + 26])}} />
      <AbsoluteFill style={{perspective: 900}}>
        {[...ALLES, ...ALLES].map((src, i) => {
          const p = ramp(f, T.sog[0] - 6 + i * 1.5, T.sog[1] + 4 + i * 1.5, 0, 1, EASE.inOut);
          if (p <= 0 || p >= 1 || f >= T.marke) return null;
          const winkel = i * 2.4 + p * 2.6;
          const r = mix(1500, 0, p);
          return (
            <Karte key={i} x={M + Math.cos(winkel) * r} y={H / 2 + Math.sin(winkel) * r * 1.2} w={420} h={560} r={28} t={`translateZ(${mix(300, -1600, p)}px) rotate(${(1 - p) * 70 * (i % 2 ? 1 : -1)}deg)`} o={1 - raus}>
              <Foto src={src} />
            </Karte>
          );
        })}
      </AbsoluteFill>
      {f >= T.marke ? (
        <AbsoluteFill style={{backgroundColor: COLOR.obsidian, filter: `brightness(${1.5 - 0.5 * flug})`}}>
          <Wortfenster wort="FOAV" src={FOTOS[0]} ziel={0.155} zoom={0.1 * (1 - an(f, T.marke, 30)) + 0.018 * ramp(f, T.marke, T.flug[1], 0, 1, EASE.drift) + 0.982 * flug} drift={0.4} hoehe={0.1} />
        </AbsoluteFill>
      ) : null}
      <Versatz>
        <Schub zeilen={['Damit man', 'dich sieht.']} starts={[T.satz, T.satz + 5, T.satz + 16, T.satz + 21]} zeit={f} out={T.marke - 24} size={168} y={KURZ.text.mitte} farbe={COLOR.textOnDark} weight={700} aufFoto glanz={T.satz + 26} />
      </Versatz>
    </AbsoluteFill>
  );
};

export const GrosserFilm: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite, overflow: 'hidden'}}>
      {f < G.wand.weg[0] ? <Hook f={f} /> : null}
      {f >= G.hook.klein[0] && f < G.wand.rein[1] ? (
        <AbsoluteFill style={{backgroundColor: f >= G.wand.weg[0] ? COLOR.obsidian : undefined, visibility: f >= G.wand.weg[0] || f >= 128 ? 'visible' : 'hidden'}}>
          {f >= G.wand.weg[0] ? <Wand f={f} /> : <Versatz><Kante zeilen={['Und online?']} starts={[128]} zeit={f} out={G.wand.satz[1] - 6} size={140} y={400} farbe={COLOR.textOnDark} weight={700} /></Versatz>}
        </AbsoluteFill>
      ) : null}
      {f >= G.linien.von && f < G.linien.auf[1] ? <Rahmen f={f} /> : null}
      {f >= G.linien.auf[1] && f < G.raum.hoch[1] ? (
        <>
          {f >= G.raum.hoch[0] ? <Raeume f={f} /> : null}
          <AbsoluteFill style={{transform: `translateY(${-io(f, G.raum.hoch) * 101}%)`}}><Website f={f} /></AbsoluteFill>
        </>
      ) : null}
      {f >= G.raum.bau && f < G.film.foto[0] + 22 ? <Haus f={f} /> : null}
      {f >= G.raum.hoch[1] && f < G.raum.weg[1] ? (f < G.raum.weg[0] ? <Raeume f={f} /> : <StreifenWeg f={f} />) : null}
      {f >= G.film.von && f < G.gast.rollt[1] ? <AbsoluteFill style={{clipPath: `circle(${io(f, [G.film.von, G.film.von + 26]) * 2250}px at 100% 30%)`}}><Filmteil f={f} /></AbsoluteFill> : null}
      {f >= G.gast.rollt[0] && f < G.gast.weg[1] + 4 ? <Gast f={f} /> : null}
      {f >= G.ende.sog[0] ? <Ende f={f} /> : null}
      <SafeGuides />
    </AbsoluteFill>
  );
};
/** Die Streifen fahren auseinander, dahinter steht schon das Grundstück. */
const StreifenWeg: React.FC<{readonly f: number}> = ({f}) => (
  <AbsoluteFill>
    {STREIFEN.map((i) => (
      <div key={i} style={{position: 'absolute', left: (i * W) / 6, top: 0, width: W / 6 + 1, height: H, overflow: 'hidden', transform: `translateY(${(i % 2 ? 1 : -1) * ab(f, G.raum.weg[0] + (5 - i) * 2, 14) * H * 1.05}px)`}}>
        <Img src={staticFile('photos/cafe-nachher.png')} style={{position: 'absolute', left: (-i * W) / 6, top: 0, width: W, height: H, objectFit: 'cover', transform: 'scale(1.08)'}} />
      </div>
    ))}
  </AbsoluteFill>
);
