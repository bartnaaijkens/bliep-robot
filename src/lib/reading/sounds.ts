import { NUMBER_WORDS, SOUND_SPEECH, numberFile, soundFile, wordFile } from './speech'

/**
 * Plays the recorded sound and word clips. One shared <audio> element, unlocked on the
 * first tap, because iOS only lets audio play later (after the voice) once it has played
 * from a tap.
 */
let el: HTMLAudioElement | null = null
const audio = () => (el ??= new Audio())

export function unlockAudio(): void {
  const a = audio()
  if (a.dataset.unlocked) return
  a.dataset.unlocked = '1'
  a.muted = true
  a.play().catch(() => { /* nothing loaded yet: fine */ }).finally(() => { a.pause(); a.muted = false })
}

function play(url: string): Promise<boolean> {
  return new Promise(resolve => {
    const a = audio()
    a.pause()
    a.muted = false
    a.src = url
    a.onended = () => resolve(true)
    a.onerror = () => resolve(false)
    a.play().catch(() => resolve(false))
  })
}

export function stopAudio(): void {
  if (el) { el.onended = null; el.onerror = null; el.pause() }
}

/** Plays a sound like "mmm"; false if the clip could not play, so the caller can fall back. */
export const playSound = (sound: string) => play(soundFile(sound))
export const playWord = (word: string) => play(wordFile(word))
export const playNumber = (n: number) => play(numberFile(n))
export const numberFallback = (n: number) => NUMBER_WORDS[n] ?? String(n)

/** What the browser voice says when there is no clip. */
export const soundFallback = (sound: string) => SOUND_SPEECH[sound]?.say ?? sound

/** Speech for the reading screens; the app makes Bliep move while it talks. */
export interface ReadingVoice {
  say: (text: string) => Promise<void>
  sound: (sound: string) => Promise<void>
  word: (word: string) => Promise<void>
  number: (n: number) => Promise<void>
}
