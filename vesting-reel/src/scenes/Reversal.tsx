// 9–16 s · Le retournement. Gros plan, lent push-in ; puis coupe : le slogan remplit l'écran.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Stage, lerp3, type Shot } from '../three/Stage';
import { Room } from '../three/Room';
import { Hero } from '../characters/hero';
import { useBeat, lineAt, type SceneProps } from './common';

export const Reversal: React.FC<SceneProps> = ({ scene, startMs }) => {
  const b = useBeat(startMs);
  const cut = lineAt(scene, 'hero', 1, scene.durationSec * 0.55) - 0.1;
  const push: Shot = { pos: lerp3([0, 1.42, 3.5], [0, 1.42, 2.75], b.sec / cut), look: [0, 1.4, 0] };
  // gros plan torse : le slogan cadré haut, au-dessus des sous-titres
  const print: Shot = { pos: lerp3([0, 1.22, 1.75], [0, 1.22, 1.6], (b.sec - cut) / (scene.durationSec - cut)), look: [0, 1.22, 0] };
  return (
    <AbsoluteFill>
      <Stage shot={b.sec < cut ? push : print}>
        <Room wall={scene.wall} floor={scene.floor} window={false} />
        <Hero shirt={scene.shirt} mouth={b.heroMouth} frame={b.frame} />
      </Stage>
    </AbsoluteFill>
  );
};
