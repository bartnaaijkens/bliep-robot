# Bliep — Claude Code context

## What this is

A hobby PWA for two sisters: Zoë (8) and Evi (5). Voice Q&A robot in Dutch, hosted on Cloudflare Pages for free. Simplicity and low operational cost matter more than sophistication.

## Commands

```bash
npm run dev          # Vite dev server (UI only, /api/ask returns 404)
npm run build        # TypeScript check + Vite build → dist/
npm run pages:dev    # Full-stack local dev via Wrangler (needs dist/ built first)
npm test             # Vitest (Cito, cards, reading, numbers, wardrobe)
npm run deploy       # build + wrangler pages deploy dist
```

## Architecture

- **Frontend**: `src/` — React 19 SPA, no router, single `App.tsx` state machine
- **Backend**: `functions/api/ask.ts` — Cloudflare Pages Function, handles audio transcription + answer generation via OpenAI
- **History**: `localStorage` only — no database, no auth
- **Voice in**: Browser `MediaRecorder` capture, transcribed server-side by OpenAI (`gpt-transcribe`, language `nl`)
- **Voice out**: Web Speech API `SpeechSynthesis` (`nl-NL`)

## Profiles

On first start a `ProfilePicker` asks who is playing (Zoë or Evi); the name chip in the header switches. Stored in `localStorage` (`bliep-profile`), see `src/lib/profile.ts`. `PROFILE_TABS` decides the tabs:
- Zoë: Vragen, Tafels, Denken, Kaart, Spellen
- Evi: Vragen, Lezen, Cijfers, Spellen

Question history, the wardrobe and the card mode are kept per profile. `/api/ask` gets `profile`; for Evi the system prompt adds a block for a 5-year-old (2-3 short sentences). Zoë's age is computed from her birth date.

## App modes

The app has seven modes, switched via a scrollable tab bar at the top (which ones depends on the profile):

| Mode | Label | Description |
|---|---|---|
| `questions` | 🎤 Vragen | Default voice Q&A mode |
| `tables` | ✖ Tafels | Multiplication tables practice |
| `thinking` | 🧠 Denken | Critical & logical thinking (multiple choice) |
| `geo` | 🗺 Kaart | Dutch geography practice (multiple choice) |
| `reading` | 📖 Lezen | Evi's reading adventure: sounds, reading and writing words, tracing letters |
| `numbers` | 🔢 Cijfers | Evi's number adventure: recognising numbers 0–30, counting, dice, writing digits |
| `games` | 🎮 Spellen | Games hub — Bliep-kaarten, Plantentuin and Robot Bouwen |

## Phase state machine

**Questions mode:**
```
idle → listening → thinking → speaking → result
                                       ↘ confused (on error / null answer)
```
`result` and `confused` both return to `idle` on the next mic tap. `clearThread` resets thread context and returns to `idle` from any phase.

**Tables mode:**
```
tables-setup → tables-question → tables-correct ↘
                               ↘ tables-wrong   → tables-done
```
Setup persists the selected tables to `localStorage`. Each session shuffles all `a × b` combinations for the chosen tables. Done screen shows stars (1–3) and lists any missed questions.

**Thinking mode:**
```
thinking-question → thinking-correct ↘
                 ↘ thinking-wrong   → thinking-done → (replay)
```
No setup screen — session starts immediately on tab switch. 10 questions per session sampled from a 150-question bank across 3 difficulty levels. Level stored in `localStorage` and adjusted after each session (≥90% → up, ≤50% → down).

**Reading mode (Leesavontuur, Evi):**
```
reading-map → reading-task (8 tasks) → reading-done → reading-map
            ↘ reading-wardrobe
```
8 islands in `src/lib/reading/words.ts`, following the school "kernen" of groep 3 (start i k m s; then p aa r e v; n t ee b oo; d oe z ij h; w o a u j; eu ie l ou uu; g au ui f ei; sch ng nk), sounds not letter names. The start island has no words yet, only sounds and tracing; a word only uses sounds from its island or earlier (tested). Each island opens when the one before is finished. A session mixes four task kinds (`session.ts`): *sound* (hear a sound, tap the letter), *blend* (hakken & plakken: tap the sounds, glue, pick the picture), *build* (hear a word, fill the boxes with letter tiles) and *trace* (trace a letter on a canvas; `trace.ts` holds the letter strokes and the coverage score). Wrong answer → hint → answer shown; never a penalty. Stars count first tries. Progress in `bliep_reading_progress`.

