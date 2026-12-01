import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, matchLocale } from '../locales'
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

/** The message at a dotted key, or undefined. */
function messageAt(messages: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>((node, part) => {
    return typeof node === 'object' && node !== null
      ? (node as Record<string, unknown>)[part]
      : undefined
  }, messages)
}

/** The `{placeholders}` of a message, sorted and without repeats. */
const placeholdersOf = (message: string): string[] =>
  [...new Set([...message.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? ''))].sort()

/** How many plural forms a message has: "a | b | c" has 3, a message without | has 1. */
const formsOf = (message: string): number => message.split('|').length

describe('locales', () => {
  it('has a messages file for every supported locale, and no others', () => {
    expect(Object.keys(byCode).sort()).toEqual(SUPPORTED_LOCALES.map((l) => l.code).sort())
  })

  it('lists the languages by their own names, in alphabetical order', () => {
    const names = SUPPORTED_LOCALES.map((l) => l.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })

  const reference = keysOf(en).sort()

  for (const [code, messages] of Object.entries(byCode)) {
    it(`${code} has exactly the same keys as en`, () => {
      expect(keysOf(messages).sort()).toEqual(reference)
    })

    it(`${code} has no empty messages`, () => {
      const empty = keysOf(messages).filter((key) => {
        const value = messageAt(messages, key)
        return typeof value !== 'string' || !value.trim()
      })
      expect(empty).toEqual([])
    })

    it(`${code} keeps the placeholders and plural forms of en`, () => {
      const differ = reference.filter((key) => {
        const mine = messageAt(messages, key)
        const theirs = messageAt(en, key) as string
        return (
          typeof mine !== 'string' ||
          placeholdersOf(mine).join() !== placeholdersOf(theirs).join() ||
          formsOf(mine) !== formsOf(theirs)
        )
      })
      expect(differ).toEqual([])
    })

    it(`${code} leaves the Fan Content notice word for word, as Wizards requires`, () => {
      expect(messageAt(messages, 'about.unofficial.notice')).toBe(en.about.unofficial.notice)
    })

    // WCAG 2.5.3: the "+ Matchup" button's name must contain the text it shows.
    it(`${code} names the add matchup button with the text it shows`, () => {
      const shown = messageAt(messages, 'matchup.add') as string
      const name = messageAt(messages, 'matchup.addLabel') as string
      expect(name.toLowerCase()).toContain(shown.toLowerCase())
    })
  }
})

describe('matchLocale', () => {
  it('takes a language the app has, in any case', () => {
    expect(matchLocale(['it'])).toBe('it')
    expect(matchLocale(['PT-br'])).toBe('pt-BR')
  })

  it('serves another variety of the same language', () => {
    expect(matchLocale(['en-US'])).toBe('en')
    expect(matchLocale(['de-AT'])).toBe('de')
    expect(matchLocale(['es-419'])).toBe('es')
    expect(matchLocale(['pt-PT'])).toBe('pt-BR')
    expect(matchLocale(['pt'])).toBe('pt-BR')
  })

  it('follows the order of preference, skipping languages the app lacks', () => {
    expect(matchLocale(['ja-JP', 'fr-CA', 'en'])).toBe('fr')
  })

  it('finds nothing when the app has none of them', () => {
    expect(matchLocale(['ja', 'zh-Hant-TW'])).toBeUndefined()
    expect(matchLocale([])).toBeUndefined()
  })
})
