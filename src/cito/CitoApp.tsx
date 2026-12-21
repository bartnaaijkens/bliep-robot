import { useCallback, useEffect, useState } from 'react'
import { BliepCharacter } from '../components/BliepCharacter'
import { useDutchVoice, useTTS } from '../hooks/useTTS'
import { BlockRunner } from './components/BlockRunner'
import { ParentView } from './components/ParentView'
import { Reward } from './components/Reward'
import { SpaceMap } from './components/SpaceMap'
import { SPELLING_CATEGORIES } from './lib/content/spelling'
import { DAYS } from './lib/days'
import { emptyProgress, loadProgress, saveProgress, starsFor, tally, weakTopics } from './lib/progress'
import type { Progress } from './lib/progress'
import { advance, answer, buildDay, buildPractice, isDone, personalTopics } from './lib/session'
import type { DaySession } from './lib/session'
import type { LogEntry } from './lib/types'

type Screen =
  | { name: 'map' } | { name: 'intro'; day: number } | { name: 'run' } | { name: 'pause' }
  | { name: 'reward'; day: number; log: LogEntry[]; firstTime: boolean }
  | { name: 'practice' } | { name: 'parents' } | { name: 'sound' }

const PRACTICE = [
  { title: 'Klok en tijd', emoji: '🕐', topics: ['klok-rond-half', 'klok-digitaal', 'klok-middag', 'tijdsduur', 'tijdsduur-lastig'] },
  { title: 'Verhaaltjessommen', emoji: '🧩', topics: ['verhaal-plusmin', 'verhaal-keerdelen', 'verhaal-tweestap', 'verhaal-afronden', 'verhaal-helft'] },
  { title: 'Plus en min', emoji: '➕', topics: ['plus-kaal', 'min-kaal', 'plusmin-handig'] },
  { title: 'Keer en delen', emoji: '✖️', topics: ['tafel-moeilijk', 'delen-kaal', 'keer-groot'] },
  { title: 'Geld en meten', emoji: '💶', topics: ['geld-tellen', 'wisselgeld', 'prijstabel', 'meten-omrekenen', 'kalender'] },
  { title: 'Dictee', emoji: '✏️', topics: Object.keys(SPELLING_CATEGORIES).map(t => `spelling-${t}`) },
  { title: 'Welk woord is het?', emoji: '🔎', topics: ['herken-alle'] },
]

const newSeed = () => `${Date.now()}`

