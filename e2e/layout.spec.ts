import { expect, openApp, test } from './fixtures'

test('puts the print sheet under the card when wide, and after the editor on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openApp(page)
  const heading = page.getByRole('heading', { name: 'Print sheet' })
  const mat = page.getByRole('region', { name: 'Card previews', exact: true })
  await expect(heading).toHaveCount(1)
  await expect(mat.getByRole('heading', { name: 'Print sheet' })).toBeVisible()

  await page.setViewportSize({ width: 390, height: 844 })
  await expect(heading).toHaveCount(1)
  await expect(mat.getByRole('heading', { name: 'Print sheet' })).toHaveCount(0)
  const editorEnd = await page.getByRole('main').evaluate((el) => el.getBoundingClientRect().bottom)
  const sheetStart = await heading.evaluate((el) => el.getBoundingClientRect().top)
  expect(sheetStart).toBeGreaterThanOrEqual(editorEnd)
})
