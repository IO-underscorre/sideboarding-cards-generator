import { createStore, del, get, getMany, keys, set } from 'idb-keyval'
import { collectArtIds, isImageDataUrl } from '@/domain/backup'
import { normalizeDeck } from '@/domain/normalize'
import type { Deck } from '@/domain/types'
import { STORAGE_KEYS } from './storageKeys'

/**
 * Everything is kept in one IndexedDB object store:
 *   'state'      → the decks and the current selection (PersistedState)
 *   'art:<id>'   → one image as a data URL
 * Images are stored apart so that saving after each keystroke doesn't rewrite them.
 */
const db = createStore(STORAGE_KEYS.database, 'kv')
/** Key of the decks and the selection. */
const STATE_KEY = 'state'
/** Prefix of the image keys: `art:<id>`. */
const ART_PREFIX = 'art:'

/** What is saved under {@link STATE_KEY}. */
export interface PersistedState {
  /** Format version, so a future format can tell old data apart. */
  version: 2
  decks: Deck[]
  /** The selected deck. */
  currentId: string
  /** The selected matchup of that deck. */
  matchupId: string
  /** True while the sample deck shown on first launch hasn't been edited. */
  isSample: boolean
}

/** The saved state, with the images its decks use. */
export interface LoadedState extends PersistedState {
  /** Image data URLs by art id. */
  arts: Record<string, string>
}

/** Any object, to read fields from before checking them. */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** Checks and normalises what was read: null when it holds no deck. */
function fromRaw(raw: Record<string, unknown>): PersistedState | null {
  const taken = new Set<string>()
  const decks = Array.isArray(raw.decks) ? raw.decks.map((d) => normalizeDeck(d, taken)) : []
  if (!decks.length) return null
  return {
    version: 2,
    decks,
    currentId: typeof raw.currentId === 'string' ? raw.currentId : '',
    matchupId: typeof raw.matchupId === 'string' ? raw.matchupId : '',
    isSample: raw.isSample === true,
  }
}

/** Loads the saved decks and the images they use, or null when nothing has been saved yet. */
export async function loadState(): Promise<LoadedState | null> {
  const raw: unknown = await get(STATE_KEY, db)
  const state = isRecord(raw) ? fromRaw(raw) : null
  if (!state) return null

  const ids = [...collectArtIds(state.decks)]
  const values = await getMany<unknown>(
    ids.map((id) => ART_PREFIX + id),
    db,
  )
  const arts: Record<string, string> = {}
  ids.forEach((id, i) => {
    const data = values[i]
    if (isImageDataUrl(data)) arts[id] = data
  })
  void pruneArts(new Set(ids))
  return { ...state, arts }
}

/** Replaces the saved decks and selection. Called by `stores/autosave`. */
export async function saveState(state: PersistedState): Promise<void> {
  // A plain JSON copy: IndexedDB can't store Vue's reactive proxies.
  await set(STATE_KEY, JSON.parse(JSON.stringify(state)), db)
}

/** Saves one image. Images never change once added, so each id is written once. */
export async function saveArt(id: string, dataUrl: string): Promise<void> {
  await set(ART_PREFIX + id, dataUrl, db)
}

/**
 * Deletes images no deck uses any more. Only runs at startup: during a session a deleted image
 * can still come back with undo.
 */
async function pruneArts(inUse: Set<string>): Promise<void> {
  try {
    const all = await keys<string>(db)
    const unused = all.filter(
      (key) => key.startsWith(ART_PREFIX) && !inUse.has(key.slice(ART_PREFIX.length)),
    )
    await Promise.all(unused.map((key) => del(key, db)))
  } catch {
    // Not critical: it will be tried again next time.
  }
}

/** Whether the browser has been asked already in this session. */
let persistRequested = false

/**
 * Asks the browser not to clear our data when space runs low. Installed apps usually get it
 * without a prompt. Called on every edit; only the first call of a session asks.
 */
export function requestPersistentStorage(): void {
  if (persistRequested) return
  persistRequested = true
  void navigator.storage?.persist?.().catch(() => false)
}
