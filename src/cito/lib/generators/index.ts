import type { Draft } from '../types'
import type { Rng } from '../rng'
import * as a from './arithmetic'
import * as w from './wordProblems'
import * as c from './clock'
import * as p from './practical'
import * as g from './geometry'
import { SPELLING, SPELLING_CATEGORIES } from '../content/spelling'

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
      explanation: `Je schrijft: ${s.word}. ${SPELLING_CATEGORIES[category].rule}`,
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
}
