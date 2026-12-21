import { describe, expect, it } from 'vitest'
import { DAYS, MIX_TOPICS } from './days'
import { RECOGNITION_POOLS, SCHOOL_TYPES, SPELLING, SPELLING_CATEGORIES, typeOf } from './content/spelling'
import { TEXTS } from './content/texts'
import { GENERATORS, alsoFits } from './generators'
import { landings, makeJumps } from './jumps'
import { makeRng } from './rng'
import { timeWords } from './time'
import { bySkill, emptyProgress, isOpen, starsFor, tally, weakTopics } from './progress'
import { advance, answer, buildDay, currentQuestion, isCorrect, isDone } from './session'
import { buildReport } from './report'
import type { DaySession } from './session'
import type { Draft, Given, LogEntry, Question } from './types'

const right = (q: Question): Given =>
  q.kind === 'number' ? { kind: 'number', values: q.fields.map(f => f.answer) }
  : q.kind === 'choice' ? { kind: 'choice', index: q.correct }
  : q.kind === 'clock' ? { kind: 'clock', h: q.h, m: q.m }
  : { kind: 'dictation', word: q.word }
const wrong = (q: Question): Given =>
  q.kind === 'number' ? { kind: 'number', values: q.fields.map(() => 7777) }
  : q.kind === 'choice' ? { kind: 'choice', index: (q.correct + 1) % q.options.length }
  : q.kind === 'clock' ? { kind: 'clock', h: q.h + 1, m: q.m }
  : { kind: 'dictation', word: 'xxx' }

const samples = (topic: string, n = 1000): Draft[] =>
  Array.from({ length: n }, (_, i) => GENERATORS[topic](makeRng(`${topic}-${i}`)))

describe('spoken time', () => {
  it('covers the cases children mix up', () => {
    expect(timeWords(4, 0)).toBe('4 uur')
    expect(timeWords(4, 15)).toBe('kwart over 4')
    expect(timeWords(4, 20)).toBe('10 voor half 5')
    expect(timeWords(4, 30)).toBe('half 5')
    expect(timeWords(4, 35)).toBe('5 over half 5')
    expect(timeWords(12, 45)).toBe('kwart voor 1')
    expect(timeWords(0, 30)).toBe('half 1')
    expect(timeWords(15, 55)).toBe('5 voor 4')
  })
  it('gives a unique phrase for all 144 times', () => {
    const all = new Set<string>()
    for (let h = 0; h < 12; h++) for (let m = 0; m < 60; m += 5) all.add(timeWords(h, m))
    expect(all.size).toBe(144)
  })
})

