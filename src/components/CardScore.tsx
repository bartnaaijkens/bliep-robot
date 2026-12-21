import type { BliepPalette, BgPalette } from '../lib/palettes'
import type { CardMode, Player } from '../lib/cards'

interface Props {
  winner: Player
  mode: CardMode
  onReplay: () => void
  onModeChange: (mode: CardMode) => void
  c: BliepPalette
  bg: BgPalette
}

export function CardScore({ winner, mode, onReplay, onModeChange, c, bg }: Props) {
  const won = winner === 0
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ fontSize: 64, lineHeight: 1 }}>{won ? '🏆' : '🤖'}</div>
      <div style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 30, color: c.deepBlue, textAlign: 'center' }}>
        {won ? 'Jij hebt gewonnen!' : 'Bliep heeft gewonnen!'}
      </div>
      <button onClick={onReplay} style={{
        width: '100%', maxWidth: 280, height: 56, borderRadius: 16, border: 'none', cursor: 'pointer',
        fontFamily: '"Patrick Hand", cursive', fontSize: 26, color: '#fff',
        background: `linear-gradient(135deg, ${c.blue}, ${c.deepBlue})`, boxShadow: `0 4px 14px ${c.blue}55`,
      }}>Nog een potje</button>
      <div style={{ display: 'flex', gap: 6, background: bg.soft, padding: 4, borderRadius: 99 }}>
        {(['easy', 'normal'] as CardMode[]).map(m => (
          <button key={m} onClick={() => onModeChange(m)} aria-pressed={mode === m} style={{
            border: 'none', borderRadius: 99, padding: '8px 16px', cursor: 'pointer',
            fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 14,
            background: mode === m ? c.blue : 'transparent', color: mode === m ? '#fff' : c.deepBlue,
          }}>{m === 'easy' ? 'Makkelijk' : 'Normaal'}</button>
        ))}
      </div>
    </div>
  )
}
