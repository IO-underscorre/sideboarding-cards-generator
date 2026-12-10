import { CARD_H } from './geometry'

/** Card titles and type lines. */
export const TITLE_FONT = 'Cinzel, "Times New Roman", serif'
/** Card names, quantities, notes and the footer. */
export const BODY_FONT = '"Crimson Pro", Georgia, serif'
/** The letters on mana pips. */
export const SANS_FONT = 'Figtree, system-ui, sans-serif'

/** A rounded rectangle in mm. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
  /** Corner radius. */
  r: number
}

/** A shape of any outline, for Painter.framed. */
export interface Outline {
  /** Starts a path along the outline, shrunk by `inset` mm on every side. */
  trace: (inset: number) => void
  /** Top of the shape, in mm. */
  y: number
  /** Height of the shape, in mm. */
  h: number
}

/** Text that fits a width: the size it fits at, or the smallest size with the text cut. */
export interface FittedText {
  /** The text, ending in "…" if it had to be cut. */
  text: string
  /** Font size in mm. */
  size: number
}

/** A direction on the canvas, in pixels as the canvas has them: down is `{ x: 0, y: 1 }`. */
export interface Direction {
  x: number
  y: number
}

/**
 * Thin wrapper over a 2D context that works in millimetres. `k` is pixels per millimetre,
 * so the same drawing code serves the preview, the thumbnails, the PNG and the PDF.
 */
