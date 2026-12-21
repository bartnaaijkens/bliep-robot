import { useEffect, useState } from 'react'

/** Which of the 3×3 spots carry a pip, per face. */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

export function DieFace({ value, size = 96, color = '#E5484D' }: { value: number; size?: number; color?: string }) {
  return (
    <div aria-label={`${value} ogen`} style={{
      width: size, height: size, borderRadius: size * 0.2, background: '#fff',
      boxShadow: `inset 0 -${size * 0.06}px 0 #e4e4ee, 0 6px 14px rgba(20,30,60,0.2)`,
      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(3, 1fr)',
      padding: size * 0.12, boxSizing: 'border-box',
    }}>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {PIPS[value]?.includes(i) && (
            <div style={{ width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: color }} />
          )}
        </div>
      ))}
    </div>
  )
}

/** Tumbles through random faces for a moment, then lands on the thrown values. */
export function RollingDice({ dice, onLanded }: { dice: number[]; onLanded: () => void }) {
  const [faces, setFaces] = useState<number[] | null>(() => dice.map(() => 1 + Math.floor(Math.random() * 6)))

  useEffect(() => {
    let n = 0
    const t = setInterval(() => {
      n++
      if (n >= 9) {
        clearInterval(t)
        setFaces(null)
        onLanded()
        return
      }
      setFaces(dice.map(() => 1 + Math.floor(Math.random() * 6)))
    }, 110)
    return () => clearInterval(t)
  }, [dice])

  const rolling = faces !== null
  return (
    <div style={{ display: 'flex', gap: 18, justifyContent: 'center' }}>
      <style>{`@keyframes die-tumble { 0%{transform:rotate(0) translateY(0);} 50%{transform:rotate(180deg) translateY(-14px);} 100%{transform:rotate(360deg) translateY(0);} }`}</style>
      {dice.map((v, i) => (
        <div key={i} style={{ animation: rolling ? 'die-tumble 0.33s linear infinite' : 'rd-pop 0.35s ease' }}>
          <DieFace value={rolling ? faces[i] : v} color={i === 0 ? '#E5484D' : '#2E6FD8'} />
        </div>
      ))}
    </div>
  )
}
