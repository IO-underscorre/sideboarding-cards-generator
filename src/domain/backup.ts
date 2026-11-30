import { normalizeDeck } from './normalize'
import type { Deck } from './types'

export const BACKUP_APP = 'sideboarding-cards-generator'
export const BACKUP_VERSION = 2

export interface Backup {
  app: string
  v: number
  exportedAt: string
  decks: Deck[]
  /** Image data URLs keyed by art id. */
  arts: Record<string, string>
}

export interface ParsedBackup {
  decks: Deck[]
  arts: Record<string, string>
}

export class InvalidBackupError extends Error {
  constructor() {
    super('Not a Sideboarding Cards Generator backup')
    this.name = 'InvalidBackupError'
  }
}

export const isImageDataUrl = (value: unknown): value is string =>
  typeof value === 'string' && value.startsWith('data:image/')

export function collectArtIds(decks: readonly Deck[]): Set<string> {
  const ids = new Set<string>()
  for (const deck of decks) for (const m of deck.matchups) if (m.art) ids.add(m.art)
  return ids
}

export function createBackup(
  decks: readonly Deck[],
  getArt: (id: string) => string | undefined,
  now = new Date(),
): Backup {
  const arts: Record<string, string> = {}
  for (const id of collectArtIds(decks)) {
    const data = getArt(id)
    if (data) arts[id] = data
  }
  return {
    app: BACKUP_APP,
    v: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    // A JSON round trip, not structuredClone: the decks may be Vue reactive proxies.
    decks: JSON.parse(JSON.stringify(decks)) as Deck[],
    arts,
  }
}

/**
 * Reads a backup file's JSON. Accepts this version's backups, v1 backups from the original
 * single-file app (`{ app: 'carte-sideboard', v: 1, decks, arts }`) and a bare deck object.
 */
export function parseBackup(json: unknown): ParsedBackup {
  if (typeof json !== 'object' || json === null) throw new InvalidBackupError()
  const file = json as Record<string, unknown>
  const rawDecks = Array.isArray(file.decks)
    ? file.decks
    : Array.isArray(file.matchups)
      ? [file]
      : null
  if (!rawDecks?.length) throw new InvalidBackupError()

  const arts: Record<string, string> = {}
  if (typeof file.arts === 'object' && file.arts !== null) {
    for (const [id, data] of Object.entries(file.arts)) if (isImageDataUrl(data)) arts[id] = data
  }
  // One set for all decks: matchup ids must be unique across the whole backup.
  const taken = new Set<string>()
  return { decks: rawDecks.map((raw) => normalizeDeck(raw, taken)), arts }
}
