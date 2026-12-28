# Architecture

Gunjan is one small Node.js server with no dependencies and no database. It serves the front end, the recorded voice, and a JSON API. The Sarvam key stays on the server.

## Listening twice

```mermaid
sequenceDiagram
    participant Child as Child's browser
    participant Server
    participant Saaras as Sarvam Saaras
    Child->>Server: A line, chanted (WAV)
    Server->>Server: Check the limits and the recording
    par As Sanskrit
        Server->>Saaras: sa-IN
        Saaras-->>Server: Steady reading
    and As Kannada
        Server->>Saaras: kn-IN
        Saaras-->>Server: Reading that keeps some small slips
    end
    Server->>Server: Turn both into sounds, compare with the shloka
    Server-->>Child: A result for each word
```

1. **Sounds.** `src/scoring/sounds.mjs` turns Devanagari and Kannada into the same simple list of sounds. Sounds that Saaras could not tell apart in our tests are merged here, so they can never become a correction.
2. **Alignment.** `src/scoring/score.mjs` lines up what was heard with what was expected, at the lowest total cost. Close sounds cost less than distant ones.
3. **Agreement.** The two readings are combined word by word. For example, a word is `missing` only if the Kannada reading doubts it too.

Each word gets one result: `good`, `long` (a long vowel was cut short), `close` or `missing`.

## API

Uploads are WAV: mono, 16-bit PCM, 8 to 48 kHz, 0.3 to 30 seconds. 16 kHz keeps them small.

| Request | Answer |
| --- | --- |
| `GET /api/health` | `{ ok: true }`. Does not call Sarvam. |
| `GET /api/lessons` | The mantras to choose from: title, languages, and when, why and how |
| `GET /api/lesson/:shloka` | The words, lines, meanings, story and Gannu's phrases |
| `POST /api/check/:shloka/:part` | `{ heard, words: [{ unit, result }] }`. If nothing was heard, `words` is empty. |
| `POST /api/ask/:shloka?lang=en` or `hi` | `{ heard: true, question, reply, audio }`, with `audio` as base64 MP3, or `{ heard: false }` |

`:part` is `line-0`, `line-1` and so on, `word-<unit id>`, or `full`.

Errors are `{ error }`, with a message that is safe to show:

| Status | Meaning |
| --- | --- |
| 400 | The recording is damaged or too short, or the address is not valid |
| 404, 405 | No such lesson, part or method |
| 413 | The recording is too long |
| 415 | The recording is not mono 16-bit PCM at 8 to 48 kHz |
| 429 | Too many tries. `Retry-After` says how many seconds to wait. |
| 502, 504 | Sarvam failed, or took too long |
| 503 | The daily limit is used up |

## The server

| File | Job |
| --- | --- |
| `index.mjs` | Starts and stops. On a stop signal it finishes open requests, for up to 9 seconds. |
| `config.mjs` | Reads the key and settings, and explains any that are wrong |
| `app.mjs` | Routes, security headers and errors |
| `errors.mjs` | Errors that are safe to show, and logs that hold no private words |
| `lesson.mjs` | Checks a chant, answers a question |
| `wav.mjs` | Checks a recording, strips everything but the sound, and spots silence |
| `limits.mjs` | Limits for each visitor, the daily cap, and one retry |
| `static.mjs` | Files, with range requests, which Safari needs to play audio |

**Protecting the credits.** Each visitor gets 40 tries a minute, and all visitors together share 600 Sarvam calls a day. Both numbers are settings. Every call counts: 2 for a chant, up to 3 for a question. A call that fails quickly with 429 or a 5xx error is tried once more, and that counts too. Near-silent recordings (below about -60 dB) never reach Sarvam.

Both counts live in memory, so a restart clears them, and two copies of the server would count separately. The scripts that record the voice and measure the scoring call Sarvam directly and are not counted.

**Behind a proxy.** A visitor's address is taken from the connection, because `X-Forwarded-For` can be made up. On most hosts every visitor then looks like the same proxy and shares one limit. To tell them apart, set `TRUST_PROXY` to the number of proxies in front of the server, usually 1. Too high a number lets visitors pretend to be someone else.

**Logs.** Unexpected errors are logged by type, status and code line only. The message is left out, because it can quote Sarvam's reply and so a child's words.

**Browser rules.** The content security policy allows only this server's own scripts. Inline scripts are blocked, and an audio worklet must be its own file. The microphone is allowed for this site only.

**Caching.** Browsers check for a new version each time and get a short "not changed" answer. Adding a version to the address, such as `line-0.mp3?v=2`, lets them keep the file for good.

## Voice and story

Every spoken line is a list of beats (`src/content/voice.mjs`). A beat has a mood (pace, pitch, loudness and expressiveness for Bulbul), the words in each language, the pause after it, and optionally a gesture for Gannu (`do`) or a story picture (`show`). `npm run audio` records each beat separately, joins them with their pauses, and saves when each one starts in `public/audio/speech.json`. The lesson uses those times to change the caption, gesture and picture together.

Every mantra has Hindi and English. Marathi lives in `src/content/marathi` and is added only to *Vakratunda Mahakaya*. Single words are recorded, played back to Sarvam, and kept only if it hears them correctly. A unit's `tolerate` list names slips Sarvam reports even for a perfect chant, so children are not corrected on them.

Each mantra's world is one file in `public/js/scenes`, and every word adds one class that changes it (`public/css/worlds.css`). Gannu (`gannu.js`), small drawings (`parts.js`) and the shadow-puppet stage (`tale.js`) are shared. The stories are in `scenes/tales`. The chant keeps one steady voice, because it is the model the child copies.
