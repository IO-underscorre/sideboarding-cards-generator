import { computed, type ComputedRef } from 'vue'
import { totalQty } from '@/domain/cards'
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'

/** The selected deck's list in a few words, e.g. "60 main · 15 side", or "empty". */
export function useListSummary(): ComputedRef<string> {
  const { t } = useTranslation()
  const store = useDecksStore()
  return computed(() => {
    const { main, side } = store.pools
    return main.length || side.length
      ? t('deck.listSummary', { main: totalQty(main), side: totalQty(side) })
      : t('deck.listEmpty')
  })
}
