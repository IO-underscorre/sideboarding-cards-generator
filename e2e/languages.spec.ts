import { SUPPORTED_LOCALES } from '../src/i18n/locales'
import { MESSAGES, button, expect, openApp, openSettings, test } from './fixtures'

/**
 * Languages: the app starts in the browser's language, or the closest it has, and the one chosen
 * in Settings wins and is remembered. `accessibility.spec.ts` checks every language with axe, at
 * 320 px and with the WCAG text spacing.
 */

const italian = MESSAGES.it

test.describe('in a browser set to Italian', () => {
  test.use({ locale: 'it-IT' })

  test('starts in Italian, sample deck included', async ({ page }) => {
    await openApp(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'it')
    await expect(button(page, italian.app.settings)).toBeVisible()
    // Card names stay as the deck list has them; the subtitle and notes are written in Italian.
    await expect(
      page.getByRole('textbox', { name: italian.matchup.subtitle, exact: true }),
    ).toHaveValue(italian.sample.prowess.subtitle)
    await expect(
      page.getByRole('textbox', { name: italian.matchup.notes, exact: true }),
    ).toHaveValue(italian.sample.prowess.notes)
  })

  test('keeps the Fan Content notice in English, and says so', async ({ page }) => {
    await openApp(page)
    await button(page, italian.app.about).click()
    const about = page.getByRole('dialog', { name: italian.about.title })
    await expect(about.getByText(italian.about.unofficial.notice)).toHaveAttribute('lang', 'en')
  })
})

test.describe('in a browser set to Portuguese from Portugal', () => {
  test.use({ locale: 'pt-PT' })

  test('starts in the Portuguese it has, from Brazil', async ({ page }) => {
    await openApp(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(button(page, MESSAGES['pt-BR'].app.settings)).toBeVisible()
  })
})

test.describe('in a browser set to a language the app lacks', () => {
  test.use({ locale: 'ja-JP' })

  test('starts in English', async ({ page }) => {
    await openApp(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(button(page, 'Settings')).toBeVisible()
  })
})

test('switches language in Settings, keeping the focus there, and remembers it', async ({
  page,
}) => {
  await openApp(page)
  await openSettings(page)
  const select = page.getByRole('combobox', { name: 'Language' })
  // Each language by its own name, read out in that language.
  await expect(select.locator('option')).toHaveText(SUPPORTED_LOCALES.map((l) => l.name))
  await expect(select.locator('option[value="de"]')).toHaveAttribute('lang', 'de')

  await select.focus()
  await select.selectOption('it')
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
  await expect(page.getByRole('dialog', { name: italian.settings.title })).toBeVisible()
  await expect(page.getByRole('combobox', { name: italian.settings.language })).toBeFocused()

  // The choice wins over the browser's English after a reload.
  await page.reload()
  await expect(button(page, italian.app.settings)).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
})

test('translates the subtitles and notes of the untouched sample along with the app', async ({
  page,
}) => {
  await openApp(page)
  await openSettings(page)
  await page.getByRole('combobox', { name: 'Language' }).selectOption('it')
  await button(page, italian.app.close).click()
  await expect(page.getByRole('textbox', { name: italian.matchup.notes, exact: true })).toHaveValue(
    italian.sample.prowess.notes,
  )
  await expect(
    page.getByRole('textbox', { name: italian.matchup.subtitle, exact: true }),
  ).toHaveValue(italian.sample.prowess.subtitle)
})
