/** Who is using Bliep. Zoë gets the school practice modes, Evi the reading and number adventures. */
export type ProfileId = 'zoe' | 'evi'

export type AppMode = 'questions' | 'tables' | 'thinking' | 'geo' | 'reading' | 'numbers' | 'games'

const KEY = 'bliep-profile'

export const PROFILES: Record<ProfileId, { name: string; emoji: string; color: string }> = {
  zoe: { name: 'Zoë', emoji: '👧', color: '#A044C8' },
  evi: { name: 'Evi', emoji: '🧒', color: '#E6743A' },
}

export const PROFILE_TABS: Record<ProfileId, AppMode[]> = {
  zoe: ['questions', 'tables', 'thinking', 'geo', 'games'],
  evi: ['questions', 'reading', 'numbers', 'games'],
}

export function isProfileId(v: unknown): v is ProfileId {
  return v === 'zoe' || v === 'evi'
}

/** null until a child has been picked on this device. */
export function loadProfile(): ProfileId | null {
  const v = localStorage.getItem(KEY)
  return isProfileId(v) ? v : null
}

export function saveProfile(p: ProfileId): void {
  localStorage.setItem(KEY, p)
}