export function CitoApp() {
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [screen, setScreen] = useState<Screen>({ name: 'map' })
  const { speak, stop } = useTTS()
  const voice = useDutchVoice()
  const session = progress.current

  useEffect(() => saveProgress(progress), [progress])

  const go = useCallback((s: Screen) => { stop(); window.scrollTo(0, 0); setScreen(s) }, [stop])
  const toMap = () => go({ name: 'map' })
  /** Answers of an unfinished mission are kept when she starts another one. */
  const begin = (s: DaySession) => {
    setProgress(p => ({ ...p, current: s, log: [...p.log, ...(p.current?.log ?? [])] }))
    go({ name: 'run' })
  }

  /** Stores the new session state and moves on when a block or the day is finished. */
  const update = (next: DaySession) => {
    if (!session) return
    if (!isDone(next)) {
      setProgress(p => ({ ...p, current: next }))
      if (next.block !== session.block) go({ name: 'pause' })
      return
    }
    const firstTime = next.day > 0 && !progress.completed[next.day]
    const stars = Math.max(starsFor(tally(next.log)), progress.completed[next.day]?.stars ?? 0)
    setProgress(p => ({
      ...p, current: null, log: [...p.log, ...next.log],
      completed: next.day > 0 ? { ...p.completed, [next.day]: { stars, at: Date.now() } } : p.completed,
    }))
    go({ name: 'reward', day: next.day, log: next.log, firstTime })
  }

  if (session && screen.name === 'run') return (
    <BlockRunner session={session} hasVoice={voice !== 'no'} speak={speak}
      onAnswer={g => update(answer(session, g, Date.now()))}
      onNext={() => { stop(); update(advance(session)) }}
      onExit={toMap} />
  )

  if (session && screen.name === 'pause') {
    const next = session.blocks[session.block]
    return (
      <div className="center-screen">
        <div className="card intro">
          <BliepCharacter size={150} state="speaking" />
          <h1>{session.blocks[session.block - 1].title}: klaar!</h1>
          <p>Rek je even uit. Daarna komt: <b>{next.emoji} {next.title}</b></p>
          <div className="row">
            <button type="button" className="secondary" onClick={toMap}>Even stoppen</button>
            <button type="button" className="primary" onClick={() => go({ name: 'run' })}>Verder</button>
          </div>
        </div>
      </div>
    )
  }

  if (screen.name === 'intro') {
    const d = DAYS[screen.day - 1]
    return (
      <div className="center-screen">
        <div className="card intro">
          <BliepCharacter size={150} />
          <h1>Missie {d.day}: {d.planet}</h1>
          <ol className="plan">{d.blocks.map(b => <li key={b.title}><span>{b.emoji}</span>{b.title}</li>)}</ol>
          {d.exam && <p className="exam-note">Deze missie is in de toetsstand. Je krijgt geen hints, net als op school. Na afloop zie je wat goed ging. Moeilijke vragen horen erbij: kies dan wat jij het beste vindt.</p>}
          <div className="row">
            <button type="button" className="secondary" onClick={toMap}>Terug</button>
            <button type="button" className="primary" onClick={() => begin(buildDay(d.day, newSeed(), weakTopics(progress.log)))}>Start!</button>
          </div>
        </div>
      </div>
    )
  }

  if (screen.name === 'reward') return (
    <Reward day={screen.day} log={screen.log} firstTime={screen.firstTime} parts={Object.keys(progress.completed).length} onClose={toMap} />
  )

  if (screen.name === 'practice') return (
    <div className="center-screen">
      <div className="card intro">
        <h1>Vrij oefenen</h1>
        <p>Kies een onderdeel. Je krijgt 10 vragen.</p>
        <div className="choices practice-list">
          <button type="button" className="good" onClick={() => begin(buildPractice('Speciaal voor jou', personalTopics(weakTopics(progress.log), 10), newSeed()))}>🎯 Speciaal voor jou</button>
          {PRACTICE.map(p => <button type="button" key={p.title} onClick={() => begin(buildPractice(p.title, p.topics, newSeed()))}>{p.emoji} {p.title}</button>)}
        </div>
        <button type="button" className="secondary" onClick={toMap}>Terug</button>
      </div>
    </div>
  )

  if (screen.name === 'sound') return (
    <div className="center-screen">
      <div className="card intro">
        <h1>Geluid testen</h1>
        <BliepCharacter size={130} state="speaking" />
        <button type="button" className="primary" onClick={() => speak('Hoi! Ik ben Bliep. Kun je mij goed horen?')}>🔊 Laat Bliep praten</button>
        {voice === 'yes' && <p>Deze tablet heeft een Nederlandse stem. Hoor je niets? Zet dan het geluid harder.</p>}
        {voice === 'checking' && <p>Even kijken of er een Nederlandse stem is…</p>}
        {voice === 'no' && <p>Deze tablet heeft nog geen Nederlandse stem. Zoek in de instellingen van de tablet naar “tekst-naar-spraak” en installeer Nederlands. Tot die tijd kies je bij het dictee het goed geschreven woord.</p>}
        <button type="button" className="secondary" onClick={toMap}>Terug</button>
      </div>
    </div>
  )

  if (screen.name === 'parents') return (
    <ParentView progress={progress} onClose={toMap}
      onOpenDay={day => setProgress(p => ({ ...p, opened: [...p.opened, day] }))}
      onReset={() => { setProgress(emptyProgress()); toMap() }} />
  )

  return <SpaceMap progress={progress}
    onDay={day => go(session?.day === day ? { name: 'run' } : { name: 'intro', day })}
    onPractice={() => go({ name: 'practice' })} onParents={() => go({ name: 'parents' })} onSound={() => go({ name: 'sound' })} />
}
