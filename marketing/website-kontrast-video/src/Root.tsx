import React from 'react';
import { Composition, Still } from 'remotion';
import { Reel, Cover, DUR_FRAMES } from './Reel';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="WebsiteKontrast" component={Reel} durationInFrames={DUR_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
