const BASE = 'https://api.sarvam.ai';
export class SarvamError extends Error {
  constructor(status, detail) { super(`Sarvam returned ${status}: ${detail}`); this.status = status; }
}
/** Small client for the three Sarvam APIs this app uses: Saaras, Bulbul and Sarvam 105B. */
export function createSarvam(key, { fetchImpl = fetch, timeout = 15000 } = {}) {
  async function post(path, body) {
    const form = body instanceof FormData;
    const res = await fetchImpl(BASE + path, {
      method: 'POST', signal: AbortSignal.timeout(timeout),
      headers: { 'api-subscription-key': key, ...(form ? {} : { 'Content-Type': 'application/json' }) },
      body: form ? body : JSON.stringify(body),
    });
    if (!res.ok) throw new SarvamError(res.status, (await res.text()).slice(0, 300));
    return res.json();
  }
  return {
    /** `audio` is a WAV or MP3 buffer. */
    async transcribe(audio, language, { words = false } = {}) {
      const form = new FormData();
      form.set('model', 'saaras:v4'); form.set('mode', 'verbatim'); form.set('language_code', language);
      if (words) form.set('timestamp_granularity', 'word');
      const wav = String.fromCharCode(...audio.subarray(0, 4)) === 'RIFF';
      form.set('file', new Blob([audio], { type: wav ? 'audio/wav' : 'audio/mpeg' }), wav ? 'chant.wav' : 'chant.mp3');
      const out = await post('/speech-to-text', form);
      return { text: out.transcript ?? '', words: out.words ?? [] };
    },
    async speak(text, language, { pace = 1, pitch = 0, loudness = 1, temperature = 0.6, codec = 'wav', rate = 24000 } = {}) {
      const out = await post('/text-to-speech', { text, language_code: language, speaker: 'girish_hi_devotional', model: 'bulbul:v4-flash', pace, pitch, loudness, temperature, speech_sample_rate: rate, output_audio_codec: codec });
      return Buffer.from(out.audios[0], 'base64');
    },
    async chat(messages) {
      const out = await post('/v2/chat/completions', { model: 'sarvam-105b-conversations', messages, temperature: 0.2, max_tokens: 300 });
      return (out.choices?.[0]?.message?.content ?? '').trim();
    },
  };
}
