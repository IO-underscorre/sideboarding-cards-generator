import { BORDER_COLORS, CARD_INK, IN_COLOR, OUT_COLOR, PIP_COLORS, frameFor } from '@/domain/colors'
import { createMatchup } from '@/domain/factory'
import type { Deck, Matchup } from '@/domain/types'
import { loadedArt } from './art'
import { luminance, mix } from './color'
import { ART_BOX, CARD_H, CARD_W } from './geometry'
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

  // Border and frame
  p.roundRect(0, 0, CARD_W, CARD_H, square ? 0 : 3.1)
  ctx.fillStyle = BORDER_COLORS[deck.border]
  ctx.fill()

  const frame = frameFor(m.colors)
  const first = frame.stops[0] ?? '#808080'
  const last = frame.stops.at(-1) ?? first
  p.roundRect(2.9, 2.9, 57.2, 82.2, 1.6)
  ctx.fillStyle =
    frame.direction === 'horizontal'
      ? p.gradient(2.9, 0, 60.1, 0, frame.stops)
      : p.gradient(2.9, 2.9, 60.1, 85.1, frame.stops)
  ctx.fill()

  /** Bars are the frame colours washed towards white. */
  const tint = (t: number) =>
    p.gradient(4, 0, 59, 0, [mix(first, '#ffffff', t), mix(last, '#ffffff', t)])

  // Title bar with colour pips on the right
  p.box(4.2, 4.3, 54.6, 7, 1.6, tint(0.8))
  const pipSize = 3.2
  let pipX = 57.3 - pipSize / 2
  for (const color of [...m.colors].reverse()) {
    const pip = PIP_COLORS[color]
    ctx.beginPath()
    ctx.arc(p.px(pipX), p.px(7.8), p.px(pipSize / 2), 0, Math.PI * 2)
    ctx.fillStyle = pip.fill
    ctx.fill()
    ctx.lineWidth = p.px(0.2)
    ctx.strokeStyle = EDGE
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    p.text(color, pipX, 7.9, p.font(700, 1.95, SANS_FONT), pip.ink)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    pipX -= pipSize + 0.5
  }
  const titleWidth = pipX + pipSize / 2 - 6 - 0.6
  const title = p.fit(m.name.trim() || labels.opponent, 700, TITLE_FONT, 3.4, 1.9, titleWidth)
  p.text(title.text, 6, 7.8 + title.size * 0.36, p.font(700, title.size, TITLE_FONT), CARD_INK)

  // Optional illustration
  let y = 12.1
  const art = loadedArt(m.art)
  if (art) {
    ctx.save()
    p.roundRect(ART_BOX.x, y, ART_BOX.w, ART_BOX.h, 0.4)
    ctx.clip()
    ctx.drawImage(art, p.px(ART_BOX.x), p.px(y), p.px(ART_BOX.w), p.px(ART_BOX.h))
    ctx.restore()
    p.roundRect(ART_BOX.x, y, ART_BOX.w, ART_BOX.h, 0.4)
    ctx.lineWidth = p.px(0.3)
    ctx.strokeStyle = EDGE
    ctx.stroke()
    y += 30.2
  }

  // Type line
  p.box(4.2, y, 54.6, 5.4, 1.4, tint(0.8))
  const subtitleText = m.subtitle.trim() || labels.subtitle(deck.name.trim() || labels.myDeck)
  const subtitle = p.fit(subtitleText, 600, TITLE_FONT, 2.3, 1.6, 51)
  p.text(
    subtitle.text,
    6,
    y + 2.7 + subtitle.size * 0.36,
    p.font(600, subtitle.size, TITLE_FONT),
    CARD_INK,
  )
  y += 6.2

  // Text box with the plan
  const box = { x: 5.2, y, w: 52.6, h: 81.1 - y }
  p.box(box.x, box.y, box.w, box.h, 0.8, tint(0.93))
  const body = layoutBody(p, deck, m, box.w - 4.2, box.h - 3.2, labels.none)

  ctx.save()
  p.roundRect(box.x, box.y, box.w, box.h, 0.8)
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

  // Footer printed on the frame: deck name left, last edit right
  const footerColor = (luminance(first) + luminance(last)) / 2 > 0.58 ? '#2a241c' : '#f3efe6'
  const footer = p.fit(deck.name.trim(), 700, BODY_FONT, 1.9, 1.4, 36)
  p.text(footer.text, 5.4, 83.85, p.font(700, footer.size, BODY_FONT), footerColor)
  if (!isPlaceholder) {
    ctx.textAlign = 'right'
    p.text(
      labels.updated(new Date(m.updatedAt)),
      57.6,
      83.85,
      p.font(500, 1.75, BODY_FONT),
      footerColor,
    )
    ctx.textAlign = 'left'
  }

  return { overflow: body.overflow }
}
