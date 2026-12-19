import type { Shape, Visual } from '../lib/types'
import { digital } from '../lib/time'
import { euro } from '../lib/money'
import { AnalogClock } from './AnalogClock'

export function ShapeGrid({ shape, cell = 26, hole = false }: { shape: Shape; cell?: number; hole?: boolean }) {
  const w = shape[0].length, h = shape.length
  return (
    <svg width={w * cell + 2} height={h * cell + 2} viewBox={`-1 -1 ${w * cell + 2} ${h * cell + 2}`} className="shape">
      {shape.flatMap((row, y) => row.map((on, x) => (
        <rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell}
          fill={on ? '#8E5BD6' : hole ? '#FFF6DC' : '#fff'} stroke={on ? '#5E33A3' : '#D9CDEB'} strokeWidth="1.5" />
      )))}
    </svg>
  )
}

function Blocks({ heights }: { heights: number[][] }) {
  const s = 34, dx = 16, dy = 13
  const cols = heights[0].length
  const max = Math.max(...heights.flat())
  const W = cols * s + heights.length * dx + 6, H = max * s + heights.length * dy + 8
  const cubes = heights.flatMap((row, d) => {
    const depth = heights.length - 1 - d
    return row.flatMap((n, c) => Array.from({ length: n }, (_, lvl) => {
      const x = 3 + c * s + depth * dx
      const y = H - 4 - (lvl + 1) * s - depth * dy
      return (
        <g key={`${d}-${c}-${lvl}`} stroke="#3B2A78" strokeWidth="1.6" strokeLinejoin="round">
          <polygon points={`${x},${y} ${x + dx},${y - dy} ${x + s + dx},${y - dy} ${x + s},${y}`} fill="#FFE29A" />
          <polygon points={`${x + s},${y} ${x + s + dx},${y - dy} ${x + s + dx},${y + s - dy} ${x + s},${y + s}`} fill="#E59A3C" />
          <rect x={x} y={y} width={s} height={s} fill="#F9BE5A" />
        </g>
      )
    }))
  })
  return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W * 2, maxWidth: '100%' }}>{cubes}</svg>
}

const COIN: Record<number, [string, string, number]> = {
  200: ['#D9DCE3', '#E3B94F', 62], 100: ['#E3B94F', '#D9DCE3', 58], 50: ['#E3B94F', '#E3B94F', 60],
  20: ['#E3B94F', '#E3B94F', 55], 10: ['#E3B94F', '#E3B94F', 49], 5: ['#C97B4A', '#C97B4A', 52],
}

function Money({ cents }: { cents: number[] }) {
  return (
    <div className="money">
      {cents.map((c, i) => c >= 500
        ? <div key={i} className="note" style={{ background: c === 1000 ? '#EFA39A' : '#B9C3BE' }}><span>€ {c / 100}</span></div>
        : <div key={i} className="coin" style={{ background: COIN[c][0], borderColor: '#8A6A1F', width: COIN[c][2] + 10, height: COIN[c][2] + 10 }}>
            <span style={{ background: COIN[c][1] }}>{c >= 100 ? `€ ${c / 100}` : <>{c}<small>cent</small></>}</span>
          </div>)}
    </div>
  )
}

function NumberLine({ from, to, step, arrow }: { from: number; to: number; step: number; arrow: number }) {
  const n = (to - from) / step
  const x = (v: number) => 34 + ((v - from) / (to - from)) * 432
  return (
    <svg viewBox="0 0 500 120" className="wide">
      <line x1="34" y1="74" x2="466" y2="74" stroke="#3B2A78" strokeWidth="4" strokeLinecap="round" />
      {Array.from({ length: n + 1 }, (_, i) => (
        <line key={i} x1={x(from + i * step)} x2={x(from + i * step)} y1={i % n ? 64 : 58} y2={i % n ? 84 : 90} stroke="#3B2A78" strokeWidth="3" />
      ))}
      <text x={x(from)} y="112" textAnchor="middle" className="svg-num">{from}</text>
      <text x={x(to)} y="112" textAnchor="middle" className="svg-num">{to}</text>
      <path d={`M${x(arrow)} 54 l-11 -18 h7 v-24 h8 v24 h7 z`} fill="#D6336C" />
    </svg>
  )
}

function Ruler({ cm }: { cm: number }) {
  const u = 31, x0 = 18
  return (
    <svg viewBox="0 0 500 120" className="wide">
      <g transform={`translate(${x0} 14)`}>
        <rect x="0" y="0" width={cm * u - 22} height="24" rx="3" fill="#F2B632" stroke="#9A6B00" />
        <rect x="0" y="0" width="16" height="24" rx="3" fill="#EF8FA8" stroke="#9A6B00" />
        <polygon points={`${cm * u - 22},0 ${cm * u},12 ${cm * u - 22},24`} fill="#F7DFB5" stroke="#9A6B00" />
        <polygon points={`${cm * u - 7},8 ${cm * u},12 ${cm * u - 7},16`} fill="#333" />
      </g>
      <rect x={x0 - 12} y="48" width={15 * u + 24} height="62" rx="6" fill="#DDF1FA" stroke="#3B7EA1" strokeWidth="2" />
      {Array.from({ length: 151 }, (_, i) => (
        <line key={i} x1={x0 + i * u / 10} x2={x0 + i * u / 10} y1="48" y2={i % 10 === 0 ? 72 : i % 5 === 0 ? 64 : 57} stroke="#24546D" strokeWidth={i % 10 ? 0.8 : 2} />
      ))}
      {Array.from({ length: 16 }, (_, i) => <text key={i} x={x0 + i * u} y="94" textAnchor="middle" className="svg-num small">{i}</text>)}
    </svg>
  )
}

function Calendar({ month, days, firstWeekday }: { month: string; days: number; firstWeekday: number }) {
  return (
    <div className="calendar">
      <strong>{month}</strong>
      <div className="calendar-grid">
        {['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map(d => <b key={d}>{d}</b>)}
        {Array.from({ length: firstWeekday }, (_, i) => <i key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => <span key={i}>{i + 1}</span>)}
      </div>
    </div>
  )
}

export function VisualView({ visual: v }: { visual: Visual }) {
  switch (v.type) {
    case 'clock': return <AnalogClock h={v.h} m={v.m} />
    case 'digital': return <div className="digital">{digital(v.h, v.m)}</div>
    case 'numberline': return <NumberLine {...v} />
    case 'tiles': return (
      <svg viewBox={`-1 -1 ${v.w * 30 + 2} ${v.h * 30 + 2}`} style={{ width: v.w * 42, maxWidth: '100%' }}>
        {Array.from({ length: v.w * v.h }, (_, i) => (
          <rect key={i} x={(i % v.w) * 30} y={Math.floor(i / v.w) * 30} width="30" height="30" fill="#E9A07C" stroke="#8C4A2A" strokeWidth="2" />
        ))}
      </svg>
    )
    case 'blocks': return <Blocks heights={v.heights} />
    case 'money': return <Money cents={v.cents} />
    case 'prices': return (
      <table className="prices"><tbody>
        {v.rows.map(r => <tr key={r.name}><td>{r.name}</td><td>{euro(r.cents)}</td></tr>)}
      </tbody></table>
    )
    case 'calendar': return <Calendar {...v} />
    case 'ruler': return <Ruler cm={v.cm} />
    case 'shape': return (
      <div className="shape-row">
        <ShapeGrid shape={v.shape} cell={34} hole={v.hole} />
        {v.mirror && <div className="mirror" aria-label="spiegel" />}
      </div>
    )
  }
}
