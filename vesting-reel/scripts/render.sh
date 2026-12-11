#!/usr/bin/env bash
# Rendu final : MP4 1080x1920 + couverture PNG + contrôle du volume si audio
set -euo pipefail
cd "$(dirname "$0")/.."
# Navigateur optionnel (si Remotion ne peut pas télécharger le sien) : REMOTION_BROWSER=/chemin/vers/chrome
B=${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER}
ID=$(node -e "console.log(require('./data/reel.json').id)")
node scripts/captions.mjs
npx remotion render VestingReel "out/${ID}.mp4" --log=error $B
npx remotion still VestingReel "out/${ID}-cover.png" --frame=0 --log=error $B
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "out/${ID}.mp4" | grep -q .; then
  echo "Volume (cible Reels ≈ -14 LUFS) :"
  ffmpeg -hide_banner -nostats -i "out/${ID}.mp4" -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1
fi
ls -lh "out/${ID}.mp4" "out/${ID}-cover.png"
