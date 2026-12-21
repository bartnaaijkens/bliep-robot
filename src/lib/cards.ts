/**
 * Bliep-kaarten: a colour-and-number card game for two players (the child and Bliep).
 * Match the colour or the number on the pile; first one without cards wins.
 * Pure logic: every function returns a new state, so it is easy to test.
 */
import type { Rng } from './rng'

export type CardColor = 'red' | 'yellow' | 'green' | 'blue'
export type CardKind = 'number' | 'skip' | 'draw2' | 'wild'
export type CardMode = 'easy' | 'normal'
export type Player = 0 | 1 // 0 = the child, 1 = Bliep

export interface Card {
  id: number
  kind: CardKind
  color: CardColor | null // null for the colour chooser
  value: number | null    // 0-9 for number cards
}

export interface CardGameState {
  mode: CardMode
  deck: Card[]
  discard: Card[]          // last element is on top
  hands: [Card[], Card[]]
  turn: Player
  color: CardColor         // the colour to follow (differs from the top card after a colour chooser)
  winner: Player | null
  /** The child has one card left and has not called "Bliep!" yet (normal mode only). */
  mustCall: boolean
  /** The card the current player just drew and may still play, or null. */
  drawnId: number | null
}

export const COLORS: CardColor[] = ['red', 'yellow', 'green', 'blue']
export const COLOR_NAMES: Record<CardColor, string> = { red: 'rood', yellow: 'geel', green: 'groen', blue: 'blauw' }
const COLOR_ADJECTIVES: Record<CardColor, string> = { red: 'rode', yellow: 'gele', green: 'groene', blue: 'blauwe' }
export const START_HAND = 7
export const FORGOT_PENALTY = 2

export function buildDeck(mode: CardMode): Card[] {
  const cards: Omit<Card, 'id'>[] = []
  for (const color of COLORS) {
    cards.push({ kind: 'number', color, value: 0 })
    for (let v = 1; v <= 9; v++) {
      cards.push({ kind: 'number', color, value: v })
      cards.push({ kind: 'number', color, value: v })
    }
    cards.push({ kind: 'skip', color, value: null })
    if (mode === 'normal') {
      cards.push({ kind: 'skip', color, value: null })
      cards.push({ kind: 'draw2', color, value: null })
      cards.push({ kind: 'draw2', color, value: null })
    }
  }
  for (let i = 0; i < 4; i++) cards.push({ kind: 'wild', color: null, value: null })
  return cards.map((c, id) => ({ ...c, id }))
}

export function topCard(s: CardGameState): Card {
  return s.discard[s.discard.length - 1]
}

export function canPlay(card: Card, top: Card, color: CardColor): boolean {
  if (card.kind === 'wild') return true
  if (card.color === color) return true
  if (card.kind === 'number') return top.kind === 'number' && card.value === top.value
  return card.kind === top.kind
}

export function playableIds(s: CardGameState, player: Player): number[] {
  if (s.drawnId !== null) {
    // After drawing, only the drawn card may still be played.
    const drawn = s.hands[player].find(c => c.id === s.drawnId)
    return drawn && canPlay(drawn, topCard(s), s.color) ? [drawn.id] : []
  }
  return s.hands[player].filter(c => canPlay(c, topCard(s), s.color)).map(c => c.id)
}

export function newGame(mode: CardMode, rng: Rng, starter: Player = 0): CardGameState {
  let deck = rng.shuffle(buildDeck(mode))
  const hands: [Card[], Card[]] = [deck.slice(0, START_HAND), deck.slice(START_HAND, START_HAND * 2)]
  deck = deck.slice(START_HAND * 2)
  // The first card on the pile is always a number card.
  const firstIdx = deck.findIndex(c => c.kind === 'number')
  const first = deck[firstIdx]
  deck = [...deck.slice(0, firstIdx), ...deck.slice(firstIdx + 1)]
  return {
    mode, deck, discard: [first], hands, turn: starter,
    color: first.color as CardColor, winner: null, mustCall: false, drawnId: null,
  }
}

const other = (p: Player): Player => (p === 0 ? 1 : 0)

/** Takes n cards from the deck, reshuffling the pile (except its top card) when the deck runs out. */
function take(s: CardGameState, player: Player, n: number, rng: Rng): { state: CardGameState; cards: Card[] } {
  let deck = [...s.deck]
  let discard = [...s.discard]
  const got: Card[] = []
  for (let i = 0; i < n; i++) {
    if (deck.length === 0 && discard.length > 1) {
      const top = discard[discard.length - 1]
      deck = rng.shuffle(discard.slice(0, -1))
      discard = [top]
    }
    const card = deck.shift()
    if (!card) break
    got.push(card)
  }
  const hands: [Card[], Card[]] = [...s.hands]
  hands[player] = [...hands[player], ...got]
  return { state: { ...s, deck, discard, hands }, cards: got }
}

