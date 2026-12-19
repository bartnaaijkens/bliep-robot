import type { Draft, Field } from '../types'
import type { Rng } from '../rng'
import { euro } from '../money'

const euroFields = (cents: number): Field[] => [
  { answer: Math.floor(cents / 100), before: '€' },
  { answer: cents % 100, pad: true },
]

// ---------- Geld ----------

const PIECES = [1000, 500, 200, 100, 50, 20, 10, 5]

export function geldTellen(r: Rng): Draft {
  const cents = Array.from({ length: r.int(4, 6) }, () => r.pick(PIECES)).sort((a, b) => b - a)
  const total = cents.reduce((s, c) => s + c, 0)
  return {
    kind: 'number', skill: 'geld', topic: 'geld-tellen', bare: false, sep: ',',
    visual: { type: 'money', cents },
    label: `Geld tellen: ${cents.map(euro).join(' + ')}`,
    prompt: 'Hoeveel geld is dit samen?',
    fields: euroFields(total),
    hint: 'Begin met het briefje of de munt die het meest waard is. Tel de centen als laatste.',
    explanation: `${cents.map(euro).join(' + ')} = ${euro(total)}.`,
  }
}

export function wisselgeld(r: Rng): Draft {
  const pay = r.pick([500, 1000, 2000])
  const price = r.int(pay === 500 ? 11 : 25, pay / 10 - 3) * 10
  const item = r.pick(['Een boek', 'Een bal', 'Een puzzel', 'Een taart', 'Een spelletje'])
  const back = pay - price
  const toEuro = (100 - (price % 100)) % 100
  return {
    kind: 'number', skill: 'geld', topic: 'wisselgeld', bare: false, paper: true, sep: ',',
    prompt: `${item} kost ${euro(price)}. Je betaalt met ${euro(pay)}.\nHoeveel krijg je terug?`,
    fields: euroFields(back),
    hint: `Tel door vanaf ${euro(price)}, eerst naar een hele euro.`,
    explanation: toEuro
      ? `Van ${euro(price)} naar ${euro(price + toEuro)} is ${toEuro} cent.${pay - price - toEuro > 0 ? ` Dan nog ${euro(pay - price - toEuro)}.` : ''} Samen ${euro(back)}.`
      : `${euro(pay)} − ${euro(price)} = ${euro(back)}.`,
  }
}

export function geldWisselen(r: Rng): Draft {
  const coin = r.pick([10, 20, 50])
  const euros = r.int(1, coin === 50 ? 8 : 3)
  return {
    kind: 'number', skill: 'geld', topic: 'geld-wisselen', bare: false,
    prompt: `Je betaalt ${euro(euros * 100)} met alleen munten van ${coin} cent.\nHoeveel munten heb je nodig?`,
    fields: [{ answer: (euros * 100) / coin, after: 'munten' }],
    hint: `Hoeveel munten van ${coin} cent zijn samen 1 euro?`,
    explanation: `${100 / coin} munten zijn 1 euro. Voor ${euros} euro heb je er ${(euros * 100) / coin} nodig.`,
  }
}

export function prijstabel(r: Rng): Draft {
  const kind = r.int(4, 9) * 50
  const adult = kind + r.int(2, 6) * 50
  const place = r.pick(['Zwembad', 'Dierentuin', 'Museum', 'Speeltuin'])
  const n = r.int(2, 4)
  const total = adult + n * kind
  return {
    kind: 'number', skill: 'geld', topic: 'prijstabel', bare: false, paper: true, sep: ',',
    visual: { type: 'prices', rows: [{ name: `${place} kind`, cents: kind }, { name: `${place} volwassene`, cents: adult }] },
    label: `${place}: kind ${euro(kind)}, volwassene ${euro(adult)}. 1 volwassene en ${n} kinderen.`,
    prompt: `Een moeder gaat met ${n} kinderen naar binnen.\nHoeveel moet ze betalen?`,
    fields: euroFields(total),
    hint: 'Vergeet de moeder niet. Reken eerst de kinderen samen uit.',
    explanation: `${n} × ${euro(kind)} = ${euro(n * kind)}. Met de moeder erbij: ${euro(n * kind)} + ${euro(adult)} = ${euro(total)}.`,
  }
}

// ---------- Meten ----------

