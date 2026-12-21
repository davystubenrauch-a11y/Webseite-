import {Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Phone3D, phoneScreen, phoneSize} from '../../components/Phone3D';
import {COLOR, EASE, FILM2, PHONE3D, TYPE, springIn, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../motionfilm/parts';
import {BewertungsScreen, HEADLINE_CHARS, NeueSeite} from '../motionfilm/screens';
import {ChapterText, Chip, Glow, Smear, speed} from './basis';

const F = FILM2;
const T = F.t;
const [C1, C2, C3, C4] = T.chapters;
const PHONE = phoneSize(F.phone.width);
const SCREEN = phoneScreen(F.phone.width);
const FULL: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover'};

type Rect = {readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly r: number};
const mix = (a: Rect, b: Rect, p: number): Rect => ({x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, w: a.w + (b.w - a.w) * p, h: a.h + (b.h - a.h) * p, r: a.r + (b.r - a.r) * p});

/* ───────────── Kapitel 1: Website ───────────── */

const PHOTO = {x: 20, y: 960, w: 350, h: 452, r: 22};
const SCROLL = PHOTO.y - 206;

/** Die neue Seite als lange Seite: oben der Einstieg, darunter das Foto aus der Backstube. */
const LangeSeite: React.FC<{readonly scroll: number; readonly chars: number; readonly caret: boolean; readonly button: number; readonly press: number}> = ({scroll, chars, caret, button, press}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: PHONE3D.logical.width, height: PHONE3D.logical.height, overflow: 'hidden', backgroundColor: COLOR.studioWhite, fontFamily: TYPE.family}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, translate: `0px ${-scroll}px`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 390, height: 844}}>
        <NeueSeite chars={chars} caret={caret} button={button * (1 - press * 0.6)} hours={button} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 824, height: 900, backgroundColor: COLOR.studioWhite}}>
        <div style={{position: 'absolute', left: PHOTO.x, top: 40, fontSize: 38, fontWeight: 600, letterSpacing: '-0.035em', color: COLOR.obsidian}}>Aus der Backstube</div>
        <Img src={staticFile('photos/handyfoto.png')} style={{position: 'absolute', left: PHOTO.x, top: PHOTO.y - 824, width: PHOTO.w, height: PHOTO.h, objectFit: 'cover', objectPosition: '50% 42%', borderRadius: PHOTO.r}} />
        <div style={{position: 'absolute', left: PHOTO.x, top: PHOTO.y - 824 + PHOTO.h + 18, fontSize: 19, fontWeight: 500, color: COLOR.obsidian}}>Croissant und Cappuccino</div>
      </div>
    </div>
    <div style={{position: 'absolute', left: '32%', right: '32%', bottom: 9, height: 5, borderRadius: 3, backgroundColor: COLOR.obsidian}} />
  </div>
);

/** Lage des Handys in Kapitel 1. Am Ende steht es frontal, damit das Foto daraus wachsen kann. */
const phonePose = (frame: number) => {
  const W = F.web;
  const start = C1 + W.start;
  const come = springIn(frame, start, 'device');
  const land = ramp(frame, C1 + 14, C1 + W.land + 12, 0, 1, EASE.inOut);
  const idle = ramp(frame, C1, C1 + W.scroll.from, 0, 1, EASE.drift);
  const front = ramp(frame, C1 + W.scroll.from, C1 + W.scroll.to, 0, 1, EASE.inOut);
  return {
    x: -40 * (1 - land) + 20 * land * (1 - front),
    y: (1 - come) * 1100 - 250 * (1 - land) + 0 * land,
    s: 1.95 + (1 - 1.95) * land + 0.02 * idle * (1 - front) + 0.06 * front,
    rx: 34 * (1 - come) + 16 * (1 - land) + 5 * land * (1 - front),
    ry: -26 * (1 - land) - (20 - 9 * idle) * land * (1 - front),
    rz: 9 * (1 - land) + 2 * land * (1 - front),
  };
};

/** Rechteck des Fotos im Bild, wenn das Handy frontal steht. */
const photoRect = (): Rect => {
  const p = phonePose(C2);
  const cx = F.phone.x + p.x;
  const cy = F.phone.y + p.y;
  const k = SCREEN.factor * p.s;
  return {
    x: cx + (SCREEN.inset - PHONE.width / 2) * p.s + PHOTO.x * k,
    y: cy + (SCREEN.inset - PHONE.height / 2) * p.s + (PHOTO.y - SCROLL) * k,
    w: PHOTO.w * k,
    h: PHOTO.h * k,
    r: PHOTO.r * k,
  };
};

