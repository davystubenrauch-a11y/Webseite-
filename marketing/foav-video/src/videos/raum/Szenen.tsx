import {fitText} from '@remotion/layout-utils';
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {useFontReady} from '../../components/font';
import {CANVAS, COLOR, EASE, EFFEKT, TYPE, TYPE_SAFE, springIn, withAlpha} from '../../tokens/foav-motion-tokens';
import {Letters, Smear} from '../film2/basis';
import type {GlowName} from '../film2/basis';
import {Farblicht, Lichtleck, Staub} from './Effekte';
import {ramp} from './rampe';

type Photos = {readonly before: string; readonly after: string};
export type Ecke = {readonly word: string; readonly s: number; readonly x: number; readonly y: number};

const fill: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'fill'};

/** Große Zeile(n) oben in TYPE_SAFE, auf Breite eingepasst. */
export const Oben: React.FC<{readonly lines: readonly string[]; readonly start: number; readonly out?: number; readonly color?: string; readonly max?: number; readonly top?: number; readonly stagger?: number; readonly left?: number; readonly width?: number}> = ({
  lines,
  start,
  out,
  color = COLOR.textOnDark,
  max = EFFEKT.headline.max,
  top = EFFEKT.headline.top,
  stagger = 8, left = TYPE_SAFE.x, width = EFFEKT.headline.width}) => {
  const ready = useFontReady();
  const fontSize = ready
    ? Math.min(
        max,
        ...lines.map((text) => fitText({text, withinWidth: width, fontFamily: TYPE.family, fontWeight: TYPE.hook.fontWeight, letterSpacing: TYPE.hook.letterSpacing, validateFontIsLoaded: true}).fontSize),
      )
    : max;
  return (
    <div style={{position: 'absolute', left, top}}>
      {lines.map((text, i) => (
        <Letters key={text} text={text} start={start + i * stagger} out={out === undefined ? undefined : out + i * 3} type={{...TYPE.hook, fontSize}} color={color} />
      ))}
    </div>
  );
};

/** Dieselbe Ecke, erst leer, dann eingerichtet: drei schnelle Nahaufnahmen, je ein Wort. */
export const Nahaufnahmen: React.FC<{readonly photos: Photos; readonly ecken: readonly Ecke[]; readonly start: number; readonly step: number; readonly glow: GlowName; readonly leak: GlowName}> = ({photos, ecken, start, step, glow, leak}) => {
  const frame = useCurrentFrame();
  const end = start + step * ecken.length;
  const D = EFFEKT.detail;
  const at = (f: number) => {
    const i = Math.max(0, Math.min(ecken.length - 1, Math.floor((f - start) / step)));
    const now = ecken[i];
    const from = i === 0 ? {s: 1.05, x: 540, y: 960} : ecken[i - 1];
    const p = ramp(f, start + i * step, start + i * step + D.whip, 0, 1, EASE.out);
    const s = from.s + (now.s - from.s) * p + D.push * ((f - start - i * step) / step);
    const a = {tx: from.x * (1 - from.s), ty: from.y * (1 - from.s)};
    const b = {tx: now.x * (1 - now.s), ty: now.y * (1 - now.s)};
    return {s, tx: a.tx + (b.tx - a.tx) * p - D.push * now.x * ((f - start - i * step) / step), ty: a.ty + (b.ty - a.ty) * p - D.push * now.y * ((f - start - i * step) / step)};
  };
  if (frame < start || frame >= end) {
    return null;
  }
  const i = Math.floor((frame - start) / step);
  const local = frame - start - i * step;
  const v = at(frame);
  const next = local < step - 1 ? at(frame + 1) : v;
  const wipe = ramp(local, D.wipe.from, D.wipe.to, 0, 1, EASE.inOut);
  const edge = CANVAS.width * wipe;
  const img = (src: string) => (
    <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${v.tx}px, ${v.ty}px) scale(${v.s})`}}>
      <Img src={staticFile(src)} style={fill} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      <Smear x={(next.tx - v.tx) * 0.9} y={(next.ty - v.ty) * 0.9} style={{inset: 0}}>
        {img(photos.before)}
        <AbsoluteFill style={{clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`}}>{img(photos.after)}</AbsoluteFill>
      </Smear>
      {wipe > 0 && wipe < 1 ? (
        <>
          <div style={{position: 'absolute', top: 0, bottom: 0, left: edge - 300, width: 300, backgroundImage: `linear-gradient(to left, ${withAlpha(COLOR.studioWhite, 0.5)}, transparent)`}} />
          <div style={{position: 'absolute', top: 0, bottom: 0, left: edge - 2, width: 5, backgroundColor: COLOR.studioWhite, boxShadow: `0 0 50px 14px ${withAlpha(COLOR.studioWhite, 0.85)}`}} />
        </>
      ) : null}
      <Farblicht name={glow} opacity={0.34 * wipe} x={86} y={30} size={80} blend="screen" />
      <AbsoluteFill style={{backgroundImage: `linear-gradient(to bottom, ${withAlpha(COLOR.obsidian, 0.66)} 0%, ${withAlpha(COLOR.obsidian, 0.42)} 24%, ${withAlpha(COLOR.obsidian, 0)} 46%)`}} />
      <Staub opacity={0.7} seed="nah" />
      <Lichtleck name={leak} start={start + i * step} strength={0.75} reverse={i % 2 === 1} />
      <Oben key={i} lines={[ecken[i].word]} start={start + i * step + 2} max={EFFEKT.detail.word} />
    </AbsoluteFill>
  );
};

