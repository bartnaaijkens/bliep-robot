import { useEffect, useRef, useState } from 'react'
import type { BliepPalette, BgPalette } from '../../lib/palettes'
import type { ReadingVoice } from '../../lib/reading/sounds'
import type { ReadingTask } from '../../lib/reading/session'
import { BigButton, LetterTile, wait } from './ui'

interface Props {
  task: Extract<ReadingTask, { kind: 'blend' }>
  voice: ReadingVoice
  onDone: (firstTry: boolean) => void
  c: BliepPalette
  bg: BgPalette
}

type Step = 'chop' | 'glue' | 'pick'

/**
 * "Hakken en plakken": tap the sounds of a word left to right, glue them into
 * the word, then pick the picture that goes with it.
 */
export function ReadingBlend({ task, voice, onDone, c, bg }: Props) {
  const { word, options } = task
  const [next, setNext] = useState(0)          // the tile to tap next
  const [step, setStep] = useState<Step>('chop')
  const [picked, setPicked] = useState<Record<string, 'right' | 'wrong' | 'hint'>>({})
  const [busy, setBusy] = useState(false)
  const misses = useRef(0)

  useEffect(() => {
    void voice.say('Tik op de letters en lees het woord.')
  }, [task, voice])

  const tapTile = async (i: number) => {
    if (step !== 'chop' || i !== next || busy) return
    setBusy(true)
    await voice.sound(word.sounds[i])
    setBusy(false)
    if (i + 1 === word.sounds.length) {
      setStep('glue')
    }
    setNext(i + 1)
  }

  const glue = async () => {
    setBusy(true)
    for (const s of word.sounds) {
      await voice.sound(s)
      await wait(80)
    }
    setStep('pick')
    await voice.word(word.word)
    await voice.say('Welk plaatje hoort erbij?')
    setBusy(false)
  }

  const pick = async (emoji: string) => {
    if (step !== 'pick' || busy) return
    if (emoji === word.emoji) {
      setBusy(true)
      setPicked({ [emoji]: 'right' })
      await voice.word(word.word)
      onDone(misses.current === 0)
      return
    }
    misses.current++
    setBusy(true)
    if (misses.current === 1) {
      setPicked(p => ({ ...p, [emoji]: 'wrong' }))
      await voice.say('Hmm, lees nog eens.')
      await voice.word(word.word)
      setBusy(false)
    } else {
      setPicked({ [emoji]: 'wrong', [word.emoji]: 'hint' })
      await voice.say('Kijk, het is deze!')
      await voice.word(word.word)
      await wait(400)
      onDone(false)
    }
  }

  const glued = step !== 'chop' && step !== 'glue'

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, animation: 'rd-in 0.3s ease-out' }}>
      {/* The word as tiles: apart while chopping, together once glued */}
      <div style={{ display: 'flex', gap: glued ? 0 : 10, transition: 'gap 0.5s ease', justifyContent: 'center' }}>
        {word.sounds.map((s, i) => (
          <LetterTile
            key={i} label={s} size={76} c={c}
            state={glued ? 'right' : i < next ? 'lit' : i === next && step === 'chop' ? 'hint' : 'plain'}
            onClick={() => void tapTile(i)}
            disabled={step !== 'chop' || i !== next}
            style={glued ? { borderRadius: 0, ...(i === 0 ? { borderTopLeftRadius: 18, borderBottomLeftRadius: 18 } : {}), ...(i === word.sounds.length - 1 ? { borderTopRightRadius: 18, borderBottomRightRadius: 18 } : {}) } : undefined}
          />
        ))}
      </div>

      {step === 'glue' && (
        <BigButton onClick={() => void glue()} c={c} disabled={busy}>Plak! 🧲</BigButton>
      )}

      {step === 'pick' && (
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
          {options.map(emoji => {
            const st = picked[emoji]
            return (
              <button key={emoji} onClick={() => void pick(emoji)} disabled={busy} style={{
                width: 92, height: 92, borderRadius: 22, cursor: 'pointer', fontSize: 54, lineHeight: 1,
                background: st === 'right' ? '#d4f5dc' : st === 'wrong' ? '#fde8d0' : '#fff',
                border: `3px solid ${st === 'right' ? '#2BA37A' : st === 'hint' ? '#FFC94D' : bg.line}`,
                animation: st === 'wrong' ? 'rd-wobble 0.45s ease' : st === 'hint' ? 'rd-glow 1s ease-in-out infinite' : 'none',
                opacity: st === 'wrong' ? 0.5 : 1,
              }}>{emoji}</button>
            )
          })}
        </div>
      )}
    </div>
  )
}
