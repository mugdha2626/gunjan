# गुंजन · Gunjan

**A mantra teacher for children that really listens.** Gannu the elephant tells a story, chants a line, and hears the child chant it back. If one word slips, he helps with just that word. And with every word the child gets right, the world on screen comes alive.

**[Try Gunjan live](https://gunjan-ashen.vercel.app)** or **[watch the demo video](https://youtu.be/QMxEqjngTKo)** (under 2 minutes).

![A dark river turns into a golden sunrise, one chanted word at a time](docs/images/sunrise.gif)

*The Gayatri Mantra is a prayer to the rising sun. So in Gunjan, the child's chanting makes the sun rise.*

Built on [Sarvam AI](https://www.sarvam.ai) for the Sarvam Year-End Hackathon, in the **Learn a New Skill** track.

## Why Gunjan

Many children learn shlokas by copying sounds. A recording can't tell them which word they got wrong, or what any of it means. Gunjan does both, in the child's own language and out loud, so even a child who can't read yet can follow along.

## How a lesson goes

1. **Choose a mantra.** Three lanterns, each with its own world, and when, why and how to chant it.
2. **Hear its story.** Shadow puppets act it out inside a glowing moon.
3. **Listen, then chant.** Each word lights up as Gannu chants it. Then it's the child's turn.
4. **Fix one word, not the whole line.** Gannu says kindly what slipped, chants that word slowly, and listens again.
5. **Learn what it means.** Every word is explained, and changes the scene to match its meaning.
6. **Chant it all, then ask anything.** The child can ask Gannu a question aloud and hear the answer.

| Choose a mantra | Hear its story | Chant along |
| --- | --- | --- |
| ![Three lanterns to choose from, above a dark river](docs/images/choose.png) | ![Ganesha tells his parents they are his whole world](docs/images/story.png) | ![A line of Guru Brahma, with the word being chanted lit up](docs/images/chant.png) |

## Three mantras, three worlds

| Mantra | When to chant it | The story | What chanting does | Languages |
| --- | --- | --- | --- | --- |
| **Vakratunda Mahakaya** | Before starting something new | Ganesha's race around the world | Lights up a dark, stony path | Hindi, English, Marathi |
| **Gayatri Mantra** | In the morning | The proud king who became the sage Vishvamitra | Brings sunrise to a sleeping river | Hindi, English |
| **Guru Brahma** | Before studying | Aruni, who saved his teacher's field | Grows one seed into a great banyan | Hindi, English |

Vakratunda Mahakaya also speaks Marathi, because Ganesha is so loved in Maharashtra. The stories draw on the Mahabharata, the Ramayana and the Shiva Purana. [docs/SOURCES.md](docs/SOURCES.md) shows what comes from where.

## The hard part: hearing a tiny slip

Speech recognition is built to tidy up what people say. For a teacher, that's a problem. A child who chants *sarvada* with a short ending may be written down as having said *sarvadā*, and the slip disappears.

**So Gunjan listens twice.** It sends the same recording to Sarvam as Sanskrit and as Kannada. In our tests, the Sanskrit reading was steadier, and the Kannada one kept small slips that the Sanskrit one had corrected.

```mermaid
flowchart LR
    A[Child chants a line] --> B[Saaras hears Sanskrit]
    A --> C[Saaras hears Kannada]
    B --> D[Both become sounds]
    C --> D
    D --> E[Compared with the shloka, word by word]
    E --> F[Gannu helps with the one word that slipped]
```

The comparison is ordinary code, not an AI's opinion, so the same reading always gets the same result.

**We measured it.** On Vakratunda Mahakaya, with computer-made voices and recordings kept aside until the end:

| | Result |
| --- | --- |
| Correct chants accepted | **76 of 78** |
| Wrong, skipped or swapped words caught | **16 of 16** |
| All mistakes caught, down to a single vowel | **31 of 39** |

Run `node eval/run.mjs` to see every number yourself. It needs no key.

## Powered by Sarvam

| Product | Model | What it does in Gunjan |
| --- | --- | --- |
| **Speech to text** | Saaras v4 (`saaras:v4`, verbatim) | Hears every chant twice. Understands spoken questions, and detects their language. Times each word, so it lights up as it's chanted. |
| **Text to speech** | Bulbul v4 Flash (`bulbul:v4-flash`) | Gives Gannu one warm voice for chanting, stories and answers in Sanskrit, Hindi, English and Marathi. Pace, pitch and expression change with the mood of each line. |
| **Chat** | Sarvam 105B (`sarvam-105b-conversations`) | Answers children's questions in short, simple sentences, guided by a fixed list of facts about each mantra. |

**A trick we found:** we send Bulbul the Sanskrit in Kannada script. That keeps the final "a" that Hindi speech drops, so *deva* stays *deva* and doesn't become *dev*.

**Gunjan checks its own voice too.** We played every recorded chant line back to Sarvam, and it heard the right words each time.

**It's light on credits.** Stories and chants are recorded in advance. A live chant uses 2 Sarvam calls, a question uses up to 3, and near-silent recordings aren't sent at all.

## Run it

You need [Node.js](https://nodejs.org) 20.12 or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management). There are no packages to install.

```sh
cp .env.example .env    # then add your key to .env
npm start               # http://localhost:4321
npm test                # needs no key and makes no Sarvam calls
```

Or with Docker:

```sh
docker build -t gunjan .
docker run --rm -p 4321:4321 --env-file .env -e HOST=0.0.0.0 gunjan
```

[.env.example](.env.example) explains every setting, including the daily limit that protects your credits. When you host it, use HTTPS, because browsers only allow the microphone on secure pages.

The live site runs on Vercel. To host your own copy there, run `npx vercel env add SARVAM_API_KEY`, then `npx vercel deploy --prod`.

## For parents

- **Recordings aren't saved.** Gunjan's server keeps a child's voice in memory only while checking it.
- **They are sent to Sarvam AI** to be understood, under Sarvam's own terms.
- **No accounts, cookies, ads or analytics.** The browser remembers only the chosen language and mantra.

## Under the hood

One small Node.js server and plain JavaScript in the browser, with **no dependencies**. Every scene is hand-coded SVG. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains the design.

| Folder | What's in it |
| --- | --- |
| `src/content` | The mantras, meanings, stories and facts |
| `src/scoring` | Turning speech into sounds, and finding slips |
| `src/sarvam` | The Sarvam client |
| `src/server` | The web server and its limits |
| `api` | Runs the same server on Vercel |
| `public` | The app: lessons, scenes, puppets and recorded voice |
| `scripts`, `eval` | Recording the voice, and measuring the scoring |

<details>
<summary><b>Add your own mantra</b></summary>

1. Copy `src/content/shlokas/vakratunda-mahakaya.mjs`. Give it a new `id`, and fill in the words, meanings, story and facts.
2. Add it to `src/content/index.mjs`. For a regional language, add a file like `src/content/marathi/vakratunda-mahakaya.mjs`.
3. Draw its world in `public/js/scenes` and its story in `public/js/scenes/tales`, then list it in `public/js/scenes/index.js`. `npm test` tells you if a picture or translation is missing.
4. Run `npm run audio` to record it in Gannu's voice. This needs ffmpeg and uses Sarvam credits. Clips that already exist are kept.
5. Listen to every clip, and ask someone who knows Sanskrit to check it.

</details>
