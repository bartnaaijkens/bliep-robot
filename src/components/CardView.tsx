import type { CSSProperties } from 'react'
import type { Card, CardColor } from '../lib/cards'

export const CARD_COLORS: Record<CardColor, string> = {
  red: '#E5484D', yellow: '#F2B400', green: '#2BA37A', blue: '#2E6FD8',
}
/** A shape per colour, so colours are also told apart without seeing colour well. */
export const COLOR_SHAPES: Record<CardColor, string> = { red: '♥', yellow: '★', green: '▲', blue: '●' }

interface Props {
  card?: Card          // leave out for the back of a card
  width?: number
  lifted?: boolean     // playable card, raised a bit
  dim?: boolean
  wobble?: boolean
  onClick?: () => void
  label?: string
}

export function CardView({ card, width = 64, lifted, dim, wobble, onClick, label }: Props) {
  const h = width * 1.45
  const base: CSSProperties = {
    width, height: h, borderRadius: width * 0.16, flexShrink: 0, position: 'relative',
    border: `${Math.max(2, width * 0.05)}px solid #fff`,
    boxShadow: lifted ? '0 10px 18px rgba(20,30,60,0.28)' : '0 3px 8px rgba(20,30,60,0.22)',
    transform: lifted ? 'translateY(-12px)' : 'none',
    transition: 'transform 0.15s, box-shadow 0.15s, opacity 0.15s',
    opacity: dim ? 0.55 : 1,
    animation: wobble ? 'card-wobble 0.45s ease' : 'none',
    padding: 0, cursor: onClick ? 'pointer' : 'default', overflow: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  }
  const Tag = onClick ? 'button' : 'div'

  if (!card) {
    return (
      <Tag onClick={onClick} aria-label={label ?? 'Stapel'} style={{
        ...base, background: 'repeating-linear-gradient(45deg, #7A28A8 0 8px, #8E3BBE 8px 16px)',
      }}>
        <span style={{
          width: width * 0.62, height: width * 0.62, borderRadius: '50%', background: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: '"Patrick Hand", cursive', fontSize: width * 0.4, color: '#7A28A8',
        }}>B</span>
      </Tag>
    )
  }

  const color = card.color ? CARD_COLORS[card.color] : null
  const symbol = card.kind === 'number' ? String(card.value) : card.kind === 'skip' ? '⊘' : card.kind === 'draw2' ? '+2' : ''
  const corner = card.color ? COLOR_SHAPES[card.color] : ''

  return (
    <Tag onClick={onClick} aria-label={label} style={{
      ...base,
      background: color ?? `conic-gradient(${CARD_COLORS.red} 0 90deg, ${CARD_COLORS.yellow} 90deg 180deg, ${CARD_COLORS.green} 180deg 270deg, ${CARD_COLORS.blue} 270deg 360deg)`,
    }}>
      {corner && (
        <>
          <span style={{ position: 'absolute', top: width * 0.04, left: width * 0.08, color: '#fff', fontSize: width * 0.22, lineHeight: 1 }}>{corner}</span>
          <span style={{ position: 'absolute', bottom: width * 0.04, right: width * 0.08, color: '#fff', fontSize: width * 0.22, lineHeight: 1 }}>{corner}</span>
        </>
      )}
      <span style={{
        width: width * 0.74, height: width * 0.98, borderRadius: '50%', background: '#fff',
        transform: 'rotate(-18deg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{
          transform: 'rotate(18deg)', fontFamily: '"Nunito", system-ui', fontWeight: 900,
          fontSize: card.kind === 'wild' ? width * 0.42 : width * 0.5, color: color ?? '#7A28A8', lineHeight: 1,
        }}>{card.kind === 'wild' ? '🎨' : symbol}</span>
      </span>
    </Tag>
  )
}
