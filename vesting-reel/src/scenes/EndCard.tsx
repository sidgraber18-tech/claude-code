// 22–25 s · La carte de fin = la pub. Le héros tient le t-shirt face caméra.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Stage, lerp3 } from '../three/Stage';
import { Room } from '../three/Room';
import { Hero } from '../characters/hero';
import { OnScreenText } from '../components/Ps2Overlay';
import { useBeat, type SceneProps } from './common';
import brand from '../../data/brand.json';

export const EndCard: React.FC<SceneProps> = ({ scene, startMs }) => {
  const b = useBeat(startMs);
  const shot = { pos: lerp3([0, 1.01, 4.35], [0, 1.01, 4.15], b.sec / scene.durationSec), look: [0, 1.01, 0] as [number, number, number] };
  return (
    <AbsoluteFill>
      <Stage shot={shot}>
        <Room wall={scene.wall} floor={scene.floor} window={false} />
        <Hero shirt={scene.shirt} pose="holdTee" mouth={b.heroMouth} frame={b.frame} />
      </Stage>
      {/* tout le texte reste au-dessus des 350 px du bas */}
      <OnScreenText text={brand.mark} top={1335} size={84} color={brand.colors.yellow} font='"Libre Caslon Text", serif' weight={700} />
      <OnScreenText text={brand.url} top={1432} size={70} weight={900} />
      <OnScreenText text={`${brand.drop} · ${brand.product} — ${brand.price}`} top={1522} size={32} font='"IBM Plex Mono", monospace' weight={700} upper />
    </AbsoluteFill>
  );
};
