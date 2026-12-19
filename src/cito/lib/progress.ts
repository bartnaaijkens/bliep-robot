import type { LogEntry, Skill } from './types'
import { TOTAL_DAYS } from './days'
import type { DaySession } from './session'

export interface Progress {
  version: 1
  completed: Record<number, { stars: number; at: number }>
  log: LogEntry[]
  current: DaySession | null
  /** Missions a parent opened by hand. */
  opened: number[]
}

const KEY = 'bliep_cito_progress'
export const emptyProgress = (): Progress => ({ version: 1, completed: {}, log: [], current: null, opened: [] })

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProgress()
    const p = JSON.parse(raw) as Progress
    return p.version === 1 && Array.isArray(p.log) ? { ...emptyProgress(), ...p } : emptyProgress()
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // Storage full or blocked: practising still works, only saving does not.
  }
}

/** A mission opens as soon as the one before it is finished. */
export function isOpen(p: Progress, day: number): boolean {
  return day === 1 || !!p.completed[day] || !!p.completed[day - 1] || p.opened.includes(day)
}

export function nextDay(p: Progress): number | null {
  for (let d = 1; d <= TOTAL_DAYS; d++) if (!p.completed[d]) return d
  return null
}

export interface Tally { direct: number; hint: number; fout: number; total: number }

/** Variants of missed questions are extra practice and do not count. */
export function tally(entries: LogEntry[]): Tally {
  const t: Tally = { direct: 0, hint: 0, fout: 0, total: 0 }
  for (const e of entries) {
    if (e.retry) continue
    t[e.outcome]++
    t.total++
  }
  return t
}

export function bySkill(entries: LogEntry[]): { skill: Skill; tally: Tally }[] {
  return [...new Set(entries.map(e => e.skill))]
    .map(skill => ({ skill, tally: tally(entries.filter(e => e.skill === skill)) }))
    .filter(s => s.tally.total > 0)
}

const WEAK_BELOW = 0.7
const WEAK_MIN = 4
const RECENT = 12

/**
 * Topics to practise again, weakest skill first. Looks at the last answers per
 * skill, so a skill that improved drops off the list. Reading is left out: it
 * needs a full text and cannot be repeated as a single question.
 */
export function weakTopics(log: LogEntry[]): string[] {
  const first = log.filter(e => !e.retry && e.skill !== 'lezen')
  const perSkill = [...new Set(first.map(e => e.skill))]
    .map(skill => {
      const recent = first.filter(e => e.skill === skill).slice(-RECENT)
      const missed = recent.filter(e => e.outcome !== 'direct')
      return { missed, total: recent.length, ratio: 1 - missed.length / recent.length }
    })
    .filter(s => s.total >= WEAK_MIN && s.ratio < WEAK_BELOW)
    .sort((a, b) => a.ratio - b.ratio)
    .map(s => [...new Set(s.missed.map(e => e.topic).reverse())])

  // One topic per skill in turn, so repetition stays varied.
  const out: string[] = []
  const longest = Math.max(0, ...perSkill.map(t => t.length))
  for (let i = 0; i < longest; i++) for (const topics of perSkill) if (topics[i]) out.push(topics[i])
  return out
}

export function starsFor(t: Tally): number {
  if (t.total === 0) return 1
  const ratio = t.direct / t.total
  return ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1
}
