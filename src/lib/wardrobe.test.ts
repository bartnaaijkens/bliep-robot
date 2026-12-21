import { describe, expect, it } from 'vitest'
import { ITEMS, cardGift, emptyWardrobe, toggleWear, unlockNext } from './wardrobe'

describe('wardrobe', () => {
  it('has unique ids and enough items per slot', () => {
    expect(new Set(ITEMS.map(i => i.id)).size).toBe(ITEMS.length)
    for (const slot of ['head', 'eyes', 'neck', 'hand']) {
      expect(ITEMS.filter(i => i.slot === slot).length).toBeGreaterThanOrEqual(3)
    }
  })
  it('gives items in order, never twice, and stops when all are won', () => {
    let w = emptyWardrobe()
    const got: string[] = []
    for (let i = 0; i < ITEMS.length + 2; i++) {
      const r = unlockNext(w)
      w = r.wardrobe
      if (r.item) got.push(r.item.id)
    }
    expect(got).toEqual(ITEMS.map(i => i.id))
  })
  it('gives at most one card gift a day', () => {
    const day1 = new Date(2026, 11, 21, 9)
    const a = cardGift(emptyWardrobe(), day1)
    expect(a.item).not.toBeNull()
    const b = cardGift(a.wardrobe, new Date(2026, 11, 21, 18))
    expect(b.item).toBeNull()
    const c = cardGift(b.wardrobe, new Date(2026, 11, 22, 9))
    expect(c.item).not.toBeNull()
  })
  it('wears one item per slot and takes it off on a second tap', () => {
    let w = { ...emptyWardrobe(), owned: ['crown', 'tophat', 'wand'] }
    w = toggleWear(w, 'crown')
    w = toggleWear(w, 'wand')
    expect(w.worn).toEqual({ head: 'crown', hand: 'wand' })
    w = toggleWear(w, 'tophat')
    expect(w.worn.head).toBe('tophat')
    w = toggleWear(w, 'tophat')
    expect(w.worn.head).toBeUndefined()
  })
  it('cannot wear what is not owned', () => {
    const w = toggleWear(emptyWardrobe(), 'crown')
    expect(w.worn).toEqual({})
  })
})
