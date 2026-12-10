import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createDeck, createMatchup, createSampleDeck } from '@/domain/factory'
import { LIMITS, type Deck, type Matchup } from '@/domain/types'
import { i18n } from '@/i18n'
import en from '@/i18n/locales/en'
import italian from '@/i18n/locales/it'
import { getArt, hasArt } from '@/services/arts'
import { loadState, saveArt, type LoadedState } from '@/services/storage'
import { useDecksStore } from '../decks'

vi.mock('@/services/storage', () => ({
  loadState: vi.fn(),
  saveArt: vi.fn(),
  requestPersistentStorage: vi.fn(),
}))

const PNG = 'data:image/png;base64,AAAA'

const LIST = `4 Lightning Bolt
4 Mountain

Sideboard
3 Path to Exile
2 Rest in Peace`

function deckWith(name: string, matchups: string[]): Deck {
  const deck = createDeck(name)
  deck.list = LIST
  deck.matchups = matchups.map((opponent) => createMatchup({ name: opponent }))
  return deck
}

/** A loaded store holding `decks`, or the sample deck when `decks` is null. */
async function storeWith(decks: Deck[] | null, saved: Partial<LoadedState> = {}) {
  vi.mocked(loadState).mockResolvedValue(
    decks && {
      version: 2,
      decks,
      currentId: decks[0]?.id ?? '',
      matchupId: '',
      isSample: false,
      arts: {},
      ...saved,
    },
  )
  const store = useDecksStore()
  await store.load()
  return store
}

type DecksStore = ReturnType<typeof useDecksStore>

const names = (deck: Deck) => deck.matchups.map((m) => m.name)

/** The matchup called `name` in the current deck. */
function named(store: DecksStore, name: string): Matchup {
  const m = store.deck.matchups.find((candidate) => candidate.name === name)
  if (!m) throw new Error(`No matchup "${name}" in ${store.deck.name}`)
  return m
}

/** The id of the selected matchup. */
function selectedId(store: DecksStore): string {
  if (!store.matchup) throw new Error('No matchup selected')
  return store.matchup.id
}

const copyOf = (deck: Deck): Deck => JSON.parse(JSON.stringify(deck)) as Deck

beforeEach(() => {
  setActivePinia(createPinia())
  vi.mocked(saveArt).mockResolvedValue()
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

describe('loading', () => {
  it('starts with the sample deck when nothing is saved', async () => {
    const store = await storeWith(null)
    expect(store.isSample).toBe(true)
    expect(store.decks).toHaveLength(1)
    expect(store.deck.name).toBe('Boros Burn')
    expect(store.matchup?.name).toBe('Izzet Prowess')
    expect(store.canUndo).toBe(false)
  })

  it('starts with the sample deck, and reports it, when the saved data cannot be read', async () => {
    vi.mocked(loadState).mockRejectedValue(new Error('IndexedDB unavailable'))
    const store = useDecksStore()
    await store.load()
    expect(store.deck.name).toBe('Boros Burn')
    expect(store.saveStatus).toBe('error')
  })

  it('restores the saved decks, selection and images', async () => {
    const burn = deckWith('Burn', ['Tron', 'Jund'])
    const tron = deckWith('Tron', ['Burn'])
    const elves = createMatchup({ name: 'Elves', art: 'saved00001' })
    tron.matchups.push(elves)
    const store = await storeWith([burn, tron], {
      currentId: tron.id,
      matchupId: elves.id,
      arts: { saved00001: PNG },
    })
    expect(store.deck.name).toBe('Tron')
    expect(store.matchup?.name).toBe('Elves')
    expect(store.matchupPosition).toBe(1)
    expect(getArt('saved00001')).toBe(PNG)
  })

  it('falls back to the first deck and matchup when the saved selection is gone', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])], {
      currentId: 'gone000001',
      matchupId: 'gone000002',
    })
    expect(store.deck.name).toBe('Burn')
    expect(store.matchup?.name).toBe('Tron')
  })
})

