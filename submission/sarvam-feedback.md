# Feedback for Sarvam (draft, please read before sending)

I built Gunjan, a teacher that helps children chant Sanskrit mantras. It uses Saaras v4 to hear each chant, Bulbul v4 Flash for the voice, and Sarvam 105B to answer children's questions.

**What worked well**
- Saaras v4 in verbatim mode wrote down whole Sanskrit chant lines accurately. Word timings let me light up each word as it is chanted.
- Bulbul v4 Flash sounds warm enough to tell a children's story. Changing pace, pitch and loudness line by line gave it real expression.
- One voice, Girish, could speak Hindi, English and Marathi and also chant Sanskrit.

**What could be better**
1. **Sanskrit speech needs a workaround.** I had to write the Sanskrit in Kannada script and use `kn-IN`. Otherwise the final "a" was dropped, so *deva* became *dev*. A proper Sanskrit mode in Bulbul would help a lot.
2. **Very short clips can lose their first sound.** Some single words came back without a clear opening consonant. I added silence at the start and recorded some words again.
3. **Small slips get tidied away.** For teaching, I need to know when a vowel was too short. Even in verbatim mode, about half of my short-vowel test slips came back as the correct word. A stricter mode, or a confidence score for each sound, would make Saaras great for language learning.
4. **Some correct Sanskrit is heard with the wrong vowel length.** This happened with *tatsavitur*, *bhargo* and *brahma*.
5. **Breathy sounds are hard to tell apart.** In my tests, *gh* and *g*, and *bh* and *b*, came back the same. In Sanskrit they are different letters.

**One idea:** a pronunciation-check API that takes the expected text and returns a result for each sound. Schools, language apps and music teachers could all use it.
