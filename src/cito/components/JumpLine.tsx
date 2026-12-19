import { landings, signed } from '../lib/jumps'
import type { Jumps } from '../lib/types'

const LEFT = 42, RIGHT = 458, LINE = 118
/** Like a drawing by hand: bigger jumps are wider, but not to scale. */
const width = (n: number) => (Math.abs(n) >= 100 ? 3 : Math.abs(n) >= 10 ? 2.1 : 1.35)

/** Empty number line with arcs. As a hint, what she has to work out shows as "?". */
export function JumpLine({ jumps, hint }: { jumps: Jumps; hint: boolean }) {
  const at = landings(jumps)
  const pos = [0]
  for (const s of jumps.steps) pos.push(pos[pos.length - 1] + Math.sign(s) * width(s))
  const min = Math.min(...pos), span = Math.max(...pos) - min
  const x = pos.map(p => LEFT + ((p - min) / span) * (RIGHT - LEFT))
  const findSteps = jumps.find === 'steps'

  return (
    <svg viewBox="0 0 500 156" className="jumps" role="img" aria-label="Getallenlijn met sprongen">
      <line x1="12" y1={LINE} x2="488" y2={LINE} stroke="#3B2A78" strokeWidth="3.5" strokeLinecap="round" />
      {jumps.steps.map((s, i) => {
        const a = x[i], b = x[i + 1], rx = Math.abs(b - a) / 2
        // A small jump back stays low, underneath the big arc.
        const back = i > 0 && Math.sign(s) !== Math.sign(jumps.steps[i - 1])
        const ry = back ? 26 : Math.min(80, 18 + rx * 0.45)
        const color = s < 0 ? '#C2255C' : '#7B3FC4'
        return (
          <g key={i}>
            <path d={`M${a} ${LINE - 3} A${rx} ${ry} 0 0 ${s < 0 ? 0 : 1} ${b} ${LINE - 5}`} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            <path d={`M${b} ${LINE - 2} l-6 -11 h12 z`} fill={color} />
            <text x={(a + b) / 2} y={LINE - ry - 9} textAnchor="middle" className="jump-label" fill={color}>{hint && findSteps ? '?' : signed(s)}</text>
          </g>
        )
      })}
      {at.map((n, i) => {
        const known = !hint || findSteps || i <= jumps.shown
        return (
          <g key={i}>
            <line x1={x[i]} x2={x[i]} y1={LINE - 6} y2={LINE + 7} stroke="#3B2A78" strokeWidth="3" />
            <text x={x[i]} y={LINE + 29} textAnchor="middle" className={`svg-num${known ? '' : ' unknown'}`}>{known ? n : '?'}</text>
          </g>
        )
      })}
    </svg>
  )
}
