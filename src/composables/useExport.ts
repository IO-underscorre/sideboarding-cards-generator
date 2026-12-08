import { reactive, ref } from 'vue'
import { buildGuideText } from '@/domain/guide'
import type { Deck, Matchup } from '@/domain/types'
import { useTranslation } from '@/i18n/useTranslation'
import { renderCardPng, renderDeckPdf } from '@/render/export'
import { DEFAULT_GUIDES, DEFAULT_PAPER, type Paper, type SheetOptions } from '@/render/paper'
import { saveFile, slugify } from '@/services/download'
import { useCardLabels } from './useCardLabels'
import { useToast } from './useToast'

/**
 * How the print sheet's PDF is laid out. Shared, so that the choices survive the print sheet
 * moving between the mat and the bottom of the page; kept only until the page is closed, so
 * every visit starts on A4, full pages, crop marks and no index card.
 */
const sheet = reactive<SheetOptions>({
  paper: DEFAULT_PAPER,
  cards: null,
  guides: DEFAULT_GUIDES,
  index: false,
})

/** Changes the paper; the number of cards per page goes back to all the new paper holds. */
function choosePaper(paper: Paper): void {
  sheet.paper = paper
  sheet.cards = null
}

/** What a deck can be turned into: one card as PNG, the print sheet as PDF, the guide as text. */
export function useExport() {
  const { t } = useTranslation()
  const labels = useCardLabels()
  const { show } = useToast()
  /** True while the PDF is being prepared. */
  const busy = ref(false)

  async function downloadPng(deck: Deck, matchup: Matchup): Promise<void> {
    try {
      const blob = await renderCardPng(deck, matchup, labels.value)
      saveFile(`${slugify(deck.name, 'deck')}-vs-${slugify(matchup.name)}.png`, blob)
    } catch {
      show(t('toast.pngFailed'))
    }
  }

  async function downloadPdf(deck: Deck): Promise<void> {
    if (busy.value || !deck.matchups.length) return
    busy.value = true
    try {
      // A copy: a choice changed while the PDF is prepared goes into the next one.
      const options = { ...sheet }
      const blob = await renderDeckPdf(deck, labels.value, options)
      saveFile(`${slugify(deck.name, 'deck')}-sideboard-${options.paper}.pdf`, blob)
    } catch {
      show(t('toast.pdfFailed'))
    } finally {
      busy.value = false
    }
  }

  async function copyGuide(deck: Deck): Promise<void> {
    const text = buildGuideText(deck, {
      heading: (name) => t('guide.heading', { deck: name }),
      versus: (opponent) => t('guide.versus', { opponent }),
      ins: t('guide.ins'),
      outs: t('guide.outs'),
      notes: t('guide.notes'),
    })
    try {
      await navigator.clipboard.writeText(text)
      show(t('toast.guideCopied'))
    } catch {
      show(t('toast.copyFailed'))
    }
  }

  return { busy, sheet, choosePaper, downloadPng, downloadPdf, copyGuide }
}