Sounds and words are recorded clips in `public/audio/reading/{klanken,woorden}/`, made once with OpenAI TTS by `node scripts/make-reading-audio.ts` (needs `OPENAI_API_KEY` in the environment; skips existing files, `--only a,b` redoes some, and retries clips that come out silent or far too long). The letter sounds in `klanken/` were hand-picked by ear against a school reference (short vowels, plosives without "uh"), and g, s, w and ei were recorded by a parent: do not regenerate `klanken/` with the script, or those choices are lost. The browser voice is the fallback when a clip is missing. Speech for reading and cards goes through the `voice` object in `App.tsx`, which makes Bliep talk while it plays.

**Number mode (Cijfers, Evi):**
```
numbers-map → numbers-task (8 tasks) → numbers-done → numbers-map
```
8 islands in `src/lib/numbers/levels.ts`, starting slowly (1–3, 4–6, 7–10, 0, 11–15, …, 26–30). Task kinds (`numbers/session.ts`): *hear* (hear a number, tap it), *count* (tap the things to count; grouped in rows of ten like school ten-frames), *dice* (Bliep throws one or two dice, read the pips; numbers 1–12), *next* (what comes next when counting) and *trace* (write a digit, reusing `ReadingTrace`; digit strokes live in `reading/trace.ts`). Answer options include look-alikes such as 12/21. Progress in `bliep_numbers_progress`. The numbers 0–30 are recorded clips in `public/audio/numbers/`, made by the same script.

**Wardrobe (idea of Zoë):** Evi wins clothes and accessories (`src/lib/wardrobe.ts`, 20 items in 4 slots): one the first time a reading or number island is done with ≥2 stars, and one per day for winning the card game. `GiftReveal` shows the present; `Wardrobe` (phase `wardrobe`, opened from the maps or next to Bliep) puts items on and off. `BliepCharacter` draws the worn items (`outfit` prop) inside its animated body, so they move along.

