import { CARD_LINE, sameCard } from './cards'
import type { CardEntry, DeckPools } from './types'

/** Section headers before main deck cards: Arena's ("Deck", "Commander", "About"), "Mazzo". */
const MAIN_HEADER = /^(deck|mazzo|main ?deck|maindeck|commander|about)$/i
/** Section headers before sideboard cards. Arena puts the companion in a section of its own. */
const SIDE_HEADER = /^(sideboard|side|sb|companion)\s*:?$/i
/** Arena's "Name <deck name>" line under "About". */
const NAME_LINE = /^name\s/i
/** "SB: 2 Duress": a sideboard card anywhere in the list (MTGO). */
const SB_PREFIX = /^sb:\s*/i
/** " *F*" foil markers (MTGO). */
const FOIL_MARK = /\s+\*[^*]+\*$/
/** " (MH2) 123" set code and collector number (Arena). */
const SET_AND_NUMBER = /\s+\([A-Za-z0-9]{2,6}\)(\s+\S+)?$/

/** Adds copies of a card, merging with an entry of the same name in any case. */
function addCard(list: CardEntry[], name: string, qty: number): void {
  const existing = list.find((card) => sameCard(card.name, name))
  if (existing) existing.qty += qty
  else list.push({ name, qty })
}

/**
 * Splits an Arena or MTGO export into main deck and sideboard.
 *
 * The sideboard starts at a "Sideboard" header, at the first blank line after the main deck
 * (MTGO style), or on lines prefixed with "SB:". Repeated cards are merged.
 */
export function parseDeckList(text: string): DeckPools {
  const main: CardEntry[] = []
  const side: CardEntry[] = []
  let current = main
  let blankAfterMain = false
  let explicitSide = false

  for (const raw of text.split(/\r?\n/)) {
    let line = raw.trim()
    if (!line) {
      if (main.length && !explicitSide) blankAfterMain = true
      continue
    }
    if (MAIN_HEADER.test(line)) {
      current = main
      blankAfterMain = false
      continue
    }
    if (SIDE_HEADER.test(line)) {
      current = side
      explicitSide = true
      continue
    }
    if (NAME_LINE.test(line)) continue

    let forcedSide = false
    if (SB_PREFIX.test(line)) {
      line = line.replace(SB_PREFIX, '')
      forcedSide = true
    }
    const match = CARD_LINE.exec(line)
    if (!match?.[2]) continue
    const name = match[2].replace(FOIL_MARK, '').replace(SET_AND_NUMBER, '').trim()
    if (!name) continue

    const target = forcedSide || (blankAfterMain && !explicitSide) ? side : current
    addCard(target, name, Number(match[1]))
  }
  return { main, side }
}

/** Parsed lists by their text, oldest first (Map keeps insertion order). */
const cache = new Map<string, DeckPools>()
/** Lists kept parsed: more than anyone has decks, and each entry is small. */
const CACHE_SIZE = 32

/**
 * Memoised {@link parseDeckList}: every card preview asks for the same lists many times.
 * The result is shared, so treat it as read-only.
 */
export function deckPools(list: string): DeckPools {
  let pools = cache.get(list)
  if (!pools) {
    pools = parseDeckList(list)
    cache.set(list, pools)
    if (cache.size > CACHE_SIZE) {
      const oldest = cache.keys().next().value
      if (oldest !== undefined) cache.delete(oldest)
    }
  }
  return pools
}
