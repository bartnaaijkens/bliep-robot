/**
 * How each sound should be spoken: the input for the one-off recording script
 * (scripts/make-reading-audio.ts) and the fallback for the browser voice.
 * No imports, so Node can run the script on this file directly.
 */
export interface SoundSpeech {
  say: string   // what the voice reads
  like: string  // a word the sound is heard in
}

export const SOUND_SPEECH: Record<string, SoundSpeech> = {
  m: { say: 'mmm', like: 'maan' },
  n: { say: 'nnn', like: 'neus' },
  s: { say: 'sss', like: 'sok' },
  r: { say: 'rrr', like: 'roos' },
  v: { say: 'vvv', like: 'vis' },
  z: { say: 'zzz', like: 'zon' },
  f: { say: 'fff', like: 'fiets' },
  l: { say: 'lll', like: 'lamp' },
  g: { say: 'ggg', like: 'geit' },
  h: { say: 'h', like: 'huis' },
  w: { say: 'w', like: 'wolk' },
  j: { say: 'j', like: 'jas' },
  k: { say: 'k', like: 'kip' },
  p: { say: 'p', like: 'pop' },
  t: { say: 't', like: 'tent' },
  b: { say: 'b', like: 'bus' },
  d: { say: 'd', like: 'deur' },
  aa: { say: 'aa', like: 'kaas' },
  oo: { say: 'oo', like: 'boot' },
  ee: { say: 'ee', like: 'beer' },
  oe: { say: 'oe', like: 'boek' },
  ui: { say: 'ui', like: 'muis' },
  ij: { say: 'ij', like: 'ijs' },
  eu: { say: 'eu', like: 'neus' },
  ie: { say: 'ie', like: 'mier' },
  ei: { say: 'ei', like: 'ei' },
  ou: { say: 'ou', like: 'touw' },
  a: { say: 'a', like: 'kat' },
  e: { say: 'e', like: 'pen' },
  i: { say: 'i', like: 'vis' },
  o: { say: 'o', like: 'zon' },
  u: { say: 'u', like: 'bus' },
}

/** Instructions for the recording voice when it speaks a single sound. */
export const soundInstructions = (sound: string) => {
  const s = SOUND_SPEECH[sound]
  return `Je bent een vriendelijke juf in groep 3 in Nederland. Spreek alleen de letterklank uit zoals je die aan kleuters voordoet: `
    + `de klank die je hoort aan het begin of in het midden van het woord "${s.like}". `
    + `Niet de letternaam (dus niet "em", "es" of "kaa"), geen woord, geen extra klinker erachter. Kort en duidelijk, in het Nederlands.`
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
