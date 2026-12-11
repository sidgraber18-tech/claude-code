// Affiche "id frame" pour le milieu de chaque scène (utilisé par check.sh)
import fs from 'node:fs';
const reel = JSON.parse(fs.readFileSync(new URL('../data/reel.json', import.meta.url), 'utf8'));
let t = 0;
for (const s of reel.scenes) {
  const mid = Math.round((t + s.durationSec / 2) * reel.fps);
  console.log(`${s.id} ${mid}`);
  t += s.durationSec;
}