describe('undo', () => {
  it('undoes quick typing in one field as a single step', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    for (const name of ['B', 'Bo', 'Bor', 'Boros']) {
      store.updateDeck('name', name)
      vi.advanceTimersByTime(300)
    }
    store.undo()
    expect(store.deck.name).toBe('Burn')
    expect(store.canUndo).toBe(false)
  })

  it('keeps a separate step after a pause in typing', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    store.updateDeck('name', 'Boros')
    vi.advanceTimersByTime(2000)
    store.updateDeck('name', 'Boros Burn')
    store.undo()
    expect(store.deck.name).toBe('Boros')
  })

  it('restores the selection along with the decks', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    store.addMatchup()
    expect(store.matchupPosition).toBe(2)
    store.undo()
    expect(names(store.deck)).toEqual(['Tron', 'Jund'])
    expect(store.matchup?.name).toBe('Tron')
  })

  it('counts edits and undos, but not selection changes', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const start = store.revision
    store.step(1)
    store.selectDeck(store.deck.id)
    expect(store.revision).toBe(start)
    store.updateDeck('name', 'Boros')
    expect(store.revision).toBe(start + 1)
    store.undo()
    expect(store.revision).toBe(start + 2)
    store.undo()
    expect(store.revision).toBe(start + 2)
  })

  it('makes the sample deck yours on the first edit', async () => {
    const store = await storeWith(null)
    store.updateDeck('border', 'white')
    expect(store.isSample).toBe(false)
  })
})

describe('sample deck', () => {
  const deckNames = (store: DecksStore) => store.decks.map((d) => d.name)
  const firstNote = (store: DecksStore) => store.deck.matchups[0]?.notes

  /** Switches the app to Italian, as Settings does, and lets the store's watchers run. */
  async function speakItalian(): Promise<void> {
    i18n.global.setLocaleMessage('it', italian)
    i18n.global.locale.value = 'it'
    await nextTick()
  }

  afterEach(() => {
    i18n.global.locale.value = 'en'
  })

  it('makes room for the first new deck while untouched', async () => {
    const store = await storeWith(null)
    store.createDeck()
    expect(deckNames(store)).toEqual(['New deck'])
    expect(store.isSample).toBe(false)
  })

  it('makes room for imported decks while untouched', async () => {
    const store = await storeWith(null)
    store.importDecks([deckWith('Tron', ['Burn'])], {})
    expect(deckNames(store)).toEqual(['Tron'])
  })

  it('stays once it is yours: new decks go next to it', async () => {
    const store = await storeWith(null)
    store.updateDeck('border', 'white')
    store.createDeck()
    expect(deckNames(store)).toEqual(['Boros Burn', 'New deck'])
  })

  it('comes back untouched on undo, still ready to make room', async () => {
    const store = await storeWith(null)
    store.createDeck()
    store.undo()
    expect(deckNames(store)).toEqual(['Boros Burn'])
    expect(store.isSample).toBe(true)
    store.createDeck()
    expect(deckNames(store)).toEqual(['New deck'])
  })

  it('follows the app’s language while untouched', async () => {
    const store = await storeWith(null)
    expect(firstNote(store)).toBe(en.sample.prowess.notes)
    await speakItalian()
    expect(firstNote(store)).toBe(italian.sample.prowess.notes)
    expect(store.isSample).toBe(true)
    expect(store.canUndo).toBe(false)
  })

  it('keeps its notes once it is yours', async () => {
    const store = await storeWith(null)
    store.updateDeck('border', 'white')
    await speakItalian()
    expect(firstNote(store)).toBe(en.sample.prowess.notes)
  })

  it('comes back from undo in the language now in use', async () => {
    const store = await storeWith(null)
    store.createDeck()
    await speakItalian()
    store.undo()
    expect(firstNote(store)).toBe(italian.sample.prowess.notes)
  })

  it('is loaded in the language now in use, though saved in another', async () => {
    await speakItalian()
    const sample = createSampleDeck({ ...en.sample })
    const store = await storeWith([sample], { isSample: true })
    expect(firstNote(store)).toBe(italian.sample.prowess.notes)
    expect(store.deck.matchups[1]?.subtitle).toBe(italian.sample.energyPlay.subtitle)
  })

  it('takes the place of an untouched sample saved by an earlier version', async () => {
    const old = createDeck('Boros Burn')
    old.matchups = [createMatchup({ name: 'Izzet Murktide' }), createMatchup({ name: 'Tron' })]
    const store = await storeWith([old], { isSample: true })
    expect(store.isSample).toBe(true)
    expect(store.deck.id).not.toBe(old.id)
    expect(names(store.deck)).toEqual([
      'Izzet Prowess',
      'Boros Energy',
      'Boros Energy',
      'Eldrazi Bloodchief',
      'Affinity',
      'Living End',
      'Amulet Titan',
    ])
  })

  it('keeps a saved sample of this version as it was, with the matchup on show', async () => {
    const sample = createSampleDeck({ ...en.sample })
    const third = sample.matchups[2]?.id ?? ''
    const store = await storeWith([sample], { isSample: true, matchupId: third })
    expect(store.deck.id).toBe(sample.id)
    expect(store.matchup?.id).toBe(third)
  })
})

