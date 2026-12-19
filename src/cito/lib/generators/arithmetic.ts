import { jumpText, makeJumps, signed } from '../jumps'
import type { Draft, Jumps } from '../types'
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

function jumpHint(j: Jumps): string {
  const [first] = j.steps
  if (j.steps.length === 1) return `Je kunt dit in één sprong doen: ${signed(first)}.`
  return `Maak sprongen op de getallenlijn. De eerste is ${j.start} ${first < 0 ? '−' : '+'} ${Math.abs(first)} = ${j.start + first}.`
}

/** One step beyond the tables: 4 × 30, 3 × 15, 120 : 4, 48 : 3. */
export function keerGroot(r: Rng): Draft {
  const a = r.int(2, 6)
  const round = r.next() < 0.5
  const b = round ? r.int(2, 6) * 10 : r.int(11, 16)
  const n = a * b
  const base = { kind: 'number', skill: 'keerdelen', topic: 'keer-groot', bare: true } as const
  if (r.next() < 0.6) return {
    ...base, prompt: `${a} × ${b} =`, fields: [{ answer: n }],
    hint: round ? `Reken eerst ${a} × ${b / 10}. Maak het dan 10 keer zo groot.` : `Splits ${b} in 10 en ${b - 10}. Reken eerst ${a} × 10.`,
    explanation: round ? `${a} × ${b / 10} = ${n / 10}, dus ${a} × ${b} = ${n}.` : `${a} × 10 = ${a * 10} en ${a} × ${b - 10} = ${a * (b - 10)}. Samen is dat ${n}.`,
  }
  return {
    ...base, prompt: `${n} : ${a} =`, fields: [{ answer: b }],
    hint: round ? `Reken eerst ${n / 10} : ${a}. Maak het dan 10 keer zo groot.` : `Haal er eerst 10 × ${a} = ${a * 10} af. Hoeveel keer past ${a} in de rest?`,
    explanation: round ? `${n / 10} : ${a} = ${b / 10}, dus ${n} : ${a} = ${b}.` : `10 × ${a} = ${a * 10}. Dan is er nog ${n - a * 10}, en dat is ${b - 10} × ${a}. 10 + ${b - 10} = ${b}.`,
  }
}

/*
 * Bare plus and minus sums mix easy, medium and hard. In the Cito M5 test most
 * questions are answered correctly by 40 to 90% of the children, 66 to 69% on
 * average, so a session should not consist of hard sums only.
 */

export function plusKaal(r: Rng): Draft {
  let a: number, b: number
  const level = r.next()
  if (level < 0.25) {
    a = r.int(12, 60) * 10
    b = r.int(11, 35) * 10
  } else if (level < 0.5) {
    // Friendly numbers that make a round hundred, such as 325 + 275.
    const total = r.int(4, 10) * 100
    a = r.int(5, total / 25 - 5) * 25
    b = total - a
    if (a % 100 === 0) { a += 25; b -= 25 }
  } else {
    a = r.int(115, 640)
    b = r.int(105, 990 - a > 340 ? 340 : 990 - a)
  }
  const jumps = makeJumps(a, b, 1)
  return {
    kind: 'number', skill: 'plusmin', topic: 'plus-kaal', bare: true, paper: true,
    prompt: `${a} + ${b} =`,
    fields: [{ answer: a + b }],
    hint: jumpHint(jumps),
    explanation: `${jumpText(jumps)}.`,
    jumps,
  }
}

export function minKaal(r: Rng): Draft {
  let a: number, b: number
  const level = r.next()
  if (level < 0.25) {
    a = r.int(35, 98) * 10
    b = r.int(11, a / 10 - 12) * 10
  } else if (level < 0.45) {
    // From a round hundred: 800 − 201, 600 − 250.
    a = r.int(4, 10) * 100
    b = r.int(1, a / 100 - 2) * 100 + (r.next() < 0.5 ? r.int(1, 9) : r.int(1, 9) * 10)
  } else if (level < 0.8) {
    // At most one of the tens and ones has to be borrowed.
    do {
      a = r.int(350, 990)
      b = r.int(105, a - 110)
    } while (a % 10 < b % 10 && a % 100 < b % 100)
  } else {
    a = r.int(350, 990)
    b = r.int(105, a - 110)
  }
  const jumps = makeJumps(a, b, -1)
  return {
    kind: 'number', skill: 'plusmin', topic: 'min-kaal', bare: true, paper: true,
    prompt: `${a} − ${b} =`,
    fields: [{ answer: a - b }],
    hint: jumpHint(jumps),
    explanation: `${jumpText(jumps)}.`,
    jumps,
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
      jumps: { start: b, steps: [round, -d], shown: 0 },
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
      jumps: { start: a, steps: [-round, d], shown: 0 },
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
    jumps: { start: round - down, steps: [down, up], shown: 0, find: 'steps' },
  }
}
