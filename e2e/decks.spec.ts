import {
  MESSAGES,
  button,
  deckMenuItem,
  deckSelect,
  expect,
  openApp,
  sampleNote,
  tabs,
  test,
} from './fixtures'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('opens a new deck, with one empty matchup, in the editor ready to be named', async ({
  page,
}) => {
  await button(page, 'More deck actions').click()
  await deckMenuItem(page, 'New deck').click()
  const editor = page.getByRole('dialog', { name: 'Edit deck' })
  await expect(editor).toBeVisible()
  await expect(editor.getByRole('textbox', { name: 'Deck name' })).toBeFocused()

  // Enter in the name closes the editor, like Done.
  await page.keyboard.type('Mono Red')
  await page.keyboard.press('Enter')
  await expect(editor).toBeHidden()
  await expect(deckSelect(page).locator('option:checked')).toHaveText('Mono Red')
  await expect(tabs(page)).toHaveCount(1)
  // The untouched sample made room for it.
  await expect(deckSelect(page).locator('option')).toHaveText(['Mono Red'])
})

test('says in the sample’s note how the site works, in three steps', async ({ page }) => {
  const steps = MESSAGES.en.deck.sampleSteps
  await expect(
    page.getByRole('list').filter({ hasText: steps.deck }).getByRole('listitem'),
  ).toHaveText([steps.deck, steps.plan, steps.print])
})

test('lets a new deck from the sample’s note take its place, until undone', async ({ page }) => {
  await expect(sampleNote(page)).toBeVisible()
  await button(page, 'New deck').click()
  const editor = page.getByRole('dialog', { name: 'Edit deck' })
  await expect(editor.getByRole('textbox', { name: 'Deck name' })).toBeFocused()
  await page.keyboard.type('Mono Red')
  await page.keyboard.press('Enter')
  await expect(deckSelect(page).locator('option')).toHaveText(['Mono Red'])
  await expect(sampleNote(page)).toBeHidden()

  // One undo for the name, one for the new deck: the sample is back, note included.
  await button(page, 'Undo').click()
  await button(page, 'Undo').click()
  await expect(deckSelect(page).locator('option')).toHaveText(['Boros Burn'])
  await expect(tabs(page)).toHaveCount(4)
  await expect(sampleNote(page)).toBeVisible()
})

test('keeps the sample next to a new deck once it has been edited', async ({ page }) => {
  await page.getByRole('button', { name: 'One more Kor Firewalker' }).click()
  await expect(sampleNote(page)).toBeHidden()
  await button(page, 'More deck actions').click()
  await deckMenuItem(page, 'New deck').click()
  await page.keyboard.press('Escape')
  await expect(deckSelect(page).locator('option')).toHaveText(['Boros Burn', 'New deck'])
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
  await expect(deckMenuItem(page, 'New deck')).toBeFocused()

  await page.keyboard.press('ArrowUp')
  await expect(deckMenuItem(page, 'Delete deck')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(deckMenuItem(page, 'New deck')).toBeFocused()
  await page.keyboard.press('End')
  await expect(deckMenuItem(page, 'Delete deck')).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(deckMenuItem(page, 'New deck')).toBeHidden()
})
