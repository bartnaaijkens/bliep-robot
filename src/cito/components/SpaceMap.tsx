import type { CSSProperties } from 'react'
import { BliepCharacter } from '../../components/BliepCharacter'
import { DAYS, TOTAL_DAYS } from '../lib/days'
import { isOpen, nextDay } from '../lib/progress'
import type { Progress } from '../lib/progress'
import { Rocket } from './Rocket'

const WIDE: [number, number][] = [[9, 82], [22, 64], [9, 42], [20, 18], [36, 26], [37, 54], [45, 82], [61, 76], [58, 46], [61, 17], [79, 19], [78, 48], [88, 79]]
const TALL: [number, number][] = [[14, 90], [42, 91], [72, 87], [86, 71], [58, 68], [28, 70], [13, 53], [38, 47], [66, 50], [87, 39], [60, 28], [28, 27], [52, 9]]

/** Smooth curve through the points (Catmull-Rom). */
function path(p: [number, number][]): string {
  let d = `M${p[0].join(' ')}`
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c
    d += ` C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c.join(' ')}`
  }
  return d
}

interface Props {
  progress: Progress
  onDay: (day: number) => void
  onPractice: () => void
  onParents: () => void
  onSound: () => void
}

export function SpaceMap({ progress, onDay, onPractice, onParents, onSound }: Props) {
  const done = Object.keys(progress.completed).length
  const next = nextDay(progress)
  const today = new Date().toDateString()
  const practisedToday = Object.values(progress.completed).some(c => new Date(c.at).toDateString() === today)
  const message =
    next === null ? 'Je hebt de hele reis gemaakt! Je mag nog vrij oefenen.'
    : progress.current && progress.current.day === next ? 'Je was al begonnen. Ga maar verder!'
    : done === 0 ? 'Hoi! Help je mij om mijn raket te bouwen? Tik op de Maan.'
    : practisedToday ? `Goed gewerkt vandaag! Je mag stoppen, of doorvliegen naar ${DAYS[next - 1].planet}.`
    : `Klaar voor ${DAYS[next - 1].planet}? Daar ligt ${DAYS[next - 1].part}!`

  return (
    <div className="map">
      <aside className="side">
        <h1>Bliep Ruimtereis</h1>
        <Rocket parts={done} />
        <p className="count">{done} van de {TOTAL_DAYS} onderdelen</p>
        <div className="bliep-says"><BliepCharacter size={92} /><p>{message}</p></div>
        {next === null && <button type="button" className="primary" onClick={onPractice}>🚀 Vrij oefenen</button>}
        <div className="small-links">
          <button type="button" onClick={onSound}>🔊 Geluid testen</button>
          <button type="button" onClick={onParents}>Voor ouders</button>
        </div>
      </aside>
      <div className="sky">
        {[{ p: WIDE, c: 'wide-only' }, { p: TALL, c: 'tall-only' }].map(({ p, c }) => (
          <svg key={c} className={`route ${c}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={path(p)} /></svg>
        ))}
        {DAYS.map((d, i) => {
          const finished = progress.completed[d.day]
          const open = isOpen(progress, d.day)
          const style = { '--wx': `${WIDE[i][0]}%`, '--wy': `${WIDE[i][1]}%`, '--tx': `${TALL[i][0]}%`, '--ty': `${TALL[i][1]}%`, '--planet': d.color } as CSSProperties
          return (
            <button type="button" key={d.day} style={style} disabled={!open} onClick={() => onDay(d.day)}
              className={`planet${finished ? ' finished' : open ? ' open' : ' locked'}${d.day === 8 ? ' ring' : ''}`}
              aria-label={`Missie ${d.day}, ${d.planet}${finished ? ', klaar' : open ? '' : ', nog dicht'}`}>
              <span className="ball">{d.day}</span>
              <span className="name">{d.planet}</span>
              <span className="state">{finished ? '★'.repeat(finished.stars) + '☆'.repeat(3 - finished.stars) : open ? 'Start!' : '🔒'}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
