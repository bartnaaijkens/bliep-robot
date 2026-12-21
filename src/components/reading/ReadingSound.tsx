import { useEffect, useRef, useState } from 'react'
import type { BliepPalette, BgPalette } from '../../lib/palettes'
import type { ReadingVoice } from '../../lib/reading/sounds'
import type { ReadingTask } from '../../lib/reading/session'
import { LetterTile, SpeakerButton, wait } from './ui'
import type { TileState } from './ui'

interface Props {
  task: Extract<ReadingTask, { kind: 'sound' }>
  voice: ReadingVoice
  onDone: (firstTry: boolean) => void
  c: BliepPalette
  bg: BgPalette
}

/** Bliep says a sound; the child taps its letter. */
export function ReadingSound({ task, voice, onDone, c }: Props) {
  const [states, setStates] = useState<Record<string, TileState>>({})
  const [locked, setLocked] = useState(false)
  const misses = useRef(0)

  useEffect(() => {
    void voice.say('Welke letter hoor je?').then(() => voice.sound(task.sound))
  }, [task, voice])

  const tap = async (opt: string) => {
    if (locked) return
    if (opt === task.sound) {
      setLocked(true)
      setStates({ [opt]: 'right' })
      await voice.sound(opt)
      onDone(misses.current === 0)
      return
    }
    misses.current++
    setStates(s => ({ ...s, [opt]: 'wrong' }))
    if (misses.current === 1) {
      setLocked(true)
      await voice.say('Bijna! Luister nog eens.')
      await voice.sound(task.sound)
      setStates(s => ({ ...s, [opt]: 'used' }))
      setLocked(false)
    } else {
      setLocked(true)
      setStates({ [opt]: 'used', [task.sound]: 'hint' })
      await voice.say('Kijk, deze is het.')
      await voice.sound(task.sound)
      await wait(400)
      onDone(false)
    }
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, animation: 'rd-in 0.3s ease-out' }}>
      <SpeakerButton onClick={() => void voice.sound(task.sound)} c={c} />
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
        {task.options.map(opt => (
          <LetterTile key={opt} label={opt} state={states[opt]} size={84} onClick={() => void tap(opt)} disabled={locked} c={c} />
        ))}
      </div>
    </div>
  )
}
