// How well does the scoring work? Replays saved transcripts through it. Free, offline, repeatable.
// The voices are synthetic stand-ins, not children, so treat the numbers as a guide only.
//   node eval/run.mjs                    summary for the tune and held-out sets
//   node eval/run.mjs --show tune        also list every case that went wrong in one set
//   node eval/run.mjs --scorer <path>    compare another version of score.mjs
//   node eval/run.mjs --fetch 5          make and transcribe missing clips, spending at most about Rs 5 more
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { shlokas, unitsFor } from '../src/content/index.mjs';
import { fetchMissing } from './fetch.mjs';

const { values: opt } = parseArgs({ options: { fetch: { type: 'string' }, show: { type: 'string' }, scorer: { type: 'string' }, second: { type: 'string', default: 'kn' } } });
const here = (name) => new URL(name, import.meta.url);
const cases = JSON.parse(await readFile(here('cases.json'), 'utf8'));
const saved = await readFile(here('transcripts.json'), 'utf8').then(JSON.parse, () => ({ spent: 0, clips: {} }));
if (opt.fetch) await fetchMissing(cases, saved, here('transcripts.json'), { more: Number(opt.fetch) });

const { score } = await import(opt.scorer ? pathToFileURL(resolve(opt.scorer)).href : '../src/scoring/score.mjs');
const shloka = shlokas.get('vakratunda-mahakaya');
const CLEAN = new Set(['correct', 'repeat', 'self-correct']); // nothing here should be corrected
const EMPTY = new Set(['silence', 'unrelated']); // nothing here should be praised

function judge(c) {
  const t = saved.clips[c.id];
  const { heard, words } = score(unitsFor(shloka, c.part), t.sa, t[opt.second], t.te);
  const flagged = words.filter((w) => w.result !== 'good').map((w) => w.unit);
  const wanted = c.flag ?? [];
  let ok;
  if (EMPTY.has(c.kind)) ok = !heard || !words.some((w) => w.result === 'good');
  else if (!heard) ok = false;
  else if (CLEAN.has(c.kind)) ok = flagged.length === 0;
  else ok = c.all ? wanted.every((u) => flagged.includes(u)) : wanted.some((u) => flagged.includes(u));
  const stray = CLEAN.has(c.kind) || EMPTY.has(c.kind) ? [] : flagged.filter((u) => !wanted.includes(u));
  return { c, t, heard, words, ok, stray, total: words.length, flagged: flagged.length, innocent: words.length - wanted.length };
}
const pct = (n, d) => (d ? `${n}/${d} (${Math.round((100 * n) / d)}%)` : '-');
const count = (rows, f) => rows.reduce((n, r) => n + f(r), 0);
const ready = (c) => ['sa', opt.second].every((l) => saved.clips[c.id]?.[l] !== undefined);
const results = cases.filter(ready).map(judge);
if (results.length < cases.length) console.log(`Only ${results.length} of ${cases.length} cases have transcripts.`);

const table = {};
for (const split of ['tune', 'held']) {
  const mine = results.filter((r) => r.c.split === split);
  const put = (row, value) => { (table[row] ??= {})[split] = value; };
  const correct = mine.filter((r) => r.c.kind === 'correct');
  put('False alarms, correct chants', pct(count(correct, (r) => !r.ok), correct.length));
  put('False alarms, words in correct chants', pct(count(correct, (r) => r.flagged), count(correct, (r) => r.total)));
  for (const kind of ['repeat', 'self-correct']) {
    const rows = mine.filter((r) => r.c.kind === kind);
    put(`False alarms, ${kind}`, pct(count(rows, (r) => !r.ok), rows.length));
  }
  const slips = mine.filter((r) => !CLEAN.has(r.c.kind) && !EMPTY.has(r.c.kind) && r.c.kind !== 'known-limit');
  put('Caught, all mistakes', pct(count(slips, (r) => r.ok), slips.length));
  for (const kind of [...new Set(slips.map((r) => r.c.kind))]) {
    const rows = slips.filter((r) => r.c.kind === kind);
    put(`Caught, ${kind}`, pct(count(rows, (r) => r.ok), rows.length));
  }
  put('Other words wrongly flagged', pct(count(slips, (r) => r.stray.length), count(slips, (r) => r.innocent)));
  for (const kind of EMPTY) {
    const rows = mine.filter((r) => r.c.kind === kind);
    put(`Not praised, ${kind}`, pct(count(rows, (r) => r.ok), rows.length));
  }
  const limit = mine.filter((r) => r.c.kind === 'known-limit');
  put('Known limit, gh/g and bh/b caught', pct(count(limit, (r) => r.ok), limit.length));
}
console.table(table);

if (opt.show) for (const r of results.filter((x) => x.c.split === opt.show && (!x.ok || x.stray.length))) {
  console.log(`\n${r.ok ? 'stray' : 'WRONG'}  ${r.c.id}  [${r.c.part}]${r.c.flag ? ` should flag ${r.c.flag}` : ''}`);
  console.log(`  sa ${r.t.sa}\n  kn ${r.t.kn}\n  te ${r.t.te}`);
  console.log(`  ${r.heard ? r.words.map((w) => `${w.unit}:${w.result}`).join(' ') : 'not heard'}`);
}
