import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../components/Grain';
import {Phone3D} from '../components/Phone3D';
import {SafeGuides} from '../components/SafeGuides';
import {Watermark} from '../components/Watermark';
import {CANVAS, COLOR, EASE, REEL, SCREENS, TYPE, springIn, withAlpha} from '../tokens/foav-motion-tokens';
import {Letters, Smear} from './film2/basis';
import {AlteSeite, HEADLINE_CHARS, NeueSeite} from './motionfilm/screens';
import {Blitz, Farblicht, Lichtleck, Staub} from './raum/Effekte';
import {Oben} from './raum/Szenen';
import {ramp} from './raum/rampe';
import {Kleinzeile, Kreisblende, Oberlicht, PHONE, Schlusskarte, Titel, blick, imGeraet} from './reels/teile';
import type {Blick} from './reels/teile';

/** Der Gast geht, weil die Seite nervt → was hätte ihn gehalten? → ein Blick, ein Tipp, ein Tisch. Loop. */

const T = REEL.website.t;
const P = REEL.phone;

export type WebsiteHook = 'neugier' | 'these' | 'frage';
const HOOKS: Record<WebsiteHook, readonly [string, string]> = {
  neugier: ['Dein Gast war da.', 'Jetzt ist er weg.'],
  these: ['Niemand wartet', 'auf deine Website.'],
  frage: ['Warum ruft', 'keiner an?'],
};
const MAENGEL = ['Zu klein.', 'Zu voll.', 'Zu kompliziert.'] as const;

/** Was beim jeweiligen Wort eingerahmt wird (Bildschirm 390×844). */
const RAHMEN = [
  {x: 8, y: 52, w: 374, h: 40},
  {x: 8, y: 96, w: 374, h: 218},
  {x: 10, y: 480, w: 370, h: 172},
] as const;

const ALT: readonly Blick[] = [
  {at: 0, s: 1.12, x: 195, y: 300, zielY: 1130},
  {at: T.spots[0] - 6, s: 2.05, x: 150, y: 96, zielY: 1010},
  {at: T.spots[1] - 6, s: 1.55, x: 215, y: 210, zielY: 1130},
  {at: T.spots[2] - 6, s: 1.38, x: 195, y: 560, zielY: 1180},
  {at: T.away - 4, s: 0.98, x: 195, y: 422, zielY: 1180},
];

