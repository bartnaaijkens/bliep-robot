/**
 * Records the sounds and words of the reading adventure, and the numbers 0 to 30, once with OpenAI text-to-speech,
 * into public/audio. Run with Node 23+ (it reads TypeScript directly):
 *
 *   OPENAI_API_KEY=sk-... node scripts/make-reading-audio.ts            # only missing clips
 *   OPENAI_API_KEY=sk-... node scripts/make-reading-audio.ts --only m,aa,maan   # redo these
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
  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, voice, input: job.input, instructions: job.instructions, response_format: 'mp3', speed: 0.9 }),
  })
  if (!res.ok) {
    console.error(`${job.id}: ${res.status} ${await res.text()}`)
    process.exit(1)
  }
  await mkdir(dirname(out), { recursive: true })
  const bytes = Buffer.from(await res.arrayBuffer())
  await writeFile(out, bytes)
  made++
  // The voice sometimes returns silence for a lone sound: such clips are tiny.
  console.log(bytes.length < 10_000 ? `⚠ ${job.file} is very short, maybe silent: listen and redo with --only ${job.id}` : `✓ ${job.file}`)
}
console.log(`${made} clips made, ${jobs.length} in total.`)
