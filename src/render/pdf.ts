import { CARD_H, CARD_W, MM_TO_PT } from './geometry'
import type { Guides, SheetLayout } from './paper'

/** One card, already drawn and encoded, for {@link buildSheetPdf}. */
export interface PdfImage {
  /** Baseline JPEG data. */
  bytes: Uint8Array
  /** Width in pixels. */
  width: number
  /** Height in pixels. */
  height: number
}

/** Crop marks and lines start this far outside the grid, in mm, so they never show on a card. */
const MARK_GAP = 1.5
/** Crop marks end this far outside the grid, in mm. */
const MARK_END = 7
/** Grey of the cutting guides, 0 (black) to 1 (white). */
const GUIDE_GREY = 0.45
/** Width of the cutting guides, in points. */
const GUIDE_WIDTH = 0.4

/** Millimetres to PDF points, written with two decimals. */
const pt = (mm: number) => (mm * MM_TO_PT).toFixed(2)

/**
 * Builds a PDF with the cards at actual size, laid out on every page as `layout` says: a grid,
 * centred, with the cutting `guides` around it when the layout has room for them. Written by
 * hand: the format needed is tiny and a library would weigh more than the whole app.
 *
 * Object layout: 1 catalog, 2 page tree, then one XObject per image, then for every page
 * the page object followed by its content stream.
 */
export function buildSheetPdf(
  images: readonly PdfImage[],
  layout: SheetLayout,
  guides: Guides,
): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let length = 0

  const write = (data: string | Uint8Array) => {
    const bytes = typeof data === 'string' ? encoder.encode(data) : data
    chunks.push(bytes)
    length += bytes.length
  }
  const object = (id: number, ...body: (string | Uint8Array)[]) => {
    offsets[id] = length
    write(`${id} 0 obj\n`)
    body.forEach(write)
    write('\nendobj\n')
  }

  const count = images.length
  const perPage = layout.cols * layout.rows
  const pages = Math.ceil(count / perPage)
  const imageId = (i: number) => 3 + i
  const pageId = (page: number) => 3 + count + 2 * page
  const contentId = (page: number) => 4 + count + 2 * page

  const pageW = layout.w * MM_TO_PT
  const pageH = layout.h * MM_TO_PT
  const left = (layout.w - layout.cols * CARD_W) / 2
  const top = (layout.h - layout.rows * CARD_H) / 2
  /** PDF y grows upwards; our layout is in mm from the top. */
  const fromTop = (mm: number) => (pageH - mm * MM_TO_PT).toFixed(2)

  // The second line marks the file as binary for transfer tools.
  write('%PDF-1.4\n%âãÏÓ\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  const kids = Array.from({ length: pages }, (_, page) => `${pageId(page)} 0 R`).join(' ')
  object(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages} >>`)

  images.forEach((img, i) => {
    object(
      imageId(i),
      `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`,
      img.bytes,
      '\nendstream',
    )
  })

  for (let page = 0; page < pages; page++) {
    const first = page * perPage
    const onPage = Array.from(
      { length: Math.min(perPage, count - first) },
      (_, slot) => first + slot,
    )

    let content = ''
    onPage.forEach((i, slot) => {
      const col = slot % layout.cols
      const row = Math.floor(slot / layout.cols)
      const x = pt(left + col * CARD_W)
      const y = fromTop(top + (row + 1) * CARD_H)
      content += `q ${pt(CARD_W)} 0 0 ${pt(CARD_H)} ${x} ${y} cm /I${i} Do Q\n`
    })

    const shown = layout.guides ? guides : 'none'
    if (shown === 'marks' || shown === 'lines') {
      // Grey lines outside the grid, in line with every card edge: short crop marks, or lines
      // that run on to the edge of the paper.
      const rows = Math.ceil(onPage.length / layout.cols)
      const cols = Math.min(layout.cols, onPage.length)
      const right = left + cols * CARD_W
      const bottom = top + rows * CARD_H
      const lines = shown === 'lines'
      const above = lines ? 0 : top - MARK_END
      const below = lines ? layout.h : bottom + MARK_END
      const before = lines ? 0 : left - MARK_END
      const after = lines ? layout.w : right + MARK_END
      content += `${GUIDE_GREY} G ${GUIDE_WIDTH} w\n`
      for (let c = 0; c <= cols; c++) {
        const x = pt(left + c * CARD_W)
        content += `${x} ${fromTop(top - MARK_GAP)} m ${x} ${fromTop(above)} l S `
        content += `${x} ${fromTop(bottom + MARK_GAP)} m ${x} ${fromTop(below)} l S\n`
      }
      for (let r = 0; r <= rows; r++) {
        const y = fromTop(top + r * CARD_H)
        content += `${pt(left - MARK_GAP)} ${y} m ${pt(before)} ${y} l S `
        content += `${pt(right + MARK_GAP)} ${y} m ${pt(after)} ${y} l S\n`
      }
    } else if (shown === 'outlines') {
      // A thin grey line on the edge of every card, over it, for cutting with scissors.
      content += `${GUIDE_GREY} G ${GUIDE_WIDTH} w\n`
      onPage.forEach((_, slot) => {
        const x = pt(left + (slot % layout.cols) * CARD_W)
        const y = fromTop(top + (Math.floor(slot / layout.cols) + 1) * CARD_H)
        content += `${x} ${y} ${pt(CARD_W)} ${pt(CARD_H)} re S\n`
      })
    }

    const xobjects = onPage.map((i) => `/I${i} ${imageId(i)} 0 R`).join(' ')
    object(
      pageId(page),
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << ${xobjects} >> >> /Contents ${contentId(page)} 0 R >>`,
    )
    // The content is plain ASCII, so its length in characters is its length in bytes.
    object(contentId(page), `<< /Length ${content.length} >>\nstream\n`, content, '\nendstream')
  }

  const size = 3 + count + 2 * pages
  const xref = length
  write(`xref\n0 ${size}\n0000000000 65535 f \n`)
  for (let id = 1; id < size; id++) write(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`)
  write(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)

  const out = new Uint8Array(length)
  let at = 0
  for (const chunk of chunks) {
    out.set(chunk, at)
    at += chunk.length
  }
  return out
}
