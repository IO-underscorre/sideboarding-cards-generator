import { computed, type ComputedRef } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import type { CardLabels } from '@/render/card'

/** The card renderer's texts in the current language; changes when the language does. */
export function useCardLabels(): ComputedRef<CardLabels> {
  const { t, d } = useTranslation()
  return computed(() => ({
    opponent: t('card.opponent'),
    subtitle: (deck: string) => t('card.subtitle', { deck }),
    myDeck: t('card.myDeck'),
    ins: t('card.ins'),
    outs: t('card.outs'),
    none: t('card.none'),
    updated: (date: Date) => t('card.updated', { date: d(date, 'cardDate') }),
    emptyTitle: t('card.emptyTitle'),
    emptyNotes: t('card.emptyNotes'),
    index: t('card.index'),
  }))
}
