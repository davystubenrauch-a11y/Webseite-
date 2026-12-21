import React, {useId} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLOR, EASE, FILM2, TYPE, springIn, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../motionfilm/parts';

const F = FILM2;

/** Geschwindigkeit einer Bewegung in px pro Frame. */
export const speed = (at: (frame: number) => number, frame: number) => at(frame + 0.5) - at(frame - 0.5);

/**
 * Bewegungsunschärfe in Bewegungsrichtung: x und y sind px pro Frame. Ein Durchgang statt vieler Teilbilder,
 * deshalb auch bei großen Flächen schnell.
 */
export const Smear: React.FC<{readonly x?: number; readonly y?: number; readonly style?: React.CSSProperties; readonly children: React.ReactNode}> = ({x = 0, y = 0, style, children}) => {
  const id = `smear-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const sx = Math.min(60, Math.abs(x) * F.shutter);
  const sy = Math.min(60, Math.abs(y) * F.shutter);
  const on = sx > 0.6 || sy > 0.6;
  return (
    <>
      {on ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${sx} ${sy}`} />
          </filter>
        </svg>
      ) : null}
      <div style={{position: 'absolute', ...style, filter: on ? `url(#${id})` : undefined}}>{children}</div>
    </>
  );
};

type TextStyle = {readonly fontSize: number; readonly lineHeight: number; readonly letterSpacing: string; readonly fontWeight: number};

/** Buchstaben kommen einzeln von unten: gekippt und unscharf, dann scharf. Abgang nach oben. */
export const Letters: React.FC<{readonly text: string; readonly start: number; readonly out?: number; readonly type: TextStyle; readonly color: string; readonly style?: React.CSSProperties}> = ({
  text,
  start,
  out,
  type,
  color,
  style,
}) => {
  const frame = useCurrentFrame();
  const L = F.letter;
  return (
    <div style={{fontFamily: TYPE.family, ...type, color, whiteSpace: 'pre', perspective: 900, ...style}}>
      {[...text].map((char, i) => {
        const at = start - 1 + i * L.stagger;
        const p = ramp(frame, at, at + L.frames, 0, 1, EASE.out);
        const gone = out === undefined ? 0 : ramp(frame, out + i * L.stagger * 0.4, out + i * L.stagger * 0.4 + 10, 0, 1, EASE.in);
        const blur = (1 - p) * L.blur + gone * L.blur;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: Math.min(1, p * 1.5) * (1 - gone),
              transform: p < 1 || gone > 0 ? `translateY(${(1 - p) * L.rise - gone * L.rise}em) rotateX(${-(1 - p) * L.rotate}deg)` : undefined,
              transformOrigin: '50% 100%',
              filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
};

export type GlowName = 'cafe' | 'alt' | 'foto' | 'nfc' | 'abend' | 'wohnung';

/**
 * Farblicht: ein echtes Foto, bis zur Unkenntlichkeit weichgezeichnet, das langsam wandert.
 * Die Farbe kommt damit immer aus dem Bild, das gerade gezeigt wird.
 */
export const Glow: React.FC<{readonly name: GlowName; readonly opacity: number; readonly side?: 'right' | 'bottom' | 'center'; readonly shift?: number}> = ({name, opacity, side = 'right', shift = 0}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.001) {
    return null;
  }
  const turn = Math.sin(frame / 95) * 9;
  const moveX = Math.sin(frame / 70) * 90;
  const moveY = Math.cos(frame / 83) * 70;
  const mask =
    side === 'right'
      ? 'radial-gradient(ellipse 78% 92% at 88% 60%, black 0%, rgba(0,0,0,0.75) 34%, transparent 100%)'
      : side === 'bottom'
        ? 'radial-gradient(ellipse 90% 62% at 50% 112%, black 0%, rgba(0,0,0,0.6) 45%, transparent 100%)'
        : 'radial-gradient(ellipse 62% 58% at 50% 54%, black 0%, rgba(0,0,0,0.55) 42%, transparent 100%)';
  return (
    <AbsoluteFill style={{opacity, maskImage: mask, WebkitMaskImage: mask, translate: `0px ${shift}px`}}>
      <Img
        src={staticFile(`photos/glow/${name}.png`)}
        style={{position: 'absolute', left: -300, top: -300, width: F.width + 600, height: F.height + 600, filter: `blur(${F.glow.blur}px) saturate(${F.glow.saturate}) brightness(${side === 'right' ? 1 : F.glow.lift})`, transform: `translate(${moveX}px, ${moveY}px) rotate(${turn}deg)`}}
      />
    </AbsoluteFill>
  );
};

/** Kleine Karte mit kurzem Text (Eckradius 14), schwebt im Raum. */
export const Chip: React.FC<{readonly text: string; readonly x: number; readonly y: number; readonly start: number; readonly out?: number; readonly dark?: boolean}> = ({text, x, y, start, out, dark = true}) => {
  const frame = useCurrentFrame();
  const p = springIn(frame, start, 'card');
  const gone = out === undefined ? 0 : ramp(frame, out, out + 10, 0, 1, EASE.in);
  if (frame < start || gone >= 1) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        padding: '13px 22px',
        borderRadius: 14,
        fontFamily: TYPE.family,
        ...F.type.chip,
        whiteSpace: 'nowrap',
        backgroundColor: dark ? COLOR.obsidian : COLOR.studioWhite,
        color: dark ? COLOR.textOnDark : COLOR.obsidian,
        boxShadow: `0 16px 40px ${withAlpha(COLOR.obsidian, 0.22)}`,
        opacity: Math.min(1, p * 2) * (1 - gone),
        transform: `translateY(${(1 - p) * 40 + Math.sin((frame - start) / 26) * 5 - gone * 24}px) scale(${0.82 + 0.18 * p})`,
        filter: p < 0.98 ? `blur(${Math.max(0, 1 - p) * 10}px)` : undefined,
      }}
    >
      {text}
    </div>
  );
};

