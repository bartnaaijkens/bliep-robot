import type { BliepPalette, BgPalette } from '../../lib/palettes'
import { BigButton } from './ui'

interface Props {
  emoji: string
  items: string[]   // what was learned: sounds or numbers
  stars: number
  onMap: () => void
  onAgain: () => void
  c: BliepPalette
  bg: BgPalette
}

/** End of a reading or number island: stars and what was learned. */
export function ReadingScore({ emoji, items, stars, onMap, onAgain, c, bg }: Props) {
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, animation: 'rd-in 0.3s ease-out' }}>
      <div style={{ fontSize: 46, letterSpacing: 4, lineHeight: 1 }}>{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>
      <div style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 28, color: c.deepBlue, textAlign: 'center' }}>
        {emoji} Eiland gehaald!
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {items.map(s => (
          <span key={s} style={{
            minWidth: 48, height: 52, borderRadius: 12, background: '#fff', border: `2px solid ${bg.line}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px',
            fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 30, color: c.deepBlue,
          }}>{s}</span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <BigButton onClick={onAgain} c={c} secondary>Nog een keer</BigButton>
        <BigButton onClick={onMap} c={c}>Naar de kaart</BigButton>
      </div>
    </div>
  )
}
