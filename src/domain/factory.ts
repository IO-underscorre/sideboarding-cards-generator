import { uid } from './ids'
import type { CardEntry, Color, Deck, Matchup } from './types'

export function createMatchup(fields: Partial<Omit<Matchup, 'id'>> = {}): Matchup {
  return {
    id: uid(),
    name: '',
    colors: [],
    subtitle: '',
    ins: [],
    outs: [],
    notes: '',
    art: '',
    updatedAt: Date.now(),
    ...fields,
  }
}

export function createDeck(name: string): Deck {
  return { id: uid(), name, list: '', border: 'black', matchups: [createMatchup()] }
}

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

type Plan = [qty: number, name: string][]

const cards = (plan: Plan): CardEntry[] => plan.map(([qty, name]) => ({ name, qty }))

function sampleMatchup(
  name: string,
  colors: Color[],
  ins: Plan,
  outs: Plan,
  notes: string,
): Matchup {
  return createMatchup({ name, colors, ins: cards(ins), outs: cards(outs), notes })
}

/** A Modern Boros Burn deck with four matchups, shown on first launch. */
export function createSampleDeck(notes: SampleNotes): Deck {
  return {
    id: uid(),
    name: 'Boros Burn',
    list: SAMPLE_LIST,
    border: 'black',
    matchups: [
      sampleMatchup(
        'Izzet Murktide',
        ['U', 'R'],
        [
          [3, 'Path to Exile'],
          [2, 'Roiling Vortex'],
        ],
        [
          [3, 'Light Up the Stage'],
          [2, 'Rift Bolt'],
        ],
        notes.murktide,
      ),
      sampleMatchup(
        'Hammer Time',
        ['W'],
        [
          [2, 'Smash to Smithereens'],
          [3, 'Path to Exile'],
        ],
        [
          [4, 'Lava Spike'],
          [1, 'Light Up the Stage'],
        ],
        notes.hammer,
      ),
      sampleMatchup(
        'Living End',
        ['U', 'B', 'R'],
        [
          [2, 'Rest in Peace'],
          [2, 'Sanctifier en-Vec'],
        ],
        [
          [3, 'Light Up the Stage'],
          [1, 'Searing Blaze'],
        ],
        notes.livingEnd,
      ),
      sampleMatchup(
        'Amulet Titan',
        ['G'],
        [[2, 'Roiling Vortex']],
        [[2, 'Searing Blaze']],
        notes.amulet,
      ),
    ],
  }
}
