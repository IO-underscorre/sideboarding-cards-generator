/**
 * @file The card's border and its patterned frame. Patterns take a few thousand strokes, so each
 * combination of frames, border and size is drawn once, kept, and copied onto every card that
 * needs it: the preview redraws on every key pressed.
 */
import { BORDER_COLORS, FRAMES, type FrameKind } from '@/domain/colors'
import type { Border } from '@/domain/types'
import { CARD_H, CARD_W, CORNER, FRAME, type Column } from './geometry'
import { Painter, turned as turn } from './painter'
import { paintTexture } from './texture'

/** Where two frames meet on a two-colour card, as fractions of its column's width. */
export const SPLIT = { from: 0.42, to: 0.58 } as const

/**
 * A column of the frame and the kinds of frame it takes (see framesFor): the whole frame of a
 * card, or a half of a split card.
 */
export interface FramePart {
  column: Column
  kinds: readonly FrameKind[]
}

/**
 * A gradient across `column`, from `left` to `right`, changing between the fractions of
 * {@link SPLIT}: where the two colours of a two-colour frame meet.
 */
export function acrossColumn(
  p: Painter,
  column: Column,
  left: string,
  right: string,
): CanvasGradient {
  return p.linear(column.x, 0, column.x + column.w, 0, [
    [SPLIT.from, left],
    [SPLIT.to, right],
  ])
}

/** Frames already drawn, oldest first. */
const drawn = new Map<string, HTMLCanvasElement>()
/** How many drawn frames are kept; the preview, the thumbnails and an export need a few each. */
const KEEP = 16

/**
 * Traces the outline of a column of the frame: rounded at the top, then narrowing near the
 * bottom into its foot (see FRAME.foot), with the curve Magic uses, a parabola that starts
 * straight down.
 */
function traceFrame(p: Painter, column: Column): void {
  const { ctx } = p
  const { r, foot } = FRAME
  const { y } = column
  const left = column.x
  const right = column.x + column.w
  const bottom = column.y + column.h
  // The foot is as far from the bottom as on a whole card, however tall the column.
  const from = bottom - (FRAME.y + FRAME.h - foot.from)
  const to = bottom - (FRAME.y + FRAME.h - foot.to)
  const footLeft = left + column.box
  const footRight = right - column.box
  const bend = (from + to) / 2
  const at = (px: number, py: number): [number, number] => [p.px(px), p.px(py)]
  ctx.beginPath()
  ctx.moveTo(...at(left + r, y))
  ctx.arcTo(...at(right, y), ...at(right, y + r), p.px(r))
  ctx.lineTo(...at(right, from))
  ctx.quadraticCurveTo(...at(right, bend), ...at(footRight, to))
  ctx.arcTo(...at(footRight, bottom), ...at(footRight - foot.r, bottom), p.px(foot.r))
  ctx.arcTo(...at(footLeft, bottom), ...at(footLeft, bottom - foot.r), p.px(foot.r))
  ctx.lineTo(...at(footLeft, to))
  ctx.quadraticCurveTo(...at(left, bend), ...at(left, from))
  ctx.arcTo(...at(left, y), ...at(left + r, y), p.px(r))
  ctx.closePath()
}

/** A blank canvas the size of the one being drawn on. */
function blank(like: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = like.width
  canvas.height = like.height
  return canvas
}

/** Fills `column` with the frame colour of `kind`, then its pattern. */
function paintKind(p: Painter, kind: FrameKind, column: Column): void {
  const area = { x: column.x, y: column.y, w: column.w, h: column.h }
  p.ctx.fillStyle = p.gradient(area.x, area.y, area.x + area.w, area.y + area.h, [
    ...FRAMES[kind].frame,
  ])
  p.ctx.fillRect(p.px(area.x), p.px(area.y), p.px(area.w), p.px(area.h))
  paintTexture(p, kind, area)
}

/**
 * Draws the border and the frame on a canvas of its own, a column for each part, turned a
 * quarter for a split card (see `turned` in painter.ts). A second kind covers the right half of
 * its column, fading in across the middle, as on Magic's hybrid cards.
 */
function drawFrame(
  like: HTMLCanvasElement,
  k: number,
  parts: readonly FramePart[],
  border: Border,
  square: boolean,
  isTurned: boolean,
): HTMLCanvasElement {
  const canvas = blank(like)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const upright = new Painter(ctx, k)
  /** Draws on `painter`'s canvas in the millimetres of the card as it is read. */
  const asRead = (painter: Painter) => (isTurned ? turn(painter) : painter)

  upright.roundRect(0, 0, CARD_W, CARD_H, square ? 0 : CORNER)
  ctx.fillStyle = BORDER_COLORS[border].fill
  ctx.fill()
  const p = asRead(upright)

  for (const { column, kinds } of parts) {
    ctx.save()
    traceFrame(p, column)
    ctx.clip()
    const [left = 'colorless', right] = kinds
    paintKind(p, left, column)
    if (right) {
      const layer = blank(canvas)
      const layerCtx = layer.getContext('2d')
      if (layerCtx) {
        const lp = asRead(new Painter(layerCtx, k))
        paintKind(lp, right, column)
        // Keep the right frame only where it shows: nothing on the left, all of it on the right.
        layerCtx.globalCompositeOperation = 'destination-in'
        layerCtx.fillStyle = acrossColumn(lp, column, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)')
        layerCtx.fillRect(p.px(column.x), p.px(column.y), p.px(column.w), p.px(column.h))
        ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.drawImage(layer, 0, 0)
        ctx.restore()
      }
    }
    ctx.restore()

    // The border casts a thin shadow on the frame.
    traceFrame(p, column)
    ctx.lineWidth = p.px(0.35)
    ctx.strokeStyle = 'rgba(0,0,0,.5)'
    ctx.stroke()
  }
  return canvas
}

/**
 * Paints the border and the frame of a card onto `p`'s canvas, which must already have the
 * card's size: a column for each part, so one part for a card and two for a split card, which
 * is `turned` a quarter. `square` leaves the outer corners square, for the PDF, where the cards are cut on the marks.
 */
export function paintFrame(
  p: Painter,
  parts: readonly FramePart[],
  border: Border,
  square: boolean,
  turned = false,
): void {
  const canvas = p.ctx.canvas
  const columns = parts.map(({ column, kinds }) => `${column.x}:${kinds.join('+')}`).join('/')
  const key = [columns, turned, border, square, p.k, canvas.width, canvas.height].join('|')
  let frame = drawn.get(key)
  if (frame) {
    drawn.delete(key)
  } else {
    frame = drawFrame(canvas, p.k, parts, border, square, turned)
    const oldest = drawn.keys().next()
    if (drawn.size >= KEEP && !oldest.done) drawn.delete(oldest.value)
  }
  drawn.set(key, frame)
  p.ctx.drawImage(frame, 0, 0)
}
