import {measureText} from '@remotion/layout-utils';
import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CAMERA, COLOR, DUR, EASE, FONT, MOTIONFILM, TYPE, springIn, withAlpha} from '../../tokens/foav-motion-tokens';

const M = MOTIONFILM;
const T = M.t;
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Fortschritt von a nach b zwischen zwei Frames, mit Token-Easing. */
export const ramp = (frame: number, from: number, to: number, a: number, b: number, easing: (t: number) => number = EASE.inOut) =>
  interpolate(frame, [from, to], [a, b], {easing, ...CLAMP});

export type Word = {readonly text: string; readonly at: number};

/** Wörter mit festem Abstand ab einem Start-Frame. */
export const wordsFrom = (text: string, start: number, stagger: number = M.word.stagger): Word[] =>
  text.split(' ').map((word, i) => ({text: word, at: start + i * stagger}));

/**
 * Wörter kommen einzeln: Unschärfe → scharf und Deckkraft 0 → 1 in M.word.arrive Frames.
 * Der Platz jedes Wortes ist von Anfang an da, die Zeile springt nicht. Abgang: alle zusammen mit Unschärfe.
 * Die Ankunft zählt ab dem Frame vor `at`, damit das Wort auf seinem Frame schon zu sehen ist.
 */
export const Words: React.FC<{readonly words: readonly Word[]; readonly out?: number; readonly style?: React.CSSProperties}> = ({words, out, style}) => {
  const frame = useCurrentFrame();
  const leave = out === undefined ? 0 : ramp(frame, out, out + DUR.textOut, 0, 1, EASE.in);
  return (
    <div style={{whiteSpace: 'nowrap', ...style}}>
      {words.map((word, i) => {
        const p = ramp(frame, word.at - 1, word.at - 1 + M.word.arrive, 0, 1, EASE.out);
        const blur = (1 - p + leave) * M.word.blur;
        return (
          <span
            key={`${word.text}-${i}`}
            style={{
              display: 'inline-block',
              marginRight: i < words.length - 1 ? `${M.type.wordGap}em` : 0,
              opacity: p * (1 - leave),
              filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};

const L = M.logo;

/**
 * Logo: Ring mit Punkt, daneben "foav" in Kleinbuchstaben.
 * Das Zeichen erscheint mit Versatz-Flackern (alle 2 Frames ein Schritt) und Unschärfe,
 * dann schiebt sich das Wort per Maske daneben heraus. Das Zeichen rückt dabei nach links, das Ganze bleibt mittig.
 */
export const FoavLogo: React.FC<{readonly start: number; readonly wordStart: number; readonly color: string; readonly size?: number}> = ({
  start,
  wordStart,
  color,
  size = L.size,
}) => {
  const frame = useCurrentFrame();
  const fontSize = size * L.wordSize;
  const wordWidth = measureText({text: 'foav', fontFamily: FONT.family, fontSize, fontWeight: String(L.wordWeight), letterSpacing: L.wordSpacing}).width;
  const steps = L.flicker.length;
  const step = Math.floor((frame - start) / L.flickerStep);
  const flick = step >= 0 && step < steps ? L.flicker[step] : {x: 0, opacity: 1};
  const sharp = ramp(frame, start, start + steps * L.flickerStep, 0, 1, EASE.out);
  const reveal = ramp(frame, wordStart, wordStart + DUR.maskReveal, 0, 1, EASE.out);
  if (frame < start) {
    return null;
  }
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', color}}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${L.viewBox} ${L.viewBox}`}
        style={{flex: 'none', translate: `${flick.x}px 0px`, opacity: flick.opacity, filter: sharp < 1 ? `blur(${(1 - sharp) * L.blur}px)` : undefined}}
      >
        <circle cx={L.viewBox / 2} cy={L.viewBox / 2} r={L.ring} fill="none" stroke="currentColor" strokeWidth={L.stroke} />
        <circle cx={L.viewBox / 2} cy={L.viewBox / 2} r={L.dot} fill="currentColor" />
      </svg>
      <div style={{width: reveal * (wordWidth + size * L.gap), overflow: 'hidden', flex: 'none'}}>
        <div
          style={{
            width: wordWidth,
            marginLeft: size * L.gap,
            fontFamily: TYPE.family,
            fontSize,
            fontWeight: L.wordWeight,
            letterSpacing: L.wordSpacing,
            lineHeight: 1.1,
            whiteSpace: 'nowrap',
            // Das Wort kommt von links hinter dem Zeichen hervor.
            translate: `${(reveal - 1) * wordWidth * 0.35}px 0px`,
          }}
        >
          foav
        </div>
      </div>
    </div>
  );
};

/** Diagnose-Zeilen der alten Seite, Text links, Wert rechts (Vorgabe der Gründer). */
const DIAGNOSE: readonly (readonly [string, string])[] = [
  ['Ladezeit', '6 s'],
  ['Schrift', '9 px'],
  ['Speisekarte', 'PDF, 4,8 MB'],
  ['Cookie-Banner', 'bildschirmfüllend'],
  ['Öffnungszeiten', 'nicht gefunden'],
];

/**
 * Liste im Bildschirm (logische px): Die Seite dunkelt ab, alle M.t.listStep Frames kommt unten eine Zeile dazu,
 * die älteren rücken hoch.
 */
export const DiagnoseListe: React.FC = () => {
  const frame = useCurrentFrame();
  const scrim = ramp(frame, T.scrim.from, T.scrim.to, 0, M.list.scrim, EASE.out);
  const arrivals = DIAGNOSE.map((_, i) => springIn(frame, T.listStart + i * T.listStep, 'card'));
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: TYPE.family}}>
      <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.obsidian, opacity: scrim}} />
      {DIAGNOSE.map(([label, value], i) => {
        const p = arrivals[i];
        if (frame < T.listStart + i * T.listStep) {
          return null;
        }
        const above = arrivals.slice(i + 1).reduce((sum, v) => sum + v, 0);
        return (
          <div
            key={label}
            style={{
              position: 'absolute',
              left: M.list.side,
              right: M.list.side,
              top: M.list.bottom - M.list.rowHeight,
              height: M.list.rowHeight,
              boxSizing: 'border-box',
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderRadius: M.list.radius,
              backgroundColor: COLOR.studioWhite,
              translate: `0px ${(1 - p) * M.list.fromY - above * (M.list.rowHeight + M.list.gap)}px`,
              opacity: Math.min(1, p * 1.6),
            }}
          >
            <span style={{fontSize: 15, fontWeight: 500, color: COLOR.mutedGray}}>{label}</span>
            <span style={{fontSize: 15.5, fontWeight: 600, color: COLOR.obsidian, letterSpacing: '-0.01em'}}>{value}</span>
          </div>
        );
      })}
    </div>
  );
};

const IC = M.infoCard;
export const INFO_CARD_HEIGHT = IC.titleHeight + 3 * IC.rowHeight + 10;

/** Weiße Karte, die sich aus der Oberkante des Handys schiebt. Auf M.t.mark wird die unterste Zeile markiert. */
export const InfoCard: React.FC = () => {
  const frame = useCurrentFrame();
  const mark = ramp(frame, T.mark, T.mark + DUR.textIn, 0, 1, EASE.out);
  const row: React.CSSProperties = {height: IC.rowHeight, display: 'flex', alignItems: 'center', padding: `0 ${IC.padX}px`, fontSize: 17, color: COLOR.obsidian};
  const line = `1px solid ${withAlpha(COLOR.obsidian, 0.08)}`;
  return (
    <div
      style={{
        width: IC.width,
        height: INFO_CARD_HEIGHT,
        boxSizing: 'border-box',
        borderRadius: IC.radius,
        backgroundColor: COLOR.studioWhite,
        border: line,
        boxShadow: `0 18px 44px ${withAlpha(COLOR.obsidian, IC.shadow)}`,
        fontFamily: TYPE.family,
        overflow: 'hidden',
      }}
    >
      <div style={{...row, height: IC.titleHeight, fontSize: 21, fontWeight: 600, letterSpacing: '-0.02em'}}>Café Morgenduft</div>
      <div style={{...row, borderTop: line, color: COLOR.mutedGray}}>Heute geöffnet bis 18:00</div>
      <div style={{...row, borderTop: line, color: COLOR.mutedGray}}>Musterstraße 12</div>
      <div style={{...row, borderTop: line, position: 'relative', fontWeight: 600}}>
        <div style={{position: 'absolute', left: 8, right: 8, top: 7, bottom: 7, borderRadius: 12, backgroundColor: COLOR.surfaceGray, opacity: mark}} />
        <span style={{position: 'relative', opacity: 1 - mark, filter: mark > 0 && mark < 1 ? `blur(${mark * 6}px)` : undefined}}>Tisch reservieren</span>
        <span style={{position: 'absolute', left: IC.padX, display: 'flex', alignItems: 'center', gap: 10, opacity: mark, filter: mark < 1 ? `blur(${(1 - mark) * 6}px)` : undefined}}>
          <svg width={20} height={20} viewBox="0 0 20 20">
            <path d="M4 10.4l4 4 8-8.6" fill="none" stroke={COLOR.obsidian} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={18} strokeDashoffset={18 * (1 - mark)} />
          </svg>
          Reserviert · 1 Tipp
        </span>
      </div>
    </div>
  );
};

const C = M.cards;

type Fly = {readonly label: string; readonly photo: string; readonly side: -1 | 1; readonly plane: 'back' | 'front'};

/** Jede Leistung zweimal mit anderem Foto: einmal scharf auf der hinteren, einmal unscharf auf der vorderen Ebene. */
const FLY: readonly Fly[] = [
  {label: 'Website', photo: 'photos/website-1.jpg', side: -1, plane: 'back'},
  {label: 'Rendering', photo: 'photos/rendering-1.jpg', side: 1, plane: 'front'},
  {label: 'Werbevideo', photo: 'photos/handyfoto.png', side: 1, plane: 'back'},
  {label: 'Website', photo: 'photos/website-2.jpg', side: -1, plane: 'front'},
  {label: 'NFC-Platte', photo: 'photos/nfc-1.jpg', side: 1, plane: 'back'},
  {label: 'Werbevideo', photo: 'photos/werbevideo-1.jpg', side: -1, plane: 'front'},
  {label: 'Rendering', photo: 'photos/wohnung-nachher.png', side: -1, plane: 'back'},
  {label: 'NFC-Platte', photo: 'photos/nfc-2.jpg', side: 1, plane: 'front'},
];

/** Karten, die links und rechts am Handy vorbeiziehen. `plane` wählt die Tiefenebene (hinten scharf, vorn unscharf). */
export const FlyingCards: React.FC<{readonly plane: 'back' | 'front'}> = ({plane}) => {
  const frame = useCurrentFrame();
  const cfg = C[plane];
  // Die Perspektive verkleinert und verschiebt die Ebene. Damit die Karte an der gewünschten Stelle im Bild erscheint, rechnen wir zurück.
  const f = CAMERA.perspective / (CAMERA.perspective - cfg.z);
  const photoHeight = C.width * C.photoAspect;
  const height = photoHeight + 78;
  return (
    <div style={{position: 'absolute', inset: 0, perspective: CAMERA.perspective}}>
      {FLY.map((card, i) => {
        const start = T.cards + i * T.cardStep;
        if (card.plane !== plane || frame < start || frame > start + T.cardTravel) {
          return null;
        }
        const p = ramp(frame, start, start + T.cardTravel, 0, 1, EASE.drift);
        const seenX = M.width / 2 + card.side * (0.5 - cfg.x) * M.width;
        const seenY = (C.fromY + (C.toY - C.fromY) * p) * M.height;
        const x = M.width / 2 + (seenX - M.width / 2) / f;
        const y = M.height / 2 + (seenY - M.height / 2) / f;
        return (
          <div
            key={`${card.label}-${i}`}
            style={{
              position: 'absolute',
              left: x - C.width / 2,
              top: y - height / 2,
              width: C.width,
              height,
              boxSizing: 'border-box',
              padding: 10,
              borderRadius: C.radius,
              backgroundColor: COLOR.studioWhite,
              border: `1px solid ${withAlpha(COLOR.obsidian, 0.07)}`,
              boxShadow: `0 20px 50px ${withAlpha(COLOR.obsidian, 0.12)}`,
              transform: `translateZ(${cfg.z}px) rotateZ(${card.side * C.tilt * (1 - 2 * p)}deg)`,
              filter: cfg.blur > 0 ? `blur(${cfg.blur}px)` : undefined,
              fontFamily: TYPE.family,
            }}
          >
            <Img src={staticFile(card.photo)} style={{display: 'block', width: '100%', height: photoHeight - 20, objectFit: 'cover', borderRadius: C.radius - 8}} />
            <div style={{...TYPE.label, color: COLOR.obsidian, padding: '18px 8px 0'}}>{card.label}</div>
          </div>
        );
      })}
    </div>
  );
};
