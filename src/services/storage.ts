import { createStore, del, get, getMany, keys, set } from 'idb-keyval'
import { collectArtIds, isImageDataUrl } from '@/domain/backup'
import { normalizeDeck } from '@/domain/normalize'
import type { Deck } from '@/domain/types'

/**
 * Everything is kept in one IndexedDB object store:
 *   'state'      → the decks and the current selection (PersistedState)
 *   'art:<id>'   → one image as a data URL
 * Images are stored apart so that saving after each keystroke doesn't rewrite them.
 */
const db = createStore('sideboard-cards', 'kv')
const STATE_KEY = 'state'
const ART_PREFIX = 'art:'
/** Where the original single-file app kept everything. */
const LEGACY_KEY = 'sbcards.v1'

export interface PersistedState {
  version: 2
  decks: Deck[]
  currentId: string
  matchupIndex: number
  isSample: boolean
}

export interface LoadedState extends PersistedState {
  arts: Record<string, string>
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

function fromRaw(raw: Record<string, unknown>): PersistedState | null {
  const decks = Array.isArray(raw.decks) ? raw.decks.map(normalizeDeck) : []
  if (!decks.length) return null
  return {
    version: 2,
    decks,
    currentId: typeof raw.currentId === 'string' ? raw.currentId : '',
    matchupIndex: Number(raw.matchupIndex) || 0,
    isSample: raw.isSample === true,
  }
}

/** Reads the state written by the original app, if this browser has it. */
function readLegacy(): LoadedState | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? 'null')
    if (!isRecord(raw)) return null
    const state = fromRaw({
      decks: raw.decks,
      currentId: raw.cur,
      matchupIndex: raw.mi,
      isSample: raw.sample,
    })
    if (!state) return null
    const arts: Record<string, string> = {}
    if (isRecord(raw.arts)) {
      for (const [id, data] of Object.entries(raw.arts)) if (isImageDataUrl(data)) arts[id] = data
    }
    return { ...state, arts }
  } catch {
    return null
  }
}

/**
 * Loads the saved decks and the images they use. On first run in a browser that has data from
 * the original app, migrates it (the old copy is left untouched). Returns null when there is
 * nothing saved yet.
 */
export async function loadState(): Promise<LoadedState | null> {
  const raw: unknown = await get(STATE_KEY, db)
  if (isRecord(raw)) {
    const state = fromRaw(raw)
    if (state) {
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
  }

  const legacy = readLegacy()
  if (legacy) {
    const { arts, ...state } = legacy
    await Promise.all(Object.entries(arts).map(([id, data]) => saveArt(id, data)))
    await saveState(state)
    return legacy
  }
  return null
}

export async function saveState(state: PersistedState): Promise<void> {
  // A plain JSON copy: IndexedDB can't store Vue's reactive proxies.
  await set(STATE_KEY, JSON.parse(JSON.stringify(state)), db)
}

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

let persistRequested = false

/**
 * Asks the browser not to clear our data when space runs low. Installed apps usually get it
 * without a prompt. Called once, on the first real edit.
 */
export function requestPersistentStorage(): void {
  if (persistRequested) return
  persistRequested = true
  void navigator.storage?.persist?.().catch(() => false)
}
