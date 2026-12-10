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
 * the arrows under the preview say it: "3 of 10". The two faces of a card share its number, as
 * on Magic cards; screen readers also hear which face it is.
 */
export interface CardNumber {
  /** The card's position in print order, from 1. */
  position: number
  /** How many cards the deck prints. */
  total: number
  /** Which face of a two-faced card the matchup is; null on a single card. */
  face: 'first' | 'second' | null
  /** How the faces share the card; null on a single card. */
  layout: PairLayout | null
}

/** The {@link CardNumber} of every matchup of the deck, by index. */
export function cardNumbers(matchups: readonly Matchup[]): CardNumber[] {
  const spans = cardSpans(matchups)
  return spans.flatMap((span, i): CardNumber[] => {
    const number = { position: i + 1, total: spans.length, layout: span.layout }
    return span.size === 2
      ? [
          { ...number, face: 'first' },
          { ...number, face: 'second' },
        ]
      : [{ ...number, face: null }]
  })
}

/**
 * Where a face of a two-faced card is printed: on the front or the back of a double-faced card,
 * on the left or the right half of a split card, as it is read.
 */
export type Side = 'front' | 'back' | 'left' | 'right'

/** The {@link Side} a face is printed on, on a card of `layout`. */
export function sideOf(face: 'first' | 'second', layout: PairLayout): Side {
  if (layout === 'split') return face === 'first' ? 'left' : 'right'
  return face === 'first' ? 'front' : 'back'
}

/** The side of the matchup numbered `n` (see {@link cardNumbers}); null on a single card. */
export function sideOfNumber(n: CardNumber | undefined): Side | null {
  return n?.face && n.layout ? sideOf(n.face, n.layout) : null
}

/**
 * The faces of a card that the index card lists, a line each: both, unless the second has the
 * name (case and spaces aside) and colours of the first, as on the play and on the draw against
 * one deck, where a second line would say nothing new.
 */
export function listedFaces(faces: readonly Matchup[]): Matchup[] {
  const [first, second] = faces
  if (!first || !second) return [...faces]
  const name = (m: Matchup) => m.name.trim().toLocaleLowerCase()
  const same = name(first) === name(second) && first.colors.join('') === second.colors.join('')
  return same ? [first] : [first, second]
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
