// LE héros. Même fichier à chaque épisode : proportions, couleurs, t-shirt, expressions.
// Deadpan : paupières mi-closes, il ne bouge presque pas. Seule la mâchoire bouge sur les mots.
import React, { useMemo } from 'react';
import { Box } from '../three/Box';
import { canvasTexture, textured } from '../three/psx';
import { shirtPrint, teeFlat } from '../components/Shirt';
import brand from '../../data/brand.json';

export const HERO = {
  skin: '#e0ac7e',
  skinShade: '#c98f62',
  hair: '#3a2516',
  pants: '#2a3550',
  shoes: '#26262b',
  mouth: '#5a1e1e',
  tee: brand.colors.tee,
};

type Props = {
  shirt: string;
  /** 0 = bouche fermée, 1 = grande ouverte (piloté par les sous-titres) */
  mouth?: number;
  pose?: 'idle' | 'holdTee';
  /** frame PS2 (15 i/s) pour la respiration */
  frame?: number;
  position?: [number, number, number];
  rotationY?: number;
};

export const Hero: React.FC<Props> = ({ shirt, mouth = 0, pose = 'idle', frame = 0, position = [0, 0, 0], rotationY = 0 }) => {
  const printMat = useMemo(() => textured(canvasTexture(shirtPrint(shirt)), { lit: true }), [shirt]);
  const teeMat = useMemo(() => textured(canvasTexture(teeFlat(shirt)), { alphaTest: 0.5 }), [shirt]);
  const breathe = Math.sin(frame / 22) * 0.008; // presque rien : c'est le style
  const hold = pose === 'holdTee';
  const armX = hold ? -1.22 : 0;
  const armZ = hold ? 0.12 : 0.06;
  const m = Math.max(0, Math.min(1, mouth));
  const H = HERO;
  // quand il tient le t-shirt noir face caméra, il porte un tee clair dessous pour le contraste
  const body = hold ? '#d8d2c4' : H.tee;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* jambes + chaussures */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[0.24, 0.1, 0.32]} pos={[s * 0.13, 0.05, 0.04]} color={H.shoes} />
          <Box size={[0.22, 0.8, 0.24]} pos={[s * 0.13, 0.5, 0]} color={H.pants} />
        </group>
      ))}
      <group position={[0, breathe, 0]}>
        {/* torse = le t-shirt */}
        <Box size={[0.62, 0.7, 0.34]} pos={[0, 1.25, 0]} color={body} />
        {!hold && (
          <mesh position={[0, 1.27, 0.172]}>
            <planeGeometry args={[0.52, 0.52]} />
            <primitive object={printMat} attach="material" />
          </mesh>
        )}
        {/* bras (pivot à l'épaule) */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.4, 1.55, 0]} rotation={[armX, 0, s * armZ * (hold ? -1 : 1)]}>
            <Box size={[0.19, 0.26, 0.21]} pos={[0, -0.13, 0]} color={body} />
            <Box size={[0.15, 0.42, 0.17]} pos={[0, -0.47, 0]} color={H.skin} />
            <Box size={[0.16, 0.14, 0.19]} pos={[0, -0.74, 0]} color={H.skinShade} />
          </group>
        ))}
        {/* cou + tête */}
        <Box size={[0.16, 0.1, 0.16]} pos={[0, 1.65, 0]} color={H.skinShade} />
        <Box size={[0.44, 0.48, 0.42]} pos={[0, 1.94, 0]} color={H.skin} />
        <Box size={[0.48, 0.12, 0.46]} pos={[0, 2.2, 0]} color={H.hair} />
        <Box size={[0.48, 0.32, 0.1]} pos={[0, 2.04, -0.19]} color={H.hair} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box size={[0.06, 0.2, 0.42]} pos={[s * 0.235, 2.08, -0.02]} color={H.hair} />
            {/* yeux mi-clos : l'expression deadpan */}
            <Box size={[0.075, 0.04, 0.02]} pos={[s * 0.1, 1.975, 0.212]} color="#111111" />
            <Box size={[0.095, 0.028, 0.026]} pos={[s * 0.1, 1.995, 0.214]} color={H.skinShade} />
            <Box size={[0.12, 0.024, 0.02]} pos={[s * 0.1, 2.035, 0.214]} color={H.hair} />
          </group>
        ))}
        <Box size={[0.06, 0.08, 0.06]} pos={[0, 1.91, 0.235]} color={H.skinShade} />
        {/* mâchoire en boîte : s'ouvre sur les mots, c'est tout le lip-sync */}
        <Box size={[0.13, 0.022 + 0.07 * m, 0.02]} pos={[0, 1.825 - 0.035 * m, 0.213]} color={H.mouth} />
        {hold && (
          <mesh position={[0, 1.02, 0.66]}>
            <planeGeometry args={[1.0, 1.0]} />
            <primitive object={teeMat} attach="material" />
          </mesh>
        )}
      </group>
    </group>
  );
};
