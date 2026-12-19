import { pad2 } from './time'

export function euro(cents: number): string {
  const e = Math.floor(cents / 100), c = cents % 100
  return c === 0 ? `€ ${e}` : `€ ${e},${pad2(c)}`
}