const FIELDS = ['Website', 'Werbevideo', 'Rendering', 'NFC-Platte'] as const;

/** Leiste unten: zeigt durchgehend, um welche Leistung es gerade geht. Im aktiven Feld läuft ein Lichtstrich mit. */
export const Bar: React.FC = () => {
  const frame = useCurrentFrame();
  const B = F.bar;
  const width = F.width - F.margin - B.left;
  const field = (width - 3 * B.gap) / 4;
  const starts = F.t.chapters;
  const end = F.t.wall;
  const appear = springIn(frame, starts[0] + 2, 'card');
  const leave = ramp(frame, end - 2, end + 14, 0, 1, EASE.in);
  const total = ramp(frame, starts[0], end, 0, 1, (t) => t);
  const ticks = Math.floor(width / B.tick);
  return (
    <div style={{position: 'absolute', left: B.left, top: B.top, width, opacity: 1 - leave, translate: `0px ${(1 - appear) * 150 + leave * 120}px`}}>
      {FIELDS.map((name, i) => {
        const from = starts[i];
        const to = i < 3 ? starts[i + 1] : end;
        const on = ramp(frame, from - 4, from + 10, 0, 1, EASE.out) * (1 - ramp(frame, to - 4, to + 10, 0, 1, EASE.out));
        const run = (frame - from) / (to - from);
        return (
          <div
            key={name}
            style={{
              position: 'absolute',
              left: i * (field + B.gap),
              top: 0,
              width: field,
              height: B.height,
              borderRadius: B.radius,
              overflow: 'hidden',
              backgroundColor: COLOR.studioWhite,
              boxShadow: `0 10px 30px ${withAlpha(COLOR.obsidian, 0.1)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: TYPE.family,
              ...F.type.bar,
            }}
          >
            <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.obsidian, clipPath: `inset(0 ${(1 - on) * 100}% 0 0)`}} />
            {on > 0.4 ? (
              <>
                <div style={{position: 'absolute', left: `${run * 100}%`, top: 0, width: 130, height: '100%', translate: '-100% 0', backgroundImage: `linear-gradient(to right, transparent, ${withAlpha(COLOR.textOnDark, 0.34)})`}} />
                <div style={{position: 'absolute', left: `${run * 100}%`, top: 0, width: 2, height: '100%', backgroundColor: COLOR.textOnDark}} />
              </>
            ) : null}
            <span style={{position: 'relative', color: on > 0.5 ? COLOR.textOnDark : COLOR.obsidian}}>{name}</span>
          </div>
        );
      })}
      <svg width={width} height={B.rulerHeight} style={{position: 'absolute', left: 0, top: B.height + B.rulerGap}}>
        {Array.from({length: ticks + 1}, (_, i) => (
          <rect key={i} x={i * B.tick} y={0} width={1.6} height={B.rulerHeight} fill={COLOR.obsidian} opacity={i / ticks <= total ? 0.85 : 0.22} />
        ))}
      </svg>
    </div>
  );
};

/** Titel und ein erklärender Satz, links. */
export const ChapterText: React.FC<{readonly title: string; readonly sub: readonly string[]; readonly start: number; readonly out: number; readonly color?: string; readonly subColor?: string}> = ({
  title,
  sub,
  start,
  out,
  color = COLOR.obsidian,
  subColor = COLOR.obsidian,
}) => (
  <div style={{position: 'absolute', left: F.margin, top: F.text.top, width: F.text.width}}>
    <Letters text={title} start={start} out={out} type={F.type.title} color={color} style={{marginLeft: -6}} />
    <div style={{height: 30}} />
    {sub.map((line, i) => (
      <Letters key={line} text={line} start={start + 14 + i * 7} out={out} type={F.type.sub} color={subColor} />
    ))}
  </div>
);
