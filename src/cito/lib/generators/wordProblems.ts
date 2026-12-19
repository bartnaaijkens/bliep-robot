import { makeJumps } from '../jumps'
import type { Draft, Jumps, Skill } from '../types'
import type { Rng } from '../rng'

interface Story { prompt: string; answer: number; after?: string; hint: string; explanation: string; jumps?: Jumps }

function build(topic: string, s: Story, skill: Skill = 'redactie'): Draft {
  return {
    kind: 'number', skill, topic, bare: false, paper: true,
    prompt: s.prompt, fields: [{ answer: s.answer, after: s.after }],
    hint: s.hint, explanation: s.explanation, jumps: s.jumps,
  }
}

const NAMES = ['Noor', 'Sem', 'Yara', 'Daan', 'Lina', 'Milan', 'Fenna', 'Adam', 'Saar', 'Omar'] as const

const PLUSMIN: ((r: Rng) => Story)[] = [
  r => {
    const a = r.int(120, 480), b = r.int(110, 390)
    return {
      prompt: `Op zaterdag komen er ${a} mensen naar het museum. Op zondag komen er ${b}.\nHoeveel mensen komen er in het weekend?`,
      answer: a + b, hint: 'Je wilt weten hoeveel het samen is. Is dat plus of min?',
      explanation: `Samen betekent plus: ${a} + ${b} = ${a + b}.`, jumps: makeJumps(a, b, 1),
    }
  },
  r => {
    const a = r.int(300, 900), b = r.int(105, a - 105)
    return {
      prompt: `Een boek heeft ${a} bladzijden. ${r.pick(NAMES)} is op bladzijde ${b}.\nHoeveel bladzijden moeten er nog?`,
      answer: a - b, hint: `Hoeveel moet er nog bij ${b} om bij ${a} te komen?`,
      explanation: `${a} − ${b} = ${a - b}.`, jumps: makeJumps(a, b, -1),
    }
  },
  r => {
    const a = r.int(250, 600), d = r.int(35, 240)
    return {
      prompt: `De rode raket vliegt ${a} km. De blauwe raket vliegt ${a + d} km.\nHoeveel km vliegt de blauwe raket verder?`,
      answer: d, after: 'km', hint: 'Je zoekt het verschil tussen de twee getallen.',
      explanation: `Het verschil is ${a + d} − ${a} = ${d}.`, jumps: makeJumps(a + d, a, -1),
    }
  },
  r => {
    const a = r.int(200, 500), b = r.int(110, 300)
    return {
      prompt: `De bakker heeft al ${a} broodjes verkocht. Er liggen er nog ${b}.\nHoeveel broodjes waren er eerst?`,
      answer: a + b, hint: 'Denk terug: de verkochte broodjes lagen er eerst ook nog.',
      explanation: `Eerst waren ze er allemaal nog: ${a} + ${b} = ${a + b}.`, jumps: makeJumps(a, b, 1),
    }
  },
  r => {
    const a = r.int(400, 900), b = r.int(110, 280)
    return {
      prompt: `In de sporthal passen ${a} mensen. Er zijn nog ${b} plaatsen vrij.\nHoeveel mensen zitten er al?`,
      answer: a - b, hint: 'Alle plaatsen, min de plaatsen die leeg zijn.',
      explanation: `${a} − ${b} = ${a - b}.`, jumps: makeJumps(a, b, -1),
    }
  },
  r => {
    const name = r.pick(NAMES), a = r.int(130, 420), b = r.int(25, 95)
    return {
      prompt: `${name} heeft ${a} knikkers. Een vriend heeft er ${b} meer.\nHoeveel knikkers heeft de vriend?`,
      answer: a + b, hint: 'De vriend heeft er méér. Wordt het getal groter of kleiner?',
      explanation: `${a} + ${b} = ${a + b}.`, jumps: makeJumps(a, b, 1),
    }
  },
]

const KEERDELEN: ((r: Rng) => Story)[] = [
  r => {
    const a = r.int(3, 9), b = r.int(4, 9)
    return {
      prompt: `In een doos zitten ${b} eieren. De kok koopt ${a} dozen.\nHoeveel eieren zijn dat?`,
      answer: a * b, hint: `Het is ${a} keer ${b}.`, explanation: `${a} × ${b} = ${a * b}.`,
    }
  },
  r => {
    const a = r.int(3, 9), b = r.int(4, 10)
    return {
      prompt: `${a * b} kinderen gaan zitten op ${a} banken. Op elke bank zitten er evenveel.\nHoeveel kinderen zitten er op één bank?`,
      answer: b, hint: 'Eerlijk verdelen is een deelsom.', explanation: `${a * b} : ${a} = ${b}, want ${a} × ${b} = ${a * b}.`,
    }
  },
  r => {
    const a = r.int(4, 9), b = r.int(5, 9)
    return {
      prompt: `${r.pick(NAMES)} plakt ${a * b} stickers in een boek. Op elke bladzijde passen er ${a}.\nHoeveel bladzijden worden er vol?`,
      answer: b, hint: `Hoeveel keer past ${a} in ${a * b}?`, explanation: `${a * b} : ${a} = ${b}.`,
    }
  },
  r => {
    const rows = r.int(4, 9), b = r.int(6, 10)
    return {
      prompt: `In de zaal staan ${rows} rijen met elk ${b} stoelen.\nHoeveel stoelen staan er in de zaal?`,
      answer: rows * b, hint: 'Teken de rijen op je kladblaadje.', explanation: `${rows} × ${b} = ${rows * b}.`,
    }
  },
  r => {
    const a = r.int(3, 8), b = r.pick([20, 30, 40, 50])
    return {
      prompt: `Een astronaut traint elke dag ${b} minuten.\nHoeveel minuten traint de astronaut in ${a} dagen?`,
      answer: a * b, after: 'minuten', hint: `Reken eerst ${a} × ${b / 10}. Maak het dan 10 keer zo groot.`,
      explanation: `${a} × ${b / 10} = ${a * b / 10}, dus ${a} × ${b} = ${a * b}.`,
    }
  },
]

