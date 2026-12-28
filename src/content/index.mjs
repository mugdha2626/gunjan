// To add a shloka: create its file in ./shlokas, import it here, draw its world in
// public/js/scenes, then run `npm run audio`. The order here is the order on the first screen.
// Hindi and English come with every shloka. A regional language is added only where it belongs.
import { guide as baseGuide } from './guide.mjs';
import guideMr from './marathi/guide.mjs';
import vakratundaMr from './marathi/vakratunda-mahakaya.mjs';
import gayatri from './shlokas/gayatri-mantra.mjs';
import guru from './shlokas/guru-brahma.mjs';
import vakratunda from './shlokas/vakratunda-mahakaya.mjs';

/** Adds one language's words to each line of beats. */
function addLines(lines, lang, words) {
  return Object.fromEntries(Object.entries(lines).map(([name, beats]) => {
    if (words[name]?.length !== beats.length) throw new Error(`${lang}: "${name}" needs ${beats.length} beats`);
    return [name, beats.map((b, i) => ({ ...b, [lang]: words[name][i] }))];
  }));
}
function addLanguage(shloka, lang, words) {
  return {
    ...shloka, languages: [...shloka.languages, lang],
    title: { ...shloka.title, [lang]: words.title },
    about: Object.fromEntries(Object.entries(shloka.about).map(([k, v]) => [k, { ...v, [lang]: words.about[k] }])),
    units: shloka.units.map((u) => ({ ...u, [lang]: words.units[u.id] })),
    story: addLines(shloka.story, lang, words.story),
  };
}
const base = (shloka) => ({ ...shloka, languages: ['hi', 'en'] });

export const guide = addLines(baseGuide, 'mr', guideMr);
export const shlokas = new Map([
  addLanguage(base(vakratunda), 'mr', vakratundaMr),
  base(gayatri),
  base(guru),
].map((s) => [s.id, s]));

/** Which units a practice part covers: "line-0", "word-mahakaya" or "full". */
export function unitsFor(shloka, part) {
  if (part === 'full') return shloka.units;
  const [kind, ref] = [part.slice(0, 4), part.slice(5)];
  if (kind === 'line') return shloka.lines[Number(ref)]?.map((i) => shloka.units[i]) ?? null;
  if (kind === 'word') { const u = shloka.units.find((x) => x.id === ref); return u ? [u] : null; }
  return null;
}
