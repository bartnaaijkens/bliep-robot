import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'

interface Props {
  h: number
  m: number
  size?: number
  /** Makes the hands draggable, snapping to 5 minutes. */
  onChange?: (h: number, m: number) => void
}

const rad = (deg: number) => (deg * Math.PI) / 180
const tip = (deg: number, r: number) => ({ x: 100 + r * Math.sin(rad(deg)), y: 100 - r * Math.cos(rad(deg)) })

export function AnalogClock({ h, m, size, onChange }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<'hour' | 'minute' | null>(null)
  const hourDeg = (h % 12) * 30 + m / 2
  const minDeg = m * 6
  const hour = tip(hourDeg, 47)
  const minute = tip(minDeg, 74)

  const locate = (e: PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 200
    const y = ((e.clientY - r.top) / r.height) * 200
    return { x, y, deg: (Math.atan2(x - 100, 100 - y) * 180 / Math.PI + 360) % 360 }
  }
  const move = (hand: 'hour' | 'minute', deg: number) => {
    if (hand === 'minute') onChange?.(h, (Math.round(deg / 30) % 12) * 5)
    else onChange?.((Math.round((deg - m / 2) / 30) + 12) % 12, m)
  }
  const down = (e: PointerEvent) => {
    if (!onChange) return
    e.preventDefault()
    const p = locate(e)
    const dist = (a: { x: number; y: number }) => Math.hypot(a.x - p.x, a.y - p.y)
    const hand = dist(hour) <= dist(minute) ? 'hour' : 'minute'
    svg.current!.setPointerCapture(e.pointerId)
    setDrag(hand)
    // Only follow the finger once it moves, unless it lands away from both hands.
    if (Math.min(dist(hour), dist(minute)) > 26) move(hand, p.deg)
  }

  return (
    <svg
      ref={svg} viewBox="0 0 200 200" className={`clock${onChange ? ' clock-set' : ''}`}
      style={size ? { width: size } : undefined} role="img" aria-label="Klok met wijzers"
      onPointerDown={down}
      onPointerMove={e => { if (drag) move(drag, locate(e).deg) }}
      onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}
    >
      <circle cx="100" cy="100" r="96" fill="#fff" stroke="#3B2A78" strokeWidth="6" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = tip(i * 6, 90), b = tip(i * 6, i % 5 ? 86 : 82)
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#3B2A78" strokeWidth={i % 5 ? 1 : 2.6} />
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const p = tip((i + 1) * 30, 70)
        return <text key={i} x={p.x} y={p.y + 6} textAnchor="middle" className="clock-num">{i + 1}</text>
      })}
      <line x1="100" y1="100" x2={hour.x} y2={hour.y} stroke="#D6336C" strokeWidth="9" strokeLinecap="round" />
      <line x1="100" y1="100" x2={minute.x} y2={minute.y} stroke="#2563C9" strokeWidth="5.5" strokeLinecap="round" />
      {onChange && <>
        <circle cx={hour.x} cy={hour.y} r={drag === 'hour' ? 13 : 10} fill="#D6336C" fillOpacity=".28" />
        <circle cx={minute.x} cy={minute.y} r={drag === 'minute' ? 13 : 10} fill="#2563C9" fillOpacity=".28" />
      </>}
      <circle cx="100" cy="100" r="6" fill="#3B2A78" />
    </svg>
  )
}
