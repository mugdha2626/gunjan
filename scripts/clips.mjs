// The full list of recordings the app needs. The builder and the checker both read it.
import { guide, shlokas } from '../src/content/index.mjs';
import { beat } from '../src/content/voice.mjs';

const LANG = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
const everyLanguage = [...new Set([...shlokas.values()].flatMap((s) => s.languages))];
const spoken = (dir, name, beats, languages) => languages.map((l) => ({ path: `${dir}/${name}.${l}.mp3`, language: LANG[l], beats: beats.map((b) => ({ text: b[l], mood: b.mood, pause: b.pause })) }));

/** Clips that are spoken: guide lines, story and meanings. Each beat has its own mood and pause. */
export const speechClips = [
  ...Object.entries(guide).flatMap(([name, beats]) => spoken('guide', name, beats, everyLanguage)),
  ...[...shlokas.values()].flatMap((s) => [
    ...Object.entries(s.story).flatMap(([name, beats]) => spoken(s.id, name, beats, s.languages)),
    ...s.units.flatMap((u) => spoken(s.id, `mean-${u.id}`, [beat('wonder', u.en, u.hi, 0.2, { mr: u.mr })], s.languages)),
  ]),
];
/** Single words, chanted slowly. */
export const wordClips = [...shlokas.values()].flatMap((s) => s.units.map((u) => ({ path: `${s.id}/word-${u.id}.mp3`, text: u.kn, unit: u })));

/** Chanted parts of one shloka. Each also needs a start time per unit in timings.json. */
export function chantParts(shloka) {
  const units = (ids) => ids.map((id) => shloka.units[id]);
  return [
    ...shloka.lines.map((ids, i) => ({ part: `line-${i}`, text: units(ids).map((u) => u.kn).join(' '), units: units(ids) })),
    { part: 'full', units: shloka.units },
  ];
}
/** Breath after each line when the whole shloka is chanted: short mid-verse, longer at a verse end. */
export const breathAfter = (line) => (line % 2 ? 1.1 : 0.55);
