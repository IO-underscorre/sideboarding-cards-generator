import type { Page } from '@playwright/test'
import { button, expect, openApp, openSettings, tabs, test } from './fixtures'

/** The About & privacy dialog. */
const about = (page: Page) => page.getByRole('dialog', { name: 'About & privacy' })

/** The heading of the privacy notice in the dialog. */
const privacyHeading = (page: Page) =>
  about(page).getByRole('heading', { name: 'Privacy', exact: true })

test('opens About & privacy from the site bar, with the Fan Content notice', async ({ page }) => {
  await openApp(page)
  await button(page, 'About & privacy').click()
  await expect(about(page)).toBeVisible()
  await expect(
    about(page).getByText(/unofficial Fan Content permitted under the Fan Content Policy/),
  ).toBeInViewport()
  await expect(about(page).getByRole('link', { name: /@/ }).first()).toHaveAttribute(
    'href',
    /^mailto:/,
  )
})

test('opens at the privacy notice from a link to #privacy', async ({ page }) => {
  await page.goto('/#privacy')
  await expect(about(page)).toBeVisible()
  await expect(privacyHeading(page)).toBeInViewport()

  // Closing takes #privacy off the address; the button then opens the dialog from the top.
  await button(page, 'Close').click()
  await expect(about(page)).toBeHidden()
  await expect(page).not.toHaveURL(/#/)
  await button(page, 'About & privacy').click()
  await expect(about(page).getByText(/A free, personal project/)).toBeInViewport()
})

test('links the licences of every bundled dependency, in full', async ({ page, context }) => {
  await openApp(page)
  await button(page, 'About & privacy').click()
  const [file] = await Promise.all([
    context.waitForEvent('page'),
    about(page).getByRole('link', { name: 'licenses.txt' }).click(),
  ])
  await expect(file.locator('body')).toContainText('# Licenses')
  await expect(file.locator('body')).toContainText('## vue-i18n')
  await expect(file.locator('body')).toContainText('## Material Symbols (Apache-2.0)')
})

// The privacy notice says nothing leaves the browser: this fails if the app contacts any site
// but its own, as a CDN, a web font or an analytics script would.
test('makes no requests to other sites', async ({ page }) => {
  const requested: string[] = []
  page.on('request', (request) => requested.push(request.url()))

  await openApp(page)
  await tabs(page).nth(1).click()
  await openSettings(page)
  await button(page, 'Close').click()
  await button(page, 'About & privacy').click()
  await expect(about(page)).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForLoadState('networkidle')

  const origin = new URL(page.url()).origin
  const elsewhere = requested.filter(
    (url) => url.startsWith('http') && new URL(url).origin !== origin,
  )
  expect(elsewhere).toEqual([])
})
