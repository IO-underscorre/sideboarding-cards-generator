import {
  BORDER_COLORS,
  CARD_INK,
  FRAMES,
  IN_COLOR,
  OUT_COLOR,
  PIP_COLORS,
  framesFor,
  manaOrder,
  type FramePalette,
} from '@/domain/colors'
import { createMatchup } from '@/domain/factory'
import { cardAt, cardNumbers } from '@/domain/pairs'
import type { Color, Deck, Matchup } from '@/domain/types'
import { loadedArt } from './art'
import { SPLIT, paintFrame } from './frame'
import { ART_BOX, BAR, CARD_H, CARD_W, CORNER, FRAME } from './geometry'
import { cardNumber, layoutBody, layoutIndex, type BodyLayout } from './layout'
import { BODY_FONT, EDGE, Painter, SANS_FONT, TITLE_FONT, type Box } from './painter'

/** Everything the card prints that depends on the language. */
export interface CardLabels {
  /** Title of a matchup with no name. */
  opponent: string
  /** Type line of a matchup with no subtitle, e.g. "Sideboard · Boros Burn". */
  subtitle: (deckName: string) => string
  /** Stands for the deck name in that type line when the deck has none. */
  myDeck: string
  /** The IN heading. */
  ins: string
  /** The OUT heading. */
  outs: string
  /** Written under a heading with no cards. */
  none: string
  /** Footer with the date of the last edit. */
  updated: (date: Date) => string
  /** Title of the placeholder card shown when a deck has no matchups. */
  emptyTitle: string
  /** Notes of that placeholder card. */
  emptyNotes: string
  /** Title of the index card, which lists every matchup of the deck. */
  index: string
}

/** How to draw a card, besides its size. */
export interface DrawOptions {
  labels: CardLabels
  /** Square outer corners, for the PDF where cards are cut on the marks. */
  square?: boolean
  /**
   * Draws a split card turned a quarter, wider than tall, so its halves read the right way up
   * on screen. Printed, it stays as tall as any card. Other cards ignore it.
   */
  turned?: boolean
}

/** What drawing a card found out. */
export interface DrawResult {
  /** The text didn't fit even at the smallest size. */
  overflow: boolean
}

/** What the top half of a card shows: the part every card has, whatever its text box holds. */
interface Face {
  /** The colours of the frame and of the pips on the title bar. */
  colors: Color[]
  title: string
  /** The line on the plate under the title; null for no plate. */
  subtitle: string | null
  /** The illustration, decoded, or null for none. */
  art: CanvasImageSource | null
}

/**
 * Draws one card onto `canvas`, resizing it to the card at `k` pixels per millimetre.
 * Pass `matchup = null` for the placeholder shown when a deck has no matchups. A face of a
 * split card draws the whole card, both halves (see {@link cardFaces}).
 */
export function drawCard(
  canvas: HTMLCanvasElement,
  deck: Deck,
  matchup: Matchup | null,
  k: number,
  { labels, square = false, turned = false }: DrawOptions,
): DrawResult {
  const faces = cardFaces(deck, matchup)
  if (matchup && faces.length === 2) {
    return drawSplitCard(canvas, deck, faces, matchup, k, labels, square, turned)
  }
  const p = prepare(canvas, k)
  if (!p) return { overflow: false }
  const m = matchup ?? createMatchup({ name: labels.emptyTitle, notes: labels.emptyNotes })
  // The placeholder is no card of the deck: it has neither a number nor a date.
  const overflow = paintMatchup(p, deck, m, matchup !== null, labels, square)
  return { overflow }
}

/**
 * The matchups a drawing of `matchup` shows: both halves for a face of a split card, the
 * matchup alone for any other (a face of a double-faced card shows one side), none for null.
 */
export function cardFaces(deck: Deck, matchup: Matchup | null): Matchup[] {
  if (!matchup) return []
  const index = deck.matchups.findIndex((other) => other.id === matchup.id)
  const span = index < 0 ? null : cardAt(deck.matchups, index)
  return span?.layout === 'split'
    ? deck.matchups.slice(span.start, span.start + span.size)
    : [matchup]
}

