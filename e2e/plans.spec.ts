import { button, chip, copies, expect, openApp, test } from './fixtures'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('never adds more copies than the deck list has', async ({ page }) => {
  const blood = chip(page, 'ins', 'Searing Blood')
  const moreBlood = page.getByRole('button', { name: 'One more Searing Blood' })
  await expect(copies(blood)).toHaveText('2')
  await expect(moreBlood).toHaveAttribute('aria-disabled', 'true')
  // Shown as unavailable, it can still be pressed (it keeps the focus), and does nothing.
  await moreBlood.click({ force: true })
  await expect(copies(blood)).toHaveText('2')

  const path = chip(page, 'ins', 'Path to Exile')
  const lessPath = page.getByRole('button', { name: 'One fewer Path to Exile' })
  const morePath = page.getByRole('button', { name: 'One more Path to Exile' })
  await expect(lessPath).toHaveAttribute('aria-disabled', 'true')
  await morePath.click()
  await morePath.click()
  await expect(copies(path)).toHaveText('2')
  await expect(morePath).toHaveAttribute('aria-disabled', 'true')
  await expect(lessPath).toHaveAttribute('aria-disabled', 'false')
})

test('gives a typed card the spelling and the limit of the deck list', async ({ page }) => {
  const field = page.locator('.side.ins').getByRole('combobox', { name: 'Add a card' })
  await field.fill('3 path to exile')
  await field.press('Enter')
  await expect(copies(chip(page, 'ins', 'Path to Exile'))).toHaveText('2')
  await expect(page.locator('.side.ins .chip')).toHaveCount(7)
  await expect(field).toHaveValue('')
})

test('adds cards that are not in the deck list', async ({ page }) => {
  const field = page.locator('.side.ins').getByRole('combobox', { name: 'Add a card' })
  await field.fill('2 Duress')
  await button(page, 'Add').first().click()
  await expect(copies(chip(page, 'ins', 'Duress'))).toHaveText('2')
  // Exact: the announcement read out after the change contains the same sentence.
  await expect(page.getByText('6 in, 4 out: take out 2 more.', { exact: true })).toBeVisible()
})

test('suggests the cards of the deck list in both card fields', async ({ page }) => {
  const lists = await page
    .locator('.add-card input')
    .evaluateAll((inputs) => inputs.map((input) => input.getAttribute('list')))
  expect(lists).toHaveLength(2)
  expect(lists[0]).toBe(lists[1])
  await expect(page.locator(`datalist[id="${lists[0]}"] option`)).toHaveCount(23)
})
