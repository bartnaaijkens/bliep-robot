/**
 * How each sound should be spoken: the input for the one-off recording script
 * (scripts/make-reading-audio.ts) and the fallback for the browser voice.
 * No imports, so Node can run the script on this file directly.
 */
export interface SoundSpeech {
  say: string   // what the voice reads: a phonetic spelling, like on school sound posters
  like: string  // a word the sound is heard in
  how: string   // how a teacher says it
}

const SHORT = 'een korte klinker: heel kort en krachtig, niet uitrekken'
const LONG = 'een lange klinker: rustig en duidelijk aangehouden'
const DUO = 'een tweeklank: één vloeiende klank'
const HUM = 'een zoemende medeklinker die je kunt aanhouden: ongeveer een seconde, zonder klinker ervoor of erna'
const STOP = 'een plofklank: zo kort mogelijk, alleen het plofje, zonder "uh" erachter (dus niet "kuh" maar /k/)'

export const SOUND_SPEECH: Record<string, SoundSpeech> = {
  m: { say: 'mmm', like: 'maan', how: HUM },
  n: { say: 'nnn', like: 'neus', how: HUM },
  s: { say: 'sss', like: 'sok', how: HUM },
  r: { say: 'rrr', like: 'roos', how: HUM },
  v: { say: 'vvv', like: 'vis', how: HUM },
  z: { say: 'zzz', like: 'zon', how: HUM },
  f: { say: 'fff', like: 'fiets', how: HUM },
  l: { say: 'lll', like: 'lamp', how: HUM },
  g: { say: 'ggg', like: 'geit', how: 'de Nederlandse g als in "geit": een schurende keelklank die je aanhoudt, zonder klinker' },
  h: { say: 'hhh', like: 'huis', how: 'alleen een zachte zucht, zoals warme adem op je hand, zonder klinker' },
  w: { say: 'www', like: 'wolk', how: 'de w als in "wolk", kort aangehouden, zonder klinker erachter' },
  j: { say: 'j', like: 'jas', how: 'de j als in "jas", kort, zonder klinker erachter (niet "jee" of "ja")' },
  k: { say: 'k', like: 'kip', how: STOP },
  p: { say: 'p', like: 'pop', how: STOP },
  t: { say: 't', like: 'tent', how: STOP },
  b: { say: 'b', like: 'bus', how: STOP },
  d: { say: 'd', like: 'deur', how: STOP },
  a: { say: 'ah', like: 'kat', how: SHORT },
  e: { say: 'eh', like: 'pen', how: SHORT },
  i: { say: 'ih', like: 'vis', how: SHORT },
  o: { say: 'oh', like: 'zon', how: SHORT },
  u: { say: 'uh', like: 'bus', how: SHORT + ' (de u uit "bus", niet de uu uit "muur")' },
  aa: { say: 'aah', like: 'kaas', how: LONG },
  ee: { say: 'ee', like: 'beer', how: LONG },
  oo: { say: 'oo', like: 'boot', how: LONG },
  oe: { say: 'oe', like: 'boek', how: 'de oe uit "boek", één klank' },
  ie: { say: 'ie', like: 'mier', how: 'de ie uit "mier", één klank' },
  eu: { say: 'eu', like: 'neus', how: 'de eu uit "neus", één klank' },
  ui: { say: 'ui', like: 'muis', how: DUO },
  ij: { say: 'ij', like: 'ijs', how: DUO + ' (klinkt hetzelfde als ei)' },
  ei: { say: 'ei', like: 'ei', how: DUO + ' (klinkt hetzelfde als ij)' },
  ou: { say: 'ou', like: 'touw', how: DUO + ' (klinkt hetzelfde als au)' },
  au: { say: 'au', like: 'pauw', how: DUO + ' (klinkt hetzelfde als ou)' },
  uu: { say: 'uu', like: 'vuur', how: LONG + ' (de uu uit "vuur", niet de u uit "bus")' },
  sch: { say: 'sg', like: 'schip', how: 'de begin-klank van "schip": een s en een schurende g direct achter elkaar, "sg", zonder klinker' },
  ng: { say: 'ng', like: 'ring', how: 'de neusklank aan het eind van "ring", aangehouden, zonder g-klank en zonder klinker' },
  nk: { say: 'nk', like: 'bank', how: 'het eind van "bank": de ng-neusklank met een kort k-plofje erachter, zonder klinker' },
}

/** Instructions for the recording voice when it speaks a single sound. */
export const soundInstructions = (sound: string) => {
  const s = SOUND_SPEECH[sound]
  return 'Je bent een juf in groep 3 in Nederland en doet een letterklank voor aan kinderen van 5. '
    + `Spreek ALLEEN deze ene klank uit: de klank die je hoort in het woord "${s.like}". Het is ${s.how}. `
    + 'Zeg nooit de letternaam (niet "em", "es", "kaa", "bee") en zeg geen woord of zin. Nederlandse uitspraak.'
}

export const WORD_INSTRUCTIONS = 'Je bent een vriendelijke juf in groep 3 in Nederland. Spreek dit ene Nederlandse woord rustig en duidelijk uit voor een kind van 5.'

/** Numbers 0 to 30 as Dutch words, for the recording and the browser voice. */
export const NUMBER_WORDS = [
  'nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien',
  'elf', 'twaalf', 'dertien', 'veertien', 'vijftien', 'zestien', 'zeventien', 'achttien', 'negentien', 'twintig',
  'eenentwintig', 'tweeëntwintig', 'drieëntwintig', 'vierentwintig', 'vijfentwintig',
  'zesentwintig', 'zevenentwintig', 'achtentwintig', 'negenentwintig', 'dertig',
]

export const NUMBER_INSTRUCTIONS = 'Je bent een vriendelijke juf in Nederland. Zeg dit ene getal rustig, duidelijk en vrolijk voor een kind van 5.'

export const numberFile = (n: number) => `/audio/numbers/${n}.mp3`
export const soundFile = (sound: string) => `/audio/reading/klanken/${sound}.mp3`
export const wordFile = (word: string) => `/audio/reading/woorden/${word}.mp3`
