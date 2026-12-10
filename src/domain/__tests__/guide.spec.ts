import { describe, expect, it } from 'vitest'
import { createDeck, createMatchup } from '../factory'
import { buildGuideText, type GuideLabels } from '../guide'

const labels: GuideLabels = {
  heading: (deck) => `${deck} — sideboard guide`,
  versus: (opponent) => `vs ${opponent}`,
  ins: 'IN',
  outs: 'OUT',
  notes: 'Notes',
}

describe('buildGuideText', () => {
  it('lists every matchup in deck list order, with notes when present', () => {
    const deck = createDeck('Burn')
    deck.list = '4 Lightning Bolt\n4 Rift Bolt\n\n3 Path to Exile\n2 Rest in Peace'
    deck.matchups = [
      createMatchup({
        name: 'Tron',
        ins: [
          { name: 'Rest in Peace', qty: 2 },
          { name: 'Path to Exile', qty: 1 },
        ],
        outs: [
          { name: 'Rift Bolt', qty: 2 },
          { name: 'Lightning Bolt', qty: 1 },
        ],
        notes: '  Go fast.  ',
      }),
      createMatchup(),
    ]
    expect(buildGuideText(deck, labels)).toBe(
      [
        'Burn — sideboard guide',
        'vs Tron\nIN: 1 Path to Exile, 2 Rest in Peace\nOUT: 1 Lightning Bolt, 2 Rift Bolt\nNotes: Go fast.',
        'vs ?\nIN: —\nOUT: —',
      ].join('\n\n'),
    )
  })

  it('adds the subtitle, which tells apart two plans against the same deck', () => {
    const deck = createDeck('Burn')
    deck.matchups = [
      createMatchup({ name: 'Tron', subtitle: ' On the play ', pair: 'dfc' }),
      createMatchup({ name: 'Tron', subtitle: 'On the draw', showSubtitle: false }),
    ]
    const versus = buildGuideText(deck, labels)
      .split('\n')
      .filter((line) => line.startsWith('vs '))
    expect(versus).toEqual(['vs Tron · On the play', 'vs Tron · On the draw'])
  })
})
