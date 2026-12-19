import type { Draft, Visual } from '../types'
import type { Rng } from '../rng'
import { dayPart, digital, durationWords, timeWords } from '../time'

const hintRead = 'Kijk eerst naar de kleine wijzer: bij welk uur staat hij? Kijk dan pas naar de grote wijzer voor de minuten.'

function explain(h: number, m: number): string {
  const words = timeWords(h, m)
  if (m === 0) return `De grote wijzer staat op de 12 en de kleine op de ${((h + 11) % 12) + 1}. Het is ${words}.`
  if (m === 30) return `De grote wijzer staat op de 6. De kleine staat midden tussen twee uren. Het is ${words}.`
  return `De grote wijzer staat op de ${m / 5}: dat zijn ${m} minuten. Het is ${words}.`
}

/** Wrong answers children really give: hour off by one, over/voor swapped, hands swapped. */
function distractors(r: Rng, h: number, m: number): string[] {
  const right = timeWords(h, m)
  const swapped = timeWords(m / 5 || 12, (h % 12) * 5)
  const near = [timeWords(h + 11, m), timeWords(h + 1, m), timeWords(h, (60 - m) % 60), swapped, timeWords(h, (m + 30) % 60)]
  const unique = [...new Set(near)].filter(t => t !== right)
  return r.shuffle(unique).slice(0, 3)
}

function choice(r: Rng, topic: string, h: number, m: number, visual: Visual): Draft {
  const right = timeWords(h, m)
  const options = r.shuffle([right, ...distractors(r, h, m)])
  const isDigital = visual.type === 'digital'
  return {
    kind: 'choice', skill: 'klok', topic, visual,
    prompt: 'Hoe laat is het?',
    label: isDigital ? `Digitale klok: ${digital(visual.h, visual.m)}` : `Klok op ${right}`,
    options, correct: options.indexOf(right),
    hint: isDigital ? 'Vóór de dubbele punt staan de uren. Erachter staan de minuten.' : hintRead,
    explanation: isDigital
      ? `${digital(visual.h, visual.m)} betekent ${m} minuten na ${((h + 11) % 12) + 1} uur. Dat noem je ${right}.`
      : explain(h, m),
  }
}

function set(topic: string, h: number, m: number): Draft {
  return {
    kind: 'clock', skill: 'klok', topic, h: h % 12, m,
    prompt: `Zet de klok op ${timeWords(h, m)}.`,
    hint: 'Zet eerst de grote wijzer goed. Kijk dan waar de kleine wijzer moet staan.',
    explanation: explain(h, m),
  }
}

function toDigital(topic: string, h: number, m: number): Draft {
  return {
    kind: 'number', skill: 'klok', topic, sep: ':',
    visual: { type: 'clock', h: h % 12, m },
    label: `Klok op ${timeWords(h, m)} digitaal schrijven`,
    prompt: 'Schrijf deze tijd digitaal.',
    fields: [{ answer: h, alt: [(h + 12) % 24], pad: true }, { answer: m, pad: true }],
    hint: m >= 30 ? 'Let op: het volgende uur is nog niet begonnen. Welk uur is al geweest?' : hintRead,
    explanation: `${explain(h, m)} Digitaal is dat ${digital(h, m)}.`,
  }
}

function setFromDigital(topic: string, h: number, m: number): Draft {
  return {
    kind: 'clock', skill: 'klok', topic, h: h % 12, m,
    visual: { type: 'digital', h, m },
    label: `Klok zetten op ${digital(h, m)}`,
    prompt: 'Zet de wijzers op deze tijd.',
    hint: h > 12 ? `Na 12 uur 's middags tel je door. Haal er 12 af: ${h} − 12 = ${h - 12}.` : 'Eerst staan de uren er, daarna de minuten.',
    explanation: `${digital(h, m)} is ${timeWords(h, m)}. ${explain(h, m)}`,
  }
}

export function klokHeelHalfKwart(r: Rng): Draft {
  const h = r.int(1, 12), m = r.pick([0, 15, 30, 30, 45])
  return r.next() < 0.5
    ? choice(r, 'klok-heel-half-kwart', h, m, { type: 'clock', h: h % 12, m })
    : set('klok-heel-half-kwart', h, m)
}

export function klokVijfTien(r: Rng): Draft {
  const h = r.int(1, 12), m = r.pick([5, 10, 50, 55])
  return r.next() < 0.5
    ? choice(r, 'klok-vijf-tien', h, m, { type: 'clock', h: h % 12, m })
    : set('klok-vijf-tien', h, m)
}

/** 5 and 10 before/after half: the hardest part of the clock at this level. */
export function klokRondHalf(r: Rng): Draft {
  const h = r.int(1, 12), m = r.pick([20, 25, 35, 40])
  return r.next() < 0.5
    ? choice(r, 'klok-rond-half', h, m, { type: 'clock', h: h % 12, m })
    : set('klok-rond-half', h, m)
}

export function klokDigitaal(r: Rng): Draft {
  const h = r.int(1, 12), m = r.pick([0, 5, 10, 15, 30, 30, 45, 50, 55])
  const kind = r.int(1, 3)
  if (kind === 1) return toDigital('klok-digitaal', h, m)
  if (kind === 2) return setFromDigital('klok-digitaal', h, m)
  return choice(r, 'klok-digitaal', h, m, { type: 'digital', h, m })
}

