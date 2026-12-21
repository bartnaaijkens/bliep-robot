import { PROFILES } from '../lib/profile'
import type { ProfileId } from '../lib/profile'
import type { BliepPalette, BgPalette } from '../lib/palettes'

interface Props {
  onPick: (p: ProfileId) => void
  c: BliepPalette
  bg: BgPalette
}

/** Who is playing? Shown on first start and from the name chip in the header. */
export function ProfilePicker({ onPick, c, bg }: Props) {
  return (
    <div role="dialog" aria-label="Wie speelt er?" style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: `radial-gradient(ellipse 80% 60% at 50% 30%, ${bg.bgGlow} 0%, ${bg.bg} 70%)`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28,
      padding: 24,
    }}>
      <div style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 40, color: c.deepBlue, textAlign: 'center' }}>
        Wie speelt er?
      </div>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
        {(Object.keys(PROFILES) as ProfileId[]).map(id => {
          const p = PROFILES[id]
          return (
            <button key={id} onClick={() => onPick(id)} style={{
              width: 150, height: 170, borderRadius: 28, border: 'none', cursor: 'pointer',
              background: '#fff',
              boxShadow: `0 4px 0 ${p.color}, 0 10px 24px rgba(20,30,60,0.12)`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 72, lineHeight: 1 }}>{p.emoji}</span>
              <span style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 34, color: p.color }}>{p.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
