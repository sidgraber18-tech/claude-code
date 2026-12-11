// 0–3 s · Le hook POV. Frame 0 = poster fini : la caption est déjà à l'écran. Pas de voix.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Stage, lerp3 } from '../three/Stage';
import { Room } from '../three/Room';
import { Hero } from '../characters/hero';
import { OnScreenText } from '../components/Ps2Overlay';
import { useBeat, type SceneProps } from './common';

export const Hook: React.FC<SceneProps> = ({ scene, startMs }) => {
  const b = useBeat(startMs);
  const shot = { pos: lerp3([0, 1.42, 3.45], [0, 1.42, 3.2], b.sec / scene.durationSec), look: [0, 1.4, 0] as [number, number, number] };
  return (
    <AbsoluteFill>
      <Stage shot={shot}>
        <Room wall={scene.wall} floor={scene.floor} window={0.55} />
        <Hero shirt={scene.shirt} frame={b.frame} />
      </Stage>
      {scene.pov && <OnScreenText text={scene.pov} top={150} size={66} />}
    </AbsoluteFill>
  );
};
