import { button, chip, copies, expect, openApp, test } from './fixtures'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('never adds more copies than the deck list has', async ({ page }) => {
  const path = chip(page, 'ins', 'Path to Exile')
  await expect(copies(path)).toHaveText('3')
  await page.getByRole('button', { name: 'One more Path to Exile' }).click()
  await expect(copies(path)).toHaveText('3')

  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'One more Kor Firewalker' }).click()
  }
  await expect(copies(chip(page, 'ins', 'Kor Firewalker'))).toHaveText('2')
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
  await expect(page.getByText('7 in, 5 out: take out 2 more.')).toBeVisible()
})

test('suggests the cards of the deck list in both card fields', async ({ page }) => {
  const lists = await page
    .locator('.add-card input')
    .evaluateAll((inputs) => inputs.map((input) => input.getAttribute('list')))
  expect(lists).toHaveLength(2)
  expect(lists[0]).toBe(lists[1])
  await expect(page.locator(`datalist[id="${lists[0]}"] option`)).toHaveCount(23)
})
