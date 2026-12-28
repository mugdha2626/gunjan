import assert from 'node:assert/strict';
import { request } from 'node:http';
import test from 'node:test';
import { fakeSarvam, makeWav, startApp } from './helpers/server.mjs';

const CHECK = '/api/check/vakratunda-mahakaya';
const ASK = '/api/ask/vakratunda-mahakaya';
const LESSON = '/api/lesson/vakratunda-mahakaya';

/** Runs a test against its own server, and always stops it. */
const withApp = (name, options, run) => test(name, async () => {
  const site = await startApp(options);
  try { await run(site); } finally { await site.stop(); }
});

withApp('lesson hides the private facts', {}, async ({ get }) => {
  const lesson = await (await get(LESSON)).json();
  assert.equal(lesson.units.length, 8);
  assert.ok(lesson.guide.hello[0].en);
  assert.equal(lesson.facts, undefined);
});

withApp('the menu lists every mantra with when, why and how in each of its languages', {}, async ({ get }) => {
  const menu = await (await get('/api/lessons')).json();
  assert.deepEqual(menu.map((m) => m.id), ['vakratunda-mahakaya', 'gayatri-mantra', 'guru-brahma']);
  for (const m of menu) for (const lang of m.languages) for (const words of [m.title, m.about.when, m.about.why, m.about.how]) assert.ok(words[lang], `${m.id} ${lang}`);
  assert.equal(menu[0].story, undefined);
});

test('ask answers in Marathi only where the mantra has it', async () => {
  const sarvam = fakeSarvam();
  const site = await startApp({ sarvam });
  try {
    await site.post(`${ASK}?lang=mr`); assert.equal(sarvam.calls.at(-1)[2], 'mr-IN');
    await site.post('/api/ask/guru-brahma?lang=mr'); assert.equal(sarvam.calls.at(-1)[2], 'hi-IN');
  } finally { await site.stop(); }
});

withApp('health answers without calling Sarvam', { dailyCalls: 0 }, async ({ get }) => {
  assert.deepEqual(await (await get('/api/health')).json(), { ok: true });
});

test('check listens in Sanskrit and Kannada, and reports a missing word', async () => {
  const sarvam = fakeSarvam();
  const site = await startApp({ sarvam });
  try {
    const result = await (await site.post(`${CHECK}/line-0`)).json();
    assert.equal(result.heard, true);
    assert.deepEqual(result.words.map((w) => w.result), ['good', 'missing']);
    assert.deepEqual(sarvam.calls.map((c) => c[2]).sort(), ['kn-IN', 'sa-IN']);
  } finally { await site.stop(); }
});

test('ask answers in the chosen language', async () => {
  const sarvam = fakeSarvam();
  const site = await startApp({ sarvam });
  try {
    const result = await (await site.post(`${ASK}?lang=hi`)).json();
    assert.deepEqual(result, { heard: true, question: 'why?', reply: 'Hello', audio: Buffer.from('mp3').toString('base64') });
    assert.equal(sarvam.calls.at(-1)[2], 'hi-IN');
  } finally { await site.stop(); }
});

test('a silent question goes no further', async () => {
  const sarvam = fakeSarvam({ transcribe: async () => ({ text: ' ' }) });
  const site = await startApp({ sarvam });
  try {
    assert.deepEqual(await (await site.post(ASK)).json(), { heard: false });
    assert.equal(sarvam.calls.length, 1);
  } finally { await site.stop(); }
});

test('bad requests are refused before Sarvam is called', async () => {
  const sarvam = fakeSarvam();
  const site = await startApp({ sarvam });
  try {
    const status = async (response) => (await response).status;
    assert.equal(await status(site.post(`${CHECK}/line-0`, 'nope')), 400);
    assert.equal(await status(site.post(`${CHECK}/line-0`, makeWav({ channels: 2 }))), 415);
    for (const part of ['', '/', '/line-9', '/line-', '/word-nope', '/linex0', '/full/more']) {
      assert.equal(await status(site.post(CHECK + part)), 404, part);
    }
    assert.equal(await status(site.post('/api/check/unknown/full')), 404);
    assert.equal(await status(site.get('/api/constructor/vakratunda-mahakaya')), 404);
    const wrongMethod = await site.get(ASK);
    assert.equal(wrongMethod.status, 405);
    assert.equal(wrongMethod.headers.get('allow'), 'POST');
    assert.equal(sarvam.calls.length, 0);
  } finally { await site.stop(); }
});

