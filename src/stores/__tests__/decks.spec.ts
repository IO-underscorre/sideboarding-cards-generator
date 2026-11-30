import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDeck, createMatchup } from '@/domain/factory'
import { LIMITS, type Deck } from '@/domain/types'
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

const names = (deck: Deck) => deck.matchups.map((m) => m.name)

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
    expect(store.matchup?.name).toBe('Izzet Murktide')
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
    const tron = deckWith('Tron', ['Burn', 'Elves'])
    const elves = tron.matchups[1]
    if (elves) elves.art = 'saved00001'
    const store = await storeWith([burn, tron], {
      currentId: tron.id,
      matchupId: elves?.id,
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

describe('matchups', () => {
  it('inserts a copy after the original and selects it', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const tron = store.deck.matchups[0]
    store.duplicateMatchup(tron?.id ?? '')
    expect(names(store.deck)).toEqual(['Tron', 'Tron (copy)', 'Jund'])
    expect(store.matchup?.name).toBe('Tron (copy)')
    expect(store.matchup?.id).not.toBe(tron?.id)
  })

  it('selects the previous matchup after deleting the selected one', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund', 'Elves'])])
    const [tron, , elves] = store.deck.matchups
    store.selectMatchup(elves?.id ?? '')
    store.deleteMatchup(elves?.id ?? '')
    expect(store.matchup?.name).toBe('Jund')
    store.selectMatchup(tron?.id ?? '')
    store.deleteMatchup(tron?.id ?? '')
    expect(store.matchup?.name).toBe('Jund')
  })

  it('keeps the selection when another matchup is deleted', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const [tron, jund] = store.deck.matchups
    store.selectMatchup(jund?.id ?? '')
    store.deleteMatchup(tron?.id ?? '')
    expect(store.matchup?.name).toBe('Jund')
  })

  it('moves a matchup in the print order and keeps it selected', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund', 'Elves'])])
    const tron = store.deck.matchups[0]
    store.moveMatchup(tron?.id ?? '', 1)
    expect(names(store.deck)).toEqual(['Jund', 'Tron', 'Elves'])
    expect(store.matchup?.name).toBe('Tron')
    expect(store.matchupPosition).toBe(1)
  })

  it('does nothing when moving past either end', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    store.moveMatchup(store.deck.matchups[0]?.id ?? '', -1)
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
    const [tron, jund] = store.deck.matchups
    store.selectMatchup(jund?.id ?? '')
    store.updateMatchup(tron?.id ?? '', 'notes', 'Bolt the Wurmcoil')
    store.setArtImage(tron?.id ?? '', PNG)
    expect(tron?.notes).toBe('Bolt the Wurmcoil')
    expect(getArt(tron?.art ?? '')).toBe(PNG)
    expect(jund?.notes).toBe('')
    expect(jund?.art).toBe('')
  })

  it('drops an image whose matchup was deleted while it was being prepared', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron', 'Jund'])])
    const tron = store.deck.matchups[0]
    store.deleteMatchup(tron?.id ?? '')
    store.setArtImage(tron?.id ?? '', PNG)
    expect(saveArt).not.toHaveBeenCalled()
  })

  it('reports an image that could not be saved', async () => {
    vi.mocked(saveArt).mockRejectedValue(new Error('Quota exceeded'))
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    store.setArtImage(store.matchup?.id ?? '', PNG)
    await vi.waitFor(() => expect(store.saveStatus).toBe('error'))
  })
})

describe('cards in a plan', () => {
  it('never adds more copies than the deck list has', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    const id = store.matchup?.id ?? ''
    for (let i = 0; i < 5; i++) store.changeCardQty(id, 'ins', 'Path to Exile', 1)
    expect(store.matchup?.ins).toEqual([{ name: 'Path to Exile', qty: 3 }])
  })

  it('gives typed cards the spelling and the limit of the deck list', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    expect(store.addCard(store.matchup?.id ?? '', 'ins', '5 path to exile')).toBe(true)
    expect(store.matchup?.ins).toEqual([{ name: 'Path to Exile', qty: 3 }])
  })

  it('caps cards that are not in the deck list', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    store.addCard(store.matchup?.id ?? '', 'outs', '30 Duress')
    expect(store.matchup?.outs).toEqual([{ name: 'Duress', qty: LIMITS.unlistedCopies }])
  })

  it('never raises a count that is over the limit, but lowers it', async () => {
    const deck = deckWith('Burn', [])
    deck.matchups = [createMatchup({ ins: [{ name: 'Path to Exile', qty: 4 }] })]
    const store = await storeWith([deck])
    const id = store.matchup?.id ?? ''
    store.changeCardQty(id, 'ins', 'Path to Exile', 1)
    expect(store.matchup?.ins[0]?.qty).toBe(4)
    store.changeCardQty(id, 'ins', 'Path to Exile', -1)
    expect(store.matchup?.ins[0]?.qty).toBe(3)
  })

  it('ignores empty input', async () => {
    const store = await storeWith([deckWith('Burn', ['Tron'])])
    expect(store.addCard(store.matchup?.id ?? '', 'ins', '   ')).toBe(false)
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
    store.selectMatchup(burn.matchups[1]?.id ?? '')
    store.selectDeck(tron.id)
    expect(store.matchup?.name).toBe('Burn')
  })
})

describe('importDecks', () => {
  it('adds decks next to the existing ones, with new ids where they clash', async () => {
    const burn = deckWith('Burn', ['Tron'])
    const store = await storeWith([burn])
    const imported = JSON.parse(JSON.stringify(burn)) as Deck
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
    store.importDecks([JSON.parse(JSON.stringify(burn)) as Deck], {})
    store.updateMatchup(store.matchup?.id ?? '', 'notes', 'Only on the copy')
    expect(store.decks[0]?.matchups[0]?.notes).toBe('')
    expect(store.decks[1]?.matchups[0]?.notes).toBe('Only on the copy')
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
