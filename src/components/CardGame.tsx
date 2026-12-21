import { useEffect, useRef, useState } from 'react'
import type { BliepPalette, BgPalette } from '../lib/palettes'
import {
  COLORS, COLOR_NAMES, applyPenalty, botChooseMove, callBliep, cardLabel, drawCard,
  forgotCallPenalty, needsCall, newGame, pass, playCard, playableIds, topCard,
} from '../lib/cards'
import type { CardColor, CardGameState, CardMode, Player } from '../lib/cards'
import { makeRng } from '../lib/rng'
import { CARD_COLORS, COLOR_SHAPES, CardView } from './CardView'

interface Props {
  mode: CardMode
  say: (text: string) => Promise<void>
  onFinish: (winner: Player) => void
  c: BliepPalette
  bg: BgPalette
}

const BOT_DELAY = 1300
const CALL_WINDOW = 2800 // time to tap "Bliep!" before Bliep notices

/** Bliep-kaarten: the child against Bliep. Game state lives here; the rules in lib/cards. */
export function CardGame({ mode, say, onFinish, c, bg }: Props) {
  const rng = useRef(makeRng(String(Date.now())))
  const [game, setGame] = useState<CardGameState>(() => newGame(mode, rng.current))
  const [picking, setPicking] = useState<number | null>(null)  // colour chooser waiting for a colour
  const [wobble, setWobble] = useState<number | null>(null)
  const finished = useRef(false)

  useEffect(() => {
    void say(mode === 'easy'
      ? 'Jij mag beginnen! Leg een kaart met dezelfde kleur of hetzelfde getal.'
      : 'Jij mag beginnen! Vergeet niet Bliep te roepen bij je laatste kaart.')
  }, [mode, say])

  // Bliep's turn: one step at a time, slow enough to follow.
  useEffect(() => {
    if (game.winner !== null || game.turn !== 1) return
    const t = setTimeout(() => {
      if (needsCall(game)) {
        setGame(forgotCallPenalty(game, rng.current))
        void say('Oei, je vergat Bliep te roepen! Pak twee kaarten.')
        return
      }
      const move = botChooseMove(game, rng.current)
      if (move.type === 'draw') {
        setGame(drawCard(game, 1, rng.current).state)
        void say('Ik pak een kaart.')
        return
      }
      if (move.type === 'pass') {
        setGame(pass(game, 1))
        void say('Jouw beurt!')
        return
      }
      const card = game.hands[1].find(x => x.id === move.cardId)!
      const next = applyPenalty(playCard(game, 1, card.id, move.color), card, 1, rng.current)
      setGame(next)
      let text =
        card.kind === 'wild' ? `Kleurkiezer! Ik kies ${COLOR_NAMES[move.color!]}.`
        : card.kind === 'draw2' ? 'Plus twee! Jij pakt twee kaarten, en ik mag nog een keer.'
        : card.kind === 'skip' ? 'Sla over! Ik mag nog een keer.'
        : cardLabel(card) + '.'
      if (next.hands[1].length === 1) text += ' Bliep! Nog één kaart!'
      void say(text)
    }, needsCall(game) ? CALL_WINDOW : BOT_DELAY)
    return () => clearTimeout(t)
  }, [game, say])

  useEffect(() => {
    if (game.winner === null || finished.current) return
    finished.current = true
    const t = setTimeout(() => onFinish(game.winner as Player), 900)
    return () => clearTimeout(t)
  }, [game.winner, onFinish])

  const myTurn = game.turn === 0 && game.winner === null && picking === null
  const playable = myTurn ? playableIds(game, 0) : []
  const mustDraw = myTurn && playable.length === 0 && game.drawnId === null

  const afterMyCard = (next: CardGameState, kind: string) => {
    setGame(next)
    if (next.winner !== null) return
    if (kind === 'draw2') void say('Plus twee! Bliep pakt twee kaarten, en jij mag nog een keer!')
    else if (kind === 'skip') void say('Sla over! Jij mag nog een keer!')
    else if (next.hands[0].length === 1 && mode === 'easy') void say('Nog één kaart!')
  }

  const tapCard = (id: number) => {
    if (!myTurn) return
    if (!playable.includes(id)) {
      setWobble(id)
      setTimeout(() => setWobble(null), 450)
      void say(game.drawnId !== null ? 'Je mag alleen de kaart leggen die je net pakte.' : 'Die past niet. Zoek dezelfde kleur of hetzelfde getal.')
      return
    }
    const card = game.hands[0].find(x => x.id === id)!
    if (card.kind === 'wild') {
      setPicking(id)
      void say('Welke kleur kies je?')
      return
    }
    afterMyCard(applyPenalty(playCard(game, 0, id), card, 0, rng.current), card.kind)
  }

  const chooseColor = (color: CardColor) => {
    if (picking === null) return
    const card = game.hands[0].find(x => x.id === picking)!
    setPicking(null)
    afterMyCard(playCard(game, 0, card.id, color), 'wild')
    void say(`Jij kiest ${COLOR_NAMES[color]}!`)
  }

  const draw = () => {
    if (!myTurn || game.drawnId !== null) return
    const { state, playable: fits } = drawCard(game, 0, rng.current)
    setGame(state)
    void say(fits ? 'Die past! Leg hem maar neer.' : 'Die past niet. Bliep is aan de beurt.')
  }

  const top = topCard(game)
  const hint =
    game.winner !== null ? ''
    : picking !== null ? 'Kies een kleur'
    : game.turn === 1 ? 'Bliep is aan de beurt…'
    : game.drawnId !== null ? 'Leg je nieuwe kaart neer, of houd hem'
    : mustDraw ? 'Niks past: pak een kaart van de stapel'
    : 'Jouw beurt!'

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <style>{`@keyframes card-wobble { 0%,100%{translate:0;} 25%{translate:-6px;} 75%{translate:6px;} }
        @keyframes card-glow { 0%,100%{box-shadow:0 0 0 0 #FFC94D00;} 50%{box-shadow:0 0 0 8px #FFC94Daa;} }`}</style>

      {/* Bliep's cards */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex' }}>
          {game.hands[1].slice(0, 12).map((card, i) => (
            <div key={card.id} style={{ marginLeft: i === 0 ? 0 : -26 }}><CardView width={40} /></div>
          ))}
        </div>
        <span style={{ fontFamily: '"Nunito", system-ui', fontWeight: 800, fontSize: 15, color: c.deepBlue }}>
          🤖 {game.hands[1].length}
        </span>
      </div>

      {/* Pile, discard and the colour to follow */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ borderRadius: 14, animation: mustDraw ? 'card-glow 1s ease-in-out infinite' : 'none' }}>
          <CardView width={70} onClick={myTurn && game.drawnId === null ? draw : undefined} label="Pak een kaart" />
        </div>
        <CardView card={top} width={84} label={cardLabel(top)} />
        <div aria-label={`Kleur: ${COLOR_NAMES[game.color]}`} style={{
          width: 44, height: 44, borderRadius: '50%', background: CARD_COLORS[game.color],
          color: '#fff', fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
        }}>{COLOR_SHAPES[game.color]}</div>
      </div>

      <div style={{ minHeight: 26, fontFamily: '"Patrick Hand", cursive', fontSize: 22, color: c.deepBlue, textAlign: 'center' }}>{hint}</div>

      {/* Colour picker after a colour chooser */}
      {picking !== null && (
        <div style={{ display: 'flex', gap: 12 }}>
          {COLORS.map(col => (
            <button key={col} onClick={() => chooseColor(col)} aria-label={COLOR_NAMES[col]} style={{
              width: 62, height: 62, borderRadius: '50%', border: '4px solid #fff', cursor: 'pointer',
              background: CARD_COLORS[col], color: '#fff', fontSize: 28,
              boxShadow: '0 3px 10px rgba(0,0,0,0.25)',
            }}>{COLOR_SHAPES[col]}</button>
          ))}
        </div>
      )}

      {/* Buttons that only appear when needed */}
      <div style={{ display: 'flex', gap: 10, minHeight: 0 }}>
        {needsCall(game) && (
          <button onClick={() => { setGame(callBliep(game)); void say('Bliep! Goed geroepen!') }} style={{
            height: 56, padding: '0 26px', borderRadius: 99, border: 'none', cursor: 'pointer',
            fontFamily: '"Patrick Hand", cursive', fontSize: 28, color: '#fff',
            background: 'linear-gradient(135deg, #E5484D, #B8262B)', animation: 'card-glow 0.8s ease-in-out infinite',
          }}>Bliep!</button>
        )}
        {myTurn && game.drawnId !== null && (
          <button onClick={() => { setGame(pass(game, 0)) }} style={{
            height: 48, padding: '0 20px', borderRadius: 16, border: `2px solid ${c.blue}55`, background: '#fff',
            cursor: 'pointer', fontFamily: '"Patrick Hand", cursive', fontSize: 22, color: c.deepBlue,
          }}>Houden</button>
        )}
      </div>

      {/* The child's cards */}
      <div style={{
        width: '100%', display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center',
        padding: '14px 4px 4px', background: bg.soft, borderRadius: 18, boxShadow: `inset 0 0 0 1.5px ${bg.line}`,
      }}>
        {game.hands[0].map(card => {
          const fits = playable.includes(card.id)
          return (
            <CardView key={card.id} card={card} width={58}
              lifted={fits && (mode === 'easy' || card.id === game.drawnId)}
              dim={myTurn && mode === 'easy' && !fits}
              wobble={wobble === card.id}
              onClick={() => tapCard(card.id)}
              label={cardLabel(card)}
            />
          )
        })}
      </div>
    </div>
  )
}
