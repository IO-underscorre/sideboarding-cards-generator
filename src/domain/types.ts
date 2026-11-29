/** The five Magic colours, in WUBRG order. Order matters: it is how pips are drawn. */
export const COLORS = ['W', 'U', 'B', 'R', 'G'] as const
export type Color = (typeof COLORS)[number]

/** Colour of the outer card border. */
export const BORDERS = ['black', 'white', 'silver'] as const
export type Border = (typeof BORDERS)[number]

/** Which half of a plan a card belongs to: cards coming in from the side, or going out of the main. */
export type Side = 'ins' | 'outs'

export interface CardEntry {
  name: string
  qty: number
}

export interface Matchup {
  id: string
  /** Opponent's deck, e.g. "Izzet Murktide". */
  name: string
  colors: Color[]
  /** Optional type line; empty means "Sideboard · <deck name>". */
  subtitle: string
  ins: CardEntry[]
  outs: CardEntry[]
  notes: string
  /** Id of an image in the art store, or '' for none. */
  art: string
  /** Last edit, in ms since the epoch. Printed on the card. */
  updatedAt: number
}

export interface Deck {
  id: string
  name: string
  /** The deck list exactly as pasted (Arena or MTGO format). */
  list: string
  border: Border
  matchups: Matchup[]
}

/** A parsed deck list: the cards that can go out (main) and come in (side). */
export interface DeckPools {
  main: CardEntry[]
  side: CardEntry[]
}

export const LIMITS = {
  deckName: 60,
  matchupName: 60,
  subtitle: 80,
  cardName: 80,
  notes: 1500,
  /** Highest quantity for a single card line. */
  qty: 99,
  /** Copies allowed for a card that is not in the deck list. */
  unlistedCopies: 20,
} as const

export const isColor = (value: unknown): value is Color =>
  typeof value === 'string' && (COLORS as readonly string[]).includes(value)

export const isBorder = (value: unknown): value is Border =>
  typeof value === 'string' && (BORDERS as readonly string[]).includes(value)
