import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useFontReady} from '../components/font';
import {SafeGuides} from '../components/SafeGuides';
import {CANVAS, COLOR, EASE, MOTION, MWEB, SPIEL, TYPE, withAlpha} from '../tokens/foav-motion-tokens';
import {Fokus, Foto, Leuchtrand, Riese, Tippen, Verlauf, Zeiger, ab, an, bahn, drift, farbe, glas, io, mix, nr} from './motion/bausteine';
import {SEITE, SEITEN} from './motion/webseiten';
import {ramp} from './raum/rampe';

/** Motion-Reihe 1: Website. Suche → nicht gefunden → Seite baut sich auf → jede sieht anders aus → jedes Gerät → Reservierung → Laden. Online. */
const {width: W, height: H} = CANVAS;
const T = MWEB;
const M = W / 2;
const D = COLOR.obsidian;
const L = COLOR.studioWhite;
const [TEAL, BLAU, HIMMEL, APRIKOSE] = SPIEL;
const LEUCHT = [BLAU, HIMMEL, L, APRIKOSE, BLAU];
const schrift: React.CSSProperties = {fontFamily: TYPE.family, letterSpacing: '-0.03em'};

const Lupe: React.FC<{readonly s: number; readonly c: string}> = ({s, c}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round"><circle cx={10.5} cy={10.5} r={6.5} /><path d="M15.5 15.5 L21 21" /></svg>
);
const Pfeil: React.FC<{readonly s: number; readonly c: string}> = ({s, c}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19 V5 M6 11 L12 5 L18 11" /></svg>
);

