import {
  BORDER_COLORS,
  CARD_INK,
  FLIP_BADGE,
  FRAMES,
  IN_COLOR,
  OUT_COLOR,
  PIP_COLORS,
  framesFor,
  manaOrder,
  type FramePalette,
} from '@/domain/colors'
import { createMatchup } from '@/domain/factory'
import { cardAt, cardNumbers, sideOfNumber } from '@/domain/pairs'
import type { Color, Deck, Matchup } from '@/domain/types'
import { loadedArt } from './art'
import { acrossColumn, paintFrame } from './frame'
import { ART_BOX, CARD_H, CARD_W, FRAME, FULL_COLUMN, SPLIT_COLUMNS, type Column } from './geometry'
import { cardNumber, layoutBody, layoutIndex, type BodyLayout } from './layout'
import { BODY_FONT, EDGE, Painter, SANS_FONT, TITLE_FONT, turned, type Box } from './painter'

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
}

/** What drawing a card found out. */
export interface DrawResult {
  /** The text didn't fit even at the smallest size. */
  overflow: boolean
}

/** Which face of a double-faced card a drawing shows. */
type FlipSide = 'front' | 'back'

/** What the top of a column of a card shows: the part every card has, whatever its text box holds. */
interface Face {
  /** The colours of the frame and of the pips on the title bar. */
  colors: Color[]
  title: string
  /** The line on the plate under the title; null for no plate. */
  subtitle: string | null
  /** The illustration, decoded, or null for none. */
  art: CanvasImageSource | null
  /**
   * Which face of a double-faced card this is, marked by a chevron at the left of the
   * title bar; null on any other card.
   */
  flip: FlipSide | null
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
  { labels, square = false }: DrawOptions,
): DrawResult {
  const p = prepare(canvas, k)
  if (!p) return { overflow: false }

  if (!matchup) {
    // The placeholder is no card of the deck: it has neither a number nor a date.
    const m = createMatchup({ name: labels.emptyTitle, notes: labels.emptyNotes })
    paintFrame(p, [{ column: FULL_COLUMN, kinds: framesFor(m.colors) }], deck.border, square)
    const { box, body } = paintPlan(p, deck, m, FULL_COLUMN, null, labels)
    paintBody(p, box, body, labels, FULL_COLUMN.pad)
    paintFooter(p, deck, null, null)
    return { overflow: body.overflow }
  }

  const index = deck.matchups.findIndex((other) => other.id === matchup.id)
  const n = cardNumbers(deck.matchups)[index]
  const faces = cardFaces(deck, matchup)
  // A split card has a column for each half, which prints neither art nor notes; it is drawn
  // turned, as it is read, the footer aside.
  const halves = faces.length === 2
  const parts = faces.map((face, i) => ({
    face: halves ? { ...face, art: '', showNotes: false } : face,
    column: halves ? SPLIT_COLUMNS[i === 0 ? 0 : 1] : FULL_COLUMN,
  }))
  paintFrame(
    p,
    parts.map(({ face, column }) => ({ column, kinds: framesFor(face.colors) })),
    deck.border,
    square,
    halves,
  )
  const view = halves ? turned(p) : p

  const side = sideOfNumber(n)
  const flip = side === 'front' || side === 'back' ? side : null
  const plans = parts.map(({ face, column }) => ({
    face,
    column,
    ...paintPlan(view, deck, face, column, flip, labels),
  }))
  // The halves of a split card centre their text on the taller one, so their headings line up.
  const height = Math.max(...plans.map(({ body }) => body.height))
  let overflow = false
  for (const { face, column, box, body } of plans) {
    paintBody(view, box, body, labels, column.pad, height)
    if (face.id === matchup.id) overflow = body.overflow
  }
  p.ctx.setTransform(1, 0, 0, 1, 0, 0)

  // One footer for the whole card, on its bottom border, a split card too: its number, and the
  // latest edit it shows.
  const number = n ? `${cardNumber(n.position, n.total)}/${cardNumber(n.total, n.total)}` : null
  const updated = Math.max(...faces.map((face) => face.updatedAt))
  paintFooter(p, deck, number, labels.updated(new Date(updated)))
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
 * Paints a matchup in a column of a card whose frame is already painted, down to its empty text
 * box (see {@link paintFace}), and lays out the text that goes in it, for {@link paintBody}. The
 * column is the whole card, or a half of a split card, which keeps the plan in one column.
 *
 * @param flip Which face of a double-faced card it is; null on any other card.
 * @returns The text box, in mm, and its text.
 */
function paintPlan(
  p: Painter,
  deck: Deck,
  m: Matchup,
  column: Column,
  flip: FlipSide | null,
  labels: CardLabels,
): { box: Box; body: BodyLayout } {
  const box = paintFace(
    p,
    {
      colors: m.colors,
      title: m.name.trim() || labels.opponent,
      subtitle: m.showSubtitle ? m.subtitle.trim() || deckSubtitle(deck, labels) : null,
      art: loadedArt(m.art),
      flip,
    },
    column,
  )
  const half = column !== FULL_COLUMN
  const body = layoutBody(p, deck, m, box.w - 2 * column.pad, box.h - 3.2, labels.none, half)
  return { box, body }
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

  paintFrame(p, [{ column: FULL_COLUMN, kinds: framesFor([]) }], deck.border, square)
  const box = paintFace(
    p,
    {
      colors: [],
      title: labels.index,
      subtitle: deckSubtitle(deck, labels),
      art: null,
      flip: null,
    },
    FULL_COLUMN,
  )
  const pad = FULL_COLUMN.pad
  const body = layoutIndex(p, deck, box.w - 2 * pad, box.h - 3.2, labels.opponent)
  paintBody(p, box, body, labels, pad)

  const latest = deck.matchups.reduce((last, m) => Math.max(last, m.updatedAt), 0)
  paintFooter(p, deck, null, latest ? labels.updated(new Date(latest)) : null)
  return { overflow: body.overflow }
}

/** The type line of a card with no subtitle of its own: "Sideboard · <deck name>". */
function deckSubtitle(deck: Deck, labels: CardLabels): string {
  return labels.subtitle(deck.name.trim() || labels.myDeck)
}

/**
 * Sizes `canvas` to the card at `k` pixels per mm and clears it; null without a 2D context.
 */
function prepare(canvas: HTMLCanvasElement, k: number): Painter | null {
  const width = Math.round(CARD_W * k)
  const height = Math.round(CARD_H * k)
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
 * Paints a column of the card, over its frame, down to its empty text box: the title bar with
 * the pips (and the chevron of a double-faced card), the optional illustration and subtitle
 * plate, and the text box's frame. A half of a split card has smaller pips and title.
 *
 * @returns The text box, in mm.
 */
function paintFace(p: Painter, face: Face, column: Column): Box {
  const { ctx } = p
  const half = column !== FULL_COLUMN

  // Two colours sit side by side, as on the frame
  const palettes = framesFor(face.colors).map((kind) => FRAMES[kind])
  /** One colour of each frame: itself for one frame, both side by side for two. */
  const across = (pick: (palette: FramePalette) => string): string | CanvasGradient => {
    const [left, right] = palettes.map(pick)
    if (!left || !right) return left ?? CARD_INK
    return acrossColumn(p, column, left, right)
  }
  const trim = across((palette) => palette.trim)
  const barFill = across((palette) => palette.bar)
  /** The middle of the column, side to side, in mm: everything is symmetric around it. */
  const middle = column.x + column.w / 2

  // The title bar, and under it (unless turned off) a plate for the subtitle, as on Magic's
  // showcase cards
  const titleBar = {
    x: column.x + column.bar,
    y: 3.6,
    w: column.w - 2 * column.bar,
    h: 6.9,
    r: 1.7,
  }
  const titleBottom = titleBar.y + titleBar.h
  /** The plate: its top hides under the title bar, its sides sweep in to its lower edge. */
  const plate = {
    top: titleBottom - 1.5,
    bottom: titleBottom + 3.6,
    side: titleBar.x + (half ? 1.4 : 2.4),
    sweep: half ? 1.4 : 2,
  }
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
          const right = 2 * middle - left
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
    const subtitleWidth = 2 * (middle - plate.side - plate.sweep - 1)
    const subtitle = p.fit(
      face.subtitle,
      500,
      BODY_FONT,
      half ? 2.3 : 2.6,
      1.6,
      subtitleWidth,
      true,
    )
    ctx.textAlign = 'center'
    p.text(
      subtitle.text,
      middle,
      (titleBottom + plate.bottom - plateBand) / 2 + subtitle.size * 0.3,
      p.font(500, subtitle.size, BODY_FONT, true),
      CARD_INK,
    )
    ctx.textAlign = 'left'
  }

  // The title bar over the plate's top, with the mana pips on the right, in Magic's order, and
  // on a double-faced card the chevron on the left
  p.framed(titleBar, trim, barFill, 0.75, true)
  const titleMid = titleBar.y + titleBar.h / 2
  const pipsLeft = paintPips(
    p,
    manaOrder(face.colors),
    titleBar.x + titleBar.w - (half ? 1 : 1.4),
    titleMid,
    half ? 2.6 : 3.2,
    half ? 0.35 : 0.5,
  )
  let titleX = titleBar.x + 2.2
  if (face.flip) {
    const size = 5
    // On the bar's left edge, as on Magic: it juts out over the frame, short of the border.
    const x = titleBar.x + 1.6
    paintFlip(p, x, titleMid, size, face.flip, trim)
    titleX = x + size / 2 + 0.9
  }
  const titleWidth = pipsLeft - titleX - 0.6
  const title = p.fit(face.title, 700, TITLE_FONT, half ? 3 : 3.4, half ? 1.6 : 1.9, titleWidth)
  p.text(
    title.text,
    titleX,
    titleMid + title.size * 0.36,
    p.font(700, title.size, TITLE_FONT),
    CARD_INK,
  )

  // Text box, down to the bottom of the frame's foot
  const boxTop = y
  const box = {
    x: column.x + column.box,
    y: boxTop,
    w: column.w - 2 * column.box,
    h: column.y + column.h - boxTop,
    r: FRAME.foot.r,
  }
  p.framed(
    box,
    trim,
    across((palette) => palette.box),
    TEXT_BOX_BAND,
  )
  return box
}

/**
 * The mark of a double-faced card, where Magic puts its own: a dark disc ringed with the
 * frame's trim, with a chevron pointing up on the front and down on the back, which says the
 * card has another face to turn to. Magic marks its own with triangles; this is not one.
 *
 * @param x Middle of the disc, in mm from the left.
 * @param y Middle of the disc, in mm from the top.
 * @param size Diameter of the disc, trim included, in mm.
 */
function paintFlip(
  p: Painter,
  x: number,
  y: number,
  size: number,
  side: FlipSide,
  trim: string | CanvasGradient,
): void {
  const { ctx } = p
  const radius = size / 2
  const disc = (r: number) => {
    ctx.beginPath()
    ctx.arc(p.px(x), p.px(y), p.px(r), 0, Math.PI * 2)
  }

  // The trim, with the bars' shadow, and the disc inside it between two dark edges
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,.45)'
  ctx.shadowBlur = p.px(0.35)
  ctx.shadowOffsetX = p.px(0.22) * p.down.x
  ctx.shadowOffsetY = p.px(0.22) * p.down.y
  disc(radius)
  ctx.fillStyle = trim
  ctx.fill()
  ctx.restore()
  ctx.lineWidth = p.px(0.12)
  ctx.strokeStyle = EDGE
  ctx.stroke()
  disc(radius - 0.5)
  ctx.fillStyle = FLIP_BADGE.fill
  ctx.fill()
  ctx.stroke()

  // The chevron, an open arrowhead pointing up on the front and down on the back. Its arms
  // weigh more than its tip, so it sits a little towards the tip to look centred in the disc.
  ctx.save()
  ctx.translate(p.px(x), p.px(y))
  if (side === 'back') ctx.scale(1, -1)
  const tip = -size * 0.125
  const arms = size * 0.045
  ctx.beginPath()
  ctx.moveTo(p.px(-size * 0.17), p.px(arms))
  ctx.lineTo(0, p.px(tip))
  ctx.lineTo(p.px(size * 0.17), p.px(arms))
  ctx.lineWidth = p.px(size * 0.1)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = FLIP_BADGE.ink
  ctx.stroke()
  ctx.restore()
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

/**
 * Draws a laid out text box inside `box`, centred in its height, clipped to its trim.
 *
 * @param pad Space between the box's sides and the text, in mm (see `Column.pad`).
 * @param height The height to centre the text on, in mm: the text's own, or the taller of
 *   the two halves of a split card.
 */
function paintBody(
  p: Painter,
  box: Box,
  body: BodyLayout,
  labels: CardLabels,
  pad: number,
  height = body.height,
): void {
  const { ctx } = p
  const band = TEXT_BOX_BAND
  ctx.save()
  p.roundRect(box.x + band, box.y + band, box.w - 2 * band, box.h - 2 * band, box.r - band)
  ctx.clip()
  const ox = box.x + pad
  const oy = box.y + 1.6 + Math.max(0, (box.h - 3.2 - height) / 2)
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
