import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { maxCopies, parseCardInput, qtyOf, sameCard, setQty, stepQty } from '@/domain/cards'
import { deckPools } from '@/domain/decklist'
import {
  createDeck,
  createMatchup,
  createSampleDeck,
  setSampleNotes,
  type SampleNotes,
} from '@/domain/factory'
import { uid } from '@/domain/ids'
import { claimIds, idsIn } from '@/domain/normalize'
import { COLORS, LIMITS, type Color, type Deck, type Matchup, type Side } from '@/domain/types'
import { i18n, translate as t } from '@/i18n'
import { addArt, hasArt, restoreArts } from '@/services/arts'
import {
  loadState,
  requestPersistentStorage,
  type LoadedState,
  type PersistedState,
} from '@/services/storage'
import { createHistory } from './history'

/** Undo steps kept in memory. */
const HISTORY_LIMIT = 80
/** Edits to the same field less than this many ms apart are undone together (typing). */
const COALESCE_MS = 1500

/** Whether the last write to IndexedDB worked; shown under the deck selector. */
export type SaveStatus = 'saved' | 'error'

/** What undo goes back to: the decks, the selection, and whether they were the untouched sample. */
interface Snapshot {
  decks: Deck[]
  currentId: string
  matchupId: string
  isSample: boolean
}

/**
 * The decks, the selection and every edit to them. Call `load()` once before anything reads it.
 * Every edit goes through `mutate()`, so it can be undone; `stores/autosave` saves the result.
 */
