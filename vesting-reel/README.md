# VESTING — reel V1, 100 % code

Reel test de 25 s en 1080×1920 : low-poly façon PS1/PS2, en Remotion et Three.js. Aucune vidéo IA.
Le slogan du t-shirt est dessiné par le code, donc toujours bien orthographié.

| Scène | Temps | Contenu |
|---|---|---|
| 1 · Hook | 0–3 s | caption POV, héros en « NEED TOKENS FOR MY API », pas de voix |
| 2 · Brag | 3–9 s | l'ami : « I got promoted. Six figures. » → coupe → héros : « Cool. » |
| 3 · Retournement | 9–16 s | push-in, puis le slogan « YOU SHOULD HAVE USED CLAUDE » remplit l'écran |
| 4 · Révélation | 16–22 s | plan large → insert laptop « vesting: pending… » → « It's my vesting schedule. » |
| 5 · Carte de fin | 22–25 s | le héros tient le tee · VESTING ® · vesting.shop · DROP 001 |

## Démarrer

```bash
npm install
npm run studio                     # aperçu interactif dans le navigateur
bash scripts/sheet.sh              # planche contact : une image par plan -> out/sheet.png
bash scripts/render.sh             # -> out/vesting-01.mp4 + out/vesting-01-cover.png
```

Il faut Node 20+ et FFmpeg (pour la planche contact et le contrôle du volume).

## Ajouter la voix (ElevenLabs)

1. Choisis deux voix dans la Voice Library (héros deadpan grave, ami vif) et colle leurs `voice_id` dans `data/voices.json`.
2. Lance :
   ```bash
   export ELEVENLABS_API_KEY=...    # ne jamais la commiter
   python3 scripts/voice.py         # -> public/voice/*.mp3 + data/alignment/*.json
   bash scripts/render.sh           # sous-titres recalés sur les vrais timings, audio inclus
   ```

Sans clé, le rendu est muet et les sous-titres suivent un débit estimé (~2,7 mots/s).

## Épisode suivant

On ne modifie que `data/reel.json` (slogans, répliques, couleurs, durées), puis on refait le rendu.
Les règles de cadrage et de style sont dans `.claude/skills/vesting/SKILL.md`.

## À vérifier avant de poster

- Les slogans exacts (« NEED TOKENS FOR MY API », « YOU SHOULD HAVE USED CLAUDE », « LARPING UNTIL IT'S REAL ») ne figurent pas dans le texte de vesting.shop crawlé le 5 sept. 2026. Seul « Used Claude Tee — CHF 37.00 » y est confirmé.
- Musique : aucune pour l'instant. Ajoute une boucle licenciée dans `public/` ou un son tendance au moment de poster.
