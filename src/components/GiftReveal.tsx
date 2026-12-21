import { useState } from 'react'
import type { BliepPalette } from '../lib/palettes'
import type { WardrobeItem } from '../lib/wardrobe'

interface Props {
  item: WardrobeItem
  onOpen: () => void
  onWear: () => void
  onClose: () => void
  c: BliepPalette
}

/** A present that shakes until tapped, then shows the won item. */
export function GiftReveal({ item, onOpen, onWear, onClose, c }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <div role="dialog" aria-label="Een cadeautje!" style={{
      position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(20,10,40,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <style>{`
        @keyframes gift-shake { 0%,100%{transform:rotate(0);} 20%{transform:rotate(-12deg);} 40%{transform:rotate(10deg);} 60%{transform:rotate(-6deg);} 80%{transform:rotate(4deg);} }
        @keyframes gift-pop { 0%{transform:scale(0.2) rotate(-30deg);opacity:0;} 70%{transform:scale(1.2) rotate(8deg);opacity:1;} 100%{transform:scale(1) rotate(0);} }
        @keyframes gift-ray { from{transform:rotate(0);} to{transform:rotate(360deg);} }
      `}</style>
      <div style={{
        background: '#fff', borderRadius: 28, padding: '28px 24px', width: 300, maxWidth: '100%',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
        boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
      }}>
        <div style={{ fontFamily: '"Patrick Hand", cursive', fontSize: 30, color: c.deepBlue }}>
          {open ? 'Wauw!' : 'Een cadeautje!'}
        </div>
        {!open ? (
          <button onClick={() => { setOpen(true); onOpen() }} aria-label="Maak open" style={{
            fontSize: 110, lineHeight: 1, border: 'none', background: 'none', cursor: 'pointer',
            animation: 'gift-shake 0.8s ease-in-out infinite',
          }}>🎁</button>
        ) : (
          <div style={{ position: 'relative', width: 150, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              background: 'repeating-conic-gradient(#FFE38A 0 15deg, #fff 15deg 30deg)',
              animation: 'gift-ray 6s linear infinite', opacity: 0.8,
            }} />
            <div style={{ position: 'relative', fontSize: 96, lineHeight: 1, animation: 'gift-pop 0.6s ease-out both' }}>{item.emoji}</div>
          </div>
        )}
        {open ? (
          <>
            <div style={{ fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 20, color: c.deepBlue }}>{item.name}</div>
            <button onClick={onWear} style={{
              width: '100%', height: 56, borderRadius: 18, border: 'none', cursor: 'pointer',
              fontFamily: '"Patrick Hand", cursive', fontSize: 26, color: '#fff',
              background: `linear-gradient(135deg, ${c.blue}, ${c.deepBlue})`,
            }}>Doe het Bliep aan!</button>
            <button onClick={onClose} style={{
              border: 'none', background: 'none', cursor: 'pointer',
              fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 15, color: c.deepBlue, opacity: 0.6,
            }}>Later</button>
          </>
        ) : (
          <div style={{ fontFamily: '"Nunito", system-ui', fontWeight: 700, fontSize: 15, color: c.deepBlue, opacity: 0.7 }}>
            Tik erop om hem open te maken
          </div>
        )}
      </div>
    </div>
  )
}