export function klokMiddag(r: Rng): Draft {
  const h = r.int(13, 22), m = r.pick([0, 10, 15, 30, 45, 50])
  if (r.next() < 0.5) return setFromDigital('klok-middag', h, m)
  return {
    kind: 'number', skill: 'klok', topic: 'klok-middag', sep: ':',
    prompt: `Het is ${timeWords(h, m)} ${dayPart(h)}.\nWat staat er op de digitale klok?`,
    fields: [{ answer: h, pad: true }, { answer: m, pad: true }],
    hint: `Na 12 uur tel je door: 1 uur 's middags is 13:00.`,
    explanation: `In de ochtend is het dan ${digital(h - 12, m)}. Na de ochtend tel je er 12 uur bij op: ${digital(h, m)}.`,
  }
}

function durationFields(minutes: number) {
  return [
    { answer: Math.floor(minutes / 60), after: 'uur en' },
    { answer: minutes % 60, after: 'minuten' },
  ]
}

function bridge(h1: number, m1: number, h2: number, m2: number): string {
  const total = h2 * 60 + m2 - h1 * 60 - m1
  if (m1 === 0) return `Van ${digital(h1, m1)} tot ${digital(h2, m2)} is ${durationWords(total)}.`
  const first = 60 - m1
  const rest = total - first
  if (rest <= 0) return `Van ${digital(h1, m1)} tot ${digital(h2, m2)} is ${durationWords(total)}.`
  return `Van ${digital(h1, m1)} tot ${digital(h1 + 1, 0)} is ${first} minuten. Dan nog ${durationWords(rest)}. Samen ${durationWords(total)}.`
}

const ACTIVITIES = [
  ['De film', 'de film'], ['De zwemles', 'de zwemles'], ['Het feest', 'het feest'],
  ['De wedstrijd', 'de wedstrijd'], ['De voorstelling', 'de voorstelling'],
] as const

export function tijdsduur(r: Rng): Draft {
  const h = r.int(8, 18), m = r.pick([0, 15, 30, 45])
  const dur = r.pick([30, 45, 60, 75, 90, 105, 120])
  const end = h * 60 + m + dur
  const h2 = Math.floor(end / 60), m2 = end % 60
  const [subject, noun] = r.pick(ACTIVITIES)
  if (r.next() < 0.5) {
    const words = dur === 90 ? 'anderhalf uur' : dur === 30 ? 'een half uur' : dur === 45 ? 'drie kwartier' : durationWords(dur)
    return {
      kind: 'number', skill: 'tijdsduur', topic: 'tijdsduur', bare: false, sep: ':',
      prompt: `${subject} begint om ${digital(h, m)} en duurt ${words}.\nHoe laat eindigt ${noun}?`,
      fields: [{ answer: h2, alt: h2 > 12 ? [h2 - 12] : undefined, pad: true }, { answer: m2, pad: true }],
      hint: 'Spring eerst naar het volgende hele uur. Hoeveel tijd heb je dan nog over?',
      explanation: `Begin bij ${digital(h, m)} en tel er ${words} bij. Dan is het ${digital(h2, m2)}.`,
    }
  }
  return duration(r, 'tijdsduur', h * 60 + m, end)
}

function duration(r: Rng, topic: string, start: number, end: number): Draft {
  const [subject, noun] = r.pick(ACTIVITIES)
  const h1 = Math.floor(start / 60), m1 = start % 60, h2 = Math.floor(end / 60), m2 = end % 60
  return {
    kind: 'number', skill: 'tijdsduur', topic, bare: false, paper: true,
    prompt: `${subject} begint om ${digital(h1, m1)} en eindigt om ${digital(h2, m2)}.\nHoelang duurt ${noun}?`,
    fields: durationFields(end - start),
    hint: `Spring eerst van ${digital(h1, m1)} naar een heel uur. Tel daarna verder.`,
    explanation: bridge(h1, m1, h2, m2),
  }
}

/** Like the teacher's example: from 12.30 to 15.00. */
export function tijdsduurLastig(r: Rng): Draft {
  const start = r.int(9, 17) * 60 + r.pick([10, 20, 30, 40, 45, 50])
  const dur = r.pick([80, 90, 100, 110, 130, 150, 160, 165])
  const kind = r.int(1, 3)
  if (kind === 1) {
    const h = r.int(1, 11), m = r.pick([10, 15, 20, 25, 30, 35, 40, 45])
    return {
      kind: 'number', skill: 'tijdsduur', topic: 'tijdsduur-lastig', bare: false,
      prompt: `Het is ${timeWords(h, m)}.\nHoeveel minuten duurt het nog tot ${timeWords(h + 1, 0)}?`,
      fields: [{ answer: 60 - m, after: 'minuten' }],
      hint: 'Denk aan de klok. Tel met sprongen van 5 naar de 12.',
      explanation: `${timeWords(h, m)} is ${m} minuten over ${h}. Tot het hele uur is het 60 − ${m} = ${60 - m} minuten.`,
    }
  }
  return duration(r, 'tijdsduur-lastig', start, start + dur)
}
