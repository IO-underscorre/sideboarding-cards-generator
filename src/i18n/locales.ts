/**
 * The languages the app ships with. To add one:
 *  1. copy `locales/en.ts` to `locales/<code>.ts` and translate it (type it as `MessageSchema`);
 *  2. add `{ code, name }` here, with the name written in that language.
 * The locale test fails if the two lists disagree or a key is missing.
 */
export const SUPPORTED_LOCALES = [{ code: 'en', name: 'English' }] as const satisfies readonly {
  code: string
  name: string
}[]

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]['code']

export const DEFAULT_LOCALE: LocaleCode = 'en'

export const isSupportedLocale = (code: unknown): code is LocaleCode =>
  SUPPORTED_LOCALES.some((locale) => locale.code === code)

/** Date formats used through `d()`. The same options for every language; Intl does the rest. */
export const DATETIME_FORMATS = {
  cardDate: { day: '2-digit', month: '2-digit', year: '2-digit' },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>
