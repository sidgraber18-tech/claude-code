import React, { useMemo } from 'react';
import { Box } from './Box';
import { canvasTexture, textured, unlit } from './psx';
import { laptopScreen } from '../components/Shirt';

type Props = {
  wall: string;
  floor: string;
  window?: number | false; // position x de la fenêtre
  sofa?: number | false; // position x du canapé
  desk?: { x: number; z: number; lines: string[] } | false;
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, '0')).join('');
};

const Laptop: React.FC<{ lines: string[] }> = ({ lines }) => {
  const screen = useMemo(() => textured(canvasTexture(laptopScreen(lines))), [lines.join('|')]);
  return (
    <group>
      <Box size={[0.52, 0.025, 0.36]} pos={[0, 0.0125, 0]} color="#3d4248" />
      <group position={[0, 0.02, -0.17]} rotation={[-0.22, 0, 0]}>
        <Box size={[0.52, 0.34, 0.02]} pos={[0, 0.17, -0.012]} color="#3d4248" />
        <mesh position={[0, 0.17, 0.0]}>
          <planeGeometry args={[0.48, 0.3]} />
          <primitive object={screen} attach="material" />
        </mesh>
      </group>
    </group>
  );
};

export const Room: React.FC<Props> = ({ wall, floor, window: win = 0.6, sofa = false, desk = false }) => (
  <group>
    <Box size={[14, 0.1, 14]} pos={[0, -0.05, 0]} color={floor} />
    <Box size={[14, 7, 0.2]} pos={[0, 3.5, -2.3]} color={wall} />
    <Box size={[14, 0.16, 0.06]} pos={[0, 0.08, -2.18]} color={shade(wall, 0.7)} />
    {win !== false && (
      <group position={[win, 2.05, -2.17]}>
        <Box size={[1.5, 1.25, 0.08]} color="#f1ede2" />
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.32, 1.07]} />
          <primitive object={unlit('#a7d8ea')} attach="material" />
        </mesh>
        {/* skyline de la ville, en blocs */}
        {[
          [-0.5, 0.28, 0.3],
          [-0.22, 0.5, 0.22],
          [0.05, 0.36, 0.26],
          [0.32, 0.62, 0.2],
          [0.52, 0.3, 0.2],
        ].map(([x, h, w], i) => (
          <mesh key={i} position={[x, -0.535 + h / 2, 0.05]}>
            <planeGeometry args={[w, h]} />
            <primitive object={unlit(i % 2 ? '#6d9cb0' : '#7fadbf')} attach="material" />
          </mesh>
        ))}
        <Box size={[0.05, 1.07, 0.05]} pos={[0, 0, 0.06]} color="#f1ede2" />
        <Box size={[1.32, 0.05, 0.05]} pos={[0, 0, 0.06]} color="#f1ede2" />
      </group>
    )}
    {sofa !== false && (
      <group position={[sofa, 0, -1.5]}>
        <Box size={[1.9, 0.42, 0.8]} pos={[0, 0.21, 0]} color="#b5432f" />
        <Box size={[1.9, 0.62, 0.24]} pos={[0, 0.72, -0.3]} color="#9c3726" />
        <Box size={[0.24, 0.62, 0.8]} pos={[-0.95, 0.31, 0]} color="#9c3726" />
        <Box size={[0.24, 0.62, 0.8]} pos={[0.95, 0.31, 0]} color="#9c3726" />
        <Box size={[0.8, 0.12, 0.62]} pos={[-0.42, 0.48, 0.05]} color="#c9533e" />
        <Box size={[0.8, 0.12, 0.62]} pos={[0.42, 0.48, 0.05]} color="#c9533e" />
      </group>
    )}
    {desk && (
      <group position={[desk.x, 0, desk.z]}>
        <Box size={[1.1, 0.06, 0.6]} pos={[0, 0.76, 0]} color="#8a6a48" />
        {[
          [-0.5, -0.25],
          [0.5, -0.25],
          [-0.5, 0.25],
          [0.5, 0.25],
        ].map(([x, z], i) => (
          <Box key={i} size={[0.05, 0.74, 0.05]} pos={[x, 0.37, z]} color="#6e5236" />
        ))}
        <group position={[0, 0.79, 0.05]}>
          <Laptop lines={desk.lines} />
        </group>
        {/* mug « au cas où » */}
        <Box size={[0.08, 0.1, 0.08]} pos={[0.38, 0.84, 0.05]} color="#ffe600" />
      </group>
    )}
  </group>
);
