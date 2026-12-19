import { DAYS } from './days'
import { tally, weakTopics } from './progress'
import type { Tally } from './progress'
import { SKILL_LABELS } from './types'
import type { LogEntry } from './types'

/** A longer gap between two answers counts as a break, not as working time. */
const BREAK_MS = 5 * 60_000

const score = (t: Tally) => `${t.direct} van ${t.total} in één keer goed, ${t.hint} na hint, ${t.fout} fout`
const MARK = { direct: 'GOED', hint: 'HINT', fout: 'FOUT' }

function minutes(entries: LogEntry[]): number {
  let ms = 0
  for (let i = 1; i < entries.length; i++) {
    const gap = entries[i].at - entries[i - 1].at
    if (gap < BREAK_MS) ms += gap
  }
  return Math.round(ms / 60_000)
}

function groups(entries: LogEntry[], key: (e: LogEntry) => string): string[] {
  return [...new Set(entries.map(key))]
    .map(name => ({ name, t: tally(entries.filter(e => key(e) === name)) }))
    .filter(g => g.t.total > 0)
    .sort((a, b) => a.t.direct / a.t.total - b.t.direct / b.t.total)
    .map(g => `- ${g.name}: ${score(g.t)}`)
}

function line(e: LogEntry): string {
  const parts = [`${MARK[e.outcome]} [${e.topic}] ${e.prompt}`]
  if (e.first) parts.push(`eerst: ${e.first}`)
  if (e.outcome === 'fout') parts.push(`antwoord: ${e.given}`)
  parts.push(`goed: ${e.correct}`)
  if (e.retry) parts.push('(extra oefenvraag)')
  return parts.join(' | ')
}

/** Plain text: readable for a parent, complete enough to improve the missions with. */
export function buildReport(log: LogEntry[]): string {
  const weak = weakTopics(log)
  const missions = [...new Set(log.map(e => e.day))].sort((a, b) => (a || 99) - (b || 99))
  const title = (day: number) => (day ? `Missie ${day}: ${DAYS[day - 1].planet}${DAYS[day - 1].exam ? ' (toetsstand, zonder hints)' : ''}` : 'Vrij oefenen')
  const total = tally(log)
  return [
    'RESULTATEN BLIEP RUIMTEREIS',
    `Totaal: ${total.total} vragen. ${score(total)}.`,
    'Extra oefenvragen na een fout tellen niet mee in de aantallen.',
    '',
    'PER ONDERDEEL (moeilijkste eerst)',
    ...groups(log, e => SKILL_LABELS[e.skill]),
    '',
    'PER VRAAGSOORT (moeilijkste eerst)',
    ...groups(log, e => e.topic),
    '',
    `Dit herhaalt de app nu extra: ${weak.length ? weak.join(', ') : 'niets'}`,
    ...missions.flatMap(day => {
      const entries = log.filter(e => e.day === day)
      return ['', `${title(day).toUpperCase()}`, `${score(tally(entries))}. Ongeveer ${minutes(entries)} minuten.`, ...entries.map(line)]
    }),
    '',
  ].join('\n')
}

export function reportFileName(now: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `ruimtereis-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.txt`
}
