import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { maxCopies, parseCardInput, qtyOf, sameCard, setQty, stepQty } from '@/domain/cards'
import { deckPools } from '@/domain/decklist'
import {
  createDeck,
  createMatchup,
  createSampleDeck,
  SAMPLE_KEYS,
  setSampleTexts,
  type SampleTexts,
} from '@/domain/factory'
import { uid } from '@/domain/ids'
import { claimIds, idsIn } from '@/domain/normalize'
import { cardAt, cardNumbers, cardSpans } from '@/domain/pairs'
import {
  COLORS,
  LIMITS,
  type Color,
  type Deck,
  type Matchup,
  type PairLayout,
  type Side,
} from '@/domain/types'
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

/**
 * Where the second face of a new two-faced card comes from (see `addSecondFace`): a copy of the
 * first face, an empty matchup, or another matchup of the same deck, by id.
 */
export type SecondFace = { kind: 'copy' } | { kind: 'empty' } | { kind: 'existing'; id: string }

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
  /** The printed cards of the current deck, in print order: which matchups share one. */
  const cards = computed(() => cardSpans(deck.value.matchups))
  /** The card number of every matchup of the current deck, by index; faces share theirs. */
  const numbers = computed(() => cardNumbers(deck.value.matchups))
  /** The card that holds the selected matchup, or null if the deck has none. */
  const card = computed(() =>
    matchup.value ? (cardAt(deck.value.matchups, matchupPosition.value) ?? null) : null,
  )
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

  /** A deep copy of a matchup with a new id, stamped now. */
  const cloneMatchup = (m: Matchup): Matchup => ({
    ...(JSON.parse(JSON.stringify(m)) as Matchup),
    id: uid(),
    updatedAt: Date.now(),
  })

  /**
   * Inserts a copy of the matchup's card right after it and selects the copy of the matchup. A
   * two-faced card is copied whole, both faces, as it is printed.
   */
  function duplicateMatchup(id: string): void {
    const found = locate(id)
    if (!found) return
    const { deck: d, index } = found
    const span = cardAt(d.matchups, index)
    if (!span) return
    mutate(() => {
      const faces = d.matchups.slice(span.start, span.start + span.size)
      const copies = faces.map((m) => ({
        ...cloneMatchup(m),
        name: t('matchup.copyName', { name: m.name || t('matchup.copyFallback') }).slice(
          0,
          LIMITS.matchupName,
        ),
      }))
      d.matchups.splice(span.start + span.size, 0, ...copies)
      matchupId.value = copies[index - span.start]?.id ?? ''
    })
  }

  /**
   * Deletes the matchup; if it was selected, the one before it is selected instead. The other
   * face of a two-faced card becomes a single card.
   */
  function deleteMatchup(id: string): void {
    const found = locate(id)
    if (!found) return
    const { deck: d, index } = found
    const span = cardAt(d.matchups, index)
    const wasSelected = matchup.value?.id === id
    mutate(() => {
      const first = span && span.size === 2 ? d.matchups[span.start] : undefined
      if (first) first.pair = null
      d.matchups.splice(index, 1)
      if (wasSelected) matchupId.value = d.matchups[Math.max(0, index - 1)]?.id ?? ''
    })
  }

  /**
   * Moves the matchup's card one card earlier or later in the print order: a two-faced card
   * moves whole, and steps over a two-faced neighbour whole.
   */
  function moveMatchup(id: string, direction: 1 | -1): void {
    const found = locate(id)
    if (!found) return
    const { deck: d, index } = found
    const span = cardAt(d.matchups, index)
    if (!span) return
    const other = cardAt(d.matchups, direction === 1 ? span.start + span.size : span.start - 1)
    if (!other) return
    mutate(() => {
      const faces = d.matchups.splice(span.start, span.size)
      // Once the card is taken out, a later neighbour sits span.size places earlier.
      const at = direction === 1 ? other.start - span.size + other.size : other.start
      d.matchups.splice(at, 0, ...faces)
    })
  }

  // ---------- two-faced cards ----------

  /**
   * The faces of the two-faced card that holds the matchup, first face first, or null if the
   * matchup is on a single card or doesn't exist.
   */
  function facesOf(id: string): [Matchup, Matchup] | null {
    const found = locate(id)
    if (!found) return null
    const span = cardAt(found.deck.matchups, found.index)
    const first = found.deck.matchups[span?.start ?? -1]
    const second = found.deck.matchups[(span?.start ?? -1) + 1]
    return span?.size === 2 && first && second ? [first, second] : null
  }

  /**
   * Turns the matchup's single card into a two-faced one, laid out as `layout`, and selects the
   * new second face. The second face is a copy of the matchup (same name: the subtitle tells
   * them apart, as with "on the play" and "on the draw"), an empty matchup, or another single
   * matchup of the same deck, which moves right after it. Does nothing on a two-faced card.
   */
  function addSecondFace(id: string, layout: PairLayout, from: SecondFace): void {
    const found = locate(id)
    if (!found) return
    const { deck: d, matchup: m, index } = found
    if (cardAt(d.matchups, index)?.size !== 1) return
    const existing = from.kind === 'existing' ? locate(from.id) : null
    if (from.kind === 'existing') {
      const valid =
        existing &&
        existing.deck === d &&
        existing.matchup !== m &&
        cardAt(d.matchups, existing.index)?.size === 1
      if (!valid) return
    }
    mutate(() => {
      let face: Matchup
      if (existing) {
        d.matchups.splice(existing.index, 1)
        face = existing.matchup
      } else {
        face = from.kind === 'copy' ? cloneMatchup(m) : createMatchup()
      }
      d.matchups.splice(d.matchups.indexOf(m) + 1, 0, face)
      m.pair = layout
      face.pair = null
      m.updatedAt = face.updatedAt = Date.now()
      matchupId.value = face.id
    })
  }

  /** Lays out the matchup's two-faced card another way: split or double-faced. */
  function setPairLayout(id: string, layout: PairLayout): void {
    const faces = facesOf(id)
    if (!faces || faces[0].pair === layout) return
    mutate(() => {
      faces[0].pair = layout
      faces[0].updatedAt = faces[1].updatedAt = Date.now()
    })
  }

  /** Swaps the two faces of the matchup's card: the back becomes the front, or right becomes left. */
  function swapFaces(id: string): void {
    const faces = facesOf(id)
    const found = locate(id)
    if (!faces || !found) return
    const [first, second] = faces
    mutate(() => {
      const start = found.deck.matchups.indexOf(first)
      found.deck.matchups.splice(start, 2, second, first)
      second.pair = first.pair
      first.pair = null
      first.updatedAt = second.updatedAt = Date.now()
    })
  }

  /** Splits the matchup's two-faced card into two single cards, in the same order. */
  function separateFaces(id: string): void {
    const faces = facesOf(id)
    if (!faces) return
    mutate(() => {
      faces[0].pair = null
      faces[0].updatedAt = faces[1].updatedAt = Date.now()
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

  /** The sample's subtitles and notes in the app's current language. */
  const sampleTexts = (): SampleTexts =>
    Object.fromEntries(
      SAMPLE_KEYS.map((k) => [
        k,
        { subtitle: t(`sample.${k}.subtitle`), notes: t(`sample.${k}.notes`) },
      ]),
    ) as SampleTexts

  /**
   * Clears away the untouched sample, which is only there to show how the app works, to make
   * room for the player's own decks. Only inside `mutate()`, so that undo brings it back.
   */
  function dropSample(): void {
    if (isSample.value) decks.value = []
  }

  /**
   * Rewrites the untouched sample's subtitles and notes in the current language. Not an edit, so not through
   * `mutate()`: nothing to undo, and the sample stays untouched. Autosave still saves it.
   */
  function translateSample(): void {
    if (!isSample.value) return
    const texts = sampleTexts()
    for (const d of decks.value) setSampleTexts(d, texts)
  }

  /**
   * Puts the current sample in place of an untouched one saved by an earlier version of the site,
   * with other matchups: untouched, it holds nothing of the player's.
   */
  function renewSample(): void {
    const sample = createSampleDeck(sampleTexts())
    const cards = (d?: Deck) => d?.matchups.map((m) => `${m.name}:${m.pair}`).join('|')
    if (decks.value.length === 1 && cards(decks.value[0]) === cards(sample)) return
    decks.value = [sample]
    currentId.value = sample.id
    matchupId.value = ''
  }

  // A language chosen in Settings reaches the sample's texts too.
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
      const sample = createSampleDeck(sampleTexts())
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
    if (saved.isSample) renewSample()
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
    cards,
    numbers,
    card,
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
    addSecondFace,
    setPairLayout,
    swapFaces,
    separateFaces,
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