**Games mode — Bliep-kaarten (card game against Bliep):**
```
games-menu → cards-play → cards-done → cards-play
```
Own name and card design, familiar rules: match colour or number; skip, +2, colour chooser; 7 cards; call "Bliep!" with one card left (normal mode). Easy mode (Evi's default): no +2, no call, playable cards are raised. Pure rules in `src/lib/cards.ts` (tested, including whole simulated games); `CardGame.tsx` holds the game state and Bliep's timed moves.

**Games mode — Plantentuin (Plant Garden):**
```
games-menu → garden-select → garden-growing ⇄ garden-action
                                           ↘ garden-done (5 stages complete or plant wilted)
```
Child instructs Bliep to care for a plant (3 care actions per stage, 5 stages total). After each action, emoji particles animate from Bliep to the plant; Bliep speaks an educational biology fact via TTS. Plant health is calculated from distance to ideal water/light/nutrients. Health < 20 ends the stage as a wilt; health ≥ 60 after 3 turns advances the stage. A `💡 Vraag Bliep` hint button speaks what the plant needs most without advancing state.

**Games mode — Robot Bouwen (Robot Building):**
```
games-menu → robot-select → robot-building ⇄ robot-fact
                                           ↘ robot-done
```
Child picks a mission (Ziekenhuis, Ruimteverkenner, Brandweer), then assembles a robot by choosing one part from each of 5 categories (sensors, arms, drive, power, extra module). After each pick, Bliep speaks an educational robotics fact via TTS (`robot-fact` phase disables buttons). Scored 0–3 stars based on compatibility of chosen parts with the mission (max 15 points). Fully offline.

## Key files

| File | Purpose |
|---|---|
| `src/App.tsx` | All app state, phase transitions, audio recording, fetch calls |
| `src/app.css` | Page layout: phone by default, tablet rules (two columns in landscape, `--z` zoom factors) in media queries |
| `src/hooks/useTTS.ts` | SpeechSynthesis wrapper |
| `src/lib/palettes.ts` | Colour constants — `BLIEP_PALETTES` (character) + `PALETTE_BG` (background) |
| `src/lib/history.ts` | localStorage read/write, `relativeTime()` helper |
| `src/lib/tables.ts` | Tables logic — session building, answer scoring, encouragement phrases, localStorage config |
| `src/lib/thinking.ts` | Thinking mode — 150-question bank, session building, adaptive level, scoring |
| `src/lib/garden.ts` | Garden game — plant definitions, health calc, action logic, educational feedback strings |
| `src/components/TablesSetup.tsx` | Table selector grid + Start button |
| `src/components/TablesGame.tsx` | Question display, numpad input, progress bar, score chips |
| `src/components/TablesScore.tsx` | End-of-session stars, score summary, missed questions, replay/change buttons |
| `src/components/ThinkingGame.tsx` | Multiple-choice question display, answer highlighting, progress bar |
| `src/components/ThinkingScore.tsx` | End-of-session stars, level indicator, replay button |
| `src/components/GamesMenu.tsx` | Games hub — card list (extensible via `GAME_CARDS` array) |
| `src/components/GardenSelect.tsx` | Plant picker — 3 plant cards (Tomaat, Zonnebloem, Cactus) |
| `src/components/GardenGrowing.tsx` | Main garden gameplay — plant visual, resource chips, action buttons, hint button |
| `src/components/CareParticles.tsx` | CSS-animated emoji particles that arc from Bliep to the plant on each action |
| `src/components/GardenScore.tsx` | End-of-session stars, stage count, replay/change-plant buttons |
| `src/lib/robot.ts` | Robot Bouwen — mission defs, part categories (15 parts), compatibility scores, session factory, scoring |
| `src/components/RobotMissionSelect.tsx` | Mission picker — 3 mission cards (Ziekenhuis, Ruimteverkenner, Brandweer) |
| `src/components/RobotBuilding.tsx` | Main robot assembly — step-by-step part selection, robot preview row, sparkle animation |
| `src/components/BuildSparkle.tsx` | CSS-animated ✨ burst particles when a robot part is added |
| `src/components/RobotScore.tsx` | End-of-game stars, score chip, per-part breakdown, replay/change-mission buttons |
| `src/lib/profile.ts` | Profiles (Zoë / Evi) and the tabs each one sees |
| `src/lib/reading/` | Reading adventure: islands and words, sessions and progress, letter strokes, speech data, audio player |
| `src/components/reading/` | Reading screens: map, the four task kinds, score, shared tiles |
| `src/lib/numbers/` | Number adventure: levels, sessions and progress |
| `src/components/numbers/` | Number screens: map with number line, the pick-a-number tasks, rolling dice |
| `src/lib/wardrobe.ts` | Wardrobe items, winning and wearing them |
| `src/lib/cards.ts` | Bliep-kaarten rules and Bliep's strategy |
| `src/components/CardGame.tsx` | Card game screen; `CardView.tsx` draws a card, `CardScore.tsx` the end |
| `scripts/make-reading-audio.ts` | One-off recording of the reading sounds and words |
| `functions/api/ask.ts` | OpenAI gateway — validates origin, transcribes uploaded audio, generates Dutch answer/topic |

## Cito module (`/cito/`)

A separate page (`cito/index.html` → `src/cito/`) that prepares for the Dutch Cito tests, mid group 5 (M5, "Leerling in beeld"). Fully offline, no OpenAI, progress in `localStorage` under `bliep_cito_progress`.

- 13 missions, defined as data in `src/cito/lib/days.ts`. Each opens when the one before it is finished; nothing is tied to a date. In the code a mission is called `day`.
- Questions come from seeded generators (`src/cito/lib/generators/`) and handwritten content (`src/cito/lib/content/`).
- `session.ts` holds the pure answer flow (hint → second try → explanation → variant), `progress.ts` the scores and weak skills.
- Missions 7 and 13 are in test mode (`exam`): no hints or feedback until the end.
- Run `npm test` after changing generators, content or the path.

## Secrets and environment

- `OPENAI_API_KEY` — Cloudflare Pages secret, never in source
- Local dev: copy `.dev.vars.example` → `.dev.vars` and fill in the key
- The key must never appear in `src/` or `dist/`; verify with `grep -r "sk-" dist/`

## Design source

The visual design was prototyped in Claude Design (`design-extract/` in `.gitignore`). The prototype used an iOS device frame and a TweaksPanel (dev tools) which are not present in the production app. Pixel-perfect match to the prototype is the goal for the Bliep character and all state animations.

## Constraints

- No database — history in `localStorage`, capped at 50 items
- No auth — the app is intentionally public and shareable
- Dutch language throughout — copy, TTS (`nl-NL`), transcription (`nl`), and LLM system prompt
- Keep answers short (3–4 sentences for Zoë, 2–3 for Evi)
- Free Cloudflare tier — do not add services that incur cost (KV, D1, R2, etc.)
