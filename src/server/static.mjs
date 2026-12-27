import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { HttpError } from './errors.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/** Serves the front end and the recorded clips, with the range requests Safari needs for audio. */
export function staticFiles(publicDir) {
  const base = resolve(publicDir);

  return async function serve(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Use GET', { Allow: 'GET, HEAD' });
    const { path, info } = await locate(base, url.pathname);
    const etag = `"${info.size.toString(36)}-${Math.trunc(info.mtimeMs).toString(36)}"`;
    res.setHeader('ETag', etag);
    res.setHeader('Accept-Ranges', 'bytes');
    // Browsers check back each time (a tiny 304), unless the address carries a version: clip.mp3?v=2
    res.setHeader('Cache-Control', url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'no-cache');

    if (matches(req.headers['if-none-match'], etag)) { res.writeHead(304); res.end(); return; }

    const ifRange = req.headers['if-range'];
    const range = !ifRange || ifRange === etag ? parseRange(req.headers.range, info.size) : null;
    if (range === 'outside') {
      throw new HttpError(416, 'That part of the file does not exist', { 'Content-Range': `bytes */${info.size}` });
    }
    const { start, end } = range ?? { start: 0, end: info.size - 1 };
    if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${info.size}`);
    res.writeHead(range ? 206 : 200, {
      'Content-Type': TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream',
      'Content-Length': end - start + 1,
    });
    if (req.method === 'HEAD' || info.size === 0) { res.end(); return; }
    await pipeline(createReadStream(path, { start, end }), res);
  };
}

async function locate(base, pathname) {
  const missing = new HttpError(404, 'Not found');
  let name;
  try { name = decodeURIComponent(pathname); } catch { throw new HttpError(400, 'That address is not valid'); }
  if (name.includes('\0') || name.split(/[\\/]/).some((piece) => piece.startsWith('.'))) throw missing;
  const path = join(base, name.endsWith('/') ? `${name}index.html` : name);
  if (!path.startsWith(base + sep)) throw missing;
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) throw missing;
  return { path, info };
}

function matches(header, etag) {
  return header === '*' || (header ?? '').split(',').some((tag) => tag.trim().replace(/^W\//, '') === etag);
}

/** One byte range, 'outside' if it can't be met, or null to send the whole file. */
export function parseRange(header, size) {
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(header ?? '') ?? [];
  if (!from && !to) return null;
  if (!from) return Number(to) && size ? { start: Math.max(0, size - Number(to)), end: size - 1 } : 'outside';
  if (to && Number(to) < Number(from)) return null;
  if (Number(from) >= size) return 'outside';
  return { start: Number(from), end: Math.min(to ? Number(to) : Infinity, size - 1) };
}
