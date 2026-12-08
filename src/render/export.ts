import type { Deck, Matchup } from '@/domain/types'
import { ensureArt } from './art'
import { drawCard, type CardLabels } from './card'
import { loadCardFonts } from './fonts'
import { RESOLUTION } from './geometry'
import { sheetLayout, type SheetOptions } from './paper'
import { buildSheetPdf, type PdfImage } from './pdf'

/** The canvas as an image file; `quality` (0–1) applies to JPEG. */
function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))),
      type,
      quality,
    )
  })
}

/** Exports must never be drawn with fallback fonts or a missing image. */
async function assetsReady(matchups: readonly Matchup[]): Promise<void> {
  await loadCardFonts()
  await Promise.all(matchups.map((m) => ensureArt(m.art)))
}

/** One card as a 300 dpi PNG, with rounded corners. */
export async function renderCardPng(
  deck: Deck,
  matchup: Matchup,
  labels: CardLabels,
): Promise<Blob> {
  await assetsReady([matchup])
  const canvas = document.createElement('canvas')
  drawCard(canvas, deck, matchup, RESOLUTION.png, { labels })
  return canvasToBlob(canvas, 'image/png')
}

/** Every matchup of the deck on pages laid out as `options` say, ready to print at 100% and cut. */
export async function renderDeckPdf(
  deck: Deck,
  labels: CardLabels,
  options: SheetOptions,
): Promise<Blob> {
  await assetsReady(deck.matchups)
  const canvas = document.createElement('canvas')
  const pages: PdfImage[] = []
  for (const matchup of deck.matchups) {
    drawCard(canvas, deck, matchup, RESOLUTION.pdf, { labels, square: true })
    const jpeg = await canvasToBlob(canvas, 'image/jpeg', 0.92)
    pages.push({
      bytes: new Uint8Array(await jpeg.arrayBuffer()),
      width: canvas.width,
      height: canvas.height,
    })
  }
  const layout = sheetLayout(options.paper, options.cards ?? undefined)
  return new Blob([buildSheetPdf(pages, layout, options.guides)], { type: 'application/pdf' })
}