export function metenOmrekenen(r: Rng): Draft {
  const pickOne = r.int(1, 6)
  const make = (prompt: string, answer: number, after: string, hint: string, explanation: string): Draft => ({
    kind: 'number', skill: 'meten', topic: 'meten-omrekenen', bare: false,
    prompt, fields: [{ answer, after }], hint, explanation,
  })
  if (pickOne === 1) {
    const m = r.int(2, 9)
    return make(`Een zwembad is ${m} meter breed.\nHoeveel centimeter is dat?`, m * 100, 'cm', '1 meter is 100 centimeter.', `${m} × 100 = ${m * 100} cm.`)
  }
  if (pickOne === 2) {
    const m = r.int(1, 4), c = r.int(1, 9) * 10
    return make(`Een touw is ${m} meter en ${c} centimeter lang.\nHoeveel centimeter is dat?`, m * 100 + c, 'cm', '1 meter is 100 centimeter.', `${m * 100} + ${c} = ${m * 100 + c} cm.`)
  }
  if (pickOne === 3) {
    const m = r.int(2, 9)
    return make(`Een muur is ${m * 100} centimeter breed.\nHoeveel meter is dat?`, m, 'm', '100 centimeter is 1 meter.', `${m * 100} cm is ${m} keer 100 cm, dus ${m} meter.`)
  }
  if (pickOne === 4) {
    const k = r.int(2, 6)
    return make(`Het is ${k} kilometer naar het strand.\nHoeveel meter is dat?`, k * 1000, 'm', '1 kilometer is 1000 meter.', `${k} × 1000 = ${k * 1000} meter.`)
  }
  if (pickOne === 5) {
    const g = r.int(1, 9) * 100
    return make(`Een zak meel weegt 1 kilogram. De bakker gebruikt ${g} gram.\nHoeveel gram blijft er over?`, 1000 - g, 'gram', '1 kilogram is 1000 gram.', `1000 − ${g} = ${1000 - g} gram.`)
  }
  const n = r.pick([2, 4, 5])
  return make(`Een pak suiker weegt ${1000 / n} gram.\nHoeveel pakken zijn samen 1 kilogram?`, n, 'pakken', '1 kilogram is 1000 gram.', `${n} × ${1000 / n} = 1000 gram, en dat is 1 kilogram.`)
}

export function liniaal(r: Rng): Draft {
  const cm = r.int(3, 14)
  return {
    kind: 'number', skill: 'meten', topic: 'liniaal', bare: false,
    visual: { type: 'ruler', cm }, label: `Potlood van ${cm} cm meten`,
    prompt: 'Hoe lang is het potlood?', fields: [{ answer: cm, after: 'cm' }],
    hint: 'Het potlood begint bij 0. Bij welk getal houdt de punt op?',
    explanation: `De punt staat bij ${cm}, dus het potlood is ${cm} cm lang.`,
  }
}

export function tegels(r: Rng): Draft {
  const w = r.int(4, 9), h = r.int(3, 6)
  return {
    kind: 'number', skill: 'meten', topic: 'tegels', bare: false,
    visual: { type: 'tiles', w, h }, label: `Terras van ${w} bij ${h} tegels`,
    prompt: 'Hoeveel tegels heeft dit terras?', fields: [{ answer: w * h, after: 'tegels' }],
    hint: 'Je hoeft ze niet allemaal te tellen. Hoeveel rijen zijn er, en hoeveel tegels in een rij?',
    explanation: `${h} rijen van ${w} tegels: ${h} × ${w} = ${w * h}.`,
  }
}

export function blokken(r: Rng): Draft {
  const cols = r.int(2, 3), rows = 2
  // Back row is never lower than the front, so every stack is visible.
  const front = Array.from({ length: cols }, () => r.int(1, 2))
  const back = front.map(f => f + r.int(0, 1))
  const heights = [back, front]
  const total = [...front, ...back].reduce((a, b) => a + b, 0)
  return {
    kind: 'number', skill: 'meten', topic: 'blokken', bare: false,
    visual: { type: 'blocks', heights },
    label: `Bouwwerk van ${cols} bij ${rows} stapels, hoogtes ${back.join('-')} (achter) en ${front.join('-')} (voor)`,
    prompt: 'Uit hoeveel blokken bestaat dit bouwwerk?', fields: [{ answer: total, after: 'blokken' }],
    hint: 'Tel per stapel. Denk ook aan de blokken die je niet ziet, omdat er iets op of voor staat.',
    explanation: `Achter staan ${back.join(' + ')} blokken en voor ${front.join(' + ')}. Samen ${total}.`,
  }
}