/** Teil 1: die alte Seite. `zeit` ist negativ in der Kreisblende, damit alles in Frame 0 übergeht. */
const Alt: React.FC<{readonly zeit: number}> = ({zeit}) => {
  const at = (f: number) => blick(f, ALT);
  const c = at(zeit);
  const a = at(zeit - 0.5);
  const b = at(zeit + 0.5);
  const zoom = Math.abs(b.s - a.s) * 420;
  const swipe = ramp(zeit, T.away + 6, T.away + 24, 0, 1, EASE.in);
  const shrink = ramp(zeit, T.away - 2, T.away + 10, 0, 1, EASE.inOut);
  const fall = ramp(zeit, T.away + 20, T.away + 44, 0, 1, EASE.in);
  const flat = springIn(zeit, T.spots[0] - 6, 'camera');
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      <Farblicht name="foto" opacity={0.9} x={70} y={64} size={92} />
      <Smear x={Math.abs(b.tx - a.tx) * 0.5 + zoom} y={Math.abs(b.ty - a.ty) * 0.5 + zoom} style={{inset: 0}}>
        <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${c.tx}px, ${c.ty + fall * 1500}px) scale(${c.s})`}}>
          <div style={{position: 'absolute', left: PHONE.left, top: P.top, width: PHONE.width, height: PHONE.height, perspective: P.perspective}}>
            <Phone3D
              width={P.width}
              stage="dark"
              rotateY={-17 * (1 - flat) + Math.sin(zeit / 30) * 3}
              rotateX={9 * (1 - flat) + 3}
              rotateZ={5 * (1 - flat) + Math.sin(zeit / 41) * 0.8 + fall * 14}
            >
              <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.graphiteCard}} />
              <div style={{position: 'absolute', inset: 0, transform: `translateY(${-1000 * swipe}px) scale(${1 - 0.22 * shrink})`, borderRadius: 40 * shrink, overflow: 'hidden'}}>
                <AlteSeite />
              </div>
              <svg width={390} height={844} style={{position: 'absolute', inset: 0}}>
                {RAHMEN.map((r, i) => {
                  const on = ramp(zeit, T.spots[i] + 2, T.spots[i] + 20, 0, 1, EASE.out);
                  const gone = ramp(zeit, (T.spots[i + 1] ?? T.away) - 6, T.spots[i + 1] ?? T.away, 0, 1, EASE.in);
                  return on > 0 && gone < 1 ? (
                    <rect key={r.y} x={r.x} y={r.y} width={r.w} height={r.h} rx={7} fill={withAlpha(COLOR.obsidian, 0.1 * on)} stroke={i === 2 ? COLOR.studioWhite : COLOR.obsidian} strokeWidth={2.4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - on} opacity={1 - gone} />
                  ) : null;
                })}
              </svg>
            </Phone3D>
          </div>
        </AbsoluteFill>
      </Smear>
      <Staub opacity={zeit < 0 ? 0 : ramp(zeit, 0, 30, 0, 0.6, EASE.out)} seed="web-alt" />
      <Oberlicht />
    </AbsoluteFill>
  );
};

/** Höchstens Faktor 1,4: Ist das Handy höher als das Bild (1920), schneidet der Browser die 3D-Ebene unten ab. */
const NEU: readonly Blick[] = [
  {at: 0, s: 1, x: 195, y: 422, zielY: P.top + PHONE.height / 2},
  {at: T.push, s: 1.38, x: 186, y: 600, zielY: 1150},
  {at: T.pull, s: 1, x: 195, y: 422, zielY: P.top + PHONE.height / 2},
];
const KNOPF = {x: 112, y: 634};

/** Karte „Dein Tisch ist reserviert.“ mit gezeichnetem Haken. */
const Zusage: React.FC<{readonly start: number; readonly top: number; readonly width: number; readonly out?: number}> = ({start, top, width, out}) => {
  const frame = useCurrentFrame();
  const p = springIn(frame, start, 'card');
  const gone = out === undefined ? 0 : ramp(frame, out, out + 14, 0, 1, EASE.in);
  if (frame < start || gone >= 1) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: (CANVAS.width - width) / 2,
        top,
        width,
        boxSizing: 'border-box',
        padding: '34px 38px',
        borderRadius: 36,
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        backgroundColor: COLOR.studioWhite,
        color: COLOR.obsidian,
        fontFamily: TYPE.family,
        boxShadow: `0 50px 110px ${withAlpha(COLOR.obsidian, 0.42)}`,
        opacity: Math.min(1, p * 2) * (1 - gone),
        transform: `perspective(1200px) translateY(${(1 - p) * 220 + gone * 90}px) rotateX(${(1 - p) * -38}deg) scale(${0.86 + 0.14 * p})`,
      }}
    >
      <svg width={84} height={84} viewBox="0 0 84 84">
        <circle cx={42} cy={42} r={42} fill={COLOR.obsidian} />
        <path d="M25 43l12 12 23-25" fill="none" stroke={COLOR.studioWhite} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(frame, start + 10, start + 26, 0, 1, EASE.out)} />
      </svg>
      <div>
        <div style={{fontSize: 46, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.1}}>Dein Tisch ist reserviert.</div>
        <div style={{fontSize: 32, color: COLOR.mutedGray, marginTop: 8}}>Café Morgenduft</div>
      </div>
    </div>
  );
};

/** Teil 2: das Handy dreht sich ins Licht, die neue Seite tippt sich, ein Tipp genügt. */
const Neu: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (f: number) => blick(f, NEU);
  const c = at(frame);
  const a = at(frame - 0.5);
  const b = at(frame + 0.5);
  const zoom = Math.abs(b.s - a.s) * 420;
  const land = springIn(frame, T.land, 'device');
  const spin = (f: number) => (1 - springIn(f, T.land, 'device')) * 86;
  const upright = ramp(frame, T.pull - 4, T.photo, 0, 1, EASE.inOut);
  const press = ramp(frame, T.tap - 5, T.tap, 0, 1, EASE.in) - ramp(frame, T.tap, T.tap + 12, 0, 1, EASE.out);
  const come = ramp(frame, T.tap - 26, T.tap - 6, 0, 1, EASE.out);
  const leave = ramp(frame, T.tap + 14, T.tap + 26, 0, 1, EASE.in);

  // Das Foto der Seite wächst aus dem Handy ins Vollbild.
  const grow = ramp(frame, T.photo, T.photo + 26, 0, 1, EASE.inOut);
  const o = imGeraet(0, 0);
  const u = imGeraet(390, SCREENS.fresh.photoHeight);
  const rect = {x: (c.tx + (PHONE.left + o.x) * c.s) * (1 - grow), y: (c.ty + (P.top + o.y) * c.s) * (1 - grow), w: (u.x - o.x) * c.s * (1 - grow) + CANVAS.width * grow, h: (u.y - o.y) * c.s * (1 - grow) + CANVAS.height * grow};
  const v = Math.abs(ramp(frame + 0.5, T.photo, T.photo + 26, 0, 1, EASE.inOut) - ramp(frame - 0.5, T.photo, T.photo + 26, 0, 1, EASE.inOut)) * 260;

  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      <Farblicht name="cafe" opacity={0.95 * land} x={50} y={62} size={104} />
      <Lichtleck name="cafe" start={T.land} strength={0.8} />
      <Smear x={Math.abs(spin(frame + 0.5) - spin(frame - 0.5)) * 5 + zoom} y={zoom + Math.abs(b.ty - a.ty) * 0.4} style={{inset: 0}}>
        {/* Das Handy wird in voller Größe gebaut statt per CSS vergrößert: skalierte 3D-Ebenen schneidet der Browser unten ab. */}
        <AbsoluteFill style={{translate: `${c.tx + PHONE.left * c.s}px ${c.ty + (1 - land) * 420 + P.top * c.s}px`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: PHONE.width * c.s, height: PHONE.height * c.s, perspective: P.perspective * c.s}}>
            <Phone3D width={P.width * c.s} rotateY={spin(frame) + (-9 + Math.sin(frame / 26) * 5) * (1 - upright)} rotateX={(5 + Math.sin(frame / 33) * 2 + press * 3) * (1 - upright)} rotateZ={(1 - land) * -16 + 1.5 * (1 - upright)}>
              <NeueSeite chars={Math.floor(ramp(frame, T.typing, T.typing + HEADLINE_CHARS * T.typeStep, 0, HEADLINE_CHARS, (t) => t))} caret={frame > T.typing - 6 && frame < T.button + 10 && Math.floor(frame / 12) % 2 === 0} button={springIn(frame, T.button, 'card')} hours={springIn(frame, T.button + 8, 'card')} />
              {/* Fingerkuppe und Ringe auf dem Knopf */}
              {frame > T.tap - 26 && leave < 1 ? (
                <div style={{position: 'absolute', left: KNOPF.x - 27 + (1 - come) * 190, top: KNOPF.y - 27 + (1 - come) * 170, width: 54, height: 54, borderRadius: '50%', backgroundColor: withAlpha(COLOR.studioWhite, 0.62), boxShadow: `0 0 0 2px ${withAlpha(COLOR.obsidian, 0.35)}, 0 10px 24px ${withAlpha(COLOR.obsidian, 0.4)}`, opacity: Math.min(1, come * 2) * (1 - leave), scale: 1 - 0.28 * press}} />
              ) : null}
              {[0, 9, 18].map((d) => {
                const r = ramp(frame, T.tap + d, T.tap + d + 34, 0, 1, EASE.out);
                return r > 0 && r < 1 ? <div key={d} style={{position: 'absolute', left: KNOPF.x - 150 * r, top: KNOPF.y - 150 * r, width: 300 * r, height: 300 * r, borderRadius: '50%', border: `${4 * (1 - r) + 0.5}px solid ${COLOR.obsidian}`, opacity: 1 - r}} /> : null;
              })}
            </Phone3D>
          </div>
        </AbsoluteFill>
      </Smear>
      <Oben lines={['Ein Blick.']} start={T.look} out={T.lookOut} color={COLOR.obsidian} max={168} />
      {frame >= T.tapWord ? <Blende /> : null}
      <Oben lines={['Ein Tipp.']} start={T.tapWord} out={T.tapOut} color={COLOR.obsidian} max={168} />

      {frame >= T.photo ? (
        <>
          <Smear x={v} y={v} style={{inset: 0}}>
            <div style={{position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: 'hidden', borderRadius: 44 * (1 - grow)}}>
              <Img src={staticFile('photos/cafe-nachher.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 66%', scale: 1 + 0.08 * ramp(frame, T.photo, T.end, 0, 1, EASE.drift)}} />
            </div>
          </Smear>
          <Oberlicht opacity={grow * 0.72} />
          <Staub opacity={0.8 * grow} seed="tisch" />
          <Lichtleck name="cafe" start={T.photo + 10} strength={0.9} reverse />
          <Oben lines={['Ein Tisch.']} start={T.table} out={T.tableOut} max={168} />
          <Zusage start={T.card} top={1050} width={800} out={T.tableOut - 2} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** Heller Grund hinter der Schrift, wenn das Handy beim Heranfahren bis nach oben reicht. */
const Blende: React.FC = () => {
  const frame = useCurrentFrame();
  const on = ramp(frame, T.push, T.push + 20, 0, 1, EASE.out) * (1 - ramp(frame, T.pull, T.pull + 14, 0, 1, EASE.in));
  return <AbsoluteFill style={{opacity: on, backgroundImage: `linear-gradient(to bottom, ${COLOR.studioWhite} 0%, ${withAlpha(COLOR.studioWhite, 0.94)} 26%, ${withAlpha(COLOR.studioWhite, 0)} 40%)`}} />;
};

const Ende: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
    <Farblicht name="cafe" opacity={0.75} x={50} y={46} size={92} />
    <Schlusskarte src="photos/cafe-nachher.png" start={T.end} />
    <Oben lines={['Derselbe Gast.', 'Geblieben.']} start={T.end1} stagger={T.end2 - T.end1} out={T.endOut} color={COLOR.obsidian} max={118} />
    <Kleinzeile text="Website von FOAV." start={T.credit} out={T.endOut} top={582} />
  </AbsoluteFill>
);

const Frage: React.FC = () => {
  const frame = useCurrentFrame();
  const type = {...TYPE.hook, fontSize: 132};
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 380, scale: 1 + ramp(frame, T.question, T.white, 0, 0.1, EASE.drift)}}>
      <Letters text="Was hätte" start={T.question} type={type} color={COLOR.textOnDark} />
      <Letters text="ihn gehalten?" start={T.question + 9} type={type} color={COLOR.textOnDark} />
    </AbsoluteFill>
  );
};

export const FoavWebsite: React.FC<{readonly hookVariant: WebsiteHook}> = ({hookVariant}) => {
  const frame = useCurrentFrame();
  const hell = frame >= T.white && frame < T.photo + 12;
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.studioWhite}}>
      {frame < T.white ? <Alt zeit={frame} /> : null}
      {frame < T.spots[0] + 12 ? <Oben lines={HOOKS[hookVariant]} start={T.hook1} stagger={T.hook2 - T.hook1} out={T.hookOut} max={118} /> : null}
      {MAENGEL.map((word, i) => {
        const out = (T.spots[i + 1] ?? T.away) - 10;
        return frame >= T.spots[i] && frame < out + 26 ? <Oben key={word} lines={[word]} start={T.spots[i]} out={out} max={150} /> : null;
      })}
      {frame >= T.away && frame < T.question + 10 ? <Oben lines={['Weg.']} start={T.away} out={T.away + 20} max={168} /> : null}
      {frame >= T.question && frame < T.white ? <Frage /> : null}
      {frame >= T.land && frame < T.end ? <Neu /> : null}
      {frame >= T.end ? <Ende /> : null}
      <Blitz at={T.land} strength={0.9} />
      <Blitz at={T.end} strength={0.7} />
      <Kreisblende start={T.loop}>
        <Alt zeit={frame - REEL.website.frames} />
      </Kreisblende>
      <Watermark color={frame >= T.white && frame < T.land ? COLOR.mutedGray : hell || (frame >= T.end && frame < T.loop + 26) ? COLOR.obsidian : COLOR.textOnDark} />
      <Grain />
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const WebsiteCover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
    <AbsoluteFill style={{translate: '0px 130px'}}>
      <Alt zeit={0} />
    </AbsoluteFill>
    <Titel lines={['Dein Gast', 'war da.']} color={COLOR.textOnDark} />
    <Grain />
  </AbsoluteFill>
);
