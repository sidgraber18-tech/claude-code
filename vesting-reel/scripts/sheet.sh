#!/usr/bin/env bash
# Planche contact : une image par plan (y compris après chaque coupe) -> out/sheet.png
set -euo pipefail
cd "$(dirname "$0")/.."
B=${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER}
FRAMES=${FRAMES:-"0 110 200 300 450 500 590 660 740"}
mkdir -p out/sheet && rm -f out/sheet/*.png
for f in $FRAMES; do
  npx remotion still VestingReel "out/sheet/$(printf %04d "$f").png" --frame="$f" --scale=0.5 --log=error $B >/dev/null
done
n=$(echo $FRAMES | wc -w)
ffmpeg -v error -y -pattern_type glob -i 'out/sheet/*.png' -vf "scale=300:-1,tile=${n}x1:padding=6" -frames:v 1 out/sheet.png
echo out/sheet.png