export function playCard(s: CardGameState, player: Player, cardId: number, chosen?: CardColor): CardGameState {
  if (s.winner !== null || s.turn !== player) return s
  if (!playableIds(s, player).includes(cardId)) return s
  const card = s.hands[player].find(c => c.id === cardId)!
  const hands: [Card[], Card[]] = [...s.hands]
  hands[player] = hands[player].filter(c => c.id !== cardId)
  let next: CardGameState = {
    ...s, hands,
    discard: [...s.discard, card],
    color: card.kind === 'wild' ? (chosen ?? 'red') : (card.color as CardColor),
    drawnId: null,
    mustCall: player === 0 ? s.mode === 'normal' && hands[0].length === 1 : s.mustCall,
  }
  if (hands[player].length === 0) return { ...next, winner: player, mustCall: false }
  // Skip and +2 give the same player another turn (with two players the other one is skipped).
  next = { ...next, turn: card.kind === 'skip' || card.kind === 'draw2' ? player : other(player) }
  return next
}

/**
 * Effects that hit the other player after a card: +2 cards. Kept apart from playCard because
 * it needs the rng; call it right after playCard with the card that was played.
 */
export function applyPenalty(s: CardGameState, played: Card, by: Player, rng: Rng): CardGameState {
  if (played.kind !== 'draw2' || s.winner !== null) return s
  return take(s, other(by), 2, rng).state
}

/** Draws one card. If it fits, the player may still play it; otherwise the turn passes. */
export function drawCard(s: CardGameState, player: Player, rng: Rng): { state: CardGameState; card: Card | null; playable: boolean } {
  if (s.winner !== null || s.turn !== player || s.drawnId !== null) return { state: s, card: null, playable: false }
  const { state, cards } = take(s, player, 1, rng)
  const card = cards[0] ?? null
  const playable = !!card && canPlay(card, topCard(state), state.color)
  return {
    state: playable ? { ...state, drawnId: card!.id } : { ...state, turn: other(player), drawnId: null },
    card, playable,
  }
}

/** Keeps the drawn card and ends the turn. */
export function pass(s: CardGameState, player: Player): CardGameState {
  if (s.turn !== player || s.drawnId === null) return s
  return { ...s, drawnId: null, turn: other(player) }
}

/** The child has one card left and still has to call "Bliep!". */
export function needsCall(s: CardGameState): boolean {
  return s.mustCall && s.hands[0].length === 1 && s.winner === null
}

export function callBliep(s: CardGameState): CardGameState {
  return { ...s, mustCall: false }
}

/** The child forgot to call "Bliep!" with one card left: two extra cards. */
export function forgotCallPenalty(s: CardGameState, rng: Rng): CardGameState {
  if (!needsCall(s)) return s.mustCall ? { ...s, mustCall: false } : s
  return { ...take(s, 0, FORGOT_PENALTY, rng).state, mustCall: false }
}

export type BotMove = { type: 'play'; cardId: number; color?: CardColor } | { type: 'draw' } | { type: 'pass' }

function favouriteColor(hand: Card[], rng: Rng): CardColor {
  const counts = COLORS.map(col => hand.filter(c => c.color === col).length)
  const max = Math.max(...counts)
  if (max === 0) return rng.pick(COLORS)
  return COLORS[counts.indexOf(max)]
}

/** Easy: any fitting card. Normal: saves action cards for when the child is nearly out. */
export function botChooseMove(s: CardGameState, rng: Rng): BotMove {
  const ids = playableIds(s, 1)
  if (ids.length === 0) return s.drawnId !== null ? { type: 'pass' } : { type: 'draw' }
  const hand = s.hands[1]
  const options = hand.filter(c => ids.includes(c.id))
  let pick: Card
  if (s.mode === 'easy') {
    pick = rng.pick(options)
  } else {
    const childAlmostOut = s.hands[0].length <= 2
    const rank = (c: Card) =>
      c.kind === 'wild' ? 0
      : c.kind === 'number' ? (childAlmostOut ? 1 : 3)
      : (childAlmostOut ? 3 : 2)
    const best = Math.max(...options.map(rank))
    const top = options.filter(c => rank(c) === best)
    // Among equals, follow the colour Bliep has most of.
    const fav = favouriteColor(hand, rng)
    pick = top.find(c => c.color === fav) ?? top[0]
  }
  if (pick.kind === 'wild') {
    const rest = hand.filter(c => c.id !== pick.id)
    return { type: 'play', cardId: pick.id, color: favouriteColor(rest, rng) }
  }
  return { type: 'play', cardId: pick.id }
}

export function cardLabel(card: Card): string {
  if (card.kind === 'wild') return 'kleurkiezer'
  const col = COLOR_ADJECTIVES[card.color as CardColor]
  if (card.kind === 'skip') return `${col} sla-over`
  if (card.kind === 'draw2') return `${col} plus twee`
  return `${col} ${card.value}`
}
