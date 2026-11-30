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
import type { Deck, Matchup } from '@/domain/types'
import { loadedArt } from './art'
import { SPLIT, paintFrame } from './frame'
import { ART_BOX, BAR, CARD_H, CARD_W, FRAME } from './geometry'
import { layoutBody } from './layout'
import { BODY_FONT, EDGE, Painter, SANS_FONT, TITLE_FONT } from './painter'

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

/**
 * Draws one card onto `canvas`, resizing it to the card at `k` pixels per millimetre.
 * Pass `matchup = null` for the placeholder shown when a deck has no matchups.
 */
export function drawCard(
  canvas: HTMLCanvasElement,
  deck: Deck,
  matchup: Matchup | null,
  k: number,
  { labels, square = false }: DrawOptions,
): DrawResult {
  const width = Math.round(CARD_W * k)
  const height = Math.round(CARD_H * k)
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return { overflow: false }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  const p = new Painter(ctx, k)
  const isPlaceholder = !matchup
  const m = matchup ?? createMatchup({ name: labels.emptyTitle, notes: labels.emptyNotes })

  // Border and patterned frame; two colours sit side by side
  const kinds = framesFor(m.colors)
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
  const art = loadedArt(m.art)
  if (art) {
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
    ctx.drawImage(art, p.px(ART_BOX.x), p.px(y + band), p.px(ART_BOX.w), p.px(ART_BOX.h))
    ctx.restore()
    y += ART_BOX.h + 2 * band + gap
  } else if (m.showSubtitle) {
    y = plate.bottom + gap
  }

  // The subtitle plate, hanging over the top of the illustration if there is one
  if (m.showSubtitle) {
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
    const subtitleText = m.subtitle.trim() || labels.subtitle(deck.name.trim() || labels.myDeck)
    const subtitleWidth = CARD_W - 2 * (plate.side + plate.sweep + 1)
    const subtitle = p.fit(subtitleText, 500, BODY_FONT, 2.6, 1.6, subtitleWidth, true)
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
  const pipSize = 3.2
  let pipX = titleBar.x + titleBar.w - 1.4 - pipSize / 2
  for (const color of manaOrder(m.colors).reverse()) {
    const pip = PIP_COLORS[color]
    // A dark disc down and to the left: the pip's shadow, as printed on Magic cards
    ctx.beginPath()
    ctx.arc(p.px(pipX - 0.2), p.px(titleMid + 0.25), p.px(pipSize / 2), 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,0,0,.65)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(p.px(pipX), p.px(titleMid), p.px(pipSize / 2), 0, Math.PI * 2)
    ctx.fillStyle = pip.fill
    ctx.fill()
    ctx.lineWidth = p.px(0.2)
    ctx.strokeStyle = EDGE
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    p.text(color, pipX, titleMid + 0.1, p.font(700, 1.95, SANS_FONT), pip.ink)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    pipX -= pipSize + 0.5
  }
  const titleX = titleBar.x + 2.2
  const titleWidth = pipX + pipSize / 2 - titleX - 0.6
  const title = p.fit(m.name.trim() || labels.opponent, 700, TITLE_FONT, 3.4, 1.9, titleWidth)
  p.text(
    title.text,
    titleX,
    titleMid + title.size * 0.36,
    p.font(700, title.size, TITLE_FONT),
    CARD_INK,
  )

  // Text box with the plan, down to the bottom of the frame's foot
  const box = { x: ART_BOX.x, y, w: ART_BOX.w, h: FRAME.y + FRAME.h - y, r: FRAME.foot.r }
  const band = 0.6
  p.framed(
    box,
    trim,
    across((palette) => palette.box),
    band,
  )
  const body = layoutBody(p, deck, m, box.w - 4.2, box.h - 3.2, labels.none)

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

  // Footer, printed on the border under the frame in two small lines, as on Magic cards: the
  // card's number in the deck where the collector number goes, then the deck's name, and the
  // date of the last edit on the right where the copyright goes.
  const ink = BORDER_COLORS[deck.border].ink
  const left = FRAME.x + FRAME.foot.inset + 0.1
  const right = CARD_W - left
  const firstLine = FRAME.y + FRAME.h + 1.95
  const secondLine = firstLine + 1.85
  const deckName = deck.name.trim().toLocaleUpperCase()
  const footer = p.fit(deckName, 600, SANS_FONT, 1.45, 1.15, 36)
  p.text(footer.text, left, secondLine, p.font(600, footer.size, SANS_FONT), ink)
  if (!isPlaceholder) {
    const total = deck.matchups.length
    const index = deck.matchups.findIndex((other) => other.id === m.id)
    if (index >= 0) {
      const digits = Math.max(2, String(total).length)
      const number = `${String(index + 1).padStart(digits, '0')}/${String(total).padStart(digits, '0')}`
      p.text(number, left, firstLine, p.font(600, 1.45, SANS_FONT), ink)
    }
    ctx.textAlign = 'right'
    p.text(
      labels.updated(new Date(m.updatedAt)),
      right,
      secondLine,
      p.font(400, 1.45, SANS_FONT),
      ink,
    )
    ctx.textAlign = 'left'
  }

  return { overflow: body.overflow }
}
