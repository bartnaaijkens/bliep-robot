import type { BliepPalette, BgPalette } from '../../lib/palettes'
import { ALL_NUMBERS, NUMBER_LEVELS } from '../../lib/numbers/levels'
import { isLevelOpen, learnedNumbers } from '../../lib/numbers/session'
import type { NumberProgress } from '../../lib/numbers/session'

interface Props {
  progress: NumberProgress
  onStart: (level: number) => void
  onNumberTap: (n: number) => void
  onWardrobe: () => void
  wardrobeCount: number
  c: BliepPalette
  bg: BgPalette
}

/** The number islands and a number line from 0 to 30 that lights up as numbers are learned. */
export function NumbersMap({ progress, onStart, onNumberTap, onWardrobe, wardrobeCount, c, bg }: Props) {
  const learned = new Set(learnedNumbers(progress))
  const current = NUMBER_LEVELS.findIndex((_, i) => isLevelOpen(progress, i) && progress.stars[i] === 0)

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14, animation: 'rd-in 0.3s ease-out' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
        {NUMBER_LEVELS.map((level, i) => {
          const open = isLevelOpen(progress, i)
          const stars = progress.stars[i]
          const nums = level.numbers
          const label = nums.length === 1 ? String(nums[0]) : `${nums[0]} – ${nums[nums.length - 1]}`
          return (
            <button key={i} onClick={() => open && onStart(i)} disabled={!open} style={{
              border: 'none', borderRadius: 20, padding: '12px 10px', cursor: open ? 'pointer' : 'default',
              background: open ? '#fff' : bg.soft, opacity: open ? 1 : 0.5,
              boxShadow: i === current ? '0 0 0 3px #FFC94D, 0 4px 12px rgba(20,30,60,0.1)' : `0 2px 0 ${bg.line}`,
              animation: i === current ? 'rd-glow 1.6s ease-in-out infinite' : 'none',
              display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
            }}>
              <span style={{ fontSize: 36, lineHeight: 1 }}>{open ? level.emoji : '🔒'}</span>
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 22, color: c.deepBlue }}>{label}</span>
                <span style={{ fontSize: 14, letterSpacing: 1, color: '#E8A400' }}>
                  {stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : open ? '▶' : ''}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Number line */}
      <div style={{ background: bg.soft, borderRadius: 18, padding: '10px 12px', boxShadow: `inset 0 0 0 1.5px ${bg.line}` }}>
        <div style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 20, color: c.deepBlue, marginBottom: 6 }}>
          📏 Mijn getallen {learned.size > 0 ? `(${learned.size})` : ''}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {ALL_NUMBERS.map(n => {
            const on = learned.has(n)
            return (
              <button key={n} onClick={() => on && onNumberTap(n)} disabled={!on} style={{
                width: 38, height: 38, borderRadius: 10, cursor: on ? 'pointer' : 'default',
                border: `2px solid ${on ? c.blue + '55' : bg.line}`, background: on ? '#fff' : 'transparent',
                fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 17,
                color: on ? c.deepBlue : '#c8c8d0',
              }}>{n}</button>
            )
          })}
        </div>
      </div>

      <button onClick={onWardrobe} style={{
        border: `2px solid ${c.blue}44`, background: '#fff', borderRadius: 16, padding: '10px 16px', cursor: 'pointer',
        fontFamily: '"Patrick Hand", cursive', fontSize: 22, color: c.deepBlue,
      }}>👗 Bliep aankleden {wardrobeCount > 0 ? `(${wardrobeCount})` : ''}</button>
    </div>
  )
}
