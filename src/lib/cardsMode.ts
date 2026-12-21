import type { CardMode } from './cards'
import type { ProfileId } from './profile'

const key = (p: ProfileId) => `bliep_cards_mode_${p}`

/** Evi starts on easy, Zoë on normal; the choice on the score screen is remembered. */
export function loadCardMode(p: ProfileId): CardMode {
  const v = localStorage.getItem(key(p))
  return v === 'easy' || v === 'normal' ? v : p === 'evi' ? 'easy' : 'normal'
}

export function saveCardMode(p: ProfileId, m: CardMode): void {
  localStorage.setItem(key(p), m)
}
