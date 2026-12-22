import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../components/Grain';
import {Phone3D, phoneSize} from '../components/Phone3D';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {COLOR, EASE, REEL, TYPE, springIn, withAlpha} from '../tokens/foav-motion-tokens';
import {Smear} from './film2/basis';
import {BewertungsScreen} from './motionfilm/screens';
import {Blitz, Staub} from './raum/Effekte';
import {ramp} from './raum/rampe';
import {Flut, Grund, Splitter, Stern, Streifen, Welle, Wort, stoss} from './reels/bewegung';
import {Kleinzeile, Kreisblende, Oberlicht, Platte, Titel} from './reels/teile';

/**
 * Fassung 2: eine durchgehende Fahrt ohne Pause.
 * Café → zerfällt in Kacheln → Flug durch fünf Schritte → Wirbel → Implosion → Platte schlägt ein →
 * Handy tippt → Sturz in den Bildschirm → Sterne → werden zum Karussell der Logo-Platten → Karte → Loop.
 */

const T = REEL.nfc.t;
const F = REEL.farbe;
/** Splitter wie Glas: Weiß und das Licht der Szene, kein Konfetti. */
const GLAS = [COLOR.studioWhite, F.blau.kern, withAlpha(COLOR.studioWhite, 0.4)];
const MITTE = {x: 540, y: 1180};

export type NfcHook = 'neugier' | 'these' | 'frage';
type Zeile = {readonly text: string; readonly size: number};
const HOOKS: Record<NfcHook, readonly [Zeile, Zeile, Zeile, Zeile]> = {
  neugier: [{text: 'Dein Gast', size: 168}, {text: 'war begeistert.', size: 124}, {text: 'Google weiß', size: 146}, {text: 'nichts davon.', size: 132}],
  these: [{text: 'Zufriedene', size: 160}, {text: 'Gäste gehen leise.', size: 100}, {text: 'Google', size: 176}, {text: 'erfährt es nie.', size: 124}],
  frage: [{text: 'Warum', size: 180}, {text: 'bewertet dich keiner?', size: 84}, {text: 'Weil es', size: 170}, {text: 'so geht:', size: 170}],
};

const W = 1080;
const H = 1920;
/** Café: `zeit` läuft auch im Negativen weiter, damit der Loop nahtlos ist. */
const cafeLage = (zeit: number) => `scale(${1.46 - 0.0042 * zeit}) rotate(${-5 + 0.085 * zeit}deg) translate(${30 - 0.9 * zeit}px, ${-0.5 * zeit}px)`;

const Cafe: React.FC<{readonly zeit: number}> = ({zeit}) => {
  const {x: nx, y: ny} = REEL.nfc.kacheln;
  const zerfaellt = zeit >= T.kachel;
  const bild = <Img src={staticFile('photos/cafe-nachher.png')} style={{width: W, height: H, objectFit: 'cover', transform: cafeLage(zeit)}} />;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      {zerfaellt ? (
        <AbsoluteFill style={{perspective: 1300}}>
          {Array.from({length: nx * ny}, (_, i) => {
            const cx = i % nx;
            const cy = Math.floor(i / nx);
            const w = W / nx;
            const h = H / ny;
            // Die Welle läuft von rechts unten nach links oben.
            const start = T.kachel + (nx - 1 - cx) * 2.4 + (ny - 1 - cy) * 2.1;
            const p = ramp(zeit, start, start + 40, 0, 1, EASE.in);
            if (p >= 1) {
              return null;
            }
            const dreh = Math.sin(i * 12.9) * 0.5 + 0.5;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: cx * w,
                  top: cy * h,
                  width: w + 1,
                  height: h + 1,
                  overflow: 'hidden',
                  transform: `translate3d(${(cx - 2.5) * 130 * p}px, ${p * p * 700 + (cy - 5) * 60 * p}px, ${p * (500 + dreh * 700)}px) rotateX(${p * (200 + dreh * 220)}deg) rotateY(${p * (dreh - 0.5) * 420}deg)`,
                  filter: `brightness(${1 - ramp(zeit, start - 8, start + 14, 0, 0.55, EASE.out)})`,
                }}
              >
                <div style={{position: 'absolute', left: -cx * w, top: -cy * h, width: W, height: H}}>{bild}</div>
              </div>
            );
          })}
        </AbsoluteFill>
      ) : (
        bild
      )}
      {zeit >= 0 && zeit < T.kachel ? <Staub opacity={0.9} seed="nfc-cafe" /> : null}
      <Oberlicht opacity={zeit < T.kachel ? 0.85 : 0.85 * (1 - ramp(zeit, T.kachel, T.kachel + 30, 0, 1, EASE.out))} />
    </AbsoluteFill>
  );
};

