import { describe, expect, it } from 'vitest'
import { ALL_SOUNDS, ISLANDS, KEY_WORDS, soundsUpTo } from './words'
import { SOUND_SPEECH } from './speech'
import { LETTER_STROKES, lettersOf, traceScore } from './trace'
import {
  buildReadingSession, emptyReadingProgress, finishTask, isIslandOpen, isSessionDone,
  recordIsland, sessionStars,
} from './session'

describe('islands', () => {
  it('only use sounds learned on the island or before', () => {
    ISLANDS.forEach((island, i) => {
      const known = soundsUpTo(i)
      for (const word of island.words) {
        for (const s of word.sounds) expect(known, `${word.word} on island ${i + 1}`).toContain(s)
        expect(word.sounds.join('')).toBe(word.word)
      }
    })
  })
  it('have words after the start island and never teach a sound twice', () => {
    for (const island of ISLANDS.slice(1)) expect(island.words.length).toBeGreaterThanOrEqual(2)
    expect(new Set(ALL_SOUNDS).size).toBe(ALL_SOUNDS.length)
  })
  it('have speech, a key word and traceable letters for every sound', () => {
    for (const s of ALL_SOUNDS) {
      expect(SOUND_SPEECH[s], s).toBeDefined()
      expect(KEY_WORDS[s], s).toBeDefined()
      for (const l of lettersOf(s)) expect(LETTER_STROKES[l], l).toBeDefined()
    }
  })
})

describe('sessions', () => {
  it('are the same for the same seed', () => {
    expect(buildReadingSession(3, 'x')).toEqual(buildReadingSession(3, 'x'))
  })
  it('build valid tasks on every island', () => {
    ISLANDS.forEach((_, i) => {
      for (const seed of ['a', 'b', 'c']) {
        const s = buildReadingSession(i, seed)
        expect(s.tasks).toHaveLength(8)
        for (const t of s.tasks) {
          if (t.kind === 'sound') {
            expect(t.options).toContain(t.sound)
            expect(new Set(t.options).size).toBe(t.options.length)
          }
          if (t.kind === 'blend') {
            expect(t.options).toContain(t.word.emoji)
            expect(new Set(t.options).size).toBe(3)
          }
          if (t.kind === 'build') {
            for (const snd of t.word.sounds) expect(t.tiles).toContain(snd)
          }
          if (t.kind === 'trace') expect(ISLANDS[i].sounds.flatMap(lettersOf)).toContain(t.letter)
        }
      }
    })
  })
  it('give stars by first tries', () => {
    let s = buildReadingSession(0, 'z')
    for (let i = 0; i < 8; i++) s = finishTask(s, i < 7)
    expect(isSessionDone(s)).toBe(true)
    expect(sessionStars(s)).toBe(3)
    let t = buildReadingSession(0, 'z')
    for (let i = 0; i < 8; i++) t = finishTask(t, i < 3)
    expect(sessionStars(t)).toBe(1)
  })
  it('open islands one by one', () => {
    let p = emptyReadingProgress()
    expect(isIslandOpen(p, 0)).toBe(true)
    expect(isIslandOpen(p, 1)).toBe(false)
    p = recordIsland(p, 0, 1)
    expect(isIslandOpen(p, 1)).toBe(true)
    p = recordIsland(p, 0, 3)
    p = recordIsland(p, 0, 2)
    expect(p.stars[0]).toBe(3)
  })
})

describe('tracing', () => {
  it('passes a drawing that follows the letter', () => {
    expect(traceScore('m', LETTER_STROKES.m).passed).toBe(true)
  })
  it('fails an empty drawing, a scribble and a different letter', () => {
    expect(traceScore('m', []).passed).toBe(false)
    const scribble = [Array.from({ length: 400 }, (_, i) => ({ x: (i * 37) % 100, y: (i * 53) % 100 }))]
    expect(traceScore('o', scribble).passed).toBe(false)
    expect(traceScore('o', LETTER_STROKES.l).passed).toBe(false)
  })
  it('keeps every letter inside the box', () => {
    for (const [l, strokes] of Object.entries(LETTER_STROKES)) {
      for (const p of strokes.flat()) {
        expect(p.x, l).toBeGreaterThanOrEqual(0)
        expect(p.x, l).toBeLessThanOrEqual(100)
        expect(p.y, l).toBeGreaterThanOrEqual(0)
        expect(p.y, l).toBeLessThanOrEqual(102)
      }
    }
  })
})
