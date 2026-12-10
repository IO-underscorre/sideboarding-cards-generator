import { sortByPool, totalQty } from '@/domain/cards'
import { CARD_INK, IN_COLOR, OUT_COLOR, manaOrder } from '@/domain/colors'
import { deckPools } from '@/domain/decklist'
import { cardSpans, listedFaces } from '@/domain/pairs'
import type { CardEntry, Color, Deck, Matchup } from '@/domain/types'
import { BODY_FONT, SANS_FONT, type Painter } from './painter'

/**
 * One step of drawing the text box, with positions in mm from its top left corner: a line of
 * text, the rule above the notes, an IN/OUT heading (`size` is the body text size it goes
 * with, `count` the total copies under it), or the mana pips of a matchup on the index card
 * (`x` is where the last pip ends, `y` the middle of the pips, `size` their diameter, `gap`
 * the space between two).
 */
export type LayoutOp =
  | { kind: 'text'; text: string; font: string; color: string; x: number; y: number }
  | { kind: 'rule'; y: number; width: number }
  | {
      kind: 'heading'
      side: 'in' | 'out'
      x: number
      y: number
      width: number
      height: number
      size: number
      count: number
    }
  | { kind: 'pips'; colors: Color[]; x: number; y: number; size: number; gap: number }

/** The text box laid out at one text size, ready to draw. */
export interface BodyLayout {
  /** In drawing order. */
  ops: LayoutOp[]
  /** Total height in mm. */
  height: number
  /** Body text size in mm. */
  size: number
  /** True when the text doesn't fit even at the smallest size in two columns. */
  overflow: boolean
}

/** Largest body text size, in mm: used whenever the plan fits. */
export const MAX_SIZE = 3.8
/** Smallest body text size, in mm: below it the text would be hard to read in print. */
export const MIN_SIZE = 1.75
/** Below this size, two columns are tried in case they allow larger text. */
const TWO_COLUMN_THRESHOLD = 2.3
/** Two columns must beat one by at least this much to be worth it. */
const TWO_COLUMN_GAIN = 0.12
/** Space between the IN and OUT columns, in mm. */
const COLUMN_GAP = 2.2
/** The notes, in italics. */
const NOTES_COLOR = '#3a342c'
/** The "none" written under an empty heading. */
const EMPTY_COLOR = '#6b6358'
/** The matchups' numbers on the index card: the notes' brown, set apart from the names. */
const INDEX_NUMBER_COLOR = NOTES_COLOR

/**
 * Lays out the text box: IN block, OUT block, then the notes in italics. The text size is the
 * largest that fits `height`, found by binary search; one column is preferred, two are used if
 * the plan is long.
 *
 * @param width Width of the text box, in mm.
 * @param height Height available, in mm.
 * @param noneLabel Written under a heading with no cards.
 * @param shrink How much the card is shrunk when printed (a half of a split card): the text
 *   sizes allowed grow by as much, so that it prints as large as on any card.
 */
export function layoutBody(
  p: Painter,
  deck: Deck,
  m: Matchup,
  width: number,
  height: number,
  noneLabel: string,
  shrink = 1,
): BodyLayout {
  const pools = deckPools(deck.list)
  const ins = sortByPool(m.ins, pools.side)
  const outs = sortByPool(m.outs, pools.main)
  const notes = m.showNotes ? m.notes.trim() : ''

  const plan = (f: number, twoColumns: boolean): BodyLayout => {
    const ops: LayoutOp[] = []

    const column = (
      list: CardEntry[],
      side: 'in' | 'out',
      x: number,
      colWidth: number,
      top: number,
    ) => {
      let y = top
      const headingHeight = f * 1.2
      ops.push({
        kind: 'heading',
        side,
        x,
        y,
        width: colWidth,
        height: headingHeight,
        size: f,
        count: totalQty(list),
      })
      y += headingHeight + f * 0.32

      if (!list.length) {
        ops.push({
          kind: 'text',
          text: noneLabel,
          font: p.font(500, f * 0.92, BODY_FONT, true),
          color: EMPTY_COLOR,
          x,
          y: y + f * 0.8,
        })
        y += f * 1.12
      }

      const qtyFont = p.font(700, f, BODY_FONT)
      const nameFont = p.font(500, f, BODY_FONT)
      const qtyWidth =
        list.reduce((w, c) => Math.max(w, p.measure(String(c.qty), qtyFont)), 0) + f * 0.45

      for (const card of list) {
        const lines = p.wrap(card.name, nameFont, colWidth - qtyWidth)
        ops.push({
          kind: 'text',
          text: String(card.qty),
          font: qtyFont,
          color: side === 'in' ? IN_COLOR : OUT_COLOR,
          x,
          y: y + f * 0.8,
        })
        lines.forEach((line, i) => {
          ops.push({
            kind: 'text',
            text: line,
            font: nameFont,
            color: CARD_INK,
            x: x + qtyWidth,
            y: y + f * 0.8 + i * f * 1.06,
          })
        })
        y += lines.length * f * 1.06 + f * 0.1
      }
      return y - top
    }

    let total: number
    if (twoColumns) {
      const colWidth = (width - COLUMN_GAP) / 2
      total = Math.max(
        column(ins, 'in', 0, colWidth, 0),
        column(outs, 'out', colWidth + COLUMN_GAP, colWidth, 0),
      )
    } else {
      const inHeight = column(ins, 'in', 0, width, 0)
      const gap = f * 0.55
      total = inHeight + gap + column(outs, 'out', 0, width, inHeight + gap)
    }

    if (notes) {
      total += f * 0.45
      ops.push({ kind: 'rule', y: total, width })
      total += f * 0.5
      const noteSize = f * 0.9
      const noteFont = p.font(500, noteSize, BODY_FONT, true)
      for (const paragraph of notes.split('\n')) {
        const lines = p.wrap(paragraph, noteFont, width)
        if (!lines.length) total += noteSize * 0.5
        for (const line of lines) {
          ops.push({
            kind: 'text',
            text: line,
            font: noteFont,
            color: NOTES_COLOR,
            x: 0,
            y: total + noteSize * 0.8,
          })
          total += noteSize * 1.1
        }
      }
    }

    return { ops, height: total, size: f, overflow: false }
  }

  return bestFit(plan, height, shrink)
}

