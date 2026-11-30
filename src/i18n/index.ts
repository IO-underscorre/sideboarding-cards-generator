import { createI18n } from 'vue-i18n'
import { STORAGE_KEYS } from '@/services/storageKeys'
import {
  DATETIME_FORMATS,
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  isSupportedLocale,
  type LocaleCode,
} from './locales'
import en from './locales/en'
import type { MessageSchema, Translate } from './schema'

/**
 * Message loaders for every language but English, which is bundled. Each language is a chunk of
 * its own, downloaded only when chosen.
 */
const loaders = import.meta.glob<{ default: MessageSchema }>(['./locales/*.ts', '!./locales/en.ts'])

/** The app's vue-i18n instance, starting in English; {@link setupI18n} picks the language. */
export const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: DEFAULT_LOCALE,
  messages: { en },
  datetimeFormats: Object.fromEntries(SUPPORTED_LOCALES.map((l) => [l.code, DATETIME_FORMATS])),
})

/** Key-checked `t` for code outside components (stores, services). */
export const translate = i18n.global.t as Translate

/** Loads a language's messages the first time it is used. */
async function ensureMessages(code: LocaleCode): Promise<void> {
  if (i18n.global.availableLocales.includes(code)) return
  const load = loaders[`./locales/${code}.ts`]
  if (!load) throw new Error(`No messages for locale "${code}"`)
  i18n.global.setLocaleMessage(code, (await load()).default)
}

/** Switches language, remembers the choice and updates `<html lang>`. */
export async function setLocale(code: LocaleCode): Promise<void> {
  await ensureMessages(code)
  i18n.global.locale.value = code
  document.documentElement.lang = code
  try {
    localStorage.setItem(STORAGE_KEYS.locale, code)
  } catch {
    // Private mode or blocked storage: the choice just isn't remembered.
  }
}

/** Saved choice first, then the browser's languages, then English. */
function detectLocale(): LocaleCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.locale)
    if (isSupportedLocale(saved)) return saved
  } catch {
    // Ignore and fall through.
  }
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.toLowerCase().split('-')[0]
    if (isSupportedLocale(base)) return base
  }
  return DEFAULT_LOCALE
}

/** Picks the starting language and loads its messages. Call before mounting the app. */
export async function setupI18n() {
  const code = detectLocale()
  try {
    await ensureMessages(code)
    i18n.global.locale.value = code
  } catch {
    i18n.global.locale.value = DEFAULT_LOCALE
  }
  document.documentElement.lang = i18n.global.locale.value
  return i18n
}
