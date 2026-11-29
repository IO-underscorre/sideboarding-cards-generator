import { sortByPool } from './cards'
import { deckPools } from './decklist'
import type { CardEntry, Deck } from './types'

export interface GuideLabels {
  heading: (deckName: string) => string
  versus: (opponent: string) => string
  ins: string
  outs: string
  notes: string
}

/**
 * The whole deck as plain text, ready to paste into Discord or send to teammates:
 *
 *     Boros Burn — sideboard guide
 *
 *     vs Izzet Murktide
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
    const lines = [
      labels.versus(m.name || '?'),
      `${labels.ins}: ${format(m.ins, pools.side)}`,
      `${labels.outs}: ${format(m.outs, pools.main)}`,
    ]
    const notes = m.notes.trim()
    if (notes) lines.push(`${labels.notes}: ${notes}`)
    return lines.join('\n')
  })
  return [labels.heading(deck.name), ...sections].join('\n\n')
}
