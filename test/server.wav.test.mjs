import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanWav, isSilent, MAX_WAV_BYTES } from '../src/server/wav.mjs';
import { makeWav } from './helpers/server.mjs';

const refused = (name, wav, status) => test(`refuses ${name}`, () => assert.throws(() => cleanWav(wav), { name: 'HttpError', status }));

test('accepts what phones and browsers record', () => {
  for (const rate of [8000, 16000, 44100, 48000]) {
    const wav = makeWav({ rate, seconds: 30 });
    assert.ok(wav.length <= MAX_WAV_BYTES);
    assert.deepEqual(cleanWav(wav), wav);
  }
});
test('drops everything in the file except the sound', () => {
  const clean = cleanWav(makeWav({ before: [['LIST', 'recorded by a child']] }));
  assert.deepEqual(clean, makeWav());
});
test('only near-silence is called silent, so quiet children get through', () => {
  for (const loudness of [0, 10]) assert.equal(isSilent(makeWav({ loudness })), true);
  for (const loudness of [100, 3000]) assert.equal(isSilent(makeWav({ loudness })), false);
  const offset = makeWav({ loudness: 0 });
  for (let at = 44; at < offset.length; at += 2) offset.writeInt16LE(500, at);
  assert.equal(isSilent(offset), true, 'a constant offset is not sound');
  const oneWord = makeWav({ loudness: 0, seconds: 5 });
  makeWav({ seconds: 0.3 }).copy(oneWord, 60_044, 44);
  assert.equal(isSilent(oneWord), false, 'one word in a long silence is sound');
});
refused('an empty upload', Buffer.alloc(0), 400);
refused('something that is not WAV', Buffer.from('OggS'.padEnd(100)), 400);
refused('a header with no sound', makeWav().subarray(0, 36), 400);
refused('a recording cut short', makeWav({ claim: 0xffffffff }), 400);
refused('half a sample', makeWav({ claim: 31_999 }), 400);
refused('stereo', makeWav({ channels: 2 }), 415);
refused('8-bit sound', makeWav({ bits: 8 }), 415);
refused('compressed sound', makeWav({ encoding: 85 }), 415);
refused('a sample rate of zero', makeWav({ rate: 0 }), 415);
refused('a very high sample rate', makeWav({ rate: 96000 }), 415);
refused('a tap that is too short to be a word', makeWav({ seconds: 0.1 }), 400);
refused('more than 30 seconds', makeWav({ seconds: 30.1 }), 413);
