import { button, chip, copies, expect, openApp, test } from './fixtures'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('never adds more copies than the deck list has', async ({ page }) => {
  const path = chip(page, 'ins', 'Path to Exile')
  const morePath = page.getByRole('button', { name: 'One more Path to Exile' })
  await expect(copies(path)).toHaveText('3')
  await expect(morePath).toHaveAttribute('aria-disabled', 'true')
  // Shown as unavailable, it can still be pressed (it keeps the focus), and does nothing.
  await morePath.click({ force: true })
  await expect(copies(path)).toHaveText('3')

  const firewalker = chip(page, 'ins', 'Kor Firewalker')
  const lessFirewalker = page.getByRole('button', { name: 'One fewer Kor Firewalker' })
  const moreFirewalker = page.getByRole('button', { name: 'One more Kor Firewalker' })
  await expect(lessFirewalker).toHaveAttribute('aria-disabled', 'true')
  await moreFirewalker.click()
  await moreFirewalker.click()
  await expect(copies(firewalker)).toHaveText('2')
  await expect(moreFirewalker).toHaveAttribute('aria-disabled', 'true')
  await expect(lessFirewalker).toHaveAttribute('aria-disabled', 'false')
})

test('gives a typed card the spelling and the limit of the deck list', async ({ page }) => {
  const field = page.locator('.side.ins').getByRole('combobox', { name: 'Add a card' })
  await field.fill('2 path to exile')
  await field.press('Enter')
  await expect(copies(chip(page, 'ins', 'Path to Exile'))).toHaveText('3')
  await expect(page.locator('.side.ins .chip')).toHaveCount(7)
  await expect(field).toHaveValue('')
})

test('adds cards that are not in the deck list', async ({ page }) => {
  const field = page.locator('.side.ins').getByRole('combobox', { name: 'Add a card' })
  await field.fill('2 Duress')
  await button(page, 'Add').first().click()
  await expect(copies(chip(page, 'ins', 'Duress'))).toHaveText('2')
  // Exact: the announcement read out after the change contains the same sentence.
  await expect(page.getByText('7 in, 5 out: take out 2 more.', { exact: true })).toBeVisible()
})

test('suggests the cards of the deck list in both card fields', async ({ page }) => {
  const lists = await page
    .locator('.add-card input')
    .evaluateAll((inputs) => inputs.map((input) => input.getAttribute('list')))
  expect(lists).toHaveLength(2)
  expect(lists[0]).toBe(lists[1])
  await expect(page.locator(`datalist[id="${lists[0]}"] option`)).toHaveCount(23)
})
