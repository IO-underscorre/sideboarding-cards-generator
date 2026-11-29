import { describe, expect, it } from 'vitest'
import { buildSheetPdf, type PdfImage } from '../pdf'

/** Fake JPEG payloads: the PDF writer never looks inside them. */
const images = (n: number): PdfImage[] =>
  Array.from({ length: n }, (_, i) => ({
    bytes: new Uint8Array([0xff, 0xd8, i, 0xff, 0xd9]),
    width: 756,
    height: 1056,
  }))

/** One character per byte, so string indexes are byte offsets. */
const asText = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes)

describe('buildSheetPdf', () => {
  it('writes a cross-reference table whose offsets point at their objects', () => {
    const text = asText(buildSheetPdf(images(10)))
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
    const text = asText(buildSheetPdf(images(10)))
    expect(text).toContain('/Count 2')
    const pages = text.split('/Type /Page ').slice(1)
    expect(pages).toHaveLength(2)
    expect(pages[0]?.match(/\/I\d+ \d+ 0 R/g)).toHaveLength(9)
    expect(pages[1]?.match(/\/I\d+ \d+ 0 R/g)).toHaveLength(1)
  })

  it('uses A4 pages and places cards at 63×88 mm', () => {
    const text = asText(buildSheetPdf(images(1)))
    expect(text).toContain('/MediaBox [0 0 595.28 841.89]')
    expect(text).toContain('q 178.58 0 0 249.45 ')
  })

  it('declares stream lengths that match the stream data', () => {
    const text = asText(buildSheetPdf(images(3)))
    for (const match of text.matchAll(/\/Length (\d+) >>\nstream\n/g)) {
      const start = (match.index ?? 0) + match[0].length
      expect(text.slice(start + Number(match[1]), start + Number(match[1]) + 10)).toBe(
        '\nendstream',
      )
    }
  })
})
