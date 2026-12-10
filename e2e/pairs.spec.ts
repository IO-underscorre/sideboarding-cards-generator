import type { Page } from '@playwright/test'
import { button, expect, openApp, savedMatchups, selectedTab, tabs, test } from './fixtures'

/**
 * Two-faced cards: two matchups printed on one card, on its two sides (double-faced) or side by
 * side on its front (split).
 */

const SAMPLE = ['Izzet Murktide', 'Hammer Time', 'Living End', 'Amulet Titan']

/** The dialog that asks what goes on the back. */
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Add a second face' })

/** The joined tabs of the split card `number`. */
const splitTabs = (page: Page, number: number) =>
  page.getByRole('group', { name: `Split card ${number}` }).getByRole('button')

/** The big preview of the card on show. */
const preview = (page: Page) =>
  page.getByRole('region', { name: 'Card previews' }).getByRole('img').first()

/** The joined tabs of the double-faced card `number`. */
const pairTabs = (page: Page, number: number) =>
  page.getByRole('group', { name: `Double-faced card ${number}` }).getByRole('button')

/** The position under the preview, as screen readers read it. */
const position = (page: Page) =>
  page.getByRole('region', { name: 'Card previews' }).locator('.position .sr-only')

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('adds a copy of the matchup on the back, and flips between the faces', async ({ page }) => {
  await button(page, 'Add a second face').click()
  const dfc = dialog(page).getByRole('radio', { name: 'Double-faced card' })
  await expect(dfc).toBeChecked()
  await expect(dfc).toBeFocused()
  await expect(dialog(page).getByRole('radio', { name: 'A copy of this matchup' })).toBeChecked()
  await dialog(page).getByRole('button', { name: 'Add' }).click()

  await expect(dialog(page)).toBeHidden()
  await expect(tabs(page)).toHaveText(['Izzet Murktide', ...SAMPLE])
  await expect(pairTabs(page, 1)).toHaveText(['Izzet Murktide', 'Izzet Murktide'])
  // The back is selected, and its tab has the focus that the dialog's button had.
  await expect(selectedTab(page)).toBeFocused()
  await expect(pairTabs(page, 1).nth(1)).toHaveAttribute('aria-current', 'true')
  await expect(page.getByText('Back of a double-faced card')).toBeVisible()
  await expect(position(page)).toHaveText('Card 1 of 4, back')
  // In the print sheet, front and back are framed together, the face on show marked.
  const frame = page.getByRole('region', { name: 'Print sheet' }).locator('.dfc')
  await expect(frame.getByRole('button')).toHaveCount(2)
  await expect(frame.getByRole('button', { name: 'Card 1, back: Izzet Murktide' })).toHaveAttribute(
    'aria-current',
    'true',
  )

  await button(page, 'Flip the card').click()
  await expect(pairTabs(page, 1).nth(0)).toHaveAttribute('aria-current', 'true')
  await expect(page.getByText('Front of a double-faced card')).toBeVisible()
  await expect(position(page)).toHaveText('Card 1 of 4, front')

  // The other cards have no back, and no button to flip.
  await page.getByRole('button', { name: 'Hammer Time', exact: true }).click()
  await expect(position(page)).toHaveText('Card 2 of 4')
  await expect(button(page, 'Flip the card')).toHaveCount(0)
})

test('puts another matchup of the deck on the back', async ({ page }) => {
  await button(page, 'Add a second face').click()
  const select = dialog(page).getByRole('combobox', { name: 'Matchup' })
  await expect(select).toBeDisabled()
  await dialog(page).getByRole('radio', { name: 'Another matchup of the deck' }).check()
  await select.selectOption({ label: 'Living End' })
  await dialog(page).getByRole('button', { name: 'Add' }).click()

  await expect(tabs(page)).toHaveText([
    'Izzet Murktide',
    'Living End',
    'Hammer Time',
    'Amulet Titan',
  ])
  await expect(pairTabs(page, 1)).toHaveText(['Izzet Murktide', 'Living End'])
  await expect(selectedTab(page)).toHaveText('Living End')
})

test('cancels with Esc, leaving the cards as they were', async ({ page }) => {
  await button(page, 'Add a second face').click()
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toBeHidden()
  await expect(tabs(page)).toHaveText(SAMPLE)
  await expect(button(page, 'Add a second face')).toBeFocused()
})

test('swaps the faces, separates them, and undoes', async ({ page }) => {
  await button(page, 'Add a second face').click()
  await dialog(page).getByRole('radio', { name: 'An empty matchup' }).check()
  await dialog(page).getByRole('button', { name: 'Add' }).click()
  await page.getByRole('textbox', { name: 'Opponent' }).fill('Burn mirror')

  await button(page, 'Swap front and back').click()
  await expect(pairTabs(page, 1)).toHaveText(['Burn mirror', 'Izzet Murktide'])
  await expect(page.getByText('Front of a double-faced card')).toBeVisible()
  await expect(button(page, 'Swap front and back')).toBeFocused()

  // The button that took the card apart is the one that added the face, in the same place.
  const actions = page.locator('.buttons.actions').getByRole('button')
  await expect(actions).toHaveText([
    'Move earlier',
    'Move later',
    'Duplicate',
    'Make two single cards',
    'Delete matchup',
  ])
  await button(page, 'Make two single cards').click()
  await expect(actions.nth(3)).toHaveText('Add a second face')
  await expect(page.getByRole('group', { name: /^Double-faced card/ })).toHaveCount(0)
  await expect(tabs(page)).toHaveText(['Burn mirror', ...SAMPLE])
  await expect(button(page, 'Add a second face')).toBeFocused()

  await button(page, 'Undo').click()
  await expect(pairTabs(page, 1)).toHaveText(['Burn mirror', 'Izzet Murktide'])
})

