import { isIP } from 'node:net';
import { HttpError } from './errors.mjs';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const MAX_VISITORS = 10_000; // beyond this, newcomers share one allowance, so memory stays bounded

/** Allows each visitor `max` tries a minute. Returns the seconds to wait, or 0 if allowed. */
export function visitorLimit(max, now = Date.now) {
  const tries = new Map();
  let resetAt = 0;
  return (visitor) => {
    if (now() >= resetAt) { tries.clear(); resetAt = now() + MINUTE; }
    const key = tries.has(visitor) || tries.size < MAX_VISITORS ? visitor : 'everyone else';
    const count = (tries.get(key) ?? 0) + 1;
    tries.set(key, count);
    return count > max ? Math.ceil((resetAt - now()) / 1000) : 0;
  };
}

/**
 * Who is asking. X-Forwarded-For can be made up by anyone, so it is ignored unless
 * TRUST_PROXY says how many proxies we run behind. Each proxy appends the address it
 * saw, so the entry that many places from the right is the first one we can trust.
 */
export function visitorOf(req, trustProxy) {
  let ip = req.socket.remoteAddress ?? 'unknown';
  if (trustProxy > 0) {
    const claimed = String(req.headers['x-forwarded-for'] ?? '').split(',').at(-trustProxy)?.trim();
    if (isIP(claimed)) ip = claimed;
  }
  ip = ip.replace(/^::ffff:(?=\d+\.)/i, '');
  return isIP(ip) === 6 ? networkOf(ip) : ip;
}

/** One home usually owns a whole IPv6 /64, so count that rather than each address. */
function networkOf(ip) {
  const [head, tail] = ip.split('%')[0].split('::');
  const groups = head ? head.split(':') : [];
  if (tail !== undefined) {
    const end = tail ? tail.split(':') : [];
    while (groups.length + end.length < 8) groups.push('0');
    groups.push(...end);
  }
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':');
}

const TRANSIENT = new Set([429, 500, 502, 503, 504]);
const RETRY_WITHIN = 5000; // a call that was slow to fail is not worth making a child wait for twice

/**
 * Wraps the Sarvam client with a daily cap, to protect the credits, and one retry when
 * Sarvam is briefly busy. Every attempt counts towards the cap, which resets at 00:00 UTC.
 */
export function guardSarvam(sarvam, { dailyCalls, retryDelay = 400, now = Date.now }) {
  let day = -1;
  let used = 0;
  const spend = () => {
    const today = Math.floor(now() / DAY);
    if (today !== day) { day = today; used = 0; }
    if (used >= dailyCalls) throw new HttpError(503, 'Gannu is resting for today. Please come back tomorrow');
    used++;
  };
  const guard = (call) => async (...args) => {
    spend();
    const started = now();
    try {
      return await call(...args);
    } catch (error) {
      if (!TRANSIENT.has(error.status) || now() - started > RETRY_WITHIN) throw error;
      await new Promise((done) => setTimeout(done, retryDelay * (1 + Math.random())));
      spend();
      return call(...args);
    }
  };
  return { transcribe: guard(sarvam.transcribe), chat: guard(sarvam.chat), speak: guard(sarvam.speak) };
}