const SCHRITTE = ['Google öffnen', 'Laden suchen', 'Profil finden', 'Runterscrollen', 'Bewertung schreiben'] as const;
const G = REEL.nfc.gang;
const ort = (i: number) => ({x: (i % 2 ? 1 : -1) * G.seite, y: Math.sin(i * 2.1) * 260, z: -i * G.abstand, r: (i % 2 ? -1 : 1) * G.dreh, k: (i % 2 ? 1 : -1) * 9});

/** Kamera im Gang: springt von Karte zu Karte, gleitet dazwischen aber immer weiter nach vorn. */
const kamera = (frame: number) => {
  let c = {x: 0, y: -200, z: 1700, r: 0, k: -14};
  T.steps.forEach((s, i) => {
    const o = ort(i);
    const p = ramp(frame, s - 10, s + 18, 0, 1, EASE.inOut);
    c = {x: c.x + (o.x - c.x) * p, y: c.y + (o.y - c.y) * p, z: c.z + (o.z + 160 - c.z) * p, r: c.r + (o.r * 0.72 - c.r) * p, k: c.k + (o.k - c.k) * p};
  });
  return {...c, z: c.z - (frame - T.steps[0]) * 1.6};
};

const Gang: React.FC = () => {
  const frame = useCurrentFrame();
  const c = kamera(frame);
  const v = Math.abs(kamera(frame + 0.5).z - kamera(frame - 0.5).z);
  const seit = Math.abs(kamera(frame + 0.5).x - kamera(frame - 0.5).x);
  const ring = ramp(frame, T.ring - 8, T.ring + 20, 0, 1, EASE.inOut);
  const zu = ramp(frame, T.implode, T.white - 1, 0, 1, EASE.in);
  const winkel = (frame - T.ring) * 5.4 + zu * 260;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      <AbsoluteFill style={{opacity: ramp(frame, T.kachel + 20, T.steps[0] - 14, 0, 1, EASE.inOut) * (1 - zu)}}>
        <Grund farbe="rot" cy={58} />
      </AbsoluteFill>
      <Streifen weg={-c.z + (frame > T.ring ? (frame - T.ring) * 34 : 0)} tempo={v + 26 + 130 * zu} color={COLOR.studioWhite} opacity={ramp(frame, T.kachel + 24, T.steps[0] - 4, 0, 0.8, EASE.out)} seed="gang" />
      <Smear x={seit * 0.8} y={v * 0.12} style={{inset: 0}}>
        <AbsoluteFill style={{perspective: 1250, perspectiveOrigin: '50% 58%'}}>
          <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateZ(${-c.k * (1 - ring)}deg) rotateX(${ring * -14}deg) scale(${1 - zu * 0.96})`, transformOrigin: '50% 58%'}}>
            {SCHRITTE.map((text, i) => {
              const o = ort(i);
              const a = ((i / 5) * 360 + winkel) * (Math.PI / 180);
              const rad = 560 * (1 - zu);
              const dx = (o.x - c.x) * (1 - ring) + Math.sin(a) * rad * ring;
              const dy = (o.y - c.y) * (1 - ring) + (150 + Math.sin(a * 2) * 60) * ring;
              const dz = (o.z - c.z) * (1 - ring) + (Math.cos(a) * rad - 520) * ring;
              const vorbei = ramp(dz, 260, 900, 1, 0, (t) => t);
              const fern = ramp(dz, -6200, -2600, 0, 1, (t) => t);
              if (vorbei <= 0 || frame < T.kachel + 26) {
                return null;
              }
              const da = springIn(frame, T.steps[i] + 4, 'card');
              return (
                <div
                  key={text}
                  style={{
                    position: 'absolute',
                    left: 110,
                    top: 960,
                    width: 860,
                    height: 300,
                    boxSizing: 'border-box',
                    padding: '0 48px',
                    borderRadius: 48,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 36,
                    fontFamily: TYPE.family,
                    backgroundColor: COLOR.studioWhite,
                    color: COLOR.obsidian,
                    opacity: vorbei * fern * ramp(frame, T.kachel + 34, T.kachel + 60, 0, 1, EASE.out),
                    boxShadow: `0 60px 120px ${withAlpha(COLOR.obsidian, 0.65)}`,
                    transform: `translate3d(${dx}px, ${dy}px, ${dz}px) rotateY(${(o.r - c.r) * (1 - ring) + ((a * 180) / Math.PI) * ring}deg) rotateZ(${o.k * (1 - ring)}deg)`,
                    backfaceVisibility: 'visible',
                  }}
                >
                  <div style={{width: 124, height: 124, flex: 'none', borderRadius: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: COLOR.obsidian, color: COLOR.textOnDark, fontSize: 66, fontWeight: 650, transform: `rotate(${(1 - da) * -300}deg) scale(${0.3 + 0.7 * da})`}}>{i + 1}</div>
                  <div style={{fontSize: i === 4 ? 62 : 74, fontWeight: 650, letterSpacing: '-0.04em', whiteSpace: 'nowrap'}}>
                    {Array.from(text).map((char, k) => (
                      <span key={k} style={{opacity: frame > T.steps[i] - 10 + k * 0.8 ? 1 : 0.12}}>{char}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </AbsoluteFill>
        </AbsoluteFill>
      </Smear>
      {/* Zähler oben: rollt mit jedem Schritt weiter */}
      <div style={{position: 'absolute', left: 65, top: 300, height: 260, overflow: 'hidden', fontFamily: TYPE.family, fontWeight: 650, fontSize: 250, lineHeight: '260px', letterSpacing: '-0.06em', color: COLOR.textOnDark, opacity: ramp(frame, T.hook2Out + 11, T.hook2Out + 19, 0, 1, EASE.out) * (1 - ring)}}>
        <div style={{translate: `0px ${-260 * T.steps.slice(1).reduce((sum, s) => sum + springIn(frame, s - 6, 'card'), 0)}px`}}>
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n}>{n}.</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PW = 430;
const PH = phoneSize(PW).height;
const PLATTEN = ['nfc-morgenduft', 'nfc-logo-schwarz', 'nfc-logo-weiss', 'nfc-morgenduft', 'nfc-logo-schwarz', 'nfc-logo-weiss'] as const;

const Loesung: React.FC = () => {
  const frame = useCurrentFrame();
  const s1 = stoss(frame, T.land, 34);
  const s2 = stoss(frame, T.tap, 20);
  const s3 = stoss(frame, T.end, 18);
  const fall = ramp(frame, T.land - 9, T.land, 0, 1, EASE.in);
  // Münzwurf: Die Platte kreiselt nach dem Einschlag aus und dreht sich danach langsam weiter.
  const t = Math.max(0, frame - T.land);
  const kreisel = 720 * (1 - Math.exp(-t / 14)) + Math.sin(t / 24) * 9;
  const kipp = 58 * Math.exp(-t / 20);
  const an = ramp(frame, T.phone, T.tap - 12, 0, 1, EASE.inOut);
  const tief = ramp(frame, T.tap - 12, T.tap, 0, 1, EASE.in) - ramp(frame, T.tap, T.tap + 12, 0, 1, EASE.out);
  const bogen = Math.sin(an * Math.PI);
  const dive = ramp(frame, T.dive, T.dive + 24, 0, 1, EASE.in);
  const innen = ramp(frame, T.dive + 17, T.dive + 28, 0, 1, EASE.out);
  const swirl = ramp(frame, T.swirl, T.swirl + 34, 0, 1, EASE.inOut);
  const kar = springIn(frame, T.swirl + 14, 'device');
  const karWeg = ramp(frame, T.end - 22, T.end, 0, 1, EASE.in);
  const karDreh = (frame - T.swirl) * 2.5 + (1 - kar) * -200 + karWeg * 150;
  const zoom = 1 + 0.12 * Math.sin((frame - T.land) / 34) + dive * 1.4;
  const px = 540 + (1 - an) * 1000 + bogen * -240 + 120 * (1 - dive);
  const py = 1210 + (1 - an) * -900 + tief * 44 - 30 * dive;
  return (
    <AbsoluteFill style={{backgroundColor: F.blau.grund}}>
      <AbsoluteFill style={{transform: `translate(${s1.x + s2.x + s3.x}px, ${s1.y + s2.y + s3.y}px) rotate(${s1.r + s2.r + s3.r}deg) scale(1.07)`}}>
        <Grund farbe="blau" />
        <Flut at={T.swirl + 2} x={MITTE.x} y={MITTE.y} rand={COLOR.studioWhite}>
          <Grund farbe="licht" />
        </Flut>
        <Streifen weg={frame * 26 + dive * 900 + swirl * 700} tempo={24 + 160 * Math.exp(-t / 10) + (dive > 0 && dive < 1 ? 240 * dive : 0) + 60 * Math.sin(Math.PI * swirl)} color={frame > T.swirl + 14 ? F.blau.mitte : COLOR.studioWhite} opacity={0.42} seed="hell" cy={MITTE.y} anzahl={100} />

        {/* Platte: fällt, kreiselt, wird angetippt */}
        {innen < 1 ? (
          <AbsoluteFill style={{perspective: 1500, transform: `scale(${zoom}) translate(${Math.sin(t / 22) * 22}px, 0px)`, transformOrigin: `${MITTE.x}px ${MITTE.y}px`, filter: dive > 0.1 ? `blur(${dive * 12}px)` : undefined}}>
            <Welle at={T.land} x={MITTE.x} y={MITTE.y + 40} color={COLOR.studioWhite} flach={0.62} ringe={4} />
            <Welle at={T.tap} x={MITTE.x} y={MITTE.y} color={COLOR.studioWhite} flach={0.7} ringe={5} gross={1700} />
            <Platte src="photos/nfc-google.png" size={740} x={MITTE.x} y={MITTE.y - (1 - fall) * 200} rotateX={34 + kipp * Math.cos(t / 3.2) + Math.sin(frame / 15) * 7 - tief * 6} rotateY={kipp * Math.sin(t / 3.2) + Math.sin(frame / 19) * 14 + (1 - fall) * 200} rotateZ={(1 - fall) * 300 + (kreisel % 360)} scale={1 + (1 - fall) * 2.6 - tief * 0.05} opacity={Math.min(1, fall * 4) * (1 - ramp(dive, 0.05, 0.4, 0, 1, EASE.out))} glanz={0.1 + ((frame * 1.7) % 90) / 90} />
          </AbsoluteFill>
        ) : null}
        <Splitter at={T.land} x={MITTE.x} y={MITTE.y} anzahl={70} kraft={900} dauer={62} color={GLAS} seed="land" />

        {/* Handy: fliegt im Bogen herein, tippt, die Kamera stürzt in den Bildschirm */}
        {frame >= T.phone && innen < 1 ? (
          <Smear x={an > 0 && an < 1 ? bogen * 34 : 0} y={an > 0 && an < 1 ? bogen * 22 : dive * 40} style={{inset: 0}}>
            <div style={{position: 'absolute', left: px - PW / 2, top: py - PH / 2, width: PW, height: PH, perspective: 1500, opacity: 1 - innen}}>
              <Phone3D width={PW} scale={1 + 0.08 * bogen - 0.07 * tief + dive * 1.02} rotateY={-22 * (1 - dive) + (1 - an) * -260 + Math.sin(frame / 13) * 6 * (1 - dive)} rotateX={(26 - tief * 14 + Math.sin(frame / 17) * 4) * (1 - dive)} rotateZ={(16 + (1 - an) * 70) * (1 - dive)}>
                <Bildschirm />
              </Phone3D>
            </div>
          </Smear>
        ) : null}
        <Splitter at={T.tap} x={MITTE.x + 60} y={MITTE.y} anzahl={34} kraft={760} dauer={50} color={GLAS} seed="tap" size={16} />

        {/* Im Bildschirm: fünf große Sterne, die danach zum Karussell werden */}
        <Blitz at={T.dive + 24} strength={0.8} />
        <AbsoluteFill style={{perspective: 1300}}>
          <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateY(${Math.sin((frame - T.stars) / 16) * 16 * (1 - swirl)}deg) rotateX(${Math.cos((frame - T.stars) / 19) * 9 * (1 - swirl)}deg)`, transformOrigin: `50% ${MITTE.y}px`}}>
            {[0, 1, 2, 3, 4].map((i) => {
              const start = T.stars + i * T.starStep;
              const p = springIn(frame, start, 'card');
              const weg = ramp(frame, T.swirl + 14, T.swirl + 34, 0, 1, EASE.in);
              if (frame < start || weg >= 1) {
                return null;
              }
              const a = ((i / 5) * 360 + swirl * 420) * (Math.PI / 180);
              const x = (i - 2) * 176 * (1 - swirl) + Math.sin(a) * 430 * swirl;
              const y = (Math.abs(i - 2) * 34 + Math.sin(frame / 9 + i) * 20) * (1 - swirl) + Math.cos(a) * 120 * swirl;
              const puls = Math.max(0, Math.sin((frame - T.stars - 50) / 5 - i * 0.8)) * 0.12 * (frame > T.stars + 50 ? 1 : 0);
              return <Stern key={i} size={196} color={frame > T.swirl + 11 ? F.blau.mitte : COLOR.studioWhite} style={{left: 540 - 98, top: MITTE.y - 98, opacity: Math.min(1, p * 2) * (1 - weg), transform: `translate3d(${x}px, ${y + (1 - p) * -500}px, ${(1 - p) * 700 + Math.cos(a) * 300 * swirl}px) rotateY(${(1 - p) * 540 + swirl * 720}deg) rotateZ(${(1 - p) * -160 + Math.sin(frame / 11 + i) * 8}deg) scale(${1 + puls - weg * 0.6})`}} />;
            })}
          </AbsoluteFill>
        </AbsoluteFill>
        {[0, 1, 2, 3, 4].map((i) => (
          <Splitter key={i} at={T.stars + i * T.starStep + 8} x={540 + (i - 2) * 176} y={MITTE.y + 20} anzahl={11} kraft={420} dauer={44} color={[COLOR.studioWhite, COLOR.studioWhite, F.blau.kern]} sterne seed={`st${i}`} size={20} />
        ))}

        {[0, 2, 4].map((i) => (
          <Welle key={i} at={T.stars + i * T.starStep + 6} x={540 + (i - 2) * 176} y={MITTE.y} color={COLOR.studioWhite} ringe={2} gross={1100} />
        ))}

        {/* Karussell der Logo-Platten */}
        {frame >= T.swirl + 14 ? (
          <AbsoluteFill style={{perspective: 1500, opacity: 1 - karWeg}}>
            <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `translateZ(${-320 - (1 - kar) * 1800 + karWeg * 700}px) rotateX(${-13 + Math.sin(frame / 21) * 8}deg) rotateZ(${Math.sin(frame / 25) * 5}deg)`, transformOrigin: `50% ${MITTE.y}px`}}>
              {PLATTEN.map((name, i) => {
                const g = (i / PLATTEN.length) * 360 + karDreh;
                const a = g * (Math.PI / 180);
                const rad = 560 * (1 - karWeg * 0.8);
                return (
                  <div key={`${name}${i}`} style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translate3d(${Math.sin(a) * rad}px, ${Math.sin(a * 2 + frame / 20) * 50}px, ${Math.cos(a) * rad}px)`}}>
                    <Platte src={`photos/${name}.png`} edge={name.endsWith('schwarz') ? COLOR.graphiteCard : COLOR.surfaceGray} size={470} x={MITTE.x} y={MITTE.y} rotateX={8} rotateY={Math.sin(a) * 38} rotateZ={Math.sin(frame / 14 + i) * 7} glanz={0.1 + (((frame + i * 23) * 1.6) % 90) / 90} schatten={false} />
                  </div>
                );
              })}
            </AbsoluteFill>
          </AbsoluteFill>
        ) : null}
        <AbsoluteFill style={{opacity: 0.92 * kar * (1 - karWeg) * 0.9, backgroundImage: `linear-gradient(to bottom, ${F.licht.kern} 0%, ${withAlpha(F.licht.kern, 0.8)} 26%, ${withAlpha(F.licht.kern, 0)} 38%)`}} />
      </AbsoluteFill>
      <Wort text="Oder so." start={T.so} out={T.soOut} size={210} top={340} color={COLOR.studioWhite} von="vorn" />
      <Wort text="Einmal" start={T.hold} out={T.holdOut} size={150} top={320} color={COLOR.studioWhite} von="links" />
      <Wort text="dranhalten." start={T.hold + 8} out={T.holdOut} size={150} top={474} color={COLOR.studioWhite} von="rechts" />
      <Wort text="Direkt zur" start={T.rate} out={T.rateOut} size={150} top={320} color={COLOR.studioWhite} von="unten" />
      <Wort text="Bewertung." start={T.rate + 10} out={T.rateOut} size={150} top={474} color={COLOR.studioWhite} von="vorn" />
      <Wort text="Mit deinem" start={T.logo} out={T.logoOut} size={150} top={320} color={COLOR.obsidian} von="rechts" />
      <Wort text="Logo." start={T.logo + 10} out={T.logoOut} size={190} top={468} color={COLOR.obsidian} von="vorn" />
    </AbsoluteFill>
  );
};

/** Bildschirm des Handys: dunkel, nach dem Tippen öffnet sich die Bewertung aus der Mitte. */
const Bildschirm: React.FC = () => {
  const frame = useCurrentFrame();
  const auf = ramp(frame, T.tap, T.tap + 18, 0, 1, EASE.out);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.graphiteCard, fontFamily: TYPE.family, color: COLOR.textOnDark, textAlign: 'center'}}>
        <div style={{marginTop: 150, fontSize: 92, fontWeight: 600, letterSpacing: '-0.04em'}}>14:32</div>
      </div>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${auf * 110}% at 50% 40%)`}}>
        <BewertungsScreen stars={[0, 0, 0, 0, 0]} />
      </div>
    </>
  );
};

