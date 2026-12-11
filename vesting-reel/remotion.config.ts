import { Config } from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(24); // le dithering + les scanlines gonflent le fichier : 24 garde le rendu net (~16 Mo pour 25 s)
Config.setPixelFormat('yuv420p');
// WebGL sans GPU (serveur, CI) : rendu logiciel. Sur un Mac/PC avec GPU, « angle » est plus rapide.
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as 'swangle' | 'angle') ?? 'swangle');
