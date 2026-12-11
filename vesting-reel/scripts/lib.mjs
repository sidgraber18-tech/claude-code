// Outils partagés par les scripts (Node, sans dépendance).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const readJson = (p) => JSON.parse(fs.readFileSync(path.resolve(ROOT, p), 'utf8'));
export const writeJson = (p, v) => {
  fs.mkdirSync(path.dirname(path.resolve(ROOT, p)), { recursive: true });
  fs.writeFileSync(path.resolve(ROOT, p), JSON.stringify(v, null, 2) + '\n');
};

/** Texte prononcé : sans les * des mots-clés. */
export const spokenText = (text) => text.replace(/\*/g, '');

/**
 * Clé de cache d'une réplique : même personnage + même voix + même texte = même fichier audio,
 * quel que soit l'épisode ou la variante. Doit rester identique à voice.py.
 */
export function lineKey(speaker, text, voices) {
  const v = voices[speaker] ?? {};
  const src = `${speaker}|${v.voice_id ?? ''}|${voices.model_id ?? ''}|${spokenText(text)}`;
  return crypto.createHash('sha1').update(src, 'utf8').digest('hex').slice(0, 12);
}

/** Tous les épisodes : bases (episodes/*.json) puis variantes (episodes/variants/*.json). */
export function listEpisodes() {
  const files = [];
  for (const dir of ['episodes', 'episodes/variants']) {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs).sort()) if (f.endsWith('.json')) files.push(`${dir}/${f}`);
  }
  return files.map((file) => ({ file, reel: readJson(file) }));
}

export function parseCsv(text) {
  const [head, ...rows] = text.trim().split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
  if (!head) return [];
  const cols = head.split(',').map((c) => c.trim());
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [cols[i], v.trim()])));
}
