import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {DeviceMock, deviceSize} from '../components/DeviceMock';
import {Grain} from '../components/Grain';
import {Label} from '../components/Label';
import {LineReveal} from '../components/LineReveal';
import {SafeGuides} from '../components/SafeGuides';
import {Stage} from '../components/Stage';
import {Watermark} from '../components/Watermark';
import {WordBeat} from '../components/WordBeat';
import {Wordmark} from '../components/Wordmark';
import {COLOR, DUR, TYPE, TYPE_SAFE, pushIn, springIn} from '../tokens/foav-motion-tokens';

/** Abschnitte der Demo: jede Komponente einmal. Summe = 300 Frames. */
const CUT = {word: 0, word2: 44, lines: 88, device: 168, mark: 252, end: 300} as const;

/** Jede Einstellung hat genau eine Kamerabewegung: ein langsamer Push-in. */
const Shot: React.FC<{readonly children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return <AbsoluteFill style={{scale: pushIn(frame, 0, durationInFrames)}}>{children}</AbsoluteFill>;
};

const DeviceShot: React.FC = () => {
  const frame = useCurrentFrame();
  const p = springIn(frame, 0, 'device');
  const size = deviceSize(400);
  const left = TYPE_SAFE.x + (TYPE_SAFE.width - size.width) / 2;
  const top = TYPE_SAFE.y + (TYPE_SAFE.height - size.height) / 2;

  return (
    <>
      <DeviceMock
        src={staticFile('screens/foav-start-mobile.jpg')}
        width={size.width}
        rotateX={22 - 14 * p}
        style={{position: 'absolute', left, top, translate: `0px ${(1 - p) * 60}%`}}
      />
      {/* Zielpunkte per Auge am Standbild gesetzt (Überschrift und rechter Knopf der Startseite). */}
      <Label text="Überschrift" side="right" at={{x: 276, y: 500}} target={{x: 324, y: 500}} start={36} lineColor={COLOR.textOnDark} />
      <Label text="Knopf" side="left" at={{x: 736, y: 790}} target={{x: 668, y: 790}} start={48} lineColor={COLOR.textOnDark} />
    </>
  );
};

export const Demo: React.FC<{readonly showGuides?: boolean}> = ({showGuides}) => {
  return (
    <AbsoluteFill style={{backgroundColor: COLOR.obsidian}}>
      <Sequence name="WordBeat hell" from={CUT.word} durationInFrames={CUT.word2 - CUT.word}>
        <Stage variant="light" />
        <Shot>
          <WordBeat word="schaufenster" color={COLOR.obsidian} />
        </Shot>
      </Sequence>

      <Sequence name="WordBeat dunkel" from={CUT.word2} durationInFrames={CUT.lines - CUT.word2}>
        <Stage variant="dark" />
        <Shot>
          <WordBeat word={'erster\neindruck'} color={COLOR.textOnDark} />
        </Shot>
      </Sequence>

      <Sequence name="LineReveal" from={CUT.lines} durationInFrames={CUT.device - CUT.lines}>
        <Stage variant="dark" />
        <Shot>
          <LineReveal
            lines={['Zeile eins kommt.', 'Zeile zwei folgt.']}
            start={DUR.wordStagger}
            out={CUT.device - CUT.lines - DUR.textOut - DUR.lineStagger}
            type={TYPE.hook}
            style={{position: 'absolute', left: TYPE_SAFE.x, top: TYPE_SAFE.y + 380, width: TYPE_SAFE.width}}
          />
        </Shot>
      </Sequence>

      <Sequence name="DeviceMock und Label" from={CUT.device} durationInFrames={CUT.mark - CUT.device}>
        <Stage variant="dark" />
        <Shot>
          <DeviceShot />
        </Shot>
      </Sequence>

      <Sequence name="Wordmark" from={CUT.mark} durationInFrames={CUT.end - CUT.mark}>
        <Stage variant="dark" />
        <Shot>
          <Wordmark start={DUR.wordStagger} />
        </Shot>
      </Sequence>

      <Watermark />
      <Grain />
      <SafeGuides showGuides={showGuides} />
    </AbsoluteFill>
  );
};
