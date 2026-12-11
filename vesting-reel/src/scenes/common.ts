import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ps2Frame } from '../three/psx';
import { mouthAt, isSpeaking, useEpisode, type SceneData } from '../lib/timeline';

export type SceneProps = { scene: SceneData; startMs: number };

/** Tout ce qu'une scène doit savoir à l'instant t. */
export function useBeat(startMs: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { captions } = useEpisode();
  const f = ps2Frame(frame); // mouvement à 15 i/s
  const sec = f / fps;
  const ms = startMs + sec * 1000;
  return {
    frame: f,
    sec,
    heroMouth: mouthAt(captions, 'hero', ms),
    friendMouth: mouthAt(captions, 'friend', ms),
    friendTalking: isSpeaking(captions, 'friend', ms),
  };
}

/** Début (en s, relatif à la scène) de la n-ième réplique d'un personnage. */
export const lineAt = (scene: SceneData, speaker: 'hero' | 'friend', n = 0, fallback = 0) =>
  scene.lines.filter((l) => l.speaker === speaker)[n]?.at ?? fallback;
