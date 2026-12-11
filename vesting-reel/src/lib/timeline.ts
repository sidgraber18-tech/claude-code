import reel from '../../data/reel.json';
import captions from '../../data/captions.json';

export type Speaker = 'hero' | 'friend';
export type Word = { text: string; key: boolean; startMs: number; endMs: number };
export type CaptionLine = {
  id: string;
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

export const REEL = reel as unknown as { id: string; fps: number; width: number; height: number; scenes: SceneData[] };
export const CAPTIONS = (captions as unknown as { lines: CaptionLine[] }).lines;

export const totalFrames = () => REEL.scenes.reduce((a, s) => a + Math.round(s.durationSec * REEL.fps), 0);

/** Ouverture de bouche 0..1 d'un personnage à l'instant ms (3 crans, façon PS2). */
export function mouthAt(speaker: Speaker, ms: number): number {
  for (const line of CAPTIONS) {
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
export function isSpeaking(speaker: Speaker, ms: number): boolean {
  return CAPTIONS.some((l) => l.speaker === speaker && ms >= l.startMs && ms <= l.endMs);
}
