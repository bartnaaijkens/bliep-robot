import { useEffect, useRef, useState } from 'react'
import type { BliepPalette, BgPalette } from '../../lib/palettes'
import type { ReadingVoice } from '../../lib/reading/sounds'
import type { ReadingTask } from '../../lib/reading/session'
import { LetterTile, SpeakerButton, wait } from './ui'
import type { TileState } from './ui'

interface Props {
  task: Extract<ReadingTask, { kind: 'build' }>
  voice: ReadingVoice
  onDone: (firstTry: boolean) => void
  c: BliepPalette
  bg: BgPalette
}

/** Writing a word: hear it, see its picture, fill the boxes with letter tiles in order. */
export function ReadingBuild({ task, voice, onDone, c, bg }: Props) {
  const { word, tiles } = task
  const [filled, setFilled] = useState(0)                 // boxes filled so far
  const [used, setUsed] = useState<number[]>([])          // tile indexes placed
  const [tileState, setTileState] = useState<Record<number, TileState>>({})
  const [busy, setBusy] = useState(false)
  const missesHere = useRef(0)
  const missesTotal = useRef(0)

  useEffect(() => {
    void voice.say('Maak het woord').then(() => voice.word(word.word))
  }, [task, voice, word.word])

  const tap = async (i: number) => {
    if (busy || used.includes(i)) return
    const needed = word.sounds[filled]
    if (tiles[i] === needed) {
      setBusy(true)
      const nextUsed = [...used, i]
      setUsed(nextUsed)
      setTileState({})
      missesHere.current = 0
      const nextFilled = filled + 1
      setFilled(nextFilled)
      await voice.sound(needed)
      if (nextFilled === word.sounds.length) {
        await wait(150)
        await voice.word(word.word)
        onDone(missesTotal.current === 0)
        return
      }
      setBusy(false)
      return
    }
    missesHere.current++
    missesTotal.current++
    setTileState({ [i]: 'wrong' })
    setBusy(true)
    if (missesHere.current >= 2) {
      // Show which tile is next and say its sound.
      const hint = tiles.findIndex((t, j) => t === needed && !used.includes(j))
      setTileState({ [hint]: 'hint' })
      await voice.say('Luister:')
      await voice.sound(needed)
    } else {
      await wait(450)
      setTileState({})
    }
    setBusy(false)
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, animation: 'rd-in 0.3s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 76, lineHeight: 1 }} aria-hidden="true">{word.emoji}</div>
        <SpeakerButton onClick={() => void voice.word(word.word)} c={c} />
      </div>

      {/* Boxes to fill */}
      <div style={{ display: 'flex', gap: 8 }}>
        {word.sounds.map((s, i) => (
          <div key={i} style={{
            minWidth: 64, height: 74, borderRadius: 16, padding: '0 8px', boxSizing: 'border-box',
            border: `3px ${i < filled ? 'solid #2BA37A' : `dashed ${i === filled ? '#FFC94D' : bg.line}`}`,
            background: i < filled ? '#d4f5dc' : '#ffffffaa',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 46, color: c.deepBlue,
            animation: i === filled - 1 ? 'rd-pop 0.35s ease' : 'none',
          }}>{i < filled ? s : ''}</div>
        ))}
      </div>

      {/* Letter tiles */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 360 }}>
        {tiles.map((t, i) => (
          <LetterTile key={i} label={t} size={64} c={c}
            state={used.includes(i) ? 'used' : tileState[i] ?? 'plain'}
            onClick={() => void tap(i)} disabled={busy}
          />
        ))}
      </div>
    </div>
  )
}
