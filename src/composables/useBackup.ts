import { createBackup, parseBackup } from '@/domain/backup'
import { useTranslation } from '@/i18n/useTranslation'
import { getArt } from '@/services/arts'
import { saveFile } from '@/services/download'
import { useDecksStore } from '@/stores/decks'
import { useToast } from './useToast'

/** Backup files: every deck and the images they use, as JSON. */
export function useBackup() {
  const { t } = useTranslation()
  const store = useDecksStore()
  const { show } = useToast()

  function exportBackup(): void {
    const backup = createBackup(store.decks, getArt)
    const date = backup.exportedAt.slice(0, 10)
    saveFile(`sideboarding-cards-backup-${date}.json`, JSON.stringify(backup, null, 1))
  }

  /** Adds the decks in a backup file to the ones already here, and says how it went. */
  async function importBackup(file: File): Promise<void> {
    try {
      const { decks, arts } = parseBackup(JSON.parse(await file.text()))
      store.importDecks(decks, arts)
      show(t('toast.imported', decks.length))
    } catch {
      show(t('toast.invalidBackup'))
    }
  }

  return { exportBackup, importBackup }
}
