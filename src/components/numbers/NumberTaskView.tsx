import { useEffect, useRef, useState } from 'react'
import type { BliepPalette, BgPalette } from '../../lib/palettes'
import type { ReadingVoice } from '../../lib/reading/sounds'
import type { NumberTask } from '../../lib/numbers/session'
import { LetterTile, SpeakerButton, wait } from '../reading/ui'
import type { TileState } from '../reading/ui'
import { RollingDice } from './Dice'

type PickTask = Exclude<NumberTask, { kind: 'trace' }>

interface Props {
  task: PickTask
  voice: ReadingVoice
  onDone: (firstTry: boolean) => void
  c: BliepPalette
  bg: BgPalette
}

/**
 * The number tasks that end in tapping a number: hear it, count things,
 * read the pips of a die, or say what comes next.
 */
export function NumberTaskView({ task, voice, onDone, c, bg }: Props) {
  const [states, setStates] = useState<Record<number, TileState>>({})
  const [locked, setLocked] = useState(task.kind === 'dice') // wait until the dice land
  const [counted, setCounted] = useState<number[]>([])       // things tapped while counting
  const [lit, setLit] = useState<number | null>(null)         // thing lit while Bliep counts along
  const misses = useRef(0)

  const total = task.kind === 'dice' ? task.dice.reduce((a, b) => a + b, 0) : task.target

  useEffect(() => {
    if (task.kind === 'hear') void voice.say('Welk getal hoor je?').then(() => voice.number(task.target))
    if (task.kind === 'count') void voice.say('Hoeveel zijn het er? Tik ze aan om te tellen.')
    if (task.kind === 'next') void countShown()
    // dice: the question comes when they land
  }, [task, voice])

  async function countShown() {
    if (task.kind !== 'next') return
    await voice.say('Tel mee!')
    for (const n of task.shown) await voice.number(n)
    await voice.say('Welk getal komt erna?')
  }

  const diceLanded = () => {
    setLocked(false)
    void voice.say(task.kind === 'dice' && task.dice.length > 1 ? 'Hoeveel ogen zijn het samen?' : 'Hoeveel ogen gooi ik?')
  }

  /** Bliep counts the things one by one; full rows of ten go in one go. */
  async function countAlong() {
    if (task.kind !== 'count') return
    const tens = Math.floor(total / 10)
    for (let t = 1; t <= tens; t++) {
      setLit(t * 10 - 1)
      await voice.number(t * 10)
    }
    for (let i = tens * 10; i < total; i++) {
      setLit(i)
      await voice.number(i + 1)
    }
    setLit(null)
  }

  const tapThing = (i: number) => {
    if (counted.includes(i)) return
    const next = [...counted, i]
    setCounted(next)
    void voice.number(next.length)
  }

  const answer = async (n: number) => {
    if (locked) return
    if (n === task.target) {
      setLocked(true)
      setStates({ [n]: 'right' })
      await voice.number(n)
      onDone(misses.current === 0)
      return
    }
    misses.current++
    setLocked(true)
    setStates(s => ({ ...s, [n]: 'wrong' }))
    if (misses.current === 1) {
      if (task.kind === 'hear') { await voice.say('Bijna! Luister nog eens.'); await voice.number(task.target) }
      if (task.kind === 'count') { await voice.say('Bijna! Tel maar met mij mee.'); await countAlong() }
      if (task.kind === 'dice') await voice.say(task.dice.length > 1 ? 'Bijna! Tel alle ogen nog eens.' : 'Bijna! Tel de ogen nog eens.')
      if (task.kind === 'next') await countShown()
      setStates(s => ({ ...s, [n]: 'used' }))
      setLocked(false)
    } else {
      setStates({ [n]: 'used', [task.target]: 'hint' })
      await voice.say('Kijk, het is deze:')
      await voice.number(task.target)
      await wait(400)
      onDone(false)
    }
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, animation: 'rd-in 0.3s ease-out' }}>
      {task.kind === 'hear' && <SpeakerButton onClick={() => void voice.number(task.target)} c={c} />}

      {task.kind === 'dice' && <RollingDice dice={task.dice} onLanded={diceLanded} />}

      {task.kind === 'next' && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {task.shown.map(n => (
            <span key={n} style={{
              minWidth: 56, height: 62, borderRadius: 14, background: '#fff', border: `2px solid ${bg.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px',
              fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 34, color: c.deepBlue,
            }}>{n}</span>
          ))}
          <span style={{
            minWidth: 56, height: 62, borderRadius: 14, border: '3px dashed #FFC94D', background: '#FFF8E0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 34, color: '#E8A400',
          }}>{states[task.target] === 'right' ? task.target : '?'}</span>
        </div>
      )}

      {task.kind === 'count' && (
        // Grouped in rows of ten (two rows of five), like the ten-frames used at school.
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 360 }}>
          {Array.from({ length: Math.ceil(total / 10) }, (_, f) => (
            <div key={f} style={{
              display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, padding: 6,
              borderRadius: 14, background: lit !== null && Math.floor(lit / 10) === f && lit % 10 === 9 ? '#FFF4C7' : bg.soft,
              boxShadow: `inset 0 0 0 1.5px ${bg.line}`,
            }}>
              {Array.from({ length: 10 }, (_, j) => {
                const i = f * 10 + j
                if (i >= total) return <div key={j} style={{ width: total > 10 ? 30 : 44, height: total > 10 ? 30 : 44 }} />
                const isCounted = counted.includes(i)
                const isLit = lit !== null && (lit === i || (lit % 10 === 9 && Math.floor(lit / 10) === f))
                const size = total > 10 ? 30 : 44
                return (
                  <button key={j} onClick={() => tapThing(i)} style={{
                    width: size, height: size, padding: 0, border: 'none', borderRadius: 10, cursor: 'pointer',
                    background: isLit ? '#FFE38A' : isCounted ? '#d4f5dc' : 'transparent',
                    fontSize: size * 0.72, lineHeight: 1, position: 'relative',
                  }}>
                    {task.emoji}
                    {isCounted && total <= 10 && (
                      <span style={{
                        position: 'absolute', right: -4, top: -4, minWidth: 18, height: 18, borderRadius: 9,
                        background: c.blue, color: '#fff', fontSize: 11, fontWeight: 800, lineHeight: '18px',
                        fontFamily: '"Nunito", system-ui',
                      }}>{counted.indexOf(i) + 1}</span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {task.options.map(n => (
          <LetterTile key={n} label={String(n)} state={states[n]} size={78} onClick={() => void answer(n)} disabled={locked} c={c} />
        ))}
      </div>
    </div>
  )
}
