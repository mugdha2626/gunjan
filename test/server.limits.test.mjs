import assert from 'node:assert/strict';
import test from 'node:test';
import { guardSarvam, visitorLimit, visitorOf } from '../src/server/limits.mjs';
import { fakeSarvam } from './helpers/server.mjs';

const from = (remoteAddress, forwarded) => ({ socket: { remoteAddress }, headers: { 'x-forwarded-for': forwarded } });
const busy = (status) => Object.assign(new Error('busy'), { status });

test('the visitor limit counts each visitor alone and resets', () => {
  let now = 0;
  const wait = visitorLimit(1, () => now);
  assert.equal(wait('a'), 0);
  assert.equal(wait('b'), 0);
  now = 20_000;
  assert.equal(wait('a'), 40);
  now = 60_000;
  assert.equal(wait('a'), 0);
});

test('forwarded addresses count only as far as proxies are trusted', () => {
  assert.equal(visitorOf(from('9.9.9.9', '1.1.1.1'), 0), '9.9.9.9');
  assert.equal(visitorOf(from('10.0.0.1', 'made-up, 1.1.1.1, 2.2.2.2'), 1), '2.2.2.2');
  assert.equal(visitorOf(from('10.0.0.1', 'made-up, 1.1.1.1, 2.2.2.2'), 2), '1.1.1.1');
  assert.equal(visitorOf(from('10.0.0.1', 'made-up'), 1), '10.0.0.1');
  assert.equal(visitorOf(from('10.0.0.1', undefined), 1), '10.0.0.1');
});

test('the same home is one visitor, however its address is written', () => {
  assert.equal(visitorOf(from('::ffff:1.2.3.4'), 0), '1.2.3.4');
  assert.equal(visitorOf(from('2001:db8:1:2:aaaa::1'), 0), visitorOf(from('2001:0db8:1:2::9'), 0));
  assert.notEqual(visitorOf(from('2001:db8:1:2::1'), 0), visitorOf(from('2001:db8:1:3::1'), 0));
});

test('a brief Sarvam problem is tried once more', async () => {
  for (const status of [429, 503]) {
    let failures = 1;
    const sarvam = fakeSarvam({ chat: async () => { if (failures-- > 0) throw busy(status); return 'Hello'; } });
    assert.equal(await guardSarvam(sarvam, { dailyCalls: 9, retryDelay: 1 }).chat([]), 'Hello');
    assert.equal(sarvam.calls.length, 2);
  }
});

test('lasting, permanent and slow failures are not tried again and again', async () => {
  const count = async (error, clock) => {
    const sarvam = fakeSarvam({ chat: async () => { throw error; } });
    await assert.rejects(guardSarvam(sarvam, { dailyCalls: 9, retryDelay: 1, now: clock }).chat([]), error);
    return sarvam.calls.length;
  };
  assert.equal(await count(busy(503)), 2);
  assert.equal(await count(busy(402)), 1);
  assert.equal(await count(new DOMException('slow', 'TimeoutError')), 1);
  let now = 0;
  assert.equal(await count(busy(503), () => (now += 6000)), 1);
});

test('the daily cap counts retries and resets the next day', async () => {
  let now = 0;
  const sarvam = fakeSarvam({ chat: async () => { throw busy(503); } });
  const guarded = guardSarvam(sarvam, { dailyCalls: 3, retryDelay: 1, now: () => now });
  await assert.rejects(guarded.chat([]), { message: 'busy' });
  await assert.rejects(guarded.chat([]), { name: 'HttpError', status: 503 });
  await assert.rejects(guarded.speak('x'), { name: 'HttpError' });
  assert.equal(sarvam.calls.length, 3);
  now = 24 * 60 * 60 * 1000;
  assert.ok(await guarded.speak('x'));
});