describe('matchups', () => {
  it('inserts a copy after the original and selects it', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const tron = named(store, 'Tron')
    store.duplicateMatchup(tron.id)
    expect(names(store.deck)).toEqual(['Tron', 'Tron (copy)', 'Jund'])
    expect(store.matchup?.name).toBe('Tron (copy)')
    expect(store.matchup?.id).not.toBe(tron.id)
  })

  it('selects the previous matchup after deleting the selected one', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund', 'Elves'])])
    store.selectMatchup(named(store, 'Elves').id)
    store.deleteMatchup(named(store, 'Elves').id)
    expect(store.matchup?.name).toBe('Jund')
    // The first one has nothing before it: the new first is selected.
    store.selectMatchup(named(store, 'Tron').id)
    store.deleteMatchup(named(store, 'Tron').id)
    expect(store.matchup?.name).toBe('Jund')
  })

  it('keeps the selection when another matchup is deleted', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    store.selectMatchup(named(store, 'Jund').id)
    store.deleteMatchup(named(store, 'Tron').id)
    expect(store.matchup?.name).toBe('Jund')
  })

  it('moves a matchup in the print order and keeps it selected', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund', 'Elves'])])
    store.moveMatchup(named(store, 'Tron').id, 1)
    expect(names(store.deck)).toEqual(['Jund', 'Tron', 'Elves'])
    expect(store.matchup?.name).toBe('Tron')
    expect(store.matchupPosition).toBe(1)
  })

  it('does nothing when moving past either end', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    store.moveMatchup(named(store, 'Tron').id, -1)
    store.moveMatchup(named(store, 'Jund').id, 1)
    expect(names(store.deck)).toEqual(['Tron', 'Jund'])
    expect(store.canUndo).toBe(false)
  })

  it('steps through the cards, wrapping around', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund', 'Elves'])])
    store.step(-1)
    expect(store.matchup?.name).toBe('Elves')
    store.step(1)
    expect(store.matchup?.name).toBe('Tron')
  })

  it('edits the matchup it is given, not the selected one', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const tron = named(store, 'Tron')
    const jund = named(store, 'Jund')
    store.selectMatchup(jund.id)
    store.updateMatchup(tron.id, 'notes', 'Bolt the Wurmcoil')
    store.setArtImage(tron.id, PNG)
    expect(tron.notes).toBe('Bolt the Wurmcoil')
    expect(getArt(tron.art)).toBe(PNG)
    expect(jund).toMatchObject({ notes: '', art: '' })
  })

  it('takes the subtitle or the notes off a card, and puts them back with undo', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    const tron = named(store, 'Tron')
    store.updateMatchup(tron.id, 'notes', 'Bolt the Wurmcoil')
    store.showOnCard(tron.id, 'notes', false)
    store.showOnCard(tron.id, 'subtitle', false)
    expect(tron).toMatchObject({
      showNotes: false,
      showSubtitle: false,
      notes: 'Bolt the Wurmcoil',
    })
    store.undo()
    expect(named(store, 'Tron')).toMatchObject({ showNotes: false, showSubtitle: true })
  })

  it('drops an image whose matchup was deleted while it was being prepared', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const id = named(store, 'Tron').id
    store.deleteMatchup(id)
    store.setArtImage(id, PNG)
    expect(saveArt).not.toHaveBeenCalled()
  })

  it('reports an image that could not be saved', async () => {
    vi.mocked(saveArt).mockRejectedValue(new Error('Quota exceeded'))
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    store.setArtImage(selectedId(store), PNG)
    await vi.waitFor(() => expect(store.saveStatus).toBe('error'))
  })
})