/** Karte "Neue Reservierung": kommt aus dem Knopf und schwebt vor dem Handy. */
const Reservierung: React.FC = () => {
  const frame = useCurrentFrame();
  const W = F.web;
  const p = springIn(frame, C1 + W.note, 'card');
  const gone = ramp(frame, C1 + W.noteOut, C1 + W.noteOut + 14, 0, 1, EASE.in);
  const check = ramp(frame, C1 + W.note + 10, C1 + W.note + 24, 0, 1, EASE.out);
  if (frame < C1 + W.note || gone >= 1) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: 880,
        top: 716,
        width: 560,
        height: 150,
        boxSizing: 'border-box',
        padding: '0 30px',
        borderRadius: 28,
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        backgroundColor: COLOR.studioWhite,
        boxShadow: `0 40px 90px ${withAlpha(COLOR.obsidian, 0.28)}, 0 0 0 1px ${withAlpha(COLOR.obsidian, 0.05)}`,
        fontFamily: TYPE.family,
        opacity: Math.min(1, p * 2) * (1 - gone),
        transform: `translate(${(1 - p) * 330 - gone * 260}px, ${(1 - p) * 60 + Math.sin(frame / 24) * 5}px) scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * 9}deg)`,
        filter: p < 0.97 || gone > 0 ? `blur(${(Math.max(0, 1 - p) + gone) * 14}px)` : undefined,
      }}
    >
      <div style={{width: 78, height: 78, flex: 'none', borderRadius: 24, backgroundColor: COLOR.obsidian, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={42} height={42} viewBox="0 0 20 20">
          <path d="M4 10.4l4 4 8-8.6" fill="none" stroke={COLOR.textOnDark} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={18} strokeDashoffset={18 * (1 - check)} />
        </svg>
      </div>
      <div style={{whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 35, fontWeight: 600, letterSpacing: '-0.03em', color: COLOR.obsidian}}>Neue Reservierung</div>
        <div style={{fontSize: 27, fontWeight: 500, letterSpacing: '-0.01em', color: COLOR.mutedGray, marginTop: 6}}>Heute, 10:30 · Tisch für 2</div>
      </div>
    </div>
  );
};

/** Tippstelle: Ring wächst um den Finger-Punkt. */
const Tipp: React.FC<{readonly x: number; readonly y: number; readonly from: {readonly x: number; readonly y: number}; readonly start: number; readonly end: number; readonly click: number}> = ({x, y, from, start, end, click}) => {
  const frame = useCurrentFrame();
  const go = ramp(frame, start, end, 0, 1, EASE.inOut);
  const press = ramp(frame, click - 3, click + 1, 0, 1, EASE.out) * (1 - ramp(frame, click + 2, click + 12, 0, 1, EASE.out));
  const ring = ramp(frame, click, click + 26, 0, 1, EASE.out);
  const gone = ramp(frame, click + 14, click + 24, 0, 1, EASE.in);
  if (frame < start || gone >= 1) {
    return null;
  }
  return (
    <div style={{position: 'absolute', left: from.x + (x - from.x) * go, top: from.y + (y - from.y) * go, opacity: Math.min(1, go * 5) * (1 - gone)}}>
      <div style={{position: 'absolute', left: -90, top: -90, width: 180, height: 180, borderRadius: '50%', border: `3px solid ${COLOR.textOnDark}`, scale: 0.2 + ring, opacity: ring > 0 ? 1 - ring : 0}} />
      <div style={{position: 'absolute', left: -25, top: -25, width: 50, height: 50, borderRadius: '50%', backgroundColor: withAlpha(COLOR.studioWhite, 0.85), boxShadow: `0 6px 22px ${withAlpha(COLOR.obsidian, 0.45)}, inset 0 0 0 2px ${withAlpha(COLOR.obsidian, 0.12)}`, scale: 1 - press * 0.32}} />
    </div>
  );
};