/* 1. Suchfeld aus Glas auf fließenden Farben */
const FRAGE = 'Café in der Nähe';
const Suche: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.suche;
  const weg = io(f, S.weg);
  const n = Math.max(0, Math.min(FRAGE.length, Math.floor(ramp(f, S.tippen[0], S.tippen[1], 0, 1, (t) => t) * FRAGE.length)));
  const druck = ramp(f, S.klick - 4, S.klick, 0, 1, EASE.in) - ramp(f, S.klick, S.klick + 18, 0, 1, EASE.out);
  const [zx, zy] = bahn([1010, 1620], [890, 1002], io(f, S.zeiger), 0.2);
  return (
    <AbsoluteFill style={{perspective: 1600}}>
      <Fokus f={f} at={-24} out={S.klick + 2} zeilen={['Gäste suchen', 'dich gerade.']} stufe={3} size={150} y={560} farbe={D} weight={700} />
      <div style={{position: 'absolute', left: M - 450, top: 900, width: 900, height: 172, transform: `translateZ(${weg * 900}px) rotateX(${weg * -38}deg) scale(${1 - 0.02 * druck})`, opacity: 1 - ab(f, S.weg[0] + 6, 20)}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 90, ...glas()}} />
        <Leuchtrand id="such" w={900} h={172} r={85} zug={1} lauf={f / 90} farben={LEUCHT} dick={3.5} />
        <div style={{...schrift, position: 'absolute', left: 52, top: 0, height: 172, display: 'flex', alignItems: 'center', gap: 28, fontSize: 60, fontWeight: 500, color: D, whiteSpace: 'pre'}}>
          <Lupe s={58} c={COLOR.mutedGray} />
          <span>{FRAGE.slice(0, n)}<span style={{display: 'inline-block', width: 5, height: 64, marginLeft: 6, verticalAlign: '-10px', borderRadius: 4, backgroundColor: BLAU, opacity: n < FRAGE.length || Math.floor(f / 18) % 2 ? 1 : 0}} /></span>
        </div>
        <div style={{position: 'absolute', right: 22, top: 22, width: 128, height: 128, borderRadius: 64, backgroundColor: farbe(an(f, 40, 24), [COLOR.mutedGray, BLAU]), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.14 * druck})`}}><Pfeil s={62} c={L} /></div>
      </div>
      <Zeiger f={f} x={zx} y={zy} klicks={[S.klick]} o={an(f, S.zeiger[0], 12) * (1 - ab(f, S.weg[0], 12))} />
    </AbsoluteFill>
  );
};

/* 2. Die Treffer kippen in den Raum, die Kamera fährt an den eigenen Laden: nichts da */
const Treffer: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.treffer;
  const zoom = io(f, S.zoom);
  const weg = ab(f, S.weg[0], 26);
  return (
    <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 40%'}}>
      <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `translate3d(0, ${mix(0, -30, zoom)}px, ${mix(-420, 0, zoom) + weg * 700}px) rotateX(${mix(46, 0, zoom)}deg) rotateZ(${mix(-14, 0, zoom)}deg)`, opacity: 1 - weg}}>
        {[-3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
          const da = an(f, S.von + 4 + (i + 3) * 5, 40);
          const meins = i === 0;
          const fern = meins ? 0 : zoom;
          const y = H / 2 + 60 + i * mix(250, 330, zoom) - (f - S.von) * 0.5 * (1 - zoom);
          return (
            <div key={i} style={{position: 'absolute', left: M - 430, top: y - 100, width: 860, height: 206, borderRadius: 44, ...schrift, ...glas(), boxShadow: `0 30px 70px ${MOTION.schatten}`, backgroundColor: withAlpha(L, meins ? 0.94 : 0.7), backdropFilter: undefined, opacity: da * (1 - 0.75 * fern), filter: fern > 0.02 ? `blur(${fern * 12}px)` : undefined, transform: `translateY(${(1 - da) * 900}px) translateZ(${meins ? zoom * 120 : 0}px)`}}>
              <div style={{position: 'absolute', left: 30, top: 30, width: 146, height: 146, borderRadius: 30, overflow: 'hidden', backgroundColor: withAlpha(COLOR.mutedGray, 0.22)}}>
                {meins ? null : <Foto src={['photos/cafe-nachher.png', 'photos/ring/cafe-2.jpg', 'photos/clip-milch.jpg', 'photos/werbevideo-1.jpg'][(i + 3) % 4]} />}
              </div>
              {meins ? (
                <div style={{position: 'absolute', left: 214, top: 42, fontSize: 60, fontWeight: 650, color: D}}>Dein Laden<div style={{fontSize: 42, fontWeight: 500, color: COLOR.mutedGray, marginTop: 4}}>Keine Website</div></div>
              ) : (
                <>
                  <div style={{position: 'absolute', left: 214, top: 54, width: 380 + ((i + 5) * 47) % 120, height: 34, borderRadius: 17, backgroundColor: withAlpha(D, 0.8)}} />
                  <div style={{position: 'absolute', left: 214, top: 112, width: 260, height: 26, borderRadius: 13, backgroundColor: withAlpha(COLOR.mutedGray, 0.4)}} />
                  <div style={{position: 'absolute', right: 34, top: 66, width: 150, height: 74, borderRadius: 37, backgroundColor: BLAU}} />
                </>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
      <Fokus f={f} at={S.nichts} out={S.weg[0] - 2} zeilen={['Und finden', 'nichts.']} size={180} y={500} farbe={D} weight={700} />
    </AbsoluteFill>
  );
};

/* 3. Wörter im Takt, dann ein Riesenwort */
const Worte: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.worte;
  return (
    <>
      <Fokus f={f} at={S.a} out={S.b - 8} zeilen={['Zeit für']} stufe={6} size={210} y={760} farbe={L} weight={650} />
      <Fokus f={f} at={S.b} out={S.riesig[0] + 2} zeilen={['deine']} size={280} y={760} farbe={L} verlauf={[L, HIMMEL, APRIKOSE, L]} weight={700} />
      <Riese f={f} wort="Website" at={S.riesig[0]} bis={S.riesig[1]} size={920} y={930} verlauf={[L, HIMMEL, BLAU, APRIKOSE, L]} />
    </>
  );
};

/* 4. Das Fenster zeichnet sich, wird Stück für Stück zur Website, kippt in den Raum und wird überflogen */
const F = {w: 920, h: 1040, y: 1130} as const;
const GRUND = [L, SPIEL[3], MOTION.wald] as const;
const SCHR = [D, D, MOTION.papier] as const;
const Fenster: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.bau;
  const zug = io(f, S.linie);
  const fuell = io(f, [S.linie[1] - 14, S.linie[1] + 6]);
  const stufe = io(f, [S.farben[1] - 4, S.farben[1] + 14]) + io(f, [S.farben[2] - 4, S.farben[2] + 14]);
  const grund = farbe(stufe, GRUND);
  const auf = farbe(stufe, SCHR);
  const serif = f >= S.schrift;
  const bild = io(f, S.bild);
  const kipp = io(f, S.kipp);
  const flug = ramp(f, S.flug[0], S.flug[1], 0, 1, EASE.inOut);
  const [bx, by] = bahn([1240, 700], [470, 420], bild, -0.16);
  const titel = 'Frisch gebacken.\nJeden Morgen.';
  const n = Math.floor(ramp(f, S.titel, S.titel + 58, 0, titel.length, (t) => t));
  const fass = an(f, S.schrift, 20);
  const [zx, zy] =
    f < S.bild[1] + 14 ? [bx + 20, by + 40] : f < S.farben[1] - 10 ? bahn([490, 460], [706, 74], io(f, [S.bild[1] + 14, S.farben[0]]), 0.2) : f < S.farben[2] - 14 ? bahn([706, 74], [776, 74], io(f, [S.farben[1] - 10, S.farben[1]]), 0) : f < S.schrift - 24 ? bahn([776, 74], [846, 74], io(f, [S.farben[2] - 14, S.farben[2]]), 0) : bahn([846, 74], [330, 790], io(f, [S.schrift - 24, S.schrift]), 0.2);
  return (
    <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '50% 45%'}}>
      <div
        style={{
          position: 'absolute', left: M - F.w / 2, top: F.y - F.h / 2, width: F.w, height: F.h, transformStyle: 'preserve-3d',
          transform: `translate3d(${mix(mix(0, -60, kipp), -260, flug)}px, ${mix(mix(0, -190, kipp), 60, flug)}px, ${mix(mix(-60 * (1 - an(f, S.von, 60)), 60, kipp), 1180, flug)}px) rotateX(${kipp * 50 - flug * 14}deg) rotateZ(${kipp * -26 + flug * 16}deg)`,
        }}
      >
        <div style={{position: 'absolute', inset: 0, borderRadius: 44, overflow: 'hidden', backgroundColor: grund, opacity: fuell, boxShadow: `0 60px 140px ${withAlpha(D, 0.55)}`}}>
          <div style={{...schrift, position: 'absolute', left: 0, right: 0, top: 0, height: 146, display: 'flex', alignItems: 'center', padding: '0 46px', fontSize: 44, fontWeight: 650, color: auf, opacity: an(f, S.leiste, 24), transform: `translateY(${(1 - an(f, S.leiste, 34)) * -80}px)`}}>Dein Laden</div>
          {/* Foto wird hereingezogen */}
          <div style={{position: 'absolute', left: bx - 420, top: by - 250, width: 840, height: 500, borderRadius: 32, overflow: 'hidden', transform: `rotate(${(1 - bild) * 12}deg) scale(${mix(0.6, 1, bild)})`, opacity: an(f, S.bild[0], 8)}}><Foto src="photos/cafe-nachher.png" ort="50% 66%" s={1.04 + 0.14 * drift(f, S.bild[0], S.flug[1])} /></div>
          <div style={{position: 'absolute', left: 48, top: 694, color: auf, fontFamily: serif ? 'Instrument Serif' : TYPE.family, fontWeight: serif ? 400 : 700, fontSize: serif ? mix(104, 116, fass) : 104, lineHeight: 1.02, letterSpacing: serif ? '-0.03em' : '-0.05em', whiteSpace: 'pre', transformOrigin: '0 50%', transform: serif ? `scale(${0.94 + 0.06 * fass})` : undefined}}>
            {titel.slice(0, n)}{n < titel.length && f > S.titel ? <span style={{display: 'inline-block', width: 7, height: 84, verticalAlign: '-8px', backgroundColor: BLAU}} /> : null}
          </div>
        </div>
        <Leuchtrand id="fenster" w={F.w} h={F.h} r={44} zug={zug} lauf={f / 100} farben={LEUCHT} dick={mix(5, 2.5, fuell)} />
        {/* Farbwahl schwebt als Glasknopf über dem Fenster */}
        <div style={{position: 'absolute', left: 664, top: 28, width: 226, height: 92, borderRadius: 46, ...glas(), transform: `translateZ(${40 + kipp * 90}px) scale(${an(f, S.leiste + 18, 30)})`}}>
          {[L, SPIEL[3], MOTION.wald].map((c, i) => {
            const w = [1 - Math.min(1, stufe), 1 - Math.abs(stufe - 1), Math.max(0, stufe - 1)][i];
            return <div key={i} style={{position: 'absolute', left: 18 + i * 70, top: 21, width: 50, height: 50, borderRadius: 25, backgroundColor: c, boxShadow: `0 0 0 ${mix(1.5, 6, w)}px ${withAlpha(D, mix(0.25, 1, w))}`}} />;
          })}
        </div>
        {/* Knopf hebt sich von der Seite ab */}
        <div style={{...schrift, position: 'absolute', left: 520, top: 938, width: 352, height: 92, borderRadius: 50, backgroundColor: BLAU, color: L, fontSize: 38, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateZ(${20 + kipp * 120}px) scale(${an(f, S.titel + 60, 34)})`, boxShadow: `0 ${20 + kipp * 40}px ${40 + kipp * 40}px ${withAlpha(D, 0.35)}`}}>Tisch reservieren</div>
        {/* Auswahlrahmen wie im Gestaltungsprogramm */}
        {f < S.farben[0] || (f > S.schrift - 6 && f < S.kipp[0]) ? (() => {
          const text = f > S.schrift - 6;
          const r = text ? {l: 34, t: 690, w: 690, h: 246} : {l: bx - 420, t: by - 250, w: 840, h: 500};
          const o = text ? an(f, S.schrift - 4, 10) : an(f, S.bild[0] + 6, 10) * (1 - ab(f, S.farben[0] - 12, 10));
          return <div style={{position: 'absolute', left: r.l, top: r.t, width: r.w, height: r.h, border: `4px solid ${BLAU}`, borderRadius: 6, opacity: o, transform: text ? undefined : `rotate(${(1 - bild) * 12}deg) scale(${mix(0.6, 1, bild)})`}}>{[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => <div key={i} style={{position: 'absolute', left: `calc(${a * 100}% - 13px)`, top: `calc(${b * 100}% - 13px)`, width: 22, height: 22, backgroundColor: L, border: `4px solid ${BLAU}`}} />)}</div>;
        })() : null}
        {f > S.bild[0] && f < S.kipp[0] + 14 ? <Zeiger f={f} x={zx} y={zy} klicks={[S.bild[1], S.farben[1], S.farben[2], S.schrift]} o={1 - ab(f, S.kipp[0], 14)} /> : null}
      </div>
      <Fokus f={f} at={S.bild[0] - 6} out={S.farben[0] - 14} zeilen={['Deine Bilder.']} size={138} y={430} farbe={L} weight={650} />
      <Fokus f={f} at={S.farben[0]} out={S.schrift - 26} zeilen={['Deine Farben.']} size={138} y={430} farbe={L} verlauf={[L, APRIKOSE, TEAL, L]} weight={650} />
      <Tippen f={f} at={S.schrift - 12} out={S.kipp[1] + 2} text="Deine Handschrift." tempo={2.4} size={128} y={430} farbe={L} weight={650} />
    </AbsoluteFill>
  );
};

