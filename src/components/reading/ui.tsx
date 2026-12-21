import type { CSSProperties, ReactNode } from 'react'
import type { BliepPalette, BgPalette } from '../../lib/palettes'

/** Shared look of the reading screens: big letter tiles, a speaker button, the keyframes. */

export const READING_FONT = '"Nunito", system-ui'

export function ReadingStyles() {
  return (
    <style>{`
      @keyframes rd-wobble { 0%,100%{transform:translateX(0);} 20%{transform:translateX(-8px) rotate(-4deg);} 40%{transform:translateX(8px) rotate(4deg);} 60%{transform:translateX(-5px);} 80%{transform:translateX(5px);} }
      @keyframes rd-pop    { 0%{transform:scale(1);} 40%{transform:scale(1.18);} 100%{transform:scale(1);} }
      @keyframes rd-glow   { 0%,100%{box-shadow:0 0 0 0 #FFC94D00;} 50%{box-shadow:0 0 0 8px #FFC94D88;} }
      @keyframes rd-in     { from{opacity:0;transform:translateY(8px);} to{opacity:1;transform:translateY(0);} }
    `}</style>
  )
}

export type TileState = 'plain' | 'right' | 'wrong' | 'hint' | 'used' | 'lit'

interface TileProps {
  label: string
  state?: TileState
  size?: number
  onClick?: () => void
  disabled?: boolean
  c: BliepPalette
  style?: CSSProperties
}

export function LetterTile({ label, state = 'plain', size = 72, onClick, disabled, c, style }: TileProps) {
  const bgColor =
    state === 'right' ? '#d4f5dc'
    : state === 'wrong' ? '#fde8d0'
    : state === 'lit' ? '#FFF4C7'
    : state === 'used' ? '#eee'
    : '#fff'
  return (
    <button
      onClick={onClick}
      disabled={disabled || state === 'used'}
      style={{
        minWidth: size, height: size * 1.1, padding: '0 10px', borderRadius: size * 0.24,
        border: `3px solid ${state === 'right' ? '#2BA37A' : state === 'hint' || state === 'lit' ? '#FFC94D' : c.blue + '44'}`,
        background: bgColor, cursor: disabled ? 'default' : 'pointer',
        fontFamily: READING_FONT, fontWeight: 800, fontSize: size * 0.62, lineHeight: 1,
        color: state === 'used' ? '#bbb' : c.deepBlue,
        boxShadow: state === 'used' ? 'none' : `0 3px 0 ${c.blue}33`,
        animation: state === 'wrong' ? 'rd-wobble 0.45s ease' : state === 'hint' ? 'rd-glow 1s ease-in-out infinite' : state === 'right' ? 'rd-pop 0.35s ease' : 'none',
        transition: 'background 0.15s',
        ...style,
      }}
    >{label}</button>
  )
}

export function SpeakerButton({ onClick, c, label = 'Nog eens horen' }: { onClick: () => void; c: BliepPalette; label?: string }) {
  return (
    <button onClick={onClick} aria-label={label} style={{
      width: 56, height: 56, borderRadius: 99, border: 'none', cursor: 'pointer',
      background: `linear-gradient(135deg, ${c.blue}, ${c.deepBlue})`, color: '#fff',
      fontSize: 26, boxShadow: `0 3px 10px ${c.blue}55`, flexShrink: 0,
    }}>🔊</button>
  )
}

export function BigButton({ children, onClick, c, disabled, secondary }: { children: ReactNode; onClick: () => void; c: BliepPalette; disabled?: boolean; secondary?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      minWidth: 160, height: 56, padding: '0 22px', borderRadius: 18, cursor: disabled ? 'default' : 'pointer',
      fontFamily: '"Patrick Hand", cursive', fontSize: 26,
      border: secondary ? `2px solid ${c.blue}55` : 'none',
      background: secondary ? '#fff' : `linear-gradient(135deg, ${c.blue} 0%, ${c.deepBlue} 100%)`,
      color: secondary ? c.deepBlue : '#fff',
      boxShadow: secondary ? 'none' : `0 4px 14px ${c.blue}55`,
      opacity: disabled ? 0.45 : 1,
    }}>{children}</button>
  )
}

export function TaskHeader({ index, total, c, bg }: { index: number; total: number; c: BliepPalette; bg: BgPalette }) {
  return (
    <div style={{ width: '100%', display: 'flex', gap: 6, justifyContent: 'center' }} aria-label={`Opdracht ${index + 1} van ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={{
          width: 22, height: 22, borderRadius: 99, fontSize: 13, lineHeight: '22px', textAlign: 'center',
          background: i < index ? c.blue : i === index ? '#FFC94D' : bg.soft,
          color: '#fff', boxShadow: `inset 0 0 0 1.5px ${bg.line}`,
        }}>{i < index ? '★' : ''}</div>
      ))}
    </div>
  )
}

/** Small async helper: waits, but gives up quietly if the screen has moved on. */
export const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
