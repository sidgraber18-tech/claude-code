import React from 'react';
import { Composition } from 'remotion';
import { Reel } from './Reel';
import { REEL, totalFrames } from './lib/timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="VestingReel" component={Reel} durationInFrames={totalFrames()} fps={REEL.fps} width={REEL.width} height={REEL.height} />
);
