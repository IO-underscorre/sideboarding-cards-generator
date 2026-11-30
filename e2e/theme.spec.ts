import type { Page } from '@playwright/test'
import { benchIsDark, expect, openApp, openSettings, test } from './fixtures'

const AUTO = 'Automatic'

/** A choice of theme in the open settings: the visible tile, as a person clicks it. */
const option = (page: Page, name: string) =>
  page.getByRole('dialog', { name: 'Settings' }).getByText(name, { exact: true })

test('follows the system theme by default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await openApp(page)
  await openSettings(page)
  await expect(page.getByRole('radio', { name: AUTO })).toBeChecked()
  expect(await benchIsDark(page)).toBe(false)

  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await benchIsDark(page)).toBe(true)
})

test('lets a chosen theme win over the system one, and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await openApp(page)
  await openSettings(page)

  await option(page, 'Dark').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await benchIsDark(page)).toBe(true)

  await page.reload()
  await openSettings(page)
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked()
  expect(await benchIsDark(page)).toBe(true)

  await page.emulateMedia({ colorScheme: 'dark' })
  await option(page, 'Light').click()
  expect(await benchIsDark(page)).toBe(false)

  await option(page, AUTO).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  expect(await benchIsDark(page)).toBe(true)
})

test('applies a saved theme before the app has loaded', async ({ page, context }) => {
  await openApp(page)
  await openSettings(page)
  await option(page, 'Dark').click()

  // A second tab without the app's scripts: only the inline script in index.html can set the
  // theme there. It is not the fixture's page, whose error check would trip on the blocked files.
  const bare = await context.newPage()
  await bare.route('**/assets/*.js', (route) => route.abort())
  await bare.goto('/')
  await expect(bare.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('can be changed with the arrow keys', async ({ page }) => {
  await openApp(page)
  await openSettings(page)
  await page.getByRole('radio', { name: AUTO }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Light' })).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('colours the browser bar for the theme in use', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await openApp(page)
  await openSettings(page)
  const [light, dark] = [
    page.locator('meta[name="theme-color"][media*="light"]'),
    page.locator('meta[name="theme-color"][media*="dark"]'),
  ]

  await option(page, 'Dark').click()
  await expect(light).toHaveAttribute('content', '#151411')
  await expect(dark).toHaveAttribute('content', '#151411')

  await option(page, AUTO).click()
  await expect(light).toHaveAttribute('content', '#ebe5da')
  await expect(dark).toHaveAttribute('content', '#151411')
})
