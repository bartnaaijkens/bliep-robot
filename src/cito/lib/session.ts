import { DAYS, MIX_TOPICS } from './days'
import { TEXTS } from './content/texts'
import { GENERATORS } from './generators'
import { makeRng } from './rng'
import { digital, timeWords } from './time'
import type { Draft, Given, LogEntry, Outcome, Question } from './types'

export interface SessionBlock {
  title: string
  emoji: string
  textId?: string
  questions: Question[]
}

export interface DaySession {
  /** 1-13, or 0 for free practice. */
  day: number
  seed: string
  exam: boolean
  blocks: SessionBlock[]
  block: number
  index: number
  attempt: 0 | 1
  /** Shown until the child taps on. */
  feedback: null | { kind: 'direct' | 'hint-ok' | 'try-again' | 'wrong'; given: Given }
  log: LogEntry[]
}

const MAX_RETRIES = 3
const MAX_WEAK = 3
const PRACTICE_LENGTH = 10
/** Keeps a personal block varied when only one or two topics are weak. */
const MAX_PER_TOPIC = 4

function signature(q: Draft): string {
  const key = q.kind === 'number' ? q.fields : q.kind === 'clock' ? [q.h, q.m] : q.kind === 'dictation' ? q.word : q.options[q.correct] + JSON.stringify(q.shapes?.[q.correct])
  return JSON.stringify([q.prompt, q.visual, key])
}

/** Makes a question on the topic that is not in `used` yet. */
export function makeQuestion(topic: string, seed: string, used: Set<string>): Question {
  let draft = GENERATORS[topic](makeRng(`${seed}/${topic}/0`))
  for (let i = 1; i < 60 && used.has(signature(draft)); i++) draft = GENERATORS[topic](makeRng(`${seed}/${topic}/${i}`))
  used.add(signature(draft))
  return { ...draft, id: seed }
}

function textQuestions(textId: string, seed: string): Question[] {
  const text = TEXTS.find(t => t.id === textId)!
  return text.questions.map((q, i) => {
    const options = makeRng(`${seed}/${i}`).shuffle(q.options)
    return {
      id: `${seed}-${i}`, kind: 'choice', skill: 'lezen', topic: `lezen-${q.form}`,
      prompt: q.prompt, label: `${text.title}: ${q.prompt}`,
      options, correct: options.indexOf(q.options[0]),
      hint: q.hint, explanation: q.explanation, predict: q.form === 'voorspel',
    }
  })
}

/** Weak topics first, filled up with a general mix. */
export function personalTopics(weak: string[], length: number): string[] {
  const out: string[] = []
  for (let round = 0; round < MAX_PER_TOPIC; round++) out.push(...weak)
  const mix = MIX_TOPICS.filter(t => !weak.includes(t))
  return [...out.slice(0, length), ...mix].slice(0, length)
}

export function buildDay(day: number, seed: string, weak: string[]): DaySession {
  const plan = DAYS[day - 1]
  const used = new Set<string>()
  const topicLists = plan.blocks.map(b => {
    if ('topics' in b) return [...b.topics]
    if ('personal' in b) {
      return personalTopics(weak, b.personal)
    }
    return null
  })

  // From day 3 on, up to three questions make way for weak skills, so the day
  // does not get longer. The last question of each block goes first.
  const hasPersonal = plan.blocks.some(b => 'personal' in b)
  if (day >= 3 && !plan.exam && !hasPersonal && weak.length) {
    const lists = topicLists.filter((l): l is string[] => l !== null)
    for (let i = 0; i < MAX_WEAK; i++) {
      const list = lists[i % lists.length]
      list[list.length - 1 - Math.floor(i / lists.length)] = weak[i % weak.length]
    }
  }

  return start(day, seed, !!plan.exam, plan.blocks.map((b, bi) => ({
    title: b.title,
    emoji: b.emoji,
    textId: 'text' in b ? b.text : undefined,
    questions: 'text' in b
      ? textQuestions(b.text, `${seed}-${bi}`)
      : topicLists[bi]!.map((t, i) => makeQuestion(t, `${seed}-${bi}-${i}`, used)),
  })))
}

export function buildPractice(title: string, topics: string[], seed: string): DaySession {
  const used = new Set<string>()
  // A long list is shuffled, so every topic gets its turn over several rounds.
  if (topics.length > PRACTICE_LENGTH) topics = makeRng(`${seed}/topics`).shuffle(topics)
  const questions = Array.from({ length: PRACTICE_LENGTH }, (_, i) => makeQuestion(topics[i % topics.length], `${seed}-0-${i}`, used))
  return start(0, seed, false, [{ title, emoji: '🚀', questions }])
}

