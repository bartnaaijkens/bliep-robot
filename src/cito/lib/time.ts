const hour12 = (h: number) => ((h + 11) % 12) + 1

/** Dutch spoken time, e.g. (4, 20) -> "10 voor half 5". Minutes in steps of 5. */
export function timeWords(h: number, m: number): string {
  const now = hour12(h)
  const next = hour12(h + 1)
  switch (m) {
    case 0: return `${now} uur`
    case 15: return `kwart over ${now}`
    case 30: return `half ${next}`
    case 45: return `kwart voor ${next}`
  }
  if (m < 15) return `${m} over ${now}`
  if (m < 30) return `${30 - m} voor half ${next}`
  if (m < 45) return `${m - 30} over half ${next}`
  return `${60 - m} voor ${next}`
}

export const pad2 = (n: number) => String(n).padStart(2, '0')
export const digital = (h: number, m: number) => `${pad2(h)}:${pad2(m)}`

export function durationWords(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} minuten`
  if (m === 0) return `${h} uur`
  return `${h} uur en ${m} minuten`
}

export function dayPart(h: number): string {
  if (h < 6) return "'s nachts"
  if (h < 12) return "'s ochtends"
  if (h < 18) return "'s middags"
  return "'s avonds"
}
