// Une <Sequence> par scène, lue depuis reel.json ; voix + sous-titres depuis captions.json.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useVideoConfig } from 'remotion';
import '@fontsource/archivo/800.css';
import '@fontsource/archivo/900.css';
import '@fontsource/ibm-plex-mono/700.css';
import '@fontsource/libre-caslon-text/700.css';
import { EpisodeContext } from './lib/timeline';
import { EPISODES } from './generated/episodes';
import { Captions } from './components/Caption';
import { Ps2Overlay } from './components/Ps2Overlay';
import { Hook } from './scenes/Hook';
import { Brag } from './scenes/Brag';
import { Reversal } from './scenes/Reversal';
import { Reveal } from './scenes/Reveal';
import { EndCard } from './scenes/EndCard';
import type { SceneProps } from './scenes/common';

const SCENES: Record<string, React.FC<SceneProps>> = { Hook, Brag, Reversal, Reveal, EndCard };

// Les textures du t-shirt sont dessinées sur canvas : il faut les polices AVANT de dessiner.
const FONTS = ['700 40px "IBM Plex Mono"', '700 40px "Libre Caslon Text"', '900 40px "Archivo"', '800 40px "Archivo"'];

export const Reel: React.FC<{ id: string }> = ({ id }) => {
  const episode = EPISODES.find((e) => e.reel.id === id);
  if (!episode) throw new Error(`Épisode inconnu : ${id} (lance npm run build)`);
  const { reel, captions } = episode;
  const { fps } = useVideoConfig();
  const [handle] = useState(() => delayRender('Chargement des polices'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all(FONTS.map((f) => document.fonts.load(f)))
      .then(() => setReady(true))
      .finally(() => continueRender(handle));
  }, [handle]);
  if (!ready) return null;

  let from = 0;
  return (
    <EpisodeContext.Provider value={episode}>
    <AbsoluteFill style={{ background: '#000' }}>
      {reel.scenes.map((scene) => {
        const Comp = SCENES[scene.component];
        if (!Comp) throw new Error(`Scène inconnue : ${scene.component}`);
        const dur = Math.round(scene.durationSec * fps);
        const startMs = (from / fps) * 1000;
        const seq = (
          <Sequence key={scene.id} from={from} durationInFrames={dur} name={scene.id}>
            <Comp scene={scene} startMs={startMs} />
          </Sequence>
        );
        from += dur;
        return seq;
      })}
      <Ps2Overlay />
      <Captions />
      {captions.filter((l) => l.audio).map((l) => (
        <Sequence key={l.id} from={Math.round((l.startMs / 1000) * fps)} name={`voix ${l.id}`}>
          <Audio src={staticFile(l.audio!)} />
        </Sequence>
      ))}
    </AbsoluteFill>
    </EpisodeContext.Provider>
  );
};
