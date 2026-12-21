import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Phone3D, phoneScreen, phoneSize} from '../../components/Phone3D';
import {COLOR, DEVICE, EASE, FILM2, TYPE, springIn, withAlpha} from '../../tokens/foav-motion-tokens';
import {Words, ramp, wordsFrom} from '../motionfilm/parts';
import {AlteSeite} from '../motionfilm/screens';
import {Glow, Letters, Smear, speed} from './basis';

const F = FILM2;
const T = F.t;
const PHONE = phoneSize(F.phone.width);
const SCREEN = phoneScreen(F.phone.width);

const QUERY = 'Café in der Nähe';

/** 20–128: Der Gast tippt seine Suche. Das Suchfeld wird danach selbst zum Handy. */
export const Suche: React.FC = () => {
  const frame = useCurrentFrame();
  const appear = springIn(frame, T.search, 'device');
  const morph = ramp(frame, T.morph.from, T.morph.to, 0, 1, EASE.inOut);
  const chars = Math.max(0, Math.min(QUERY.length, Math.floor((frame - T.typing) / T.typingPerChar)));
  const camera = ramp(frame, T.hook, T.morph.from, 1, 1.07, EASE.drift);
  const gone = ramp(frame, T.morph.from - 6, T.morph.from + 6, 0, 1, EASE.in);
  const S = F.search;
  const w = S.width + (PHONE.width - S.width) * morph;
  const h = S.height + (PHONE.height - S.height) * morph;
  const cx = F.width / 2 + (F.phone.x - F.width / 2) * morph;
  const cy = S.y + (F.phone.y - S.y) * morph + (1 - appear) * 260;
  const radius = S.height / 2 + ((DEVICE.radius * F.phone.width) / DEVICE.width - S.height / 2) * morph;
  const caret = Math.floor(frame / 14) % 2 === 0 || chars < QUERY.length;
  return (
    <AbsoluteFill style={{scale: camera}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center'}}>
        <Letters text="Dein Gast sucht dich." start={T.hook} out={T.hookOut} type={F.type.hero} color={COLOR.textOnDark} />
      </div>
      <Smear y={speed((f) => (1 - springIn(f, T.search, 'device')) * 260, frame)} style={{inset: 0}}>
        <div
          style={{
            position: 'absolute',
            left: cx - w / 2,
            top: cy - h / 2,
            width: w,
            height: h,
            borderRadius: radius,
            opacity: Math.min(1, appear * 1.6),
            backgroundColor: COLOR.graphiteCard,
            boxShadow: `inset 0 0 0 1.5px ${withAlpha(COLOR.textOnDark, 0.3)}, 0 0 120px ${withAlpha(COLOR.textOnDark, 0.1)}`,
            overflow: 'hidden',
          }}
        >
          <div style={{position: 'absolute', left: 44, top: 0, height: S.height, display: 'flex', alignItems: 'center', gap: 28, opacity: 1 - gone, filter: gone > 0 ? `blur(${gone * 12}px)` : undefined, fontFamily: TYPE.family, fontSize: 54, letterSpacing: '-0.025em', fontWeight: 500, color: COLOR.textOnDark, whiteSpace: 'pre'}}>
            <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke={COLOR.textOnDark} strokeWidth={2.2} strokeLinecap="round">
              <circle cx={10.5} cy={10.5} r={6.8} />
              <path d="M15.7 15.7L21 21" />
            </svg>
            <span>
              {QUERY.slice(0, chars)}
              <span style={{display: 'inline-block', width: 3, height: 54, marginLeft: 5, verticalAlign: '-8px', backgroundColor: COLOR.textOnDark, opacity: caret ? 1 : 0}} />
            </span>
          </div>
        </div>
      </Smear>
    </AbsoluteFill>
  );
};

type Region = {readonly x: number; readonly y: number; readonly w: number; readonly h: number};

/** Was der Gast findet: Zeile links, gemeinte Stelle auf der alten Seite (logische px). */
const ROWS: readonly {readonly label: string; readonly value: string; readonly region: Region; readonly zoom: number}[] = [
  {label: 'Ladezeit', value: '6 s', region: {x: 8, y: 52, w: 374, h: 44}, zoom: 1.5},
  {label: 'Schrift', value: '9 px', region: {x: 150, y: 90, w: 232, h: 66}, zoom: 1.75},
  {label: 'Speisekarte', value: 'PDF, 4,8 MB', region: {x: 150, y: 160, w: 232, h: 36}, zoom: 1.95},
  {label: 'Cookie-Banner', value: 'bildschirmfüllend', region: {x: 0, y: 318, w: 390, h: 520}, zoom: 1.12},
  {label: 'Öffnungszeiten', value: 'nicht gefunden', region: {x: 8, y: 196, w: 374, h: 34}, zoom: 1.7},
];

/** Wert, der von Zeile zu Zeile weiterspringt (gedämpft, ohne Wippen). */
const chain = (frame: number, first: number, pick: (row: (typeof ROWS)[number]) => number) => {
  let value = first;
  let previous = first;
  ROWS.forEach((row, i) => {
    const next = pick(row);
    value += (next - previous) * springIn(frame, T.rows[i] - 6, 'card');
    previous = next;
  });
  return value;
};

/** 128–300: Das Handy mit der alten Seite. Die Kamera springt zu jeder Schwachstelle, links wächst die Liste. */
export const AltesHandy: React.FC = () => {
  const frame = useCurrentFrame();
  const away = ramp(frame, T.oldOut, T.question, 0, 1, EASE.in);
  const turn = ramp(frame, T.morph.to, T.rows[1], 0, 1, EASE.inOut);
  const idle = ramp(frame, T.morph.to, T.question, 0, 1, EASE.drift);
  const boot = ramp(frame, T.morph.to - 2, T.morph.to + 10, 0, 1, EASE.out);
  const middle = 422;
  const at = (f: number) => {
    const s = chain(f, 1, (row) => row.zoom);
    const ry = chain(f, middle, (row) => row.region.y + row.region.h / 2);
    return {s, y: -(ry - middle) * SCREEN.factor * s * 0.86 + (ry === middle ? 0 : 40 * Math.min(1, Math.abs(s - 1) * 3))};
  };
  const now = at(frame);
  const lit = (key: keyof Region) => chain(frame, ROWS[0].region[key], (row) => row.region[key]);
  const litIn = springIn(frame, T.rows[0], 'card');
  return (
    <>
      <Smear x={away * 40} y={speed((f) => at(f).y, frame)} style={{inset: 0}}>
        <AbsoluteFill style={{perspective: F.perspective, opacity: 1 - away}}>
          <Phone3D
            width={F.phone.width}
            stage="dark"
            shadow={0}
            rotateX={4 * turn - away * 30}
            rotateY={-17 * turn + 7 * idle + away * 46}
            rotateZ={2.5 * turn - 2 * idle}
            scale={now.s}
            translate={{x: 30 * turn + away * 420, y: now.y + away * 160}}
            style={{left: F.phone.x - PHONE.width / 2, top: F.phone.y - PHONE.height / 2}}
          >
            <div style={{position: 'absolute', inset: 0, opacity: boot}}>
              <AlteSeite />
            </div>
            <div
              style={{
                position: 'absolute',
                left: lit('x'),
                top: lit('y'),
                width: lit('w'),
                height: lit('h'),
                borderRadius: 7,
                opacity: litIn,
                boxShadow: `0 0 0 2px ${COLOR.textOnDark}, 0 0 0 2000px ${withAlpha(COLOR.obsidian, 0.5)}`,
              }}
            />
          </Phone3D>
        </AbsoluteFill>
      </Smear>
      {/* Damit die Liste auch über dem herangefahrenen Handy lesbar bleibt */}
      <AbsoluteFill style={{backgroundImage: `linear-gradient(to right, ${COLOR.obsidian} 34%, ${withAlpha(COLOR.obsidian, 0)} 60%)`, opacity: turn * (1 - away)}} />
      <div style={{position: 'absolute', left: F.margin, top: 210}}>
        <Letters text="Und findet das." start={T.oldText} out={T.oldOut} type={{...F.type.title, fontSize: 108}} color={COLOR.textOnDark} style={{marginLeft: -5}} />
      </div>
      {ROWS.map((row, i) => {
        const p = springIn(frame, T.rows[i], 'card');
        const next = i < ROWS.length - 1 ? springIn(frame, T.rows[i + 1], 'card') : 0;
        const gone = ramp(frame, T.oldOut + i * 2, T.oldOut + i * 2 + 10, 0, 1, EASE.in);
        if (frame < T.rows[i]) {
          return null;
        }
        return (
          <div
            key={row.label}
            style={{
              position: 'absolute',
              left: F.margin,
              top: 432 + i * 106,
              width: 850,
              height: 92,
              boxSizing: 'border-box',
              padding: '0 30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderRadius: 20,
              fontFamily: TYPE.family,
              whiteSpace: 'nowrap',
              color: COLOR.textOnDark,
              backgroundColor: withAlpha(COLOR.textOnDark, 0.05 + 0.95 * p * (1 - next)),
              boxShadow: `inset 0 0 0 1px ${withAlpha(COLOR.textOnDark, 0.12)}`,
              opacity: Math.min(1, p * 1.8) * (1 - gone),
              transform: `translateX(${(1 - p) * -220 - gone * 200}px)`,
              filter: p < 0.97 || gone > 0 ? `blur(${(Math.max(0, 1 - p) + gone) * 14}px)` : undefined,
            }}
          >
            <span style={{fontSize: 34, fontWeight: 500, letterSpacing: '-0.015em', color: next > 0.5 ? withAlpha(COLOR.textOnDark, 0.66) : COLOR.mutedGray}}>{row.label}</span>
            <span style={{...F.type.row, fontSize: 44, color: next > 0.5 ? COLOR.textOnDark : COLOR.obsidian}}>{row.value}</span>
          </div>
        );
      })}
    </>
  );
};

/** 300–412: die Frage, erste Hälfte rückt klein nach oben. */
export const Frage: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = ramp(frame, T.question, T.iris.to, 1, 1.08, EASE.drift);
  const stack = ramp(frame, T.stack.from, T.stack.to, 0, 1, EASE.inOut);
  const A = F.type.above;
  const style: React.CSSProperties = {fontFamily: TYPE.family, ...F.type.hero};
  return (
    <AbsoluteFill style={{scale: drift, color: COLOR.textOnDark}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', translate: `0px ${-A.lift * stack}px`, scale: 1 + (A.scale - 1) * stack, opacity: 1 + (A.opacity - 1) * stack}}>
        <Words words={wordsFrom('Was wäre, wenn', T.question)} style={style} />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', translate: '0px 34px'}}>
        <Letters text="der erste Blick stimmt?" start={T.question2} type={F.type.hero} color={COLOR.textOnDark} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Farblicht des dunklen Teils: erst warm (die Suche), dann das fahle Licht des alten Cafés, zur Frage wieder warm. */
export const LichtDunkel: React.FC = () => {
  const frame = useCurrentFrame();
  const warm = ramp(frame, T.hook - 8, T.hook + 40, 0, 1, EASE.out);
  const old = ramp(frame, T.morph.from, T.rows[0], 0, 1, EASE.inOut) * (1 - ramp(frame, T.oldOut, T.question + 10, 0, 1, EASE.inOut));
  return (
    <>
      <Glow name="abend" side="bottom" opacity={warm * (1 - old)} />
      <Glow name="alt" side="right" opacity={old * F.glow.dark} />
    </>
  );
};
