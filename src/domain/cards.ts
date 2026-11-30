import { LIMITS, type CardEntry } from './types'

/** "4 Lightning Bolt", "4x Lightning Bolt". */
export const CARD_LINE = /^(\d+)\s*x?\s+(.+)$/i

/** Card names are compared without regard to case. */
export const sameCard = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase()

/** Total copies in a list. */
export const totalQty = (list: readonly CardEntry[]): number =>
  list.reduce((sum, card) => sum + card.qty, 0)

/** Copies of `name` in a list, 0 if it isn't there. */
export const qtyOf = (list: readonly CardEntry[], name: string): number =>
  list.find((card) => sameCard(card.name, name))?.qty ?? 0

/** Sets the quantity of a card in place; zero or less removes it. */
export function setQty(list: CardEntry[], name: string, qty: number): void {
  const index = list.findIndex((card) => sameCard(card.name, name))
  const existing = list[index]
  if (qty <= 0) {
    if (existing) list.splice(index, 1)
  } else if (existing) {
    existing.qty = qty
  } else {
    list.push({ name, qty })
  }
}

/**
 * Most copies of a card a plan can use: as many as `pool` (the deck list's main or side) has,
 * or a fixed number for a card typed in by hand.
 */
export const maxCopies = (pool: readonly CardEntry[], name: string): number =>
  Math.min(LIMITS.qty, qtyOf(pool, name) || LIMITS.unlistedCopies)

/**
 * The quantity after adding `delta` copies (negative removes), kept between 0 and `max`.
 * A quantity already above `max`, because the deck list changed since, never goes up, and
 * lowering it always works.
 */
export function stepQty(current: number, delta: number, max: number): number {
  if (delta <= 0) return Math.max(0, current + delta)
  return current >= max ? current : Math.min(max, current + delta)
}

/** Cards with a quantity, in the order they appear in the deck list. Unlisted cards go last. */
export function sortByPool(list: readonly CardEntry[], pool: readonly CardEntry[]): CardEntry[] {
  const position = new Map(pool.map((card, i) => [card.name.toLowerCase(), i]))
  const rank = (card: CardEntry) => position.get(card.name.toLowerCase()) ?? Number.MAX_SAFE_INTEGER
  return list.filter((card) => card.qty > 0).sort((a, b) => rank(a) - rank(b))
}

/** Reads what someone typed in the "other card" field: "Duress" or "2 Duress". */
export function parseCardInput(raw: string): CardEntry | null {
  const text = raw.trim()
  if (!text) return null
  const match = CARD_LINE.exec(text)
  const qty = match ? Math.min(LIMITS.qty, Number(match[1])) : 1
  const name = (match?.[2] ?? text).trim().slice(0, LIMITS.cardName)
  return name ? { name, qty } : null
}
