import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { parseRange } from '../src/server/static.mjs';
import { startApp } from './helpers/server.mjs';

let site;
before(async () => { site = await startApp(); });
after(() => site.stop());

test('the front page is served', async () => {
  const response = await site.get('/');
  assert.equal(await response.text(), '<h1>Gunjan</h1>');
  assert.match(response.headers.get('content-type'), /^text\/html/);
});

test('files outside public, hidden files and folders are not served', async () => {
  for (const path of ['/%2e%2e%2fpackage.json', '/..%5cpackage.json', '/.secret', '/%2esecret', '/nothing.mp3']) assert.equal(await site.raw(path), 404, path);
});

test('Safari can ask for part of a clip', async () => {
  const part = await site.get('/clip.mp3', { headers: { Range: 'bytes=2-4' } });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get('content-range'), 'bytes 2-4/10');
  assert.equal(part.headers.get('content-type'), 'audio/mpeg');
  assert.equal(await part.text(), '234');

  const outside = await site.get('/clip.mp3', { headers: { Range: 'bytes=10-' } });
  assert.equal(outside.status, 416);
  assert.equal(outside.headers.get('content-range'), 'bytes */10');
});

test('ranges are read correctly', () => {
  assert.deepEqual(parseRange('bytes=0-1', 10), { start: 0, end: 1 });
  assert.deepEqual(parseRange('bytes=5-', 10), { start: 5, end: 9 });
  assert.deepEqual(parseRange('bytes=-3', 10), { start: 7, end: 9 });
  assert.deepEqual(parseRange('bytes=-99', 10), { start: 0, end: 9 });
  assert.deepEqual(parseRange('bytes=8-99', 10), { start: 8, end: 9 });
  assert.equal(parseRange('bytes=-0', 10), 'outside');
  for (const whole of [undefined, 'bytes=-', 'bytes=4-2', 'bytes=0-1,3-4', 'words=1-2']) assert.equal(parseRange(whole, 10), null, whole);
});

test('unchanged files are not sent twice, and changed ones are sent whole', async () => {
  const first = await site.get('/clip.mp3');
  const etag = first.headers.get('etag');
  assert.equal(first.headers.get('cache-control'), 'no-cache');
  await first.text();
  assert.equal((await site.get('/clip.mp3', { headers: { 'If-None-Match': etag } })).status, 304);
  assert.equal((await site.get('/clip.mp3', { headers: { Range: 'bytes=0-1', 'If-Range': etag } })).status, 206);
  assert.equal((await site.get('/clip.mp3', { headers: { Range: 'bytes=0-1', 'If-Range': '"old"' } })).status, 200);
  assert.match((await site.get('/clip.mp3?v=1')).headers.get('cache-control'), /immutable/);
});
