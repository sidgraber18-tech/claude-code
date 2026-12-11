#!/usr/bin/env bash
# Images fixes au milieu de chaque scène + frame 0 (la couverture) -> out/stills/
set -euo pipefail
cd "$(dirname "$0")/.."
# Navigateur optionnel (si Remotion ne peut pas télécharger le sien) : REMOTION_BROWSER=/chemin/vers/chrome
B=${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER}
node scripts/captions.mjs
mkdir -p out/stills
npx remotion still VestingReel out/stills/00-cover.png --frame=0 --log=error $B
i=1
node scripts/frames.mjs | while read -r id frame; do
  npx remotion still VestingReel "out/stills/0${i}-${id}.png" --frame="$frame" --log=error $B
  i=$((i+1))
done
ls -1 out/stills