export const KapitelWebsite: React.FC = () => {
  const frame = useCurrentFrame();
  const W = F.web;
  const p = phonePose(frame);
  const fall = ramp(frame, C2, C2 + 22, 0, 1, EASE.in);
  const local = frame - C1;
  const chars = Math.max(0, Math.min(HEADLINE_CHARS, Math.floor((local - W.typing) / W.typingPerChar)));
  const scroll = ramp(frame, C1 + W.scroll.from + 2, C1 + W.scroll.to, 0, SCROLL, EASE.inOut);
  const press = ramp(local, W.click - 2, W.click + 2, 0, 1, EASE.out) * (1 - ramp(local, W.click + 2, W.click + 14, 0, 1, EASE.out));
  return (
    <>
      <Smear y={speed((f) => phonePose(f).y, frame) + fall * 50} style={{inset: 0}}>
        <AbsoluteFill style={{perspective: F.perspective}}>
          <Phone3D
            width={F.phone.width}
            rotateX={p.rx - fall * 26}
            rotateY={p.ry}
            rotateZ={p.rz + fall * 7}
            scale={p.s * (1 - fall * 0.12)}
            translate={{x: p.x + fall * 60, y: p.y + fall * 1300}}
            shadow={0.6 * ramp(frame, C1 + W.land - 10, C1 + W.land + 12, 0, 1, EASE.out) * (1 - fall)}
            style={{left: F.phone.x - PHONE.width / 2, top: F.phone.y - PHONE.height / 2}}
          >
            <LangeSeite scroll={scroll} chars={chars} caret={local >= 0 && local < W.button + 8} button={springIn(local, W.button, 'card')} press={press} />
          </Phone3D>
        </AbsoluteFill>
      </Smear>
      <Tipp x={1284} y={776} from={{x: 1660, y: 1080}} start={C1 + W.cursor.from} end={C1 + W.cursor.to} click={C1 + W.click} />
      <Reservierung />
      <ChapterText title="Website" sub={['Vom ersten Blick', 'zur Reservierung.']} start={C1 + 30} out={C2 - 14} />
    </>
  );
};

/* ───────────── Das Bild, das durch Kapitel 2 bis 4 wandert ───────────── */

/** Lage des großen Bildes: wächst aus dem Handyfoto, füllt im Kapitel 3 alles, zieht sich in Kapitel 4 zurück. */
const panelRect = (frame: number): Rect => {
  const P = F.panel;
  const a = mix(photoRect(), P.video, ramp(frame, C2, C2 + F.video.grow, 0, 1, EASE.inOut));
  const b = mix(a, P.full, ramp(frame, C3, C3 + F.render.grow, 0, 1, EASE.inOut));
  return mix(b, P.nfc, ramp(frame, C4, C4 + F.nfc.shrink, 0, 1, EASE.inOut));
};

const CLIPS: readonly {readonly file: string; readonly thumb: string; readonly trim: number; readonly label: string}[] = [
  {file: 'plates/foto-lebt-60.mp4', thumb: 'photos/handyfoto.png', trim: 30, label: 'Licht'},
  {file: 'plates/foto-fahrt-60.mp4', thumb: 'photos/handyfoto.png', trim: 110, label: 'Kamerafahrt'},
  {file: 'plates/foto-makro-60.mp4', thumb: 'photos/clip-makro.jpg', trim: 60, label: 'Nahaufnahme'},
  {file: 'plates/foto-milch-60.mp4', thumb: 'photos/clip-milch.jpg', trim: 100, label: 'Schnitt'},
];

/** Kapitel 2: Das Handyfoto wird zum Film, vier Einstellungen auf halben Schlägen. */
const BildVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const V = F.video;
  const flash = ramp(frame, C2 + V.cuts[0], C2 + V.cuts[0] + 14, 1, 0, EASE.out);
  return (
    <>
      <Img src={staticFile('photos/handyfoto.png')} style={{...FULL, objectPosition: '50% 42%', scale: ramp(frame, C2, C2 + V.cuts[0], 1, 1.05, EASE.drift)}} />
      {CLIPS.map((clip, i) => {
        const from = C2 + V.cuts[i];
        const to = i < CLIPS.length - 1 ? C2 + V.cuts[i + 1] : C3 + 30;
        if (frame < from || frame >= to) {
          return null;
        }
        const punch = ramp(frame, from, from + 16, 1.16, 1.04, EASE.out) + ramp(frame, from, to, 0, 0.05, EASE.drift);
        return <Video key={clip.file} from={from} durationInFrames={to - from} trimBefore={clip.trim} src={staticFile(clip.file)} muted objectFit="cover" style={{...FULL, objectPosition: i === 3 ? '50% 62%' : '50% 42%', scale: punch}} />;
      })}
      <AbsoluteFill style={{backgroundColor: COLOR.studioWhite, opacity: frame >= C2 + V.cuts[0] ? flash * 0.85 : 0}} />
    </>
  );
};