/**
 * The text box laid out at the largest size that fits `height`, found by binary search: in one
 * column, or in two when one would make the text too small and two allow it larger. When
 * nothing fits, at the smallest size in two columns, marked as overflowing.
 *
 * @param plan Lays the text box out at a text size, in one column or two.
 * @param shrink How much the card is shrunk when printed; every size is divided by it.
 */
function bestFit(
  plan: (size: number, twoColumns: boolean) => BodyLayout,
  height: number,
  shrink = 1,
): BodyLayout {
  const [max, min] = [MAX_SIZE / shrink, MIN_SIZE / shrink]
  const fit = (twoColumns: boolean): BodyLayout | null => {
    const largest = plan(max, twoColumns)
    if (largest.height <= height) return largest
    let lo = min
    let hi = max
    let best: BodyLayout | null = null
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2
      const candidate = plan(mid, twoColumns)
      if (candidate.height <= height) {
        best = candidate
        lo = mid
      } else {
        hi = mid
      }
    }
    return best
  }

  let best = fit(false)
  if (!best || best.size < TWO_COLUMN_THRESHOLD / shrink) {
    const two = fit(true)
    if (two && (!best || two.size > best.size + TWO_COLUMN_GAIN / shrink)) best = two
  }
  return best ?? { ...plan(min, true), overflow: true }
}

/**
 * The number of a card in its deck, as the footer prints it ("03" of "03/12") and the index
 * card lists it: two digits, or as many as the total has.
 *
 * @param position From 1.
 * @param total Cards in the deck.
 */
export function cardNumber(position: number, total: number): string {
  return String(position).padStart(Math.max(2, String(total).length), '0')
}

/**
 * Lays out the text box of the index card: every card of the deck in print order, each with
 * its number, its name (wrapped when long) and its colours as pips on the right. A two-faced
 * card takes a line per face (see `listedFaces`), the second with no number and starting with
 * "//", as Magic writes "Wear // Tear". Like the plan, at the largest size that fits; in two
 * columns when the list is long, the first half on the left.
 *
 * @param width Width of the text box, in mm.
 * @param height Height available, in mm.
 * @param untitled Written for a matchup with no name, as on its card's title.
 */
export function layoutIndex(
  p: Painter,
  deck: Deck,
  width: number,
  height: number,
  untitled: string,
): BodyLayout {
  const spans = cardSpans(deck.matchups)
  // A line per face; the second face of a card has no number and starts with "//".
  const rows = spans.flatMap((span, i) =>
    listedFaces(deck.matchups.slice(span.start, span.start + span.size)).map((m, face) => {
      const name = m.name.trim() || untitled
      return {
        number: face ? '' : cardNumber(i + 1, spans.length),
        name: face ? `// ${name}` : name,
        colors: manaOrder(m.colors),
      }
    }),
  )

  const plan = (f: number, twoColumns: boolean): BodyLayout => {
    const ops: LayoutOp[] = []
    const numberFont = p.font(600, f * 0.8, SANS_FONT)
    const nameFont = p.font(500, f, BODY_FONT)
    const numberWidth =
      rows.reduce((w, row) => Math.max(w, p.measure(row.number, numberFont)), 0) + f * 0.5
    const pip = f * 0.82
    const pipGap = f * 0.14
    const lineHeight = f * 1.06

    const column = (list: typeof rows, x: number, colWidth: number): number => {
      let y = 0
      for (const row of list) {
        const pips = row.colors.length
        const pipsWidth = pips ? pips * (pip + pipGap) - pipGap + f * 0.4 : 0
        const lines = p.wrap(row.name, nameFont, colWidth - numberWidth - pipsWidth)
        const baseline = y + f * 0.8
        if (row.number) {
          ops.push({
            kind: 'text',
            text: row.number,
            font: numberFont,
            color: INDEX_NUMBER_COLOR,
            x,
            y: baseline,
          })
        }
        lines.forEach((line, i) => {
          ops.push({
            kind: 'text',
            text: line,
            font: nameFont,
            color: CARD_INK,
            x: x + numberWidth,
            y: baseline + i * lineHeight,
          })
        })
        if (pips) {
          ops.push({
            kind: 'pips',
            colors: row.colors,
            x: x + colWidth,
            y: baseline - f * 0.3,
            size: pip,
            gap: pipGap,
          })
        }
        y += lines.length * lineHeight + f * 0.3
      }
      return y
    }

    let total: number
    if (twoColumns) {
      const colWidth = (width - COLUMN_GAP) / 2
      let half = Math.ceil(rows.length / 2)
      // The back of a card stays in the column of its front.
      if (rows[half]?.number === '') half += 1
      total = Math.max(
        column(rows.slice(0, half), 0, colWidth),
        column(rows.slice(half), colWidth + COLUMN_GAP, colWidth),
      )
    } else {
      total = column(rows, 0, width)
    }
    return { ops, height: total, size: f, overflow: false }
  }

  return bestFit(plan, height)
}
