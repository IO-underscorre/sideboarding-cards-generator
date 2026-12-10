import { describe, expect, it } from 'vitest'
import type { Paper } from '../paper'
import { buildSheetPdf, type PdfImage } from '../pdf'
import { DEFAULT_SHEET, planSheet, type SheetOptions } from '../sheet'

/** Fake JPEG payloads: the PDF writer never looks inside them. */
const images = (n: number): PdfImage[] =>
  Array.from({ length: n }, (_, i) => ({
    bytes: new Uint8Array([0xff, 0xd8, i, 0xff, 0xd9]),
    width: 756,
    height: 1056,
  }))

/** One character per byte, so string indexes are byte offsets. */
const asText = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes)

/** The PDF of `n` single cards, laid out with `options` over the defaults (A4, crop marks). */
function pdf(n: number, options: Partial<SheetOptions> = {}): string {
  const cards = Array.from({ length: n }, (_, front) => ({ front, back: null }))
  return asText(buildSheetPdf(images(n), planSheet(cards, { ...DEFAULT_SHEET, ...options })))
}

const onPaper = (paper: Paper, cards: number | null = null) => ({ paper, cards })

describe('buildSheetPdf', () => {
  it('writes a cross-reference table whose offsets point at their objects', () => {
    const text = pdf(10)
    expect(text.startsWith('%PDF-1.4\n')).toBe(true)
    expect(text.endsWith('%%EOF\n')).toBe(true)

    const startxref = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(text)?.[1])
    expect(text.slice(startxref, startxref + 5)).toBe('xref\n')

    const [, size] = /^xref\n0 (\d+)\n/.exec(text.slice(startxref)) ?? []
    // 2 fixed objects + 10 images + 2 pages × (page + contents) + the free entry 0
    expect(Number(size)).toBe(1 + 2 + 10 + 4)

    const entries = text
      .slice(startxref)
      .split('\n')
      .slice(3, 3 + Number(size) - 1)
    entries.forEach((entry, i) => {
      const offset = Number(entry.slice(0, 10))
      expect(text.slice(offset).startsWith(`${i + 1} 0 obj\n`)).toBe(true)
    })
  })

  it('puts nine cards on a page and the rest on the next', () => {
    const text = pdf(10)
    expect(text).toContain('/Count 2')
    const pages = text.split('/Type /Page ').slice(1)
    expect(pages).toHaveLength(2)
    expect(pages[0]?.match(/\/I\d+ \d+ 0 R/g)).toHaveLength(9)
    expect(pages[1]?.match(/\/I\d+ \d+ 0 R/g)).toHaveLength(1)
  })

  it('uses A4 pages and places cards at 63×88 mm', () => {
    const text = pdf(1)
    expect(text).toContain('/MediaBox [0 0 595.28 841.89]')
    expect(text).toContain('q 178.58 0 0 249.45 ')
  })

  it('declares stream lengths that match the stream data', () => {
    const text = pdf(3, { guides: 'outlines' })
    for (const match of text.matchAll(/\/Length (\d+) >>\nstream\n/g)) {
      const start = (match.index ?? 0) + match[0].length
      expect(text.slice(start + Number(match[1]), start + Number(match[1]) + 10)).toBe(
        '\nendstream',
      )
    }
  })

  it('draws fold lines dashed, and cut lines solid', () => {
    const page = {
      w: 210,
      h: 297,
      cards: [],
      back: false,
      lines: [
        { x1: 0, y1: 0, x2: 10, y2: 0, fold: false },
        { x1: 0, y1: 5, x2: 10, y2: 5, fold: true },
      ],
    }
    const content = /stream\n([\s\S]*?)\nendstream/.exec(asText(buildSheetPdf([], [page])))?.[1]
    expect(content).toBe(
      '0.45 G 0.4 w\n0.00 841.89 m 28.35 841.89 l S\n[3 2] 0 d\n0.00 827.72 m 28.35 827.72 l S\n[] 0 d\n',
    )
  })
})

describe('buildSheetPdf on other papers', () => {
  it('turns A3 landscape and puts eighteen cards on a page', () => {
    const text = pdf(20, onPaper('a3'))
    expect(text).toContain('/MediaBox [0 0 1190.55 841.89]')
    const pages = text.split('/Type /Page ').slice(1)
    expect(pages[0]?.match(/\/I\d+ \d+ 0 R/g)).toHaveLength(18)
    expect(pages[1]?.match(/\/I\d+ \d+ 0 R/g)).toHaveLength(2)
  })

  it('uses US Letter pages', () => {
    expect(pdf(1, onPaper('letter'))).toContain('/MediaBox [0 0 612.00 792.00]')
  })

  it('gives every card a page of its size, with no crop marks', () => {
    const text = pdf(2, onPaper('card'))
    expect(text).toContain('/Count 2')
    expect(text).toContain('/MediaBox [0 0 178.58 249.45]')
    expect(text).toContain('q 178.58 0 0 249.45 0.00 0.00 cm')
    expect(text).not.toContain(' G ')
  })

  it('puts fewer cards on a page when asked, centred in a smaller grid', () => {
    const text = pdf(5, onPaper('a4', 4))
    const pages = text.split('/Type /Page ').slice(1)
    expect(pages.map((p) => p.match(/\/I\d+ \d+ 0 R/g)?.length)).toEqual([4, 1])
    // 2 × 2 cards on A4 start 42 mm from the left edge.
    expect(text).toContain('q 178.58 0 0 249.45 119.06 ')
  })
})
