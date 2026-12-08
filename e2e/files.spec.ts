import { readFile } from 'node:fs/promises'
import {
  button,
  deckSelect,
  expect,
  openApp,
  openSettings,
  sampleNote,
  tabs,
  test,
} from './fixtures'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('downloads the selected card as a PNG', async ({ page }) => {
  const download = page.waitForEvent('download')
  await button(page, 'Download PNG').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('boros-burn-vs-izzet-murktide.png')
  const bytes = await readFile(await file.path())
  expect(bytes.subarray(1, 4).toString()).toBe('PNG')
})

test('downloads the print sheet as a PDF', async ({ page }) => {
  const download = page.waitForEvent('download')
  await button(page, 'Download PDF').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('boros-burn-sideboard-a4.pdf')
  const bytes = await readFile(await file.path())
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-')
})

test('lays the PDF out as chosen, starting from full A4 sheets with crop marks', async ({
  page,
}) => {
  const sheet = page.getByRole('region', { name: 'Print sheet' })
  const paper = page.getByRole('combobox', { name: 'Paper size' })
  const cards = page.getByRole('combobox', { name: 'Cards per sheet' })
  const guides = page.getByRole('combobox', { name: 'Cutting guides' })
  await expect(paper).toHaveValue('a4')
  await expect(cards).toHaveValue('9')
  await expect(guides).toHaveValue('marks')
  await expect(sheet).toContainText('4 cards · 1 sheet')

  // A page as big as the card holds one card and has no room for guides.
  await paper.selectOption({ label: 'One card per page (63 × 88 mm)' })
  await expect(sheet).toContainText('4 cards · 4 sheets')
  await expect(sheet).toContainText('Each card on a page of its own')
  await expect(cards).toBeHidden()
  await expect(guides).toBeHidden()

  await paper.selectOption({ label: 'US Letter (8.5 × 11 in)' })
  await expect(cards).toHaveValue('9')
  await cards.selectOption('2')
  await expect(sheet).toContainText('4 cards · 2 sheets')
  await guides.selectOption({ label: 'Card outlines' })
  await expect(sheet).toContainText('cut along the guides')

  const download = page.waitForEvent('download')
  await button(page, 'Download PDF').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('boros-burn-sideboard-letter.pdf')
  const text = (await readFile(await file.path())).toString('latin1')
  expect(text).toContain('/MediaBox [0 0 612.00 792.00]')
  expect(text).toContain('/Count 2')
  expect(text).toContain(' re S')

  await guides.selectOption({ label: 'None' })
  await expect(sheet).toContainText('print at 100% (not “fit to page”).')
  await expect(sheet).not.toContainText('cut along')

  // A new paper starts again from all the cards it holds.
  await paper.selectOption('a3')
  await expect(cards).toHaveValue('18')
})

test('starts the PDF with the index card only when its switch is on', async ({ page }) => {
  const sheet = page.getByRole('region', { name: 'Print sheet' })
  const index = sheet.getByRole('switch', { name: 'Index card' })
  const thumbnail = sheet.getByRole('img', { name: 'Index card' })
  /** How many cards the PDF downloaded now holds. */
  const cardsInPdf = async () => {
    const download = page.waitForEvent('download')
    await button(page, 'Download PDF').click()
    const text = (await readFile(await (await download).path())).toString('latin1')
    return text.match(/\/Subtype \/Image/g)?.length ?? 0
  }

  await expect(index).not.toBeChecked()
  await expect(thumbnail).toHaveCount(0)
  expect(await cardsInPdf()).toBe(4)

  await index.focus()
  await page.keyboard.press('Space')
  await expect(sheet).toContainText('5 cards · 1 sheet')
  await expect(thumbnail).toBeVisible()
  expect(await cardsInPdf()).toBe(5)

  // The index card follows the deck: a new matchup is one more card in the PDF.
  await button(page, 'Add a matchup').click()
  await expect(sheet).toContainText('6 cards · 1 sheet')
})

test('restores a deleted deck from an exported backup', async ({ page }) => {
  await button(page, 'Edit deck').click()
  await page.getByRole('textbox', { name: 'Deck name' }).fill('My Burn')
  await button(page, 'Done').click()

  await openSettings(page)
  const download = page.waitForEvent('download')
  await button(page, 'Export backup').click()
  const backup = await (await download).path()
  await page.keyboard.press('Escape')

  await button(page, 'More deck actions').click()
  await button(page, 'Delete deck').click()
  await expect(deckSelect(page)).toHaveText('New deck')

  await openSettings(page)
  await page.locator('input[type="file"][accept*="json"]').setInputFiles(backup)
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeHidden()
  await expect(page.locator('.toast')).toContainText('Deck imported.')
  await expect(deckSelect(page).locator('option:checked')).toHaveText('My Burn')
  await expect(tabs(page)).toHaveCount(4)
})

test('lets the decks of a backup take the untouched sample’s place', async ({ page }) => {
  await page.locator('input[type="file"][accept*="json"]').setInputFiles({
    name: 'mono-red.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ name: 'Mono Red', matchups: [{ name: 'Tron' }] })),
  })
  await expect(page.locator('.toast')).toContainText('Deck imported.')
  await expect(deckSelect(page).locator('option')).toHaveText(['Mono Red'])
  await expect(sampleNote(page)).toBeHidden()
})

test('refuses a file that is not a backup', async ({ page }) => {
  await page.locator('input[type="file"][accept*="json"]').setInputFiles({
    name: 'notes.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"hello": "world"}'),
  })
  await expect(page.locator('.toast')).toContainText('Invalid file')
})
