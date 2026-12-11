import React from 'react';
import { Composition } from 'remotion';
import { Reel } from './Reel';
import { totalFrames } from './lib/timeline';
import { EPISODES } from './generated/episodes';

// Une composition par épisode et par variante (voir scripts/build.mjs).
export const RemotionRoot: React.FC = () => (
  <>
    {EPISODES.map(({ reel }) => (
      <Composition
        key={reel.id}
        id={reel.id}
        component={Reel}
        durationInFrames={totalFrames(reel)}
        fps={reel.fps}
        width={reel.width}
        height={reel.height}
        defaultProps={{ id: reel.id }}
      />
    ))}
  </>
);
