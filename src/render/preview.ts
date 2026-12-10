/**
 * @file Draws a page of the print sheet small, for the preview in Print options: the same
 * pages as the PDF (`planSheet`), on white paper, with the guides to cut and fold along.
 */
import { CARD_H, CARD_W } from './geometry'
import type { SheetPage } from './sheet'

/** The paper, as printed. */
const PAPER = '#ffffff'
/** The guides, as the PDF draws them (grey 0.45). */
const GUIDE = '#737373'
/** A card whose face isn't drawn yet. */
const PLACEHOLDER = '#d9d4cc'

/**
 * Draws `page` onto `canvas`, sized to `width` CSS px at the screen's pixel density.
 *
 * @param faces The drawn faces, by the numbers the page uses; a missing one is a grey card.
 */
export function drawSheetPage(
  canvas: HTMLCanvasElement,
  page: SheetPage,
  faces: readonly (CanvasImageSource | undefined)[],
  width: number,
): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const k = (width * dpr) / page.w
  canvas.width = Math.round(page.w * k)
  canvas.height = Math.round(page.h * k)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  for (const card of page.cards) {
    const face = faces[card.image]
    const [x, y, w, h] = [card.x * k, card.y * k, CARD_W * k, CARD_H * k]
    if (face) {
      ctx.drawImage(face, x, y, w, h)
    } else {
      ctx.fillStyle = PLACEHOLDER
      ctx.fillRect(x, y, w, h)
    }
  }

  ctx.strokeStyle = GUIDE
  ctx.lineWidth = Math.max(1, 0.2 * k)
  for (const line of page.lines) {
    ctx.setLineDash(line.fold ? [1.2 * k, 0.8 * k] : [])
    ctx.beginPath()
    ctx.moveTo(line.x1 * k, line.y1 * k)
    ctx.lineTo(line.x2 * k, line.y2 * k)
    ctx.stroke()
  }
  ctx.setLineDash([])
}
