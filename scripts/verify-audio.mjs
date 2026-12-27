// Checks the recorded voice library without using the network: every clip is there and is a
// whole MP3 of a sensible length, and every chant has valid word timings.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { shlokas } from '../src/content/index.mjs';
import { root } from '../src/server/config.mjs';
import { chantParts, speechClips, wordClips } from './clips.mjs';

const out = join(root, 'public/audio');
const problems = [];
const RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
const KBPS = { 3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] };

/** Length of an MP3 in seconds, by walking its frames. Throws if a frame is broken or cut short. */
function mp3Seconds(b) {
  let at = 0, seconds = 0;
  if (b.toString('latin1', 0, 3) === 'ID3') at = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]);
  while (at < b.length) {
    if (b.toString('latin1', at, at + 3) === 'TAG') break;
    const version = (b[at + 1] >> 3) & 3, layer = (b[at + 1] >> 1) & 3;
    const rate = RATES[version]?.[(b[at + 2] >> 2) & 3], kbps = KBPS[version === 3 ? 3 : 2][b[at + 2] >> 4];
    if (b[at] !== 0xff || b[at + 1] < 0xe0 || layer !== 1 || !rate || !kbps) throw new Error(`broken MP3 frame at byte ${at}`);
    const samples = version === 3 ? 1152 : 576;
    at += Math.floor((samples / 8) * kbps * 1000 / rate) + ((b[at + 2] >> 1) & 1);
    if (at > b.length) throw new Error('MP3 is cut short');
    seconds += samples / rate;
  }
  return seconds;
}

/** Returns the clip's length, or null after noting what is wrong with it. */
async function check(path) {
  try {
    const seconds = mp3Seconds(await readFile(join(out, path)));
    if (seconds < 0.5 || seconds > 30) problems.push(`${path}: unlikely length, ${seconds.toFixed(2)}s`);
    return seconds;
  } catch (e) { problems.push(`${path}: ${e.code === 'ENOENT' ? 'missing' : e.message}`); return null; }
}

let clips = 0, cues = 0;
const spoken = JSON.parse(await readFile(join(out, 'speech.json'), 'utf8').catch(() => '{}'));
for (const { path } of wordClips) { clips++; await check(path); }
for (const { path, beats } of speechClips) {
  clips++; const seconds = await check(path), starts = spoken[path] ?? [];
  if (starts.length !== beats.length) problems.push(`speech.json: ${path} needs ${beats.length} beat times`);
  if (starts.some((t, i) => (i && t <= starts[i - 1]) || t >= seconds)) problems.push(`speech.json: ${path} has beat times out of order`);
}
for (const s of shlokas.values()) {
  const file = `${s.id}/timings.json`;
  let timings = {};
  try { timings = JSON.parse(await readFile(join(out, file), 'utf8')) ?? {}; } catch (e) { problems.push(`${file}: ${e.code === 'ENOENT' ? 'missing' : 'not valid JSON'}`); }
  for (const { part, units } of chantParts(s)) {
    clips++;
    const seconds = await check(`${s.id}/${part}.mp3`), starts = timings[part];
    if (!Array.isArray(starts) || starts.length !== units.length) { problems.push(`${file}: ${part} needs ${units.length} start times`); continue; }
    cues += starts.length;
    starts.forEach((t, i) => {
      if (!Number.isFinite(t) || t < 0 || (i && t <= starts[i - 1])) problems.push(`${file}: ${part} time ${i} (${t}) is not after the one before`);
      if (seconds !== null && t >= seconds) problems.push(`${file}: ${part} time ${i} (${t}) is past the end of the clip`);
    });
  }
}
problems.forEach((p) => console.error(p));
console.log(problems.length ? `${problems.length} problems found` : `${clips} clips and ${cues} word timings are fine`);
process.exitCode = problems.length ? 1 : 0;
