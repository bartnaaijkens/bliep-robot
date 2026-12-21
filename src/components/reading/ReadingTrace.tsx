import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { BliepPalette, BgPalette } from '../../lib/palettes'
import type { ReadingVoice } from '../../lib/reading/sounds'
import type { ReadingTask } from '../../lib/reading/session'
import { LETTER_STROKES, traceScore } from '../../lib/reading/trace'
import type { Point, Stroke } from '../../lib/reading/trace'
import { BigButton, SpeakerButton, wait } from './ui'

interface Props {
  task: Extract<ReadingTask, { kind: 'trace' }>
  voice: ReadingVoice
  onDone: (firstTry: boolean) => void
  c: BliepPalette
  bg: BgPalette
  /** For digits: what Bliep asks, and how the target is spoken. */
  intro?: string
  playTarget?: () => Promise<void>
}

const SIZE = 260 // css px; the letter box is 100 units

/** Writing a letter: trace the dotted letter with a finger, starting at the green dot. */
export function ReadingTrace({ task, voice, onDone, c, bg, intro = 'Schrijf de letter', playTarget }: Props) {
  const play = () => (playTarget ? playTarget() : voice.sound(task.letter))
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawn = useRef<Stroke[]>([])
  const drawing = useRef(false)
  const [hasInk, setHasInk] = useState(false)
  const [busy, setBusy] = useState(false)
  const tries = useRef(0)
  const guide = LETTER_STROKES[task.letter] ?? []

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = SIZE * dpr
    canvas.height = SIZE * dpr
    ctx.setTransform((SIZE * dpr) / 100, 0, 0, (SIZE * dpr) / 100, 0, 0)
    ctx.clearRect(0, 0, 100, 100)

    // School writing lines: top of tall letters, x-height, baseline.
    ctx.lineWidth = 0.5
    for (const [y, color] of [[5, '#d8d8e8'], [40, '#b8c4e8'], [80, '#7a8cc8']] as const) {
      ctx.strokeStyle = color
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(100, y); ctx.stroke()
    }

    // The letter, dotted.
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.setLineDash([0.1, 4])
    ctx.lineWidth = 3.2
    ctx.strokeStyle = '#c9c9d6'
    for (const stroke of guide) {
      ctx.beginPath()
      stroke.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      ctx.stroke()
    }
    ctx.setLineDash([])

    // Start dots with stroke numbers.
    guide.forEach((stroke, i) => {
      const p = stroke[0]
      ctx.fillStyle = '#2BA37A'
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2); ctx.fill()
      if (guide.length > 1) {
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 4.5px Nunito, system-ui'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(i + 1), p.x, p.y + 0.3)
      }
    })

    // What the child drew.
    ctx.strokeStyle = c.blue
    ctx.lineWidth = 4
    for (const stroke of drawn.current) {
      ctx.beginPath()
      stroke.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      if (stroke.length === 1) ctx.lineTo(stroke[0].x + 0.1, stroke[0].y)
      ctx.stroke()
    }
  }, [guide, c.blue])

  useEffect(() => {
    drawn.current = []
    setHasInk(false)
    redraw()
    void voice.say(intro).then(play).then(() => voice.say('Begin bij het groene bolletje.'))
  }, [task, voice, redraw])

  const toPoint = (e: PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 }
  }

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (busy) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true
    drawn.current.push([toPoint(e)])
    setHasInk(true)
    redraw()
  }
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    drawn.current[drawn.current.length - 1].push(toPoint(e))
    redraw()
  }
  const up = () => { drawing.current = false }

  const clear = () => {
    drawn.current = []
    setHasInk(false)
    redraw()
  }

  const check = async () => {
    setBusy(true)
    const { passed } = traceScore(task.letter, drawn.current)
    if (passed) {
      await voice.say('Wauw, wat mooi geschreven!')
      onDone(tries.current === 0)
      return
    }
    tries.current++
    if (tries.current >= 3) {
      // Enough practice for now: never let a letter block the island.
      await voice.say('Goed geoefend! De volgende keer lukt het nog beter.')
      await wait(200)
      onDone(false)
      return
    }
    await voice.say('Bijna! Volg de stipjes en begin bij het groene bolletje.')
    clear()
    setBusy(false)
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, animation: 'rd-in 0.3s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 54, color: c.deepBlue, lineHeight: 1 }}>{task.letter}</div>
        <SpeakerButton onClick={() => void play()} c={c} />
      </div>
      <canvas
        ref={canvasRef}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        style={{
          width: SIZE, height: SIZE, touchAction: 'none', cursor: 'crosshair',
          background: '#fff', borderRadius: 24, border: `3px solid ${bg.line}`,
          boxShadow: '0 4px 14px rgba(20,30,60,0.08)',
        }}
        aria-label={`Schrijf de letter ${task.letter}`}
      />
      <div style={{ display: 'flex', gap: 12 }}>
        <BigButton onClick={clear} c={c} secondary disabled={busy || !hasInk}>↺ Opnieuw</BigButton>
        <BigButton onClick={() => void check()} c={c} disabled={busy || !hasInk}>Klaar ✓</BigButton>
      </div>
    </div>
  )
}
