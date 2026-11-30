import { ref } from 'vue'
import { buildGuideText } from '@/domain/guide'
import type { Deck, Matchup } from '@/domain/types'
import { useTranslation } from '@/i18n/useTranslation'
import { renderCardPng, renderDeckPdf } from '@/render/export'
import { saveFile, slugify } from '@/services/download'
import { useCardLabels } from './useCardLabels'
import { useToast } from './useToast'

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
      const blob = await renderDeckPdf(deck, labels.value)
      saveFile(`${slugify(deck.name, 'deck')}-sideboard.pdf`, blob)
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

  return { busy, downloadPng, downloadPdf, copyGuide }
}
