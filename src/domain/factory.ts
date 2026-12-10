import { uid } from './ids'
import type { CardEntry, Color, Deck, Matchup, PairLayout } from './types'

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
2 Path to Exile
2 Kor Firewalker
3 Smash to Smithereens
2 Searing Blood
2 Roiling Vortex
2 Rest in Peace
2 Surgical Extraction`

/** The sample's matchups, by the key of their texts in the translations (`sample`). */
export const SAMPLE_KEYS = [
  'prowess',
  'energyPlay',
  'energyDraw',
  'eldrazi',
  'affinity',
  'livingEnd',
  'amulet',
] as const
/** One of the {@link SAMPLE_KEYS}. */
export type SampleKey = (typeof SAMPLE_KEYS)[number]

/** The only translatable part of the sample: each matchup's subtitle and notes. */
export type SampleTexts = Record<SampleKey, { subtitle: string; notes: string }>

/** A plan written compactly: `[[3, "Path to Exile"], …]`. */
type Plan = [qty: number, name: string][]

const cards = (plan: Plan): CardEntry[] => plan.map(([qty, name]) => ({ name, qty }))

/** One of the sample's matchups, without its texts, which depend on the language. */
interface SampleMatchup {
  /** Which of the {@link SampleTexts} go with this matchup. */
  key: SampleKey
  /** The opponent's archetype, never translated. */
  name: string
  colors: Color[]
  ins: Plan
  outs: Plan
  /** On the first face of a two-faced card: how it shares the card with the next matchup. */
  pair?: PairLayout
}

/**
 * Seven matchups from the Modern metagame of late 2026, on five printed cards: the two plans
 * against Boros Energy, on the play and on the draw, on the faces of a double-faced card, and two
 * smaller matchups on a split card, so that a first visit shows what the site can do.
 */
const SAMPLE_MATCHUPS: readonly SampleMatchup[] = [
  {
    key: 'prowess',
    name: 'Izzet Prowess',
    colors: ['U', 'R'],
    ins: [
      [2, 'Searing Blood'],
      [2, 'Kor Firewalker'],
    ],
    outs: [
      [3, 'Light Up the Stage'],
      [1, 'Lava Spike'],
    ],
  },
  {
    key: 'energyPlay',
    name: 'Boros Energy',
    colors: ['W', 'R'],
    ins: [
      [2, 'Roiling Vortex'],
      [2, 'Searing Blood'],
    ],
    outs: [
      [3, 'Light Up the Stage'],
      [1, 'Rift Bolt'],
    ],
    pair: 'dfc',
  },
  {
    key: 'energyDraw',
    name: 'Boros Energy',
    colors: ['W', 'R'],
    ins: [
      [2, 'Searing Blood'],
      [2, 'Path to Exile'],
      [2, 'Roiling Vortex'],
    ],
    outs: [
      [4, 'Lava Spike'],
      [2, 'Light Up the Stage'],
    ],
  },
  {
    key: 'eldrazi',
    name: 'Eldrazi Bloodchief',
    colors: ['G'],
    ins: [
      [2, 'Path to Exile'],
      [2, 'Smash to Smithereens'],
    ],
    outs: [
      [3, 'Light Up the Stage'],
      [1, 'Rift Bolt'],
    ],
  },
  {
    key: 'affinity',
    name: 'Affinity',
    colors: ['U'],
    ins: [[3, 'Smash to Smithereens']],
    outs: [
      [2, 'Light Up the Stage'],
      [1, 'Lava Spike'],
    ],
  },
  {
    key: 'livingEnd',
    name: 'Living End',
    colors: ['U', 'B', 'R'],
    ins: [
      [2, 'Rest in Peace'],
      [2, 'Surgical Extraction'],
    ],
    outs: [
      [3, 'Light Up the Stage'],
      [1, 'Searing Blaze'],
    ],
    pair: 'split',
  },
  {
    key: 'amulet',
    name: 'Amulet Titan',
    colors: ['G'],
    ins: [[2, 'Roiling Vortex']],
    outs: [[2, 'Searing Blaze']],
  },
]

/** A Modern Boros Burn deck with seven matchups, shown on first launch. */
export function createSampleDeck(texts: SampleTexts): Deck {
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
        subtitle: texts[m.key].subtitle,
        notes: texts[m.key].notes,
        pair: m.pair ?? null,
      }),
    ),
  }
}

/**
 * Writes `texts` on the sample deck's matchups, so that a sample nobody has touched yet speaks
 * the app's current language. Untouched, the sample still has its matchups in their order: each
 * gets the texts of the one in its place, if it has the same opponent.
 */
export function setSampleTexts(deck: Deck, texts: SampleTexts): void {
  deck.matchups.forEach((m, i) => {
    const sample = SAMPLE_MATCHUPS[i]
    if (sample?.name !== m.name) return
    m.subtitle = texts[sample.key].subtitle
    m.notes = texts[sample.key].notes
  })
}
