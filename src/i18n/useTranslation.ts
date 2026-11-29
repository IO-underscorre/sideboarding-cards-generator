import { useI18n } from 'vue-i18n'
import type { FormatDate, Translate } from './schema'

/**
 * The app's way into i18n from components: vue-i18n's `useI18n()` with key-checked `t` and
 * format-checked `d`. Both stay reactive to language changes.
 */
export function useTranslation() {
  const { t, d, locale } = useI18n()
  return { t: t as Translate, d: d as FormatDate, locale }
}
