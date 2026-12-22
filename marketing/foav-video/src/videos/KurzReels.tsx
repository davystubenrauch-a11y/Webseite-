import {ThreeCanvas} from '@remotion/three';
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {useFontReady} from '../components/font';
import {Grain} from '../components/Grain';
import {SafeGuides} from '../components/SafeGuides';
import {CANVAS, COLOR, EASE, KURZ, REEL, TYPE, withAlpha} from '../tokens/foav-motion-tokens';
import {ramp} from './raum/rampe';
import {Raumlicht} from './reels/klar';
import {WORTPFAD} from './reels/wortpfade';
import {Kante, Schub, wortbreite} from './reels/schrift';
import {Farbstudio, Platte, useBild} from './reels/szene3d';

/** Fünf Kurzvideos, je eins mit einem Bewegungs-Effekt, der sonst in keinem anderen vorkommt. */
const X = KURZ.text.x;
const flach = (t: number) => t;
const Bild: React.FC<{readonly src: string; readonly von: number; readonly bis: number; readonly a?: number; readonly b?: number; readonly ort?: string}> = ({src, von, bis, a = 1.02, b = 1.12, ort = '50% 50%'}) => {
  const f = useCurrentFrame();
  return <Img src={staticFile(src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: ort, transform: `scale(${ramp(f, von, bis, a, b, EASE.drift)})`}} />;
};
/** Dunkelt oben ab, damit Schrift auf Fotos lesbar bleibt. */
export const Oben: React.FC<{readonly kraft?: number}> = ({kraft = 0.62}) => <AbsoluteFill style={{background: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, kraft)} 0%, ${withAlpha(COLOR.obsidian, kraft * 0.8)} 28%, ${withAlpha(COLOR.obsidian, 0)} 58%)`}} />;
export const Versatz: React.FC<{readonly children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{transform: `translateX(${X - CANVAS.width / 2}px)`}}>{children}</AbsoluteFill>;
const Marke: React.FC<{readonly at: number; readonly farbe: string; readonly out: number}> = ({at, farbe, out}) => {
  const zeit = useCurrentFrame();
  return <Kante zeilen={['FOAV']} starts={[at]} zeit={zeit} out={out} size={KURZ.marke.size} y={KURZ.marke.y} farbe={farbe} weight={650} />;
};

/* ───────────── 1. Der Raum in den Buchstaben (Rendering) ───────────── */
const F = KURZ.fenster;
export const Wortfenster: React.FC<{readonly wort: keyof typeof WORTPFAD; readonly src: string; /** Mitte des Buchstabenbalkens, in den hineingefahren wird, in em ab Wortanfang (an Geist 800 gemessen). */ readonly ziel: number; readonly zoom: number; readonly drift: number; readonly hoehe?: number}> = ({wort, src, ziel, zoom, drift, hoehe = 0.36}) => {
  const {breit, d} = WORTPFAD[wort];
  const size = Math.min(F.size, (1000 * 850) / breit);
  const links = X - (breit * size) / 2000;
  const px = links + size * ziel;
  const py = KURZ.text.mitte - size * hoehe + size * 0.36;
  const s = Math.exp(Math.log(F.faktor) * zoom);
  // Der Zielpunkt wandert beim Hineinfahren in die Bildmitte.
  const zx = px + (CANVAS.width / 2 - px) * zoom;
  const zy = py + (CANVAS.height / 2 - py) * zoom;
  const id = `fenster-${wort}`;
  return (
    <>
      <svg width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute'}}>
        <defs>
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            <path d={d} transform={`translate(${zx} ${zy}) scale(${s}) translate(${links - px} ${KURZ.text.mitte + size * 0.36 - py}) scale(${size / 1000})`} />
          </clipPath>
        </defs>
      </svg>
      {/* Img statt <image>: Remotion wartet, bis das Foto geladen ist, sonst fehlt das Wort in einzelnen Bildern. */}
      <AbsoluteFill style={{clipPath: `url(#${id})`}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + 0.1 * drift})`}} />
      </AbsoluteFill>
    </>
  );
};
export const KurzFenster: React.FC = () => {
  const f = useCurrentFrame();
  const drift = ramp(f, F.wort2, F.frames, 0, 1, EASE.drift);
  if (!useFontReady()) return null;
  const rein = ramp(f, F.zoom[0], F.zoom[1], 0, 1, EASE.inOut);
  const raus = 1 - ramp(f, F.zurueck[0], F.zurueck[1], 0, 1, EASE.inOut);
  const leer = 'photos/wohnung-vorher-licht.jpg';
  const voll = 'photos/wohnung-nachher-licht.jpg';
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {f < F.wort1 ? (
        <>
          <Bild src={leer} von={0} bis={F.wort1} />
          <Oben />
          <Versatz><Schub zeilen={['Schöne Wohnung.', 'Keiner ruft an.']} starts={[-14, -10, 34, 40, 46]} zeit={f} out={F.wort1} size={KURZ.text.size} y={KURZ.text.y} farbe={COLOR.textOnDark} weight={KURZ.text.gewicht} aufFoto /></Versatz>
        </>
      ) : f < F.wort2 ? (
        <Wortfenster wort="LEER." src={leer} ziel={0.155} zoom={ramp(f, F.wort1, F.wort2, 0.05, 0, EASE.out)} drift={ramp(f, F.wort1, F.wort2, 0, 1, flach)} />
      ) : f < F.zoom[1] ? (
        <Wortfenster wort="DAHEIM." src={voll} ziel={2.828} zoom={ramp(f, F.wort2, F.wort2 + 30, 0.05, 0, EASE.out) + rein} drift={drift} />
      ) : f < F.zurueck[0] ? (
        <>
          <Bild src={voll} von={F.wort2} bis={F.frames} />
          <Oben kraft={0.5 * ramp(f, F.ruhe - 6, F.ruhe + 20, 0, 1, EASE.out) * (1 - ramp(f, F.zurueck[0] - 20, F.zurueck[0], 0, 1, EASE.in))} />
          <Versatz><Kante zeilen={['Dieselben Wände.', 'Neues Gefühl.']} starts={[F.ruhe, F.ruhe + 46]} zeit={f} out={F.zurueck[0] - 14} size={KURZ.text.size} y={KURZ.text.y} farbe={COLOR.textOnDark} weight={KURZ.text.gewicht} /></Versatz>
        </>
      ) : (
        <Wortfenster wort="FOAV" src={voll} ziel={0.155} zoom={raus} drift={drift} hoehe={0.1} />
      )}
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/* ───────────── 2. Der Strich zieht Bild und Satz heraus (Rendering) ───────────── */
const L = KURZ.strich;
const PAARE = [
  {a: 'photos/cafe-vorher.png', b: 'photos/cafe-nachher.png', ta: ['Du siehst ein', 'altes Café.'], tb: ['Wir sehen', 'das hier.'], ort: '50% 50%'},
  {a: 'photos/wohnung-vorher-licht.jpg', b: 'photos/wohnung-nachher-licht.jpg', ta: ['Du siehst', 'leere Räume.'], tb: ['Wir sehen ein', 'Zuhause.'], ort: '50% 50%'},
  {a: 'photos/neubau/grundstueck.jpg', b: 'photos/neubau/abend.jpg', ta: ['Du siehst', 'nur Wiese.'], tb: ['Wir sehen Abende', 'am Pool.'], ort: '58% 50%'},
] as const;
const Block: React.FC<{readonly zeilen: readonly string[]; readonly farbe: string; readonly y?: number}> = ({zeilen, farbe, y = KURZ.text.y}) => {
  const size = Math.min(KURZ.text.size, ...zeilen.map((z) => (100 * KURZ.text.max) / wortbreite(z, 100, KURZ.text.gewicht)));
  return (
    <div style={{position: 'absolute', left: X - 500, width: 1000, top: y - zeilen.length * size * 0.56, textAlign: 'center', fontFamily: TYPE.family, fontWeight: KURZ.text.gewicht, fontSize: size, lineHeight: `${size * 1.12}px`, letterSpacing: REEL.klar.spur, whiteSpace: 'pre', color: farbe}}>
      {zeilen.map((z) => <div key={z}>{z}</div>)}
    </div>
  );
};
export const KurzStrich: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  if (f >= L.ende) {
    return (
      <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
        <Versatz>
          <Kante zeilen={['Und was', 'siehst du?']} starts={[L.ende, L.ende + 14]} zeit={f} out={L.frames - 14} size={136} y={KURZ.text.mitte} farbe={COLOR.textOnDark} weight={KURZ.text.gewicht} />
          <Marke at={L.ende + 24} farbe={COLOR.textOnDark} out={L.frames - 14} />
        </Versatz>
        <Grain />
      </AbsoluteFill>
    );
  }
  const n = Math.floor(f / L.paar);
  const von = n * L.paar;
  const p = PAARE[n];
  // Der Strich läuft hin und her: jedes Paar aus der Richtung, in der er zuletzt stand.
  const lauf = ramp(f, von + L.start, von + L.start + L.dauer, 0, 1, EASE.inOut);
  const nachRechts = n % 2 === 0;
  const x = (nachRechts ? lauf : 1 - lauf) * (CANVAS.width + 40) - 20;
  const neu = nachRechts ? `inset(0 ${Math.max(0, CANVAS.width - x)}px 0 0)` : `inset(0 0 0 ${Math.max(0, x)}px)`;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      <AbsoluteFill>
        <Bild src={p.a} von={von} bis={von + L.paar} ort={p.ort} />
        <Oben />
        <Block zeilen={p.ta} farbe={COLOR.textOnDark} />
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: neu}}>
        <Bild src={p.b} von={von} bis={von + L.paar} ort={p.ort} />
        <Oben />
        <Block zeilen={p.tb} farbe={COLOR.textOnDark} />
      </AbsoluteFill>
      {lauf > 0 && lauf < 1 ? <div style={{position: 'absolute', left: x - L.breite / 2, top: 0, width: L.breite, height: '100%', backgroundColor: COLOR.studioWhite}} /> : null}
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/* ───────────── 3. Aus dem Buchstaben heraus (Website), mit der Studio-Aufnahme ───────────── */
const R = KURZ.riese;
/** Aufnahme aus dem Blender-Studio (30 Bilder je Sekunde), siehe studio/alles.sh. */
const Film: React.FC<{readonly bild: number}> = ({bild}) => <Img src={staticFile(`studio/web/${String(Math.floor(bild / 2) * 2).padStart(4, '0')}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />;
export const KurzRuhetag: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  const zoom = 1 - ramp(f, R.raus[0], R.raus[1], 0.32, 1, EASE.out);
  const size = 196;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {f < R.website ? (
        <>
          <AbsoluteFill style={{filter: 'saturate(0.55) brightness(0.5)'}}><Bild src="photos/werbevideo-1.jpg" von={0} bis={R.website} a={1.14} b={1.02} /></AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${Math.exp(Math.log(R.faktor) * zoom)})`, transformOrigin: `${X - 150}px ${KURZ.text.mitte + 60}px`}}>
            <div style={{position: 'absolute', left: X - 540, width: 1080, top: KURZ.text.mitte - size, textAlign: 'center', fontFamily: TYPE.family, fontWeight: 750, letterSpacing: REEL.klar.spur, color: COLOR.textOnDark, lineHeight: `${size}px`}}>
              <div style={{fontSize: size * 0.62}}>Du hast</div>
              <div style={{fontSize: size}}>Ruhetag.</div>
            </div>
          </AbsoluteFill>
        </>
      ) : f < R.buch ? (
        <>
          <Film bild={R.film[0] + f - R.website} />
          <Versatz><Schub zeilen={['Deine Website', 'nicht.']} starts={[R.website - 4, R.website + 2, R.website + 24]} zeit={f} out={R.buch - 10} size={KURZ.text.size} y={KURZ.text.y} farbe={COLOR.obsidian} weight={KURZ.text.gewicht} /></Versatz>
        </>
      ) : f < R.ende ? (
        <>
          <Film bild={R.film[1] + f - R.buch} />
          <Versatz><Kante zeilen={['Morgen ist ein', 'Tisch mehr voll.']} starts={[R.buch + 4, R.buch + 24]} zeit={f} out={R.ende - 10} size={KURZ.text.size} y={KURZ.text.y} farbe={COLOR.obsidian} weight={KURZ.text.gewicht} /></Versatz>
        </>
      ) : (
        <Versatz>
          <Schub zeilen={['Sie arbeitet', 'einfach weiter.']} starts={[R.ende, R.ende + 6, R.ende + 24, R.ende + 32]} zeit={f} out={R.frames - 14} size={KURZ.text.size} y={KURZ.text.mitte} farbe={COLOR.textOnDark} weight={KURZ.text.gewicht} aufFoto glanz={R.ende + 50} />
          <Marke at={R.ende + 40} farbe={COLOR.textOnDark} out={R.frames - 14} />
        </Versatz>
      )}
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/* ───────────── 4. Die Platte rollt durchs Bild und wechselt den Satz (NFC) ───────────── */
const P = KURZ.platte;
const SAETZE = [['Dein Gast war', 'begeistert.'], ['Er hat es', 'dir gesagt.'], ['Aber nicht', 'Google.'], ['Einmal Handy', 'dranhalten.']] as const;
const pxJeEinheit = CANVAS.height / (2 * Math.tan(((26 / 2) * Math.PI) / 180) * P.abstand);
/** Ort und Drehung der Platte: drei Läufe hin und her, dann rollt sie zur Mitte und legt sich schräg vor die Kamera. */
const plattenbahn = (f: number) => {
  let x = -P.weit;
  P.laeufe.forEach((at, i) => {
    if (f >= at) x = ramp(f, at, at + P.dauer, i % 2 ? P.weit : -P.weit, i % 2 ? -P.weit : P.weit, EASE.inOut);
  });
  if (f >= P.ankunft) x = ramp(f, P.ankunft, P.ankunft + P.dauer, P.weit, (X - 540) / pxJeEinheit, EASE.out);
  const ab = ramp(f, P.abgang, P.abgang + 44, 0, 1, EASE.in);
  return {x: x - ab * P.weit * 1.2, ruhe: ramp(f, P.ankunft + 26, P.ankunft + P.dauer + 26, 0, 1, EASE.inOut)};
};
const PlattenBuehne: React.FC = () => {
  const f = useCurrentFrame();
  const roh = useBild('photos/nfc-google.png');
  // Knapp innerhalb des ausgeschnittenen Rands lesen, sonst zeigt sich dort eine gezackte Linie.
  const tex = useMemo(() => {
    if (!roh) return null;
    const t = roh.clone();
    t.repeat.set(0.965, 0.965);
    t.offset.set(0.0175, 0.0175);
    t.needsUpdate = true;
    return t;
  }, [roh]);
  const {x, ruhe} = plattenbahn(f);
  const mitte = (X - 540) / pxJeEinheit;
  return (
    <>
      <Farbstudio farben={['#A3C0F2', '#FACBAD', '#A2DBD5']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.2} />
      <group position={[x, P.y - ruhe * 1.3, 0]} scale={P.radius * (1 - ruhe * 0.31)} rotation={[-0.42 * ruhe + 0.02 * Math.sin(f / 40), 0.34 * (1 - ruhe) + (0.16 + 0.1 * Math.sin(f / 46)) * ruhe, 0]}>
        <group rotation={[0, 0, -(x - mitte) / P.radius]}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <Platte tex={tex} dunkel={false} />
          </group>
        </group>
      </group>
    </>
  );
};
export const KurzPlatte: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  const {x} = plattenbahn(f);
  const px = CANVAS.width / 2 + x * pxJeEinheit;
  const teile: React.ReactNode[] = [];
  // Links und rechts der Plattenmitte steht je ein anderer Satz.
  const lauf = P.laeufe.findIndex((at) => f < at + P.dauer);
  if (lauf >= 0) {
    const rechts = lauf % 2 === 0;
    const inLauf = f >= P.laeufe[lauf];
    const grenze = inLauf ? Math.min(CANVAS.width, Math.max(0, px)) : rechts ? 0 : CANVAS.width;
    const links = `inset(0 ${CANVAS.width - grenze}px 0 0)`;
    const recht = `inset(0 0 0 ${grenze}px)`;
    teile.push(<AbsoluteFill key="alt" style={{clipPath: rechts ? recht : links}}><Block zeilen={SAETZE[lauf]} farbe={COLOR.obsidian} y={KURZ.text.mitte} /></AbsoluteFill>);
    if (lauf < 2) teile.push(<AbsoluteFill key="neu" style={{clipPath: rechts ? links : recht}}><Block zeilen={SAETZE[lauf + 1]} farbe={COLOR.obsidian} y={KURZ.text.mitte} /></AbsoluteFill>);
  }
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Raumlicht loop={P.frames} hoch={0.5 - 0.5 * Math.cos((f / P.frames) * Math.PI * 4)} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * Math.sin((f / P.frames) * Math.PI * 6)})`}}>{teile}</AbsoluteFill>
      <ThreeCanvas width={CANVAS.width} height={CANVAS.height} style={{position: 'absolute', inset: 0}} gl={{antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1}} camera={{fov: 26, near: 0.05, far: 80, position: [0, 0, P.abstand]}}>
        <PlattenBuehne />
      </ThreeCanvas>
      <Versatz>
        <Kante zeilen={SAETZE[3]} starts={[P.ankunft + 58, P.ankunft + 72]} zeit={f} out={P.ankunft + 134} size={KURZ.text.size} y={440} farbe={COLOR.obsidian} weight={KURZ.text.gewicht} />
        <Schub zeilen={['So sagt er’s', 'auch Google.']} starts={[P.ankunft + 144]} zeit={f} out={P.abgang} size={KURZ.text.size} y={440} farbe={COLOR.obsidian} weight={KURZ.text.gewicht} />
        <Kante zeilen={['FOAV']} starts={[P.abgang + 42]} zeit={f} out={P.frames - 14} size={190} y={KURZ.text.mitte} farbe={COLOR.obsidian} weight={700} />
      </Versatz>
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/* ───────────── 5. Kartenwand: alle gleich, eine dreht sich um (Website) ───────────── */
const W = KURZ.wand;
const ALT = ['alt1', 'alt2', 'alt3'] as const;
export const KurzWand: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFontReady()) return null;
  const k = W.karte;
  const fahrt = ramp(f, W.fahrt[0], W.fahrt[1], 0, 1, EASE.inOut);
  const dreh = ramp(f, W.dreh[0], W.dreh[1], 0, 1, EASE.inOut);
  const voll = ramp(f, W.voll[0], W.voll[1], 0, 1, EASE.inOut);
  const lauf = ramp(f, 0, W.fahrt[1], 0, 1, flach) * 520;
  const schritt = k.h + k.abstand;
  if (f >= W.ende) {
    return (
      <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
        <Raumlicht loop={W.frames} hoch={0.6} />
        <Versatz>
          <Kante zeilen={['Die hier merkt', 'man sich.']} starts={[W.ende, W.ende + 14]} zeit={f} out={W.frames - 14} size={KURZ.text.size} y={KURZ.text.mitte} farbe={COLOR.obsidian} weight={KURZ.text.gewicht} />
          <Marke at={W.ende + 22} farbe={COLOR.obsidian} out={W.frames - 14} />
        </Versatz>
        <Grain />
      </AbsoluteFill>
    );
  }
  // Die mittlere Karte löst sich aus der Wand und dreht sich um: hinten läuft die neue Seite.
  const mass = 1 + 1.15 * fahrt + 0.2 * voll;
  const kw = k.w * mass;
  const kh = k.h * mass;
  const wandAus = ramp(f, W.voll[0], W.voll[1], 0, 1, EASE.in);
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Raumlicht loop={W.frames} hoch={0.6} />
      <AbsoluteFill style={{backgroundColor: COLOR.obsidian, opacity: 1 - voll}} />
      <AbsoluteFill style={{perspective: 1800}}>
      <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateX(${24 * (1 - fahrt)}deg) rotateZ(${-14 * (1 - fahrt)}deg) scale(${1.12 + 1.0 * fahrt})`, opacity: 1 - wandAus, filter: `grayscale(${0.55 + 0.45 * fahrt}) brightness(${0.62 - 0.38 * fahrt}) blur(${fahrt * 5}px)`}}>
        {[-2, -1, 0, 1, 2].map((s) => (
          <div key={s} style={{position: 'absolute', left: CANVAS.width / 2 + s * (k.w + k.abstand) - k.w / 2, top: CANVAS.height / 2 - k.h / 2, transform: `translateY(${s % 2 ? -(lauf % schritt) : lauf % schritt}px)`}}>
            {[-3, -2, -1, 0, 1, 2, 3].map((r) => {
              const nr = (((r + Math.floor(lauf / schritt) * (s % 2 ? 1 : -1) + s + 30) % 3) + 3) % 3;
              return <Img key={r} src={staticFile(`screens/kurz/${ALT[nr]}.jpg`)} style={{position: 'absolute', top: r * schritt, width: k.w, height: k.h, borderRadius: 26}} />;
            })}
          </div>
        ))}
      </AbsoluteFill>
      <Oben kraft={0.75 * (1 - fahrt)} />
      {f >= W.fahrt[0] ? (
        <div style={{position: 'absolute', left: (CANVAS.width - kw) / 2, top: (CANVAS.height - kh) / 2 - 40 * voll, width: kw, height: kh, transformStyle: 'preserve-3d', transform: `rotateY(${dreh * 180}deg)`, opacity: ramp(f, W.fahrt[0], W.fahrt[0] + 10, 0, 1, EASE.out)}}>
          <Img src={staticFile('screens/kurz/alt1.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', borderRadius: 26 * mass, backfaceVisibility: 'hidden'}} />
          <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 26 * mass, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden'}}>
            <Img src={staticFile(`studio/handy/${String(700 + Math.floor((Math.max(0, f - W.dreh[0]) * W.tempo) / 2) * 2).padStart(4, '0')}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        </div>
      ) : null}
      </AbsoluteFill>
      <Versatz>
        <Schub zeilen={['Welche davon', 'ist deine?']} starts={[-16, -12, W.frage + 24, W.frage + 30]} zeit={f} out={W.eben - 14} size={136} y={KURZ.text.y} farbe={COLOR.textOnDark} weight={KURZ.text.gewicht} aufFoto />
        <Kante zeilen={['Eben.']} starts={[W.eben]} zeit={f} out={W.fahrt[0] - 6} size={210} y={KURZ.text.y} farbe={COLOR.textOnDark} weight={700} />
      </Versatz>
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};
