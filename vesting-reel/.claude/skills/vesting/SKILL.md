---
name: vesting
description: Règles du pipeline de reels VESTING (Remotion + Three.js low-poly, look PS1/PS2). À utiliser pour créer, modifier ou rendre un épisode VESTING dans ce dossier.
---

# Reels VESTING — règles apprises au reel 1

## Un épisode = un fichier
- Le seul fichier à éditer par épisode : `data/reel.json` (scènes, slogans, répliques, couleurs).
- `*mots*` dans une réplique = mots-clés en jaune dans les sous-titres.
- `at` = début de la réplique en secondes, relatif à la scène.
- Ne pas toucher `data/captions.json` à la main : il est généré par `node scripts/captions.mjs`.

## Boucle de travail
1. Modifier `data/reel.json`.
2. `node scripts/captions.mjs` : il prévient si une réplique déborde de sa scène.
3. `bash scripts/sheet.sh` : planche contact `out/sheet.png`, une image par plan. La REGARDER.
4. Corriger, puis `bash scripts/render.sh` -> `out/<id>.mp4` + couverture.
5. Voix : `ELEVENLABS_API_KEY=... python3 scripts/voice.py`, puis relancer les étapes 2 à 4.

## Cadrage (non négociable)
- Rien d'important dans les 350 px du bas (interface Instagram). Les sous-titres sont posés juste au-dessus.
- Le slogan du t-shirt ne doit JAMAIS passer sous les sous-titres. Dans chaque gros plan, il reste au-dessus d'environ 520 px du bas : on baisse `look`/`pos` en y plutôt que de serrer.
- Frame 0 = poster fini (caption POV déjà à l'écran).
- Une coupe franche toutes les 2 à 4 s, déclenchée par les répliques (voir `lineAt` dans les scènes).

## Style
- Héros deadpan : il ne bouge presque pas, seule la mâchoire s'ouvre sur les mots. L'ami gesticule.
- Rendu 3D en 360×640 agrandi ×3 (gros pixels), bandes toon dures, sommets aimantés, dithering 4×4.
- Le mouvement tourne à 15 i/s (`ps2Frame`), la vidéo à 30 i/s.
- Les slogans sont dessinés sur canvas (`src/components/Shirt.ts`) : toujours bien orthographiés.

## Rendu sans GPU / réseau restreint
- WebGL logiciel par défaut (`swangle`). Avec un GPU : `REMOTION_GL=angle`.
- Si Remotion ne peut pas télécharger son navigateur : `REMOTION_BROWSER=/chemin/vers/chrome-headless-shell`.
