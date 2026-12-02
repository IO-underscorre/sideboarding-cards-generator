/**
 * The languages the app ships with, in the order the selector lists them: by name, as each is
 * written in its own language. To add one:
 *  1. copy `locales/en.ts` to `locales/<code>.ts` and translate it (type it as `MessageSchema`),
 *     following "Translations" in CONTRIBUTING.md and the glossary in `src/i18n/README.md`;
 *  2. add `{ code, name }` here, with the name written in that language.
 * The locale test fails if the two lists disagree or a key is missing.
 */
export const SUPPORTED_LOCALES = [
  { code: 'de', name: 'Deutsch' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'it', name: 'Italiano' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
] as const satisfies readonly {
  /** BCP 47 tag, also the name of the messages file and the page's `lang`. */
  code: string
  name: string
}[]

/** Code of a language the app ships with, e.g. "en" or "pt-BR". */
export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]['code']

/** Used when the browser asks for no language the app has, and for missing messages. */
export const DEFAULT_LOCALE: LocaleCode = 'en'

/** True for a {@link LocaleCode}: checks saved choices and browser languages. */
export const isSupportedLocale = (code: unknown): code is LocaleCode =>
  SUPPORTED_LOCALES.some((locale) => locale.code === code)

/** The language part of a BCP 47 tag, in lower case: "pt" for "pt-BR". */
const languageOf = (tag: string): string => tag.toLowerCase().split('-')[0] ?? ''

/**
 * The language the app has that best matches the browser's, given as BCP 47 tags in order of
 * preference (`navigator.languages`). The first tag the app can serve wins: exactly ("pt-BR"),
 * or through another variety of its language ("pt-PT" gets "pt-BR", "de-AT" gets "de").
 * Undefined when the app has none of them.
 */
export function matchLocale(tags: readonly string[]): LocaleCode | undefined {
  for (const tag of tags) {
    const exact = SUPPORTED_LOCALES.find((l) => l.code.toLowerCase() === tag.toLowerCase())
    if (exact) return exact.code
    const sameLanguage = SUPPORTED_LOCALES.find((l) => languageOf(l.code) === languageOf(tag))
    if (sameLanguage) return sameLanguage.code
  }
  return undefined
}

/** Date formats used through `d()`. The same options for every language; Intl does the rest. */
export const DATETIME_FORMATS = {
  cardDate: { day: '2-digit', month: '2-digit', year: '2-digit' },
  /** A date written out, as in "1 December 2026". */
  longDate: { day: 'numeric', month: 'long', year: 'numeric' },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>
