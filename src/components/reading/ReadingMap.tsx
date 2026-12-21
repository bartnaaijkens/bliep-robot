import type { BliepPalette, BgPalette } from '../../lib/palettes'
import { ISLANDS } from '../../lib/reading/words'
import { isIslandOpen, learnedSounds } from '../../lib/reading/session'
import type { ReadingProgress } from '../../lib/reading/session'

interface Props {
  progress: ReadingProgress
  onStart: (island: number) => void
  onSoundTap: (sound: string) => void
  onWardrobe: () => void
  wardrobeCount: number
  c: BliepPalette
  bg: BgPalette
}

/** The island path, the letter chest with every sound learned so far, and the wardrobe button. */
export function ReadingMap({ progress, onStart, onSoundTap, onWardrobe, wardrobeCount, c, bg }: Props) {
  const learned = learnedSounds(progress)
  const current = ISLANDS.findIndex((_, i) => isIslandOpen(progress, i) && progress.stars[i] === 0)

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14, animation: 'rd-in 0.3s ease-out' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
        {ISLANDS.map((island, i) => {
          const open = isIslandOpen(progress, i)
          const stars = progress.stars[i]
          const isCurrent = i === current
          return (
            <button key={i} onClick={() => open && onStart(i)} disabled={!open} style={{
              border: 'none', borderRadius: 20, padding: '12px 10px', cursor: open ? 'pointer' : 'default',
              background: open ? '#fff' : bg.soft,
              boxShadow: isCurrent ? `0 0 0 3px #FFC94D, 0 4px 12px rgba(20,30,60,0.1)` : `0 2px 0 ${bg.line}`,
              opacity: open ? 1 : 0.5,
              display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
              animation: isCurrent ? 'rd-glow 1.6s ease-in-out infinite' : 'none',
            }}>
              <span style={{ fontSize: 36, lineHeight: 1 }}>{open ? island.emoji : '🔒'}</span>
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{ fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 20, color: c.deepBlue, letterSpacing: 1 }}>
                  {island.sounds.join(' ')}
                </span>
                <span style={{ fontSize: 14, letterSpacing: 1, color: '#E8A400' }}>
                  {stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : open ? '▶' : ''}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Letter chest */}
      <div style={{
        background: bg.soft, borderRadius: 18, padding: '10px 12px',
        boxShadow: `inset 0 0 0 1.5px ${bg.line}`,
      }}>
        <div style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 20, color: c.deepBlue, marginBottom: 6 }}>
          🧰 Mijn letterkist {learned.length > 0 ? `(${learned.length})` : ''}
        </div>
        {learned.length === 0 ? (
          <div style={{ fontFamily: '"Nunito", system-ui', fontSize: 14, fontWeight: 600, color: bg.ink, opacity: 0.6 }}>
            Haal het eerste eiland en je letters komen hier!
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {learned.map(s => (
              <button key={s} onClick={() => onSoundTap(s)} style={{
                minWidth: 40, height: 40, borderRadius: 10, border: `2px solid ${c.blue}44`, background: '#fff',
                fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 22, color: c.deepBlue, cursor: 'pointer',
              }}>{s}</button>
            ))}
          </div>
        )}
      </div>

      <button onClick={onWardrobe} style={{
        border: `2px solid ${c.blue}44`, background: '#fff', borderRadius: 16, padding: '10px 16px', cursor: 'pointer',
        fontFamily: '"Patrick Hand", cursive', fontSize: 22, color: c.deepBlue,
      }}>👗 Bliep aankleden {wardrobeCount > 0 ? `(${wardrobeCount})` : ''}</button>
    </div>
  )
}
