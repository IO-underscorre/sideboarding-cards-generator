const APP = 'sideboarding-cards-generator'

/**
 * Names under which the app keeps data in the browser. Changing one leaves behind what was saved
 * under the old name. The inline script in index.html and the e2e tests repeat them, since they
 * can't import this file.
 */
export const STORAGE_KEYS = {
  /** IndexedDB database with the decks and their images. */
  database: APP,
  /** localStorage: the chosen theme. */
  theme: `${APP}.theme`,
  /** localStorage: the chosen language. */
  locale: `${APP}.locale`,
  /** localStorage: the choices in Print options, as JSON (see `normalizeSheet`). */
  print: `${APP}.print`,
} as const
