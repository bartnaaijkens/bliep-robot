export interface HistoryItem {
  q: string
  a: string
  topic: string
  ts: number
}

import type { ProfileId } from './profile'

const MAX = 50

// Zoë keeps the original key, so her history from before profiles stays.
const keyFor = (profile: ProfileId) => profile === 'zoe' ? 'bliep_history' : `bliep_history_${profile}`

export function loadHistory(profile: ProfileId): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(keyFor(profile)) ?? '[]') as HistoryItem[]
  } catch {
    return []
  }
}

export function saveItem(profile: ProfileId, item: HistoryItem): void {
  const current = loadHistory(profile)
  const updated = [item, ...current].slice(0, MAX)
  localStorage.setItem(keyFor(profile), JSON.stringify(updated))
}

export function relativeTime(ts: number): string {
  const diffMs = Date.now() - ts
  const diffMin = Math.floor(diffMs / 60_000)
  if (diffMin < 1) return 'nu'
  if (diffMin < 60) return `${diffMin} min geleden`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr} uur geleden`
  return `${Math.floor(diffHr / 24)} dag geleden`
}
