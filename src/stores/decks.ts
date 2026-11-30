import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { maxCopies, parseCardInput, qtyOf, sameCard, setQty, stepQty } from '@/domain/cards'
import { deckPools } from '@/domain/decklist'
import { createDeck, createMatchup, createSampleDeck } from '@/domain/factory'
import { uid } from '@/domain/ids'
import { COLORS, LIMITS, type Color, type Deck, type Matchup, type Side } from '@/domain/types'
import { translate as t } from '@/i18n'
import { hasArt, registerArt } from '@/render/art'
import { loadState, requestPersistentStorage, saveArt, saveState } from '@/services/storage'

/** Undo steps kept in memory. */
const HISTORY_LIMIT = 80
/** Keystrokes in the same field within this window are undone together. */
const COALESCE_MS = 1500
/** Autosave waits for a pause this long. */
const SAVE_DELAY_MS = 400

export type SaveStatus = 'saved' | 'error'

interface Snapshot {
  decks: Deck[]
  currentId: string
  matchupId: string
}

export const useDecksStore = defineStore('decks', () => {
  // ---------- state ----------

  const sample = createSampleDeck({
    murktide: t('sample.murktide'),
    hammer: t('sample.hammer'),
    livingEnd: t('sample.livingEnd'),
    amulet: t('sample.amulet'),
  })
  const decks = ref<Deck[]>([sample])
  const currentId = ref(sample.id)
  /** The selected matchup of the current deck; '' or an unknown id selects the first. */
  const matchupId = ref('')
  /** True until the first edit: the sample deck is shown but not yet "yours". */
  const isSample = ref(true)
  const saveStatus = ref<SaveStatus>('saved')
  const canUndo = ref(false)

  // ---------- getters ----------

  /** The deck being edited. There is always at least one. */
  const deck = computed<Deck>(() => {
    const found = decks.value.find((d) => d.id === currentId.value) ?? decks.value[0]
    if (!found) throw new Error('The store must always hold a deck')
    return found
  })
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
  const pools = computed(() => deckPools(deck.value.list))
  const knownCardNames = computed(() => [
    ...new Set([...pools.value.main, ...pools.value.side].map((c) => c.name)),
  ])

  // ---------- history ----------

  const history: string[] = []
  let lastKey = ''
  let lastTime = 0

  const snapshot = () =>
    JSON.stringify({
      decks: decks.value,
      currentId: currentId.value,
      matchupId: matchup.value?.id ?? '',
    } satisfies Snapshot)

  /**
   * Every edit goes through here so it can be undone. Edits with the same `key` (typing in one
   * field) made in quick succession share a single undo step.
   */
  function mutate(change: () => void, key = ''): void {
    const now = Date.now()
    if (!key || key !== lastKey || now - lastTime > COALESCE_MS) {
      history.push(snapshot())
      if (history.length > HISTORY_LIMIT) history.shift()
    }
    lastKey = key
    lastTime = now
    // Pin the selection to the card on show, so it follows that card when others move around it.
    matchupId.value = matchup.value?.id ?? ''
    change()
    isSample.value = false
    canUndo.value = history.length > 0
    requestPersistentStorage()
  }

  function undo(): void {
    const last = history.pop()
    if (!last) return
    const state = JSON.parse(last) as Snapshot
    decks.value = state.decks
    currentId.value = state.currentId
    matchupId.value = state.matchupId
    lastKey = ''
    canUndo.value = history.length > 0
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

  function selectDeck(id: string): void {
    if (!decks.value.some((d) => d.id === id)) return
    currentId.value = id
    matchupId.value = ''
  }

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

  function updateDeck<K extends 'name' | 'border' | 'list'>(field: K, value: Deck[K]): void {
    const d = deck.value
    mutate(
      () => {
        d[field] = value
      },
      field === 'border' ? '' : `deck:${field}:${d.id}`,
    )
  }

  function createNewDeck(): void {
    mutate(() => {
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

  function updateMatchup(id: string, field: 'name' | 'subtitle' | 'notes', value: string): void {
    editMatchup(
      id,
      (m) => {
        m[field] = value
      },
      `matchup:${field}:${id}`,
    )
  }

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

  function setArtImage(id: string, dataUrl: string): void {
    // The matchup may have been deleted while the image was being resized.
    if (!locate(id)) return
    const artId = uid()
    registerArt(artId, dataUrl)
    saveArt(artId, dataUrl).catch(() => (saveStatus.value = 'error'))
    editMatchup(id, (m) => {
      m.art = artId
    })
  }

  function clearArt(id: string): void {
    editMatchup(id, (m) => {
      m.art = ''
    })
  }

  // ---------- backup ----------

  /** Adds imported decks (never replaces existing ones) and selects the last one. */
  function importDecks(imported: Deck[], arts: Record<string, string>): void {
    mutate(() => {
      for (const d of imported) {
        if (decks.value.some((existing) => existing.id === d.id)) d.id = uid()
        for (const m of d.matchups) {
          const data = arts[m.art]
          if (m.art && data) {
            registerArt(m.art, data)
            saveArt(m.art, data).catch(() => (saveStatus.value = 'error'))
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

  // ---------- persistence ----------

  async function load(): Promise<void> {
    try {
      const saved = await loadState()
      if (!saved) return
      for (const [id, data] of Object.entries(saved.arts)) registerArt(id, data)
      decks.value = saved.decks
      currentId.value = saved.decks.some((d) => d.id === saved.currentId)
        ? saved.currentId
        : (saved.decks[0]?.id ?? '')
      matchupId.value = saved.matchupId
      isSample.value = saved.isSample
    } catch {
      saveStatus.value = 'error'
    }
  }

  let saveTimer: ReturnType<typeof setTimeout> | undefined

  async function flush(): Promise<void> {
    clearTimeout(saveTimer)
    saveTimer = undefined
    try {
      await saveState({
        version: 2,
        decks: decks.value,
        currentId: currentId.value,
        matchupId: matchup.value?.id ?? '',
        isSample: isSample.value,
      })
      saveStatus.value = 'saved'
    } catch {
      saveStatus.value = 'error'
    }
  }

  watch(
    [decks, currentId, matchupId, isSample],
    () => {
      clearTimeout(saveTimer)
      saveTimer = setTimeout(() => void flush(), SAVE_DELAY_MS)
    },
    { deep: true },
  )

  // Don't lose the last keystrokes when the tab is closed or the app is sent to the background.
  const flushPending = () => {
    if (saveTimer !== undefined) void flush()
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flushPending)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushPending()
    })
  }

  return {
    decks,
    currentId,
    matchupId,
    isSample,
    saveStatus,
    canUndo,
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
    toggleColor,
    changeCardQty,
    addCard,
    setArtImage,
    clearArt,
    importDecks,
    load,
    /** Writes pending changes right away, e.g. before reloading for an update. */
    saveNow: flush,
  }
})
