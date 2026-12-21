/**
 * Clothes and accessories that Evi wins and puts on Bliep (Zoë's idea).
 * One item per slot can be worn. Saved per profile.
 */
import type { ProfileId } from './profile'

export type Slot = 'head' | 'eyes' | 'neck' | 'hand'

export interface WardrobeItem {
  id: string
  name: string     // with article, for Bliep to say: "een kroon"
  emoji: string
  slot: Slot
}

/** In the order they are won: the first gifts are the most exciting ones. */
export const ITEMS: WardrobeItem[] = [
  { id: 'crown', name: 'een kroon', emoji: '👑', slot: 'head' },
  { id: 'wand', name: 'een toverstaf', emoji: '🪄', slot: 'hand' },
  { id: 'sunglasses', name: 'een zonnebril', emoji: '🕶️', slot: 'eyes' },
  { id: 'balloon', name: 'een ballon', emoji: '🎈', slot: 'hand' },
  { id: 'medal', name: 'een medaille', emoji: '🏅', slot: 'neck' },
  { id: 'tophat', name: 'een hoge hoed', emoji: '🎩', slot: 'head' },
  { id: 'bow', name: 'een strik', emoji: '🎀', slot: 'neck' },
  { id: 'sunflower', name: 'een zonnebloem', emoji: '🌻', slot: 'hand' },
  { id: 'glasses', name: 'een bril', emoji: '👓', slot: 'eyes' },
  { id: 'sunhat', name: 'een zonnehoed', emoji: '👒', slot: 'head' },
  { id: 'scarf', name: 'een sjaal', emoji: '🧣', slot: 'neck' },
  { id: 'lolly', name: 'een lolly', emoji: '🍭', slot: 'hand' },
  { id: 'cap', name: 'een pet', emoji: '🧢', slot: 'head' },
  { id: 'teddy', name: 'een knuffelbeer', emoji: '🧸', slot: 'hand' },
  { id: 'goggles', name: 'een duikbril', emoji: '🥽', slot: 'eyes' },
  { id: 'necklace', name: 'een ketting', emoji: '📿', slot: 'neck' },
  { id: 'icecream', name: 'een ijsje', emoji: '🍦', slot: 'hand' },
  { id: 'graduate', name: 'een afstudeerhoed', emoji: '🎓', slot: 'head' },
  { id: 'star', name: 'een ster', emoji: '🌟', slot: 'hand' },
  { id: 'butterfly', name: 'een vlinder', emoji: '🦋', slot: 'neck' },
]

export const ITEM_BY_ID: Record<string, WardrobeItem> = Object.fromEntries(ITEMS.map(i => [i.id, i]))

export type Outfit = Partial<Record<Slot, string>>

export interface Wardrobe {
  owned: string[]
  worn: Outfit
  /** Day (YYYY-MM-DD) of the last gift from the card game: at most one a day. */
  lastCardGift: string | null
}

export const emptyWardrobe = (): Wardrobe => ({ owned: [], worn: {}, lastCardGift: null })

const keyFor = (p: ProfileId) => `bliep_wardrobe_${p}`

export function loadWardrobe(p: ProfileId): Wardrobe {
  try {
    const raw = JSON.parse(localStorage.getItem(keyFor(p)) ?? 'null') as Wardrobe | null
    if (raw && Array.isArray(raw.owned)) {
      const owned = raw.owned.filter(id => ITEM_BY_ID[id])
      const worn: Outfit = {}
      for (const [slot, id] of Object.entries(raw.worn ?? {})) {
        if (id && owned.includes(id) && ITEM_BY_ID[id].slot === slot) worn[slot as Slot] = id
      }
      return { owned, worn, lastCardGift: raw.lastCardGift ?? null }
    }
  } catch { /* ignore */ }
  return emptyWardrobe()
}

export function saveWardrobe(p: ProfileId, w: Wardrobe): void {
  localStorage.setItem(keyFor(p), JSON.stringify(w))
}

/** Gives the next item not owned yet; null when everything has been won. */
export function unlockNext(w: Wardrobe): { wardrobe: Wardrobe; item: WardrobeItem | null } {
  const item = ITEMS.find(i => !w.owned.includes(i.id)) ?? null
  if (!item) return { wardrobe: w, item: null }
  return { wardrobe: { ...w, owned: [...w.owned, item.id] }, item }
}

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** A gift for winning the card game, once a day. */
export function cardGift(w: Wardrobe, today: Date): { wardrobe: Wardrobe; item: WardrobeItem | null } {
  const day = dayKey(today)
  if (w.lastCardGift === day) return { wardrobe: w, item: null }
  const { wardrobe, item } = unlockNext(w)
  return item ? { wardrobe: { ...wardrobe, lastCardGift: day }, item } : { wardrobe: w, item: null }
}

/** Puts an item on, replacing what is in its slot; tapping the worn item takes it off. */
export function toggleWear(w: Wardrobe, id: string): Wardrobe {
  const item = ITEM_BY_ID[id]
  if (!item || !w.owned.includes(id)) return w
  const worn = { ...w.worn }
  if (worn[item.slot] === id) delete worn[item.slot]
  else worn[item.slot] = id
  return { ...w, worn }
}
