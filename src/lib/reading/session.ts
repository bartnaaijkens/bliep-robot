import { makeRng } from '../rng'
import { ISLANDS, soundsUpTo } from './words'
import type { Sound, Word } from './words'
import { LETTER_STROKES, lettersOf } from './trace'

export type ReadingTask =
  | { kind: 'sound'; sound: Sound; options: Sound[] }      // hear a sound, tap its letter
  | { kind: 'blend'; word: Word; options: string[] }       // read a word sound by sound, pick its picture
  | { kind: 'build'; word: Word; tiles: Sound[] }          // hear a word, build it with letter tiles
  | { kind: 'trace'; letter: string }                      // trace a letter with a finger

export interface ReadingSession {
  island: number
  tasks: ReadingTask[]
  index: number
  firstTry: boolean[]  // one per finished task
}

const PATTERN: ReadingTask['kind'][] = ['sound', 'sound', 'blend', 'build', 'sound', 'blend', 'build', 'trace']
// Islands without words (the start) practise hearing and writing the sounds.
const SOUNDS_ONLY: ReadingTask['kind'][] = ['sound', 'trace', 'sound', 'sound', 'trace', 'sound', 'sound', 'trace']

export function buildReadingSession(island: number, seed: string = String(Date.now())): ReadingSession {
  const rng = makeRng(`${island}-${seed}`)
  const def = ISLANDS[island]
  const known = soundsUpTo(island)
  const optionCount = island < 2 ? 3 : 4

  // New sounds come up more often than old ones.
  const soundPool = rng.shuffle([...def.sounds, ...def.sounds, ...rng.shuffle(known).slice(0, 3)])
  let soundIdx = 0
  const words = rng.shuffle(def.words)
  let wordIdx = 0
  let traceIdx = rng.int(0, 9)
  const nextWord = () => words[wordIdx++ % words.length]
  const allPictures = [...new Set(ISLANDS.flatMap(i => i.words.map(x => x.emoji)))]

  const pattern = def.words.length > 0 ? PATTERN : SOUNDS_ONLY
  const tasks = pattern.map((kind): ReadingTask => {
    if (kind === 'sound') {
      const sound = soundPool[soundIdx++ % soundPool.length]
      const others = rng.shuffle(known.filter(s => s !== sound)).slice(0, optionCount - 1)
      return { kind, sound, options: rng.shuffle([sound, ...others]) }
    }
    if (kind === 'blend') {
      const word = nextWord()
      const others = rng.shuffle(allPictures.filter(e => e !== word.emoji)).slice(0, 2)
      return { kind, word, options: rng.shuffle([word.emoji, ...others]) }
    }
    if (kind === 'build') {
      const word = nextWord()
      const extra = rng.shuffle(known.filter(s => !word.sounds.includes(s))).slice(0, 2)
      return { kind, word, tiles: rng.shuffle([...word.sounds, ...extra]) }
    }
    const letters = def.sounds.flatMap(lettersOf).filter(l => LETTER_STROKES[l])
    // Different letters on the trace tasks where possible.
    const letter = letters[traceIdx++ % letters.length]
    return { kind: 'trace', letter }
  })

  return { island, tasks, index: 0, firstTry: [] }
}

export function currentTask(s: ReadingSession): ReadingTask | null {
  return s.tasks[s.index] ?? null
}

export function finishTask(s: ReadingSession, firstTry: boolean): ReadingSession {
  return { ...s, index: s.index + 1, firstTry: [...s.firstTry, firstTry] }
}

export function isSessionDone(s: ReadingSession): boolean {
  return s.index >= s.tasks.length
}

export function sessionStars(s: ReadingSession): number {
  const share = s.firstTry.filter(Boolean).length / s.tasks.length
  return share >= 0.85 ? 3 : share >= 0.6 ? 2 : 1
}

// ── Progress ────────────────────────────────────────────────────────────

export interface ReadingProgress {
  stars: number[] // best stars per island, 0 = not finished yet
}

const KEY = 'bliep_reading_progress'

export function emptyReadingProgress(): ReadingProgress {
  return { stars: ISLANDS.map(() => 0) }
}

export function loadReadingProgress(): ReadingProgress {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ReadingProgress | null
    if (raw && Array.isArray(raw.stars)) {
      return { stars: ISLANDS.map((_, i) => Number(raw.stars[i]) || 0) }
    }
  } catch { /* ignore */ }
  return emptyReadingProgress()
}

export function saveReadingProgress(p: ReadingProgress): void {
  localStorage.setItem(KEY, JSON.stringify(p))
}

export function recordIsland(p: ReadingProgress, island: number, stars: number): ReadingProgress {
  const next = [...p.stars]
  next[island] = Math.max(next[island] ?? 0, stars)
  return { stars: next }
}

/** An island opens when the one before it is finished. */
export function isIslandOpen(p: ReadingProgress, island: number): boolean {
  return island === 0 || (p.stars[island - 1] ?? 0) > 0
}

/** Sounds from finished islands, for the letter chest. */
export function learnedSounds(p: ReadingProgress): Sound[] {
  return ISLANDS.filter((_, i) => p.stars[i] > 0).flatMap(i => i.sounds)
}
