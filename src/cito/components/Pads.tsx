import { useEffect, useState } from 'react'
import type { Question } from '../lib/types'
import { AnalogClock } from './AnalogClock'

/** Lets a connected keyboard work as well; the tablet uses the buttons. */
function useKeys(handler: (key: string) => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Enter') e.preventDefault()
      handler(e.key)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })
}

interface NumberPadProps {
  question: Extract<Question, { kind: 'number' }>
  disabled: boolean
  onSubmit: (values: number[]) => void
}

export function NumberPad({ question, disabled, onSubmit }: NumberPadProps) {
  const { fields, sep } = question
  const [values, setValues] = useState<string[]>(() => fields.map(() => ''))
  const [active, setActive] = useState(0)

  const press = (key: string) => {
    if (disabled) return
    if (/^\d$/.test(key)) {
      const max = fields[active].pad ? 2 : 4
      if (values[active].length >= max) return
      const next = values[active] + key
      setValues(values.map((v, i) => (i === active ? next : v)))
      // Times and cents have two digits: go on to the next box by itself.
      if (fields[active].pad && next.length === 2 && active < fields.length - 1) setActive(active + 1)
    } else if (key === 'Backspace') {
      if (values[active] === '' && active > 0) setActive(active - 1)
      else setValues(values.map((v, i) => (i === active ? v.slice(0, -1) : v)))
    } else if (key === 'Enter') {
      const empty = values.findIndex(v => v === '')
      if (empty >= 0) setActive(empty)
      else onSubmit(values.map(Number))
    }
  }
  useKeys(press)
  const full = values.every(v => v !== '')

  return (
    <div className="pad">
      <div className="fields">
        {fields.map((f, i) => (
          <span key={i} className="field-group">
            {i > 0 && sep && <b className="sep">{sep}</b>}
            {f.before && <span>{f.before}</span>}
            <button type="button" className={`field${i === active && !disabled ? ' active' : ''}`} onClick={() => setActive(i)} aria-label={`Antwoordvak ${i + 1}`}>
              {values[i] || ' '}
            </button>
            {f.after && <span>{f.after}</span>}
          </span>
        ))}
      </div>
      <div className="keys">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(k => (
          <button type="button" key={k} disabled={disabled} onClick={() => press(k)}>{k}</button>
        ))}
        <button type="button" disabled={disabled} onClick={() => press('Backspace')} aria-label="Wis">⌫</button>
        <button type="button" disabled={disabled} onClick={() => press('0')}>0</button>
        <button type="button" className="ok" disabled={disabled || values.every(v => v === '')} onClick={() => press('Enter')}>{full ? 'OK' : '→'}</button>
      </div>
    </div>
  )
}

export function LetterPad({ disabled, onSubmit }: { disabled: boolean; onSubmit: (word: string) => void }) {
  const [word, setWord] = useState('')
  const press = (key: string) => {
    if (disabled) return
    if (/^[a-z]$/i.test(key)) setWord(w => (w.length < 18 ? w + key.toLowerCase() : w))
    else if (/^['’‘`´]$/.test(key)) setWord(w => (w.length < 18 ? w + "'" : w))
    else if (key === 'Backspace') setWord(w => w.slice(0, -1))
    else if (key === 'Enter' && word) onSubmit(word)
  }
  useKeys(press)
  return (
    <div className="pad letters">
      <div className="word" aria-live="polite">{word || ' '}</div>
      {['qwertyuiop', "asdfghjkl'", 'zxcvbnm'].map((row, i) => (
        <div className="letter-row" key={row}>
          {[...row].map(k => <button type="button" key={k} disabled={disabled} onClick={() => press(k)}>{k}</button>)}
          {i === 2 && <button type="button" className="wide-key" disabled={disabled} onClick={() => press('Backspace')} aria-label="Wis">⌫</button>}
        </div>
      ))}
      <button type="button" className="primary" disabled={disabled || !word} onClick={() => press('Enter')}>Klaar</button>
    </div>
  )
}

export function ClockPad({ disabled, onSubmit }: { disabled: boolean; onSubmit: (h: number, m: number) => void }) {
  const [time, setTime] = useState({ h: 0, m: 0 })
  const hour = (d: number) => setTime(t => ({ ...t, h: (t.h + d + 12) % 12 }))
  const minute = (d: number) => setTime(t => ({ ...t, m: (t.m + d + 60) % 60 }))
  return (
    <div className="pad clock-pad">
      <AnalogClock h={time.h} m={time.m} onChange={disabled ? undefined : (h, m) => setTime({ h, m })} />
      <div className="clock-buttons">
        <span className="hand-hour">kleine wijzer</span>
        <button type="button" disabled={disabled} onClick={() => hour(-1)} aria-label="Kleine wijzer terug">◀</button>
        <button type="button" disabled={disabled} onClick={() => hour(1)} aria-label="Kleine wijzer vooruit">▶</button>
        <span className="hand-minute">grote wijzer</span>
        <button type="button" disabled={disabled} onClick={() => minute(-5)} aria-label="Grote wijzer terug">◀</button>
        <button type="button" disabled={disabled} onClick={() => minute(5)} aria-label="Grote wijzer vooruit">▶</button>
      </div>
      <button type="button" className="primary" disabled={disabled} onClick={() => onSubmit(time.h, time.m)}>Klaar</button>
    </div>
  )
}
