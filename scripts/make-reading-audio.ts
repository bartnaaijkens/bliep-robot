/**
 * Records the sounds and words of the reading adventure, and the numbers 0 to 30, once with OpenAI text-to-speech,
 * into public/audio. Run with Node 23+ (it reads TypeScript directly):
 *
 *   OPENAI_API_KEY=sk-... node scripts/make-reading-audio.ts            # only missing clips
 *   OPENAI_API_KEY=sk-... node scripts/make-reading-audio.ts --only m,aa,maan   # redo these
 *
 * Note: the letter sounds in public/audio/reading/klanken/ were chosen by ear and partly recorded
 * by hand (g, s, w, ei). Do not redo them with --only unless you mean to replace that work.
 *
 * TTS_MODEL and TTS_VOICE override the model and voice.
 */
import { mkdir, writeFile, access } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_SOUNDS, ALL_WORDS } from '../src/lib/reading/words.ts'
import {
  NUMBER_INSTRUCTIONS, NUMBER_WORDS, SOUND_SPEECH, WORD_INSTRUCTIONS, numberFile, soundFile, soundInstructions, wordFile,
} from '../src/lib/reading/speech.ts'

const key = process.env.OPENAI_API_KEY
if (!key) {
  console.error('Set OPENAI_API_KEY first.')
  process.exit(1)
}
const model = process.env.TTS_MODEL ?? 'gpt-4o-mini-tts'
const voice = process.env.TTS_VOICE ?? 'coral'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const onlyArg = process.argv.indexOf('--only')
const only = onlyArg > 0 ? new Set(process.argv[onlyArg + 1]?.split(',')) : null

const jobs = [
  ...ALL_SOUNDS.map(s => ({ id: s, file: soundFile(s), input: SOUND_SPEECH[s].say, instructions: soundInstructions(s) })),
  ...ALL_WORDS.map(w => ({ id: w, file: wordFile(w), input: w, instructions: WORD_INSTRUCTIONS })),
  ...NUMBER_WORDS.map((w, n) => ({ id: String(n), file: numberFile(n), input: w, instructions: NUMBER_INSTRUCTIONS })),
]

const exists = (p: string) => access(p).then(() => true, () => false)

let made = 0
for (const job of jobs) {
  const out = join(root, job.file)
  if (only ? !only.has(job.id) : await exists(out)) continue
  // The voice sometimes returns silence (tiny file) or rambles on (huge file) for a lone sound: retry.
  let bytes = Buffer.alloc(0)
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, voice, input: job.input, instructions: job.instructions, response_format: 'mp3', speed: 0.9 }),
    })
    if (!res.ok) {
      console.error(`${job.id}: ${res.status} ${await res.text()}`)
      process.exit(1)
    }
    bytes = Buffer.from(await res.arrayBuffer())
    if (bytes.length >= 10_000 && bytes.length <= 80_000) break
  }
  await mkdir(dirname(out), { recursive: true })
  await writeFile(out, bytes)
  made++
  const odd = bytes.length < 10_000 || bytes.length > 80_000
  console.log(odd ? `⚠ ${job.file} still looks silent or too long: listen and redo with --only ${job.id}` : `✓ ${job.file}`)
}
console.log(`${made} clips made, ${jobs.length} in total.`)