/**
 * Das Duell: Das eingerichtete Bild wird zur Karte, daneben dreht sich das leere herein. Beide schweben in 3D,
 * das Licht wechselt von links nach rechts. Am Ende wächst das eingerichtete wieder ins Vollbild.
 */
export const Duell: React.FC<{
  readonly photos: Photos;
  readonly frage: readonly string[];
  readonly start: number;
  readonly end: number;
  readonly glow: GlowName;
  readonly last: {readonly s: number; readonly tx: number; readonly ty: number};
}> = ({photos, frage, start, end, glow, last}) => {
  const frame = useCurrentFrame();
  if (frame < start || frame >= end) {
    return null;
  }
  const D = EFFEKT.duell;
  const pose = (f: number) => {
    const into = ramp(f, start, start + D.into, 0, 1, EASE.inOut);
    const grow = ramp(f, end - D.grow, end, 0, 1, EASE.in);
    return {k: into * (1 - grow), into, grow};
  };
  const now = pose(frame);
  const k = now.k;
  const w = CANVAS.width + (D.width - CANVAS.width) * k;
  const h = CANVAS.height + (D.height - CANVAS.height) * k;
  const float = Math.sin((frame - start) / 24) * 10 * k;
  const x = (D.right - D.width / 2) * k;
  const y = D.top * k + float;
  const left = springIn(frame, start + D.left, 'device');
  const away = ramp(frame, end - D.grow - 6, end - 4, 0, 1, EASE.in);
  const win = ramp(frame, start + D.win, start + D.win + 26, 0, 1, EASE.inOut);
  const v = Math.abs(pose(frame + 0.5).k - pose(frame - 0.5).k) * 240;
  const turn = Math.sin((frame - start) / 34) * 5;
  const inner = {s: last.s + (1 - last.s) * k, tx: last.tx * (1 - k), ty: last.ty * (1 - k)};
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian, perspective: D.perspective, overflow: 'hidden'}}>
      <Farblicht name={glow} opacity={(0.55 + 0.45 * win) * now.into} x={72} y={58} size={78} />
      <Farblicht name="alt" opacity={0.5 * (1 - win) * now.into} x={16} y={62} size={56} />
      <Smear x={away * 60 + (1 - left) * 20} style={{inset: 0, perspective: D.perspective}}>
        <div
          style={{
            position: 'absolute',
            left: D.leftX - D.width / 2,
            top: D.top + Math.cos((frame - start) / 26) * 10,
            width: D.width,
            height: D.height,
            borderRadius: D.radius,
            overflow: 'hidden',
            opacity: Math.min(1, left * 2) * (1 - away),
            transform: `translateX(${(1 - left) * -620 - away * 500}px) rotateY(${26 * (1 - left) + 13 + turn - away * 40}deg) rotateX(${3 - turn * 0.4}deg) scale(${1.04 - 0.12 * win})`,
            filter: `saturate(${1 - 0.75 * win}) brightness(${1.05 - 0.5 * win})`,
            boxShadow: `0 60px 120px ${withAlpha(COLOR.obsidian, 0.6)}`,
          }}
        >
          <Img src={staticFile(photos.before)} style={fill} />
        </div>
      </Smear>
      <Smear x={v} y={v} style={{inset: 0, perspective: D.perspective}}>
        <div
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: w,
            height: h,
            borderRadius: D.radius * k,
            overflow: 'hidden',
            transform: k > 0 ? `rotateY(${(-13 - turn) * k}deg) rotateX(${(3 + turn * 0.4) * k}deg) scale(${1 + 0.07 * win * k})` : undefined,
            boxShadow: k > 0 ? `0 0 ${120 * win}px ${withAlpha(COLOR.studioWhite, 0.26 * win * k)}, 0 70px 140px ${withAlpha(COLOR.obsidian, 0.6)}` : undefined,
          }}
        >
          {/* Das Foto behält sein Seitenverhältnis: Karte und Bild sind beide 9:16. */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: CANVAS.width,
              height: CANVAS.height,
              transformOrigin: '0 0',
              transform: `scale(${w / CANVAS.width}) translate(${inner.tx}px, ${inner.ty}px) scale(${inner.s})`,
            }}
          >
            <Img src={staticFile(photos.after)} style={fill} />
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `linear-gradient(115deg, transparent ${win * 130 - 40}%, ${withAlpha(COLOR.studioWhite, 0.42)} ${win * 130 - 20}%, transparent ${win * 130}%)`,
              opacity: k,
            }}
          />
        </div>
      </Smear>
      <Staub opacity={0.6 * k} seed="duell" />
      <Oben lines={frage} start={start + D.text} out={end - D.grow - 8} />
    </AbsoluteFill>
  );
};
