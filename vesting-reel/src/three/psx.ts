// Matériaux « PS1/PS2 » : bandes toon dures, sommets aimantés sur une grille basse résolution
// (le wobble quand la caméra bouge), et dithering ordonné 4×4 sur une palette réduite.
import * as THREE from 'three';

// Grille d'aimantation des sommets, en pixels écran (plus petit = plus de wobble)
const SNAP = new THREE.Vector2(160, 284);
const LEVELS = 20.0; // niveaux par canal après dithering

const VERT = /* glsl */ `#include <project_vertex>
  {
    vec4 p = gl_Position;
    p.xy = floor((p.xy / p.w) * uSnap + 0.5) / uSnap * p.w;
    gl_Position = p;
  }`;

const FRAG = /* glsl */ `
  {
    vec2 q = floor(gl_FragCoord.xy);
    vec2 a = mod(q, 2.0);
    vec2 b = mod(floor(q / 2.0), 2.0);
    float m = 4.0 * mod(2.0 * a.x + 3.0 * a.y, 4.0) + mod(2.0 * b.x + 3.0 * b.y, 4.0);
    float t = (m + 0.5) / 16.0 - 0.5;
    gl_FragColor.rgb = floor(gl_FragColor.rgb * ${LEVELS.toFixed(1)} + t + 0.5) / ${LEVELS.toFixed(1)};
  }`;

function patch(mat: THREE.Material): THREE.Material {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSnap = { value: SNAP };
    shader.vertexShader = 'uniform vec2 uSnap;\n' + shader.vertexShader.replace('#include <project_vertex>', VERT);
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', FRAG);
  };
  mat.customProgramCacheKey = () => 'psx-' + mat.type;
  return mat;
}

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (!gradient) {
    // 3 bandes dures : ombre, mi-teinte, lumière
    gradient = new THREE.DataTexture(new Uint8Array([90, 175, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

const cache = new Map<string, THREE.Material>();

/** Matériau toon éclairé, à plat. Mis en cache par couleur. */
export function toon(color: string): THREE.Material {
  const k = 'toon:' + color;
  if (!cache.has(k)) {
    cache.set(k, patch(new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() })));
  }
  return cache.get(k)!;
}

/** Matériau non éclairé (ciel, écrans, impressions). */
export function unlit(color: string): THREE.Material {
  const k = 'unlit:' + color;
  if (!cache.has(k)) cache.set(k, patch(new THREE.MeshBasicMaterial({ color })));
  return cache.get(k)!;
}

/** Matériau texturé (t-shirt, écran du laptop). Non mis en cache : une texture par instance. */
export function textured(map: THREE.Texture, opts: { lit?: boolean; alphaTest?: number } = {}): THREE.Material {
  const base = opts.lit
    ? new THREE.MeshToonMaterial({ map, gradientMap: toonGradient(), alphaTest: opts.alphaTest ?? 0, transparent: false })
    : new THREE.MeshBasicMaterial({ map, alphaTest: opts.alphaTest ?? 0 });
  return patch(base);
}

/** Canvas -> texture « 256 px » aux pixels nets. */
export function canvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

/** Le jeu tourne « à 15 i/s » : on fige le mouvement une frame sur deux. */
export const ps2Frame = (frame: number) => frame - (frame % 2);
