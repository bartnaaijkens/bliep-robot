import type { Draft } from '../types'
import type { Rng } from '../rng'
import * as a from './arithmetic'
import * as w from './wordProblems'
import * as c from './clock'
import * as p from './practical'
import * as g from './geometry'
import { RECOGNITION_POOLS, SCHOOL_TYPES, SPELLING, SPELLING_CATEGORIES, typeOf } from '../content/spelling'
import type { SpellingWord } from '../content/spelling'

/** A word with its own type (zingwoord or plankwoord in one category) gets that rule, others the category's. */
const ruleOf = (s: SpellingWord) => (s.type ? SCHOOL_TYPES[s.type].rule : SPELLING_CATEGORIES[s.category].rule)

function dictation(category: string) {
  const words = SPELLING.filter(s => s.category === category)
  return (r: Rng): Draft => {
    const s = r.pick(words)
    return {
      kind: 'dictation', skill: 'spelling', topic: `spelling-${category}`,
      prompt: 'Luister goed en schrijf het woord op.',
      label: `Dictee: ${s.word}`,
      word: s.word, sentence: s.sentence,
      options: r.shuffle([s.word, ...s.wrong]),
      hint: SPELLING_CATEGORIES[category].hint,
      explanation: `Je schrijft: ${s.word}. ${ruleOf(s)}`,
    }
  }
}

/** What a word looks like at a glance: those type numbers are never offered as a wrong option. */
const LOOKS_LIKE: [number, RegExp][] = [
  [2, /ng/], [3, /cht/], [4, /nk/], [5, /eer|oor|eur|eel/], [6, /aai|ooi|oei/], [7, /eeuw|ieuw/],
  [8, /[dtb]$|^(eb|heb|web|drab|krab|slab|kwab|rib|schub|schrob)$/], [9, /^(be|ge|ver)/],
  [11, /je$/], [12, /ig$|lijk$/], [14, /'s$/],
]

/** Type numbers a word could also pass for, besides its own. */
export function alsoFits(word: string, extra: number[] = []): Set<number> {
  const out = new Set(extra)
  for (const [nr, re] of LOOKS_LIKE) if (re.test(word)) out.add(nr)
  // Every word of more than one klankgroep is also a klankgroepenwoord.
  // (aai, ooi, oei with an e after them is two klankgroepen too: koo-ien.)
  if ((word.match(/[aeiouy]+/g) ?? []).length > 1 || /(aai|ooi|oei)e/.test(word)) out.add(10)
  return out
}

/** The card name of a type number, such as Langermaakwoord for 8. */
const mainName = (nr: number) => Object.values(SCHOOL_TYPES).find(t => t.nr === nr)!.name

/** "Wat voor woord is dit?": one right type and two that clearly do not fit. */
function recognition(topic: string, pool: number[]) {
  const words = SPELLING.flatMap(s => {
    const t = typeOf(s)
    return t && pool.includes(SCHOOL_TYPES[t].nr) ? [{ s, type: SCHOOL_TYPES[t] }] : []
  })
  return (r: Rng): Draft => {
    const { s, type } = r.pick(words)
    const skip = alsoFits(s.word, s.alsoFits)
    const others = r.shuffle(pool.filter(nr => nr !== type.nr && !skip.has(nr))).slice(0, 2)
    const options = r.shuffle([type.name, ...others.map(mainName)])
    return {
      kind: 'choice', skill: 'spelling', topic,
      prompt: `Wat voor woord is dit?\n${s.word}`,
      label: `Welk woord: ${s.word}`,
      options, correct: options.indexOf(type.name),
      hint: 'Zoek het moeilijke stukje in het woord. Welke regel hoort daarbij?',
      explanation: `${s.word}: ${ruleOf(s)}`,
    }
  }
}

export const GENERATORS: Record<string, (r: Rng) => Draft> = {
  'tafel-makkelijk': a.tafelMakkelijk,
  'tafel-moeilijk': a.tafelMoeilijk,
  'delen-kaal': a.delenKaal,
  'keer-groot': a.keerGroot,
  'plus-kaal': a.plusKaal,
  'min-kaal': a.minKaal,
  'plusmin-handig': a.plusminHandig,
  'verhaal-plusmin': w.verhaalPlusmin,
  'verhaal-keerdelen': w.verhaalKeerdelen,
  'verhaal-helft': w.verhaalHelft,
  'verhaal-afronden': w.verhaalAfronden,
  'verhaal-tweestap': w.verhaalTweestap,
  'klok-heel-half-kwart': c.klokHeelHalfKwart,
  'klok-vijf-tien': c.klokVijfTien,
  'klok-rond-half': c.klokRondHalf,
  'klok-digitaal': c.klokDigitaal,
  'klok-middag': c.klokMiddag,
  'tijdsduur': c.tijdsduur,
  'tijdsduur-lastig': c.tijdsduurLastig,
  'geld-tellen': p.geldTellen,
  'wisselgeld': p.wisselgeld,
  'geld-wisselen': p.geldWisselen,
  'prijstabel': p.prijstabel,
  'meten-omrekenen': p.metenOmrekenen,
  'liniaal': p.liniaal,
  'tegels': p.tegels,
  'blokken': p.blokken,
  'getallenlijn': p.getallenlijn,
  'plaatswaarde': p.plaatswaarde,
  'sprongen': p.sprongen,
  'meer-minder': p.meerMinder,
  'ordenen': p.ordenen,
  'kalender': p.kalender,
  'spiegelbeeld': g.spiegelbeeld,
  'past-stukje': g.pastStukje,
  ...Object.fromEntries(Object.keys(SPELLING_CATEGORIES).map(k => [`spelling-${k}`, dictation(k)])),
  ...Object.fromEntries(Object.entries(RECOGNITION_POOLS).map(([k, pool]) => [k, recognition(k, pool)])),
}