// ---------- Getalbegrip ----------

export function getallenlijn(r: Rng): Draft {
  const step = r.pick([10, 25, 50, 100])
  const from = step === 100 ? 0 : r.int(0, Math.floor((1000 - step * 10) / 100)) * 100
  const n = r.pick([1, 2, 3, 4, 6, 7, 8, 9])
  const arrow = from + n * step
  return {
    kind: 'number', skill: 'getalbegrip', topic: 'getallenlijn', bare: true,
    visual: { type: 'numberline', from, to: from + step * 10, step, arrow },
    label: `Getallenlijn van ${from} tot ${from + step * 10}, pijl bij ${arrow}`,
    prompt: 'Welk getal hoort bij de pijl?', fields: [{ answer: arrow }],
    hint: `Er zijn 10 stukjes tussen ${from} en ${from + step * 10}. Hoe groot is één stukje?`,
    explanation: `Elk stukje is ${step}. De pijl staat bij het ${n}e streepje: ${from} + ${n} × ${step} = ${arrow}.`,
  }
}

export function plaatswaarde(r: Rng): Draft {
  const d = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
  const n = d[0] * 100 + d[1] * 10 + d[2]
  if (r.next() < 0.5) {
    const i = r.int(0, 1)
    const value = d[i] * [100, 10][i]
    return {
      kind: 'number', skill: 'getalbegrip', topic: 'plaatswaarde', bare: true,
      prompt: `Kijk naar het getal ${n}.\nHoeveel is de ${d[i]} waard?`, fields: [{ answer: value }],
      hint: 'Op de eerste plek staan de honderdtallen, dan de tientallen en dan de eenheden.',
      explanation: `${n} = ${d[0] * 100} + ${d[1] * 10} + ${d[2]}. De ${d[i]} is ${value} waard.`,
    }
  }
  return {
    kind: 'number', skill: 'getalbegrip', topic: 'plaatswaarde', bare: true,
    prompt: `${n} = ${d[0] * 100} + ${d[1] * 10} + ?`, fields: [{ answer: d[2] }],
    hint: 'Splits het getal in honderdtallen, tientallen en eenheden.',
    explanation: `${n} = ${d[0] * 100} + ${d[1] * 10} + ${d[2]}.`,
  }
}

export function sprongen(r: Rng): Draft {
  const step = r.pick([2, 5, 10, 25, 50])
  const down = r.next() < 0.4
  const start = step === 2 || step === 10 ? r.int(180, 800) : r.int(8, 30) * 25
  const seq = [0, 1, 2, 3].map(i => start + (down ? -1 : 1) * i * step)
  return {
    kind: 'number', skill: 'getalbegrip', topic: 'sprongen', bare: true,
    prompt: `Welk getal komt er nu?\n${seq.slice(0, 3).join('  ·  ')}  ·  ?`, fields: [{ answer: seq[3] }],
    hint: 'Hoe groot is de sprong? Wordt het getal groter of kleiner?',
    explanation: `Er ${down ? 'gaat' : 'komt'} steeds ${step} ${down ? 'af' : 'bij'}: ${seq[2]} ${down ? '−' : '+'} ${step} = ${seq[3]}.`,
  }
}

export function meerMinder(r: Rng): Draft {
  const step = r.pick([1, 10, 100])
  const more = r.next() < 0.5
  const near = r.int(3, 8) * 100
  const n = more ? near - r.int(1, step === 100 ? 60 : step) : near + r.int(0, step === 100 ? 60 : step - 1)
  return {
    kind: 'number', skill: 'getalbegrip', topic: 'meer-minder', bare: true,
    prompt: `Welk getal is ${step} ${more ? 'meer' : 'minder'} dan ${n}?`,
    fields: [{ answer: more ? n + step : n - step }],
    hint: more ? 'Meer betekent: erbij.' : 'Minder betekent: eraf.',
    explanation: `${n} ${more ? '+' : '−'} ${step} = ${more ? n + step : n - step}.`,
  }
}

