import assert from 'node:assert/strict';
import test from 'node:test';
import { worlds } from '../public/js/scenes/index.js';
import { guide, shlokas } from '../src/content/index.mjs';
import { score } from '../src/scoring/score.mjs';

for (const [id, s] of shlokas) {
  test(`${id}: every beat and meaning is written in every language`, () => {
    for (const lang of s.languages) {
      for (const beats of [...Object.values(guide), ...Object.values(s.story)]) for (const b of beats) assert.ok(b[lang], `${lang}: ${b.en}`);
      for (const u of s.units) assert.ok(u[lang], `${lang}: ${u.id}`);
    }
  });
  test(`${id}: every story picture is drawn`, () => {
    const { tale, badge } = worlds[id];
    assert.ok(badge);
    for (const b of Object.values(s.story).flat()) if (b.show && b.show !== 'close') assert.ok(tale.pictures[b.show], b.show);
    for (const [name, picture] of Object.entries(tale.pictures)) for (const p of Object.keys(picture)) assert.ok(tale.order.includes(p) && tale.puppets[p], `${name}: ${p}`);
  });
  test(`${id}: a perfect chant is all good`, () => {
    assert.ok(score(s.units, s.units.map((u) => u.sa).join(' '), s.units.map((u) => u.kn).join(' ')).words.every((w) => w.result === 'good'));
  });
}
// Real Sarvam transcripts of synthetic voices (28 Dec 2026).
const check = (id, line, sa, kn) => { const s = shlokas.get(id); return score(s.lines[line].map((i) => s.units[i]), sa, kn).words.map((w) => w.result); };
test('new mantras: sounds Sarvam mishears are never corrected', () => {
  assert.deepEqual(check('gayatri-mantra', 0, 'ओम् भूर्भुवः स्वः', 'ಓಂ ಭೂರ್ಭುವಃ ಸ್ವಾಹಾ'), ['good', 'good']);
  assert.deepEqual(check('gayatri-mantra', 2, 'भर्गो देवस्य धीमहि', 'ಭಾರ್ಗೋ ದೇವಸ್ಯ ಧೀಮಹಿ'), ['good', 'good']);
  assert.deepEqual(check('guru-brahma', 0, 'गुरुर्ब्रह्मा गुरुर्विष्णुः', 'ಗುರುರ್ ಬ್ರಹ್ಮ ಗುರುರ್ ವಿಷ್ಣು'), ['good', 'good']);
  assert.deepEqual(check('guru-brahma', 2, 'गुरु साक्षात् परमब्रह्म', 'ಗುರು ಸಾಕ್ಷಾತ್ ಪರಂ ಬ್ರಹ್ಮ'), ['good', 'good']);
});
test('new mantras: real slips are caught', () => {
  assert.deepEqual(check('guru-brahma', 0, 'गुरु ब्रह्मा गुरु विष्णु', 'ಗುರು ಬ್ರಹ್ಮ ಗುರು ವಿಷ್ಣು'), ['close', 'close']);
  assert.deepEqual(check('guru-brahma', 3, 'तस्मै श्रीगुरवे', 'ತಸ್ಮೈ ಶ್ರೀ ಗುರವೇ'), ['good', 'missing']);
  assert.deepEqual(check('gayatri-mantra', 2, 'भार्गो देवस्य', 'ಭಾರ್ಗವ್ ದೇವಸ್ಯ'), ['close', 'missing']);
});
