import type { BliepPalette, BgPalette } from '../lib/palettes'
import { ITEMS } from '../lib/wardrobe'
import type { Wardrobe as WardrobeState, Slot } from '../lib/wardrobe'

interface Props {
  wardrobe: WardrobeState
  onToggle: (id: string) => void
  onBack: () => void
  c: BliepPalette
  bg: BgPalette
}

const SLOT_LABELS: Record<Slot, string> = { head: 'Hoofd', eyes: 'Ogen', neck: 'Nek', hand: 'Hand' }

/** All items: won ones can be put on or taken off, the others are mystery boxes. */
export function Wardrobe({ wardrobe, onToggle, onBack, c, bg }: Props) {
  const worn = new Set(Object.values(wardrobe.worn))
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 26, color: c.deepBlue, textAlign: 'center' }}>
        👗 Kleed Bliep aan
      </div>
      {(Object.keys(SLOT_LABELS) as Slot[]).map(slot => (
        <div key={slot}>
          <div style={{ fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 13, color: bg.ink, opacity: 0.55, marginBottom: 4 }}>
            {SLOT_LABELS[slot]}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ITEMS.filter(i => i.slot === slot).map(item => {
              const owned = wardrobe.owned.includes(item.id)
              const on = worn.has(item.id)
              return (
                <button key={item.id} onClick={() => owned && onToggle(item.id)} disabled={!owned}
                  aria-label={owned ? item.name : 'Nog niet gewonnen'} aria-pressed={on}
                  style={{
                    width: 62, height: 62, borderRadius: 16, cursor: owned ? 'pointer' : 'default',
                    fontSize: owned ? 36 : 26, lineHeight: 1,
                    background: on ? '#FFF4C7' : owned ? '#fff' : bg.soft,
                    border: `3px solid ${on ? '#FFC94D' : bg.line}`,
                    color: owned ? undefined : '#bbb', fontFamily: '"Nunito", system-ui', fontWeight: 800,
                  }}>{owned ? item.emoji : '?'}</button>
              )
            })}
          </div>
        </div>
      ))}
      <button onClick={onBack} style={{
        marginTop: 4, height: 52, borderRadius: 16, border: 'none', cursor: 'pointer',
        fontFamily: '"Patrick Hand", cursive', fontSize: 24, color: '#fff',
        background: `linear-gradient(135deg, ${c.blue}, ${c.deepBlue})`,
      }}>Klaar</button>
    </div>
  )
}