/**
 * How much a half of a split card is shrunk: a whole card, turned, fits half the length of
 * another, as on Magic's split cards (44 × 61.4 mm in 44 × 63).
 */
export const SPLIT_SCALE = CARD_H / 2 / CARD_W

/**
 * Draws a split card: one border around two halves, each a whole card shrunk by
 * {@link SPLIT_SCALE} and turned a quarter, the first half on the left as the card is read.
 * Halves print only the title, the subtitle and the plan: no art, no notes.
 *
 * @returns Whether `matchup`'s half overflows.
 */
function drawSplitCard(
  canvas: HTMLCanvasElement,
  deck: Deck,
  faces: readonly Matchup[],
  matchup: Matchup,
  k: number,
  labels: CardLabels,
  square: boolean,
  turned: boolean,
): DrawResult {
  const p = prepare(canvas, k, turned)
  if (!p) return { overflow: false }
  const { ctx } = p
  const [w, h] = turned ? [CARD_H, CARD_W] : [CARD_W, CARD_H]
  p.roundRect(0, 0, w, h, square ? 0 : CORNER)
  ctx.fillStyle = BORDER_COLORS[deck.border].fill
  ctx.fill()
  // The halves have square corners: the card's own corners cut them.
  ctx.save()
  ctx.clip()

  /** The halves' gap to the long edges of the card, in mm: they are a little shorter. */
  const edge = (CARD_W - CARD_H * SPLIT_SCALE) / 2
  const half = CARD_H / 2
  let overflow = false
  faces.forEach((face, i) => {
    const along = i * half
    // As read, the halves sit side by side; printed, the first is at the bottom, and the card
    // is turned clockwise to read it.
    if (turned) ctx.setTransform(1, 0, 0, 1, p.px(along), p.px(edge))
    else ctx.setTransform(0, -1, 1, 0, p.px(edge), p.px(CARD_H - along))
    const down = turned ? { x: 0, y: 1 } : { x: 1, y: 0 }
    const hp = new Painter(ctx, k * SPLIT_SCALE, down)
    const shown = { ...face, art: '', showNotes: false }
    const tooLong = paintMatchup(hp, deck, shown, true, labels, true, SPLIT_SCALE)
    if (face.id === matchup.id) overflow = tooLong
  })
  ctx.restore()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  return { overflow }
}

/**
 * Paints a matchup's card, from its border to its footer, in `p`'s millimetres: a whole card,
 * or a half of a split card when `p` is shrunk and turned.
 *
 * @param numbered Whether it is a card of the deck, with its number and date in the footer;
 *   the placeholder of an empty deck isn't.
 * @param shrink How much the card is shrunk when printed, see `layoutBody`.
 * @returns Whether the text overflows.
 */
function paintMatchup(
  p: Painter,
  deck: Deck,
  m: Matchup,
  numbered: boolean,
  labels: CardLabels,
  square: boolean,
  shrink = 1,
): boolean {
  const box = paintFace(
    p,
    deck,
    {
      colors: m.colors,
      title: m.name.trim() || labels.opponent,
      subtitle: m.showSubtitle ? m.subtitle.trim() || deckSubtitle(deck, labels) : null,
      art: loadedArt(m.art),
    },
    square,
  )
  const body = layoutBody(p, deck, m, box.w - 4.2, box.h - 3.2, labels.none, shrink)
  paintBody(p, box, body, labels)

  if (numbered) {
    const index = deck.matchups.findIndex((other) => other.id === m.id)
    const n = cardNumbers(deck.matchups)[index]
    const number = n ? `${cardNumber(n.position, n.total)}/${cardNumber(n.total, n.total)}` : null
    paintFooter(p, deck, number, labels.updated(new Date(m.updatedAt)))
  } else {
    paintFooter(p, deck, null, null)
  }
  return body.overflow
}

