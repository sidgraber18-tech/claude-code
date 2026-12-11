// Une scène 3D rendue en basse résolution (360×640) puis agrandie ×3 en gros pixels nets.
import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useVideoConfig } from 'remotion';
import type * as THREE from 'three';

export const LOW_W = 360;
export const LOW_H = 640;

export type Shot = { pos: [number, number, number]; look: [number, number, number]; fov?: number };

const CameraRig: React.FC<Shot> = ({ pos, look, fov = 40 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...pos);
  camera.lookAt(...look);
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

export const Stage: React.FC<{ shot: Shot; children: React.ReactNode; background?: string }> = ({ shot, children, background = '#000' }) => {
  const { width } = useVideoConfig();
  const scale = width / LOW_W;
  return (
    <div style={{ position: 'absolute', inset: 0, background, overflow: 'hidden' }}>
      <ThreeCanvas
        width={LOW_W}
        height={LOW_H}
        dpr={1}
        flat
        gl={{ antialias: false, preserveDrawingBuffer: true }}
        camera={{ fov: shot.fov ?? 40, near: 0.05, far: 60, position: shot.pos }}
        style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${scale})`, transformOrigin: '0 0', imageRendering: 'pixelated' }}
      >
        <CameraRig {...shot} />
        {/* un soleil fort et chaud + ambiance violette dans les ombres */}
        <ambientLight intensity={0.85} color="#b9a8ff" />
        <directionalLight intensity={2.1} color="#fff0d2" position={[2.5, 4.5, 3.5]} />
        {children}
      </ThreeCanvas>
    </div>
  );
};

/** Interpolation linéaire bornée, pratique pour les push-in de caméra. */
export const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => {
  const k = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
