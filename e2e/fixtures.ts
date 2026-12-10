import { test as base, expect, type Locator, type Page } from '@playwright/test'
import type { LocaleCode } from '../src/i18n/locales'
import de from '../src/i18n/locales/de'
import en from '../src/i18n/locales/en'
import es from '../src/i18n/locales/es'
import fr from '../src/i18n/locales/fr'
import italian from '../src/i18n/locales/it'
import ptBR from '../src/i18n/locales/pt-BR'
import type { MessageSchema } from '../src/i18n/schema'
import { expectNoAxeViolations } from './axe'

export { expect }

/**
 * The messages of every language the app has, to find elements by their names in that language.
 * Typed by language code, so a language added to the app and not here fails the type check.
 */
export const MESSAGES: Record<LocaleCode, MessageSchema> = {
  de,
  en,
  es,
  fr,
  it: italian,
  'pt-BR': ptBR,
}

/**
 * Playwright's `test`, failing any test during which the page throws or logs an error, or
 * that leaves the page with an accessibility violation: every test, present or future, also
 * checks with axe the state of the app it ends in (CONTRIBUTING.md, "Accessibility").
 */
export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await use(page)
    expect(errors, 'errors in the page').toEqual([])
    // Only after a test that passed: a failure is reported as it is, not buried under axe's.
    if (testInfo.status === testInfo.expectedStatus && !page.isClosed()) {
      await expectNoAxeViolations(page, `end of “${testInfo.title}”`)
    }
  },
})

/**
 * The sample deck's matchups, in order: five cards, the second double-faced (Boros Energy on the
 * play and on the draw), the last a split card (Living End and Amulet Titan).
 */
export const SAMPLE = [
  'Izzet Prowess',
  'Boros Energy',
  'Boros Energy',
  'Eldrazi Bloodchief',
  'Affinity',
  'Living End',
  'Amulet Titan',
]

/**
 * Opens the app and waits until it shows its decks. Every test starts with empty browser
 * storage, so that is the sample deck: Boros Burn, whose first matchup (Izzet Prowess) brings
 * in 2 Kor Firewalker and 2 Searing Blood, all the sideboard has, and no Path to Exile.
 */
export async function openApp(page: Page): Promise<void> {
  await page.goto('/')
  await expect(chip(page, 'ins', 'Path to Exile')).toBeVisible()
}

/** The chip of `card` among the cards coming in or going out. */
export function chip(page: Page, side: 'ins' | 'outs', card: string): Locator {
  const name = page.locator('.name').getByText(card, { exact: true })
  return page.locator(`.side.${side} .chip`).filter({ has: name })
}

/** The number of copies shown on a chip. */
export const copies = (chipLocator: Locator): Locator => chipLocator.locator('b')

/** The matchup tabs, without the "add" one. */
export const tabs = (page: Page): Locator => page.locator('.pills .pill:not(.add)')

/** The tab of the selected matchup. */
export const selectedTab = (page: Page): Locator =>
  page.locator('.pills .pill[aria-current="true"]')

/** The button whose accessible name is exactly `name`. */
export const button = (page: Page, name: string): Locator =>
  page.getByRole('button', { name, exact: true })

/**
 * An entry of the deck bar's ⋯ menu, which must be open. "New deck" is also in the sample's
 * note, while the sample is untouched.
 */
export const deckMenuItem = (page: Page, name: string): Locator =>
  page.getByRole('group', { name: 'More deck actions' }).getByRole('button', { name, exact: true })

/** The note shown while the sample deck is untouched. */
export const sampleNote = (page: Page): Locator => page.getByText(/^Sample:/)

/** The deck selector in the deck bar. */
export const deckSelect = (page: Page): Locator => page.getByRole('combobox', { name: 'Deck' })

/** Opens the site settings (theme, language, backup) from the ⚙ in the site bar. */
export async function openSettings(page: Page): Promise<void> {
  await button(page, 'Settings').click()
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible()
}

/** Opens Print options from the print sheet, and returns its dialog. */
export async function openPrintOptions(page: Page): Promise<Locator> {
  await button(page, 'Print options').click()
  const dialog = page.getByRole('dialog', { name: 'Print options' })
  await expect(dialog).toBeVisible()
  return dialog
}

/** Joins a copy of the selected matchup to it, as the back of a double-faced card. */
export async function addBackFace(page: Page): Promise<void> {
  await button(page, 'Add a second face').click()
  await page
    .getByRole('dialog', { name: 'Add a second face' })
    .getByRole('button', { name: 'Add' })
    .click()
  await expect(page.getByText('Back of a double-faced card')).toBeVisible()
}

/**
 * The matchup names of the first deck as saved in IndexedDB, or null before the first save.
 * Saving waits for a pause in the edits, so tests poll this before reloading.
 */
export function savedMatchups(page: Page): Promise<string[] | null> {
  return page.evaluate(
    () =>
      new Promise<string[] | null>((resolve, reject) => {
        const open = indexedDB.open('sideboarding-cards-generator')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const read = open.result.transaction('kv').objectStore('kv').get('state')
          read.onerror = () => reject(read.error)
          read.onsuccess = () => {
            const state = read.result as { decks?: { matchups: { name: string }[] }[] } | undefined
            resolve(state?.decks?.[0]?.matchups.map((m) => m.name) ?? null)
            open.result.close()
          }
        }
      }),
  )
}

/** True when the editor background is dark. */
export async function benchIsDark(page: Page): Promise<boolean> {
  const color = await page
    .locator('body')
    .evaluate((body) => getComputedStyle(body).backgroundColor)
  const [r = 0, g = 0, b = 0] = (color.match(/\d+/g) ?? []).map(Number)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5
}
