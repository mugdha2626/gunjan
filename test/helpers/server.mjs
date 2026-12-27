import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../../src/server/app.mjs';

/** Builds a WAV file. Every field can be made wrong on purpose. */
export function makeWav({ seconds = 1, rate = 16000, channels = 1, bits = 16, encoding = 1, before = [], claim, loudness = 3000 } = {}) {
  const chunk = (name, body, size = body.length) => {
    const head = Buffer.alloc(8);
    head.write(name, 0, 'latin1');
    head.writeUInt32LE(size, 4);
    return Buffer.concat([head, body, Buffer.alloc(body.length % 2)]);
  };
  const format = Buffer.alloc(16);
  format.writeUInt16LE(encoding, 0);
  format.writeUInt16LE(channels, 2);
  format.writeUInt32LE(rate, 4);
  format.writeUInt32LE((rate * channels * bits) / 8, 8);
  format.writeUInt16LE((channels * bits) / 8, 12);
  format.writeUInt16LE(bits, 14);
  const sound = Buffer.alloc(Math.round(seconds * rate) * channels * (bits / 8));
  if (bits === 16) for (let at = 0; at < sound.length; at += 2) sound.writeInt16LE(Math.round(loudness * Math.sin(at / 20)), at);
  const body = Buffer.concat([
    Buffer.from('WAVE'), chunk('fmt ', format), ...before.map(([name, text]) => chunk(name, Buffer.from(text))),
    chunk('data', sound, claim ?? sound.length),
  ]);
  return chunk('RIFF', body);
}

/** A Sarvam client that hears the first word of the shloka, and remembers what it was asked. */
export function fakeSarvam(overrides = {}) {
  const calls = [];
  const heard = { 'sa-IN': 'वक्रतुण्ड', 'kn-IN': 'ವಕ್ರತುಂಡ', unknown: 'why?' };
  const base = {
    transcribe: async (_wav, language) => ({ text: heard[language] }),
    chat: async () => 'Hello',
    speak: async () => Buffer.from('mp3'),
    ...overrides,
  };
  const client = Object.fromEntries(Object.entries(base).map(([name, run]) => [name, (...args) => { calls.push([name, ...args]); return run(...args); }]));
  return { ...client, calls };
}

/** Starts the app on a free port with a small public folder of its own. */
export async function startApp(options = {}) {
  const publicDir = await mkdtemp(join(tmpdir(), 'gunjan-test-'));
  await writeFile(join(publicDir, 'index.html'), '<h1>Gunjan</h1>');
  await writeFile(join(publicDir, 'clip.mp3'), '0123456789');
  await writeFile(join(publicDir, '.secret'), 'no');
  const logs = [];
  const app = createApp({ sarvam: fakeSarvam(), publicDir, log: { error: (line) => logs.push(line) }, perMinute: 1000, retryDelay: 1, ...options });
  await new Promise((ready) => app.listen(0, '127.0.0.1', ready));
  const { port } = app.address();
  return {
    app, port, logs,
    get: (path, init) => fetch(`http://127.0.0.1:${port}${path}`, init),
    post: (path, body = makeWav(), headers) => fetch(`http://127.0.0.1:${port}${path}`, { method: 'POST', body, headers }),
    /** Sends the path exactly as written; fetch would tidy it first. */
    raw: (path, method = 'GET') => new Promise((done, fail) => {
      request({ host: '127.0.0.1', port, path, method }, (res) => { res.resume(); res.on('end', () => done(res.statusCode)); }).on('error', fail).end();
    }),
    async stop() {
      app.closeAllConnections();
      await new Promise((closed) => app.close(closed));
      await rm(publicDir, { recursive: true });
    },
  };
}
