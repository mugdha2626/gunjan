// Makes the test chants and transcribes them. Costs Sarvam credits, so every result is
// cached in transcripts.json and only missing ones are fetched. Audio stays outside the repo.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { createSarvam } from '../src/sarvam/client.mjs';
import { sarvamKey } from '../src/server/config.mjs';

const run = promisify(execFile);
const FILTERS = {
  pitch: 'asetrate=24000*1.25,aresample=24000,atempo=0.8', // a smaller, higher voice at the same speed
  slow: 'atempo=0.7',
  fast: 'atempo=1.4',
  quiet: 'volume=0.05',
  lead: 'adelay=4000:all=1',
};
const NOISE = 'anoisesrc=color=pink:amplitude=0.08:sample_rate=24000:seed=7';
const EMPTY = {
  silence: 'anullsrc=r=24000:cl=mono',
  hiss: 'anoisesrc=color=pink:amplitude=0.05:sample_rate=24000:seed=3',
  hum: 'sine=frequency=120:sample_rate=24000,volume=0.3',
};
const LANGS = ['sa', 'kn']; // the two the app uses; some saved clips also have 'te' from an earlier trial
// About Rs 2 per 1,000 characters spoken and Rs 0.49 per minute transcribed.
const cost = { speak: (chars) => chars * 0.002, listen: (seconds) => (seconds / 60) * 0.49 };

/** Changes whenever the audio would, so an edited case is fetched again. */
export function recipe(c, byId) {
  const { text, voice, lang, pace, effect } = c;
  const base = c.from ? recipe(byId.get(c.from), byId) : '';
  return createHash('sha256').update(JSON.stringify([text, voice, lang, pace, effect, base])).digest('hex').slice(0, 12);
}

/** Waits its turn (about one request a second) and tries again when Sarvam says to slow down. */
let next = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function politely(request, price, saved, stop) {
  for (;;) {
    const wait = Math.max(0, next - Date.now());
    next = Math.max(next, Date.now()) + 900;
    await sleep(wait);
    try { const out = await request(); saved.spent += price; return out; } catch (e) {
      if (e.status !== 429 || Date.now() > stop) throw e;
      next = Math.max(next, Date.now() + 8000);
    }
  }
}

export async function fetchMissing(cases, saved, file, { more, seconds = 45 }) {
  if (!(more > 0)) throw new Error('Say how many rupees may be spent, for example --fetch 5');
  const budget = saved.spent + more;
  const dir = process.env.EVAL_AUDIO || join(tmpdir(), 'gunjan-eval');
  await mkdir(dir, { recursive: true });
  const byId = new Map(cases.map((c) => [c.id, c]));
  const stop = Date.now() + seconds * 1000;
  const clientFor = (speaker) => createSarvam(sarvamKey(), {
    timeout: 40000,
    fetchImpl: (url, init) => {
      if (speaker && url.endsWith('/text-to-speech')) init = { ...init, body: JSON.stringify({ ...JSON.parse(init.body), speaker }) };
      return fetch(url, init);
    },
  });
  const making = new Map();
  const audio = (c) => {
    const path = join(dir, `${recipe(c, byId)}.wav`);
    if (!making.has(path)) making.set(path, make(c, path).catch((e) => { making.delete(path); throw e; }));
    return making.get(path);
  };
  async function make(c, path) {
    if (await access(path).then(() => true, () => false)) return path;
    const ff = (args) => run('ffmpeg', ['-v', 'error', '-y', ...args, '-ac', '1', '-ar', '24000', path]);
    if (c.from) {
      const src = await audio(byId.get(c.from));
      if (c.effect === 'noise') await ff(['-i', src, '-f', 'lavfi', '-i', NOISE, '-filter_complex', 'amix=duration=first:normalize=0']);
      else await ff(['-i', src, '-af', FILTERS[c.effect]]);
    } else if (EMPTY[c.effect]) await ff(['-f', 'lavfi', '-i', EMPTY[c.effect], '-t', '4']);
    else {
      const speak = () => clientFor(c.voice).speak(c.text, c.lang ?? 'kn-IN', { pace: c.pace });
      await writeFile(path, await politely(speak, cost.speak(c.text.length), saved, stop));
    }
    return path;
  }
  // The same audio scored against another part of the shloka needs no new transcript.
  const heard = new Map(Object.values(saved.clips).map((clip) => [clip.recipe, clip]));
  const reuse = () => { for (const c of cases) { const clip = heard.get(recipe(c, byId)); if (clip) saved.clips[c.id] ??= clip; } };
  reuse();
  const seen = new Set();
  const queue = cases.filter((c) => {
    const old = saved.clips[c.id];
    return old?.recipe !== recipe(c, byId) || LANGS.some((l) => old[l] === undefined);
  }).filter((c) => !seen.has(recipe(c, byId)) && seen.add(recipe(c, byId)));
  let failed = 0;
  // Two clips at a time with up to two requests each: never more than four calls at once.
  await Promise.all([0, 1].map(async () => {
    while (queue.length && Date.now() < stop && saved.spent < budget) {
      const c = queue.shift();
      try {
        const wav = await readFile(await audio(c));
        const key = recipe(c, byId);
        const clip = saved.clips[c.id]?.recipe === key ? saved.clips[c.id] : { recipe: key };
        const todo = LANGS.filter((l) => clip[l] === undefined);
        saved.clips[c.id] = clip;
        heard.set(key, clip);
        const hear = async (l) => {
          clip[l] = (await politely(() => clientFor().transcribe(wav, `${l}-IN`), cost.listen(wav.length / 48000), saved, stop)).text;
        };
        await Promise.all(todo.map(hear));
      } catch (e) { failed++; console.error(c.id, e.message); }
    }
  }));
  reuse();
  const ordered = Object.fromEntries(cases.filter((c) => LANGS.some((l) => saved.clips[c.id]?.[l] !== undefined)).map((c) => [c.id, saved.clips[c.id]]));
  await writeFile(file, JSON.stringify({ spent: Number(saved.spent.toFixed(2)), clips: ordered }, null, 1) + '\n');
  console.log(`${Object.keys(ordered).length} of ${cases.length} clips saved, ${failed} failed, about Rs ${saved.spent.toFixed(2)} spent so far`);
}
