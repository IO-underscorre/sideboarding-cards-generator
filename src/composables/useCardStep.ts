import { sideOfNumber } from '@/domain/pairs'
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import { announce } from './useAnnouncer'

/**
 * Previous / next card, as the arrows under the card and the ← → keys use it, a face at a time
 * on a two-faced card: tells screen readers which card is now on show, which they would otherwise
 * not hear.
 */
export function useCardStep() {
  const { t } = useTranslation()
  const store = useDecksStore()

  /** Reads out the card now on show: "Card 3 of 10: Tron.", "Card 3 of 10, back: Tron." */
  function announceShown(): void {
    const n = store.numbers[store.matchupPosition]
    if (!n) return
    const side = sideOfNumber(n)
    const params = {
      current: n.position,
      total: n.total,
      name: store.matchup?.name || t('matchup.untitled'),
    }
    announce(
      side
        ? t('mat.shownFace', { ...params, side: t(`mat.sides.${side}`) })
        : t('mat.shown', params),
    )
  }

  /** Shows the previous or next matchup, wrapping around: each face of a card in turn. */
  function step(direction: 1 | -1): void {
    if (store.deck.matchups.length < 2) return
    store.step(direction)
    announceShown()
  }

  return { step }
}
