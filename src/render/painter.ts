/** Card titles and type lines. */
export const TITLE_FONT = 'Cinzel, "Times New Roman", serif'
/** Card names, quantities, notes and the footer. */
export const BODY_FONT = '"Crimson Pro", Georgia, serif'
/** The letters on mana pips. */
export const SANS_FONT = 'Figtree, system-ui, sans-serif'

/** Text that fits a width: the size it fits at, or the smallest size with the text cut. */
export interface FittedText {
  /** The text, ending in "…" if it had to be cut. */
  text: string
  /** Font size in mm. */
  size: number
}

/**
 * Thin wrapper over a 2D context that works in millimetres. `k` is pixels per millimetre,
 * so the same drawing code serves the preview, the thumbnails, the PNG and the PDF.
 */
export class Painter {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly k: number,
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
    const g = this.ctx.createLinearGradient(this.px(x0), this.px(y0), this.px(x1), this.px(y1))
    stops.forEach((color, i) => g.addColorStop(i / Math.max(1, stops.length - 1), color))
    return g
  }

  /** A filled rounded box with the thin dark edge used for every bar on the card. */
  box(x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient): void {
    this.roundRect(x, y, w, h, r)
    this.ctx.fillStyle = fill
    this.ctx.fill()
    this.ctx.lineWidth = this.px(0.28)
    this.ctx.strokeStyle = EDGE
    this.ctx.stroke()
  }

  text(text: string, x: number, y: number, font: string, color: string): void {
    this.ctx.font = font
    this.ctx.fillStyle = color
    this.ctx.fillText(text, this.px(x), this.px(y))
  }

  /** Greedy word wrap to `maxWidth` mm. A word longer than the line gets a line of its own. */
  wrap(text: string, font: string, maxWidth: number): string[] {
    this.ctx.font = font
    const lines: string[] = []
    let current = ''
    for (const word of text.split(/\s+/).filter(Boolean)) {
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
   * The largest size between `max` and `min` (mm) at which `text` fits on one line.
   * If it doesn't fit even at `min`, it is cut with an ellipsis.
   */
  fit(
    text: string,
    weight: number,
    family: string,
    max: number,
    min: number,
    width: number,
  ): FittedText {
    for (let size = max; size > min; size -= 0.05) {
      if (this.measure(text, this.font(weight, size, family)) <= width) return { text, size }
    }
    const font = this.font(weight, min, family)
    let cut = text
    while (cut.length > 1 && this.measure(`${cut}…`, font) > width) cut = cut.slice(0, -1)
    return { text: cut === text ? text : `${cut}…`, size: min }
  }
}

/** The thin dark outline around every bar, pip and illustration. */
export const EDGE = 'rgba(0,0,0,.55)'
