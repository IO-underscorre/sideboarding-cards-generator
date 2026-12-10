import {
  button,
  chip,
  copies,
  expect,
  openApp,
  savedMatchups,
  selectedTab,
  tabs,
  test,
} from './fixtures'

const SAMPLE = ['Izzet Murktide', 'Hammer Time', 'Living End', 'Amulet Titan']

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('moves the selected matchup and keeps it selected', async ({ page }) => {
  await expect(tabs(page)).toHaveText(SAMPLE)
  await expect(selectedTab(page)).toHaveText('Izzet Murktide')

  await button(page, 'Move later').click()
  await expect(tabs(page)).toHaveText([
    'Hammer Time',
    'Izzet Murktide',
    'Living End',
    'Amulet Titan',
  ])
  await expect(selectedTab(page)).toHaveText('Izzet Murktide')

  await button(page, 'Undo').click()
  await expect(tabs(page)).toHaveText(SAMPLE)
  await expect(selectedTab(page)).toHaveText('Izzet Murktide')
})

test('steps through the cards with the arrows and undoes with Ctrl+Z', async ({ page }) => {
  await page.getByRole('button', { name: 'Next card' }).click()
  await expect(selectedTab(page)).toHaveText('Hammer Time')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(selectedTab(page)).toHaveText('Amulet Titan')

  await button(page, 'Duplicate').click()
  await expect(selectedTab(page)).toHaveText('Amulet Titan (copy)')
  await page.keyboard.press('Control+z')
  await expect(tabs(page)).toHaveText(SAMPLE)
})

test('adds a matchup ready to be named', async ({ page }) => {
  await page.getByRole('button', { name: 'Add a matchup' }).click()
  await expect(tabs(page)).toHaveCount(5)
  await expect(page.getByRole('textbox', { name: 'Opponent' })).toBeFocused()
  await page.keyboard.type('Burn mirror')
  await expect(selectedTab(page)).toHaveText('Burn mirror')
})

test('redraws the other cards, whose footer number counts the matchups', async ({ page }) => {
  // The first card's thumbnail: its footer goes from 01/04 to 01/05, nothing else changes.
  const thumbnail = page.getByRole('button', { name: 'Card 1: Izzet Murktide' }).locator('canvas')
  const pixels = () => thumbnail.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  const before = await pixels()
  await page.getByRole('button', { name: 'Add a matchup' }).click()
  await expect.poll(pixels).not.toBe(before)
})

test('offers Undo after a deletion only until something else changes', async ({ page }) => {
  const undoInToast = page.locator('.toast').getByRole('button', { name: 'Undo' })

  await button(page, 'Delete matchup').click()
  await expect(page.locator('.toast')).toContainText('Matchup deleted.')
  await undoInToast.click()
  await expect(tabs(page)).toHaveText(SAMPLE)

  await button(page, 'Delete matchup').click()
  await expect(undoInToast).toBeVisible()
  await page.getByRole('textbox', { name: /^Notes/ }).pressSequentially(' Also')
  await expect(undoInToast).toBeHidden()
})

test('keeps decks, order and selection after a reload', async ({ page }) => {
  const moved = ['Hammer Time', 'Izzet Murktide', 'Living End', 'Amulet Titan']
  await page.getByRole('button', { name: 'One more Kor Firewalker' }).click()
  await button(page, 'Move later').click()
  await expect(page.getByText(/^Sample:/)).toBeHidden()
  await expect.poll(() => savedMatchups(page)).toEqual(moved)

  await page.reload()
  await expect(tabs(page)).toHaveText(moved)
  await expect(selectedTab(page)).toHaveText('Izzet Murktide')
  await expect(copies(chip(page, 'ins', 'Kor Firewalker'))).toHaveText('1')
})

test('warns, also on a phone, when the browser won’t save the decks', async ({ page }) => {
  // From the reload on, every write to IndexedDB fails, as in a browser that blocks storage.
  await page.addInitScript(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('Blocked by the test', 'InvalidStateError')
    }
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await expect(chip(page, 'ins', 'Path to Exile')).toBeVisible()
  // The alert is in the page from the start, empty, so that screen readers read it out.
  const warning = page.getByRole('alert')
  await expect(warning).toHaveText('')

  await page.getByRole('button', { name: 'One more Kor Firewalker' }).click()
  await expect(warning).toBeVisible()
  await expect(warning).toContainText('Not saved')
})

test('takes the subtitle and the notes off the card with their switches', async ({ page }) => {
  const subtitle = page.getByRole('switch', { name: /^Subtitle On the card$/ })
  const notes = page.getByRole('switch', { name: /^Notes.* On the card$/ })
  await expect(subtitle).toBeChecked()
  await expect(notes).toBeChecked()

  await subtitle.focus()
  await page.keyboard.press('Space')
  await expect(subtitle).not.toBeChecked()
  // Off the card, the subtitle stays editable, like the notes: the text guide still has it.
  const field = page.getByRole('textbox', { name: 'Subtitle', exact: true })
  await expect(field).toBeEditable()
  await expect(field).toHaveAccessibleDescription(
    'Not printed: it stays here and in the text guide.',
  )

  await notes.focus()
  await page.keyboard.press('Space')
  await expect(notes).not.toBeChecked()
  await expect(page.getByText('Not printed: they stay here and in the text guide.')).toBeVisible()
})
