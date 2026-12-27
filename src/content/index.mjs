// To add a shloka: create its file in ./shlokas, import it here, then run `npm run audio`.
import vakratunda from './shlokas/vakratunda-mahakaya.mjs';
export { guide } from './guide.mjs';
export const shlokas = new Map([vakratunda].map((s) => [s.id, s]));

/** Which units a practice part covers: "line-0", "word-mahakaya" or "full". */
export function unitsFor(shloka, part) {
  if (part === 'full') return shloka.units;
  const [kind, ref] = [part.slice(0, 4), part.slice(5)];
  if (kind === 'line') return shloka.lines[Number(ref)]?.map((i) => shloka.units[i]) ?? null;
  if (kind === 'word') { const u = shloka.units.find((x) => x.id === ref); return u ? [u] : null; }
  return null;
}
