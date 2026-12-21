/** The path has 13 missions. They open one after another and are not tied to a date. */
export const TOTAL_DAYS = 13

export type BlockPlan =
  /** One question per topic entry, in this order: easy to hard. */
  | { title: string; emoji: string; topics: string[] }
  | { title: string; emoji: string; text: string }
  /** Filled with the skills that went wrong most often. */
  | { title: string; emoji: string; personal: number }

export interface DayPlan {
  day: number
  planet: string
  part: string
  color: string
  /** Toetsstand: no hints or feedback until the end of the day. */
  exam?: boolean
  blocks: BlockPlan[]
}

const x = (topic: string, n: number): string[] => Array(n).fill(topic)
const dictee = (...topics: string[]) => topics.map(t => `spelling-${t}`)
/** Dictation words, then two "Wat voor woord is dit?" questions with the school categories. */
const dicteeHerken = (pool: string, ...topics: string[]) => [...dictee(...topics), pool, pool]

export const DAYS: DayPlan[] = [
  {
    day: 1, planet: 'Maan', part: 'de neuskegel', color: '#CBD2E6',
    blocks: [
      { title: 'Klokkijken', emoji: '🕐', topics: x('klok-heel-half-kwart', 8) },
      { title: 'Tafels', emoji: '✖️', topics: x('tafel-makkelijk', 10) },
      { title: 'Lezen', emoji: '📖', text: 'want' },
    ],
  },
  {
    day: 2, planet: 'Mercurius', part: 'de cabine', color: '#C9A27E',
    blocks: [
      { title: 'Klokkijken', emoji: '🕐', topics: [...x('klok-heel-half-kwart', 2), ...x('klok-vijf-tien', 6)] },
      { title: 'Plussommen', emoji: '➕', topics: [...x('plus-kaal', 4), ...x('verhaal-plusmin', 2)] },
      { title: 'Dictee', emoji: '✏️', topics: dictee('open', 'gesloten', 'open', 'gesloten', 'verklein', 'gesloten') },
    ],
  },
  {
    day: 3, planet: 'Venus', part: 'het raam', color: '#F2C46D',
    blocks: [
      { title: 'Tafels', emoji: '✖️', topics: x('tafel-moeilijk', 10) },
      { title: 'Verhaaltjessommen', emoji: '🧩', topics: x('verhaal-plusmin', 5) },
      { title: 'Lezen', emoji: '📖', text: 'ijslampje' },
    ],
  },
  {
    day: 4, planet: 'Mars', part: 'de romp', color: '#E5734F',
    blocks: [
      { title: 'Digitale klok', emoji: '⏰', topics: x('klok-digitaal', 10) },
      { title: 'Minsommen', emoji: '➖', topics: [...x('min-kaal', 4), ...x('verhaal-plusmin', 2)] },
      { title: 'Dictee', emoji: '✏️', topics: dicteeHerken('herken-a', 'fv', 'sz', 'ngnk', 'speciaalhak', 'sz', 'ngnk') },
    ],
  },
  {
    day: 5, planet: 'Planetoïde Pip', part: 'de linkervleugel', color: '#A9B0A2',
    blocks: [
      { title: 'Getallen tot 1000', emoji: '🔢', topics: ['getallenlijn', 'plaatswaarde', 'sprongen', 'meer-minder', 'getallenlijn', 'ordenen', 'sprongen', 'plaatswaarde'] },
      { title: 'Delen', emoji: '➗', topics: [...x('delen-kaal', 4), ...x('verhaal-keerdelen', 2), ...x('verhaal-afronden', 2)] },
      { title: 'Lezen', emoji: '📖', text: 'ruimteslapen' },
    ],
  },
  {
    day: 6, planet: 'Jupiter', part: 'de rechtervleugel', color: '#E0A878',
    blocks: [
      { title: 'Hoelang duurt het?', emoji: '⏳', topics: x('tijdsduur', 5) },
      { title: 'Verhaaltjessommen', emoji: '🧩', topics: ['verhaal-keerdelen', 'verhaal-helft', 'verhaal-keerdelen', 'verhaal-helft', 'verhaal-afronden'] },
      { title: 'Dictee', emoji: '✏️', topics: dicteeHerken('herken-b', 'aaiooi', 'eeroor', 'eiij', 'aaiooi', 'eel', 'eiij') },
    ],
  },
  {
    day: 7, planet: 'Ruimtestation', part: 'de motor', color: '#9FC7E8', exam: true,
    blocks: [
      { title: 'Rekenmix', emoji: '🎲', topics: ['plus-kaal', 'klok-vijf-tien', 'tafel-moeilijk', 'verhaal-plusmin', 'getallenlijn', 'klok-digitaal', 'min-kaal', 'verhaal-keerdelen', 'delen-kaal', 'tijdsduur'] },
      { title: 'Lezen', emoji: '📖', text: 'nachttrein' },
    ],
  },
  {
    day: 8, planet: 'Saturnus', part: 'de antenne', color: '#F0D79A',
    blocks: [
      { title: 'Geld', emoji: '💶', topics: ['geld-tellen', 'geld-wisselen', 'geld-tellen', 'wisselgeld', 'prijstabel', 'wisselgeld'] },
      { title: 'Klokkijken', emoji: '🕐', topics: ['klok-vijf-tien', 'klok-digitaal', 'klok-middag', 'klok-rond-half', 'klok-digitaal', 'klok-middag', 'klok-rond-half', 'klok-middag'] },
      { title: 'Dictee', emoji: '✏️', topics: dicteeHerken('herken-c', 'voorvoegsel', 'eindd', 'voorvoegsel', 'langert', 'openeind', 'brijtje') },
    ],
  },
  {
    day: 9, planet: 'Uranus', part: 'het luik', color: '#9ADBD8',
    blocks: [
      { title: 'Meten en figuren', emoji: '📏', topics: ['liniaal', 'tegels', 'meten-omrekenen', 'blokken', 'spiegelbeeld', 'meten-omrekenen', 'past-stukje', 'meten-omrekenen'] },
      { title: 'Handig rekenen', emoji: '💡', topics: x('plusmin-handig', 6) },
      { title: 'Lezen', emoji: '📖', text: 'sterrenbad' },
    ],
  },
  {
    day: 10, planet: 'Neptunus', part: 'de zonnepanelen', color: '#6E93F0',
    blocks: [
      { title: 'Hoelang duurt het?', emoji: '⏳', topics: x('tijdsduur-lastig', 5) },
      { title: 'Denkstappen', emoji: '🧩', topics: x('verhaal-tweestap', 5) },
      { title: 'Keer en delen', emoji: '✖️', topics: [...x('keer-groot', 3), ...x('delen-kaal', 3), ...x('verhaal-keerdelen', 4)] },
    ],
  },
  {
    day: 11, planet: 'Pluto', part: 'de lampen', color: '#D9BFA9',
    blocks: [
      { title: 'Kalender', emoji: '📅', topics: x('kalender', 5) },
      { title: 'Twee teksten', emoji: '📖', text: 'sneeuw' },
      { title: 'Dictee', emoji: '✏️', topics: dicteeHerken('herken-alle', 'cht', 'eeuw', 'meervoud', 'emelen', 'achtervoegsel', 'kilo') },
    ],
  },
  {
    day: 12, planet: 'Komeet Krul', part: 'de brandstof', color: '#B9F0FF',
    blocks: [
      { title: 'Speciaal voor jou', emoji: '🎯', personal: 12 },
      { title: 'Klok en tijd', emoji: '🕐', topics: ['klok-vijf-tien', 'klok-digitaal', 'klok-rond-half', 'klok-middag', 'tijdsduur', 'klok-rond-half', 'klok-middag', 'tijdsduur-lastig'] },
    ],
  },
  {
    day: 13, planet: 'Lanceerbasis', part: 'het vuur', color: '#FF9F6B', exam: true,
    blocks: [
      { title: 'Rekenmix', emoji: '🎲', topics: ['plus-kaal', 'plaatswaarde', 'tafel-moeilijk', 'klok-digitaal', 'verhaal-plusmin', 'min-kaal', 'wisselgeld', 'verhaal-afronden', 'delen-kaal', 'tijdsduur', 'past-stukje', 'verhaal-tweestap'] },
      { title: 'Dictee', emoji: '✏️', topics: dictee('gesloten', 'eiij', 'eindd', 'cht', 'apostrof') },
      { title: 'Lezen', emoji: '📖', text: 'schoolplein' },
    ],
  },
]

/** Used for day 12 and extra practice as long as there are no weak skills. */
export const MIX_TOPICS = [
  'klok-rond-half', 'verhaal-plusmin', 'tafel-moeilijk', 'tijdsduur', 'min-kaal', 'spelling-meervoud',
  'verhaal-keerdelen', 'wisselgeld', 'klok-middag', 'delen-kaal', 'verhaal-tweestap', 'spelling-gesloten',
]