/**
 * Draws the index card of a deck onto `canvas`, like {@link drawCard}: a colourless card that
 * lists every card with the number it has in the footer, so a printed guide can be
 * looked up at a glance. It has no number of its own, and its date is the latest edit of any
 * matchup.
 */
export function drawIndexCard(
  canvas: HTMLCanvasElement,
  deck: Deck,
  k: number,
  { labels, square = false }: DrawOptions,
): DrawResult {
  const p = prepare(canvas, k)
  if (!p) return { overflow: false }

  const box = paintFace(
    p,
    deck,
    { colors: [], title: labels.index, subtitle: deckSubtitle(deck, labels), art: null },
    square,
  )
  const body = layoutIndex(p, deck, box.w - 4.2, box.h - 3.2, labels.opponent)
  paintBody(p, box, body, labels)

  const latest = deck.matchups.reduce((last, m) => Math.max(last, m.updatedAt), 0)
  paintFooter(p, deck, null, latest ? labels.updated(new Date(latest)) : null)
  return { overflow: body.overflow }
}

/** The type line of a card with no subtitle of its own: "Sideboard · <deck name>". */
function deckSubtitle(deck: Deck, labels: CardLabels): string {
  return labels.subtitle(deck.name.trim() || labels.myDeck)
}

/**
 * Sizes `canvas` to the card at `k` pixels per mm, wider than tall if `turned`, and clears
 * it; null without a 2D context.
 */
function prepare(canvas: HTMLCanvasElement, k: number, turned = false): Painter | null {
  const width = Math.round((turned ? CARD_H : CARD_W) * k)
  const height = Math.round((turned ? CARD_W : CARD_H) * k)
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  return new Painter(ctx, k)
}

/**
 * Paints the card down to its empty text box: border, patterned frame, title bar with the pips,
 * the optional illustration and subtitle plate, and the text box's frame.
 *
 * @returns The text box, in mm.
 */
