export type Skill =
  | 'klok' | 'tijdsduur' | 'kalender'
  | 'plusmin' | 'keerdelen' | 'redactie'
  | 'getalbegrip' | 'geld' | 'meten' | 'meetkunde'
  | 'spelling' | 'lezen'

export const SKILL_LABELS: Record<Skill, string> = {
  klok: 'Klokkijken',
  tijdsduur: 'Hoelang duurt het?',
  kalender: 'Kalender',
  plusmin: 'Plus en min',
  keerdelen: 'Keer en delen',
  redactie: 'Verhaaltjessommen',
  getalbegrip: 'Getallen tot 1000',
  geld: 'Geld',
  meten: 'Meten',
  meetkunde: 'Figuren',
  spelling: 'Spelling',
  lezen: 'Begrijpend lezen',
}

/** Square grid of 0/1 cells, used for geometry questions. */
export type Shape = number[][]

export type Visual =
  | { type: 'clock'; h: number; m: number }
  | { type: 'digital'; h: number; m: number }
  | { type: 'numberline'; from: number; to: number; step: number; arrow: number }
  | { type: 'tiles'; w: number; h: number }
  | { type: 'blocks'; heights: number[][] }
  | { type: 'money'; cents: number[] }
  | { type: 'prices'; rows: { name: string; cents: number }[] }
  | { type: 'calendar'; month: string; days: number; firstWeekday: number }
  | { type: 'ruler'; cm: number }
  | { type: 'shape'; shape: Shape; mirror?: boolean; hole?: boolean }

export interface Field {
  answer: number
  /** Other values that are equally right (e.g. 3 and 15 for an analogue clock). */
  alt?: number[]
  before?: string
  after?: string
  /** Show and expect two digits, as in 12:05 or € 3,05. */
  pad?: boolean
}

/** Jumps on an empty number line ("boogjes"), as drawn at school. */
export interface Jumps {
  start: number
  /** Signed, in the order she makes them. */
  steps: number[]
  /** How many landings the hint already fills in. */
  shown: number
  /** Set when the jumps themselves are the answer, as in counting on from 498 to 502. */
  find?: 'steps'
}

interface Base {
  skill: Skill
  /** Generator key, so a variant of the same question can be made later. */
  topic: string
  prompt: string
  hint: string
  explanation: string
  visual?: Visual
  jumps?: Jumps
  /** True for bare sums (kale sommen), false for questions with a context. */
  bare?: boolean
  /** Suggest scrap paper. */
  paper?: boolean
  /** Short description for the parent overview when the prompt needs its picture. */
  label?: string
}

export interface NumberDraft extends Base { kind: 'number'; fields: Field[]; sep?: string }
export interface ChoiceDraft extends Base {
  kind: 'choice'
  options: string[]
  shapes?: Shape[]
  correct: number
  /** Only show title and opening of the text (voorspelvraag). */
  predict?: boolean
}
export interface ClockDraft extends Base { kind: 'clock'; h: number; m: number }
export interface DictationDraft extends Base {
  kind: 'dictation'
  word: string
  sentence: string
  /** Used when the tablet has no Dutch voice. */
  options: string[]
}

export type Draft = NumberDraft | ChoiceDraft | ClockDraft | DictationDraft
export type Question = Draft & { id: string; retry?: boolean }

export type Given =
  | { kind: 'number'; values: number[] }
  | { kind: 'choice'; index: number }
  | { kind: 'clock'; h: number; m: number }
  | { kind: 'dictation'; word: string }

export type Outcome = 'direct' | 'hint' | 'fout'

export interface LogEntry {
  day: number
  skill: Skill
  topic: string
  prompt: string
  given: string
  /** Her first answer, when the first try was wrong. Missing in older logs. */
  first?: string
  correct: string
  explanation: string
  outcome: Outcome
  retry: boolean
  at: number
}
