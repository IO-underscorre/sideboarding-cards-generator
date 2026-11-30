import { describe, expect, it } from 'vitest'
import { BACKUP_APP, InvalidBackupError, createBackup, parseBackup } from '../backup'
import { createDeck, createMatchup } from '../factory'

const PNG = 'data:image/png;base64,AAAA'

describe('createBackup', () => {
  it('includes only the images that are used', () => {
    const deck = createDeck('Burn')
    deck.matchups = [createMatchup({ art: 'used000001' })]
    const store: Record<string, string> = { used000001: PNG, unused0001: PNG }
    const backup = createBackup([deck], (id) => store[id], new Date('2026-01-02T03:04:05Z'))
    expect(backup).toMatchObject({ app: BACKUP_APP, v: 2, exportedAt: '2026-01-02T03:04:05.000Z' })
    expect(backup.arts).toEqual({ used000001: PNG })
  })

  it('copies the decks instead of sharing them', () => {
    const deck = createDeck('Burn')
    const backup = createBackup([deck], () => undefined)
    deck.name = 'Changed'
    expect(backup.decks[0]?.name).toBe('Burn')
  })
})

describe('parseBackup', () => {
  it('round-trips a v2 backup', () => {
    const deck = createDeck('Burn')
    deck.matchups = [createMatchup({ name: 'Tron', art: 'art0000001' })]
    const json = JSON.parse(JSON.stringify(createBackup([deck], () => PNG)))
    expect(parseBackup(json)).toEqual({ decks: [deck], arts: { art0000001: PNG } })
  })

  it('reads a v1 backup from the original app', () => {
    const v1 = {
      app: 'carte-sideboard',
      v: 1,
      decks: [
        { id: 'ab12cd34', name: 'Burn', matchups: [{ name: 'Tron', ins: [{ n: 'X', q: 1 }] }] },
      ],
      arts: { ab12cd34: PNG, bad00000: 'javascript:alert(1)' },
    }
    const { decks, arts } = parseBackup(v1)
    expect(decks[0]?.matchups[0]?.ins).toEqual([{ name: 'X', qty: 1 }])
    expect(arts).toEqual({ ab12cd34: PNG })
  })

  it('keeps matchup ids unique across the decks of one backup', () => {
    const deck = { id: 'deck0001', matchups: [{ id: 'match001' }] }
    const { decks } = parseBackup({ decks: [deck, deck] })
    const ids = decks.flatMap((d) => [d.id, ...d.matchups.map((m) => m.id)])
    expect(new Set(ids).size).toBe(4)
  })

  it('accepts a single deck object', () => {
    expect(parseBackup({ name: 'Solo', matchups: [] }).decks[0]?.name).toBe('Solo')
  })

  it('rejects files that are not backups', () => {
    for (const bad of [null, 'text', {}, { decks: [] }, { decks: 'nope' }]) {
      expect(() => parseBackup(bad)).toThrow(InvalidBackupError)
    }
  })
})
