// reel.json (+ alignements ElevenLabs si présents) -> data/captions.json
// Sans voix : timings estimés (~2,7 mots/s + pauses de ponctuation).
// Avec voix (scripts/voice.py) : timings réels mot à mot depuis data/alignment/*.json.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const reel = JSON.parse(fs.readFileSync(path.join(root, 'data/reel.json'), 'utf8'));

const WORDS_PER_SEC = 2.7;
const PUNCT_PAUSE_MS = 220;

// "I got promoted. *Six figures.*" -> [{text, key}]
function tokenize(text) {
  const out = [];
  let key = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let t = raw;
    const opens = t.startsWith('*');
    if (opens) { key = true; t = t.slice(1); }
    const closes = /\*[^\w]*$/.test(t);
    t = t.replace(/\*/g, '');
    if (t.replace(/[^\p{L}\p{N}]/gu, '') === '') { // "—" seul : se colle au mot précédent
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

// Alignement caractère par caractère ElevenLabs -> mots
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

let sceneStartMs = 0;
let mode = 'estimate';
const lines = [];
for (const scene of reel.scenes) {
  scene.lines.forEach((line, idx) => {
    const id = `${scene.id}-${idx}`;
    const startMs = Math.round(sceneStartMs + line.at * 1000);
    const tokens = tokenize(line.text);
    const alignPath = path.join(root, 'data/alignment', `${id}.json`);
    const audioPath = path.join(root, 'public/voice', `${id}.mp3`);
    let words;
    if (fs.existsSync(alignPath)) {
      words = fromAlignment(tokens, JSON.parse(fs.readFileSync(alignPath, 'utf8')), startMs);
      mode = 'elevenlabs';
    } else {
      words = estimate(tokens, startMs);
    }
    const endMs = words[words.length - 1].endMs;
    const sceneEndMs = sceneStartMs + scene.durationSec * 1000;
    if (endMs > sceneEndMs) {
      console.warn(`⚠ ${id} déborde de la scène de ${endMs - sceneEndMs} ms — avance "at" ou raccourcis la réplique.`);
    }
    lines.push({
      id,
      scene: scene.id,
      speaker: line.speaker,
      show: scene.captions !== false,
      audio: fs.existsSync(audioPath) ? `voice/${id}.mp3` : null,
      startMs,
      endMs,
      words,
    });
  });
  sceneStartMs += scene.durationSec * 1000;
}

const out = { mode, generatedAt: new Date().toISOString(), lines };
fs.writeFileSync(path.join(root, 'data/captions.json'), JSON.stringify(out, null, 2) + '\n');
const nWords = lines.reduce((a, l) => a + l.words.length, 0);
console.log(`captions.json : ${lines.length} répliques, ${nWords} mots, mode = ${mode}`);
