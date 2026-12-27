// How Gannu can sound. A line is a list of beats; each beat has a mood, its words, a pause
// after it in seconds, and optionally something to see: `do` moves Gannu, `show` moves the story.
export const moods = {
  warm: { pace: 0.95, pitch: 0.06, loudness: 1, temperature: 0.95 },
  wonder: { pace: 0.84, pitch: 0.08, loudness: 0.95, temperature: 1 },
  excited: { pace: 1.08, pitch: 0.18, loudness: 1.2, temperature: 1 },
  soft: { pace: 0.82, pitch: -0.02, loudness: 0.82, temperature: 0.9 },
  grand: { pace: 0.88, pitch: -0.1, loudness: 1.25, temperature: 1 },
};
/** One spoken beat. */
export const beat = (mood, en, hi, pause = 0.4, extra = {}) => ({ mood, en, hi, pause, ...extra });
