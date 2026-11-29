import type { DATETIME_FORMATS } from './locales'
import type en from './locales/en'

/** The shape every locale file must have. */
export type MessageSchema = typeof en

/** Every message key as a dotted path: 'deck.heading' | 'deck.actions.create' | … */
type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>
}[keyof T & string]

export type MessageKey = Leaves<MessageSchema>

export type DateFormat = keyof typeof DATETIME_FORMATS

type Named = Record<string, unknown>

/**
 * vue-i18n's own `t` accepts any string (it only uses the schema for autocompletion).
 * This narrower signature makes a typo or a removed key a compile error.
 */
export interface Translate {
  (key: MessageKey): string
  (key: MessageKey, plural: number): string
  (key: MessageKey, named: Named): string
  (key: MessageKey, named: Named, plural: number): string
}

export type FormatDate = (value: Date | number, format: DateFormat) => string

type DateTimeSchema = typeof DATETIME_FORMATS

// Autocompletion for vue-i18n's own APIs as well.
declare module 'vue-i18n' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefineLocaleMessage extends MessageSchema {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefineDateTimeFormat extends DateTimeSchema {}
}
