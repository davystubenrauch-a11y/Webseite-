import React from 'react';
import { Composition, Still } from 'remotion';
import { Reel } from './Reel';
import { Cover } from './Cover';
import TM from './timing.json';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="RenderingsReel" component={Reel} durationInFrames={Math.round(TM.DUR * 60)} fps={60} width={1080} height={1920} />
  <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
