import { useState } from 'react'
import { DAYS } from '../lib/days'
import { bySkill, isOpen, tally } from '../lib/progress'
import type { Progress, Tally } from '../lib/progress'
import { buildReport, reportFileName } from '../lib/report'
import { SKILL_LABELS } from '../lib/types'
import type { Skill } from '../lib/types'

function Bar({ t }: { t: Tally }) {
  return (
    <div className="tally">
      <div className="tally-bar" aria-hidden="true">
        <i className="t-direct" style={{ flexGrow: t.direct }} /><i className="t-hint" style={{ flexGrow: t.hint }} /><i className="t-fout" style={{ flexGrow: t.fout }} />
      </div>
      <span><b>{t.direct}</b> goed · <b>{t.hint}</b> na hint · <b>{t.fout}</b> fout</span>
    </div>
  )
}

interface Props { progress: Progress; onOpenDay: (day: number) => void; onReset: () => void; onClose: () => void }

export function ParentView({ progress, onOpenDay, onReset, onClose }: Props) {
  const [code, setCode] = useState('')
  const [skill, setSkill] = useState<Skill | 'alles'>('alles')
  const [confirm, setConfirm] = useState(false)
  const [notice, setNotice] = useState('')

  if (code !== '216') return (
    <div className="center-screen">
      <div className="card gate">
        <h1>Voor ouders</h1>
        <label htmlFor="gate">Hoeveel is 12 × 18?</label>
        <input id="gate" inputMode="numeric" autoComplete="off" value={code} onChange={e => setCode(e.target.value.trim())} />
        <button type="button" className="secondary" onClick={onClose}>Terug</button>
      </div>
    </div>
  )

  // Include the mission she is working on right now.
  const log = [...progress.log, ...(progress.current?.log ?? [])]
  const total = tally(log)
  const skills = bySkill(log).sort((a, b) => a.tally.direct / a.tally.total - b.tally.direct / b.tally.total)
  const missed = log.filter(e => e.outcome !== 'direct' && !e.retry && (skill === 'alles' || e.skill === skill)).reverse()

  const download = (file: File) => {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    setNotice('Het bestand staat bij je downloads.')
  }
  const share = async () => {
    const file = new File([buildReport(log)], reportFileName(new Date()), { type: 'text/plain' })
    if (!navigator.canShare?.({ files: [file] })) return download(file)
    try {
      await navigator.share({ files: [file], title: 'Resultaten Ruimtereis' })
      setNotice('')
    } catch (e) {
      // Closing the share sheet is not an error.
      if ((e as Error).name !== 'AbortError') download(file)
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildReport(log))
      setNotice('Gekopieerd. Je kunt het nu ergens plakken.')
    } catch {
      setNotice('Kopiëren lukt niet op dit apparaat. Gebruik de deelknop.')
    }
  }

  return (
    <div className="parents">
      <header><h1>Voor ouders</h1><button type="button" className="secondary" onClick={onClose}>Terug naar de kaart</button></header>

      <section className="card">
        <h2>Totaal: {total.total} vragen</h2>
        {total.total ? <Bar t={total} /> : <p>Er is nog niet geoefend.</p>}
        <p className="note-text">“Goed” is in één keer goed. “Na hint” is goed bij de tweede poging. Extra oefenvragen na een fout tellen niet mee.</p>
      </section>

      {total.total > 0 && <section className="card">
        <h2>Resultaten delen</h2>
        <p>Een tekstbestand met een samenvatting en alle vragen en antwoorden. Er staat geen naam in.</p>
        <div className="row share-row">
          <button type="button" className="primary" onClick={share}>Resultaten delen</button>
          <button type="button" className="secondary" onClick={copy}>Kopiëren</button>
        </div>
        <p role="status" className="note-text">{notice}</p>
      </section>}

      {skills.length > 0 && <section className="card">
        <h2>Per onderdeel (moeilijkste eerst)</h2>
        <div className="skill-list">{skills.map(s => <div key={s.skill}><b>{SKILL_LABELS[s.skill]}</b><Bar t={s.tally} /></div>)}</div>
      </section>}

      <section className="card">
        <h2>Per missie</h2>
        <div className="day-list">
          {DAYS.map(d => {
            const entries = log.filter(e => e.day === d.day)
            return (
              <div key={d.day}>
                <b>Missie {d.day} · {d.planet}{d.exam ? ' (toetsstand)' : ''}</b>
                {entries.length ? <Bar t={tally(entries)} /> : <span className="muted">{d.blocks.map(b => b.title).join(' · ')}</span>}
                {!isOpen(progress, d.day) && <button type="button" className="secondary" onClick={() => onOpenDay(d.day)}>Nu openen</button>}
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <h2>Vragen die niet in één keer goed waren</h2>
        <select value={skill} onChange={e => setSkill(e.target.value as Skill | 'alles')} aria-label="Kies een onderdeel">
          <option value="alles">Alle onderdelen</option>
          {skills.map(s => <option key={s.skill} value={s.skill}>{SKILL_LABELS[s.skill]}</option>)}
        </select>
        {missed.length === 0 && <p>Er staan hier geen vragen.</p>}
        <div className="missed-list">
          {missed.map((e, i) => (
            <div key={i}>
              <span className="muted">{e.day ? `Missie ${e.day}` : 'Vrij oefenen'} · {SKILL_LABELS[e.skill]}</span>
              <p>{e.prompt}</p>
              {e.outcome === 'fout'
                ? <p>{e.first && <>Eerst: <b className="bad-text">{e.first}</b> · Daarna: </>}{!e.first && 'Gegeven antwoord: '}<b className="bad-text">{e.given}</b> · Goed: <b>{e.correct}</b></p>
                : <p>{e.first && <>Eerst: <b className="bad-text">{e.first}</b> · </>}Na een hint goed: <b>{e.correct}</b></p>}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Opnieuw beginnen</h2>
        <p>Dit wist alle voortgang op deze tablet. Je kunt het niet terugdraaien.</p>
        {confirm
          ? <div className="row"><button type="button" className="danger" onClick={onReset}>Ja, alles wissen</button><button type="button" className="secondary" onClick={() => setConfirm(false)}>Nee, terug</button></div>
          : <button type="button" className="secondary" onClick={() => setConfirm(true)}>Voortgang wissen</button>}
      </section>
    </div>
  )
}
