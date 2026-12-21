/**
 * Evi's number adventure: recognising numbers up to 30, starting slowly with 1 to 3.
 * Each level brings a few new numbers; the tasks also repeat numbers learned before.
 */
export interface NumberLevel {
  name: string
  emoji: string
  numbers: number[]   // new on this level
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

export const NUMBER_LEVELS: NumberLevel[] = [
  { name: 'Kuikeneiland', emoji: '🐣', numbers: range(1, 3) },
  { name: 'Lieveheersbeestjeseiland', emoji: '🐞', numbers: range(4, 6) },
  { name: 'Vingerseiland', emoji: '🖐️', numbers: range(7, 10) },
  { name: 'Nul-eiland', emoji: '🥚', numbers: [0] },
  { name: 'Ballonneneiland', emoji: '🎈', numbers: range(11, 15) },
  { name: 'Sterreneiland', emoji: '⭐', numbers: range(16, 20) },
  { name: 'Raketeneiland', emoji: '🚀', numbers: range(21, 25) },
  { name: 'Kroneneiland', emoji: '👑', numbers: range(26, 30) },
]

/** Every number learned up to and including this level, sorted. */
export function numbersUpTo(level: number): number[] {
  return NUMBER_LEVELS.slice(0, level + 1).flatMap(l => l.numbers).sort((a, b) => a - b)
}

export const ALL_NUMBERS: number[] = numbersUpTo(NUMBER_LEVELS.length - 1)

/** Numbers that are easy to mix up: neighbours, and swapped digits like 12 and 21. */
export function lookAlikes(n: number): number[] {
  const out = [n - 1, n + 1, n - 2, n + 2, n + 10, n - 10]
  if (n >= 10) {
    const swapped = Number(String(n).split('').reverse().join(''))
    if (swapped !== n) out.unshift(swapped)
  }
  return out
}