export const useDecksStore = defineStore('decks', () => {
  // ---------- state ----------

  /** Empty until `load()`. */
  const decks = ref<Deck[]>([])
  /** The selected deck; an unknown id selects the first. */
  const currentId = ref('')
  /** The selected matchup of the current deck; '' or an unknown id selects the first. */
  const matchupId = ref('')
  /**
   * True until the first edit: the sample deck is shown but not yet "yours". Until then, the
   * first deck created or imported takes its place, and its notes follow the app's language.
   */
  const isSample = ref(true)
  /** Set by autosave, by image saves and by a `load()` that fails. */
  const saveStatus = ref<SaveStatus>('saved')
  /** True when there is an edit to undo; mirrors the history, which isn't reactive. */
  const canUndo = ref(false)
  /** Goes up with every edit and every undo, to tell whether anything changed since a moment. */
  const revision = ref(0)

  /** For saves that fail outside autosave: images, written as soon as they are added. */
  const onSaveError = () => {
    saveStatus.value = 'error'
  }

  // ---------- getters ----------

  /** The deck being edited. After `load()` there is always at least one. */
  const deck = computed<Deck>(() => {
    const found = decks.value.find((d) => d.id === currentId.value) ?? decks.value[0]
    if (!found) throw new Error('The deck store is empty: call load() first')
    return found
  })
  /** The selected matchup of the current deck, or null if the deck has none. */
  const matchup = computed<Matchup | null>(
    () =>
      deck.value.matchups.find((m) => m.id === matchupId.value) ?? deck.value.matchups[0] ?? null,
  )
  /** Index of the selected matchup in the current deck, 0 when there is none. */
  const matchupPosition = computed(() => {
    const id = matchup.value?.id
    return Math.max(
      0,
      deck.value.matchups.findIndex((m) => m.id === id),
    )
  })
  /** The current deck's list, parsed: the cards that can go out (main) and come in (side). */
  const pools = computed(() => deckPools(deck.value.list))
  /** Every card name in the current deck's list, once each: suggestions for the card fields. */
  const knownCardNames = computed(() => [
    ...new Set([...pools.value.main, ...pools.value.side].map((c) => c.name)),
  ])

  // ---------- history ----------

  /** Undo steps as JSON strings: compact, and safe from later edits to the live objects. */
  const history = createHistory<string>({ limit: HISTORY_LIMIT, coalesceMs: COALESCE_MS })

  /** The decks and the selection as they are now, for the history. */
  const snapshot = () =>
    JSON.stringify({
      decks: decks.value,
      currentId: currentId.value,
      matchupId: matchup.value?.id ?? '',
      isSample: isSample.value,
    } satisfies Snapshot)

  /**
   * Every edit goes through here so it can be undone. Edits with the same `key` (typing in one
   * field) made in quick succession share a single undo step.
   */
  function mutate(change: () => void, key = ''): void {
    history.record(snapshot, key)
    // Pin the selection to the card on show, so it follows that card when others move around it.
    matchupId.value = matchup.value?.id ?? ''
    change()
    isSample.value = false
    canUndo.value = history.size > 0
    revision.value++
    requestPersistentStorage()
  }

  /** Goes back to the decks and selection before the latest edit. */
  function undo(): void {
    const last = history.undo()
    canUndo.value = history.size > 0
    if (!last) return
    const state = JSON.parse(last) as Snapshot
    decks.value = state.decks
    currentId.value = state.currentId
    matchupId.value = state.matchupId
    isSample.value = state.isSample
    // The language may have changed since this step was recorded.
    translateSample()
    revision.value++
  }

  /**
   * Finds a matchup in any deck. Edits name their matchup instead of using the selected one: an
   * edit that finishes late (an image being resized) must not land on another card.
   */
  function locate(id: string): { deck: Deck; matchup: Matchup; index: number } | null {
    for (const d of decks.value) {
      const index = d.matchups.findIndex((m) => m.id === id)
      const m = d.matchups[index]
      if (m) return { deck: d, matchup: m, index }
    }
    return null
  }

  /** Edits a matchup and stamps its date. */
  function editMatchup(id: string, change: (m: Matchup) => void, key = ''): void {
    const m = locate(id)?.matchup
    if (!m) return
    mutate(() => {
      change(m)
      m.updatedAt = Date.now()
    }, key)
  }

  // ---------- selection (not undoable) ----------

  /** Shows a deck, on its first matchup. */
  function selectDeck(id: string): void {
    if (!decks.value.some((d) => d.id === id)) return
    currentId.value = id
    matchupId.value = ''
  }

  /** Shows one of the current deck's matchups; other ids are ignored. */
  function selectMatchup(id: string): void {
    if (deck.value.matchups.some((m) => m.id === id)) matchupId.value = id
  }

  /** Previous / next card, wrapping around. */
  function step(direction: 1 | -1): void {
    const list = deck.value.matchups
    if (list.length < 2) return
    const next = list[(matchupPosition.value + direction + list.length) % list.length]
    if (next) matchupId.value = next.id
  }

  // ---------- decks ----------

  /** Changes the current deck's name, border or list. Typing in one field is undone at once. */
  function updateDeck<K extends 'name' | 'border' | 'list'>(field: K, value: Deck[K]): void {
    const d = deck.value
    mutate(
      () => {
        d[field] = value
      },
      field === 'border' ? '' : `deck:${field}:${d.id}`,
    )
  }

  /** Adds an empty deck and selects it. An untouched sample deck makes room for it. */
  function createNewDeck(): void {
    mutate(() => {
      dropSample()
      const d = createDeck(t('deck.defaultName'))
      decks.value.push(d)
      currentId.value = d.id
      matchupId.value = ''
    })
  }

  /** Deletes the current deck and returns its name, for the "deleted" message. */
  function deleteDeck(): string {
    const removed = deck.value
    mutate(() => {
      decks.value = decks.value.filter((d) => d.id !== removed.id)
      if (!decks.value.length) decks.value.push(createDeck(t('deck.defaultName')))
      currentId.value = decks.value[0]?.id ?? ''
      matchupId.value = ''
    })
    return removed.name
  }

  // ---------- matchups ----------

  /** Adds an empty matchup at the end of the current deck and selects it. */
  function addMatchup(): void {
    const d = deck.value
    mutate(() => {
      const m = createMatchup()
      d.matchups.push(m)
      matchupId.value = m.id
    })
  }

  /** Inserts a copy right after the matchup and selects it. */
  function duplicateMatchup(id: string): void {
    const found = locate(id)
    if (!found) return
    const { deck: d, matchup: m, index } = found
    mutate(() => {
      const copy: Matchup = {
        ...(JSON.parse(JSON.stringify(m)) as Matchup),
        id: uid(),
        name: t('matchup.copyName', { name: m.name || t('matchup.copyFallback') }).slice(
          0,
          LIMITS.matchupName,
        ),
        updatedAt: Date.now(),
      }
      d.matchups.splice(index + 1, 0, copy)
      matchupId.value = copy.id
    })
  }

  /** Deletes the matchup; if it was selected, the one before it is selected instead. */
  function deleteMatchup(id: string): void {
    const found = locate(id)
    if (!found) return
    const { deck: d, index } = found
    const wasSelected = matchup.value?.id === id
    mutate(() => {
      d.matchups.splice(index, 1)
      if (wasSelected) matchupId.value = d.matchups[Math.max(0, index - 1)]?.id ?? ''
    })
  }

  /** Moves the matchup one place earlier or later in the print order. */
  function moveMatchup(id: string, direction: 1 | -1): void {
    const found = locate(id)
    if (!found) return
    const { deck: d, matchup: m, index } = found
    const other = d.matchups[index + direction]
    if (!other) return
    mutate(() => {
      d.matchups.splice(index, 1, other)
      d.matchups.splice(index + direction, 1, m)
    })
  }

  /** Changes a matchup's name, subtitle or notes. Typing in one field is undone at once. */
  function updateMatchup(id: string, field: 'name' | 'subtitle' | 'notes', value: string): void {
    editMatchup(
      id,
      (m) => {
        m[field] = value
      },
      `matchup:${field}:${id}`,
    )
  }

  /** Shows or hides a matchup's subtitle plate or notes on its card. */
  function showOnCard(id: string, part: 'subtitle' | 'notes', shown: boolean): void {
    editMatchup(id, (m) => {
      if (part === 'subtitle') m.showSubtitle = shown
      else m.showNotes = shown
    })
  }

  /** Adds or removes one of the opponent's colours, keeping WUBRG order. */
  function toggleColor(id: string, color: Color): void {
    editMatchup(id, (m) => {
      const on = !m.colors.includes(color)
      m.colors = COLORS.filter((c) => (c === color ? on : m.colors.includes(c)))
    })
  }

  // ---------- cards in a plan ----------

  /** Adds (or with a negative `delta` removes) copies of a card, never more than the list has. */
  function changeCardQty(id: string, side: Side, name: string, delta: number): void {
    const found = locate(id)
    if (!found) return
    const listed = deckPools(found.deck.list)
    const pool = side === 'ins' ? listed.side : listed.main
    const current = qtyOf(found.matchup[side], name)
    const next = stepQty(current, delta, maxCopies(pool, name))
    if (next !== current) editMatchup(id, (m) => setQty(m[side], name, next))
  }

  /**
   * Adds what was typed in the "other card" field ("Duress", "2 Duress"). A name that matches a
   * card in the list takes that card's spelling. Returns false if there was nothing to add.
   */
  function addCard(id: string, side: Side, input: string): boolean {
    const parsed = parseCardInput(input)
    const found = locate(id)
    if (!parsed || !found) return false
    const { main, side: sideboard } = deckPools(found.deck.list)
    const known = [...main, ...sideboard].find((c) => sameCard(c.name, parsed.name))
    changeCardQty(id, side, known?.name ?? parsed.name, parsed.qty)
    return true
  }

  // ---------- images ----------

  /** Gives a matchup a new image (a data URL from `fileToArt`), stored under a new art id. */
  function setArtImage(id: string, dataUrl: string): void {
    // The matchup may have been deleted while the image was being resized.
    if (!locate(id)) return
    const art = addArt(dataUrl)
    art.saved.catch(onSaveError)
    editMatchup(id, (m) => {
      m.art = art.id
    })
  }

  /** Removes a matchup's image. The image itself stays stored until the next start, for undo. */
  function clearArt(id: string): void {
    editMatchup(id, (m) => {
      m.art = ''
    })
  }

  // ---------- backup ----------

  /**
   * Adds imported decks and selects the last one. They never replace the player's decks, only an
   * untouched sample. Decks and matchups that clash with existing ids, as when the same backup is
   * imported twice, get new ones.
   */
  function importDecks(imported: Deck[], arts: Record<string, string>): void {
    mutate(() => {
      // An empty import would leave no deck at all.
      if (imported.length) dropSample()
      claimIds(imported, idsIn(decks.value))
      for (const d of imported) {
        for (const m of d.matchups) {
          const data = arts[m.art]
          if (m.art && data) {
            addArt(data, m.art).saved.catch(onSaveError)
          } else if (m.art && !hasArt(m.art)) {
            m.art = ''
          }
        }
        decks.value.push(d)
        currentId.value = d.id
        matchupId.value = ''
      }
    })
  }

  // ---------- sample deck ----------

  /** The sample's notes in the app's current language. */
  const sampleNotes = (): SampleNotes => ({
    murktide: t('sample.murktide'),
    hammer: t('sample.hammer'),
    livingEnd: t('sample.livingEnd'),
    amulet: t('sample.amulet'),
  })

  /**
   * Clears away the untouched sample, which is only there to show how the app works, to make
   * room for the player's own decks. Only inside `mutate()`, so that undo brings it back.
   */
  function dropSample(): void {
    if (isSample.value) decks.value = []
  }

  /**
   * Rewrites the untouched sample's notes in the current language. Not an edit, so not through
   * `mutate()`: nothing to undo, and the sample stays untouched. Autosave still saves it.
   */
  function translateSample(): void {
    if (!isSample.value) return
    const notes = sampleNotes()
    for (const d of decks.value) setSampleNotes(d, notes)
  }

  // A language chosen in Settings reaches the sample's notes too.
  watch(i18n.global.locale, translateSample)

  // ---------- persistence ----------

  /**
   * Fills the store with the saved decks or, on first launch, the sample deck. Call it once,
   * before anything reads the store.
   */
  async function load(): Promise<void> {
    let saved: LoadedState | null = null
    try {
      saved = await loadState()
    } catch {
      saveStatus.value = 'error'
    }
    if (!saved) {
      const sample = createSampleDeck(sampleNotes())
      decks.value = [sample]
      currentId.value = sample.id
      isSample.value = true
      return
    }
    const { decks: savedDecks, currentId: savedId } = saved
    restoreArts(saved.arts)
    decks.value = savedDecks
    currentId.value = savedDecks.some((d) => d.id === savedId) ? savedId : (savedDecks[0]?.id ?? '')
    matchupId.value = saved.matchupId
    isSample.value = saved.isSample
    // Saved in the language of the first launch, which may no longer be the browser's.
    translateSample()
  }

  /** What gets written to IndexedDB (see `startAutosave`). */
  const persisted = computed<PersistedState>(() => ({
    version: 2,
    decks: decks.value,
    currentId: currentId.value,
    matchupId: matchup.value?.id ?? '',
    isSample: isSample.value,
  }))

  return {
    decks,
    currentId,
    matchupId,
    isSample,
    saveStatus,
    canUndo,
    revision,
    deck,
    matchup,
    matchupPosition,
    pools,
    knownCardNames,
    undo,
    selectDeck,
    selectMatchup,
    step,
    updateDeck,
    createDeck: createNewDeck,
    deleteDeck,
    addMatchup,
    duplicateMatchup,
    deleteMatchup,
    moveMatchup,
    updateMatchup,
    showOnCard,
    toggleColor,
    changeCardQty,
    addCard,
    setArtImage,
    clearArt,
    importDecks,
    load,
    persisted,
  }
})
