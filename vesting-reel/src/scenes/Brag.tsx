// 3–9 s · Le brag. Plan moyen : l'ami gesticule, le héros ne bouge pas. Coupe franche sur « Cool. »
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Stage, type Shot } from '../three/Stage';
import { Room } from '../three/Room';
import { Hero } from '../characters/hero';
import { Friend } from '../characters/friend';
import { useBeat, lineAt, type SceneProps } from './common';

export const Brag: React.FC<SceneProps> = ({ scene, startMs }) => {
  const b = useBeat(startMs);
  const cut = lineAt(scene, 'hero', 0, scene.durationSec * 0.6) - 0.15;
  const wide: Shot = { pos: [0.05, 1.45, 5.4], look: [0.05, 1.15, 0] };
  const close: Shot = { pos: [0.62, 1.45, 2.8], look: [0.62, 1.45, 0] };
  const shot = b.sec < cut ? wide : close;
  return (
    <AbsoluteFill>
      <Stage shot={shot}>
        <Room wall={scene.wall} floor={scene.floor} window={-0.9} sofa={0.1} />
        <Friend position={[-0.6, 0, 0.1]} rotationY={0.35} mouth={b.friendMouth} energy={b.friendTalking ? 1 : 0.25} frame={b.frame} />
        <Hero position={[0.62, 0, 0]} rotationY={b.sec < cut ? -0.3 : 0} shirt={scene.shirt} mouth={b.heroMouth} frame={b.frame} />
      </Stage>
    </AbsoluteFill>
  );
};
