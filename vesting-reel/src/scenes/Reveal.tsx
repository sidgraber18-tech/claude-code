// 16–22 s · La révélation. Plan large, puis insert sur l'écran du laptop pendant
// « It's my vesting schedule. », puis retour sur le héros, deadpan.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Stage, lerp3, type Shot } from '../three/Stage';
import { Room } from '../three/Room';
import { Hero } from '../characters/hero';
import { Friend } from '../characters/friend';
import { useBeat, lineAt, type SceneProps } from './common';

export const Reveal: React.FC<SceneProps> = ({ scene, startMs }) => {
  const b = useBeat(startMs);
  const cutA = lineAt(scene, 'hero', 0, 3) - 0.2;
  const cutB = Math.min(scene.durationSec - 0.9, cutA + 2.3);
  const desk = { x: -0.62, z: 0.62, lines: scene.laptop ?? [] };
  const wide: Shot = { pos: lerp3([0.12, 1.55, 6.1], [-0.08, 1.55, 5.9], b.sec / cutA), look: [-0.05, 1.1, 0] };
  const laptop: Shot = { pos: [desk.x, 1.25, desk.z + 1.45], look: [desk.x, 1.1, desk.z - 0.16] };
  const heroClose: Shot = { pos: [desk.x, 1.45, 2.8], look: [desk.x, 1.45, 0] };
  const shot = b.sec < cutA ? wide : b.sec < cutB ? laptop : heroClose;
  return (
    <AbsoluteFill>
      <Stage shot={shot}>
        <Room wall={scene.wall} floor={scene.floor} window={0.9} desk={desk} />
        <Hero position={[desk.x, 0, 0]} shirt={scene.shirt} mouth={b.heroMouth} frame={b.frame} />
        <Friend
          position={[0.55, 0, 0.3]}
          rotationY={-0.45}
          mouth={b.friendMouth}
          energy={b.friendTalking ? 0.6 : 0}
          mood={b.sec > cutA ? 'shocked' : 'proud'}
          frame={b.frame}
        />
      </Stage>
    </AbsoluteFill>
  );
};