withApp('broken addresses are a visitor mistake, not a server error', {}, async ({ raw, logs }) => {
  assert.equal(await raw('/%zz'), 400);
  assert.equal(await raw('//'), 200); // just the front page
  assert.equal(await raw('/%00'), 404);
  assert.deepEqual(logs, []);
});

withApp('HEAD works wherever GET does', {}, async ({ raw }) => {
  for (const path of ['/', '/clip.mp3', LESSON, '/api/health']) assert.equal(await raw(path, 'HEAD'), 200, path);
});

withApp('an oversized upload gets a proper answer, with or without a stated length', {}, async ({ port, post }) => {
  assert.equal((await post(`${CHECK}/full`, Buffer.alloc(5e6))).status, 413);
  const status = await new Promise((done, fail) => {
    const req = request({ host: '127.0.0.1', port, path: `${CHECK}/full`, method: 'POST' }, (res) => { res.resume(); done(res.statusCode); });
    req.on('error', fail);
    for (let i = 0; i < 5; i++) req.write(Buffer.alloc(1e6)); // sent in chunks, so no Content-Length
    req.end();
  });
  assert.equal(status, 413);
});

withApp('a visitor who leaves mid-upload is not an error', {}, async ({ port, get, logs }) => {
  await new Promise((closed) => {
    const req = request({ host: '127.0.0.1', port, path: `${CHECK}/full`, method: 'POST', headers: { 'Content-Length': 50_000 } });
    req.on('error', () => {}).on('close', closed);
    req.write(Buffer.alloc(1000), () => req.destroy());
  });
  assert.equal((await get('/api/health')).status, 200);
  assert.deepEqual(logs, []);
});

test('failures are friendly, and logs never quote the message', async () => {
  const secret = 'the child said this';
  const cases = [
    [Object.assign(new Error(secret), { status: 400 }), 502],
    [new SyntaxError(secret), 502],
    [new DOMException(secret, 'TimeoutError'), 504],
  ];
  for (const [error, status] of cases) {
    const site = await startApp({ sarvam: fakeSarvam({ transcribe: async () => { throw error; } }) });
    try {
      const response = await site.post(`${CHECK}/full`);
      assert.equal(response.status, status);
      assert.match((await response.json()).error, /^Gannu/);
      assert.equal(site.logs.length, 1);
      assert.ok(!site.logs[0].includes(secret));
    } finally { await site.stop(); }
  }
});

withApp('one visitor is limited each minute', { perMinute: 2 }, async ({ post }) => {
  // The made-up address is ignored, because no proxy is trusted.
  const statuses = [];
  let last;
  for (let i = 0; i < 3; i++) { last = await post(`${CHECK}/full`, makeWav(), { 'X-Forwarded-For': `10.0.0.${i}` }); statuses.push(last.status); }
  assert.deepEqual(statuses, [200, 200, 429]);
  assert.ok(Number(last.headers.get('retry-after')) > 0);
});

test('near-silence is answered without calling Sarvam', async () => {
  const sarvam = fakeSarvam();
  const site = await startApp({ sarvam });
  try {
    const quiet = makeWav({ loudness: 5 });
    assert.deepEqual(await (await site.post(`${CHECK}/full`, quiet)).json(), { heard: false, words: [] });
    assert.deepEqual(await (await site.post(ASK, quiet)).json(), { heard: false });
    assert.equal(sarvam.calls.length, 0);
  } finally { await site.stop(); }
});

test('every Sarvam call counts towards the daily cap: 2 for a chant, 3 for a question, 1 for a retry', async () => {
  let busy = false;
  const sarvam = fakeSarvam({ chat: async () => { if (busy) { busy = false; throw Object.assign(new Error(), { status: 429 }); } return 'Hello'; } });
  const site = await startApp({ sarvam, dailyCalls: 9 });
  try {
    assert.equal((await site.post(`${CHECK}/full`)).status, 200);
    assert.equal(sarvam.calls.length, 2);
    assert.equal((await site.post(ASK)).status, 200);
    assert.equal(sarvam.calls.length, 5);
    busy = true;
    assert.equal((await site.post(ASK)).status, 200);
    assert.equal(sarvam.calls.length, 9);
    assert.equal((await site.post(`${CHECK}/full`)).status, 503);
    assert.equal(sarvam.calls.length, 9);
  } finally { await site.stop(); }
});

withApp('every response carries the security headers', {}, async ({ get }) => {
  for (const path of ['/', '/api/health', '/missing']) {
    const { headers } = await get(path);
    assert.match(headers.get('content-security-policy'), /script-src 'self';/);
    assert.match(headers.get('permissions-policy'), /microphone=\(self\)/);
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
  }
});
