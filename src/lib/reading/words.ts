/**
 * The reading adventure: eight islands, each teaching a few new sounds.
 * The order follows the 'kernen' of group 3 reading methods (start, kern 1 to 8):
 * sounds (not letter names), short sound-pure words first. A word only uses sounds from its island or earlier.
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
    // Just sounds and writing: too few letters yet for words with a clear picture.
    name: 'Starteiland', emoji: '🚀', sounds: ['i', 'k', 'm', 's'],
    words: [],
  },
  {
    name: 'Viseiland', emoji: '🐟', sounds: ['p', 'aa', 'r', 'e', 'v'],
    words: [w('kip', 'k-i-p', '🐔'), w('vis', 'v-i-s', '🐟'), w('mes', 'm-e-s', '🔪'), w('raam', 'r-aa-m', '🪟'), w('kaas', 'k-aa-s', '🧀'), w('vaas', 'v-aa-s', '🏺')],
  },
  {
    name: 'Maaneiland', emoji: '🌙', sounds: ['n', 't', 'ee', 'b', 'oo'],
    words: [w('maan', 'm-aa-n', '🌙'), w('roos', 'r-oo-s', '🌹'), w('boot', 'b-oo-t', '⛵'), w('beer', 'b-ee-r', '🐻'), w('peer', 'p-ee-r', '🍐'), w('pen', 'p-e-n', '🖊️'), w('tent', 't-e-n-t', '⛺'), w('boom', 'b-oo-m', '🌳')],
  },
  {
    name: 'Boekeneiland', emoji: '📖', sounds: ['d', 'oe', 'z', 'ij', 'h'],
    words: [w('boek', 'b-oe-k', '📖'), w('doos', 'd-oo-s', '📦'), w('voet', 'v-oe-t', '🦶'), w('zeep', 'z-ee-p', '🧼'), w('ijs', 'ij-s', '🍦'), w('hoed', 'h-oe-d', '🎩'), w('bed', 'b-e-d', '🛏️'), w('poes', 'p-oe-s', '🐱')],
  },
  {
    name: 'Zonne-eiland', emoji: '☀️', sounds: ['w', 'o', 'a', 'u', 'j'],
    words: [w('zon', 'z-o-n', '☀️'), w('vos', 'v-o-s', '🦊'), w('sok', 's-o-k', '🧦'), w('pop', 'p-o-p', '🪆'), w('kat', 'k-a-t', '🐈'), w('bus', 'b-u-s', '🚌'), w('jas', 'j-a-s', '🧥'), w('hond', 'h-o-n-d', '🐕')],
  },
  {
    name: 'Neuzeneiland', emoji: '👃', sounds: ['eu', 'ie', 'l', 'ou', 'uu'],
    words: [w('neus', 'n-eu-s', '👃'), w('deur', 'd-eu-r', '🚪'), w('mier', 'm-ie-r', '🐜'), w('lamp', 'l-a-m-p', '💡'), w('bal', 'b-a-l', '⚽'), w('touw', 't-ou-w', '🪢'), w('vuur', 'v-uu-r', '🔥'), w('muur', 'm-uu-r', '🧱'), w('wolk', 'w-o-l-k', '☁️')],
  },
  {
    name: 'Muizeneiland', emoji: '🐭', sounds: ['g', 'au', 'ui', 'f', 'ei'],
    words: [w('muis', 'm-ui-s', '🐭'), w('huis', 'h-ui-s', '🏠'), w('duim', 'd-ui-m', '👍'), w('geit', 'g-ei-t', '🐐'), w('ei', 'ei', '🥚'), w('fiets', 'f-ie-t-s', '🚲'), w('vlag', 'v-l-a-g', '🚩'), w('feest', 'f-ee-s-t', '🎉')],
  },
  {
    name: 'Schepeneiland', emoji: '🚢', sounds: ['sch', 'ng', 'nk'],
    words: [w('schip', 'sch-i-p', '🚢'), w('schaap', 'sch-aa-p', '🐑'), w('schoen', 'sch-oe-n', '👟'), w('ring', 'r-i-ng', '💍'), w('slang', 's-l-a-ng', '🐍'), w('bank', 'b-a-nk', '🛋️')],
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
  uu: 'vuur', au: 'pauw', sch: 'schip', ng: 'ring', nk: 'bank',
}
