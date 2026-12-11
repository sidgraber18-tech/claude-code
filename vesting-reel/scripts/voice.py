#!/usr/bin/env python3
"""reel.json -> ElevenLabs (une voix par personnage) -> public/voice/<id>.mp3 + data/alignment/<id>.json

Usage :
  export ELEVENLABS_API_KEY=...      # jamais dans un fichier commité
  python3 scripts/voice.py            # génère seulement les répliques manquantes
  python3 scripts/voice.py --force    # régénère tout
Puis : node scripts/captions.mjs     # sous-titres calés sur les vrais timings

Coût indicatif : ~60 mots ≈ 400 caractères ≈ 0,02–0,03 $ par reel (0 $ sur le palier gratuit).
Pas de dépendance : bibliothèque standard uniquement.
"""
import base64
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps"


def main() -> int:
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        print("ELEVENLABS_API_KEY manquant. Rendu muet possible quand même (timings estimés).")
        return 1
    force = "--force" in sys.argv
    reel = json.loads((ROOT / "data/reel.json").read_text("utf-8"))
    voices = json.loads((ROOT / "data/voices.json").read_text("utf-8"))
    (ROOT / "public/voice").mkdir(parents=True, exist_ok=True)
    (ROOT / "data/alignment").mkdir(parents=True, exist_ok=True)

    chars = 0
    for scene in reel["scenes"]:
        for i, line in enumerate(scene["lines"]):
            lid = f"{scene['id']}-{i}"
            mp3 = ROOT / "public/voice" / f"{lid}.mp3"
            align = ROOT / "data/alignment" / f"{lid}.json"
            if mp3.exists() and align.exists() and not force:
                continue
            v = voices[line["speaker"]]
            if v["voice_id"].startswith("REMPLACE"):
                print(f"Renseigne le voice_id de « {line['speaker']} » dans data/voices.json")
                return 1
            text = re.sub(r"\*", "", line["text"])
            body = json.dumps({
                "text": text,
                "model_id": voices.get("model_id", "eleven_multilingual_v2"),
                "voice_settings": {"stability": v.get("stability", 0.6), "similarity_boost": 0.8, "style": v.get("style", 0.0)},
            }).encode()
            req = urllib.request.Request(API.format(voice=v["voice_id"]), data=body, method="POST",
                                         headers={"xi-api-key": key, "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=120) as r:
                data = json.load(r)
            mp3.write_bytes(base64.b64decode(data["audio_base64"]))
            align.write_text(json.dumps(data["alignment"], ensure_ascii=False), "utf-8")
            chars += len(text)
            end = data["alignment"]["character_end_times_seconds"][-1]
            print(f"✓ {lid} ({line['speaker']}) {end:.2f}s — « {text} »")
    print(f"{chars} caractères envoyés.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
