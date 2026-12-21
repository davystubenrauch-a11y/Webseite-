import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {Cover} from './components/Cover';
import {CANVAS} from './tokens/foav-motion-tokens';
import {Demo} from './videos/Demo';

/**
 * Jede Komposition: 1080×1920, 60 fps. Titelbilder heißen "<Id>-Cover",
 * damit `npm run cover -- <Id>` sie findet.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Setup">
        <Composition
          id="Demo"
          component={Demo}
          durationInFrames={300}
          fps={CANVAS.fps}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{showGuides: false}}
        />
        <Still
          id="Demo-Cover"
          component={Cover}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{serie: 'ein-satz', title: ['bausteine']}}
        />
      </Folder>
    </>
  );
};
