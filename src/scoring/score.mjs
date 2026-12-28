import { sounds, VOWELS } from './sounds.mjs';

const nasal = (x) => x === 'm' || x === 'n';
const sibilant = (a, b) => (a === 's' && b === 'S') || (a === 'S' && b === 's');
function sub(a, b) {
  if (a === b) return 0;
  if (nasal(a) && nasal(b)) return 0.1;
  if ((a === 'a' && b === 'A') || (a === 'A' && b === 'a')) return 0.5;
  if (sibilant(a, b)) return 0.5;
  if (VOWELS.has(a) && VOWELS.has(b)) return 0.8;
  if (VOWELS.has(a) !== VOWELS.has(b)) return 2;
  return 1;
}
/** Align heard sounds to target units. Returns per target sound what was heard (null = missing). */
export function align(target, heard) {
  const n = target.length, m = heard.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    d[i][j] = Math.min(d[i - 1][j - 1] + sub(target[i - 1], heard[j - 1]), d[i - 1][j] + 1, d[i][j - 1] + 1);
  const map = Array(n).fill(null); const extra = Array(n).fill(0);
  let i = n, j = m;
  while (i || j) {
    if (i && j && Math.abs(d[i][j] - d[i - 1][j - 1] - sub(target[i - 1], heard[j - 1])) < 1e-9) { map[--i] = --j; }
    else if (i && Math.abs(d[i][j] - d[i - 1][j] - 1) < 1e-9) i--;
    else { j--; extra[Math.max(0, i - 1)]++; }
  }
  return { map, extra };
}
function spans(units) {
  let at = 0;
  return units.map((unit) => { const s = sounds(unit.sa); const r = { id: unit.id, s, from: at, tolerate: unit.tolerate ?? [] }; at += s.length; return r; });
}
function judge(units, transcript) {
  const sp = spans(units), target = sp.flatMap((x) => x.s), heard = sounds(transcript);
  const { map, extra } = align(target, heard);
  return sp.map(({ id, s, from, tolerate }) => {
    let cost = 0, gone = 0; const issues = new Set();
    s.forEach((t, k) => {
      const h = map[from + k] === null ? null : heard[map[from + k]];
      const last = k === s.length - 1;
      cost += Math.min(1, extra[from + k] * 0.5);
      if (h === null) {
        gone++;
        const soft = (last && (t === 'a' || nasal(t))) || t === 'y';
        cost += soft ? 0.2 : 1;
        if (!soft && !VOWELS.has(t)) issues.add('sound');
        return;
      }
      cost += sub(t, h);
      if (t === 'A' && h === 'a') issues.add('long');
      else if (t === 'a' && h === 'A') { if (!last) issues.add('short'); }
      else if (sub(t, h) >= 0.5) issues.add(VOWELS.has(t) || sibilant(t, h) ? 'sound' : 'consonant');
    });
    // Slips Sarvam also reports for perfect chants of this word, so a child is never corrected on them.
    for (const slip of tolerate) issues.delete(slip);
    const ratio = cost / s.length;
    return { id, missing: gone / s.length >= 0.6, different: ratio > 0.34, issues };
  });
}
const clean = (x) => !x.missing && !x.different && x.issues.size === 0;
/**
 * Was this just a mishearing? When one listener heard the word perfectly, the other one's garbled
 * word or odd consonant doesn't count. Long/short, s/sh, vowel and dropped-sound slips still do,
 * because those are the ones a transcriber tends to tidy away.
 */
const misheard = (x, other) => clean(other) && (x.missing || x.different || [...x.issues].every((i) => i === 'consonant'));
/** sa: Sanskrit transcript (steady). kn: Kannada transcript (hears subtle slips). */
export function score(units, sa, kn) {
  if (sounds(sa).length < 2 && sounds(kn).length < 2) return { heard: false, words: [] };
  const a = judge(units, sa), b = judge(units, kn);
  const words = a.map((x, i) => {
    const y = b[i]; let result = 'good';
    if (misheard(x, y) || misheard(y, x)) return { unit: x.id, result };
    if (x.missing && (y.missing || y.different)) result = 'missing';
    else if (x.missing || x.different) result = 'close';
    else if (x.issues.has('long') || (!y.different && y.issues.has('long'))) result = 'long';
    else if (x.issues.size || (!y.different && y.issues.size)) result = 'close';
    return { unit: x.id, result };
  });
  return { heard: true, words };
}
