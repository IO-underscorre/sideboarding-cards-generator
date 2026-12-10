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
 * Where a matchup's card sits among the deck's printed cards, as its footer, the index card and
 * the arrows under the preview say it: "3 of 10", and "3a" or "3b" for the faces of a two-faced
 * card, so that a face can be told apart from the other and looked up on the index card.
 */
export interface CardNumber {
  /** The card's position in print order, from 1. */
  position: number
  /** How many cards the deck prints. */
  total: number
  /** 'a' on the first face of a two-faced card, 'b' on the second, null on a single card. */
  face: 'a' | 'b' | null
}

/** The {@link CardNumber} of every matchup of the deck, by index. */
export function cardNumbers(matchups: readonly Matchup[]): CardNumber[] {
  const spans = cardSpans(matchups)
  return spans.flatMap((span, i): CardNumber[] => {
    const number = { position: i + 1, total: spans.length }
    return span.size === 2
      ? [
          { ...number, face: 'a' },
          { ...number, face: 'b' },
        ]
      : [{ ...number, face: null }]
  })
}

/** A {@link CardNumber} as the interface shows it, without padding: "3", "3a", "3b". */
export const numberLabel = ({ position, face }: CardNumber): string => `${position}${face ?? ''}`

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
