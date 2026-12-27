import { HttpError } from './errors.mjs';

const MIN_SECONDS = 0.3;
const MAX_SECONDS = 30; // Sarvam's limit for one speech-to-text request
const MIN_RATE = 8000;
const MAX_RATE = 48000;
const HEADER = 44;
const SILENCE = 33; // about -60 dB: set very low, so that a whisper still counts as sound

/** Largest upload worth reading: 30 s at 48 kHz, plus room for the header and extra chunks. */
export const MAX_WAV_BYTES = MAX_SECONDS * MAX_RATE * 2 + 4096;

/**
 * Checks that an upload is a short mono 16-bit PCM recording, and returns a clean copy
 * holding only the sound: any other data a recorder tucked into the file is dropped.
 */
export function cleanWav(buffer) {
  if (buffer.length < 12 || buffer.toString('latin1', 0, 4) !== 'RIFF' || buffer.toString('latin1', 8, 12) !== 'WAVE') {
    throw new HttpError(400, 'Expected a WAV recording');
  }
  let rate = 0;
  let sound = null;
  for (let at = 12; at + 8 <= buffer.length && !sound;) {
    const name = buffer.toString('latin1', at, at + 4);
    const size = buffer.readUInt32LE(at + 4);
    const from = at + 8;
    if (from + size > buffer.length) throw new HttpError(400, 'The WAV recording is cut short');
    if (name === 'fmt ') rate = readRate(buffer.subarray(from, from + size));
    if (name === 'data') sound = buffer.subarray(from, from + size);
    at = from + size + (size % 2); // chunks are padded to an even length
  }
  if (!rate || !sound || sound.length % 2) throw new HttpError(400, 'The WAV recording is damaged');

  const seconds = sound.length / 2 / rate;
  if (seconds < MIN_SECONDS) throw new HttpError(400, 'Recording is too short');
  if (seconds > MAX_SECONDS) throw new HttpError(413, 'Recording is too long');
  return Buffer.concat([header(rate, sound.length), sound]);
}

/**
 * True if no tenth of a second in a clean recording rises above near-silence, so it isn't worth
 * a Sarvam call. Loudness is measured around the average, as some microphones add a constant offset.
 */
export function isSilent(wav) {
  const slice = Math.floor(wav.readUInt32LE(24) / 10) * 2;
  for (let from = HEADER; from < wav.length; from += slice) {
    const to = Math.min(from + slice, wav.length);
    let sum = 0;
    let squares = 0;
    for (let at = from; at < to; at += 2) { const v = wav.readInt16LE(at); sum += v; squares += v * v; }
    const count = (to - from) / 2;
    if (squares / count - (sum / count) ** 2 >= SILENCE ** 2) return false;
  }
  return true;
}

function readRate(format) {
  if (format.length < 16) throw new HttpError(400, 'The WAV recording is damaged');
  const [encoding, channels, bits] = [format.readUInt16LE(0), format.readUInt16LE(2), format.readUInt16LE(14)];
  if (encoding !== 1 || channels !== 1 || bits !== 16) throw new HttpError(415, 'The WAV must be mono 16-bit PCM');
  const rate = format.readUInt32LE(4);
  if (rate < MIN_RATE || rate > MAX_RATE) throw new HttpError(415, 'The WAV sample rate must be 8 to 48 kHz');
  return rate;
}

function header(rate, bytes) {
  const h = Buffer.alloc(HEADER);
  h.write('RIFF', 0, 'latin1');
  h.writeUInt32LE(HEADER - 8 + bytes, 4);
  h.write('WAVEfmt ', 8, 'latin1');
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36, 'latin1');
  h.writeUInt32LE(bytes, 40);
  return h;
}
