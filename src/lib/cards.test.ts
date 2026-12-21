import { describe, expect, it } from 'vitest'
import {
  applyPenalty, botChooseMove, buildDeck, callBliep, canPlay, drawCard, forgotCallPenalty,
  newGame, pass, playCard, playableIds, topCard, START_HAND,
} from './cards'
import type { Card, CardGameState, CardMode } from './cards'
import { makeRng } from './rng'

const num = (id: number, color: Card['color'], value: number): Card => ({ id, kind: 'number', color, value })

function state(over: Partial<CardGameState>): CardGameState {
  return {
    mode: 'normal', deck: [], discard: [num(100, 'red', 5)], hands: [[], []], turn: 0,
    color: 'red', winner: null, mustCall: false, drawnId: null, ...over,
  }
}

describe('deck', () => {
  it('has no +2 cards in easy mode', () => {
    expect(buildDeck('easy').some(c => c.kind === 'draw2')).toBe(false)
    expect(buildDeck('normal').filter(c => c.kind === 'draw2')).toHaveLength(8)
  })
  it('gives unique ids', () => {
    const d = buildDeck('normal')
    expect(new Set(d.map(c => c.id)).size).toBe(d.length)
  })
  it('deals 7 cards each and starts on a number card', () => {
    const g = newGame('normal', makeRng('a'))
    expect(g.hands[0]).toHaveLength(START_HAND)
    expect(g.hands[1]).toHaveLength(START_HAND)
    expect(topCard(g).kind).toBe('number')
    expect(g.deck.length + g.discard.length + 14).toBe(buildDeck('normal').length)
  })
})

describe('canPlay', () => {
  const top = num(1, 'red', 5)
  it('matches colour or number', () => {
    expect(canPlay(num(2, 'red', 1), top, 'red')).toBe(true)
    expect(canPlay(num(3, 'blue', 5), top, 'red')).toBe(true)
    expect(canPlay(num(4, 'blue', 1), top, 'red')).toBe(false)
  })
  it('follows the chosen colour after a colour chooser', () => {
    const wild: Card = { id: 9, kind: 'wild', color: null, value: null }
    expect(canPlay(num(2, 'green', 1), wild, 'green')).toBe(true)
    expect(canPlay(num(2, 'red', 1), wild, 'green')).toBe(false)
  })
  it('matches action on action', () => {
    const skipRed: Card = { id: 1, kind: 'skip', color: 'red', value: null }
    expect(canPlay({ id: 2, kind: 'skip', color: 'blue', value: null }, skipRed, 'red')).toBe(true)
  })
})

describe('turns', () => {
  it('passes the turn after a number card', () => {
    const s = playCard(state({ hands: [[num(1, 'red', 2), num(2, 'blue', 3)], [num(3, 'red', 4)]] }), 0, 1)
    expect(s.turn).toBe(1)
    expect(topCard(s).id).toBe(1)
  })
  it('lets the same player go again after skip', () => {
    const skip: Card = { id: 1, kind: 'skip', color: 'red', value: null }
    const s = playCard(state({ hands: [[skip, num(2, 'blue', 3)], [num(3, 'red', 4)]] }), 0, 1)
    expect(s.turn).toBe(0)
  })
  it('makes the other player take two after +2', () => {
    const d2: Card = { id: 1, kind: 'draw2', color: 'red', value: null }
    const rng = makeRng('x')
    let s = state({ deck: [num(10, 'blue', 1), num(11, 'blue', 2)], hands: [[d2, num(2, 'blue', 3)], [num(3, 'red', 4)]] })
    s = applyPenalty(playCard(s, 0, 1), d2, 0, rng)
    expect(s.hands[1]).toHaveLength(3)
    expect(s.turn).toBe(0)
  })
  it('refuses a card that does not fit or a move out of turn', () => {
    const s = state({ hands: [[num(1, 'blue', 2)], [num(3, 'red', 4)]] })
    expect(playCard(s, 0, 1)).toBe(s)
    expect(playCard(s, 1, 3)).toBe(s)
  })
  it('ends the game when a hand is empty', () => {
    const s = playCard(state({ hands: [[num(1, 'red', 2)], [num(3, 'red', 4)]] }), 0, 1)
    expect(s.winner).toBe(0)
  })
  it('sets the chosen colour after a colour chooser', () => {
    const wild: Card = { id: 1, kind: 'wild', color: null, value: null }
    const s = playCard(state({ hands: [[wild, num(2, 'blue', 3)], [num(3, 'red', 4)]] }), 0, 1, 'green')
    expect(s.color).toBe('green')
  })
})