/** Sucher-Ecken wie in einer Kamera, solange es noch ein Foto ist. */
const Sucher: React.FC<{readonly rect: Rect}> = ({rect}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, C2 + 12, C2 + 30, 0, 1, EASE.out) * (1 - ramp(frame, C2 + F.video.cuts[0] - 2, C2 + F.video.cuts[0] + 6, 0, 1, EASE.in));
  if (p <= 0) {
    return null;
  }
  const m = 70 - 26 * p;
  const l = 64;
  const {w, h} = rect;
  const d = `M${m} ${m + l}V${m}H${m + l} M${w - m - l} ${m}H${w - m}V${m + l} M${w - m} ${h - m - l}V${h - m}H${w - m - l} M${m + l} ${h - m}H${m}V${h - m - l}`;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: rect.x, top: rect.y, opacity: p}}>
      <path d={d} fill="none" stroke={COLOR.textOnDark} strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

/** Schnittleiste vor dem Bild: Einstellungen, Musikspur, Abspielkopf. */
const Schnittleiste: React.FC = () => {
  const frame = useCurrentFrame();
  const V = F.video;
  const p = springIn(frame, C2 + V.timeline, 'device');
  const gone = ramp(frame, C2 + V.out, C2 + V.out + 14, 0, 1, EASE.in);
  if (frame < C2 + V.timeline || gone >= 1) {
    return null;
  }
  const w = 830;
  const pad = 22;
  const inner = w - 2 * pad;
  const seg = (inner - 3 * 8) / 4;
  const local = frame - C2;
  const index = V.cuts.filter((c) => local >= c).length;
  const from = index === 0 ? V.timeline : V.cuts[index - 1];
  const to = index < V.cuts.length ? V.cuts[index] : V.out + 6;
  const run = index === 0 ? 0 : (index - 1 + Math.min(1, (local - from) / (to - from))) / 4;
  return (
    <div
      style={{
        position: 'absolute',
        left: 680,
        top: 770,
        width: w,
        height: 206,
        borderRadius: 26,
        backgroundColor: COLOR.obsidian,
        boxShadow: `0 50px 100px ${withAlpha(COLOR.obsidian, 0.4)}, inset 0 0 0 1px ${withAlpha(COLOR.textOnDark, 0.12)}`,
        opacity: Math.min(1, p * 2) * (1 - gone),
        transform: `perspective(1600px) translate3d(${(1 - p) * -240 - gone * 300}px, ${(1 - p) * 160 + Math.sin(frame / 27) * 5}px, 0) rotateY(${(1 - p) * 34 + 5}deg) rotateX(${3 + (1 - p) * 20}deg)`,
        filter: p < 0.97 || gone > 0 ? `blur(${(Math.max(0, 1 - p) + gone) * 12}px)` : undefined,
      }}
    >
      {CLIPS.map((clip, i) => {
        const q = springIn(frame, C2 + V.cuts[i] - 4, 'card');
        const active = index - 1 === i;
        return (
          <div key={i} style={{position: 'absolute', left: pad + i * (seg + 8), top: pad, width: seg, height: 104, borderRadius: 12, overflow: 'hidden', backgroundColor: COLOR.graphiteCard}}>
            <Img src={staticFile(clip.thumb)} style={{...FULL, objectPosition: i === 1 ? '20% 52%' : '50% 42%', scale: i === 1 ? 1.7 : 1.05, clipPath: `inset(0 ${(1 - Math.min(1, q)) * 100}% 0 0)`, opacity: active ? 1 : 0.55}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 12, boxShadow: `inset 0 0 0 ${active ? 3 : 1}px ${withAlpha(COLOR.textOnDark, active ? 1 : 0.14)}`}} />
          </div>
        );
      })}
      <svg width={inner} height={44} style={{position: 'absolute', left: pad, top: pad + 118}}>
        {Array.from({length: 98}, (_, i) => {
          const amp = 5 + 17 * Math.abs(Math.sin(i * 0.71) * Math.cos(i * 0.29 + 0.4)) + 3 * Math.abs(Math.sin(i * 2.3));
          return <rect key={i} x={i * (inner / 98)} y={22 - amp * p} width={4} height={2 * amp * p} rx={2} fill={COLOR.textOnDark} opacity={i / 98 <= run ? 1 : 0.26} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: pad + inner * run - 2, top: 8, width: 4, height: 190, borderRadius: 2, backgroundColor: COLOR.studioWhite, boxShadow: `0 0 18px ${withAlpha(COLOR.studioWhite, 0.7)}`}} />
    </div>
  );
};