/* 5. Acht verschiedene Seiten kreisen im Raum */
const Kreis: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.kreis;
  const sog = ramp(f, S.sog[0], S.sog[1], 0, 1, EASE.in);
  const dreh = drift(f, S.drehen[0], S.drehen[1]) * 250 + (1 - an(f, S.von, 70)) * -120;
  const b = 620;
  const s = b / SEITE.w;
  const karten = SEITEN.map((Seite, i) => {
    const w = ((i * 45 + dreh) * Math.PI) / 180;
    return {Seite, i, x: Math.sin(w), z: Math.cos(w), w};
  }).sort((a, c) => a.z - c.z);
  const teil = (vorn: boolean) => (
    <AbsoluteFill style={{perspective: 1500}}>
      {karten.filter((k) => k.z > 0.15 === vorn).map(({Seite, i, x, z}) => {
        const da = an(f, S.von + i * 4, 44);
        const r = mix(1500, 660, da) * (1 - sog);
        const hoehe = (i % 2 ? 1 : -1) * mix(390, 505, da) * (1 - sog) + x * 40;
        return (
          <div key={i} style={{position: 'absolute', left: M - b / 2, top: H / 2 + 20 - (SEITE.h * s) / 2, width: b, height: SEITE.h * s, borderRadius: 26, overflow: 'hidden', transform: `translate3d(${x * r}px, ${hoehe}px, ${z * 420 - 420 - sog * 900}px) rotateY(${x * 34}deg) rotateZ(${x * (i % 2 ? 5 : -5)}deg)`, opacity: da * (1 - ab(f, S.sog[1] - 12, 12)), filter: z < 0.1 ? `blur(${(0.1 - z) * 4}px) brightness(${0.85 + z * 0.15})` : undefined, boxShadow: `0 50px 110px ${MOTION.schatten}`}}>
            <div style={{transform: `scale(${s})`, transformOrigin: '0 0'}}><Seite /></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
  return (
    <>
      {teil(false)}
      <Fokus f={f} at={S.satz} out={S.sog[0] - 6} zeilen={['Keine sieht aus', 'wie die andere.']} size={150} y={980} farbe={D} weight={700} max={820} />
      {teil(true)}
    </>
  );
};

/* 6. Echte Geräte: Laptop klappt auf, Handy reserviert (Blender) */
const studio = (n: number) => `studio/web60/${nr(Math.floor(n))}.jpg`;
const Geraete: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.geraete;
  const erst = f < S.handy;
  const start = erst ? S.laptop : S.handy;
  const s = 1.02 + 0.05 * drift(f, start, start + 90) + 0.16 * (1 - an(f, start, 28));
  return (
    <AbsoluteFill style={{backgroundColor: L}}>
      <Foto src={erst ? studio(574 + (f - S.laptop)) : studio(706 + Math.min(85, f - S.handy))} s={s} />
      <Fokus f={f} at={S.laptop + 8} out={S.handy - 14} zeilen={['Am Laptop.']} size={150} y={430} farbe={D} weight={650} />
      <Fokus f={f} at={S.handy + 4} out={S.ende - 16} zeilen={['Unterwegs.']} size={150} y={430} farbe={D} weight={650} />
    </AbsoluteFill>
  );
};

/* 7. Eine Pille öffnet sich, Meldungen stapeln sich aus Glas */
const MELDUNG = [['Tisch für zwei', 'Heute, 19:00'], ['Neue Anfrage', 'Geburtstag, 12 Personen'], ['Anruf von der Website', 'Vor einer Minute']] as const;
const Pille: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.pille;
  const auf = io(f, S.auf);
  const weg = io(f, S.weg);
  const w = mix(mix(210, 880, auf), 250, weg);
  const h = mix(mix(74, 250, auf), 250, weg);
  const mitte = mix(960, 960, auf);
  return (
    <AbsoluteFill style={{perspective: 1500}}>
     <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateY(${(1 - weg) * mix(16, -14, drift(f, S.von, S.weg[1]))}deg) rotateX(${(1 - weg) * mix(-6, 9, drift(f, S.von, S.weg[1]))}deg) scale(${mix(0.94, 1.03, drift(f, S.von, S.weg[0]))})`}}>
      {MELDUNG.map(([a, b], i) => {
        if (i === 0) return null;
        const da = an(f, S.stapel[i - 1], 38);
        return da > 0 ? (
          <div key={a} style={{...schrift, position: 'absolute', left: M - 440, top: mitte + 20 + i * 220 - 95, width: 880, height: 190, borderRadius: 56, ...glas(true), color: L, opacity: Math.min(1, da * 1.5) * (1 - weg), transform: `translateY(${(1 - da) * -260 - weg * 260 * i}px) translateZ(${(1 - da) * -300}px) rotateX(${(1 - da) * 50}deg)`}}>
            <div style={{position: 'absolute', left: 40, top: 40, width: 110, height: 110, borderRadius: 32, backgroundImage: `linear-gradient(135deg, ${i === 1 ? APRIKOSE : TEAL}, ${BLAU})`}} />
            <div style={{position: 'absolute', left: 190, top: 38, fontSize: 48, fontWeight: 650}}>{a}<div style={{fontSize: 38, fontWeight: 450, opacity: 0.75, marginTop: 6}}>{b}</div></div>
          </div>
        ) : null;
      })}
      <div style={{position: 'absolute', left: M - w / 2, top: mitte - h / 2 - 40 + weg * 40, width: w, height: h, borderRadius: mix(mix(37, 74, auf), 125, weg), overflow: 'hidden', backgroundColor: D, boxShadow: `0 50px 110px ${withAlpha(D, 0.45)}`, transform: `scale(${an(f, S.von + 2, 30)})`, ...schrift, color: L}}>
        <div style={{position: 'absolute', left: 44, top: 53, width: 144, height: 144, borderRadius: 42, overflow: 'hidden', opacity: an(f, S.auf[0] + 12, 24) * (1 - weg), transform: `scale(${0.5 + 0.5 * an(f, S.auf[0] + 12, 34)})`}}><Foto src="photos/cafe-nachher.png" /></div>
        <div style={{position: 'absolute', left: 226, top: 62, width: 480, fontSize: 56, fontWeight: 650, whiteSpace: 'nowrap', opacity: an(f, S.auf[0] + 16, 24) * (1 - weg), transform: `translateX(${(1 - an(f, S.auf[0] + 16, 34)) * 80}px)`}}>{MELDUNG[0][0]}<div style={{fontSize: 42, fontWeight: 450, opacity: 0.7, marginTop: 4}}>{MELDUNG[0][1]}</div></div>
        <svg width={110} height={110} viewBox="0 0 24 24" style={{position: 'absolute', right: 42, top: 70, opacity: 1 - weg}}>
          <circle cx={12} cy={12} r={11 * an(f, S.auf[1] - 4, 26)} fill={TEAL} />
          <path d="M7 12.4 L10.6 16 L17.2 8.8" fill="none" stroke={L} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${an(f, S.auf[1] + 6, 24)} 2`} opacity={f > S.auf[1] + 6 ? 1 : 0} />
        </svg>
      </div>
     </AbsoluteFill>
      <Fokus f={f} at={S.satz} out={S.weg[0] - 4} zeilen={['Auch wenn du', 'geschlossen hast.']} size={132} y={520} farbe={L} weight={700} />
    </AbsoluteFill>
  );
};

/* 8. Die Pille wird zum Ring, drei Wörter im Takt */
const RINGWORT = ['Schnell.', 'Klar.', 'Deins.'];
const Ringe: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.ringe;
  const k = S.worte.filter((a) => f >= a).length - 1;
  const da = an(f, S.von, 40);
  const weg = ramp(f, S.weg[0], S.weg[1], 0, 1, EASE.in);
  return (
    <AbsoluteFill>
      {[0, 1, 2, 3].map((i) => {
        const puls = S.worte.reduce((a, w) => a + ramp(f, w - 6, w, 0, 1, EASE.in) - ramp(f, w, w + 34, 0, 1, EASE.out), 0);
        const r = (125 + i * 118 * da + puls * 34) * (1 + weg * 3.4);
        const u = 2 * Math.PI * r;
        const teil = i === 0 ? 1 : 0.3 + 0.45 * ((Math.sin(f / 34 + i * 1.7) + 1) / 2);
        return (
          <svg key={i} width={W} height={H} style={{position: 'absolute', transform: `rotate(${(i % 2 ? -1 : 1) * f * (1.5 + i * 0.5)}deg)`}}>
            <circle cx={M} cy={H / 2} r={r} fill={i === 0 ? D : 'none'} stroke={[BLAU, TEAL, APRIKOSE, HIMMEL][i]} strokeWidth={i === 0 ? 14 : 26 - i * 3} strokeLinecap="round" strokeDasharray={`${u * teil * (i === 0 ? 1 : da)} ${u}`} />
          </svg>
        );
      })}
      {RINGWORT.map((w, i) => <Fokus key={w} f={f} at={S.worte[i]} out={i < 2 ? S.worte[i + 1] - 12 : S.weg[0] - 2} zeilen={[w]} size={[210, 250, 280][i]} y={430} farbe={L} verlauf={k === 2 ? [L, APRIKOSE, HIMMEL, L] : undefined} weight={750} />)}
    </AbsoluteFill>
  );
};

