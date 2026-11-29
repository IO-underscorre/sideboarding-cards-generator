import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES } from '../locales'
import en from '../locales/en'

const files = import.meta.glob<{ default: unknown }>('../locales/*.ts', { eager: true })
const byCode = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => [path.replace(/^.*\/(.+)\.ts$/, '$1'), mod.default]),
)

/** Every leaf key as a dotted path: "deck.actions.create", … */
function keysOf(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix]
  return Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key),
  )
}

describe('locales', () => {
  it('has a messages file for every supported locale, and no others', () => {
    expect(Object.keys(byCode).sort()).toEqual(SUPPORTED_LOCALES.map((l) => l.code).sort())
  })

  const reference = keysOf(en).sort()

  for (const [code, messages] of Object.entries(byCode)) {
    it(`${code} has exactly the same keys as en`, () => {
      expect(keysOf(messages).sort()).toEqual(reference)
    })

    it(`${code} has no empty messages`, () => {
      const empty = keysOf(messages).filter((key) => {
        const value = key.split('.').reduce<unknown>((node, part) => {
          return typeof node === 'object' && node !== null
            ? (node as Record<string, unknown>)[part]
            : undefined
        }, messages)
        return typeof value !== 'string' || !value.trim()
      })
      expect(empty).toEqual([])
    })
  }
})
