import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {COLOR, EASE, REEL, TYPE, springIn, withAlpha} from '../../tokens/foav-motion-tokens';
import {Smear} from '../film2/basis';
import {ramp} from '../raum/rampe';

/** Der lange Weg zur Bewertung als ruhige Handy-Oberfläche (390 × 844), gesteuert über REEL.nfc.t.steps. */
const S = REEL.nfc.t.steps;
const BLAU = REEL.klar.akzent;
const LINIE = '#E1E4EA';
const grau = (w: number | string, h: number, key?: React.Key, style?: React.CSSProperties) => <div key={key} style={{width: w, height: h, borderRadius: h / 2, backgroundColor: LINIE, ...style}} />;

const STERN = 'M12 2.6l2.83 5.9 6.47.86-4.73 4.5 1.2 6.42L12 17.16 6.23 20.28l1.2-6.42-4.73-4.5 6.47-.86z';
const Lupe: React.FC = () => (
  <svg width={19} height={19} viewBox="0 0 20 20" fill="none" stroke={COLOR.mutedGray} strokeWidth={1.9} strokeLinecap="round"><circle cx={8.6} cy={8.6} r={5.6} /><path d="M13 13l4.2 4.2" /></svg>
);

const Tastatur: React.FC<{readonly p: number; readonly taste: number}> = ({p, taste}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: -300 * (1 - p), height: 286, padding: '12px 5px', boxSizing: 'border-box', backgroundColor: '#E3E5EA', display: 'flex', flexDirection: 'column', gap: 10}}>
    {['qwertzuiopü', 'asdfghjklöä', 'yxcvbnm', ' '].map((reihe, r) => (
      <div key={r} style={{display: 'flex', justifyContent: 'center', gap: 5}}>
        {Array.from(reihe).map((k) => {
          const an = k !== ' ' && taste >= 0 && 'cafémorgenduft'.replace('é', 'e')[taste] === k;
          return <div key={k} style={{width: k === ' ' ? 200 : 29, height: 44, borderRadius: 7, backgroundColor: an ? '#C3C8D2' : COLOR.studioWhite, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, color: COLOR.obsidian, boxShadow: `0 1px 0 ${withAlpha(COLOR.obsidian, 0.22)}`}}>{k}</div>;
        })}
      </div>
    ))}
  </div>
);

/** Fingerdruck: weicher Kreis, der kurz erscheint. */
const Finger: React.FC<{readonly at: number; readonly x: number; readonly y: number}> = ({at, x, y}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at - 9, at, 0, 1, EASE.out);
  const q = ramp(frame, at + 2, at + 14, 0, 1, EASE.out);
  return p > 0 && q < 1 ? <div style={{position: 'absolute', left: x - 27, top: y - 27, width: 54, height: 54, borderRadius: 27, backgroundColor: withAlpha(COLOR.obsidian, 0.2), opacity: p * (1 - q), transform: `scale(${1.35 - 0.35 * p + 0.3 * q})`}} /> : null;
};

const PROFIL = 2300;
const rollen = (frame: number) => PROFIL * ramp(frame, S[3] - 2, S[3] + 34, 0, 1, EASE.inOut);