/** Kapitel 3: dieselbe Kamera, drei Zustände, dazwischen läuft eine Lichtkante. */
const LAYERS = [
  {photo: 'photos/cafe-vorher.png', label: 'Handyfoto', color: COLOR.textOnDark, shade: COLOR.obsidian, strength: 0.62},
  {photo: 'photos/cafe-entwurf.png', label: 'Entwurf', color: COLOR.textOnDark, shade: COLOR.graphiteCard, strength: 0.9},
  {photo: 'photos/cafe-nachher.png', label: 'Rendering', color: COLOR.obsidian, shade: COLOR.studioWhite, strength: 0.86},
] as const;

const BildRendering: React.FC = () => {
  const frame = useCurrentFrame();
  const R = F.render;
  const arrive = ramp(frame, C3, C3 + R.grow, 0, 1, EASE.inOut);
  const wipes = [1, ramp(frame, C3 + R.wipe1.from, C3 + R.wipe1.to, 0, 1, EASE.inOut), ramp(frame, C3 + R.wipe2.from, C3 + R.wipe2.to, 0, 1, EASE.inOut)];
  const push = ramp(frame, C3, C4, 1, 1.09, EASE.drift) + ramp(frame, C4 - 14, C4 + F.nfc.swap, 0, 1.1, EASE.in);
  return (
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(${(1 - arrive) * 100}% 0 0 0)`, overflow: 'hidden'}}>
      {LAYERS.map((layer, i) => {
        if (wipes[i] <= 0 || (i < 2 && wipes[i + 1] >= 1)) {
          return null;
        }
        return (
          <div key={layer.photo} style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - wipes[i]) * 100}% 0 0)`}}>
            <Img src={staticFile(layer.photo)} style={{...FULL, objectPosition: '50% 58%', transformOrigin: '30% 66%', scale: push}} />
            <AbsoluteFill style={{backgroundImage: `linear-gradient(to right, ${withAlpha(layer.shade, layer.strength)} 0%, ${withAlpha(layer.shade, layer.strength * 0.72)} 30%, ${withAlpha(layer.shade, 0)} 58%)`}} />
            <ChapterText title="Rendering" sub={['Der Umbau, bevor', 'er anfängt.']} start={C3 + 12} out={C4 - 14} color={layer.color} subColor={layer.color} />
            <div style={{position: 'absolute', right: F.margin, top: F.margin, padding: '14px 24px', borderRadius: 14, fontFamily: TYPE.family, ...F.type.chip, fontSize: 30, backgroundColor: i === 1 ? COLOR.studioWhite : COLOR.obsidian, color: i === 1 ? COLOR.obsidian : COLOR.textOnDark}}>{layer.label}</div>
          </div>
        );
      })}
      {[1, 2].map((i) => {
        const w = wipes[i];
        if (w <= 0 || w >= 1) {
          return null;
        }
        const glow = Math.sin(Math.PI * w);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', top: 0, bottom: 0, left: `${w * 100}%`, width: 520, translate: '-100% 0', backgroundImage: `linear-gradient(to right, transparent, ${withAlpha(COLOR.studioWhite, 0.42)})`, opacity: glow}} />
            <div style={{position: 'absolute', top: 0, bottom: 0, left: `${w * 100}%`, width: 6, translate: '-3px 0', backgroundColor: COLOR.studioWhite, boxShadow: `0 0 40px 10px ${withAlpha(COLOR.studioWhite, 0.8)}`}} />
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Kapitel 4: die Platte auf dem Tisch. */
const BildPlatte: React.FC = () => {
  const frame = useCurrentFrame();
  const N = F.nfc;
  const zoom = ramp(frame, C4 + N.swap, C4 + 40, 1.9, 1.06, EASE.out) + ramp(frame, C4 + 40, T.wall, 0, 0.06, EASE.drift);
  const depth = ramp(frame, C4 + N.lift.from, C4 + N.lift.to, 0, 1, EASE.inOut);
  const pulse = frame - (C4 + N.tap);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Img src={staticFile('photos/nfc-1-gross.jpg')} style={{...FULL, scale: zoom, rotate: `${ramp(frame, C4 + N.swap, C4 + 46, 9, 0, EASE.out)}deg`, filter: depth > 0 ? `blur(${depth * 7}px)` : undefined}} />
      {pulse >= 0
        ? Array.from({length: N.pulses}, (_, i) => {
            const q = ramp(pulse, i * N.pulseStep, i * N.pulseStep + 46, 0, 1, EASE.out);
            return q > 0 && q < 1 ? (
              <div key={i} style={{position: 'absolute', left: '49%', top: '62%', width: 900, height: 900, translate: '-50% -50%', borderRadius: '50%', border: `${7 * (1 - q) + 1}px solid ${withAlpha(COLOR.obsidian, 0.8)}`, scale: 0.12 + q, opacity: 1 - q}} />
            ) : null;
          })
        : null}
    </div>
  );
};

/** Handy in Kapitel 4: tippt die Platte an, hebt ab, zeigt die Bewertung. */
const HandyTipp: React.FC = () => {
  const frame = useCurrentFrame();
  const N = F.nfc;
  const L = {from: C4 + N.lift.from, to: C4 + N.lift.to};
  const x = (f: number) => (1 - springIn(f, C4 + N.phone, 'device')) * 1100;
  const come = springIn(frame, C4 + N.phone, 'device');
  const down = ramp(frame, C4 + N.tap - 16, C4 + N.tap, 0, 1, EASE.in) * (1 - ramp(frame, L.from, L.to, 0, 1, EASE.inOut));
  const lift = ramp(frame, L.from, L.to, 0, 1, EASE.inOut);
  const idle = ramp(frame, L.to, T.wall, 0, 1, EASE.drift);
  const opened = ramp(frame, C4 + N.tap + 4, C4 + N.tap + 20, 0, 1, EASE.out);
  if (frame < C4 + N.phone) {
    return null;
  }
  return (
    <Smear x={speed(x, frame)} style={{inset: 0}}>
      <AbsoluteFill style={{perspective: F.perspective}}>
        <Phone3D
          width={F.phone.width}
          rotateX={46 * (1 - lift) + 3 * lift - 3 * idle}
          rotateY={-10 * (1 - lift) - 13 * lift + 8 * idle}
          rotateZ={-34 * (1 - lift) + 3 * lift - 2 * idle}
          scale={0.98 - 0.16 * down + 0.1 * lift + 0.03 * idle}
          translate={{x: x(frame) + 250 * (1 - lift) - 26 * lift - down * 130, y: 250 * (1 - lift) + 30 * lift - (1 - come) * 100 - down * 70}}
          shadow={0}
          style={{left: F.phone.x - PHONE.width / 2, top: F.phone.y - PHONE.height / 2}}
        >
          {/* Sperrbildschirm, bis das Handy die Platte berührt */}
          <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.obsidian, fontFamily: TYPE.family, textAlign: 'center', color: COLOR.textOnDark}}>
            <Img src={staticFile('photos/glow/abend.png')} style={{...FULL, filter: 'blur(26px) saturate(1.5) brightness(1.25)', scale: 1.3}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 108, fontSize: 104, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 1}}>10:52</div>
          </div>
          <div style={{position: 'absolute', inset: 0, clipPath: `circle(${opened * 130}% at 50% 8%)`}}>
            <BewertungsScreen stars={[0, 1, 2, 3, 4].map((i) => springIn(frame, C4 + N.stars + i * N.starStep, 'card'))} />
          </div>
        </Phone3D>
      </AbsoluteFill>
    </Smear>
  );
};

