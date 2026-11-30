/**
 * @file The card's border and its patterned frame. Patterns take a few thousand strokes, so each
 * combination of frames, border and size is drawn once, kept, and copied onto every card that
 * needs it: the preview redraws on every key pressed.
 */
import { BORDER_COLORS, FRAMES, type FrameKind } from '@/domain/colors'
import type { Border } from '@/domain/types'
import { CARD_H, CARD_W, CORNER, FRAME } from './geometry'
import { Painter } from './painter'
import { paintTexture } from './texture'

/** Where two frames meet on a two-colour card, as fractions of the card's width. */
export const SPLIT = { from: 0.42, to: 0.58 } as const

/** Frames already drawn, oldest first. */
const drawn = new Map<string, HTMLCanvasElement>()
/** How many drawn frames are kept; the preview, the thumbnails and an export need a few each. */
const KEEP = 16

/**
 * Traces the frame's outline: rounded at the top, then narrowing near the bottom into its foot
 * (see FRAME.foot), with the curve Magic uses, a parabola that starts straight down.
 */
function traceFrame(p: Painter): void {
  const { ctx } = p
  const { x, y, w, h, r, foot } = FRAME
  const left = x
  const right = x + w
  const bottom = y + h
  const footLeft = left + foot.inset
  const footRight = right - foot.inset
  const bend = (foot.from + foot.to) / 2
  const at = (px: number, py: number): [number, number] => [p.px(px), p.px(py)]
  ctx.beginPath()
  ctx.moveTo(...at(left + r, y))
  ctx.arcTo(...at(right, y), ...at(right, y + r), p.px(r))
  ctx.lineTo(...at(right, foot.from))
  ctx.quadraticCurveTo(...at(right, bend), ...at(footRight, foot.to))
  ctx.arcTo(...at(footRight, bottom), ...at(footRight - foot.r, bottom), p.px(foot.r))
  ctx.arcTo(...at(footLeft, bottom), ...at(footLeft, bottom - foot.r), p.px(foot.r))
  ctx.lineTo(...at(footLeft, foot.to))
  ctx.quadraticCurveTo(...at(left, bend), ...at(left, foot.from))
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

/** Fills the whole canvas with the frame colour of `kind`, then its pattern. */
function paintKind(p: Painter, kind: FrameKind): void {
  p.ctx.fillStyle = p.gradient(FRAME.x, FRAME.y, FRAME.x + FRAME.w, FRAME.y + FRAME.h, [
    ...FRAMES[kind].frame,
  ])
  p.ctx.fillRect(0, 0, p.ctx.canvas.width, p.ctx.canvas.height)
  paintTexture(p, kind, FRAME)
}

/**
 * Draws the border and the frame on a canvas of its own. A second kind covers the right half
 * of the frame, fading in across the middle, as on Magic's hybrid cards.
 */
function drawFrame(
  like: HTMLCanvasElement,
  k: number,
  kinds: readonly FrameKind[],
  border: Border,
  square: boolean,
): HTMLCanvasElement {
  const canvas = blank(like)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const p = new Painter(ctx, k)

  p.roundRect(0, 0, CARD_W, CARD_H, square ? 0 : CORNER)
  ctx.fillStyle = BORDER_COLORS[border].fill
  ctx.fill()

  ctx.save()
  traceFrame(p)
  ctx.clip()
  const [left = 'colorless', right] = kinds
  paintKind(p, left)
  if (right) {
    const layer = blank(canvas)
    const layerCtx = layer.getContext('2d')
    if (layerCtx) {
      const lp = new Painter(layerCtx, k)
      paintKind(lp, right)
      // Keep the right frame only where it shows: nothing on the left, all of it on the right.
      layerCtx.globalCompositeOperation = 'destination-in'
      layerCtx.fillStyle = lp.linear(0, 0, CARD_W, 0, [
        [SPLIT.from, 'rgba(0,0,0,0)'],
        [SPLIT.to, 'rgba(0,0,0,1)'],
      ])
      layerCtx.fillRect(0, 0, layer.width, layer.height)
      ctx.drawImage(layer, 0, 0)
    }
  }
  ctx.restore()

  // The border casts a thin shadow on the frame.
  traceFrame(p)
  ctx.lineWidth = p.px(0.35)
  ctx.strokeStyle = 'rgba(0,0,0,.5)'
  ctx.stroke()
  return canvas
}

/**
 * Paints the border and the frame of a card with `kinds` (see framesFor) onto `p`'s canvas,
 * which must already have the card's size. `square` leaves the outer corners square, for the
 * PDF, where the cards are cut on the marks.
 */
export function paintFrame(
  p: Painter,
  kinds: readonly FrameKind[],
  border: Border,
  square: boolean,
): void {
  const canvas = p.ctx.canvas
  const key = [kinds.join('+'), border, square, p.k, canvas.width, canvas.height].join('|')
  let frame = drawn.get(key)
  if (frame) {
    drawn.delete(key)
  } else {
    frame = drawFrame(canvas, p.k, kinds, border, square)
    const oldest = drawn.keys().next()
    if (drawn.size >= KEEP && !oldest.done) drawn.delete(oldest.value)
  }
  drawn.set(key, frame)
  p.ctx.drawImage(frame, 0, 0)
}
