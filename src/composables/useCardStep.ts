import { sideOfNumber } from '@/domain/pairs'
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import { announce } from './useAnnouncer'

/**
 * Previous / next card, as the arrows under the card and the ← → keys use it, and the other
 * face of a double-faced card: tells screen readers which card is now on show, which they would
 * otherwise not hear.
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

  /** Shows the other face of the selected card, when it has two. */
  function flip(): void {
    const span = store.card
    if (span?.size !== 2) return
    const other = span.start === store.matchupPosition ? span.start + 1 : span.start
    const id = store.deck.matchups[other]?.id
    if (!id) return
    store.selectMatchup(id)
    announceShown()
  }

  return { step, flip }
}