/** Schluss: Die Karte mit der echten Platte pendelt weit im Raum, Sterne kreisen darum. */
const Ende: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame - T.end;
  const an = springIn(frame, T.end - 2, 'device');
  const stern = (vorn: boolean) =>
    Array.from({length: 12}, (_, i) => {
      const a = ((i / 12) * 360 + t * 2.6) * (Math.PI / 180);
      const z = Math.cos(a);
      if (z > 0 !== vorn) {
        return null;
      }
      const s = (30 + (i % 3) * 16) * (1 + z * 0.35);
      return <Stern key={i} size={s} color={i % 3 === 0 ? F.blau.kern : COLOR.studioWhite} style={{left: 540 + Math.sin(a) * 500 - s / 2, top: 1230 + z * 440 + Math.sin(a * 2 + i) * 60 - s / 2, opacity: an * (0.55 + 0.45 * z), transform: `rotate(${t * 4 + i * 40}deg)`}} />;
    });
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Grund farbe="licht" />
      <Flut at={T.end - 2} x={540} y={1230} rand={COLOR.studioWhite}>
        <Grund farbe="blau" />
      </Flut>
      <Streifen weg={frame * 22} tempo={26 + 150 * Math.exp(-t / 9)} color={COLOR.studioWhite} opacity={0.28} seed="hell" cy={1230} anzahl={90} />
      <Welle at={T.end} x={540} y={1230} color={COLOR.studioWhite} ringe={3} />
      {stern(false)}
      <AbsoluteFill style={{perspective: 1300}}>
        <div style={{position: 'absolute', left: 140, top: 800, width: 800, height: 860, borderRadius: 52, overflow: 'hidden', boxShadow: `0 70px 130px ${withAlpha(COLOR.obsidian, 0.38)}`, transform: `translateZ(${(1 - an) * -1400 + t * 0.7}px) rotateY(${(1 - an) * -210 + Math.sin(t / 15) * 19}deg) rotateX(${Math.cos(t / 18) * 9}deg) rotateZ(${(1 - an) * 24 + Math.sin(t / 21) * 3}deg)`}}>
          <Img src={staticFile('photos/nfc-1-gross.jpg')} style={{position: 'absolute', left: -110 - Math.sin(t / 15) * 26, top: -90, width: 1020, height: 1020, transform: `scale(${1 + t * 0.0008}) rotate(${Math.sin(t / 25) * 3}deg)`}} />
          <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(115deg, transparent ${((t * 2.6) % 170) - 45}%, ${withAlpha(COLOR.studioWhite, 0.42)} ${((t * 2.6) % 170) - 28}%, transparent ${((t * 2.6) % 170) - 12}%)`}} />
        </div>
      </AbsoluteFill>
      {stern(true)}
      <Wort text="Ein Tipp." start={T.end1} out={T.endOut} size={170} top={326} color={COLOR.studioWhite} von="vorn" />
      <Wort text="Statt fünf Schritte." start={T.end2} out={T.endOut} size={92} top={510} color={COLOR.studioWhite} von="unten" />
      <Kleinzeile color={COLOR.studioWhite} text="NFC-Platte von FOAV." start={T.credit} out={T.endOut} top={632} />
    </AbsoluteFill>
  );
};

export const FoavNfc: React.FC<{readonly hookVariant: NfcHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const h = HOOKS[hookVariant];
  const dunkel = frame < T.white;
  return (
    <AbsoluteFill style={{backgroundColor: dunkel ? COLOR.obsidian : F.blau.grund}}>
      {frame < T.kachel + 90 ? <Cafe zeit={frame} /> : null}
      {frame >= T.kachel + 18 && dunkel ? <AbsoluteFill style={{mixBlendMode: frame < T.kachel + 82 ? 'screen' : undefined}}><Gang /></AbsoluteFill> : null}
      {frame < T.kachel + 20 ? <Splitter at={T.hook1b + 4} x={540} y={1180} anzahl={30} kraft={820} dauer={48} color={COLOR.studioWhite} sterne seed="freude" size={36} /> : null}
      <Wort text={h[0].text} start={T.hook1} out={T.hook1Out} size={h[0].size} top={320} color={COLOR.textOnDark} von="vorn" />
      <Wort text={h[1].text} start={T.hook1b} out={T.hook1Out} size={h[1].size} top={330 + h[0].size} color={COLOR.textOnDark} von="unten" />
      <Wort text={h[2].text} start={T.hook2} out={T.hook2Out} size={h[2].size} top={320} color={COLOR.textOnDark} von="links" />
      <Wort text={h[3].text} start={T.hook2b} out={T.hook2Out} size={h[3].size} top={330 + h[2].size} color={COLOR.textOnDark} von="rechts" />
      <Wort text="Würdest du" start={T.question} out={T.implode} size={150} top={560} color={COLOR.textOnDark} von="vorn" mitte />
      <Wort text="das machen?" start={T.question + 8} out={T.implode} size={140} top={716} color={COLOR.textOnDark} von="unten" mitte />
      {frame >= T.land - 9 && frame < T.end ? <Loesung /> : null}
      {frame >= T.end ? <Ende /> : null}
      <Blitz at={T.land} strength={0.9} />
      <Blitz at={T.end} strength={0.8} />
      <Kreisblende start={T.loop}>
        <Cafe zeit={frame - REEL.nfc.frames} />
      </Kreisblende>
      <Watermark color={frame >= T.swirl + 16 && frame < T.end + 14 ? COLOR.obsidian : COLOR.textOnDark} />
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const NfcCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
    <Grund farbe="blau" />
    <AbsoluteFill style={{perspective: 1700}}>
      <Platte src="photos/nfc-google.png" size={820} x={540} y={1190} rotateX={30} rotateY={-10} glanz={0.32} />
    </AbsoluteFill>
    <Titel lines={['Google weiß', 'nichts davon.']} color={COLOR.textOnDark} />
    <Grain />
  </AbsoluteFill>
);
