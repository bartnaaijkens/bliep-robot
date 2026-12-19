import type { Jumps } from './types'

/**
 * Splits ±b into jumps the way school does on the empty number line: hundreds,
 * tens, then ones. Ones that cross a ten go through the round number.
 */
export function makeJumps(a: number, b: number, sign: 1 | -1): Jumps {
  const steps = [Math.floor(b / 100) * 100, Math.floor((b % 100) / 10) * 10].filter(Boolean).map(p => sign * p)
  const ones = b % 10
  const last = (a + steps.reduce((x, y) => x + y, 0)) % 10
  const toRound = sign === 1 ? 10 - last : last
  if (ones > toRound && toRound > 0 && last > 0) steps.push(sign * toRound, sign * (ones - toRound))
  else if (ones) steps.push(sign * ones)
  // With a single jump, showing where it lands would give the answer away.
  return { start: a, steps, shown: steps.length > 1 ? 1 : 0 }
}

/** Start and every landing, in the order she jumps. */
export function landings(j: Jumps): number[] {
  const out = [j.start]
  for (const s of j.steps) out.push(out[out.length - 1] + s)
  return out
}

export const signed = (n: number) => `${n < 0 ? '−' : '+'}${Math.abs(n)}`

export function jumpText(j: Jumps): string {
  const at = landings(j)
  return j.steps.map((s, i) => `${at[i]} ${s < 0 ? '−' : '+'} ${Math.abs(s)} = ${at[i + 1]}`).join(', ')
}