export function ordenen(r: Rng): Draft {
  const [a, b, c] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
  const all = r.shuffle([...new Set([a * 100 + b * 10 + c, a * 100 + c * 10 + b, b * 100 + a * 10 + c, c * 100 + b * 10 + a])])
  const big = r.next() < 0.5
  const answer = big ? Math.max(...all) : Math.min(...all)
  return {
    kind: 'number', skill: 'getalbegrip', topic: 'ordenen', bare: true,
    prompt: `Wat is het ${big ? 'grootste' : 'kleinste'} getal?\n${all.join('  ·  ')}`,
    fields: [{ answer }],
    hint: 'Kijk eerst naar de honderdtallen. Zijn die gelijk? Kijk dan naar de tientallen.',
    explanation: `Op volgorde: ${[...all].sort((x, y) => x - y).join(', ')}. Het ${big ? 'grootste' : 'kleinste'} is ${answer}.`,
  }
}

// ---------- Kalender ----------

const MONTHS: [string, number][] = [
  ['januari', 31], ['februari', 28], ['maart', 31], ['april', 30], ['mei', 31], ['juni', 30],
  ['juli', 31], ['augustus', 31], ['september', 30], ['oktober', 31], ['november', 30], ['december', 31],
]
const WEEKDAYS = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag']

export function kalender(r: Rng): Draft {
  const kind = r.int(1, 4)
  const mi = r.int(0, 10)
  const [month, days] = MONTHS[mi]
  if (kind === 1) {
    const first = r.int(0, 6), date = r.int(4, days), wd = (first + date - 1) % 7
    const options = r.shuffle([0, 1, 2, 6].map(o => WEEKDAYS[(wd + o) % 7]))
    return {
      kind: 'choice', skill: 'kalender', topic: 'kalender', bare: false,
      visual: { type: 'calendar', month, days, firstWeekday: first },
      label: `Kalender ${month}: welke dag is ${date} ${month}?`,
      prompt: `Welke dag is het op ${date} ${month}?`,
      options, correct: options.indexOf(WEEKDAYS[wd]),
      hint: 'Zoek de datum op. Kijk dan bovenaan in dezelfde kolom.',
      explanation: `${date} ${month} staat onder ${WEEKDAYS[wd]}.`,
    }
  }
  if (kind === 2) {
    const weeks = r.int(2, 9), extra = r.int(0, 4)
    return {
      kind: 'number', skill: 'kalender', topic: 'kalender', bare: false,
      prompt: extra ? `De vakantie duurt ${weeks} weken en ${extra} ${extra === 1 ? 'dag' : 'dagen'}.\nHoeveel dagen zijn dat?` : `De vakantie duurt ${weeks} weken.\nHoeveel dagen zijn dat?`,
      fields: [{ answer: weeks * 7 + extra, after: 'dagen' }],
      hint: 'Een week heeft 7 dagen.',
      explanation: `${weeks} × 7 = ${weeks * 7}${extra ? `, en ${weeks * 7} + ${extra} = ${weeks * 7 + extra}` : ''}.`,
    }
  }
  const jump = r.pick([7, 10, 14])
  if (kind === 3) {
    const date = r.int(days - jump + 1, days - 1)
    const [next] = MONTHS[mi + 1]
    const left = days - date
    return {
      kind: 'number', skill: 'kalender', topic: 'kalender', bare: false, paper: true,
      prompt: `${month[0].toUpperCase()}${month.slice(1)} heeft ${days} dagen. Vandaag is het ${date} ${month}.\nWelke datum is het over ${jump} dagen?`,
      fields: [{ answer: jump - left, after: next }],
      hint: `Tel eerst door tot ${days} ${month}. Hoeveel dagen heb je dan nog over?`,
      explanation: `Tot ${days} ${month} is het ${left} ${left === 1 ? 'dag' : 'dagen'}. Dan nog ${jump - left}: ${jump - left} ${next}.`,
    }
  }
  const [next] = MONTHS[mi + 1]
  const date = r.int(1, jump - 1)
  return {
    kind: 'number', skill: 'kalender', topic: 'kalender', bare: false, paper: true,
    prompt: `${month[0].toUpperCase()}${month.slice(1)} heeft ${days} dagen. Vandaag is het ${date} ${next}.\nWelke datum was het ${jump} dagen geleden?`,
    fields: [{ answer: days - (jump - date), after: month }],
    hint: `Tel eerst terug naar ${days} ${month}. Dat is ${date} ${date === 1 ? 'dag' : 'dagen'} terug.`,
    explanation: `${date} ${date === 1 ? 'dag' : 'dagen'} terug is ${days} ${month}. Dan nog ${jump - date} terug: ${days - (jump - date)} ${month}.`,
  }
}