export const SuchScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const auf = ramp(frame, S[0] + 26, S[0] + 46, 0, 1, EASE.inOut);
  const tippt = Math.max(0, Math.min(15, Math.floor((frame - S[1] + 2) / 1.9)));
  const liste = frame >= S[2] - 6;
  const profil = ramp(frame, S[2] + 24, S[2] + 42, 0, 1, EASE.inOut);
  const blatt = ramp(frame, S[4] - 4, S[4] + 20, 0, 1, EASE.out);
  const y = rollen(frame);
  const v = rollen(frame + 0.5) - rollen(frame - 0.5);
  const text = 'café morgenduft'.slice(0, tippt);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: COLOR.studioWhite, fontFamily: TYPE.family, color: COLOR.obsidian}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250 - 60 * auf, textAlign: 'center', fontSize: 44, fontWeight: 600, letterSpacing: '-0.04em', opacity: 1 - auf * 1.6}}>Google</div>
      <div style={{position: 'absolute', left: 20, right: 20, top: 330 - 258 * auf, height: 54, borderRadius: 27, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', fontSize: 18, border: `1.5px solid ${auf > 0.5 ? BLAU : LINIE}`, boxShadow: `0 8px 24px ${withAlpha(COLOR.obsidian, 0.08)}`, backgroundColor: COLOR.studioWhite}}>
        <Lupe />
        <span style={{color: tippt ? COLOR.obsidian : COLOR.mutedGray}}>{tippt ? text : 'Suchen'}</span>
        {auf > 0.5 && !liste ? <div style={{width: 2, height: 24, marginLeft: -9, backgroundColor: BLAU}} /> : null}
      </div>
      {liste
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const p = ramp(frame, S[2] - 6 + i * 3, S[2] + 14 + i * 3, 0, 1, EASE.out);
            return (
              <div key={i} style={{position: 'absolute', left: 20, right: 20, top: 158 + i * 104 + (1 - p) * 40, height: 88, opacity: p, borderRadius: 18, backgroundColor: i === 1 ? '#EAF0FF' : COLOR.surfaceGray, display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px', boxSizing: 'border-box'}}>
                {i === 1 ? <Img src={staticFile('photos/cafe-nachher.png')} style={{width: 60, height: 60, borderRadius: 13, objectFit: 'cover'}} /> : grau(60, 60, undefined, {borderRadius: 13})}
                <div style={{display: 'grid', gap: 9}}>
                  {i === 1 ? <div style={{fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em'}}>Café Morgenduft</div> : grau(150 + ((i * 37) % 70), 13)}
                  {grau(110 + ((i * 53) % 80), 9)}
                </div>
              </div>
            );
          })
        : null}
      <Tastatur p={ramp(frame, S[0] + 30, S[0] + 48, 0, 1, EASE.out) * (1 - ramp(frame, S[2] - 10, S[2] + 4, 0, 1, EASE.in))} taste={tippt - 1 - (tippt > 5 ? 1 : 0)} />

      {profil > 0 ? (
        <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.studioWhite, transform: `translateX(${(1 - profil) * 100}%)`, overflow: 'hidden', boxShadow: `-20px 0 60px ${withAlpha(COLOR.obsidian, 0.15)}`}}>
          <Smear y={v * 0.3} style={{left: 0, right: 0, top: -y}}>
            <Img src={staticFile('photos/cafe-nachher.png')} style={{width: 390, height: 290, objectFit: 'cover', display: 'block'}} />
            <div style={{padding: 20, display: 'grid', gap: 18}}>
              <div style={{fontSize: 27, fontWeight: 600, letterSpacing: '-0.035em'}}>Café Morgenduft</div>
              <div style={{display: 'flex', gap: 9}}>{['Route', 'Anrufen', 'Teilen'].map((t) => <div key={t} style={{padding: '10px 17px', borderRadius: 21, backgroundColor: '#EAF0FF', fontSize: 14, fontWeight: 550, color: BLAU}}>{t}</div>)}</div>
              {Array.from({length: 14}, (_, i) => (
                <div key={i} style={{display: 'grid', gap: 11, padding: 18, borderRadius: 20, backgroundColor: COLOR.surfaceGray, height: i % 3 === 1 ? 190 : 118, boxSizing: 'border-box', alignContent: 'start'}}>
                  {grau(120 + ((i * 41) % 90), 14)}
                  {i % 3 === 1 ? <div style={{height: 112, borderRadius: 14, backgroundColor: LINIE}} /> : [grau('92%', 9, 1), grau('78%', 9, 2), grau('54%', 9, 3)]}
                </div>
              ))}
            </div>
          </Smear>
        </div>
      ) : null}

      {blatt > 0 ? (
        <>
          <div style={{position: 'absolute', inset: 0, backgroundColor: COLOR.obsidian, opacity: 0.35 * blatt}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 150 + 720 * (1 - blatt), height: 720, borderRadius: '30px 30px 0 0', backgroundColor: COLOR.studioWhite, padding: '34px 22px', boxSizing: 'border-box'}}>
            <div style={{fontSize: 25, fontWeight: 600, letterSpacing: '-0.035em', textAlign: 'center'}}>Bewertung schreiben</div>
            <div style={{display: 'flex', justifyContent: 'center', gap: 12, marginTop: 26}}>{[0, 1, 2, 3, 4].map((i) => <svg key={i} width={42} height={42} viewBox="0 0 24 24" fill="none" stroke="#B9BEC9" strokeWidth={1.3} strokeLinejoin="round"><path d={STERN} /></svg>)}</div>
            <div style={{marginTop: 28, height: 150, borderRadius: 20, backgroundColor: COLOR.surfaceGray, padding: 18, boxSizing: 'border-box', fontSize: 16, color: COLOR.mutedGray, display: 'flex', gap: 3}}>
              {springIn(frame, S[4], 'text') > 0.5 && Math.floor(frame / 14) % 2 === 0 ? <div style={{width: 2, height: 21, backgroundColor: BLAU}} /> : <div style={{width: 2}} />}
              Text eingeben
            </div>
          </div>
          <Tastatur p={ramp(frame, S[4] + 6, S[4] + 24, 0, 1, EASE.out)} taste={-1} />
        </>
      ) : null}
      <Finger at={S[0] + 24} x={150} y={357} />
      <Finger at={S[2] + 24} x={190} y={306} />
    </div>
  );
};
