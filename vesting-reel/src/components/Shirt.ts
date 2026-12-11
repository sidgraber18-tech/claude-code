// Le slogan est DESSINÉ par le code : jamais deviné par un modèle, donc toujours juste.
import brand from '../../data/brand.json';

export const FONT_MONO = '"IBM Plex Mono"';
export const FONT_SANS = '"Archivo"';
export const FONT_SERIF = '"Libre Caslon Text"';

const SIZE = 256; // textures 256 px, comme à l'époque

function wrap(ctx: CanvasRenderingContext2D, words: string[], maxW: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width <= maxW || !cur) cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Écrit le slogan centré dans la boîte (x, y, w, h), taille de police ajustée pour remplir. */
function drawSlogan(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number) {
  const words = text.toUpperCase().split(/\s+/);
  let size = 64;
  let lines: string[] = [];
  for (; size > 8; size -= 2) {
    ctx.font = `700 ${size}px ${FONT_MONO}`;
    lines = wrap(ctx, words, w);
    const tooWide = lines.some((l) => ctx.measureText(l).width > w);
    if (!tooWide && lines.length * size * 1.05 <= h) break;
  }
  ctx.fillStyle = brand.colors.print;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lh = size * 1.05;
  const top = y + h / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x + w / 2, top + i * lh));
}

function signature(ctx: CanvasRenderingContext2D, cx: number, y: number, size: number) {
  ctx.font = `700 ${size}px ${FONT_SERIF}`;
  ctx.fillStyle = brand.colors.yellow;
  ctx.textAlign = 'center';
  ctx.fillText(brand.mark, cx, y);
}

function canvas(w = SIZE, h = SIZE) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

/** Impression avant du t-shirt porté par le héros. */
export function shirtPrint(text: string): HTMLCanvasElement {
  const { c, ctx } = canvas();
  ctx.fillStyle = brand.colors.tee;
  ctx.fillRect(0, 0, SIZE, SIZE);
  drawSlogan(ctx, text, 16, 14, SIZE - 32, SIZE - 64);
  signature(ctx, SIZE / 2, SIZE - 22, 18);
  return c;
}

/** T-shirt entier à plat (silhouette sur fond transparent) pour la carte de fin. */
export function teeFlat(text: string): HTMLCanvasElement {
  const { c, ctx } = canvas();
  const S = SIZE;
  ctx.fillStyle = brand.colors.tee;
  ctx.beginPath();
  ctx.moveTo(S * 0.36, S * 0.06); // col gauche
  ctx.quadraticCurveTo(S * 0.5, S * 0.16, S * 0.64, S * 0.06); // encolure
  ctx.lineTo(S * 0.98, S * 0.2); // épaule droite
  ctx.lineTo(S * 0.88, S * 0.4); // manche droite
  ctx.lineTo(S * 0.78, S * 0.35);
  ctx.lineTo(S * 0.78, S * 0.98); // flanc droit
  ctx.lineTo(S * 0.22, S * 0.98);
  ctx.lineTo(S * 0.22, S * 0.35); // flanc gauche
  ctx.lineTo(S * 0.12, S * 0.4);
  ctx.lineTo(S * 0.02, S * 0.2);
  ctx.closePath();
  ctx.fill();
  drawSlogan(ctx, text, S * 0.27, S * 0.2, S * 0.46, S * 0.56);
  signature(ctx, S / 2, S * 0.9, 13);
  return c;
}

/** Écran du laptop : terminal + barre de « vesting ». */
export function laptopScreen(lines: string[]): HTMLCanvasElement {
  const { c, ctx } = canvas(256, 160);
  ctx.fillStyle = '#0b1416';
  ctx.fillRect(0, 0, 256, 160);
  ctx.font = `700 15px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => {
    ctx.fillStyle = l.startsWith('✓') ? '#4ade9e' : l.startsWith('vesting') ? brand.colors.yellow : '#e8f0ee';
    ctx.fillText(l, 12, 12 + i * 22);
  });
  // barre de progression « vesting schedule »
  ctx.strokeStyle = brand.colors.yellow;
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 120, 232, 20);
  ctx.fillStyle = brand.colors.yellow;
  ctx.fillRect(16, 124, 150, 12);
  return c;
}
