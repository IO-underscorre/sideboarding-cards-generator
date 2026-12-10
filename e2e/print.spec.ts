import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import { button, expect, openApp, openPrintOptions, test } from './fixtures'

/** Print options: what the PDF holds, how it is laid out, and where the backs go. */

/** The print sheet, under the previews. */
const sheet = (page: Page) => page.getByRole('region', { name: 'Print sheet' })

/** The text of the PDF the print sheet downloads now, its images aside. */
async function downloadPdf(page: Page): Promise<string> {
  const download = page.waitForEvent('download')
  await button(page, 'Download PDF').click()
  return (await readFile(await (await download).path())).toString('latin1')
}

/** How many card images the PDF holds. */
const images = (pdf: string) => pdf.match(/\/Subtype \/Image/g)?.length ?? 0

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('lays the PDF out as chosen, starting from full A4 sheets with crop marks', async ({
  page,
}) => {
  // Five cards, one of them double-faced, with its back as a card of its own.
  await expect(sheet(page)).toContainText('6 cards · 1 sheet')
  await expect(sheet(page)).toContainText('A4 (210 × 297 mm) · 9 per sheet · Crop marks')

  const dialog = await openPrintOptions(page)
  const paper = dialog.getByRole('combobox', { name: 'Paper size' })
  const cards = dialog.getByRole('combobox', { name: 'Cards per sheet' })
  const guides = dialog.getByRole('combobox', { name: 'Cutting guides' })
  await expect(paper).toHaveValue('a4')
  await expect(cards).toHaveValue('9')
  await expect(guides).toHaveValue('marks')
  await expect(guides).toHaveAccessibleDescription(
    'Short lines outside the cards, in line with their edges, as print shops use.',
  )

  // A page as big as the card holds one card and has no room for guides: both fields stay in
  // their place, disabled, and say why.
  await paper.selectOption({ label: 'One card per page (63 × 88 mm)' })
  await expect(sheet(page)).toContainText('6 cards · 6 sheets')
  await expect(sheet(page)).toContainText('Each card on a page of its own')
  await expect(cards).toBeDisabled()
  await expect(cards).toHaveValue('1')
  await expect(cards).toHaveAccessibleDescription(
    'With One card per page, each page holds a single card.',
  )
  await expect(guides).toBeDisabled()
  await expect(guides).toHaveValue('none')
  await expect(guides).toHaveAccessibleDescription(
    'With One card per page, the page is the card: it has no margins for guides.',
  )

  // Back on paper with margins, the guides chosen before come back.
  await paper.selectOption({ label: 'US Letter (8.5 × 11 in)' })
  await expect(cards).toBeEnabled()
  await expect(cards).toHaveValue('9')
  await expect(guides).toHaveValue('marks')
  await cards.selectOption('2')
  await expect(sheet(page)).toContainText('6 cards · 4 sheets')
  await guides.selectOption({ label: 'Card outlines' })
  await expect(guides).toHaveAccessibleDescription(
    'A thin line around every card, for cutting with scissors.',
  )
  await expect(dialog.getByRole('img', { name: 'Preview of page 1 of 4' })).toBeVisible()
  await button(page, 'Done').click()
  await expect(dialog).toBeHidden()
  await expect(button(page, 'Print options')).toBeFocused()
  await expect(sheet(page)).toContainText('cut along the guides')

  const download = page.waitForEvent('download')
  await button(page, 'Download PDF').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('boros-burn-sideboard-letter.pdf')
  const text = (await readFile(await file.path())).toString('latin1')
  expect(text).toContain('/MediaBox [0 0 612.00 792.00]')
  expect(text).toContain('/Count 4')
  expect(text).toContain(' l S')

  await openPrintOptions(page)
  await guides.selectOption({ label: 'None' })
  // A new paper starts again from all the cards it holds.
  await paper.selectOption('a3')
  await expect(cards).toHaveValue('18')
  await page.keyboard.press('Escape')
  await expect(sheet(page)).toContainText('print at 100% (not “fit to page”).')
  await expect(sheet(page)).not.toContainText('cut along')
  expect(await downloadPdf(page)).not.toContain(' l S')
})

test('starts the PDF with the index card only when its switch is on', async ({ page }) => {
  const thumbnail = sheet(page).getByRole('img', { name: 'Index card' })
  await expect(thumbnail).toHaveCount(0)
  expect(images(await downloadPdf(page))).toBe(6)

  const dialog = await openPrintOptions(page)
  const index = dialog.getByRole('switch', { name: 'Index card' })
  await expect(index).not.toBeChecked()
  await index.focus()
  await page.keyboard.press('Space')
  await expect(index).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(sheet(page)).toContainText('7 cards · 1 sheet')
  await expect(sheet(page)).toContainText('Index card')
  await expect(thumbnail).toBeVisible()
  expect(images(await downloadPdf(page))).toBe(7)

  // The index card follows the deck: a new matchup is one more card in the PDF.
  await button(page, 'Add a matchup').click()
  await expect(sheet(page)).toContainText('8 cards · 1 sheet')
})

