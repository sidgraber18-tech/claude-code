// Sous-titres mot à mot : capitales blanches, contour noir, mots-clés en jaune,
// toujours au-dessus des 350 px du bas (zone de l'interface Instagram).
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useEpisode, type Word } from '../lib/timeline';
import brand from '../../data/brand.json';

const MAX_WORDS = 3;
const SAFE_BOTTOM = 350;

function pages(words: Word[]): Word[][] {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= MAX_WORDS || /[.?!,—]$/.test(w.text)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
}

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { captions } = useEpisode();
  const ms = (frame / fps) * 1000;
  const line = captions.find((l) => l.show && ms >= l.startMs && ms <= l.endMs + 300);
  if (!line) return null;
  const pg = pages(line.words);
  const page = [...pg].reverse().find((p) => p[0].startMs <= ms) ?? pg[0];

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: SAFE_BOTTOM + 40,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '0 26px',
        fontFamily: '"Archivo", sans-serif',
        fontWeight: 900,
        fontSize: 86,
        lineHeight: 1.05,
        textTransform: 'uppercase',
        letterSpacing: '-0.01em',
      }}
    >
      {page.map((w, i) => {
        const shown = ms >= w.startMs;
        const active = ms >= w.startMs && ms < w.endMs;
        return (
          <span
            key={i}
            style={{
              color: w.key ? brand.colors.yellow : '#ffffff',
              WebkitTextStroke: '14px #000',
              paintOrder: 'stroke fill',
              textShadow: '0 8px 0 rgba(0,0,0,.85)',
              opacity: shown ? 1 : 0,
              transform: `scale(${active ? 1.08 : 1})`,
              display: 'inline-block',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
