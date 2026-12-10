import { qtyOf, setQty } from './cards'
import { createMatchup } from './factory'
import { claimId, isId } from './ids'
import { fixPairs } from './pairs'
import {
  COLORS,
  LIMITS,
  isBorder,
  isPairLayout,
  type CardEntry,
  type Color,
  type Deck,
  type Matchup,
} from './types'

/** Data of unknown shape, from storage or a file, before it is checked. */
type Loose = Record<string, unknown>

/** A plain object: not null and not an array. */
const isObject = (value: unknown): value is Loose =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Strings stay strings, numbers become strings, anything else becomes the fallback. */
function text(value: unknown, max: number, fallback = ''): string {
  const s =
    typeof value === 'string'
      ? value
      : typeof value === 'number' || typeof value === 'boolean'
        ? String(value)
        : fallback
  return s.slice(0, max)
}

/** A missing or unreadable quantity means one copy; zero or less means none. */
function quantity(value: unknown): number {
  const n = Number.parseInt(String(value), 10)
  return Number.isFinite(n) ? Math.min(LIMITS.qty, n) : 1
}

/** A plan's card list from v1 or v2 data, with lengths and quantities capped. */
function entries(value: unknown): CardEntry[] {
  if (!Array.isArray(value)) return []
  const out: CardEntry[] = []
  for (const item of value) {
    if (!isObject(item)) continue
    // v2 uses { name, qty }, v1 used { n, q }.
    const name = text(item.name ?? item.n, LIMITS.cardName).trim()
    const qty = quantity(item.qty ?? item.q)
    // A card listed twice is merged: everything else expects one entry per card.
    if (name && qty > 0) setQty(out, name, Math.min(LIMITS.qty, qtyOf(out, name) + qty))
  }
  return out
}

/** Accepts "UR" (v1) or ["U", "R"] (v2); always returns WUBRG order without repeats. */
function colors(value: unknown): Color[] {
  const letters = Array.isArray(value) ? value.join('') : typeof value === 'string' ? value : ''
  return COLORS.filter((c) => letters.includes(c))
}

/** A positive time in ms since the epoch, or now if the value isn't one. */
function timestamp(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : Date.now()
}

/** One matchup from v1 or v2 data; its id is claimed in `taken` (see {@link normalizeDeck}). */
function normalizeMatchup(raw: Loose, taken: Set<string>): Matchup {
  return {
    ...createMatchup(),
    id: claimId(raw.id, taken),
    name: text(raw.name, LIMITS.matchupName),
    colors: colors(raw.colors),
    subtitle: text(raw.subtitle ?? raw.sub, LIMITS.subtitle),
    // Shown unless turned off: data from before these settings shows both.
    showSubtitle: raw.showSubtitle !== false,
    ins: entries(raw.ins),
    outs: entries(raw.outs),
    notes: text(raw.notes, LIMITS.notes),
    showNotes: raw.showNotes !== false,
    art: isId(raw.art) ? raw.art : '',
    updatedAt: timestamp(raw.updatedAt ?? raw.upd),
    pair: isPairLayout(raw.pair) ? raw.pair : null,
  }
}

/**
 * Turns anything that looks like a deck (from storage, a backup or a v1 export) into a valid
 * {@link Deck}. Unknown fields are dropped, missing ones get defaults, lengths are capped.
 *
 * Ids already in `taken` are replaced, so pass the same set when reading several decks: store
 * actions find matchups by id, which must therefore be unique across every deck.
 */
export function normalizeDeck(raw: unknown, taken = new Set<string>()): Deck {
  const d = isObject(raw) ? raw : {}
  const id = claimId(d.id, taken)
  const matchups = Array.isArray(d.matchups)
    ? d.matchups.filter(isObject).map((m) => normalizeMatchup(m, taken))
    : []
  // Dropped matchups may have left a pair flag with nothing after it.
  fixPairs(matchups)
  return {
    id,
    name: text(d.name, LIMITS.deckName),
    list: text(d.list, LIMITS.deckList),
    border: isBorder(d.border) ? d.border : 'black',
    matchups,
  }
}

/** Every deck and matchup id in `decks`. */
export function idsIn(decks: readonly Deck[]): Set<string> {
  const ids = new Set<string>()
  for (const deck of decks) {
    ids.add(deck.id)
    for (const m of deck.matchups) ids.add(m.id)
  }
  return ids
}

/** Gives a new id to every deck and matchup of `decks` whose id is already in `taken`. */
export function claimIds(decks: Deck[], taken: Set<string>): void {
  for (const deck of decks) {
    deck.id = claimId(deck.id, taken)
    for (const m of deck.matchups) m.id = claimId(m.id, taken)
  }
}