describe('two-faced cards', () => {
  /** The deck's matchups as "name:pair", e.g. "Tron:dfc", "Jund". */
  const cards = (deck: Deck) => deck.matchups.map((m) => (m.pair ? `${m.name}:${m.pair}` : m.name))

  /** A store whose deck is `matchups`, with Tron and Jund joined as a double-faced card. */
  async function withPair(matchups = ['Tron', 'Jund', 'Elves']) {
    const store = await storeWith([deckWith('Burn', matchups)])
    store.addSecondFace(named(store, 'Tron').id, 'dfc', {
      kind: 'existing',
      id: named(store, 'Jund').id,
    })
    return store
  }

  it('adds a copy as the second face, with the same name, and selects it', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const tron = named(store, 'Tron')
    store.changeCardQty(tron.id, 'ins', 'Path to Exile', 2)
    store.addSecondFace(tron.id, 'dfc', { kind: 'copy' })
    expect(cards(store.deck)).toEqual(['Tron:dfc', 'Tron', 'Jund'])
    expect(store.matchup?.id).not.toBe(tron.id)
    expect(store.matchup?.ins).toEqual([{ name: 'Path to Exile', qty: 2 }])
    // A copy, not the same lists.
    store.changeCardQty(selectedId(store), 'ins', 'Path to Exile', 1)
    expect(named(store, 'Tron').ins).toEqual([{ name: 'Path to Exile', qty: 2 }])
  })

  it('adds an empty second face', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    store.addSecondFace(named(store, 'Jund').id, 'split', { kind: 'empty' })
    expect(cards(store.deck)).toEqual(['Tron', 'Jund:split', ''])
    expect(store.matchup?.name).toBe('')
  })

  it('moves an existing matchup next to the first face', async () => {
    const store = await withPair(['Elves', 'Jund', 'Tron'])
    expect(cards(store.deck)).toEqual(['Elves', 'Tron:dfc', 'Jund'])
    expect(store.matchup?.name).toBe('Jund')
  })

  it('refuses a second face for a card that already has two, or from another pair', async () => {
    const store = await withPair()
    store.addSecondFace(named(store, 'Jund').id, 'split', { kind: 'copy' })
    store.addSecondFace(named(store, 'Elves').id, 'split', {
      kind: 'existing',
      id: named(store, 'Tron').id,
    })
    store.addSecondFace(named(store, 'Elves').id, 'split', {
      kind: 'existing',
      id: named(store, 'Elves').id,
    })
    expect(cards(store.deck)).toEqual(['Tron:dfc', 'Jund', 'Elves'])
  })

  it('refuses a matchup of another deck as the second face', async () => {
    const other = deckWith('Jund', ['Burn'])
    const store = await storeWith([deckWith('Burn', ['Tron']), other])
    const burn = other.matchups[0]?.id ?? ''
    store.addSecondFace(named(store, 'Tron').id, 'dfc', { kind: 'existing', id: burn })
    expect(cards(store.deck)).toEqual(['Tron'])
    expect(store.canUndo).toBe(false)
  })

  it('changes the layout, swaps the faces and separates them, from either face', async () => {
    const store = await withPair()
    store.setPairLayout(named(store, 'Jund').id, 'split')
    expect(cards(store.deck)).toEqual(['Tron:split', 'Jund', 'Elves'])
    store.swapFaces(named(store, 'Tron').id)
    expect(cards(store.deck)).toEqual(['Jund:split', 'Tron', 'Elves'])
    store.separateFaces(named(store, 'Tron').id)
    expect(cards(store.deck)).toEqual(['Jund', 'Tron', 'Elves'])
  })

  it('does nothing to a single card', async () => {
    const store = await withPair()
    const elves = named(store, 'Elves').id
    const before = store.revision
    store.setPairLayout(elves, 'split')
    store.swapFaces(elves)
    store.separateFaces(elves)
    expect(store.revision).toBe(before)
  })

  it('leaves the other face as a single card when one is deleted', async () => {
    const second = await withPair()
    second.deleteMatchup(named(second, 'Jund').id)
    expect(cards(second.deck)).toEqual(['Tron', 'Elves'])

    const first = await withPair()
    first.deleteMatchup(named(first, 'Tron').id)
    expect(cards(first.deck)).toEqual(['Jund', 'Elves'])
  })

  it('moves a two-faced card whole, and over a two-faced neighbour whole', async () => {
    const store = await withPair(['Tron', 'Jund', 'Elves', 'Affinity'])
    store.moveMatchup(named(store, 'Jund').id, 1)
    expect(cards(store.deck)).toEqual(['Elves', 'Tron:dfc', 'Jund', 'Affinity'])
    store.addSecondFace(named(store, 'Affinity').id, 'split', { kind: 'empty' })
    store.moveMatchup(named(store, 'Tron').id, 1)
    expect(cards(store.deck)).toEqual(['Elves', 'Affinity:split', '', 'Tron:dfc', 'Jund'])
    store.moveMatchup(named(store, 'Elves').id, 1)
    expect(cards(store.deck)).toEqual(['Affinity:split', '', 'Elves', 'Tron:dfc', 'Jund'])
    store.moveMatchup(named(store, 'Jund').id, -1)
    expect(cards(store.deck)).toEqual(['Affinity:split', '', 'Tron:dfc', 'Jund', 'Elves'])
  })

  it('does nothing when moving a two-faced card past either end', async () => {
    const store = await withPair(['Tron', 'Jund'])
    const before = store.revision
    store.moveMatchup(named(store, 'Jund').id, 1)
    store.moveMatchup(named(store, 'Jund').id, -1)
    expect(store.revision).toBe(before)
  })

  it('duplicates a two-faced card whole, selecting the copy of the face', async () => {
    const store = await withPair()
    store.duplicateMatchup(named(store, 'Jund').id)
    expect(cards(store.deck)).toEqual([
      'Tron:dfc',
      'Jund',
      'Tron (copy):dfc',
      'Jund (copy)',
      'Elves',
    ])
    expect(store.matchup?.name).toBe('Jund (copy)')
  })

  it('undoes joining two matchups in one step', async () => {
    const store = await withPair(['Elves', 'Jund', 'Tron'])
    store.undo()
    expect(cards(store.deck)).toEqual(['Elves', 'Jund', 'Tron'])
  })
})

