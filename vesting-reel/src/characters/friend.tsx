// L'ami qui se vante : costume, cravate, il bouge et gesticule. Le contraste fait la blague.
import React from 'react';
import { Box } from '../three/Box';

export const FRIEND = {
  skin: '#c58c5c',
  skinShade: '#a8724a',
  hair: '#121212',
  suit: '#1f2b4d',
  shirt: '#f2f2ee',
  tie: '#c0262d',
  shoes: '#140f0c',
  mouth: '#4a1414',
};

type Props = {
  mouth?: number;
  /** 0..1 : intensité des gestes (1 pendant qu'il parle) */
  energy?: number;
  /** expression : fier ou choqué */
  mood?: 'proud' | 'shocked';
  frame?: number;
  position?: [number, number, number];
  rotationY?: number;
};

export const Friend: React.FC<Props> = ({ mouth = 0, energy = 0, mood = 'proud', frame = 0, position = [0, 0, 0], rotationY = 0 }) => {
  const F = FRIEND;
  const t = frame / 30;
  const bob = Math.abs(Math.sin(t * 6)) * 0.035 * energy;
  const gesture = Math.sin(t * 7) * energy;
  const shocked = mood === 'shocked';
  const m = Math.max(0, Math.min(1, mouth));

  // bras droit : grand geste « six figures » ; bras gauche : sur la hanche ou levé si choqué
  // (rotation z positive = le bras droit se lève vers l'extérieur)
  const right: [number, number, number] = shocked ? [-0.3, 0, 2.5] : [-0.25, 0, 0.35 + energy * (1.45 + 0.35 * gesture)];
  const left: [number, number, number] = shocked ? [-0.3, 0, -2.5] : [0, 0, -0.3 - 0.15 * energy];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[0.24, 0.1, 0.34]} pos={[s * 0.13, 0.05, 0.05]} color={F.shoes} />
          <Box size={[0.22, 0.8, 0.24]} pos={[s * 0.13, 0.5, 0]} color={F.suit} />
        </group>
      ))}
      <group position={[0, bob, 0]} rotation={[0, 0, gesture * 0.04]}>
        <Box size={[0.66, 0.72, 0.36]} pos={[0, 1.26, 0]} color={F.suit} />
        <Box size={[0.2, 0.46, 0.02]} pos={[0, 1.36, 0.181]} color={F.shirt} />
        <Box size={[0.07, 0.4, 0.026]} pos={[0, 1.33, 0.19]} color={F.tie} />
        <Box size={[0.1, 0.06, 0.03]} pos={[0, 1.55, 0.19]} color={F.tie} />
        {[
          [-1, left],
          [1, right],
        ].map(([s, rot]) => (
          <group key={s as number} position={[(s as number) * 0.42, 1.56, 0]} rotation={rot as [number, number, number]}>
            <Box size={[0.2, 0.62, 0.22]} pos={[0, -0.31, 0]} color={F.suit} />
            <Box size={[0.17, 0.06, 0.19]} pos={[0, -0.64, 0]} color={F.shirt} />
            <Box size={[0.16, 0.15, 0.19]} pos={[0, -0.74, 0]} color={F.skin} />
          </group>
        ))}
        <Box size={[0.16, 0.1, 0.16]} pos={[0, 1.66, 0]} color={F.skinShade} />
        <Box size={[0.44, 0.48, 0.42]} pos={[0, 1.95, 0]} color={F.skin} />
        {/* coiffure plaquée + mèche */}
        <Box size={[0.48, 0.12, 0.46]} pos={[0, 2.21, 0]} color={F.hair} />
        <Box size={[0.3, 0.08, 0.14]} pos={[0.04, 2.28, 0.17]} color={F.hair} />
        <Box size={[0.48, 0.26, 0.1]} pos={[0, 2.06, -0.19]} color={F.hair} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box size={[0.07, shocked ? 0.08 : 0.06, 0.02]} pos={[s * 0.1, 1.985, 0.212]} color="#111111" />
            <Box size={[0.12, 0.026, 0.02]} pos={[s * 0.1, shocked ? 2.07 : 2.05, 0.214]} rot={[0, 0, s * (shocked ? 0.15 : -0.12)]} color={F.hair} />
          </group>
        ))}
        <Box size={[0.06, 0.08, 0.06]} pos={[0, 1.92, 0.235]} color={F.skinShade} />
        {/* bouche : sourire large, s'ouvre en parlant */}
        <Box size={[shocked ? 0.1 : 0.18, 0.024 + 0.08 * m + (shocked ? 0.06 : 0), 0.02]} pos={[0, 1.83 - 0.04 * m, 0.213]} color={F.mouth} />
      </group>
    </group>
  );
};
