import { useState } from 'react'
import { BliepCharacter } from '../../components/BliepCharacter'
import { DAYS, TOTAL_DAYS } from '../lib/days'
import { bySkill, starsFor, tally } from '../lib/progress'
import { SKILL_LABELS } from '../lib/types'
import type { LogEntry } from '../lib/types'
import { Rocket } from './Rocket'

interface Props { day: number; log: LogEntry[]; parts: number; firstTime: boolean; onClose: () => void }

export function Reward({ day, log, parts, firstTime, onClose }: Props) {
  const [showMissed, setShowMissed] = useState(false)
  const t = tally(log)
  const stars = starsFor(t)
  const plan = DAYS[day - 1]
  const skills = bySkill(log).map(s => ({ ...s, ratio: s.tally.direct / s.tally.total })).sort((a, b) => b.ratio - a.ratio)
  const best = skills[0]
  const worst = skills[skills.length - 1]
  const missed = log.filter(e => e.outcome === 'fout' && !e.retry)
  const launch = day === TOTAL_DAYS

  return (
    <div className="center-screen reward">
      <div className="reward-rocket"><Rocket parts={parts} fresh={firstTime ? day : undefined} launch={launch} /></div>
      <div className="card reward-card">
        <h1>{launch ? 'Lancering!' : plan ? `${plan.planet} is klaar!` : 'Goed geoefend!'}</h1>
        {plan && firstTime && <p className="found">{launch ? 'De raket is af. Bliep vliegt naar de sterren, dankzij jou!' : `Je hebt ${plan.part} voor de raket verdiend.`}</p>}
        <p className="stars" aria-label={`${stars} van de 3 sterren`}>{'★'.repeat(stars)}<span>{'★'.repeat(3 - stars)}</span></p>
        <p>Je had <b>{t.direct} van de {t.total}</b> in één keer goed.{t.hint > 0 && ` Met een hint kwamen er nog ${t.hint} bij.`}</p>
        {best && best.ratio > 0 && <p className="strong">💪 Dit ging het best: {SKILL_LABELS[best.skill]}</p>}
        {worst && worst !== best && worst.ratio < 0.85 && <p className="practice">🎯 Hier oefenen we nog op: {SKILL_LABELS[worst.skill]}</p>}
        {missed.length > 0 && (showMissed
          ? <ul className="missed">
              {missed.map((e, i) => <li key={i}><b>{e.prompt}</b><br />Goed antwoord: <b>{e.correct}</b><br />{e.explanation}</li>)}
            </ul>
          : <button type="button" className="secondary" onClick={() => setShowMissed(true)}>Bekijk de uitleg bij {missed.length === 1 ? 'de gemiste vraag' : `${missed.length} gemiste vragen`}</button>)}
        <div className="row"><BliepCharacter size={80} state="speaking" /><button type="button" className="primary" onClick={onClose}>Naar de kaart</button></div>
      </div>
    </div>
  )
}
