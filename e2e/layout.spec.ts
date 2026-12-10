import { button, expect, openApp, openPrintOptions, test } from './fixtures'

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

test('scrolls the mat and the editor when wide, never the page itself', async ({ page }) => {
  await openApp(page)
  for (const [width, height] of [
    [900, 600],
    [1280, 800],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height })
    const overflow = await page.evaluate(() => {
      const root = document.scrollingElement ?? document.documentElement
      return { x: root.scrollWidth - root.clientWidth, y: root.scrollHeight - root.clientHeight }
    })
    expect(overflow, `page overflow at ${width}×${height}`).toEqual({ x: 0, y: 0 })
  }
})

test('scrolls only the body of a dialog taller than the window', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 })
  await openApp(page)
  for (const name of ['About & privacy', 'Edit deck']) {
    await button(page, name).click()
    const dialog = page.getByRole('dialog', { name })
    await expect(dialog).toBeVisible()
    const overflow = await dialog.evaluate((el) => el.scrollHeight - el.clientHeight)
    expect(overflow, `${name} scrolls as a whole`).toBe(0)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  }
})

test('keeps the print settings when the print sheet moves', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openApp(page)
  const dialog = await openPrintOptions(page)
  await dialog.getByRole('combobox', { name: 'Paper size' }).selectOption('a3')
  await dialog.getByRole('combobox', { name: 'Cards per sheet' }).selectOption('12')
  await dialog.getByRole('combobox', { name: 'Cutting guides' }).selectOption('lines')
  // The dialog stays open as the sheet moves, and gives the focus to the sheet's new button.
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Print options')).toBeFocused()
  await expect(page.getByRole('region', { name: 'Print sheet' })).toContainText(
    'A3 (297 × 420 mm) · 12 per sheet · Lines to the edge',
  )
  await openPrintOptions(page)
  await expect(dialog.getByRole('combobox', { name: 'Paper size' })).toHaveValue('a3')
  await expect(dialog.getByRole('combobox', { name: 'Cards per sheet' })).toHaveValue('12')
  await expect(dialog.getByRole('combobox', { name: 'Cutting guides' })).toHaveValue('lines')
})