/* 9. Schluss, dann zurück ins Suchfeld */
const Ende: React.FC<{readonly f: number}> = ({f}) => {
  const S = T.ende;
  const z = io(f, S.zurueck);
  return (
    <AbsoluteFill>
      <Fokus f={f} at={S.satz} out={S.marke - 14} zeilen={['Dein Laden.']} size={200} y={700} farbe={D} weight={700} />
      <Tippen f={f} at={S.satz + 26} out={S.marke - 12} text="Online." tempo={4} size={230} y={930} farbe={BLAU} weight={750} />
      <Fokus f={f} at={S.marke} out={S.zurueck[0] - 8} zeilen={['FOAV']} size={250} y={860} farbe={D} verlauf={[D, BLAU, APRIKOSE, D]} weight={750} />
      {z > 0 ? <AbsoluteFill style={{opacity: z}}><Verlauf f={f - T.frames} farben={HELL} grund={L} kraft={0.75} /></AbsoluteFill> : null}
      {f >= S.zurueck[0] ? <AbsoluteFill style={{transform: `translateY(${(1 - an(f, S.zurueck[0] + 2, 44)) * 1100}px)`}}><Suche f={f - T.frames} /></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
const HELL = [HIMMEL, APRIKOSE, L, HIMMEL];
const NACHT = [BLAU, TEAL, BLAU, APRIKOSE];

export const MotionWebsite: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  // Der dunkle Raum schiebt sich als runde Fläche über die helle Szene und gibt sie so wieder frei.
  const dunkel = f >= T.worte.von - 26 && f < T.kreis.von + 26;
  const abends = f >= T.pille.von - 4 && f < T.ende.von + 30;
  return (
    <AbsoluteFill style={{backgroundColor: L, overflow: 'hidden'}}>
      {f < T.worte.von + 4 ? <><Verlauf f={f} farben={HELL} grund={L} kraft={0.75} />{f < T.suche.weg[1] ? <Suche f={f} /> : null}{f >= T.treffer.von ? <Treffer f={f} /> : null}</> : null}
      {f >= T.kreis.von - 30 && f < T.geraete.laptop + 14 ? <><Verlauf f={f} farben={[APRIKOSE, HIMMEL, L]} grund={L} kraft={0.7} takt={2} />{f >= T.kreis.von ? <Kreis f={f} /> : null}</> : null}
      {dunkel ? (
        <AbsoluteFill style={{clipPath: f < T.worte.von + 4 ? `circle(${io(f, [T.worte.von - 26, T.worte.von + 4]) * 1250}px at 50% 45%)` : `circle(${(1 - io(f, [T.kreis.von - 6, T.kreis.von + 24])) * 1250}px at 50% 50%)`}}>
          <Verlauf f={f} farben={NACHT} grund={D} kraft={0.62} takt={1} />
          {f < T.worte.riesig[1] ? <Worte f={f} /> : null}
          {f >= T.bau.von ? <Fenster f={f} /> : null}
        </AbsoluteFill>
      ) : null}
      {f >= T.geraete.laptop && f < T.geraete.ende + 26 ? <AbsoluteFill style={{clipPath: `circle(${io(f, [T.geraete.laptop, T.geraete.laptop + 24]) * 1250}px at 50% 50%)`}}><Geraete f={f} /></AbsoluteFill> : null}
      {f >= T.ende.von ? <><Verlauf f={f} farben={[APRIKOSE, L, HIMMEL, L]} grund={L} kraft={0.6} takt={4} /><Ende f={f} /></> : null}
      {abends ? (
        <AbsoluteFill style={{clipPath: f < T.ende.von - 10 ? `circle(${io(f, [T.pille.von - 4, T.pille.von + 24]) * 1250}px at 50% 48%)` : `circle(${(1 - io(f, [T.ende.von - 8, T.ende.von + 22])) * 1250}px at 50% 50%)`}}>
          <Verlauf f={f} farben={[BLAU, APRIKOSE, TEAL, BLAU]} grund={D} kraft={0.7} takt={3} />
          {f < T.pille.weg[1] + 2 ? <Pille f={f} /> : null}
          {f >= T.ringe.von ? <Ringe f={f} /> : null}
        </AbsoluteFill>
      ) : null}
      <SafeGuides />
    </AbsoluteFill>
  );
};
