// Small sound tools for recording. Needs ffmpeg, but only when recording, never to run the app.
import { spawn } from 'node:child_process';
export const RATE = 24000;
function ffmpeg(args, input) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', ...args]), out = [], err = [];
    p.on('error', () => reject(new Error('Recording needs ffmpeg. Install it and try again.')));
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => err.push(d)); p.stdin.on('error', () => {});
    p.on('close', (c) => (c ? reject(new Error(`ffmpeg: ${Buffer.concat(err)}`)) : resolve(Buffer.concat(out)))); p.stdin.end(input);
  });
}
export async function decode(audio) { const b = await ffmpeg(['-i', 'pipe:0', '-f', 's16le', '-ac', '1', '-ar', String(RATE), 'pipe:1'], audio); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1))); }
export const encode = (pcm) => ffmpeg(['-f', 's16le', '-ac', '1', '-ar', String(RATE), '-i', 'pipe:0', '-b:a', '64k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'], Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength));

/** Cuts silence from both ends, leaving a breath of 40 ms, and softens the edges. */
export function trim(pcm) {
  let a = 0, b = pcm.length - 1; while (a < b && Math.abs(pcm[a]) < 250) a++; while (b > a && Math.abs(pcm[b]) < 250) b--;
  const pad = RATE * 0.04, out = pcm.slice(Math.max(0, a - pad), Math.min(pcm.length, b + pad)), fade = RATE * 0.012;
  for (let i = 0; i < fade && i < out.length; i++) { out[i] *= i / fade; out[out.length - 1 - i] *= i / fade; }
  return out;
}
/** Joins [{ pcm, pause }] and returns the sound and each piece's start time. */
export function join(pieces) {
  const starts = []; let n = 0; for (const p of pieces) { starts.push(Number((n / RATE).toFixed(2))); n += p.pcm.length + Math.round(p.pause * RATE); }
  const pcm = new Int16Array(n); let at = 0; for (const p of pieces) { pcm.set(p.pcm, at); at += p.pcm.length + Math.round(p.pause * RATE); }
  return { pcm, starts };
}