describe('cards in a plan', () => {
  it('never adds more copies than the deck list has', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    for (let i = 0; i < 5; i++) store.changeCardQty(selectedId(store), 'ins', 'Path to Exile', 1)
    expect(store.matchup?.ins).toEqual([{ name: 'Path to Exile', qty: 3 }])
  })

  it('gives typed cards the spelling and the limit of the deck list', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    expect(store.addCard(selectedId(store), 'ins', '5 path to exile')).toBe(true)
    expect(store.matchup?.ins).toEqual([{ name: 'Path to Exile', qty: 3 }])
  })

  it('caps cards that are not in the deck list', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    store.addCard(selectedId(store), 'outs', '30 Duress')
    expect(store.matchup?.outs).toEqual([{ name: 'Duress', qty: LIMITS.unlistedCopies }])
  })

  it('never raises a count that is over the limit, but lowers it', async () => {
    const deck = deckWith('Burn', [])
    deck.matchups = [createMatchup({ ins: [{ name: 'Path to Exile', qty: 4 }] })]
    const store = await storeWith([deck])
    store.changeCardQty(selectedId(store), 'ins', 'Path to Exile', 1)
    expect(store.matchup?.ins).toEqual([{ name: 'Path to Exile', qty: 4 }])
    store.changeCardQty(selectedId(store), 'ins', 'Path to Exile', -1)
    expect(store.matchup?.ins).toEqual([{ name: 'Path to Exile', qty: 3 }])
  })

  it('ignores empty input', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    expect(store.addCard(selectedId(store), 'ins', '   ')).toBe(false)
    expect(store.canUndo).toBe(false)
  })
})

describe('decks', () => {
  it('leaves a new empty deck when the last one is deleted', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    expect(store.deleteDeck()).toBe('Burn')
    expect(store.decks).toHaveLength(1)
    expect(store.deck.name).toBe('New deck')
    store.undo()
    expect(store.deck.name).toBe('Burn')
  })

  it('selects the first matchup of a newly selected deck', async () => {
    const burn = deckWith('Burn', ['Tron', 'Jund'])
    const tron = deckWith('Tron', ['Burn', 'Elves'])
    const store = await storeWith([burn, tron])
    store.selectMatchup(named(store, 'Jund').id)
    store.selectDeck(tron.id)
    expect(store.matchup?.name).toBe('Burn')
  })
})

describe('importDecks', () => {
  it('adds decks next to the existing ones, with new ids where they clash', async () => {
    const burn = deckWith('Burn', ['Tron'])
    const store = await storeWith([burn])
    const imported = copyOf(burn)
    imported.name = 'Burn (imported)'
    store.importDecks([imported], {})
    expect(store.decks.map((d) => d.name)).toEqual(['Burn', 'Burn (imported)'])
    expect(store.deck.name).toBe('Burn (imported)')
    expect(store.deck.id).not.toBe(burn.id)
    expect(store.matchup?.id).not.toBe(burn.matchups[0]?.id)
  })

  it('keeps an imported copy separate from the deck it was exported from', async () => {
    const burn = deckWith('Burn', ['Tron'])
    const store = await storeWith([burn])
    store.importDecks([copyOf(burn)], {})
    store.updateMatchup(selectedId(store), 'notes', 'Only on the copy')
    expect(store.decks.map((d) => d.matchups[0]?.notes)).toEqual(['', 'Only on the copy'])
  })

  it('keeps the images in the backup and drops references to missing ones', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    const imported = deckWith('Tron', [])
    imported.matchups = [createMatchup({ art: 'backup0001' }), createMatchup({ art: 'missing001' })]
    store.importDecks([imported], { backup0001: PNG })
    expect(store.deck.matchups.map((m) => m.art)).toEqual(['backup0001', ''])
    expect(hasArt('backup0001')).toBe(true)
    expect(saveArt).toHaveBeenCalledWith('backup0001', PNG)
  })
})
