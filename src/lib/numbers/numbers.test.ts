import { describe, expect, it } from 'vitest'
import { ALL_NUMBERS, NUMBER_LEVELS, numbersUpTo } from './levels'
import {
  buildNumberSession, emptyNumberProgress, finishNumberTask, isLevelOpen, isNumberSessionDone,
  numberSessionStars, recordNumberLevel,
} from './session'
import { LETTER_STROKES, traceScore } from '../reading/trace'
import { NUMBER_WORDS } from '../reading/speech'

describe('levels', () => {
  it('teach every number from 0 to 30 exactly once, starting slowly', () => {
    expect(ALL_NUMBERS).toEqual(Array.from({ length: 31 }, (_, i) => i))
    expect(NUMBER_LEVELS[0].numbers).toEqual([1, 2, 3])
  })
  it('have a spoken word for every number', () => {
    for (const n of ALL_NUMBERS) expect(NUMBER_WORDS[n], String(n)).toBeTruthy()
  })
})

describe('sessions', () => {
  it('are the same for the same seed', () => {
    expect(buildNumberSession(4, 'x')).toEqual(buildNumberSession(4, 'x'))
  })
  it('only ask numbers that have been learned', () => {
    NUMBER_LEVELS.forEach((_, level) => {
      const known = numbersUpTo(level)
      for (const seed of ['a', 'b', 'c', 'd']) {
        const s = buildNumberSession(level, seed)
        expect(s.tasks).toHaveLength(8)
        for (const t of s.tasks) {
          if (t.kind === 'trace') {
            expect(LETTER_STROKES[t.digit], t.digit).toBeDefined()
            continue
          }
          expect(known).toContain(t.target)
          expect(t.options).toContain(t.target)
          expect(new Set(t.options).size).toBe(t.options.length)
          for (const o of t.options) expect(known).toContain(o)
          if (t.kind === 'dice') {
            expect(t.dice.reduce((a, b) => a + b, 0)).toBe(t.target)
            for (const d of t.dice) { expect(d).toBeGreaterThanOrEqual(1); expect(d).toBeLessThanOrEqual(6) }
          }
          if (t.kind === 'count') expect(t.target).toBeGreaterThanOrEqual(1)
          if (t.kind === 'next') {
            expect(t.shown.length).toBeGreaterThan(0)
            expect(t.shown[t.shown.length - 1]).toBe(t.target - 1)
          }
        }
      }
    })
  })
  it('start with three answer options', () => {
    const s = buildNumberSession(0, 'q')
    for (const t of s.tasks) if (t.kind !== 'trace') expect(t.options).toHaveLength(3)
  })
  it('give stars and open levels one by one', () => {
    let s = buildNumberSession(0, 'z')
    for (let i = 0; i < 8; i++) s = finishNumberTask(s, true)
    expect(isNumberSessionDone(s)).toBe(true)
    expect(numberSessionStars(s)).toBe(3)
    let p = emptyNumberProgress()
    expect(isLevelOpen(p, 1)).toBe(false)
    p = recordNumberLevel(p, 0, 2)
    expect(isLevelOpen(p, 1)).toBe(true)
  })
})

describe('digits', () => {
  it('can all be traced, and are not mistaken for each other', () => {
    for (let d = 0; d <= 9; d++) {
      const k = String(d)
      expect(traceScore(k, LETTER_STROKES[k]).passed, k).toBe(true)
    }
    expect(traceScore('0', LETTER_STROKES['1']).passed).toBe(false)
    expect(traceScore('8', LETTER_STROKES['7']).passed).toBe(false)
  })
})
