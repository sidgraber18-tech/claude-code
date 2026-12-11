import React from 'react';
import type * as THREE from 'three';
import { toon } from './psx';

type V3 = [number, number, number];

/** La brique de base de tout le décor : une boîte low-poly à plat. */
export const Box: React.FC<{
  size: V3;
  pos?: V3;
  rot?: V3;
  color?: string;
  material?: THREE.Material;
}> = ({ size, pos = [0, 0, 0], rot = [0, 0, 0], color = '#ff00ff', material }) => (
  <mesh position={pos} rotation={rot}>
    <boxGeometry args={size} />
    <primitive object={material ?? toon(color)} attach="material" />
  </mesh>
);
