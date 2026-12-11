// Scanlines + vignette + léger flash de coupe : la couche « télé cathodique ».
import React from 'react';
import { useCurrentFrame } from 'remotion';

export const Ps2Overlay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 3px, transparent 3px 6px)',
          mixBlendMode: 'multiply',
        }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.45) 100%)' }} />
      {/* bruit de signal très léger, change à 15 i/s */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.05, background: `repeating-linear-gradient(${(f * 37) % 180}deg, #fff 0 1px, transparent 1px 7px)` }} />
    </div>
  );
};

/** Texte à l'écran style caption POV (minuscules, contour noir). */
export const OnScreenText: React.FC<{ text: string; top: number; size?: number; color?: string; font?: string; weight?: number; upper?: boolean }> = ({
  text,
  top,
  size = 64,
  color = '#fff',
  font = '"Archivo", sans-serif',
  weight = 800,
  upper = false,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 60,
      right: 60,
      top,
      textAlign: 'center',
      fontFamily: font,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 1.1,
      color,
      textTransform: upper ? 'uppercase' : 'none',
      WebkitTextStroke: `${Math.round(size / 7)}px #000`,
      paintOrder: 'stroke fill',
      whiteSpace: 'pre-line',
    }}
  >
    {text}
  </div>
);
