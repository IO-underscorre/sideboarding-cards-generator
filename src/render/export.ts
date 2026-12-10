import type { Deck, Matchup } from '@/domain/types'
import { ensureArt } from './art'
import { drawCard, drawIndexCard, type CardLabels } from './card'
import { loadCardFonts } from './fonts'
import { RESOLUTION } from './geometry'
import { buildSheetPdf, type PdfImage } from './pdf'
import { planSheet, printCards, printedFaces, type SheetOptions } from './sheet'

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

/**
 * Every card of the deck, after the index card if `options` ask for it, on pages laid out as
 * they say (see `planSheet`), ready to print at 100% and cut.
 */
export async function renderDeckPdf(
  deck: Deck,
  labels: CardLabels,
  options: SheetOptions,
): Promise<Blob> {
  await assetsReady(deck.matchups)
  const cards = printCards(deck.matchups, options.index)
  const canvas = document.createElement('canvas')
  const images: PdfImage[] = []
  /** The image of every face that is printed, by face number; see `printCards`. */
  const imageOf = new Map<number, number>()
  const printed = printedFaces(cards)
  const draw = options.index
    ? [() => drawIndexCard(canvas, deck, RESOLUTION.pdf, { labels, square: true })]
    : []
  for (const matchup of deck.matchups) {
    draw.push(() => drawCard(canvas, deck, matchup, RESOLUTION.pdf, { labels, square: true }))
  }
  // Only the faces some card prints: the second half of a split card is in its first's drawing.
  for (const [face, drawFace] of draw.entries()) {
    if (!printed.has(face)) continue
    drawFace()
    const jpeg = await canvasToBlob(canvas, 'image/jpeg', 0.92)
    imageOf.set(face, images.length)
    images.push({
      bytes: new Uint8Array(await jpeg.arrayBuffer()),
      width: canvas.width,
      height: canvas.height,
    })
  }
  const pages = planSheet(cards, options).map((page) => ({
    ...page,
    cards: page.cards.map((c) => ({ ...c, image: imageOf.get(c.image) ?? 0 })),
  }))
  return new Blob([buildSheetPdf(images, pages)], { type: 'application/pdf' })
}