function paintFace(p: Painter, deck: Deck, face: Face, square: boolean): Box {
  const { ctx } = p

  // Border and patterned frame; two colours sit side by side
  const kinds = framesFor(face.colors)
  paintFrame(p, kinds, deck.border, square)
  const palettes = kinds.map((kind) => FRAMES[kind])
  /** One colour of each frame: itself for one frame, both side by side for two. */
  const across = (pick: (palette: FramePalette) => string): string | CanvasGradient => {
    const [left, right] = palettes.map(pick)
    if (!left || !right) return left ?? CARD_INK
    return p.linear(0, 0, CARD_W, 0, [
      [SPLIT.from, left],
      [SPLIT.to, right],
    ])
  }
  const trim = across((palette) => palette.trim)
  const barFill = across((palette) => palette.bar)

  // The title bar, and under it (unless turned off) a plate for the subtitle, as on Magic's
  // showcase cards
  const titleBar = { x: BAR.x, y: 3.6, w: BAR.w, h: 6.9, r: 1.7 }
  const titleBottom = titleBar.y + titleBar.h
  /** The plate: its top hides under the title bar, its sides sweep in to its lower edge. */
  const plate = { top: titleBottom - 1.5, bottom: titleBottom + 3.6, side: BAR.x + 2.4, sweep: 2 }
  /** Space between the bars and boxes, in mm. */
  const gap = 0.8
  let y = titleBottom + gap

  // Optional illustration, in a thinner trim; the subtitle plate hangs over its top
  if (face.art) {
    const band = 0.55
    p.framed(
      { x: ART_BOX.x - band, y, w: ART_BOX.w + 2 * band, h: ART_BOX.h + 2 * band, r: 0.6 },
      trim,
      '#000000',
      band,
    )
    ctx.save()
    p.roundRect(ART_BOX.x, y + band, ART_BOX.w, ART_BOX.h, 0.2)
    ctx.clip()
    ctx.drawImage(face.art, p.px(ART_BOX.x), p.px(y + band), p.px(ART_BOX.w), p.px(ART_BOX.h))
    ctx.restore()
    y += ART_BOX.h + 2 * band + gap
  } else if (face.subtitle !== null) {
    y = plate.bottom + gap
  }

  // The subtitle plate, hanging over the top of the illustration if there is one
  if (face.subtitle !== null) {
    const plateBand = 0.6
    p.framed(
      {
        trace: (inset) => {
          const left = plate.side + inset
          const right = CARD_W - left
          const bottom = plate.bottom - inset
          ctx.beginPath()
          ctx.moveTo(p.px(left), p.px(plate.top))
          ctx.lineTo(p.px(left), p.px(titleBottom))
          ctx.quadraticCurveTo(p.px(left), p.px(bottom), p.px(left + plate.sweep), p.px(bottom))
          ctx.lineTo(p.px(right - plate.sweep), p.px(bottom))
          ctx.quadraticCurveTo(p.px(right), p.px(bottom), p.px(right), p.px(titleBottom))
          ctx.lineTo(p.px(right), p.px(plate.top))
          ctx.closePath()
        },
        y: plate.top,
        h: plate.bottom - plate.top,
      },
      trim,
      barFill,
      plateBand,
    )
    const subtitleWidth = CARD_W - 2 * (plate.side + plate.sweep + 1)
    const subtitle = p.fit(face.subtitle, 500, BODY_FONT, 2.6, 1.6, subtitleWidth, true)
    ctx.textAlign = 'center'
    p.text(
      subtitle.text,
      CARD_W / 2,
      (titleBottom + plate.bottom - plateBand) / 2 + subtitle.size * 0.3,
      p.font(500, subtitle.size, BODY_FONT, true),
      CARD_INK,
    )
    ctx.textAlign = 'left'
  }

  // The title bar over the plate's top, with the mana pips on the right, in Magic's order
  p.framed(titleBar, trim, barFill, 0.75, true)
  const titleMid = titleBar.y + titleBar.h / 2
  const pipsLeft = paintPips(
    p,
    manaOrder(face.colors),
    titleBar.x + titleBar.w - 1.4,
    titleMid,
    3.2,
    0.5,
  )
  const titleX = titleBar.x + 2.2
  const titleWidth = pipsLeft - titleX - 0.6
  const title = p.fit(face.title, 700, TITLE_FONT, 3.4, 1.9, titleWidth)
  p.text(
    title.text,
    titleX,
    titleMid + title.size * 0.36,
    p.font(700, title.size, TITLE_FONT),
    CARD_INK,
  )

  // Text box, down to the bottom of the frame's foot
  const box = { x: ART_BOX.x, y, w: ART_BOX.w, h: FRAME.y + FRAME.h - y, r: FRAME.foot.r }
  p.framed(
    box,
    trim,
    across((palette) => palette.box),
    TEXT_BOX_BAND,
  )
  return box
}

/** Width of the trim around the text box, in mm. */
const TEXT_BOX_BAND = 0.6

/**
 * Mana pips in a row, as on the title bar: discs with the colour's letter and a shadow.
 *
 * @param colors Left to right, in mana order.
 * @param right Where the last pip ends, in mm.
 * @param middle Middle of the pips, in mm from the top.
 * @param size Diameter, in mm.
 * @param gap Space between two pips, in mm.
 * @returns Where the row starts, a gap before its first pip: `right` for no pips.
 */
function paintPips(
  p: Painter,
  colors: readonly Color[],
  right: number,
  middle: number,
  size: number,
  gap: number,
): number {
  const { ctx } = p
  let x = right - size / 2
  for (const color of [...colors].reverse()) {
    const pip = PIP_COLORS[color]
    // A dark disc down and to the left: the pip's shadow, as printed on Magic cards
    ctx.beginPath()
    ctx.arc(p.px(x - size * 0.0625), p.px(middle + size * 0.078125), p.px(size / 2), 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,0,0,.65)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(p.px(x), p.px(middle), p.px(size / 2), 0, Math.PI * 2)
    ctx.fillStyle = pip.fill
    ctx.fill()
    ctx.lineWidth = p.px(size * 0.0625)
    ctx.strokeStyle = EDGE
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    p.text(color, x, middle + size * 0.03125, p.font(700, size * 0.609375, SANS_FONT), pip.ink)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    x -= size + gap
  }
  return x + size / 2
}

