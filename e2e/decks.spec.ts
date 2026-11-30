import { button, deckSelect, expect, openApp, tabs, test } from './fixtures'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('opens a new deck, with one empty matchup, in the editor ready to be named', async ({
  page,
}) => {
  await button(page, 'More deck actions').click()
  await button(page, 'New deck').click()
  const editor = page.getByRole('dialog', { name: 'Edit deck' })
  await expect(editor).toBeVisible()
  await expect(editor.getByRole('textbox', { name: 'Deck name' })).toBeFocused()

  await page.keyboard.type('Mono Red')
  await button(page, 'Done').click()
  await expect(editor).toBeHidden()
  await expect(deckSelect(page).locator('option:checked')).toHaveText('Mono Red')
  await expect(tabs(page)).toHaveCount(1)
})

test('deletes a deck from its editor and offers to undo it', async ({ page }) => {
  await button(page, 'Edit deck').click()
  const editor = page.getByRole('dialog', { name: 'Edit deck' })
  await editor.getByRole('button', { name: 'Delete deck' }).click()
  await expect(editor).toBeHidden()
  await expect(page.locator('.toast')).toContainText('Boros Burn')

  await page.locator('.toast').getByRole('button', { name: 'Undo' }).click()
  await expect(deckSelect(page).locator('option:checked')).toHaveText('Boros Burn')
  await expect(tabs(page)).toHaveCount(4)
})
