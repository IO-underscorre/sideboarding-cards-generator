/**
 * @file Two-faced cards: two adjacent matchups of a deck printed as one card, split or
 * double-faced. The first face carries the layout in `Matchup.pair`; the second is simply the
 * next matchup. Everything that needs to know which matchups share a card reads it from here.
 */
import type { Matchup, PairLayout } from './types'

/**
 * Where one printed card sits in a deck's matchups: the index of its first face and how many
 * faces it has.
 */
export interface CardSpan {
  start: number
  /** 1 for a single card, 2 for a two-faced one. */
  size: 1 | 2
  /** How the two faces share the card; null for a single card. */
  layout: PairLayout | null
}

/**
 * Splits a deck's matchups into the cards they are printed on, in print order. A `pair` with no
 * matchup after it, or on a matchup that is already a second face, is ignored: those are the
 * flags {@link fixPairs} clears.
 */
export function cardSpans(matchups: readonly Matchup[]): CardSpan[] {
  const spans: CardSpan[] = []
  for (let i = 0; i < matchups.length;) {
    const layout = matchups[i]?.pair ?? null
    if (layout && i + 1 < matchups.length) {
      spans.push({ start: i, size: 2, layout })
      i += 2
    } else {
      spans.push({ start: i, size: 1, layout: null })
      i += 1
    }
  }
  return spans
}

/** The card that holds the matchup at `index`, or null if there is no such matchup. */
export function cardAt(matchups: readonly Matchup[], index: number): CardSpan | null {
  return cardSpans(matchups).find((s) => index >= s.start && index < s.start + s.size) ?? null
}

/**
 * Clears the `pair` flags that {@link cardSpans} ignores, on the last matchup and on second
 * faces, so that stored data says exactly what is printed. Changes `matchups` in place.
 */
export function fixPairs(matchups: Matchup[]): void {
  const firsts = new Set(cardSpans(matchups).flatMap((s) => (s.size === 2 ? [s.start] : [])))
  matchups.forEach((m, i) => {
    if (m.pair && !firsts.has(i)) m.pair = null
  })
}
