import { reactive, ref, watch } from 'vue'
import { buildGuideText } from '@/domain/guide'
import type { Deck, Matchup } from '@/domain/types'
import { useTranslation } from '@/i18n/useTranslation'
import { cardFaces } from '@/render/card'
import { renderCardPng, renderDeckPdf } from '@/render/export'
import type { Paper } from '@/render/paper'
import { normalizeSheet, type SheetOptions } from '@/render/sheet'
import { saveFile, slugify } from '@/services/download'
import { STORAGE_KEYS } from '@/services/storageKeys'
import { useCardLabels } from './useCardLabels'
import { useToast } from './useToast'

/** The choices saved in localStorage, or the defaults (first visit, storage blocked). */
function loadSheet(): SheetOptions {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.print)
    return normalizeSheet(saved ? JSON.parse(saved) : null)
  } catch {
    return normalizeSheet(null)
  }
}

/**
 * How the print sheet's PDF is laid out. Shared, so that the choices survive the print sheet
 * moving between the mat and the bottom of the page; saved in this browser, so that the next
 * visit prints the same way.
 */
const sheet = reactive<SheetOptions>(loadSheet())

// Every choice is saved as it is made. Storage may be blocked: the choices then last until the
// page is closed.
watch(
  sheet,
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEYS.print, JSON.stringify(value))
    } catch {
      // Nothing to do: printing works the same.
    }
  },
  { deep: true },
)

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

  /**
   * Downloads the card of `matchup` as a PNG, named after the deck and the opponents it shows:
   * both halves of a split card, whichever is selected.
   */
  async function downloadPng(deck: Deck, matchup: Matchup): Promise<void> {
    try {
      const blob = await renderCardPng(deck, matchup, labels.value)
      const opponents = cardFaces(deck, matchup)
        .map((m) => slugify(m.name))
        .join('-')
      saveFile(`${slugify(deck.name, 'deck')}-vs-${opponents}.png`, blob)
    } catch {
      show(t('toast.pngFailed'))
    }
  }

  async function downloadPdf(deck: Deck): Promise<void> {
    if (busy.value || !deck.matchups.length) return
    busy.value = true
    try {
      // A copy: a choice changed while the PDF is prepared goes into the next one.
      const options = { ...sheet, offset: { ...sheet.offset } }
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
