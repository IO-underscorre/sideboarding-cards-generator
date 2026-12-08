import { button, expect, openApp, test } from './fixtures'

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
  const paper = page.getByRole('combobox', { name: 'Paper size' })
  const cards = page.getByRole('combobox', { name: 'Cards per sheet' })
  const guides = page.getByRole('combobox', { name: 'Cutting guides' })
  await paper.selectOption('a3')
  await cards.selectOption('12')
  await guides.selectOption('lines')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(paper).toHaveValue('a3')
  await expect(cards).toHaveValue('12')
  await expect(guides).toHaveValue('lines')
})
