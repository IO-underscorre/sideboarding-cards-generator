import { sortByPool } from './cards'
import { deckPools } from './decklist'
import type { CardEntry, Deck } from './types'

/** The guide's texts in the current language, from the `guide` messages. */
export interface GuideLabels {
  /** First line, e.g. "Boros Burn — sideboard guide". */
  heading: (deckName: string) => string
  /** Line that opens each matchup, e.g. "vs Izzet Murktide". */
  versus: (opponent: string) => string
  /** Label of the cards coming in, e.g. "IN". */
  ins: string
  /** Label of the cards going out, e.g. "OUT". */
  outs: string
  /** Label before the notes. */
  notes: string
}

/**
 * The whole deck as plain text, ready to paste into Discord or send to teammates:
 *
 *     Boros Burn — sideboard guide
 *
 *     vs Izzet Murktide · On the play
 *     IN: 3 Path to Exile, 2 Roiling Vortex
 *     OUT: 3 Light Up the Stage, 2 Rift Bolt
 *     Notes: …
 */
export function buildGuideText(deck: Deck, labels: GuideLabels): string {
  const pools = deckPools(deck.list)
  const format = (list: CardEntry[], pool: CardEntry[]) =>
    sortByPool(list, pool)
      .map((card) => `${card.qty} ${card.name}`)
      .join(', ') || '—'

  const sections = deck.matchups.map((m) => {
    // The subtitle tells apart two plans against one deck, as the faces of a double-faced card.
    const subtitle = m.subtitle.trim()
    const lines = [
      labels.versus(m.name || '?') + (subtitle ? ` · ${subtitle}` : ''),
      `${labels.ins}: ${format(m.ins, pools.side)}`,
      `${labels.outs}: ${format(m.outs, pools.main)}`,
    ]
    const notes = m.notes.trim()
    if (notes) lines.push(`${labels.notes}: ${notes}`)
    return lines.join('\n')
  })
  return [labels.heading(deck.name), ...sections].join('\n\n')
}