test('explains every choice of a select behind its “i”, closed again with Esc', async ({
  page,
}) => {
  const dialog = await openPrintOptions(page)
  const info = dialog.getByRole('button', { name: 'What the choices of “Cutting guides” do' })
  const explanation = dialog.getByText('Lines from every card edge to the edge of the paper')
  await expect(info).toHaveAttribute('aria-expanded', 'false')
  await expect(explanation).toBeHidden()

  await info.click()
  await expect(info).toHaveAttribute('aria-expanded', 'true')
  await expect(explanation).toBeVisible()
  await expect(dialog.getByRole('definition')).toHaveCount(4)
  // The chosen one says so; the hint under the select stays, the explanation floating over it.
  await expect(dialog.getByRole('term').filter({ hasText: 'chosen' })).toHaveText(
    /^Crop marks\s*chosen$/,
  )
  await expect(
    dialog.getByText('Short lines outside the cards').filter({ visible: true }),
  ).toHaveCount(2)

  // Esc closes the explanation first, and the dialog only with a second press.
  await page.keyboard.press('Escape')
  await expect(explanation).toBeHidden()
  await expect(info).toBeFocused()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('remembers the print options in this browser', async ({ page }) => {
  const dialog = await openPrintOptions(page)
  await dialog.getByRole('combobox', { name: 'Paper size' }).selectOption('a3')
  await dialog.getByRole('combobox', { name: 'Cards per sheet' }).selectOption('12')
  await dialog.getByRole('combobox', { name: 'Cutting guides' }).selectOption('lines')
  await dialog.getByRole('switch', { name: 'Index card' }).focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('Escape')

  await page.reload()
  await expect(sheet(page)).toContainText(
    'A3 (297 × 420 mm) · 12 per sheet · Lines to the edge · Back next to the front · Index card',
  )
  await openPrintOptions(page)
  await expect(dialog.getByRole('combobox', { name: 'Paper size' })).toHaveValue('a3')
  await expect(dialog.getByRole('combobox', { name: 'Cards per sheet' })).toHaveValue('12')
  await expect(dialog.getByRole('combobox', { name: 'Cutting guides' })).toHaveValue('lines')
  await expect(dialog.getByRole('switch', { name: 'Index card' })).toBeChecked()
})

test.describe('double-faced cards', () => {
  test('asks where the backs go only for a deck that has some', async ({ page }) => {
    let dialog = await openPrintOptions(page)
    const backs = dialog.getByRole('combobox', { name: 'Double-faced cards' })
    await expect(backs).toHaveValue('beside')
    await expect(backs).toHaveAccessibleDescription(
      'Cut them out and put them back to back in one sleeve.',
    )
    // Folded pairs need margins: a page as big as the card has none.
    await expect(backs.locator('option')).toHaveCount(3)
    await dialog.getByRole('combobox', { name: 'Paper size' }).selectOption('card')
    await expect(backs.locator('option')).toHaveCount(2)
    await expect(backs.locator('option[value="fold"]')).toHaveCount(0)
    await page.keyboard.press('Escape')

    // Once the sample's double-faced card is two single cards, there are no backs to place.
    await page.getByRole('button', { name: 'Boros Energy' }).first().click()
    await button(page, 'Make two single cards').click()
    dialog = await openPrintOptions(page)
    await expect(dialog.getByRole('combobox', { name: 'Double-faced cards' })).toHaveCount(0)
  })

  test('puts the back next to its front', async ({ page }) => {
    // Five cards to sleeve, one of them with its back as a card of its own.
    await expect(sheet(page)).toContainText('6 cards · 1 sheet')
    await expect(sheet(page)).toContainText('Back next to the front')
    const pdf = await downloadPdf(page)
    expect(images(pdf)).toBe(6)
    expect(pdf).toContain('/Count 1')
  })

  test('joins front and back to fold, on pages of their own', async ({ page }) => {
    const dialog = await openPrintOptions(page)
    await dialog.getByRole('combobox', { name: 'Double-faced cards' }).selectOption('fold')
    await expect(dialog.getByRole('img', { name: 'Preview of page 1 of 2' })).toBeVisible()
    await dialog.getByRole('button', { name: 'Next page' }).click()
    await expect(dialog.getByRole('img', { name: 'Preview of page 2 of 2' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Next page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await page.keyboard.press('Escape')

    await expect(sheet(page)).toContainText('5 cards · 2 sheets')
    const pdf = await downloadPdf(page)
    expect(pdf).toContain('/Count 2')
    expect(pdf).toContain('[3 2] 0 d')
  })

  test('puts the backs on the other side of the sheet, moved as asked', async ({ page }) => {
    const dialog = await openPrintOptions(page)
    await dialog
      .getByRole('combobox', { name: 'Double-faced cards' })
      .selectOption('Back on the other side of the sheet')
    const offset = dialog.getByRole('group', { name: 'Move the backs' })
    const right = offset.getByRole('spinbutton', { name: 'To the right (mm)' })
    await expect(right).toHaveValue('0')
    // Kept within 5 mm once the field is left.
    await right.fill('9')
    await page.keyboard.press('Tab')
    await expect(right).toHaveValue('5')
    await offset.getByRole('spinbutton', { name: 'Down (mm)' }).fill('-1.5')
    await page.keyboard.press('Tab')
    await expect(
      dialog.getByRole('img', { name: 'Preview of page 2 of 2, the back of the sheet' }),
    ).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Next page' }).click()
    await expect(
      dialog.getByRole('img', { name: 'Preview of page 2 of 2, the back of the sheet' }),
    ).toBeVisible()
    await page.keyboard.press('Escape')

    await expect(sheet(page)).toContainText('5 cards · 1 sheet')
    await expect(sheet(page)).toContainText('Print double-sided, flipping on the long edge.')
    const pdf = await downloadPdf(page)
    expect(pdf).toContain('/Count 2')
    expect(images(pdf)).toBe(6)
  })
})