/** Draws a laid out text box inside `box`, centred in its height, clipped to its trim. */
function paintBody(p: Painter, box: Box, body: BodyLayout, labels: CardLabels): void {
  const { ctx } = p
  const band = TEXT_BOX_BAND
  ctx.save()
  p.roundRect(box.x + band, box.y + band, box.w - 2 * band, box.h - 2 * band, box.r - band)
  ctx.clip()
  const ox = box.x + 2.1
  const oy = box.y + 1.6 + Math.max(0, (box.h - 3.2 - body.height) / 2)
  for (const op of body.ops) {
    if (op.kind === 'text') {
      p.text(op.text, ox + op.x, oy + op.y, op.font, op.color)
    } else if (op.kind === 'rule') {
      ctx.beginPath()
      ctx.moveTo(p.px(ox), p.px(oy + op.y))
      ctx.lineTo(p.px(ox + op.width), p.px(oy + op.y))
      ctx.lineWidth = p.px(0.18)
      ctx.strokeStyle = 'rgba(60,50,40,.35)'
      ctx.stroke()
    } else if (op.kind === 'pips') {
      paintPips(p, op.colors, ox + op.x, oy + op.y, op.size, op.gap)
    } else {
      // "IN ———— 5" heading: a pill with the label, a line, and the total on the right
      const color = op.side === 'in' ? IN_COLOR : OUT_COLOR
      const label = op.side === 'in' ? labels.ins : labels.outs
      const labelFont = p.font(700, op.size * 0.78, TITLE_FONT)
      const pillWidth = p.measure(label, labelFont) + op.size * 1.1
      const mid = oy + op.y + op.height / 2
      p.roundRect(ox + op.x, oy + op.y, pillWidth, op.height, op.height / 2)
      ctx.fillStyle = color
      ctx.fill()
      p.text(label, ox + op.x + op.size * 0.55, mid + op.size * 0.28, labelFont, '#ffffff')

      const count = String(op.count)
      const countFont = p.font(700, op.size * 0.9, BODY_FONT)
      const countWidth = p.measure(count, countFont)
      ctx.textAlign = 'right'
      p.text(count, ox + op.x + op.width, mid + op.size * 0.3, countFont, color)
      ctx.textAlign = 'left'

      ctx.beginPath()
      ctx.moveTo(p.px(ox + op.x + pillWidth + 0.8), p.px(mid))
      ctx.lineTo(p.px(ox + op.x + op.width - countWidth - 0.8), p.px(mid))
      ctx.lineWidth = p.px(0.2)
      ctx.strokeStyle = color
      ctx.stroke()
    }
  }
  ctx.restore()
}

/**
 * The footer, printed on the border under the frame in two small lines, as on Magic cards: the
 * card's number in the deck where the collector number goes, then the deck's name, and the date
 * of the last edit on the right where the copyright goes.
 *
 * @param number E.g. "01/04"; null for none.
 * @param updated The date line; null for none.
 */
function paintFooter(p: Painter, deck: Deck, number: string | null, updated: string | null): void {
  const { ctx } = p
  const ink = BORDER_COLORS[deck.border].ink
  const left = FRAME.x + FRAME.foot.inset + 0.1
  const right = CARD_W - left
  const firstLine = FRAME.y + FRAME.h + 1.95
  const secondLine = firstLine + 1.85
  const deckName = deck.name.trim().toLocaleUpperCase()
  const footer = p.fit(deckName, 600, SANS_FONT, 1.45, 1.15, 36)
  p.text(footer.text, left, secondLine, p.font(600, footer.size, SANS_FONT), ink)
  if (number) p.text(number, left, firstLine, p.font(600, 1.45, SANS_FONT), ink)
  if (updated) {
    ctx.textAlign = 'right'
    p.text(updated, right, secondLine, p.font(400, 1.45, SANS_FONT), ink)
    ctx.textAlign = 'left'
  }
}
