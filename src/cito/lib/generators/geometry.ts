import type { Draft, Shape } from '../types'
import type { Rng } from '../rng'

const key = (s: Shape) => s.map(row => row.join('')).join('/')
export const mirrorShape = (s: Shape): Shape => s.map(row => [...row].reverse())
const flipShape = (s: Shape): Shape => [...s].reverse()
const rotate = (s: Shape): Shape => s[0].map((_, c) => s.map(row => row[c]).reverse())

function withOptions(r: Rng, right: Shape, wrong: Shape[]): { shapes: Shape[]; correct: number } | null {
  const seen = new Set([key(right)])
  const unique = wrong.filter(s => !seen.has(key(s)) && seen.add(key(s)))
  if (unique.length < 3) return null
  const shapes = r.shuffle([right, ...unique.slice(0, 3)])
  return { shapes, correct: shapes.indexOf(right) }
}

const LETTERS = ['A', 'B', 'C', 'D']

export function spiegelbeeld(r: Rng): Draft {
  for (;;) {
    const shape: Shape = Array.from({ length: 4 }, () => Array.from({ length: 3 }, () => (r.next() < 0.5 ? 1 : 0)))
    const count = shape.flat().reduce((a, b) => a + b, 0)
    if (count < 5 || count > 8) continue
    const right = mirrorShape(shape)
    const opts = withOptions(r, right, [shape, flipShape(shape), flipShape(right)])
    if (!opts) continue
    return {
      kind: 'choice', skill: 'meetkunde', topic: 'spiegelbeeld', bare: false,
      visual: { type: 'shape', shape, mirror: true },
      label: 'Spiegelbeeld van een figuur kiezen',
      prompt: 'Rechts van de figuur staat een spiegel.\nWat zie je in de spiegel?',
      options: LETTERS, ...opts,
      hint: 'Wat het dichtst bij de spiegel zit, zit in het spiegelbeeld ook het dichtst bij de spiegel.',
      explanation: `In de spiegel wisselen links en rechts om. Boven blijft boven. Antwoord ${LETTERS[opts.correct]} is goed.`,
    }
  }
}

const PIECES: Shape[] = [
  [[1, 0, 0], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[1, 1, 1], [1, 0, 0]], [[1, 1, 0], [1, 0, 0], [1, 0, 0]],
  [[1, 0], [1, 1], [0, 1]], [[1, 1, 1], [1, 1, 0]], [[1, 1, 1], [1, 0, 1]],
]

export function pastStukje(r: Rng): Draft {
  for (;;) {
    let piece = r.pick(PIECES)
    for (let i = r.int(0, 3); i > 0; i--) piece = rotate(piece)
    const size = 5
    const top = r.int(0, size - piece.length), left = r.int(0, size - piece[0].length)
    const shape: Shape = Array.from({ length: size }, (_, y) =>
      Array.from({ length: size }, (_, x) => (piece[y - top]?.[x - left] ? 0 : 1)))
    const opts = withOptions(r, piece, [mirrorShape(piece), flipShape(piece), rotate(rotate(piece)), rotate(piece), rotate(rotate(rotate(piece)))])
    if (!opts) continue
    return {
      kind: 'choice', skill: 'meetkunde', topic: 'past-stukje', bare: false,
      visual: { type: 'shape', shape, hole: true },
      label: 'Passend stukje bij een gat kiezen',
      prompt: 'Welk stukje past precies in het gat?\nJe mag het stukje niet draaien.',
      options: LETTERS, ...opts,
      hint: 'Kijk naar de bovenste rij van het gat. Hoeveel vakjes zijn daar leeg, en waar?',
      explanation: `Het gat heeft precies de vorm van stukje ${LETTERS[opts.correct]}.`,
    }
  }
}
