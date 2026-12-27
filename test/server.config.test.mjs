import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { sarvamKey, settings } from '../src/server/config.mjs';

const entry = fileURLToPath(new URL('../src/server/index.mjs', import.meta.url));
const nowhere = join(tmpdir(), 'gunjan-no-such-home');

test('settings have safe defaults and name what is wrong', () => {
  assert.deepEqual(settings({}), { host: '127.0.0.1', port: 4321, perMinute: 40, dailyCalls: 600, trustProxy: 0 });
  assert.equal(settings({ TRUST_PROXY: '1' }).trustProxy, 1);
  assert.throws(() => settings({ PORT: 'abc' }), /PORT must be/);
  assert.throws(() => settings({ PORT: '70000' }), /PORT must be/);
  assert.throws(() => settings({ TRUST_PROXY: 'true' }), /TRUST_PROXY must be/);
});

test('a missing or mangled key is explained without showing it', () => {
  assert.throws(() => sarvamKey({}, nowhere), /No Sarvam key/);
  assert.throws(() => sarvamKey({ SARVAM_API_KEY: 'abc def' }, nowhere), (e) => !e.message.includes('abc'));
  assert.equal(sarvamKey({ SARVAM_API_KEY: ' abc \n' }, nowhere), 'abc');
});

/** Runs the real server with a made-up key. It never calls Sarvam. */
const run = (env) => {
  const child = spawn(process.execPath, [entry], { env: { PATH: process.env.PATH, HOME: nowhere, SARVAM_API_KEY: 'test-only', ...env } });
  child.output = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (text) => { child.output += text; });
  return child;
};

test('a wrong setting stops the server with one clear line', async () => {
  const child = run({ PORT: 'abc' });
  const [code] = await once(child, 'close');
  assert.equal(code, 1);
  assert.match(child.output, /^Gunjan could not start\. PORT must be .*\n$/);
});

test('the server starts, explains a busy port, and stops cleanly', { timeout: 20_000 }, async () => {
  const first = run({ PORT: '4390' });
  try {
    await once(first.stdout, 'data');
    const second = run({ PORT: '4390' });
    const [code] = await once(second, 'close');
    assert.equal(code, 1);
    assert.match(second.output, /Port 4390 is already in use/);
  } finally { first.kill('SIGTERM'); }
  const [code] = await once(first, 'close');
  assert.equal(code, 0);
});
