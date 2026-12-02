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
  await button(page, 'Download A4 PDF').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('boros-burn-sideboard.pdf')
  const bytes = await readFile(await file.path())
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-')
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
