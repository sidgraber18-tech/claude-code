// Rendu en lot de tous les épisodes / variantes.
//   node scripts/batch.mjs                 -> tout (saute ce qui est déjà à jour)
//   node scripts/batch.mjs vesting-02      -> seulement les ids qui contiennent « vesting-02 »
//   node scripts/batch.mjs --covers        -> seulement les couvertures (frame 0), très rapide
//   node scripts/batch.mjs --force         -> re-rend même si rien n'a changé
// Sorties : out/<id>.mp4, out/covers/<id>.png, out/manifest.csv, out/gallery.html
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { ROOT, readJson, listEpisodes } from './lib.mjs';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const filters = args.filter((a) => !a.startsWith('--'));
const coversOnly = flags.has('--covers');
const force = flags.has('--force');
const gl = process.env.REMOTION_GL ?? 'swangle';
const browserExecutable = process.env.REMOTION_BROWSER || null;
const concurrency = Number(process.env.REMOTION_CONCURRENCY) || Math.max(1, os.cpus().length);

execFileSync('node', [path.join(ROOT, 'scripts/build.mjs')], { stdio: 'inherit' });

// Empreinte du code : si src/ change, tout est re-rendu automatiquement.
function hashDir(dir, h) {
  for (const f of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, f);
    if (p.includes(`${path.sep}generated`)) continue;
    if (fs.statSync(p).isDirectory()) hashDir(p, h);
    else h.update(f).update(fs.readFileSync(p));
  }
  return h;
}
const codeHash = hashDir(path.join(ROOT, 'src'), crypto.createHash('sha1'))
  .update(fs.readFileSync(path.join(ROOT, 'data/brand.json')))
  .digest('hex');

const all = listEpisodes();
const todo = all.filter(({ reel }) => !filters.length || filters.some((f) => reel.id.includes(f)));
if (!todo.length) {
  console.error('Aucun épisode ne correspond à : ' + filters.join(', '));
  process.exit(1);
}

const stampsPath = path.join(ROOT, 'out/.stamps.json');
const stamps = fs.existsSync(stampsPath) ? JSON.parse(fs.readFileSync(stampsPath, 'utf8')) : {};
fs.mkdirSync(path.join(ROOT, 'out/covers'), { recursive: true });

const stampOf = (reel) => {
  const caps = fs.readFileSync(path.join(ROOT, 'captions', `${reel.id}.json`));
  const audio = JSON.parse(caps).lines.filter((l) => l.audio).map((l) => fs.statSync(path.join(ROOT, 'public', l.audio)).size);
  return crypto.createHash('sha1').update(codeHash).update(JSON.stringify(reel)).update(caps).update(JSON.stringify(audio)).digest('hex');
};

console.log(`Bundle Remotion (une seule fois pour ${todo.length} épisode(s))…`);
const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src/index.ts') });
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions: { gl } });
const common = { serveUrl, puppeteerInstance: browser, chromiumOptions: { gl }, browserExecutable, logLevel: 'error' };

