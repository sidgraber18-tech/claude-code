import { createContext, useContext } from 'react';

export type Speaker = 'hero' | 'friend';
export type Word = { text: string; key: boolean; startMs: number; endMs: number };
export type CaptionLine = {
  id: string;
  key: string;
  scene: string;
  speaker: Speaker;
  show: boolean;
  audio: string | null;
  startMs: number;
  endMs: number;
  words: Word[];
};
export type Line = { speaker: Speaker; at: number; text: string };
export type SceneData = {
  id: string;
  component: string;
  durationSec: number;
  wall: string;
  floor: string;
  shirt: string;
  pov?: string;
  laptop?: string[];
  captions?: boolean;
  lines: Line[];
};
export type Episode = {
  id: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  scenes: SceneData[];
  test?: { base: string; axis: string; key: string; metric?: string; changes: Record<string, string> };
};
export type EpisodeBundle = { reel: Episode; captions: CaptionLine[] };

export const EpisodeContext = createContext<EpisodeBundle | null>(null);
export function useEpisode(): EpisodeBundle {
  const ep = useContext(EpisodeContext);
  if (!ep) throw new Error('useEpisode() hors d’un épisode');
  return ep;
}

export const totalFrames = (reel: Episode) => reel.scenes.reduce((a, s) => a + Math.round(s.durationSec * reel.fps), 0);

/** Ouverture de bouche 0..1 d'un personnage à l'instant ms (3 crans, façon PS2). */
export function mouthAt(captions: CaptionLine[], speaker: Speaker, ms: number): number {
  for (const line of captions) {
    if (line.speaker !== speaker || ms < line.startMs || ms > line.endMs) continue;
    for (const w of line.words) {
      if (ms >= w.startMs && ms < w.endMs) {
        const p = (ms - w.startMs) / Math.max(1, w.endMs - w.startMs);
        const v = Math.sin(p * Math.PI);
        return v > 0.66 ? 1 : v > 0.25 ? 0.55 : 0.2;
      }
    }
    return 0;
  }
  return 0;
}

/** Vrai si le personnage est en train de dire une réplique (pour les gestes). */
export function isSpeaking(captions: CaptionLine[], speaker: Speaker, ms: number): boolean {
  return captions.some((l) => l.speaker === speaker && ms >= l.startMs && ms <= l.endMs);
}
