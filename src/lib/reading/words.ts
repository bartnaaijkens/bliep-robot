/**
 * The reading adventure: ten islands, each teaching a few new sounds.
 * Order follows how Dutch group 3 starts reading: sounds (not letter names),
 * short sound-pure words first. A word only uses sounds from its island or earlier.
 */

/** A sound as it is written: one letter or a letter pair like 'aa', 'oe', 'ij'. */
export type Sound = string

export interface Word {
  word: string
  sounds: Sound[]   // the word cut into sounds: maan → m, aa, n
  emoji: string
}

export interface Island {
  name: string
  emoji: string
  sounds: Sound[]   // new on this island
  words: Word[]     // readable with the sounds learned so far
}

const w = (word: string, sounds: string, emoji: string): Word => ({ word, sounds: sounds.split('-'), emoji })

export const ISLANDS: Island[] = [
  {
    name: 'Maaneiland', emoji: '🌙', sounds: ['m', 'aa', 'n', 's', 'k'],
    words: [w('maan', 'm-aa-n', '🌙'), w('kaas', 'k-aa-s', '🧀')],
  },
  {
    name: 'Rozeneiland', emoji: '🌹', sounds: ['r', 'oo', 'v'],
    words: [w('roos', 'r-oo-s', '🌹'), w('raam', 'r-aa-m', '🪟'), w('vaas', 'v-aa-s', '🏺'), w('maan', 'm-aa-n', '🌙')],
  },
  {
    name: 'Viseiland', emoji: '🐟', sounds: ['i', 'p', 'e'],
    words: [w('vis', 'v-i-s', '🐟'), w('kip', 'k-i-p', '🐔'), w('pen', 'p-e-n', '🖊️'), w('mes', 'm-e-s', '🔪'), w('kaas', 'k-aa-s', '🧀')],
  },
  {
    name: 'Boteneiland', emoji: '⛵', sounds: ['t', 'ee', 'b'],
    words: [w('boot', 'b-oo-t', '⛵'), w('beer', 'b-ee-r', '🐻'), w('peer', 'p-ee-r', '🍐'), w('been', 'b-ee-n', '🦵'), w('tent', 't-e-n-t', '⛺'), w('net', 'n-e-t', '🥅')],
  },
  {
    name: 'Boekeneiland', emoji: '📖', sounds: ['d', 'oe', 'u'],
    words: [w('boek', 'b-oe-k', '📖'), w('doos', 'd-oo-s', '📦'), w('voet', 'v-oe-t', '🦶'), w('bus', 'b-u-s', '🚌'), w('poes', 'p-oe-s', '🐱'), w('bed', 'b-e-d', '🛏️')],
  },
  {
    name: 'IJseiland', emoji: '🍦', sounds: ['z', 'ij', 'h'],
    words: [w('ijs', 'ij-s', '🍦'), w('hoed', 'h-oe-d', '🎩'), w('zeep', 'z-ee-p', '🧼'), w('zes', 'z-e-s', '6️⃣'), w('boek', 'b-oe-k', '📖')],
  },
  {
    name: 'Zonne-eiland', emoji: '☀️', sounds: ['o', 'w', 'l'],
    words: [w('zon', 'z-o-n', '☀️'), w('vos', 'v-o-s', '🦊'), w('sok', 's-o-k', '🧦'), w('pop', 'p-o-p', '🪆'), w('wolk', 'w-o-l-k', '☁️'), w('bel', 'b-e-l', '🔔'), w('hond', 'h-o-n-d', '🐕'), w('melk', 'm-e-l-k', '🥛')],
  },
  {
    name: 'Muizeneiland', emoji: '🐭', sounds: ['a', 'ui', 'g'],
    words: [w('kat', 'k-a-t', '🐈'), w('bal', 'b-a-l', '⚽'), w('muis', 'm-ui-s', '🐭'), w('huis', 'h-ui-s', '🏠'), w('duim', 'd-ui-m', '👍'), w('tas', 't-a-s', '👜'), w('lamp', 'l-a-m-p', '💡')],
  },
  {
    name: 'Neuzeneiland', emoji: '👃', sounds: ['eu', 'ie', 'j'],
    words: [w('neus', 'n-eu-s', '👃'), w('deur', 'd-eu-r', '🚪'), w('mier', 'm-ie-r', '🐜'), w('jas', 'j-a-s', '🧥'), w('jurk', 'j-u-r-k', '👗'), w('bijl', 'b-ij-l', '🪓')],
  },
  {
    name: 'Feesteiland', emoji: '🎉', sounds: ['ei', 'f', 'ou'],
    words: [w('ei', 'ei', '🥚'), w('geit', 'g-ei-t', '🐐'), w('fiets', 'f-ie-t-s', '🚲'), w('touw', 't-ou-w', '🪢'), w('feest', 'f-ee-s-t', '🎉'), w('muis', 'm-ui-s', '🐭'), w('vlag', 'v-l-a-g', '🚩')],
  },
]

/** Every sound learned up to and including this island. */
export function soundsUpTo(islandIndex: number): Sound[] {
  return ISLANDS.slice(0, islandIndex + 1).flatMap(i => i.sounds)
}

export const ALL_SOUNDS: Sound[] = soundsUpTo(ISLANDS.length - 1)

export const ALL_WORDS: string[] = [...new Set(ISLANDS.flatMap(i => i.words.map(x => x.word)))]

/** A word to remember each sound by: "mmm, van maan". */
export const KEY_WORDS: Record<Sound, string> = {
  m: 'maan', aa: 'kaas', n: 'neus', s: 'sok', k: 'kip', r: 'roos', oo: 'boot', v: 'vis',
  i: 'vis', p: 'pop', e: 'pen', t: 'tent', ee: 'beer', b: 'bus', d: 'deur', oe: 'boek',
  u: 'bus', z: 'zon', ij: 'ijs', h: 'huis', o: 'pop', w: 'wolk', l: 'lamp', a: 'kat',
  ui: 'muis', g: 'geit', eu: 'neus', ie: 'mier', j: 'jas', ei: 'ei', f: 'fiets', ou: 'touw',
}
