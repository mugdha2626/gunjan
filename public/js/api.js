/** Talks to the Gunjan server. Every failure becomes an ApiError with a simple reason. */
export class ApiError extends Error { constructor(reason) { super(reason); this.reason = reason; } }
const REASONS = { 429: 'slow', 503: 'resting', 400: 'short', 413: 'long' };
async function request(url, options) {
  let res;
  try { res = await fetch(url, { ...options, signal: AbortSignal.timeout(25000) }); } catch { throw new ApiError('offline'); }
  if (!res.ok) throw new ApiError(REASONS[res.status] ?? 'offline');
  return res.json();
}
const post = (url, wav) => request(url, { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav });
export const getMenu = () => request('/api/lessons');
export const getLesson = (id) => request(`/api/lesson/${id}`);
export const getTimings = (id) => request(`/audio/${id}/timings.json`);
export const check = (id, part, wav) => post(`/api/check/${id}/${part}`, wav);
export const ask = (id, lang, wav) => post(`/api/ask/${id}?lang=${lang}`, wav);

export const getSpeech = () => request('/audio/speech.json');
