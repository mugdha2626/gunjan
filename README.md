# Gunjan

Gunjan teaches children aged 6 to 10 to chant a Sanskrit shloka and understand it. Gannu, a gentle elephant, chants a line. The child chants it back. Gunjan listens, finds the word that slipped, and helps with just that word. Every word comes with its meaning, and the child can ask Gannu questions aloud in English or Hindi.

The first shloka is *Vakratunda Mahakaya*, often said before starting something new.

> **Status:** one full lesson works, in Hindi and English. It has been tested with recorded voices, not yet with children.

## How it listens

Speech recognition is built to tidy up what people say. That is a problem for a teacher: a child who sings *sarvada* with a short ending may still be written down as having sung *sarvadā*.

So Gunjan sends each recording to Sarvam's speech recognition twice, as Sanskrit and as Kannada. In our tests the Sanskrit reading was steadier, and the Kannada one kept some small slips that the Sanskrit one corrected. Both are turned into sounds and compared with the shloka, word by word. This comparison is ordinary code, not an AI's opinion.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) has the full picture.

## What it uses from Sarvam

| Product | Model | Used for |
| --- | --- | --- |
| Speech to text | Saaras v4 (`saaras:v4`, verbatim mode) | Hearing each chant twice, as Sanskrit and Kannada. Hearing a child's question, with the language detected automatically. Timing each word in the recorded chants. |
| Text to speech | Bulbul v4 Flash (`bulbul:v4-flash`) | One voice for all of Gannu's chanting, teaching and answers. The chants are written in Kannada script, which keeps the final "a" (*deva*, not *dev*). |
| Chat | Sarvam 105B (`sarvam-105b-conversations`) | Answering questions in two short sentences, told to use only a fixed list of facts about the shloka. |

The lesson's chants, meanings and story are recorded in advance. Sarvam is called live only to check a chant (2 calls) or answer a question (up to 3 calls). Near-silent recordings are not sent at all.

## Run it

You need [Node.js](https://nodejs.org) 20.12 or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management). There is nothing to install.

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

[.env.example](.env.example) explains every setting. By default the server stops calling Sarvam after 600 calls in a day, to protect your credits. When hosting, serve it over HTTPS: browsers only allow the microphone on secure pages.

## Add a shloka

1. Copy `src/content/shlokas/vakratunda-mahakaya.mjs` to a new file. Give it a new `id`, and fill in the words, lines, meanings, story and facts.
2. Add it to the list in `src/content/index.mjs`.
3. Run `npm run audio` to record it in Gannu's voice. This needs ffmpeg and uses Sarvam credits. It keeps clips that already exist, so delete a clip first if you change its words.
4. Listen to every clip. Ask someone who knows Sanskrit to check the words and meanings.

## What it can't do yet

- **It has not been tested with real children.** The scoring was built and tested with computer-made voices.
- **It can't check breathy sounds.** *gh* and *g*, or *bh* and *b*, are not told apart, so a child is never corrected on them. The other pairs like these (*kh*/*k*, *dh*/*d* and so on) are treated the same way, as are long and short *i* and *u*.
- **It checks words, not music.** Melody, rhythm and pace are not judged.
- **A Sanskrit expert has not reviewed the meanings yet.**
- **Gannu's answers are written by AI.** Gannu is told to stay within the fixed facts, but could still make a mistake.
- **There is one shloka so far.**

`node eval/run.mjs` replays saved transcripts through the scoring, so you can see how it does.

## Privacy

- This server holds a child's recording in memory while checking it. It never saves the recording to disk, and never logs the recording or the child's words.
- Recordings and questions are sent to Sarvam AI to be understood. What Sarvam does with them is set by its own terms, so read those before using Gunjan with children.
- The server has no accounts, cookies or analytics. It keeps visitors' network addresses in memory to limit how often each can try, and clears them when someone tries again after a minute has passed.

## Find your way around

| Folder | What is in it |
| --- | --- |
| `src/content` | The shlokas, and what Gannu says |
| `src/scoring` | Turning text into sounds and finding slips |
| `src/sarvam` | The Sarvam client |
| `src/server` | The web server and its limits |
| `public` | The app itself: lesson flow, scenes, puppet story and the recorded voice |
| `scripts`, `eval` | Recording the voice, and measuring the scoring |
