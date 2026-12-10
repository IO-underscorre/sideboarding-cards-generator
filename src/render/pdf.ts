import { CARD_H, CARD_W, MM_TO_PT } from './geometry'
import type { SheetPage } from './sheet'

/** One card, already drawn and encoded, for {@link buildSheetPdf}. */
export interface PdfImage {
  /** Baseline JPEG data. */
  bytes: Uint8Array
  /** Width in pixels. */
  width: number
  /** Height in pixels. */
  height: number
}

/** Grey of the cutting guides, 0 (black) to 1 (white). */
const GUIDE_GREY = 0.45
/** Width of the cutting guides, in points. */
const GUIDE_WIDTH = 0.4
/** Dashes of the fold lines, in points: drawn, then left blank. */
const FOLD_DASH = '[3 2]'

/** Millimetres to PDF points, written with two decimals. */
const pt = (mm: number) => (mm * MM_TO_PT).toFixed(2)

/**
 * Builds a PDF of `pages`, laid out by `planSheet`: every card at actual size where its page
 * places it, and the guides to cut along, solid, and fold along, dashed. Written by hand: the
 * format needed is tiny and a library would weigh more than the whole app.
 *
 * Object layout: 1 catalog, 2 page tree, then one XObject per image, then for every page
 * the page object followed by its content stream.
 */
export function buildSheetPdf(
  images: readonly PdfImage[],
  pages: readonly SheetPage[],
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
  const imageId = (i: number) => 3 + i
  const pageId = (page: number) => 3 + count + 2 * page
  const contentId = (page: number) => 4 + count + 2 * page

  // The second line marks the file as binary for transfer tools.
  write('%PDF-1.4\n%âãÏÓ\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  const kids = pages.map((_, page) => `${pageId(page)} 0 R`).join(' ')
  object(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`)

  images.forEach((img, i) => {
    object(
      imageId(i),
      `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`,
      img.bytes,
      '\nendstream',
    )
  })

  pages.forEach((page, p) => {
    const pageH = page.h * MM_TO_PT
    /** PDF y grows upwards; the pages are laid out in mm from the top. */
    const fromTop = (mm: number) => (pageH - mm * MM_TO_PT).toFixed(2)

    let content = ''
    for (const card of page.cards) {
      content += `q ${pt(CARD_W)} 0 0 ${pt(CARD_H)} ${pt(card.x)} ${fromTop(card.y + CARD_H)} cm /I${card.image} Do Q\n`
    }
    if (page.lines.length) {
      content += `${GUIDE_GREY} G ${GUIDE_WIDTH} w\n`
      const stroke = (fold: boolean) =>
        page.lines
          .filter((l) => l.fold === fold)
          .map((l) => `${pt(l.x1)} ${fromTop(l.y1)} m ${pt(l.x2)} ${fromTop(l.y2)} l S\n`)
          .join('')
      content += stroke(false)
      const folds = stroke(true)
      if (folds) content += `${FOLD_DASH} 0 d\n${folds}[] 0 d\n`
    }

    const xobjects = page.cards.map((c) => `/I${c.image} ${imageId(c.image)} 0 R`).join(' ')
    object(
      pageId(p),
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(page.w)} ${pageH.toFixed(2)}] /Resources << /XObject << ${xobjects} >> >> /Contents ${contentId(p)} 0 R >>`,
    )
    // The content is plain ASCII, so its length in characters is its length in bytes.
    object(contentId(p), `<< /Length ${content.length} >>\nstream\n`, content, '\nendstream')
  })

  const size = 3 + count + 2 * pages.length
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
