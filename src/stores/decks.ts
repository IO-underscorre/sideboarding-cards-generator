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
  matchupIndex: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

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
  const matchupIndex = ref(0)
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
  const matchupPosition = computed(() =>
    clamp(matchupIndex.value, 0, Math.max(0, deck.value.matchups.length - 1)),
  )
  const matchup = computed<Matchup | null>(() => deck.value.matchups[matchupPosition.value] ?? null)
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
      matchupIndex: matchupPosition.value,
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
    matchupIndex.value = state.matchupIndex
    lastKey = ''
    canUndo.value = history.length > 0
  }

  /** Edits the current matchup and stamps its date. */
  function editMatchup(change: (m: Matchup) => void, key = ''): void {
    const m = matchup.value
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
    matchupIndex.value = 0
  }

  function selectMatchup(index: number): void {
    matchupIndex.value = clamp(index, 0, Math.max(0, deck.value.matchups.length - 1))
  }

  /** Previous / next card, wrapping around. */
  function step(direction: 1 | -1): void {
    const count = deck.value.matchups.length
    if (count < 2) return
    matchupIndex.value = (matchupPosition.value + direction + count) % count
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
      matchupIndex.value = 0
    })
  }

  /** Deletes the current deck and returns its name, for the "deleted" message. */
  function deleteDeck(): string {
    const removed = deck.value
    mutate(() => {
      decks.value = decks.value.filter((d) => d.id !== removed.id)
      if (!decks.value.length) decks.value.push(createDeck(t('deck.defaultName')))
      currentId.value = decks.value[0]?.id ?? ''
      matchupIndex.value = 0
    })
    return removed.name
  }

  // ---------- matchups ----------

  function addMatchup(): void {
    const d = deck.value
    mutate(() => {
      d.matchups.push(createMatchup())
      matchupIndex.value = d.matchups.length - 1
    })
  }

  function duplicateMatchup(): void {
    const d = deck.value
    const m = matchup.value
    const at = matchupPosition.value
    if (!m) return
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
      d.matchups.splice(at + 1, 0, copy)
      matchupIndex.value = at + 1
    })
  }

  function deleteMatchup(): void {
    const d = deck.value
    const at = matchupPosition.value
    if (!matchup.value) return
    mutate(() => {
      d.matchups.splice(at, 1)
      matchupIndex.value = Math.max(0, at - 1)
    })
  }

  /** Moves the current matchup one place earlier or later in the print order. */
  function moveMatchup(direction: 1 | -1): void {
    const d = deck.value
    const from = matchupPosition.value
    const to = from + direction
    const a = d.matchups[from]
    const b = d.matchups[to]
    if (!a || !b) return
    mutate(() => {
      d.matchups.splice(from, 1, b)
      d.matchups.splice(to, 1, a)
      matchupIndex.value = to
    })
  }

  function updateMatchup(field: 'name' | 'subtitle' | 'notes', value: string): void {
    const id = matchup.value?.id
    editMatchup((m) => {
      m[field] = value
    }, `matchup:${field}:${id}`)
  }

  function toggleColor(color: Color): void {
    editMatchup((m) => {
      const on = !m.colors.includes(color)
      m.colors = COLORS.filter((c) => (c === color ? on : m.colors.includes(c)))
    })
  }

  // ---------- cards in a plan ----------

  /** Adds (or with a negative `delta` removes) copies of a card, never more than the list has. */
  function changeCardQty(side: Side, name: string, delta: number): void {
    const m = matchup.value
    if (!m) return
    const pool = side === 'ins' ? pools.value.side : pools.value.main
    const current = qtyOf(m[side], name)
    const next = stepQty(current, delta, maxCopies(pool, name))
    if (next !== current) editMatchup((edited) => setQty(edited[side], name, next))
  }

  /**
   * Adds what was typed in the "other card" field ("Duress", "2 Duress"). A name that matches a
   * card in the list takes that card's spelling. Returns false if there was nothing to add.
   */
  function addCard(side: Side, input: string): boolean {
    const parsed = parseCardInput(input)
    if (!parsed) return false
    const known = [...pools.value.main, ...pools.value.side].find((c) =>
      sameCard(c.name, parsed.name),
    )
    changeCardQty(side, known?.name ?? parsed.name, parsed.qty)
    return true
  }

  // ---------- images ----------

  function setArtImage(dataUrl: string): void {
    const id = uid()
    registerArt(id, dataUrl)
    saveArt(id, dataUrl).catch(() => (saveStatus.value = 'error'))
    editMatchup((m) => {
      m.art = id
    })
  }

  function clearArt(): void {
    editMatchup((m) => {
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
        matchupIndex.value = 0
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
      matchupIndex.value = saved.matchupIndex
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
        matchupIndex: matchupPosition.value,
        isSample: isSample.value,
      })
      saveStatus.value = 'saved'
    } catch {
      saveStatus.value = 'error'
    }
  }

  watch(
    [decks, currentId, matchupIndex, isSample],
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
    matchupIndex,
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
