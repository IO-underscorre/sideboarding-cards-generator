import { createMatchup } from './factory'
import { isId, uid } from './ids'
import {
  COLORS,
  LIMITS,
  isBorder,
  type CardEntry,
  type Color,
  type Deck,
  type Matchup,
} from './types'

type Loose = Record<string, unknown>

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

function quantity(value: unknown): number {
  const n = Number.parseInt(String(value), 10)
  return Number.isFinite(n) ? Math.max(1, Math.min(LIMITS.qty, n)) : 1
}

function entries(value: unknown): CardEntry[] {
  if (!Array.isArray(value)) return []
  const out: CardEntry[] = []
  for (const item of value) {
    if (!isObject(item)) continue
    // v2 uses { name, qty }, v1 used { n, q }.
    const name = text(item.name ?? item.n, LIMITS.cardName).trim()
    if (name) out.push({ name, qty: quantity(item.qty ?? item.q) })
  }
  return out
}

/** Accepts "UR" (v1) or ["U", "R"] (v2); always returns WUBRG order without repeats. */
function colors(value: unknown): Color[] {
  const letters = Array.isArray(value) ? value.join('') : typeof value === 'string' ? value : ''
  return COLORS.filter((c) => letters.includes(c))
}

function timestamp(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : Date.now()
}

function normalizeMatchup(raw: Loose, usedIds: Set<string>): Matchup {
  let id = isId(raw.id) ? raw.id : uid()
  while (usedIds.has(id)) id = uid()
  usedIds.add(id)
  return {
    ...createMatchup(),
    id,
    name: text(raw.name, LIMITS.matchupName),
    colors: colors(raw.colors),
    subtitle: text(raw.subtitle ?? raw.sub, LIMITS.subtitle),
    ins: entries(raw.ins),
    outs: entries(raw.outs),
    notes: text(raw.notes, LIMITS.notes),
    art: isId(raw.art) ? raw.art : '',
    updatedAt: timestamp(raw.updatedAt ?? raw.upd),
  }
}

/**
 * Turns anything that looks like a deck (from storage, a backup or a v1 export) into a valid
 * {@link Deck}. Unknown fields are dropped, missing ones get defaults, lengths are capped.
 */
export function normalizeDeck(raw: unknown): Deck {
  const d = isObject(raw) ? raw : {}
  const usedIds = new Set<string>()
  const matchups = Array.isArray(d.matchups)
    ? d.matchups.filter(isObject).map((m) => normalizeMatchup(m, usedIds))
    : []
  return {
    id: isId(d.id) ? d.id : uid(),
    name: text(d.name, LIMITS.deckName),
    list: text(d.list, 20_000),
    border: isBorder(d.border) ? d.border : 'black',
    matchups,
  }
}
