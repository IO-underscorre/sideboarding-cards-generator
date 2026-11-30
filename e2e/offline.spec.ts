import { expect, openApp, test } from './fixtures'

test.use({ serviceWorkers: 'allow' })

test('keeps working offline once the service worker is ready', async ({ page, context }) => {
  await openApp(page)
  await expect(page.locator('.toast')).toContainText('Ready to work offline.')

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sideboarding Cards Generator' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'One more Path to Exile' })).toBeVisible()
})
