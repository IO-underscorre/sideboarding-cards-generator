/** The five Magic colours, in WUBRG order. Order matters: it is how pips are drawn. */
export const COLORS = ['W', 'U', 'B', 'R', 'G'] as const
/** One Magic colour, as its WUBRG letter. */
export type Color = (typeof COLORS)[number]

/** Colours of the outer card border, as on real Magic cards. */
export const BORDERS = ['black', 'white', 'silver'] as const
/** One of the {@link BORDERS}. */
export type Border = (typeof BORDERS)[number]

/** Which half of a plan a card belongs to: cards coming in from the side, or going out of the main. */
export type Side = 'ins' | 'outs'

/**
 * How two matchups share one printed card: `split`, two halves turned sideways on the same side
 * (only title, subtitle, colours and plan fit), or `dfc`, a double-faced card with one whole
 * card on each side.
 */
export const PAIR_LAYOUTS = ['split', 'dfc'] as const
/** One of the {@link PAIR_LAYOUTS}. */
export type PairLayout = (typeof PAIR_LAYOUTS)[number]

/** True for one of the {@link PAIR_LAYOUTS}; used to check stored and imported data. */
export const isPairLayout = (value: unknown): value is PairLayout =>
  typeof value === 'string' && (PAIR_LAYOUTS as readonly string[]).includes(value)

/** A card and its number of copies: one line of a deck list, or of a plan. */
export interface CardEntry {
  name: string
  /** At least 1: a card with no copies is removed instead (see `setQty`). */
  qty: number
}

/** The sideboard plan against one opponent: one printed card. */
export interface Matchup {
  /** Unique across every deck, not just this one: store actions find matchups by id. */
  id: string
  /** Opponent's deck, e.g. "Izzet Murktide". */
  name: string
  /** Opponent's colours, in WUBRG order without repeats. */
  colors: Color[]
  /** The line on the plate under the title; empty means "Sideboard · <deck name>". */
  subtitle: string
  /** Whether the card has the subtitle plate. Without it the plan gets more room. */
  showSubtitle: boolean
  /** Cards brought in from the sideboard. */
  ins: CardEntry[]
  /** Cards taken out of the main deck. */
  outs: CardEntry[]
  /** Free text printed in italics under the plan, and written in the text guide. */
  notes: string
  /** Whether the card prints the notes; off, they stay in the app and the text guide only. */
  showNotes: boolean
  /** Id of an image in `services/arts`, or '' for none. */
  art: string
  /** Last edit, in ms since the epoch. Printed on the card. */
  updatedAt: number
  /**
   * Set on the first face of a two-faced card: this matchup and the next one in the deck are
   * printed together, laid out this way. null on single cards and on second faces. A pair is
   * always two adjacent matchups, never more (see `fixPairs` in `domain/pairs`).
   */
  pair: PairLayout | null
}

/** A deck list with its matchups, in print order. */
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

/**
 * Maximum lengths, in characters, and quantities. The form fields enforce them while typing;
 * `normalizeDeck` enforces them on stored and imported data.
 */
export const LIMITS = {
  deckName: 60,
  /** A pasted deck list; real ones are a few thousand characters. */
  deckList: 20_000,
  matchupName: 60,
  subtitle: 80,
  cardName: 80,
  notes: 1500,
  /** Highest quantity for a single card line. */
  qty: 99,
  /** Copies allowed for a card that is not in the deck list. */
  unlistedCopies: 20,
} as const

/** True for one of the {@link BORDERS}; used to check select values and stored data. */
export const isBorder = (value: unknown): value is Border =>
  typeof value === 'string' && (BORDERS as readonly string[]).includes(value)
