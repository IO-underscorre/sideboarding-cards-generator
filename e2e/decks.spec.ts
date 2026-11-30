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

  // Enter in the name closes the editor, like Done.
  await page.keyboard.type('Mono Red')
  await page.keyboard.press('Enter')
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

test('moves through the deck menu with the keyboard', async ({ page }) => {
  const more = button(page, 'More deck actions')
  await more.focus()
  await page.keyboard.press('Enter')
  await expect(more).toHaveAttribute('aria-expanded', 'true')
  await expect(button(page, 'New deck')).toBeFocused()

  await page.keyboard.press('ArrowUp')
  await expect(button(page, 'Delete deck')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(button(page, 'New deck')).toBeFocused()
  await page.keyboard.press('End')
  await expect(button(page, 'Delete deck')).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(button(page, 'New deck')).toBeHidden()
})