const HELFT: ((r: Rng) => Story)[] = [
  r => {
    const half = r.int(21, 49)
    return {
      prompt: `Een boek heeft ${half * 2} bladzijden. ${r.pick(NAMES)} heeft de helft gelezen.\nHoeveel bladzijden zijn dat?`,
      answer: half, hint: 'De helft is hetzelfde als delen door 2.', explanation: `${half * 2} : 2 = ${half}.`,
    }
  },
  r => {
    const a = r.int(26, 85)
    return {
      prompt: `In de kleine zak zitten ${a} ballonnen. In de grote zak zitten er twee keer zoveel.\nHoeveel ballonnen zitten er in de grote zak?`,
      answer: a * 2, hint: `Reken ${a} + ${a}.`, explanation: `2 × ${a} = ${a * 2}.`,
    }
  },
]

const AFRONDEN: ((r: Rng) => Story)[] = [
  r => {
    const per = r.int(3, 4), full = r.int(4, 8), rest = r.int(1, per - 1), n = per * full + rest
    return {
      prompt: `${n} kinderen gaan met de auto op reis. In elke auto passen ${per} kinderen.\nHoeveel auto's zijn er nodig?`,
      answer: full + 1, hint: 'Niemand mag achterblijven. Wat doe je met de kinderen die overblijven?',
      explanation: `In ${full} auto's passen ${per * full} kinderen. Er ${rest === 1 ? 'blijft' : 'blijven'} er ${rest} over, dus er is nog een auto nodig: ${full + 1}.`,
    }
  },
  r => {
    const per = r.int(4, 8), full = r.int(4, 8), rest = r.int(1, per - 1), n = per * full + rest
    return {
      prompt: `De bakker heeft ${n} koekjes. Er gaan ${per} koekjes in een zakje.\nHoeveel zakjes kan de bakker helemaal vullen?`,
      answer: full, hint: 'Een zakje dat niet vol is, telt niet mee.',
      explanation: `${full} × ${per} = ${per * full}. Er ${rest === 1 ? 'blijft' : 'blijven'} er ${rest} over. Dat is te weinig voor nog een vol zakje.`,
    }
  },
]

const TWEESTAP: ((r: Rng) => Story)[] = [
  r => {
    const a = r.int(3, 6), b = r.int(4, 9), c = r.int(3, 12)
    return {
      prompt: `${r.pick(NAMES)} koopt ${a} pakjes met ${b} kaarten. Thuis liggen al ${c} kaarten.\nHoeveel kaarten zijn het samen?`,
      answer: a * b + c, hint: 'Reken eerst uit hoeveel kaarten er in de pakjes zitten.',
      explanation: `${a} × ${b} = ${a * b}. Daar komen er ${c} bij: ${a * b + c}.`,
    }
  },
  r => {
    const price = r.int(3, 8), n = r.int(2, 5)
    return {
      prompt: `Een kaartje kost € ${price}. Vader koopt ${n} kaartjes en betaalt met € 50.\nHoeveel euro krijgt hij terug?`,
      answer: 50 - price * n, after: 'euro', hint: 'Reken eerst uit wat alle kaartjes samen kosten.',
      explanation: `${n} × ${price} = ${price * n}. En 50 − ${price * n} = ${50 - price * n}.`,
    }
  },
  r => {
    const groups = r.int(3, 8), each = r.int(3, 9), left = r.int(4, 15), total = groups * each + left
    return {
      prompt: `Er zijn ${total} appels. ${left} appels zijn rot. De rest gaat in ${groups} manden, in elke mand evenveel.\nHoeveel appels komen er in één mand?`,
      answer: each, hint: 'Haal eerst de rotte appels eraf. Daarna ga je verdelen.',
      explanation: `${total} − ${left} = ${groups * each}. En ${groups * each} : ${groups} = ${each}.`,
    }
  },
  r => {
    const start = r.int(250, 600), a = r.int(50, 120), b = r.int(50, 120)
    return {
      prompt: `In de winkel liggen ${start} schriften. Maandag worden er ${a} verkocht en dinsdag ${b}.\nHoeveel schriften zijn er over?`,
      answer: start - a - b, hint: 'Er gaan twee keer schriften weg.',
      explanation: `${start} − ${a} = ${start - a}. En ${start - a} − ${b} = ${start - a - b}.`,
    }
  },
]

export const verhaalPlusmin = (r: Rng) => build('verhaal-plusmin', r.pick(PLUSMIN)(r))
export const verhaalKeerdelen = (r: Rng) => build('verhaal-keerdelen', r.pick(KEERDELEN)(r))
export const verhaalHelft = (r: Rng) => build('verhaal-helft', r.pick(HELFT)(r))
export const verhaalAfronden = (r: Rng) => build('verhaal-afronden', r.pick(AFRONDEN)(r))
export const verhaalTweestap = (r: Rng) => build('verhaal-tweestap', r.pick(TWEESTAP)(r))
