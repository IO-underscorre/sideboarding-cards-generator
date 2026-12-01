/**
 * @file Types vue-i18n's own APIs with the app's schema too, for autocompletion. Kept apart from
 * `schema.ts` so that the end-to-end tests can import the messages without vue-i18n.
 */
import type { DATETIME_FORMATS } from './locales'
import type { MessageSchema } from './schema'

type DateTimeSchema = typeof DATETIME_FORMATS

declare module 'vue-i18n' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefineLocaleMessage extends MessageSchema {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefineDateTimeFormat extends DateTimeSchema {}
}
