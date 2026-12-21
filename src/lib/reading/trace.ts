/**
 * Letters and digits to trace with a finger. Each lowercase letter is drawn as strokes in a
 * 100×100 box: the x-height runs from y=40 to the baseline at y=80, tall letters
 * start at y=5 and tails go down to y=100. Angles are in degrees with y pointing
 * down, so going from 0 to 90 turns clockwise on screen.
 */

export interface Point { x: number; y: number }
export type Stroke = Point[]

const STEP = 2

function line(x1: number, y1: number, x2: number, y2: number): Point[] {
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / STEP))
  return Array.from({ length: n + 1 }, (_, i) => ({ x: x1 + ((x2 - x1) * i) / n, y: y1 + ((y2 - y1) * i) / n }))
}

function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Point[] {
  const len = (Math.abs(to - from) / 360) * Math.PI * (rx + ry)
  const n = Math.max(2, Math.round(len / STEP))
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }
  })
}

const path = (...parts: [number, number][]): Point[] =>
  parts.slice(1).flatMap((p, i) => line(parts[i][0], parts[i][1], p[0], p[1]).slice(i === 0 ? 0 : 1))

const dot = (x: number, y: number): Stroke => line(x, y, x, y + 3)

const bowl = (cx: number) => arc(cx, 60, 18, 20, -20, -380) // round part of a, d, g, counter-clockwise from the top right

export const LETTER_STROKES: Record<string, Stroke[]> = {
  a: [bowl(48), line(66, 40, 66, 80)],
  b: [line(32, 5, 32, 80), arc(51, 60, 19, 20, 180, 540)],
  d: [bowl(48), line(66, 5, 66, 80)],
  c: [arc(52, 60, 19, 20, -40, -320)],
  e: [[...line(30, 60, 70, 60), ...arc(50, 60, 20, 20, 0, -320)]],
  f: [[...arc(58, 18, 13, 13, -10, -180), ...line(45, 18, 45, 80)], line(32, 42, 62, 42)],
  g: [bowl(48), [...line(66, 40, 66, 90), ...arc(53, 90, 13, 10, 0, 160)]],
  h: [line(32, 5, 32, 80), [...arc(50, 58, 18, 18, 180, 360), ...line(68, 58, 68, 80)]],
  i: [line(50, 40, 50, 80), dot(50, 24)],
  j: [[...line(56, 40, 56, 90), ...arc(44, 90, 12, 10, 0, 170)], dot(56, 24)],
  k: [line(35, 5, 35, 80), path([65, 40], [36, 64], [66, 80])],
  l: [line(50, 5, 50, 80)],
  m: [
    line(24, 40, 24, 80),
    [...arc(36, 56, 12, 15, 180, 360), ...line(48, 56, 48, 80)],
    [...arc(60, 56, 12, 15, 180, 360), ...line(72, 56, 72, 80)],
  ],
  n: [line(32, 40, 32, 80), [...arc(50, 58, 18, 18, 180, 360), ...line(68, 58, 68, 80)]],
  o: [arc(50, 60, 20, 20, -90, -450)],
  p: [line(32, 40, 32, 100), arc(51, 60, 19, 20, 180, 540)],
  r: [line(38, 40, 38, 80), arc(54, 56, 16, 14, 180, 310)],
  s: [[...arc(50, 50, 15, 10, -30, -270), ...arc(50, 70, 15, 10, -90, 150)]],
  t: [line(45, 15, 45, 80), line(32, 40, 62, 40)],
  u: [[...line(32, 40, 32, 62), ...arc(50, 62, 18, 18, 180, 0)], line(68, 40, 68, 80)],
  v: [path([30, 40], [50, 80], [70, 40])],
  w: [path([18, 40], [34, 80], [50, 50], [66, 80], [82, 40])],
  z: [path([32, 40], [68, 40], [32, 80], [68, 80])],

  // Digits are as tall as tall letters: from y=10 to the baseline.
  0: [arc(50, 45, 19, 35, -90, -450)],
  1: [path([36, 24], [54, 10], [54, 80])],
  2: [[...arc(50, 29, 18, 18, -170, 20), ...path([66, 37], [32, 80], [70, 80])]],
  3: [[...arc(50, 27, 16, 16, -160, 90), ...arc(50, 61, 18, 19, -90, 150)]],
  4: [path([50, 10], [28, 58], [74, 58]), line(60, 34, 60, 80)],
  5: [path([66, 10], [38, 10], [35, 40]), arc(49, 59, 19, 21, -140, 150)],
  6: [[...path([62, 10], [34, 56]), ...arc(50, 60, 16, 20, 180, 540)]],
  7: [path([30, 10], [70, 10], [42, 80])],
  8: [arc(50, 27, 14, 17, 90, 450), arc(50, 62, 18, 18, -90, 270)],
  9: [[...arc(50, 30, 17, 20, 0, -360), ...line(67, 30, 63, 80)]],
}

const near = (p: Point, pts: Point[], r: number) => pts.some(q => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 <= r * r)

/**
 * How well the child's drawing follows the letter. coverage: share of the letter that was
 * gone over; precision: share of the drawing that lies on the letter, so scribbling over
 * the whole box does not count.
 */
export function traceScore(letter: string, drawn: Stroke[]): { coverage: number; precision: number; passed: boolean } {
  const target = (LETTER_STROKES[letter] ?? []).flat()
  const user = drawn.flat()
  if (target.length === 0 || user.length === 0) return { coverage: 0, precision: 0, passed: false }
  const coverage = target.filter(p => near(p, user, 10)).length / target.length
  const precision = user.filter(p => near(p, target, 14)).length / user.length
  return { coverage, precision, passed: coverage >= 0.7 && precision >= 0.6 }
}

/** The single letters in a sound: 'aa' → ['a'], 'ui' → ['u', 'i']. */
export function lettersOf(sound: string): string[] {
  return [...new Set(sound.split(''))]
}