describe('generators', () => {
  it.each(Object.keys(GENERATORS))('%s makes valid questions', topic => {
    for (const q of samples(topic)) {
      expect(q.topic).toBe(topic)
      expect(q.prompt + q.hint + q.explanation).not.toMatch(/undefined|NaN|null|-\d/)
      if (q.kind === 'number') {
        for (const f of q.fields) {
          expect(Number.isInteger(f.answer)).toBe(true)
          expect(f.answer).toBeGreaterThanOrEqual(0)
          expect(f.answer).toBeLessThanOrEqual(topic === 'meten-omrekenen' ? 6000 : 1000)
          if (f.pad) expect(f.answer).toBeLessThan(100)
        }
      }
      if (q.kind === 'choice') {
        // Recognising a spelling category gives three options: not every word has more that clearly do not fit.
        const n = topic.startsWith('herken') ? 3 : 4
        expect(q.options).toHaveLength(n)
        expect(q.options[q.correct]).toBeDefined()
        expect(new Set(q.options).size).toBe(n)
        if (q.shapes) expect(new Set(q.shapes.map(s => JSON.stringify(s))).size).toBe(4)
      }
    }
  })

  it.each(['tafel-makkelijk', 'tafel-moeilijk', 'delen-kaal', 'keer-groot', 'plus-kaal', 'min-kaal', 'plusmin-handig'])('%s: recomputed answer matches', topic => {
    for (const q of samples(topic)) {
      const [, a, op, b] = q.prompt.match(/^(\d+) (\S) (\d+) =$/)!
      const x = Number(a), y = Number(b)
      const value = op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y
      expect(q.kind === 'number' && q.fields[0].answer).toBe(value)
      expect(Math.max(x, y, value)).toBeLessThanOrEqual(1000)
    }
  })

  it('durations match begin and end time', () => {
    for (const q of [...samples('tijdsduur'), ...samples('tijdsduur-lastig')]) {
      const t = q.prompt.match(/begint om (\d+):(\d+) en eindigt om (\d+):(\d+)/)
      if (!t || q.kind !== 'number') continue
      const [h1, m1, h2, m2] = t.slice(1).map(Number)
      expect(q.fields[0].answer * 60 + q.fields[1].answer).toBe(h2 * 60 + m2 - h1 * 60 - m1)
      expect(h2).toBeLessThan(24)
    }
  })

  it('money answers match what is shown', () => {
    for (const q of samples('geld-tellen')) {
      if (q.kind !== 'number' || q.visual?.type !== 'money') throw new Error('unexpected')
      expect(q.fields[0].answer * 100 + q.fields[1].answer).toBe(q.visual.cents.reduce((a, b) => a + b, 0))
    }
  })

  it('calendar dates match a real calendar', () => {
    const months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
    let seen = 0
    for (const q of samples('kalender')) {
      const t = q.prompt.match(/Vandaag is het (\d+) (\w+)\.\nWelke datum (?:is|was) het (over )?(\d+) dagen/)
      if (!t || q.kind !== 'number') continue
      seen++
      const d = new Date(2027, months.indexOf(t[2]), Number(t[1]) + (t[3] ? 1 : -1) * Number(t[4]))
      expect([q.fields[0].answer, q.fields[0].after]).toEqual([d.getDate(), months[d.getMonth()]])
    }
    expect(seen).toBeGreaterThan(100)
  })
})

describe('jumps on the number line', () => {
  it('splits like at school, through the round number', () => {
    expect(makeJumps(48, 36, 1).steps).toEqual([30, 2, 4])
    expect(makeJumps(63, 27, -1).steps).toEqual([-20, -3, -4])
    expect(makeJumps(800, 201, -1).steps).toEqual([-200, -1])
    expect(makeJumps(325, 275, 1).steps).toEqual([200, 70, 5])
    expect(makeJumps(650, 300, -1)).toEqual({ start: 650, steps: [-300], shown: 0 })
  })
  it.each(['plus-kaal', 'min-kaal', 'plusmin-handig', 'verhaal-plusmin'])('%s: jumps lead to the answer, the hint does not show it', topic => {
    for (const q of samples(topic)) {
      if (q.kind !== 'number' || !q.jumps) throw new Error('no jumps')
      const { answer } = q.fields[0], at = landings(q.jumps)
      expect(q.jumps.steps.every(s => s !== 0)).toBe(true)
      if (q.jumps.find) expect(q.jumps.steps.reduce((a, b) => a + b, 0)).toBe(answer)
      else {
        expect(at[at.length - 1]).toBe(answer)
        expect(q.jumps.shown).toBeLessThan(q.jumps.steps.length)
        expect(at.slice(0, q.jumps.shown + 1)).not.toContain(answer)
      }
      if (q.bare) expect(q.hint).not.toMatch(new RegExp(`= ${answer}\\b`))
    }
  })
})

