import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import { announce } from './useAnnouncer'

/**
 * Previous / next card, as the arrows under the card and the ← → keys use it: tells screen
 * readers which card is now on show, which they would otherwise not hear.
 */
export function useCardStep() {
  const { t } = useTranslation()
  const store = useDecksStore()

  function step(direction: 1 | -1): void {
    const total = store.deck.matchups.length
    if (total < 2) return
    store.step(direction)
    announce(
      t('mat.shown', {
        current: store.matchupPosition + 1,
        total,
        name: store.matchup?.name || t('matchup.untitled'),
      }),
    )
  }

  return { step }
}