describe('drawing', () => {
  it('may play a fitting drawn card, or pass', () => {
    const s0 = state({ deck: [num(10, 'red', 1)], hands: [[num(1, 'blue', 2)], [num(3, 'red', 4)]] })
    const { state: s, playable } = drawCard(s0, 0, makeRng('d'))
    expect(playable).toBe(true)
    expect(s.turn).toBe(0)
    expect(playableIds(s, 0)).toEqual([10])
    expect(pass(s, 0).turn).toBe(1)
  })
  it('passes the turn when the drawn card does not fit', () => {
    const s0 = state({ deck: [num(10, 'blue', 1)], hands: [[num(1, 'blue', 2)], [num(3, 'red', 4)]] })
    const { state: s, playable } = drawCard(s0, 0, makeRng('d'))
    expect(playable).toBe(false)
    expect(s.turn).toBe(1)
  })
  it('reshuffles the pile when the deck is empty, keeping the top card', () => {
    const pile = [num(20, 'blue', 1), num(21, 'green', 2), num(100, 'red', 5)]
    const s0 = state({ deck: [], discard: pile, hands: [[num(1, 'blue', 2)], [num(3, 'red', 4)]] })
    const { state: s, card } = drawCard(s0, 0, makeRng('r'))
    expect(card).not.toBeNull()
    expect(topCard(s).id).toBe(100)
    expect(s.deck.length + s.discard.length).toBe(2)
  })
})

describe('calling Bliep', () => {
  it('requires a call with one card left in normal mode', () => {
    const s = playCard(state({ hands: [[num(1, 'red', 2), num(2, 'blue', 3)], [num(3, 'red', 4)]] }), 0, 1)
    expect(s.mustCall).toBe(true)
    expect(callBliep(s).mustCall).toBe(false)
    const punished = forgotCallPenalty({ ...s, deck: [num(10, 'blue', 1), num(11, 'blue', 2)] }, makeRng('p'))
    expect(punished.hands[0]).toHaveLength(3)
  })
  it('does not punish a call once the hand has grown again', () => {
    const s = state({ mustCall: true, deck: [num(10, 'blue', 1)], hands: [[num(1, 'red', 2), num(2, 'blue', 3)], [num(3, 'red', 4)]] })
    const after = forgotCallPenalty(s, makeRng('q'))
    expect(after.hands[0]).toHaveLength(2)
    expect(after.mustCall).toBe(false)
  })
  it('never requires a call in easy mode', () => {
    const s = playCard(state({ mode: 'easy', hands: [[num(1, 'red', 2), num(2, 'blue', 3)], [num(3, 'red', 4)]] }), 0, 1)
    expect(s.mustCall).toBe(false)
  })
})

describe('Bliep as a player', () => {
  it('chooses a colour from his own hand after a colour chooser', () => {
    const wild: Card = { id: 1, kind: 'wild', color: null, value: null }
    const s = state({ turn: 1, color: 'yellow', hands: [[num(5, 'red', 1)], [wild, num(2, 'blue', 3), num(3, 'blue', 4)]] })
    expect(botChooseMove(s, makeRng('b'))).toEqual({ type: 'play', cardId: 1, color: 'blue' })
  })

  for (const mode of ['easy', 'normal'] as CardMode[]) {
    it(`always makes a legal move and games end (${mode})`, () => {
      for (let g = 0; g < 50; g++) {
        const rng = makeRng(`${mode}-${g}`)
        let s = newGame(mode, rng)
        let moves = 0
        while (s.winner === null && moves < 2000) {
          const player = s.turn
          // The child plays like Bliep in this simulation, and always calls in time.
          const move = botChooseMove(player === 1 ? s : { ...s, hands: [s.hands[1], s.hands[0]] as [Card[], Card[]] }, rng)
          if (move.type === 'play') {
            const card = s.hands[player].find(c => c.id === move.cardId)!
            expect(playableIds(s, player)).toContain(card.id)
            s = applyPenalty(playCard(s, player, card.id, move.color), card, player, rng)
            if (s.mustCall) s = callBliep(s)
          } else if (move.type === 'draw') {
            s = drawCard(s, player, rng).state
          } else {
            s = pass(s, player)
          }
          moves++
        }
        expect(s.winner).not.toBeNull()
      }
    })
  }
})