function start(day: number, seed: string, exam: boolean, blocks: SessionBlock[]): DaySession {
  return { day, seed, exam, blocks, block: 0, index: 0, attempt: 0, feedback: null, log: [] }
}

export const currentQuestion = (s: DaySession): Question => s.blocks[s.block].questions[s.index]

export function isCorrect(q: Question, g: Given): boolean {
  switch (q.kind) {
    case 'number':
      return g.kind === 'number' && q.fields.every((f, i) => g.values[i] === f.answer || !!f.alt?.includes(g.values[i]))
    case 'choice':
      return g.kind === 'choice' && g.index === q.correct
    case 'clock':
      return g.kind === 'clock' && g.h % 12 === q.h % 12 && g.m === q.m
    case 'dictation':
      return g.kind === 'dictation' && g.word.trim().toLowerCase().replace(/[’‘`´]/g, "'") === q.word
  }
}

function fieldsText(q: Extract<Question, { kind: 'number' }>, values: number[]): string {
  return q.fields
    .map((f, i) => [f.before, f.pad ? String(values[i]).padStart(2, '0') : String(values[i]), f.after].filter(Boolean).join(' '))
    .join(q.sep ?? ' ')
}

export function correctText(q: Question): string {
  switch (q.kind) {
    case 'number': return fieldsText(q, q.fields.map(f => f.answer))
    case 'choice': return q.options[q.correct]
    case 'clock': return timeWords(q.h, q.m)
    case 'dictation': return q.word
  }
}

export function givenText(q: Question, g: Given): string {
  if (q.kind === 'number' && g.kind === 'number') return fieldsText(q, g.values)
  if (q.kind === 'choice' && g.kind === 'choice') return q.options[g.index]
  if (g.kind === 'clock') return `${timeWords(g.h, g.m)} (${digital(g.h % 12, g.m)})`
  return g.kind === 'dictation' ? g.word : ''
}

function record(s: DaySession, q: Question, g: Given, outcome: Outcome, at: number): LogEntry {
  return {
    day: s.day, skill: q.skill, topic: q.topic,
    prompt: q.label ?? q.prompt.replace(/\n/g, ' '),
    given: givenText(q, g),
    ...(s.feedback?.kind === 'try-again' && { first: givenText(q, s.feedback.given) }),
    correct: correctText(q), explanation: q.explanation,
    outcome, retry: !!q.retry, at,
  }
}

/** Adds a variant of a missed question to the end of the block. */
function withRetry(s: DaySession, q: Question): SessionBlock[] {
  const block = s.blocks[s.block]
  const retries = block.questions.filter(x => x.retry).length
  if (s.exam || q.retry || block.textId || retries >= MAX_RETRIES) return s.blocks
  const used = new Set(block.questions.map(signature))
  const variant: Question = { ...makeQuestion(q.topic, `${s.seed}-${s.block}-r${retries}`, used), retry: true }
  return s.blocks.map((b, i) => (i === s.block ? { ...b, questions: [...b.questions, variant] } : b))
}

export function answer(s: DaySession, g: Given, at: number): DaySession {
  if (s.feedback && s.feedback.kind !== 'try-again') return s
  const q = currentQuestion(s)
  const ok = isCorrect(q, g)

  if (s.exam) return advance({ ...s, log: [...s.log, record(s, q, g, ok ? 'direct' : 'fout', at)] })
  if (ok) {
    const first = s.attempt === 0
    return { ...s, log: [...s.log, record(s, q, g, first ? 'direct' : 'hint', at)], feedback: { kind: first ? 'direct' : 'hint-ok', given: g } }
  }
  if (s.attempt === 0) return { ...s, attempt: 1, feedback: { kind: 'try-again', given: g } }
  return { ...s, log: [...s.log, record(s, q, g, 'fout', at)], blocks: withRetry(s, q), feedback: { kind: 'wrong', given: g } }
}

/** To the next question, block, or (block === blocks.length) the end of the day. */
export function advance(s: DaySession): DaySession {
  const last = s.index + 1 >= s.blocks[s.block].questions.length
  return { ...s, attempt: 0, feedback: null, block: last ? s.block + 1 : s.block, index: last ? 0 : s.index + 1 }
}

export const isDone = (s: DaySession) => s.block >= s.blocks.length