/* ───────────── Schlusswand ───────────── */

const WALL: readonly (readonly (readonly [string, string])[])[] = [
  [['photos/wohnung-nachher.png', '50% 62%'], ['photos/rendering-1.jpg', '50% 50%'], ['photos/clip-milch.jpg', '50% 60%'], ['photos/cafe-entwurf.png', '50% 58%'], ['photos/werbevideo-1.jpg', '50% 70%']],
  [['photos/clip-makro.jpg', '50% 50%'], ['photos/cafe-nachher.png', '50% 58%'], ['photos/handyfoto.png', '50% 42%'], ['web', ''], ['photos/rendering-1.jpg', '30% 50%']],
  [['photos/cafe-vorher.png', '50% 58%'], ['web', ''], ['platte', ''], ['photos/cafe-nachher.png', '50% 66%'], ['photos/clip-milch.jpg', '50% 60%']],
  [['photos/werbevideo-1.jpg', '50% 30%'], ['photos/clip-milch.jpg', '50% 60%'], ['photos/wohnung-nachher.png', '50% 62%'], ['photos/clip-makro.jpg', '50% 50%'], ['photos/cafe-entwurf.png', '50% 58%']],
  [['photos/rendering-1.jpg', '50% 50%'], ['photos/cafe-entwurf.png', '50% 58%'], ['photos/cafe-nachher.png', '50% 50%'], ['photos/handyfoto.png', '50% 42%'], ['web', '']],
];

