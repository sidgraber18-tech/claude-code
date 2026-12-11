// 1) tests/matrix.json -> episodes/variants/*.json (un seul facteur change par variante)
// 2) chaque épisode -> captions/<id>.json (timings réels si la voix existe, sinon estimés)
// 3) src/generated/episodes.ts : une composition Remotion par épisode
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readJson, writeJson, lineKey, listEpisodes } from './lib.mjs';

const WORDS_PER_SEC = 2.7;
const PUNCT_PAUSE_MS = 220;
const voices = readJson('data/voices.json');

// ---------- 1. variantes ----------
function setPath(reel, dotted, value) {
  const [sceneId, ...rest] = dotted.split('.');
  const scene = reel.scenes.find((s) => s.id === sceneId);
  if (!scene) throw new Error(`Scène « ${sceneId} » introuvable dans ${reel.id} (chemin ${dotted})`);
  let obj = scene;
  for (let i = 0; i < rest.length - 1; i++) {
    obj = obj[rest[i]];
    if (obj === undefined) throw new Error(`Chemin invalide : ${dotted}`);
  }
  const last = rest[rest.length - 1];
  if (!(last in obj)) throw new Error(`Champ « ${last} » absent (chemin ${dotted}) : faute de frappe ?`);
  obj[last] = value;
}

const variantsDir = path.join(ROOT, 'episodes/variants');
fs.rmSync(variantsDir, { recursive: true, force: true });
fs.mkdirSync(variantsDir, { recursive: true });
const matrix = fs.existsSync(path.join(ROOT, 'tests/matrix.json')) ? readJson('tests/matrix.json') : { tests: [] };
let nVariants = 0;
for (const test of matrix.tests) {
  const base = readJson(`episodes/${test.base}.json`);
  for (const v of test.variants) {
    const reel = structuredClone(base);
    reel.id = `${test.base}-${test.axis}-${v.key}`;
    for (const [p, val] of Object.entries(v.set)) setPath(reel, p, val);
    reel.test = { base: test.base, axis: test.axis, key: v.key, metric: test.metric, changes: v.set };
    writeJson(`episodes/variants/${reel.id}.json`, reel);
    nVariants++;
  }
}

// ---------- 2. sous-titres ----------
function tokenize(text) {
  const out = [];
  let key = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let t = raw;
    if (t.startsWith('*')) { key = true; t = t.slice(1); }
    const closes = /\*[^\w]*$/.test(t);
    t = t.replace(/\*/g, '');
    if (t.replace(/[^\p{L}\p{N}]/gu, '') === '') { // « — » seul : collé au mot précédent
      if (out.length) out[out.length - 1].text += ' ' + t;
      if (closes) key = false;
      continue;
    }
    out.push({ text: t, key });
    if (closes) key = false;
  }
  return out;
}

function estimate(tokens, startMs) {
  const weights = tokens.map((w) => w.text.replace(/[^\p{L}\p{N}]/gu, '').length + 3);
  const total = weights.reduce((a, b) => a + b, 0);
  const speakMs = (tokens.length / WORDS_PER_SEC) * 1000;
  let t = startMs;
  return tokens.map((w, i) => {
    const d = (weights[i] / total) * speakMs;
    const word = { ...w, startMs: Math.round(t), endMs: Math.round(t + d) };
    t += d + (/[.?!,—]$/.test(w.text) ? PUNCT_PAUSE_MS : 0);
    return word;
  });
}

function fromAlignment(tokens, align, startMs) {
  const chars = align.characters;
  const st = align.character_start_times_seconds;
  const en = align.character_end_times_seconds;
  const spoken = chars.join('');
  let cursor = 0;
  return tokens.map((w) => {
    const clean = w.text.split(' ')[0];
    let i = spoken.indexOf(clean, cursor);
    if (i < 0) i = cursor;
    const j = Math.min(i + clean.length - 1, chars.length - 1);
    cursor = j + 1;
    return { ...w, startMs: Math.round(startMs + st[i] * 1000), endMs: Math.round(startMs + en[j] * 1000) };
  });
}

const episodes = listEpisodes();
const warnings = [];
const ids = new Set();
fs.rmSync(path.join(ROOT, 'captions'), { recursive: true, force: true });
for (const { file, reel } of episodes) {
  if (!/^[a-zA-Z0-9-]+$/.test(reel.id)) throw new Error(`id invalide « ${reel.id} » (${file}) : lettres, chiffres et tirets seulement`);
  if (ids.has(reel.id)) throw new Error(`id en double : ${reel.id}`);
  ids.add(reel.id);
  let sceneStartMs = 0;
  let voiced = 0;
  const lines = [];
  for (const scene of reel.scenes) {
    scene.lines.forEach((line, idx) => {
      const key = lineKey(line.speaker, line.text, voices);
      const startMs = Math.round(sceneStartMs + line.at * 1000);
      const tokens = tokenize(line.text);
      const alignPath = path.join(ROOT, 'data/alignment', `${key}.json`);
      const audioPath = path.join(ROOT, 'public/voice', `${key}.mp3`);
      const hasVoice = fs.existsSync(alignPath) && fs.existsSync(audioPath);
      if (hasVoice) voiced++;
      const words = hasVoice ? fromAlignment(tokens, readJson(alignPath), startMs) : estimate(tokens, startMs);
      const endMs = words[words.length - 1].endMs;
      const over = endMs - (sceneStartMs + scene.durationSec * 1000);
      if (over > 0) warnings.push(`${reel.id} · ${scene.id}-${idx} déborde de ${over} ms : avance « at » ou raccourcis la réplique`);
      lines.push({
        id: `${scene.id}-${idx}`,
        key,
        scene: scene.id,
        speaker: line.speaker,
        show: scene.captions !== false,
        audio: hasVoice ? `voice/${key}.mp3` : null,
        startMs,
        endMs,
        words,
      });
    });
    sceneStartMs += scene.durationSec * 1000;
  }
  const total = lines.length;
  writeJson(`captions/${reel.id}.json`, { mode: voiced === total && total ? 'voice' : voiced ? 'partial' : 'estimate', lines });
}

// ---------- 3. index des compositions ----------
const imports = [];
const entries = [];
episodes.forEach(({ file, reel }, i) => {
  imports.push(`import e${i} from '../../${file}';`, `import c${i} from '../../captions/${reel.id}.json';`);
  entries.push(`  { reel: e${i}, captions: c${i}.lines },`);
});
fs.writeFileSync(
  path.join(ROOT, 'src/generated/episodes.ts'),
  `// Généré par scripts/build.mjs : ne pas éditer à la main.\nimport type { EpisodeBundle } from '../lib/timeline';\n${imports.join('\n')}\n\nexport const EPISODES = [\n${entries.join('\n')}\n] as unknown as EpisodeBundle[];\n`,
);

warnings.forEach((w) => console.warn('⚠ ' + w));
console.log(`build : ${episodes.length} épisodes (${episodes.length - nVariants} de base + ${nVariants} variantes)`);