export class Painter {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly k: number,
    /**
     * Which way shadows fall, on the canvas. Shadows ignore the context's transform, so a card
     * drawn turned (a half of a split card) says where its own "down" lies.
     */
    readonly down: Direction = { x: 0, y: 1 },
  ) {}

  /** mm → px */
  px(mm: number): number {
    return mm * this.k
  }

  /** A CSS font string for a size in mm. */
  font(weight: number, sizeMm: number, family: string, italic = false): string {
    return `${italic ? 'italic ' : ''}${weight} ${(sizeMm * this.k).toFixed(2)}px ${family}`
  }

  /** Width of `text` in mm. Leaves `font` set on the context. */
  measure(text: string, font: string): number {
    this.ctx.font = font
    return this.ctx.measureText(text).width / this.k
  }

  roundRect(x: number, y: number, w: number, h: number, r: number): void {
    this.ctx.beginPath()
    this.ctx.roundRect(this.px(x), this.px(y), this.px(w), this.px(h), this.px(r))
  }

  /** A linear gradient with evenly spaced stops. */
  gradient(x0: number, y0: number, x1: number, y1: number, stops: readonly string[]) {
    return this.linear(
      x0,
      y0,
      x1,
      y1,
      stops.map((color, i) => [i / Math.max(1, stops.length - 1), color] as const),
    )
  }

  /** A linear gradient with stops at the given offsets, from 0 to 1. */
  linear(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    stops: readonly (readonly [offset: number, color: string])[],
  ): CanvasGradient {
    const g = this.ctx.createLinearGradient(this.px(x0), this.px(y0), this.px(x1), this.px(y1))
    for (const [offset, color] of stops) g.addColorStop(offset, color)
    return g
  }

  /**
   * A shape framed like the bars of a Magic card: a solid band of `trim` between two crisp
   * dark edges, with a fine glint along it, `fill` inside, and a short shadow under it. `band`
   * is the width of the trim in mm; `gloss` adds a light sheen to the top of the fill.
   */
  framed(
    shape: Box | Outline,
    trim: string | CanvasGradient,
    fill: string | CanvasGradient,
    band: number,
    gloss = false,
  ): void {
    const { ctx } = this
    const { trace, y, h } =
      'trace' in shape
        ? shape
        : {
            trace: (inset: number) =>
              this.roundRect(
                shape.x + inset,
                shape.y + inset,
                shape.w - 2 * inset,
                shape.h - 2 * inset,
                Math.max(0, shape.r - inset),
              ),
            y: shape.y,
            h: shape.h,
          }
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,.45)'
    ctx.shadowBlur = this.px(0.35)
    ctx.shadowOffsetX = this.px(0.22) * this.down.x
    ctx.shadowOffsetY = this.px(0.22) * this.down.y
    trace(0)
    ctx.fillStyle = trim
    ctx.fill()
    ctx.restore()

    // A touch of light at the top and shade at the bottom, so the band reads as metal.
    trace(0)
    ctx.fillStyle = this.gradient(0, y, 0, y + h, [
      'rgba(255,255,255,.18)',
      'rgba(255,255,255,0)',
      'rgba(0,0,0,.12)',
    ])
    ctx.fill()
    ctx.lineWidth = this.px(0.24)
    ctx.strokeStyle = OUTLINE
    ctx.stroke()

    trace(Math.min(0.22, band / 3))
    ctx.lineWidth = this.px(0.07)
    ctx.strokeStyle = 'rgba(255,255,255,.45)'
    ctx.stroke()

    trace(band)
    ctx.fillStyle = fill
    ctx.fill()
    if (gloss) {
      ctx.fillStyle = this.linear(0, y + band, 0, y + h - band, [
        [0, 'rgba(255,255,255,.45)'],
        [0.55, 'rgba(255,255,255,0)'],
      ])
      ctx.fill()
    }
    ctx.lineWidth = this.px(0.18)
    ctx.strokeStyle = OUTLINE
    ctx.stroke()
  }

  text(text: string, x: number, y: number, font: string, color: string): void {
    this.ctx.font = font
    this.ctx.fillStyle = color
    this.ctx.fillText(text, this.px(x), this.px(y))
  }

  /**
   * Greedy word wrap to `maxWidth` mm. A word longer than the line gets a line of its own. Lines
   * never break at a no-break space (U+00A0, U+202F), which French puts before : ; ! ?.
   */
  wrap(text: string, font: string, maxWidth: number): string[] {
    this.ctx.font = font
    const lines: string[] = []
    let current = ''
    for (const word of text.split(/[^\S\u00a0\u202f]+/).filter(Boolean)) {
      const candidate = current ? `${current} ${word}` : word
      if (!current || this.ctx.measureText(candidate).width / this.k <= maxWidth) {
        current = candidate
      } else {
        lines.push(current)
        current = word
      }
    }
    if (current) lines.push(current)
    return lines
  }

  /**
   * The largest size between `max` and `min` (mm) at which `text` fits on one line, in
   * italics if `italic`. If it doesn't fit even at `min`, it is cut with an ellipsis.
   */
  fit(
    text: string,
    weight: number,
    family: string,
    max: number,
    min: number,
    width: number,
    italic = false,
  ): FittedText {
    for (let size = max; size > min; size -= 0.05) {
      if (this.measure(text, this.font(weight, size, family, italic)) <= width)
        return { text, size }
    }
    const font = this.font(weight, min, family, italic)
    let cut = text
    while (cut.length > 1 && this.measure(`${cut}…`, font) > width) cut = cut.slice(0, -1)
    return { text: cut === text ? text : `${cut}…`, size: min }
  }
}

/** The thin dark outline around the pips. */
export const EDGE = 'rgba(0,0,0,.55)'
/** The crisp outline on both sides of the band around the bars and boxes. */
export const OUTLINE = '#15120e'

/**
 * A painter on `p`'s canvas, which has the card upright, that draws in the millimetres of the
 * card as it is read when turned a quarter clockwise, as a split card is: x runs from the card's
 * bottom edge to its top, y from its left edge to its right. It sets the canvas's transform:
 * reset it before drawing upright again.
 */
export function turned(p: Painter): Painter {
  p.ctx.setTransform(0, -1, 1, 0, 0, p.px(CARD_H))
  // Down as read is towards the right of the upright card.
  return new Painter(p.ctx, p.k, { x: 1, y: 0 })
}
