import React from 'react';
import { Composition } from 'remotion';
import { Reel } from './Reel';
import TM from './timing.json';

export const RemotionRoot: React.FC = () => (
  <Composition id="RenderingsReel" component={Reel} durationInFrames={Math.round(TM.DUR * 60)} fps={60} width={1080} height={1920} />
);
