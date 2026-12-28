import { createServer } from 'node:http';
import { guide, shlokas, unitsFor } from '../content/index.mjs';
import { describe, HttpError } from './errors.mjs';
import { answerQuestion, checkChant } from './lesson.mjs';
import { guardSarvam, visitorLimit, visitorOf } from './limits.mjs';
import { staticFiles } from './static.mjs';
import { cleanWav, isSilent, MAX_WAV_BYTES } from './wav.mjs';

const PART = /^(full|line-\d{1,3}|word-[a-z0-9-]+)$/;
const SECURITY_HEADERS = {
  // Everything comes from this server. data: and blob: let the page play Gannu's spoken answers.
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:", "media-src 'self' data: blob:", "connect-src 'self' data: blob:",
    "worker-src 'self' blob:", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'self'",
  ].join('; '),
  'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};

/** The web server: a small JSON API, and the files in publicDir. Nothing it receives is stored. */
export function createApp({ sarvam, publicDir, log = console, perMinute = 40, dailyCalls = 600, trustProxy = 0, retryDelay }) {
  const serveFile = staticFiles(publicDir);
  const waitFor = visitorLimit(perMinute);
  const guarded = guardSarvam(sarvam, { dailyCalls, retryDelay });

  /** Counts the try before reading the upload, so refused visitors cost almost nothing. */
  async function recording(req) {
    const wait = waitFor(visitorOf(req, trustProxy));
    if (wait) throw new HttpError(429, 'Too many tries at once', { 'Retry-After': String(wait) });
    return cleanWav(await readBody(req, MAX_WAV_BYTES));
  }

  const menu = [...shlokas.values()].map(({ id, title, about, languages }) => ({ id, title, about, languages }));
  const actions = {
    async lesson(req, shloka) {
      allowOnly(req, 'GET', 'HEAD');
      const { facts, ...lesson } = shloka;
      return { ...lesson, guide };
    },
    async check(req, shloka, { part }) {
      allowOnly(req, 'POST');
      if (!PART.test(part) || !unitsFor(shloka, part)) throw new HttpError(404, 'Unknown part');
      const wav = await recording(req);
      return isSilent(wav) ? { heard: false, words: [] } : checkChant(guarded, shloka, part, wav);
    },
    async ask(req, shloka, { url }) {
      allowOnly(req, 'POST');
      const asked = url.searchParams.get('lang');
      const lang = shloka.languages.includes(asked) ? asked : shloka.languages[0];
      const wav = await recording(req);
      return isSilent(wav) ? { heard: false } : answerQuestion(guarded, shloka, lang, wav);
    },
  };

  async function api(req, url) {
    const [action, id, part, ...rest] = url.pathname.split('/').slice(2);
    if (action === 'health' && id === undefined) { allowOnly(req, 'GET', 'HEAD'); return { ok: true }; }
    if (action === 'lessons' && id === undefined) { allowOnly(req, 'GET', 'HEAD'); return menu; }
    const run = Object.hasOwn(actions, action) ? actions[action] : null;
    if (!run || rest.length || (part !== undefined && action !== 'check')) throw new HttpError(404, 'Not found');
    const shloka = shlokas.get(id);
    if (!shloka) throw new HttpError(404, 'Unknown shloka');
    return run(req, shloka, { part: part ?? '', url });
  }

  const server = createServer(async (req, res) => {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
    try {
      const url = parseUrl(req.url);
      if (url.pathname.startsWith('/api/')) sendJson(res, 200, await api(req, url));
      else await serveFile(req, res, url);
    } catch (error) {
      if (res.headersSent || res.destroyed) { res.destroy(); return; } // the visitor left, or a file failed midway
      const known = friendly(error);
      if (known !== error) log.error(`Request failed: ${describe(error)}`);
      for (const name of ['ETag', 'Accept-Ranges']) res.removeHeader(name);
      sendJson(res, known.status, { error: known.message }, known.headers);
    }
  });
  server.headersTimeout = 10_000;
  server.requestTimeout = 60_000; // long enough for 30 s of sound over a slow phone connection
  return server;
}

function parseUrl(target) {
  // The leading host stops "//name" being read as a different site.
  try { return new URL(`http://localhost${target.startsWith('/') ? target : '/'}`); } catch { throw new HttpError(400, 'That address is not valid'); }
}

function allowOnly(req, ...methods) {
  if (!methods.includes(req.method)) throw new HttpError(405, `Use ${methods[0]}`, { Allow: methods.join(', ') });
}

function sendJson(res, status, body, headers = {}) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(text), 'Cache-Control': 'no-store', ...headers,
  });
  res.end(text);
}

/**
 * Reads the upload into memory only. The extra part of one that is too long is thrown away as
 * it arrives, and refused at the end: answering earlier can break the connection and lose the
 * answer. Far too much is refused at once.
 */
function readBody(req, max) {
  return new Promise((done, fail) => {
    const tooLong = new HttpError(413, 'Recording is too long');
    let chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= max) chunks.push(chunk); else chunks = [];
      if (size > max * 4) fail(tooLong);
    });
    req.on('end', () => (size > max ? fail(tooLong) : done(Buffer.concat(chunks))));
    req.on('error', () => fail(new HttpError(400, 'The recording did not arrive')));
  });
}

/** Turns anything unexpected into a message fit for a child's screen. */
function friendly(error) {
  if (error instanceof HttpError) return error;
  if (error?.name === 'TimeoutError') return new HttpError(504, 'Gannu took too long to listen');
  return new HttpError(502, 'Gannu could not listen just now');
}
