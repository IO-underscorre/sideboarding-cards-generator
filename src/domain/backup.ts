import { normalizeDeck } from './normalize'
import type { Deck } from './types'

/** Written in every backup file, so it can be told apart from other JSON files. */
export const BACKUP_APP = 'sideboarding-cards-generator'
/** Version of the backup format this app writes. It reads 1 and 2. */
export const BACKUP_VERSION = 2

/** The content of a backup file (JSON). */
export interface Backup {
  /** {@link BACKUP_APP} for this app; 'carte-sideboard' in v1 backups. */
  app: string
  /** Format version: {@link BACKUP_VERSION}. */
  v: number
  /** When the file was made, as an ISO 8601 date. */
  exportedAt: string
  decks: Deck[]
  /** Image data URLs keyed by art id: only the images the decks use. */
  arts: Record<string, string>
}

/** What a backup file contains once checked and normalised, ready to import. */
export interface ParsedBackup {
  decks: Deck[]
  /** Image data URLs keyed by art id; anything that isn't an image is dropped. */
  arts: Record<string, string>
}

/** Thrown by {@link parseBackup} when the JSON holds no deck at all. */
export class InvalidBackupError extends Error {
  constructor() {
    super('Not a Sideboarding Cards Generator backup')
    this.name = 'InvalidBackupError'
  }
}

/** True for a `data:image/…` URL, the only kind of image data stored or imported. */
export const isImageDataUrl = (value: unknown): value is string =>
  typeof value === 'string' && value.startsWith('data:image/')

/** Ids of the images used by any matchup of `decks`. */
export function collectArtIds(decks: readonly Deck[]): Set<string> {
  const ids = new Set<string>()
  for (const deck of decks) for (const m of deck.matchups) if (m.art) ids.add(m.art)
  return ids
}

/**
 * A backup of `decks` with the images they use.
 *
 * @param getArt Returns an image's data URL by id, or undefined if it isn't loaded.
 * @param now The export date written in the file; a parameter so tests can fix it.
 */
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
