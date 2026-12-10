import { uid } from './ids'
import type { CardEntry, Color, Deck, Matchup } from './types'

/** A new matchup with a fresh id, stamped now; `fields` overrides the empty defaults. */
export function createMatchup(fields: Partial<Omit<Matchup, 'id'>> = {}): Matchup {
  return {
    id: uid(),
    name: '',
    colors: [],
    subtitle: '',
    showSubtitle: true,
    ins: [],
    outs: [],
    notes: '',
    showNotes: true,
    art: '',
    updatedAt: Date.now(),
    pair: null,
    ...fields,
  }
}

/** A new deck with no list and one empty matchup, so the editor has a card to show. */
export function createDeck(name: string): Deck {
  return { id: uid(), name, list: '', border: 'black', matchups: [createMatchup()] }
}

/** A 60-card Modern Boros Burn list with a 15-card sideboard, in Arena format. */
const SAMPLE_LIST = `Deck
4 Goblin Guide
4 Monastery Swiftspear
4 Eidolon of the Great Revel
4 Lightning Bolt
4 Lava Spike
4 Rift Bolt
4 Boros Charm
4 Lightning Helix
4 Skewer the Critics
2 Searing Blaze
3 Light Up the Stage
4 Inspiring Vantage
4 Sacred Foundry
4 Arid Mesa
3 Bloodstained Mire
4 Mountain

Sideboard
3 Path to Exile
2 Kor Firewalker
2 Smash to Smithereens
2 Deflecting Palm
2 Rest in Peace
2 Sanctifier en-Vec
2 Roiling Vortex`

/** The only translatable part of the sample: the notes on each matchup. */
export interface SampleNotes {
  murktide: string
  hammer: string
  livingEnd: string
  amulet: string
}

/** A plan written compactly: `[[3, "Path to Exile"], …]`. */
type Plan = [qty: number, name: string][]

const cards = (plan: Plan): CardEntry[] => plan.map(([qty, name]) => ({ name, qty }))

/** One of the sample's matchups, without its notes, which depend on the language. */
interface SampleMatchup {
  /** The opponent's archetype, never translated. */
  name: string
  colors: Color[]
  ins: Plan
  outs: Plan
  /** Which of the {@link SampleNotes} goes with this matchup. */
  note: keyof SampleNotes
}

const SAMPLE_MATCHUPS: readonly SampleMatchup[] = [
  {
    name: 'Izzet Murktide',
    colors: ['U', 'R'],
    ins: [
      [3, 'Path to Exile'],
      [2, 'Roiling Vortex'],
    ],
    outs: [
      [3, 'Light Up the Stage'],
      [2, 'Rift Bolt'],
    ],
    note: 'murktide',
  },
  {
    name: 'Hammer Time',
    colors: ['W'],
    ins: [
      [2, 'Smash to Smithereens'],
      [3, 'Path to Exile'],
    ],
    outs: [
      [4, 'Lava Spike'],
      [1, 'Light Up the Stage'],
    ],
    note: 'hammer',
  },
  {
    name: 'Living End',
    colors: ['U', 'B', 'R'],
    ins: [
      [2, 'Rest in Peace'],
      [2, 'Sanctifier en-Vec'],
    ],
    outs: [
      [3, 'Light Up the Stage'],
      [1, 'Searing Blaze'],
    ],
    note: 'livingEnd',
  },
  {
    name: 'Amulet Titan',
    colors: ['G'],
    ins: [[2, 'Roiling Vortex']],
    outs: [[2, 'Searing Blaze']],
    note: 'amulet',
  },
]

/** A Modern Boros Burn deck with four matchups, shown on first launch. */
export function createSampleDeck(notes: SampleNotes): Deck {
  return {
    id: uid(),
    name: 'Boros Burn',
    list: SAMPLE_LIST,
    border: 'black',
    matchups: SAMPLE_MATCHUPS.map((m) =>
      createMatchup({
        name: m.name,
        colors: [...m.colors],
        ins: cards(m.ins),
        outs: cards(m.outs),
        notes: notes[m.note],
      }),
    ),
  }
}

/**
 * Writes `notes` on the sample deck's matchups, found by opponent, so that a sample nobody has
 * touched yet speaks the app's current language. Other matchups are left alone.
 */
export function setSampleNotes(deck: Deck, notes: SampleNotes): void {
  for (const m of deck.matchups) {
    const sample = SAMPLE_MATCHUPS.find((s) => s.name === m.name)
    if (sample) m.notes = notes[sample.note]
  }
}
