// Records every fixed line in Gannu's voice, and times each chanted word so it can light up.
// Existing clips are kept. Use `npm run audio -- --force` to record them all again.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { shlokas } from '../src/content/index.mjs';
import { createSarvam } from '../src/sarvam/client.mjs';
import { align, score } from '../src/scoring/score.mjs';
import { sounds } from '../src/scoring/sounds.mjs';
import { root, sarvamKey } from '../src/server/config.mjs';
import { moods } from '../src/content/voice.mjs';
import { breathAfter, chantParts, speechClips, wordClips } from './clips.mjs';
import { decode, encode, join as stitch, trim } from './sound.mjs';

const sarvam = createSarvam(sarvamKey(), { timeout: 60000 });
const force = process.argv.includes('--force');
const out = join(root, 'public/audio');
const exists = (p) => access(p).then(() => true, () => false);
const done = async (paths) => !force && (await Promise.all(paths.map(exists))).every(Boolean);

/** Start time of each unit, from Sarvam's word timings matched sound by sound. */
async function timings(audio, units) {
  const { words } = await sarvam.transcribe(audio, 'kn-IN', { words: true });
  const at = [], heard = [];
  for (const w of words) {
    const s = sounds(w.text);
    s.forEach((x, i) => { heard.push(x); at.push(w.start == null ? null : w.start + ((w.end - w.start) * i) / s.length); });
  }
  const target = units.map((u) => sounds(u.sa));
  const { map } = align(target.flat(), heard);
  let from = 0;
  return units.map((u, k) => {
    const hit = map.slice(from, from + target[k].length).find((j) => j !== null && at[j] !== null);
    from += target[k].length;
    if (hit === undefined) throw new Error(`No timing for ${u.id}`);
    return Number(at[hit].toFixed(2));
  });
}

const cuesFile = join(out, 'speech.json');
const speechCues = JSON.parse(await readFile(cuesFile, 'utf8').catch(() => '{}'));
/** Records each beat in its own mood, then joins them with their pauses. */
async function speech({ path, language, beats }) {
  const file = join(out, path);
  if (speechCues[path]?.length === beats.length && (await done([file]))) return;
  const pieces = [];
  for (const b of beats) pieces.push({ pcm: trim(await decode(await sarvam.speak(b.text, language, moods[b.mood]))), pause: b.pause });
  const { pcm, starts } = stitch(pieces);
  await writeFile(file, await encode(pcm));
  speechCues[path] = starts;
}
/** Records a slow word, listens back, and keeps the first take that Sarvam hears correctly. */
async function word({ path, text, unit }) {
  const file = join(out, path);
  if (await done([file])) return;
  // A little silence first, so the opening consonant is never swallowed.
  for (let take = 0; take < 5; take++) {
    const pcm = trim(await decode(await sarvam.speak(text, 'kn-IN', { pace: 0.7 + take * 0.04 })));
    const mp3 = await encode(stitch([{ pcm: new Int16Array(0), pause: 0.12 }, { pcm, pause: 0.15 }]).pcm);
    const [sa, kn] = await Promise.all(['sa-IN', 'kn-IN'].map((l) => sarvam.transcribe(mp3, l)));
    if (score([unit], sa.text, kn.text).words[0]?.result === 'good') { await writeFile(file, mp3); return; }
  }
  throw new Error(`No clear take of ${path}. Run this again.`);
}

/** Chant clips and their timings are made together, so they always match. The full shloka joins the lines, with breaths. */
async function chants(shloka) {
  const parts = chantParts(shloka), dir = join(out, shloka.id), file = join(dir, 'timings.json');
  const cues = JSON.parse(await readFile(file, 'utf8').catch(() => '{}')); const lines = [];
  for (const { part, text, units } of parts.filter((p) => p.text)) {
    const clip = join(dir, `${part}.mp3`);
    if (!cues[part] || !(await done([clip]))) {
      const mp3 = await sarvam.speak(text, 'kn-IN', { pace: 0.75, codec: 'mp3' });
      cues[part] = await timings(mp3, units); await writeFile(clip, mp3);
    }
    lines.push({ pcm: await decode(await readFile(clip)), pause: breathAfter(lines.length), cues: cues[part] });
  }
  lines.at(-1).pause = 0.2;
  const { pcm, starts } = stitch(lines);
  cues.full = lines.flatMap((l, i) => l.cues.map((t) => Number((t + starts[i]).toFixed(2))));
  await writeFile(join(dir, 'full.mp3'), await encode(pcm));
  await writeFile(file, JSON.stringify(cues, null, 2) + '\n');
}

for (const dir of new Set([...speechClips.map((c) => dirname(c.path)), ...shlokas.keys()])) await mkdir(join(out, dir), { recursive: true });
const jobs = [...speechClips.map((c) => () => speech(c)), ...wordClips.map((c) => () => word(c)), ...[...shlokas.values()].map((s) => () => chants(s))];
const queue = [...jobs];
let failed = 0;
const worker = async () => { for (let job; (job = queue.shift());) await job().catch((e) => { failed++; console.error(e.message); }); };
await Promise.all(Array.from({ length: 4 }, worker));
const wanted = new Set(speechClips.map((c) => c.path));
await writeFile(cuesFile, JSON.stringify(Object.fromEntries(Object.entries(speechCues).filter(([p]) => wanted.has(p)).sort()), null, 1) + '\n');
console.log(`${jobs.length - failed} of ${jobs.length} recording jobs ready`);
process.exitCode = failed ? 1 : 0;
