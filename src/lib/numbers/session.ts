import { makeRng } from '../rng'
import type { Rng } from '../rng'
import { NUMBER_LEVELS, lookAlikes, numbersUpTo } from './levels'

export type NumberTask =
  | { kind: 'hear'; target: number; options: number[] }                    // hear a number, tap it
  | { kind: 'count'; target: number; emoji: string; options: number[] }    // count things, tap the number
  | { kind: 'dice'; dice: number[]; target: number; options: number[] }    // Bliep throws, read the pips
  | { kind: 'next'; shown: number[]; target: number; options: number[] }   // what comes next when counting?
  | { kind: 'trace'; digit: string }                                       // write a digit

export interface NumberSession {
  level: number
  tasks: NumberTask[]
  index: number
  firstTry: boolean[]
}

const PATTERN: NumberTask['kind'][] = ['hear', 'dice', 'count', 'hear', 'next', 'dice', 'count', 'trace']
const THINGS = ['🍎', '🐟', '⭐', '🚗', '🐞', '🎈', '🍓', '🦆', '🌸', '⚽']

function options(rng: Rng, target: number, known: number[], count: number): number[] {
  const near = lookAlikes(target).filter(n => known.includes(n) && n !== target)
  const rest = rng.shuffle(known.filter(n => n !== target && !near.includes(n)))
  const picked = [...new Set([...rng.shuffle(near.slice(0, 3)), ...rest])].slice(0, count - 1)
  return rng.shuffle([target, ...picked])
}

/** Pips on one or two dice that add up to n (n from 1 to 12). */
function throwFor(rng: Rng, n: number): number[] {
  if (n <= 6 && (n === 1 || rng.next() < 0.6)) return [n]
  const low = Math.max(1, n - 6)
  const high = Math.min(6, n - 1)
  const a = rng.int(low, high)
  return [a, n - a]
}

export function buildNumberSession(level: number, seed: string = String(Date.now())): NumberSession {
  const rng = makeRng(`n${level}-${seed}`)
  const known = numbersUpTo(level)
  const optionCount = level < 2 ? 3 : 4
  const fresh = NUMBER_LEVELS[level].numbers
  // New numbers come up more often than old ones.
  const pool = rng.shuffle([...fresh, ...fresh, ...rng.shuffle(known).slice(0, 3)])
  let p = 0
  const nextTarget = (ok: (n: number) => boolean = () => true) => {
    for (let i = 0; i < pool.length; i++) {
      const n = pool[(p + i) % pool.length]
      if (ok(n)) { p = p + i + 1; return n }
    }
    return rng.pick(known.filter(ok))
  }
  // Dice show 1 to 12 (two dice from 7 up); on the high islands they repeat what was learned.
  const diceNumbers = known.filter(n => n >= 1 && n <= 12)
  const minKnown = known[0]

  const tasks = PATTERN.map((kind): NumberTask => {
    if (kind === 'hear') {
      const target = nextTarget()
      return { kind, target, options: options(rng, target, known, optionCount) }
    }
    if (kind === 'count') {
      const target = nextTarget(n => n >= 1)
      return { kind, target, emoji: rng.pick(THINGS), options: options(rng, target, known, optionCount) }
    }
    if (kind === 'dice') {
      const fit = (n: number) => diceNumbers.includes(n)
      const target = fresh.some(fit) && rng.next() < 0.7 ? rng.pick(fresh.filter(fit)) : rng.pick(diceNumbers)
      return { kind, dice: throwFor(rng, target), target, options: options(rng, target, known, optionCount) }
    }
    if (kind === 'next') {
      const target = nextTarget(n => n > minKnown)
      const shown = known.filter(n => n < target && n >= target - 3)
      return { kind, shown, target, options: options(rng, target, known, optionCount) }
    }
    const digits = [...new Set(fresh.flatMap(n => String(n).split('')))]
    return { kind: 'trace', digit: rng.pick(digits) }
  })

  return { level, tasks, index: 0, firstTry: [] }
}

export function currentNumberTask(s: NumberSession): NumberTask | null {
  return s.tasks[s.index] ?? null
}

export function finishNumberTask(s: NumberSession, firstTry: boolean): NumberSession {
  return { ...s, index: s.index + 1, firstTry: [...s.firstTry, firstTry] }
}

export function isNumberSessionDone(s: NumberSession): boolean {
  return s.index >= s.tasks.length
}

export function numberSessionStars(s: NumberSession): number {
  const share = s.firstTry.filter(Boolean).length / s.tasks.length
  return share >= 0.85 ? 3 : share >= 0.6 ? 2 : 1
}

// ── Progress ────────────────────────────────────────────────────────────

export interface NumberProgress { stars: number[] }

const KEY = 'bliep_numbers_progress'

export const emptyNumberProgress = (): NumberProgress => ({ stars: NUMBER_LEVELS.map(() => 0) })

export function loadNumberProgress(): NumberProgress {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as NumberProgress | null
    if (raw && Array.isArray(raw.stars)) return { stars: NUMBER_LEVELS.map((_, i) => Number(raw.stars[i]) || 0) }
  } catch { /* ignore */ }
  return emptyNumberProgress()
}

export function saveNumberProgress(p: NumberProgress): void {
  localStorage.setItem(KEY, JSON.stringify(p))
}

export function recordNumberLevel(p: NumberProgress, level: number, stars: number): NumberProgress {
  const next = [...p.stars]
  next[level] = Math.max(next[level] ?? 0, stars)
  return { stars: next }
}

export function isLevelOpen(p: NumberProgress, level: number): boolean {
  return level === 0 || (p.stars[level - 1] ?? 0) > 0
}

/** Numbers from finished levels, lit up on the number line. */
export function learnedNumbers(p: NumberProgress): number[] {
  return NUMBER_LEVELS.filter((_, i) => p.stars[i] > 0).flatMap(l => l.numbers)
}