let rendered = 0;
let skipped = 0;
for (const { reel } of todo) {
  const inputProps = { id: reel.id };
  const composition = await selectComposition({ ...common, id: reel.id, inputProps });
  const cover = path.join(ROOT, 'out/covers', `${reel.id}.png`);
  const stamp = stampOf(reel);
  const coverFresh = fs.existsSync(cover) && stamps[reel.id]?.cover === stamp;
  if (force || !coverFresh) {
    await renderStill({ ...common, composition, inputProps, output: cover, frame: 0, scale: 0.5, imageFormat: 'png' });
  }
  if (!coversOnly) {
    const mp4 = path.join(ROOT, 'out', `${reel.id}.mp4`);
    if (!force && fs.existsSync(mp4) && stamps[reel.id]?.video === stamp) {
      skipped++;
      console.log(`= ${reel.id} (à jour)`);
    } else {
      const t0 = Date.now();
      let last = -1;
      await renderMedia({
        ...common,
        composition,
        inputProps,
        codec: 'h264',
        outputLocation: mp4,
        crf: 24,
        imageFormat: 'jpeg',
        jpegQuality: 92,
        pixelFormat: 'yuv420p',
        concurrency,
        onProgress: ({ progress }) => {
          const p = Math.floor(progress * 10);
          if (p !== last) { last = p; process.stdout.write(`\r▶ ${reel.id} ${p * 10}%   `); }
        },
      });
      rendered++;
      console.log(`\r✓ ${reel.id} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      stamps[reel.id] = { ...stamps[reel.id], video: stamp };
    }
  }
  stamps[reel.id] = { ...stamps[reel.id], cover: stamp };
  fs.writeFileSync(stampsPath, JSON.stringify(stamps, null, 2));
}
await browser.close({ silent: true });

// ---------- manifest + galerie (sur TOUS les épisodes, pas seulement ceux du lot) ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const csvCell = (s) => (/[",\n]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : s);
const rows = all.map(({ reel }) => {
  const t = reel.test;
  const change = t ? Object.entries(t.changes).map(([k, v]) => `${k} = ${v}`).join(' ; ') : 'témoin';
  return {
    id: reel.id,
    base: t?.base ?? reel.id,
    axis: t?.axis ?? 'control',
    variant: t?.key ?? 'a',
    change,
    pov: reel.scenes.find((s) => s.pov)?.pov ?? '',
    video: fs.existsSync(path.join(ROOT, 'out', `${reel.id}.mp4`)) ? `${reel.id}.mp4` : '',
  };
});
const cols = ['id', 'base', 'axis', 'variant', 'change', 'pov', 'video'];
fs.writeFileSync(path.join(ROOT, 'out/manifest.csv'), [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');

const groups = {};
for (const r of rows) {
  const g = r.axis === 'control' ? r.id : `${r.base} · ${r.axis}`;
  (groups[g] ??= []).push(r);
}
// chaque test affiche son témoin en premier
for (const [g, list] of Object.entries(groups)) {
  const base = g.split(' · ')[0];
  if (g.includes(' · ')) list.unshift({ ...rows.find((r) => r.id === base), change: 'témoin' });
}
const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>VESTING — galerie des tests</title><style>
body{margin:0;font-family:system-ui,sans-serif;background:#07181c;color:#f2f7f6;padding:24px}
h1{margin:0 0 4px;font-size:1.6rem} p.sub{margin:0 0 24px;color:#a9c2c7}
h2{font-size:1.1rem;margin:28px 0 12px;color:#ffe600;font-family:ui-monospace,monospace}
.row{display:flex;gap:16px;overflow-x:auto;padding-bottom:8px}
.card{flex:0 0 230px;background:#0d262c;border:1px solid #2b4d55;border-radius:10px;padding:10px}
.card img,.card video{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:6px;background:#000;display:block}
.id{font-family:ui-monospace,monospace;font-size:.78rem;margin:8px 0 4px;color:#5fd4e6}
.chg{font-size:.8rem;color:#d9ecec;white-space:pre-wrap;word-break:break-word}
.ctl{outline:2px solid #ffe600}
</style></head><body>
<h1>VESTING — galerie des tests</h1>
<p class="sub">${rows.length} reels · ${rows.filter((r) => r.video).length} rendus · un seul élément change par variante (bordure jaune = témoin). Après publication, note les chiffres dans tests/results.csv puis lance npm run report.</p>
${Object.entries(groups).map(([g, list]) => `<h2>${esc(g)}</h2><div class="row">${list.map((r) => `<div class="card${r.change === 'témoin' ? ' ctl' : ''}">${r.video ? `<video src="${esc(r.video)}" poster="covers/${esc(r.id)}.png" controls preload="none" playsinline></video>` : `<img src="covers/${esc(r.id)}.png" alt="">`}<div class="id">${esc(r.id)}</div><div class="chg">${esc(r.change)}</div></div>`).join('')}</div>`).join('\n')}
</body></html>`;
fs.writeFileSync(path.join(ROOT, 'out/gallery.html'), html);
console.log(`\nTerminé : ${rendered} rendu(s), ${skipped} déjà à jour · out/gallery.html · out/manifest.csv`);