describe('content', () => {
  it('every dictation word stands exactly once, literally, in its sentence', () => {
    for (const s of SPELLING) {
      expect(s.sentence.split(/[^\p{L}']+/u).filter(x => x === s.word), s.word).toHaveLength(1)
      expect(s.sentence).toMatch(/^\p{Lu}.*\.$/u)
      expect(s.sentence).not.toMatch(/\b(ik|mijn)\b/i)
      expect(new Set([s.word, ...s.wrong]).size).toBe(3)
      expect(s.word).toMatch(/^[a-z]+('s)?$/)
    }
  })
  it('has six unique words per category, three for the ligt-legt-zegt exception', () => {
    expect(new Set(SPELLING.map(s => s.word)).size).toBe(SPELLING.length)
    for (const c of Object.keys(SPELLING_CATEGORIES)) expect(SPELLING.filter(s => s.category === c), c).toHaveLength(c === 'ligt' ? 3 : 6)
  })
  it('gives every word of the rule card a known school type', () => {
    for (const s of SPELLING) {
      const t = typeOf(s)
      if (t) expect(SCHOOL_TYPES[t], s.word).toBeDefined()
    }
    const covered = new Set(SPELLING.flatMap(s => { const t = typeOf(s); return t ? [SCHOOL_TYPES[t].nr] : [] }))
    expect([...covered].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14])
  })
  it('spells each word by the rule of its type', () => {
    const fits: Record<string, RegExp> = {
      zing: /ng/, plank: /nk/, lucht: /cht/, eer: /eer|oor|eur|eel/, aaiooi: /aai|ooi|oei/, eeuw: /eeuw|ieuw/,
      langer: /[dt]$|d[a-z]+$/, brijtje: /b$/, voorvoegsel: /^(be|ge|ver)/, verklein: /[^e](je|tje|pje)$/, etje: /etje$/,
      ig: /ig$/, lijk: /lijk$/, kilo: /^[^aeiou]*i[^aeiou]+[aeiou]/, apostrof: /[aiouy]'s$/,
      speciaalhak: /[lr][a-z]$/, kort: /^[^aeiou]*[aeiou]([^aeiou])\1/, lang: /^[^aeiou]*[aeiou][^aeiou][aeiou]/,
    }
    for (const s of SPELLING) {
      const t = typeOf(s)
      if (t && fits[t]) expect(s.word, `${s.word} (${t})`).toMatch(fits[t])
    }
  })
  it.each(Object.keys(RECOGNITION_POOLS))('%s has one right type and two that do not fit', topic => {
    for (const q of samples(topic)) {
      if (q.kind !== 'choice') throw new Error('expected a choice')
      expect(new Set(q.options).size).toBe(3)
      const word = q.prompt.split('\n')[1]
      const s = SPELLING.find(x => x.word === word)!
      const own = SCHOOL_TYPES[typeOf(s)!]
      expect(q.options[q.correct]).toBe(own.name)
      const skip = alsoFits(word, s.alsoFits)
      for (const o of q.options.filter((_, i) => i !== q.correct)) {
        const nr = Object.values(SCHOOL_TYPES).find(t => t.name === o)!.nr
        expect(nr).not.toBe(own.nr)
        expect(skip.has(nr), `${word}: ${o}`).toBe(false)
        expect(RECOGNITION_POOLS[topic]).toContain(nr)
      }
    }
  })
  it('accepts a curly apostrophe from a tablet keyboard', () => {
    const q = { ...GENERATORS['spelling-apostrof'](makeRng('x')), id: 'x' } as Question
    if (q.kind !== 'dictation') throw new Error('expected dictation')
    expect(isCorrect(q, { kind: 'dictation', word: q.word.replace("'", '’') })).toBe(true)
    expect(isCorrect(q, { kind: 'dictation', word: q.word.replace("'", '') })).toBe(false)
  })
  it('texts have the planned length, five questions and matching gaps', () => {
    for (const t of TEXTS) {
      const all = [...t.parts, ...(t.second?.parts ?? [])].join(' ')
      const words = all.split(/\s+/).length
      expect(words).toBeGreaterThanOrEqual(60)
      expect(words).toBeLessThanOrEqual(150)
      expect(t.questions).toHaveLength(5)
      expect((all.match(/\[\d\]/g) ?? []).length).toBe(t.questions.filter(q => q.form === 'open').length)
      for (const q of t.questions) expect(new Set(q.options).size).toBe(4)
    }
  })
  it('covers all reading forms', () => {
    const forms = new Set(TEXTS.flatMap(t => t.questions.map(q => q.form)))
    expect([...forms].sort()).toEqual(['evaluatie', 'open', 'opzoek', 'tekst', 'vergelijk', 'voorspel'])
  })
})

describe('the path', () => {
  it('uses only known topics, and each text once', () => {
    const topics = DAYS.flatMap(d => d.blocks.flatMap(b => ('topics' in b ? b.topics : [])))
    for (const t of [...topics, ...MIX_TOPICS]) expect(GENERATORS[t], t).toBeDefined()
    expect(DAYS.flatMap(d => d.blocks.flatMap(b => ('text' in b ? [b.text] : []))).sort()).toEqual(TEXTS.map(t => t.id).sort())
  })
  it('is about half bare sums and half context, leaving out clock reading', () => {
    let bare = 0, total = 0
    for (const d of DAYS) for (const b of buildDay(d.day, 'ratio', []).blocks) for (const q of b.questions) {
      if (['klok', 'spelling', 'lezen'].includes(q.skill)) continue
      total++
      if (q.bare) bare++
    }
    expect(bare / total).toBeGreaterThanOrEqual(0.45)
    expect(bare / total).toBeLessThanOrEqual(0.55)
  })
  it('never repeats a question within a day', () => {
    for (const d of DAYS) for (let i = 0; i < 50; i++) {
      const all = buildDay(d.day, `rep${i}`, []).blocks.flatMap(b => b.questions)
      const keys = all.map(q => JSON.stringify([q.prompt, q.visual, q.kind === 'choice' ? q.options[q.correct] : right(q)]))
      expect(new Set(keys).size, `dag ${d.day}`).toBe(keys.length)
    }
  })
})

describe('opening missions', () => {
  it('opens each mission after the one before, whatever the date', () => {
    const p = emptyProgress()
    for (let d = 1; d <= 13; d++) {
      expect(DAYS.filter(x => isOpen(p, x.day)).map(x => x.day)).toEqual(Array.from({ length: d }, (_, i) => i + 1))
      p.completed[d] = { stars: 1, at: 0 }
    }
  })
  it('lets a parent open a mission', () => {
    const p = { ...emptyProgress(), opened: [4] }
    expect([3, 4, 5].map(d => isOpen(p, d))).toEqual([false, true, false])
  })
})

function play(s: DaySession, pick: (q: Question, n: number) => boolean): DaySession {
  for (let n = 0; !isDone(s); n++) {
    const q = currentQuestion(s)
    if (pick(q, n)) s = answer(s, right(q), n)
    else {
      s = answer(s, wrong(q), n)
      if (!s.exam) s = answer(s, wrong(q), n)
    }
    if (s.feedback) s = advance(s)
  }
  return s
}

describe('session', () => {
  it('first wrong gives a hint, then counts as hint', () => {
    let s = buildDay(1, 'a', [])
    const q = currentQuestion(s)
    s = answer(s, wrong(q), 1)
    expect(s.feedback?.kind).toBe('try-again')
    expect(s.log).toHaveLength(0)
    s = answer(s, right(q), 2)
    expect(s.feedback?.kind).toBe('hint-ok')
    expect(s.log[0].outcome).toBe('hint')
    expect(s.log[0].first).toBeTruthy()
    expect(s.log[0].first).not.toBe(s.log[0].correct)
    expect(answer(s, right(q), 3)).toBe(s)
  })
  it('twice wrong logs her answer and adds a variant at the end of the block', () => {
    let s = buildDay(1, 'a', [])
    const n = s.blocks[0].questions.length
    const q = currentQuestion(s)
    s = answer(answer(s, wrong(q), 1), wrong(q), 2)
    expect(s.log[0].outcome).toBe('fout')
    expect(s.log[0].given).not.toBe(s.log[0].correct)
    expect(s.blocks[0].questions).toHaveLength(n + 1)
    expect(s.blocks[0].questions[n]).toMatchObject({ retry: true, topic: q.topic })
  })
  it('limits the variants, also when everything goes wrong', () => {
    const s = play(buildDay(2, 'b', []), () => false)
    expect(s.blocks.map(b => b.questions.length)).toEqual([11, 9, 9])
    expect(tally(s.log)).toEqual({ direct: 0, hint: 0, fout: 20, total: 20 })
  })
  it('gives no feedback in toetsstand', () => {
    let s = buildDay(7, 'c', [])
    s = answer(s, wrong(currentQuestion(s)), 1)
    expect(s.feedback).toBeNull()
    expect(s.index).toBe(1)
    expect(play(s, () => true).log.filter(e => e.outcome === 'fout')).toHaveLength(1)
  })
  it('plays every day to the end and survives saving halfway', () => {
    for (const d of DAYS) {
      let s = buildDay(d.day, `z${d.day}`, [])
      s = answer(s, right(currentQuestion(s)), 0)
      if (s.feedback) s = advance(s)
      s = play(JSON.parse(JSON.stringify(s)) as DaySession, () => true)
      const planned = d.blocks.reduce((n, b) => n + ('topics' in b ? b.topics.length : 'text' in b ? 5 : b.personal), 0)
      expect(tally(s.log)).toEqual({ direct: planned, hint: 0, fout: 0, total: planned })
    }
  })
  it('accepts 12-hour and 24-hour notation for an analogue clock', () => {
    const q = samples('klok-digitaal').find(x => x.kind === 'number') as Question
    if (q.kind !== 'number') throw new Error('unexpected')
    const [h, m] = q.fields
    expect(isCorrect(q, { kind: 'number', values: [(h.answer + 12) % 24, m.answer] })).toBe(true)
  })
})

describe('export', () => {
  it('lists every question, with the first wrong answer', () => {
    let s = buildDay(1, 'x', [])
    const q = currentQuestion(s)
    s = advance(answer(answer(s, wrong(q), 0), right(q), 60_000))
    s = play(s, () => true)
    const report = buildReport(s.log)
    expect(report.match(/^(GOED|HINT|FOUT) /gm)).toHaveLength(s.log.length)
    expect(report).toContain(`eerst: ${s.log[0].first}`)
    expect(report).toContain('MISSIE 1')
    expect(report).not.toMatch(/undefined|NaN|null/)
  })
  it('keeps no first answer when she is right at once, and reads old logs', () => {
    const s = play(buildDay(7, 'x', []), () => true)
    expect(s.log.some(e => 'first' in e)).toBe(false)
    expect(buildReport([])).toContain('0 vragen')
  })
})

describe('adapting to mistakes', () => {
  const entry = (skill: LogEntry['skill'], topic: string, outcome: LogEntry['outcome']): LogEntry =>
    ({ day: 1, skill, topic, outcome, prompt: '', given: '', correct: '', explanation: '', retry: false, at: 0 })

  it('finds weak skills from four answers on', () => {
    const three = Array(3).fill(entry('klok', 'klok-vijf-tien', 'fout'))
    expect(weakTopics(three)).toEqual([])
    expect(weakTopics([...three, entry('klok', 'klok-vijf-tien', 'direct')])).toEqual(['klok-vijf-tien'])
    expect(weakTopics(Array(10).fill(entry('klok', 'klok-vijf-tien', 'direct')))).toEqual([])
    expect(weakTopics(Array(10).fill(entry('lezen', 'lezen-tekst', 'fout')))).toEqual([])
  })
  it('drops a skill once it has improved', () => {
    const log = [...Array(8).fill(entry('klok', 'klok-vijf-tien', 'fout')), ...Array(12).fill(entry('klok', 'klok-vijf-tien', 'direct'))]
    expect(weakTopics(log)).toEqual([])
  })
  it('puts weak topics in the day without making it longer', () => {
    const count = (s: DaySession) => s.blocks.reduce((n, b) => n + b.questions.length, 0)
    const has = (s: DaySession) => s.blocks.flatMap(b => b.questions).filter(q => q.topic === 'liniaal').length
    for (const d of DAYS) {
      const plain = buildDay(d.day, 'w', []), adapted = buildDay(d.day, 'w', ['liniaal'])
      expect(count(adapted)).toBe(count(plain))
      expect(has(adapted) - has(plain), `dag ${d.day}`).toBe(d.day < 3 || d.exam ? 0 : d.day === 12 ? 4 : 3)
    }
  })
  it('counts per skill and gives stars', () => {
    const log = [entry('klok', 'a', 'direct'), entry('klok', 'a', 'fout'), entry('geld', 'b', 'hint'), { ...entry('geld', 'b', 'fout'), retry: true }]
    expect(bySkill(log)).toEqual([
      { skill: 'klok', tally: { direct: 1, hint: 0, fout: 1, total: 2 } },
      { skill: 'geld', tally: { direct: 0, hint: 1, fout: 0, total: 1 } },
    ])
    expect(starsFor({ direct: 17, hint: 2, fout: 1, total: 20 })).toBe(3)
    expect(starsFor({ direct: 0, hint: 0, fout: 20, total: 20 })).toBe(1)
  })
})