/** 1040–1114: Die Kamera fährt zurück, das Bild wird eine Kachel von vielen, dann fällt alles in einen Punkt: das Logo. */
const wallPose = (frame: number) => {
  const out = ramp(frame, T.wall - 6, T.wall + T.wallIn, 0, 1, EASE.inOut);
  const c = ramp(frame, T.collapse.from, T.collapse.to, 0, 1, EASE.in);
  return {out, c, s: (1 + (F.wall.scale - 1) * out) * (1 - c * 0.985)};
};

const Wand: React.FC<{readonly children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const P = F.panel.nfc;
  const {out, c, s} = wallPose(frame);
  if (out <= 0) {
    return <>{children}</>;
  }
  const px = P.x + P.w / 2;
  const py = P.y + P.h / 2;
  const go = ramp(frame, T.wall, T.collapse.to, 0, 1, EASE.drift);
  const tx = (F.width / 2 - px) * out;
  const ty = (F.height / 2 - py) * out;
  return (
    <AbsoluteFill style={{perspective: F.perspective * 1.4, filter: c > 0.02 ? `blur(${c * 16}px)` : undefined}}>
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          transformOrigin: `${px}px ${py}px`,
          transform: `translate(${tx}px, ${ty}px) rotateX(${F.wall.rotateX * out}deg) rotateZ(${F.wall.rotateZ * out - c * 40}deg) scale(${s})`,
        }}
      >
        {WALL.map((column, i) =>
          column.map(([photo, position], j) => {
            if (photo === 'platte') {
              return null;
            }
            // Spalten laufen gegeneinander, damit die Wand nie steht.
            const slide = (i % 2 === 0 ? -1 : 1) * go * F.wall.drift * (i === 2 ? 0 : 1);
            // Zu Beginn liegen die Nachbarn weit außerhalb des Bildes und rücken mit der Rückfahrt heran.
            const spread = 1 + 1.7 * (1 - out);
            const x = P.x + (i - 2) * (P.w + F.wall.gap) * spread;
            const y = P.y + (j - 2) * (P.h + F.wall.gap) * spread + (i % 2 === 0 ? 0 : 240) + slide;
            return (
              <div key={`${i}-${j}`} style={{position: 'absolute', left: x, top: y, width: P.w, height: P.h, borderRadius: 60, overflow: 'hidden', backgroundColor: COLOR.studioWhite, boxShadow: `0 60px 120px ${withAlpha(COLOR.obsidian, 0.2)}`}}>
                {photo === 'web' ? (
                  <div style={{position: 'absolute', left: 0, top: 0, width: 390, height: 844, transformOrigin: '0 0', scale: P.w / 390}}>
                    <NeueSeite />
                  </div>
                ) : (
                  <Img src={staticFile(photo)} style={{...FULL, objectPosition: position}} />
                )}
              </div>
            );
          }),
        )}
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Kapitel 2 bis 4 und die Wand: ein einziges Bild, das nie verschwindet. */
export const WanderndesBild: React.FC = () => {
  const frame = useCurrentFrame();
  const rect = panelRect(frame);
  const swap = C4 + F.nfc.swap;
  // Unschärfe auf dem Weg: Wachsen und Schrumpfen, dazu der Sturz in den Tisch.
  const grow = Math.abs(speed((f) => panelRect(f).w, frame));
  const dive = ramp(frame, C4 - 8, swap, 0, 1, EASE.in) * (frame < swap ? 1 : 0) + (frame >= swap ? ramp(frame, swap, swap + 12, 1, 0, EASE.out) : 0);
  const tilt = ramp(frame, C2 + 4, C2 + F.video.grow, 0, 1, EASE.inOut) * (1 - ramp(frame, C3 - 4, C3 + 16, 0, 1, EASE.inOut));
  const tilt4 = ramp(frame, C4 + 8, C4 + F.nfc.shrink + 6, 0, 1, EASE.inOut) * (1 - ramp(frame, T.wall - 12, T.wall + 6, 0, 1, EASE.inOut));
  const sway = Math.sin((frame - C2) / 46);
  const panel = (
    <div style={{position: 'absolute', inset: 0, perspective: tilt + tilt4 > 0 ? F.perspective : undefined}}>
      <div
        style={{
          position: 'absolute',
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          borderRadius: rect.r,
          overflow: 'hidden',
          backgroundColor: COLOR.graphiteCard,
          boxShadow: `0 60px 130px ${withAlpha(COLOR.obsidian, 0.34)}`,
          transform: tilt + tilt4 > 0 ? `rotateY(${(-9 + sway * 3) * tilt + (-7 + sway * 2) * tilt4}deg) rotateX(${2.5 * tilt + 2 * tilt4}deg)` : undefined,
        }}
      >
        <Smear x={grow * 0.5 + dive * 34} y={grow * 0.3 + dive * 34} style={{inset: 0}}>
          {frame < C3 + F.render.grow + 2 ? <BildVideo /> : null}
          {frame >= C3 && frame < swap ? <BildRendering /> : null}
          {frame >= swap ? <BildPlatte /> : null}
        </Smear>
      </div>
    </div>
  );
  return (
    <>
      <Wand>
        {panel}
        {frame >= C4 ? <HandyTipp /> : null}
      </Wand>
      {frame < C3 ? (
        <>
          <Sucher rect={rect} />
          <Schnittleiste />
          {CLIPS.map((clip, i) => (
            <Chip key={clip.label} text={clip.label} x={[1600, 930, 1570, 960][i]} y={[150, 180, 610, 340][i]} start={C2 + F.video.cuts[i] + 2} out={i < 3 ? C2 + F.video.cuts[i + 1] - 4 : C2 + F.video.out - 6} dark={i % 2 === 1} />
          ))}
          <ChapterText title="Werbevideo" sub={['Aus einem Handyfoto', 'wird ein Film.']} start={C2 + 4} out={C3 - 14} />
        </>
      ) : null}
      {frame >= C4 + 10 && frame < T.wall + 20 ? <ChapterText title="NFC-Platte" sub={['Handy dranhalten.', 'Bewertung da.']} start={C4 + 16} out={T.wall - 14} /> : null}
    </>
  );
};

/** Farblicht des hellen Teils, je Kapitel aus dem gezeigten Foto. */
export const LichtHell: React.FC = () => {
  const frame = useCurrentFrame();
  const on = (from: number, to: number) => ramp(frame, from, from + 30, 0, 1, EASE.inOut) * (1 - ramp(frame, to, to + 30, 0, 1, EASE.inOut));
  const rise = (from: number) => ramp(frame, from, from + 44, 260, 0, EASE.out);
  return (
    <>
      <Glow name="cafe" opacity={(frame < C1 + 30 ? 1 : 0) * F.glow.light + (frame >= C1 + 30 ? on(C1, C2) * F.glow.light : 0)} />
      <Glow name="foto" opacity={on(C2, C3) * F.glow.light} shift={rise(C2)} />
      <Glow name="nfc" opacity={on(C4, T.wall) * F.glow.light} shift={rise(C4)} />
      <Glow name="foto" side="bottom" opacity={on(T.wall, F.frames + 40) * F.glow.light} shift={rise(T.wall)} />
    </>
  );
};