test('moves a double-faced card whole, and keeps it after a reload', async ({ page }) => {
  await button(page, 'Add a second face').click()
  await dialog(page).getByRole('button', { name: 'Add' }).click()

  await button(page, 'Move later').click()
  await expect(tabs(page)).toHaveText([
    'Hammer Time',
    'Izzet Murktide',
    'Izzet Murktide',
    'Living End',
    'Amulet Titan',
  ])
  await expect(pairTabs(page, 2)).toHaveCount(2)

  await expect
    .poll(() => savedMatchups(page))
    .toEqual(['Hammer Time', 'Izzet Murktide', 'Izzet Murktide', 'Living End', 'Amulet Titan'])
  await page.reload()
  await expect(pairTabs(page, 2)).toHaveText(['Izzet Murktide', 'Izzet Murktide'])
})

test('leaves the front as a single card when the back is deleted', async ({ page }) => {
  await button(page, 'Add a second face').click()
  await dialog(page).getByRole('button', { name: 'Add' }).click()
  await button(page, 'Delete matchup').click()
  await expect(tabs(page)).toHaveText(SAMPLE)
  await expect(page.getByRole('group', { name: /^Double-faced card/ })).toHaveCount(0)
  await expect(button(page, 'Add a second face')).toBeVisible()
})

test.describe('split cards', () => {
  test('puts both halves on the front, turned to read in the preview', async ({ page }) => {
    await button(page, 'Add a second face').click()
    const split = dialog(page).getByRole('radio', { name: 'Split card' })
    await expect(split).toHaveAccessibleDescription(
      'Both faces on the front, side by side and smaller: only the title, the subtitle and the cards in and out.',
    )
    await split.check()
    await dialog(page).getByRole('button', { name: 'Add' }).click()

    await expect(splitTabs(page, 1)).toHaveText(['Izzet Murktide', 'Izzet Murktide'])
    await expect(page.getByText('Right half of a split card')).toBeVisible()
    await expect(
      page.getByText('Each half prints only the title, the subtitle and the cards in and out.'),
    ).toBeVisible()
    await expect(position(page)).toHaveText('Card 1 of 4, right half')
    await expect(preview(page)).toHaveAccessibleName(
      'Preview of the split card for Izzet Murktide and Izzet Murktide',
    )
    const box = await preview(page).boundingBox()
    expect(box && box.width > box.height).toBe(true)
    // Both halves are on show: nothing to flip.
    await expect(button(page, 'Flip the card')).toHaveCount(0)

    // A half prints no image and no notes; the notes stay for the text guide.
    await expect(button(page, 'Add image')).toHaveCount(0)
    await expect(page.getByRole('switch', { name: /^Notes/ })).toHaveCount(0)
    await expect(page.getByRole('textbox', { name: 'Notes' })).toHaveAccessibleDescription(
      'Not printed on a split card: they stay here and in the text guide.',
    )

    // One card to print, with no back.
    const sheet = page.getByRole('region', { name: 'Print sheet' })
    await expect(sheet).toContainText('4 cards · 1 sheet')
    // One thumbnail for the card, both halves on it, as it is printed.
    await expect(
      sheet.getByRole('button', { name: 'Split card 1: Izzet Murktide and Izzet Murktide' }),
    ).toHaveAttribute('aria-current', 'true')
    await expect(sheet.getByRole('button', { name: /half/ })).toHaveCount(0)
    await expect(sheet.locator('.thumbs > button')).toHaveCount(4)
    await button(page, 'Print options').click()
    await expect(
      page.getByRole('dialog', { name: 'Print options' }).getByRole('combobox', {
        name: 'Double-faced cards',
      }),
    ).toHaveCount(0)
  })

  test('turns a double-faced card into a split card and back, and swaps the halves', async ({
    page,
  }) => {
    await button(page, 'Add a second face').click()
    await dialog(page).getByRole('radio', { name: 'An empty matchup' }).check()
    await dialog(page).getByRole('button', { name: 'Add' }).click()
    await page.getByRole('textbox', { name: 'Opponent' }).fill('Burn mirror')

    await button(page, 'Make it a split card').click()
    await expect(splitTabs(page, 1)).toHaveText(['Izzet Murktide', 'Burn mirror'])
    await expect(button(page, 'Make it double-faced')).toBeFocused()
    await button(page, 'Swap the halves').click()
    await expect(splitTabs(page, 1)).toHaveText(['Burn mirror', 'Izzet Murktide'])
    // The PNG is the whole card, named after both halves.
    const download = page.waitForEvent('download')
    await button(page, 'Download PNG').click()
    expect((await download).suggestedFilename()).toBe(
      'boros-burn-vs-burn-mirror-izzet-murktide.png',
    )
    await expect(page.getByText('Left half of a split card')).toBeVisible()

    await button(page, 'Make it double-faced').click()
    await expect(pairTabs(page, 1)).toHaveText(['Burn mirror', 'Izzet Murktide'])
    await expect(button(page, 'Add image')).toBeVisible()
    await button(page, 'Undo').click()
    await expect(splitTabs(page, 1)).toHaveText(['Burn mirror', 'Izzet Murktide'])
  })
})
