import { useEffect, useRef } from 'react'
import { BliepCharacter } from '../../components/BliepCharacter'
import { TEXTS } from '../lib/content/texts'
import { correctText, currentQuestion } from '../lib/session'
import type { DaySession } from '../lib/session'
import type { Given, Question } from '../lib/types'
import { JumpLine } from './JumpLine'
import { ClockPad, LetterPad, NumberPad } from './Pads'
import { ReadingView } from './ReadingView'
import { ShapeGrid, VisualView } from './VisualView'

interface Props {
  session: DaySession
  hasVoice: boolean
  speak: (text: string) => void
  onAnswer: (g: Given) => void
  onNext: () => void
  onExit: () => void
}

const PRAISE = ['Super!', 'Goed zo!', 'Raak!', 'Knap gedaan!', 'Ja, dat klopt!', 'Geweldig!']

/** Turns symbols into words, so the voice reads sums well. */
const spoken = (s: string) => s
  .replace(/ × /g, ' keer ').replace(/ : /g, ' gedeeld door ').replace(/ − /g, ' min ').replace(/ \+ /g, ' plus ')
  .replace(/ =$/, ' is?').replace(/€ (\d+),(\d\d)/g, '$1 euro $2').replace(/€ (\d+)/g, '$1 euro')
  .replace(/(\d\d):00/g, '$1 uur').replace(/(\d\d):(\d\d)/g, '$1 uur $2').replace(/·/g, ',')

function Choices({ q, session, onAnswer }: { q: Extract<Question, { kind: 'choice' }>; session: DaySession; onAnswer: (g: Given) => void }) {
  const fb = session.feedback
  const given = fb?.given.kind === 'choice' ? fb.given.index : -1
  const settled = !!fb && fb.kind !== 'try-again'
  return (
    <div className={q.shapes ? 'choices shapes' : 'choices'}>
      {q.options.map((o, i) => {
        const cls = settled && i === q.correct ? 'good' : i === given && i !== q.correct ? 'bad' : ''
        return (
          <button type="button" key={i} className={cls} disabled={settled || i === given} onClick={() => onAnswer({ kind: 'choice', index: i })}>
            {q.shapes ? <><b>{o}</b><ShapeGrid shape={q.shapes[i]} cell={q.shapes[i].length > 3 ? 20 : 26} /></> : o}
          </button>
        )
      })}
    </div>
  )
}

export function BlockRunner({ session, hasVoice, speak, onAnswer, onNext, onExit }: Props) {
  const q = currentQuestion(session)
  const block = session.blocks[session.block]
  const text = block.textId ? TEXTS.find(t => t.id === block.textId) : undefined
  const fb = session.feedback
  const settled = !!fb && fb.kind !== 'try-again'
  const dictation = q.kind === 'dictation' && hasVoice
  const sayWord = () => { if (q.kind === 'dictation') speak(`${q.sentence} Schrijf op: ${q.word}.`) }

  // Read each dictation word aloud once when it appears.
  const said = useRef('')
  useEffect(() => {
    if (!dictation || said.current === q.id) return
    said.current = q.id
    sayWord()
  })

  // Enter also goes on after feedback, for those with a keyboard.
  useEffect(() => {
    if (!settled) return
    const on = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); onNext() } }
    const timer = setTimeout(() => window.addEventListener('keydown', on), 250)
    return () => { clearTimeout(timer); window.removeEventListener('keydown', on) }
  }, [settled, onNext])

  // For a story, arcs in the hint would give away whether it is plus or minus.
  const showJumps = !!q.jumps && !!fb && fb.kind !== 'direct' && (settled || !!q.bare)

  const praise = PRAISE[(session.block * 7 + session.index) % PRAISE.length]
  const mood = !fb ? 'idle' : fb.kind === 'direct' || fb.kind === 'hint-ok' ? 'speaking' : 'thinking'

  const input = (
    <>
      {q.kind === 'number' && <NumberPad key={`${q.id}-${session.attempt}`} question={q} disabled={settled} onSubmit={values => onAnswer({ kind: 'number', values })} />}
      {q.kind === 'clock' && <ClockPad key={q.id} disabled={settled} onSubmit={(h, m) => onAnswer({ kind: 'clock', h, m })} />}
      {q.kind === 'choice' && <Choices key={q.id} q={q} session={session} onAnswer={onAnswer} />}
      {q.kind === 'dictation' && (hasVoice
        ? <LetterPad key={q.id} disabled={settled} onSubmit={word => onAnswer({ kind: 'dictation', word })} />
        : <div className="choices">
            {q.options.map(o => (
              <button type="button" key={o} disabled={settled || (fb?.given.kind === 'dictation' && fb.given.word === o)}
                className={settled && o === q.word ? 'good' : ''} onClick={() => onAnswer({ kind: 'dictation', word: o })}>{o}</button>
            ))}
          </div>)}
    </>
  )

  return (
    <div className="runner">
      <header className="bar">
        <button type="button" className="round" onClick={onExit} aria-label="Terug naar de kaart">✕</button>
        <strong>{block.emoji} {block.title}</strong>
        <div className="dots" aria-label={`Vraag ${session.index + 1} van ${block.questions.length}`}>
          {block.questions.map((x, i) => <i key={x.id + i} className={i < session.index ? 'done' : i === session.index ? 'now' : ''} />)}
        </div>
      </header>

      <main className={`stage${text ? ' reading' : ''}`}>
        <section className="card question">
          {text
            ? <ReadingView text={text} opening={q.kind === 'choice' && !!q.predict} />
            : <>
                {q.retry && <span className="tag">Nog een keer zo’n vraag</span>}
                <p className={`prompt${q.bare && !q.prompt.includes('\n') && q.prompt.length < 24 ? ' sum' : ''}`}>
                  {q.kind === 'dictation' && !hasVoice ? `Welk woord is goed geschreven?\n${q.sentence.replace(new RegExp(`\\b${q.word}\\b`, 'i'), '……')}` : q.prompt}
                </p>
                {q.visual && <div className="visual"><VisualView visual={q.visual} /></div>}
                {showJumps && <JumpLine jumps={q.jumps!} hint={!settled} />}
                {dictation && <button type="button" className="speak-big" onClick={sayWord}>🔊<span>Nog een keer</span></button>}
                <div className="extras">
                  {hasVoice && q.kind !== 'dictation' && <button type="button" className="speak" onClick={() => speak(spoken(q.prompt))}>🔊 Lees voor</button>}
                  {q.paper && <span className="paper">✏️ Pak een kladblaadje!</span>}
                </div>
              </>}
        </section>
        <section className="card answer">
          {text && <p className="prompt small">{q.prompt}</p>}
          {input}
        </section>
      </main>

      <footer className={`feedback ${fb?.kind ?? ''}`} aria-live="polite">
        <BliepCharacter size={84} state={mood} />
        {!fb && <p>{session.exam ? 'Toetsstand: kies het antwoord waar je het zekerst van bent.' : 'Neem rustig de tijd.'}</p>}
        {fb?.kind === 'try-again' && <p><b>Bijna! Probeer het nog een keer.</b> {q.hint}</p>}
        {fb?.kind === 'direct' && <p><b>{praise}</b></p>}
        {fb?.kind === 'hint-ok' && <p><b>{praise} Goed doorgezet.</b> {q.explanation}</p>}
        {fb?.kind === 'wrong' && <p><b>Het goede antwoord is: {correctText(q)}.</b> {q.explanation}</p>}
        {settled && <button type="button" className="primary" onClick={onNext}>Verder</button>}
      </footer>
    </div>
  )
}
