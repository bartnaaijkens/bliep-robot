import type { Draft } from '../types'
import type { Rng } from '../rng'

function table(r: Rng, tables: number[], topic: string): Draft {
  const a = r.pick(tables)
  const b = r.int(2, 10)
  const flip = r.next() < 0.3
  const hint = b > 5
    ? `Begin met 5 × ${a} = ${5 * a}. Tel er dan nog ${b - 5} keer ${a} bij.`
    : `${b} × ${a} is hetzelfde als ${Array(b).fill(a).join(' + ')}.`
  return {
    kind: 'number', skill: 'keerdelen', topic, bare: true,
    prompt: flip ? `${a} × ${b} =` : `${b} × ${a} =`,
    fields: [{ answer: a * b }],
    hint,
    explanation: `${b} × ${a} = ${a * b}.`,
  }
}

export const tafelMakkelijk = (r: Rng) => table(r, [2, 3, 4, 5, 10], 'tafel-makkelijk')
export const tafelMoeilijk = (r: Rng) => table(r, [6, 7, 8, 9], 'tafel-moeilijk')

export function delenKaal(r: Rng): Draft {
  const a = r.int(2, 9)
  const b = r.int(3, 10)
  return {
    kind: 'number', skill: 'keerdelen', topic: 'delen-kaal', bare: true,
    prompt: `${a * b} : ${a} =`,
    fields: [{ answer: b }],
    hint: `Draai de som om: hoeveel keer ${a} is ${a * b}?`,
    explanation: `${b} × ${a} = ${a * b}, dus ${a * b} : ${a} = ${b}.`,
  }
}

/** Splits b into hundreds, tens and ones and describes the steps. */
function steps(a: number, b: number, sign: 1 | -1): string {
  const parts = [Math.floor(b / 100) * 100, Math.floor((b % 100) / 10) * 10, b % 10].filter(Boolean)
  const op = sign === 1 ? '+' : '−'
  let cur = a
  return parts.map(p => {
    const from = cur
    cur += sign * p
    return `${from} ${op} ${p} = ${cur}`
  }).join(', ')
}

export function plusKaal(r: Rng): Draft {
  let a: number, b: number
  if (r.next() < 0.35) {
    // Friendly numbers that make a round hundred, such as 325 + 275.
    const total = r.int(4, 10) * 100
    a = r.int(5, total / 25 - 5) * 25
    b = total - a
    if (a % 100 === 0) { a += 25; b -= 25 }
  } else {
    a = r.int(115, 640)
    b = r.int(105, 990 - a > 340 ? 340 : 990 - a)
  }
  return {
    kind: 'number', skill: 'plusmin', topic: 'plus-kaal', bare: true, paper: true,
    prompt: `${a} + ${b} =`,
    fields: [{ answer: a + b }],
    hint: `Splits ${b}. Doe er eerst de honderdtallen bij: ${a} + ${Math.floor(b / 100) * 100} = ${a + Math.floor(b / 100) * 100}.`,
    explanation: `${steps(a, b, 1)}.`,
  }
}

export function minKaal(r: Rng): Draft {
  let a: number, b: number
  if (r.next() < 0.45) {
    a = r.int(4, 10) * 100
    b = r.int(101, a - 110)
  } else {
    a = r.int(350, 990)
    b = r.int(105, a - 110)
  }
  return {
    kind: 'number', skill: 'plusmin', topic: 'min-kaal', bare: true, paper: true,
    prompt: `${a} − ${b} =`,
    fields: [{ answer: a - b }],
    hint: `Haal er eerst de honderdtallen af: ${a} − ${Math.floor(b / 100) * 100} = ${a - Math.floor(b / 100) * 100}.`,
    explanation: `${steps(a, b, -1)}.`,
  }
}

/** Sums where a smart strategy helps: 399 + 250, 502 − 498. */
export function plusminHandig(r: Rng): Draft {
  const kind = r.int(1, 3)
  if (kind === 1) {
    const round = r.int(1, 5) * 100
    const d = r.int(1, 2)
    const b = r.int(12, 45) * 10
    return {
      kind: 'number', skill: 'plusmin', topic: 'plusmin-handig', bare: true,
      prompt: `${b} + ${round - d} =`,
      fields: [{ answer: b + round - d }],
      hint: `${round - d} is bijna ${round}. Reken eerst ${b} + ${round}.`,
      explanation: `${b} + ${round} = ${b + round}. Dat is ${d} te veel, dus ${b + round - d}.`,
    }
  }
  if (kind === 2) {
    const round = r.int(2, 5) * 100
    const d = r.int(1, 2)
    const a = round + r.int(12, 48) * 10
    return {
      kind: 'number', skill: 'plusmin', topic: 'plusmin-handig', bare: true,
      prompt: `${a} − ${round - d} =`,
      fields: [{ answer: a - round + d }],
      hint: `${round - d} is bijna ${round}. Reken eerst ${a} − ${round}.`,
      explanation: `${a} − ${round} = ${a - round}. Je haalde er ${d} te veel af, dus ${a - round + d}.`,
    }
  }
  const round = r.int(3, 9) * 100
  const up = r.int(1, 6)
  const down = r.int(1, 6)
  return {
    kind: 'number', skill: 'plusmin', topic: 'plusmin-handig', bare: true,
    prompt: `${round + up} − ${round - down} =`,
    fields: [{ answer: up + down }],
    hint: `De getallen liggen dicht bij elkaar. Tel door van ${round - down} naar ${round + up}.`,
    explanation: `Van ${round - down} naar ${round} is ${down}, en dan nog ${up}. Samen ${up + down}.`,
  }
}
