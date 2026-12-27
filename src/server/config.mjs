import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../../', import.meta.url));
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));

/** The key comes from the environment or .env, or on a developer's Mac from ~/.sarvam_key. */
export function sarvamKey(env = process.env, home = homedir()) {
  const local = join(home, '.sarvam_key');
  const key = (env.SARVAM_API_KEY?.trim() || (existsSync(local) ? readFileSync(local, 'utf8') : '')).trim();
  if (!key) throw new Error('No Sarvam key. Copy .env.example to .env and add SARVAM_API_KEY.');
  if (!/^[\x21-\x7e]+$/.test(key)) throw new Error('The Sarvam key has a space or an unusual character in it. Copy it again.');
  return key;
}

/** Reads the server's settings, and names the one that is wrong instead of guessing. */
export function settings(env = process.env) {
  const whole = (name, fallback, min, max) => {
    const text = env[name]?.trim();
    if (!text) return fallback;
    const value = Number(text);
    if (!/^\d+$/.test(text) || value < min || value > max) throw new Error(`${name} must be a whole number from ${min} to ${max}.`);
    return value;
  };
  return {
    host: env.HOST?.trim() || '127.0.0.1',
    port: whole('PORT', 4321, 1, 65535),
    perMinute: whole('TRIES_PER_MINUTE', 40, 1, 10_000),
    dailyCalls: whole('DAILY_SARVAM_CALLS', 600, 0, 10_000_000),
    trustProxy: whole('TRUST_PROXY', 0, 0, 10),
  };
}
