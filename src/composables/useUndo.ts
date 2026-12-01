import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import { announce } from './useAnnouncer'

/**
 * Undo as the buttons and Ctrl+Z use it: does nothing when there is nothing to undo, and tells
 * screen readers when it worked, since the change it reverts may be anywhere on the page.
 */
export function useUndo() {
  const { t } = useTranslation()
  const store = useDecksStore()

  function undo(): void {
    if (!store.canUndo) return
    store.undo()
    announce(t('app.undone'))
  }

  return { undo }
}
