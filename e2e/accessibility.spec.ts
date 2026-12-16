import type { Locator, Page } from '@playwright/test'
import { expectNoAxeViolations as expectNoViolations } from './axe'
import { SUPPORTED_LOCALES } from '../src/i18n/locales'
import {
  MESSAGES,
  button,
  chip,
  copies,
  deckMenuItem,
  expect,
  openApp,
  openPrintOptions,
  openSettings,
  sampleNote,
  selectedTab,
  test,
} from './fixtures'

/**
 * Accessibility: axe on every state of the app (every other test also ends with an axe scan,
 * see fixtures.ts), and what axe can't see — where the focus goes, what screen readers hear,
 * high contrast mode, small screens. "Accessibility checks" in TESTING.md says how they fit with
 * the other checks, and ACCESSIBILITY.md what still needs a person with a screen reader.
 */

/** A 1×1 PNG, for the card image. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

/** What the live region for screen readers is reading out, once it says `text`. */
const announcement = (page: Page, text: string) =>
  page.getByRole('status').filter({ hasText: text })

/** The site bar's Undo. */
const undo = (page: Page) => page.getByRole('banner').getByRole('button', { name: 'Undo' })

/** The notes of the first deck's first matchup, as saved in IndexedDB (null before a save). */
const savedNotes = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string | null>((resolve, reject) => {
        const open = indexedDB.open('sideboarding-cards-generator')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const read = open.result.transaction('kv').objectStore('kv').get('state')
          read.onerror = () => reject(read.error)
          read.onsuccess = () => {
            const state = read.result as { decks?: { matchups: { notes: string }[] }[] } | undefined
            resolve(state?.decks?.[0]?.matchups[0]?.notes ?? null)
            open.result.close()
          }
        }
      }),
  )

/** Whether the page scrolls sideways, and whether the site's title is cut. */
const reflow = (page: Page) =>
  page.evaluate(() => {
    const title = document.querySelector('h1')
    return {
      sideways: document.documentElement.scrollWidth > window.innerWidth,
      titleCut: title ? title.scrollWidth > title.clientWidth : true,
    }
  })

/** WCAG 1.4.12: line height 1.5, paragraph spacing 2em, letter 0.12em, word 0.16em. */
const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`

/** The texts of the controls, labels, headings and paragraphs that their own box cuts off. */
const cutTexts = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button, label, h1, h2, h3, p, select')]
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 1)
      .filter((el) => {
        const style = getComputedStyle(el)
        const clips = [style.overflowX, style.overflowY].some((o) => o === 'hidden' || o === 'clip')
        return (
          clips && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        )
      })
      .map((el) => el.textContent?.trim()),
  )

/**
 * The parts of the open dialog that scroll or cut their content sideways, by class: a dialog
 * scrolls only up and down. Fields and the screen-reader-only texts don't count.
 */
const dialogSideways = (page: Page) =>
  page.locator('dialog[open]').evaluate((dialog) =>
    [dialog, ...dialog.querySelectorAll('*')]
      .filter((el): el is HTMLElement => el instanceof HTMLElement)
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 1)
      .filter((el) => !el.matches('input, select, textarea'))
      .filter((el) => getComputedStyle(el).overflowX !== 'visible')
      .filter((el) => el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.className || el.tagName),
  )

/** The names of the buttons, in the page or an open dialog, whose text spills out of them. */
const spilledButtons = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button')]
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 1)
      .filter((el) => el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.getAttribute('aria-label') ?? el.textContent?.trim()),
  )

/** The explanation behind an "i" that is open, floating over the page. */
const openTip = (page: Page) => page.locator('.info-tip:popover-open')

/**
 * Opens, one at a time, each explanation behind an "i" shown in `scope` (not those of a closed
 * dialog inside it), checks that it floats whole inside the window, runs `check` while it is
 * open, and closes it again. Only one can be open at a time: opening one closes the others.
 */
async function eachExplanation(
  scope: Locator,
  check: (name: string) => Promise<void>,
): Promise<void> {
  const page = scope.page()
  for (const info of await scope
    .locator('button.info[aria-controls]')
    .filter({ visible: true })
    .all()) {
    const name = (await info.getAttribute('aria-label')) ?? ''
    await info.click()
    await expect(info).toHaveAttribute('aria-expanded', 'true')
    await expect(openTip(page), name).toBeInViewport({ ratio: 1 })
    await check(name)
    await info.click()
    await expect(info).toHaveAttribute('aria-expanded', 'false')
  }
}

test.describe('axe finds no violations', () => {
  test('on the page, in both themes, wide and on phones', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.emulateMedia({ colorScheme: 'light' })
    await openApp(page)
    await expectNoViolations(page, 'wide, light theme')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expectNoViolations(page, 'wide, dark theme')

    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 390, height: 844 })
    await expectNoViolations(page, 'phone')
    await page.setViewportSize({ width: 320, height: 640 })
    await expectNoViolations(page, '320px')
  })

  test('in every dialog and in the deck menu', async ({ page }) => {
    await openApp(page)
    await openSettings(page)
    await expectNoViolations(page, 'Settings')
    await page.keyboard.press('Escape')

    await button(page, 'About & privacy').click()
    await expectNoViolations(page, 'About & privacy')
    await page.keyboard.press('Escape')

    await button(page, 'Edit deck').click()
    await expectNoViolations(page, 'Edit deck')
    await page.keyboard.press('Escape')

    await button(page, 'Add a second face').click()
    await expectNoViolations(page, 'Add a second face')
    await page.keyboard.press('Escape')

    await openPrintOptions(page)
    await expectNoViolations(page, 'Print options')
    await page.keyboard.press('Escape')

    await button(page, 'More deck actions').click()
    await expectNoViolations(page, 'deck menu')
  })

  test('in the other states of the editor', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await openApp(page)
    for (const name of [/^Subtitle/, /^Notes/]) {
      await page.getByRole('switch', { name }).focus()
      await page.keyboard.press('Space')
    }
    await button(page, 'Delete matchup').click()
    await expect(page.locator('.toast')).toContainText('Matchup deleted.')
    await expectNoViolations(page, 'switches off, toast')

    await button(page, 'More deck actions').click()
    await button(page, 'New deck').click()
    await page.keyboard.press('Escape')
    await expectNoViolations(page, 'new deck, no list')
    await button(page, 'Delete matchup').click()
    await expect(button(page, 'Add the first one')).toBeVisible()
    await expectNoViolations(page, 'no matchups')
  })

  test('with a double-faced card, in both themes and on phones', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await openApp(page)
    await button(page, 'Add a second face').click()
    await page.getByRole('dialog').getByRole('button', { name: 'Add' }).click()
    await expect(page.getByText('Back of a double-faced card')).toBeVisible()
    await expectNoViolations(page, 'double-faced card, light theme')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expectNoViolations(page, 'double-faced card, dark theme')
    await page.setViewportSize({ width: 320, height: 640 })
    await expectNoViolations(page, 'double-faced card, 320px')
    expect(await reflow(page)).toEqual({ sideways: false, titleCut: false })
  })

  test('with a split card, in both themes and on phones', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await openApp(page)
    await button(page, 'Add a second face').click()
    await page.getByRole('dialog').getByRole('radio', { name: 'Split card' }).check()
    await page.getByRole('dialog').getByRole('button', { name: 'Add' }).click()
    await expect(page.getByText('Right half of a split card')).toBeVisible()
    await expectNoViolations(page, 'split card, light theme')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expectNoViolations(page, 'split card, dark theme')
    await page.setViewportSize({ width: 320, height: 640 })
    await expectNoViolations(page, 'split card, 320px')
    expect(await reflow(page)).toEqual({ sideways: false, titleCut: false })
    expect(await spilledButtons(page)).toEqual([])
  })

  test('in Print options, with every choice and explanation shown, in both themes', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await openApp(page)
    const dialog = await openPrintOptions(page)
    await dialog.getByRole('combobox', { name: 'Double-faced cards' }).selectOption('duplex')
    await expectNoViolations(page, 'Print options, light theme')
    await eachExplanation(dialog, async (name) => {
      await expectNoViolations(page, `${name}, light theme`)
      await page.emulateMedia({ colorScheme: 'dark' })
      await expectNoViolations(page, `${name}, dark theme`)
      await page.emulateMedia({ colorScheme: 'light' })
    })
    await page.setViewportSize({ width: 320, height: 640 })
    expect(await dialogSideways(page)).toEqual([])
    expect(await spilledButtons(page)).toEqual([])
    await expectNoViolations(page, 'Print options, 320px')
    await eachExplanation(dialog, async (name) => {
      expect(await dialogSideways(page), name).toEqual([])
      await expectNoViolations(page, `${name}, 320px`)
    })

    // One card per page disables cards per sheet and guides, and their hints say why.
    await dialog.getByRole('combobox', { name: 'Paper size' }).selectOption('card')
    await expect(dialog.getByRole('combobox', { name: 'Cutting guides' })).toBeDisabled()
    await expectNoViolations(page, 'Print options, one card per page')
  })

  test('with the explanations behind every “i” open, in both themes and on phones', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await openApp(page)
    /** Scans the page with the explanation `name` open, in both themes. */
    const inBothThemes = async (name: string) => {
      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme })
        await expectNoViolations(page, `${name}, ${colorScheme} theme`)
      }
    }
    const editor = page.getByRole('main')
    const opened: string[] = []
    await eachExplanation(editor, async (name) => {
      opened.push((await openTip(page).textContent()) ?? '')
      await inBothThemes(name)
    })
    expect(opened).toEqual([
      expect.stringContaining('A line under the title'),
      expect.stringContaining('Printed under the plan'),
    ])

    for (const [opener, title] of [
      ['Edit deck', 'Edit deck'],
      ['Add a second face', 'Add a second face'],
    ]) {
      await button(page, opener).click()
      const dialog = page.getByRole('dialog', { name: title })
      await eachExplanation(dialog, inBothThemes)
      await page.setViewportSize({ width: 320, height: 640 })
      await eachExplanation(dialog, async (name) => {
        expect(await dialogSideways(page), name).toEqual([])
        await expectNoViolations(page, `${name}, 320px`)
      })
      await page.setViewportSize({ width: 1280, height: 720 })
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
    }
  })

  test('with the warning that the decks are not saved', async ({ page }) => {
    await page.addInitScript(() => {
      IDBObjectStore.prototype.put = () => {
        throw new DOMException('Blocked by the test', 'InvalidStateError')
      }
    })
    await openApp(page)
    await page.getByRole('button', { name: 'One more Path to Exile' }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expectNoViolations(page, 'save failed')
  })
})

test.describe('keyboard', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page)
  })

  test('skips the bars and previews with the first Tab', async ({ page }) => {
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to the matchup editor' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(button(page, 'Izzet Prowess')).toBeFocused()
  })

  test('keeps the focus when the editor is rebuilt for another card', async ({ page }) => {
    await button(page, 'Duplicate').focus()
    await page.keyboard.press('Enter')
    await expect(selectedTab(page)).toBeFocused()
    await expect(selectedTab(page)).toHaveText('Izzet Prowess (copy)')

    await button(page, 'Delete matchup').focus()
    await page.keyboard.press('Enter')
    await expect(selectedTab(page)).toBeFocused()
    await expect(selectedTab(page)).toHaveText('Izzet Prowess')

    // ← → pressed on a button of the editor move to another card, and rebuild the editor too.
    await page.getByRole('button', { name: 'One more Path to Exile' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(selectedTab(page)).toBeFocused()
    await expect(selectedTab(page)).toHaveText('Boros Energy')
  })

  test('keeps the focus on buttons that their own action makes unavailable', async ({ page }) => {
    await button(page, 'Affinity').click()
    const earlier = button(page, 'Move earlier')
    await earlier.focus()
    for (let i = 0; i < 3; i++) await page.keyboard.press('Enter')
    await expect(earlier).toBeFocused()
    await expect(earlier).toHaveAttribute('aria-disabled', 'true')

    await undo(page).focus()
    for (let i = 0; i < 4; i++) await page.keyboard.press('Enter')
    await expect(undo(page)).toBeFocused()
    await expect(undo(page)).toHaveAttribute('aria-disabled', 'true')

    const pdf = button(page, 'Download PDF')
    await pdf.focus()
    const download = page.waitForEvent('download')
    await page.keyboard.press('Enter')
    await download
    await expect(pdf).toBeFocused()
  })

  test('moves the focus to "Add image" when the image is removed', async ({ page }) => {
    await page.locator('input[type="file"][accept="image/*"]').setInputFiles({
      name: 'art.png',
      mimeType: 'image/png',
      buffer: PNG,
    })
    await button(page, 'Remove image').focus()
    await page.keyboard.press('Enter')
    await expect(button(page, 'Add image')).toBeFocused()
  })

  test('puts the focus on the deck selector after naming a new deck', async ({ page }) => {
    await button(page, 'More deck actions').focus()
    await page.keyboard.press('Enter')
    await expect(deckMenuItem(page, 'New deck')).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.type('Mono Red')
    await page.keyboard.press('Escape')
    const select = page.getByRole('combobox', { name: 'Deck' })
    await expect(select).toBeFocused()
    await expect(select.locator('option:checked')).toHaveText('Mono Red')
  })

  test('puts the focus on the deck selector after a new deck from the sample’s note, which is gone', async ({
    page,
  }) => {
    await button(page, 'New deck').focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('textbox', { name: 'Deck name' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(sampleNote(page)).toBeHidden()
    await expect(page.getByRole('combobox', { name: 'Deck' })).toBeFocused()
  })

  test('leaves the page behind an open dialog alone', async ({ page }) => {
    await page.getByRole('button', { name: 'One more Path to Exile' }).click()
    await button(page, 'About & privacy').click()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Control+z')
    await page.keyboard.press('Escape')
    await expect(selectedTab(page)).toHaveText('Izzet Prowess')
    await expect(copies(chip(page, 'ins', 'Path to Exile'))).toHaveText('1')
  })

  test('closes the toast with Esc', async ({ page }) => {
    await button(page, 'Delete matchup').click()
    const toast = page.locator('.toast')
    await expect(toast).toContainText('Matchup deleted.')
    await page.keyboard.press('Escape')
    await expect(toast.getByRole('status')).toHaveText('')
    await expect(toast.getByRole('button', { name: 'Undo' })).toHaveCount(0)
  })

  test('gives the focus back when the toast closes under it', async ({ page }) => {
    const toastUndo = page.locator('.toast').getByRole('button', { name: 'Undo' })
    const png = button(page, 'Download PNG')

    // Undo in the toast, then Esc: the focus goes back where it came from.
    await button(page, 'Delete matchup').click()
    await png.focus()
    await toastUndo.focus()
    await page.keyboard.press('Enter')
    await expect(selectedTab(page)).toHaveText('Izzet Prowess')
    await expect(png).toBeFocused()

    await button(page, 'Delete matchup').click()
    await png.focus()
    await toastUndo.focus()
    await page.keyboard.press('Escape')
    await expect(toastUndo).toHaveCount(0)
    await expect(png).toBeFocused()

    // The undo rebuilds the editor the focus came from: the focus goes to the editor.
    await button(page, 'Delete matchup').click()
    await button(page, 'Delete matchup').focus()
    await toastUndo.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()
    // Izzet Prowess is gone, its deletion kept: the tab that comes first is the one restored.
    await page.keyboard.press('Tab')
    await expect(selectedTab(page)).toBeFocused()
    await expect(selectedTab(page)).toHaveText('Boros Energy')
  })
})

test.describe('screen readers', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page)
  })

  test('hear, on New deck in the sample’s note, that the new deck takes the sample’s place', async ({
    page,
  }) => {
    await expect(button(page, 'New deck')).toHaveAccessibleDescription(MESSAGES.en.deck.sample)
  })

  test('hear a field’s hint under it, and its explanation floating over the form', async ({
    page,
  }) => {
    await button(page, 'Edit deck').click()
    const dialog = page.getByRole('dialog', { name: 'Edit deck' })
    const list = dialog.getByRole('textbox', { name: 'Deck list' })
    const hint = dialog.getByText(MESSAGES.en.deck.listHint)
    const info = dialog.getByRole('button', { name: 'More about “Deck list”' })
    const explanation = dialog.getByText(MESSAGES.en.deck.listInfo.formats)
    await expect(hint).toBeVisible()
    await expect(list).toHaveAccessibleDescription(/One card per line.*every matchup\.$/)
    await expect(explanation).toBeHidden()
    await info.scrollIntoViewIfNeeded()
    const before = await list.boundingBox()

    await info.click()
    await expect(info).toHaveAttribute('aria-expanded', 'true')
    await expect(explanation).toBeVisible()
    // The explanation moves nothing: the hint stays where it was, and so does the list.
    await expect(hint).toBeVisible()
    expect(await list.boundingBox()).toEqual(before)

    // Esc hides the explanation, keeps the focus on its button, and leaves the dialog open.
    await page.keyboard.press('Escape')
    await expect(explanation).toBeHidden()
    await expect(info).toHaveAttribute('aria-expanded', 'false')
    await expect(info).toBeFocused()
    await expect(dialog).toBeVisible()
  })

  test('hear how many copies of a card are in the plan, and the balance after a change', async ({
    page,
  }) => {
    const more = page.getByRole('button', { name: 'One more Path to Exile' })
    await expect(more).toHaveAccessibleDescription('0 of 2 coming in')
    await more.click()
    await expect(more).toHaveAccessibleDescription('1 of 2 coming in')
    await expect(
      announcement(page, 'Path to Exile: 1 of 2 coming in. 5 in, 4 out: take out 1 more.'),
    ).toHaveCount(1)

    const field = page.getByRole('combobox', { name: 'Add a card coming in' })
    await field.fill('2 Duress')
    await field.press('Enter')
    await expect(page.getByRole('button', { name: 'One more Duress' })).toHaveAccessibleDescription(
      '2 coming in, not in the deck list',
    )
    await expect(
      announcement(page, 'Duress: 2 coming in, not in the deck list. 7 in, 4 out'),
    ).toHaveCount(1)
  })

  test('hear the result of moves, of the arrows and of undo', async ({ page }) => {
    await button(page, 'Move later').click()
    await expect(announcement(page, 'Moved to position 2 of 5.')).toHaveCount(1)
    await button(page, 'Next card').click()
    await expect(announcement(page, 'Card 3 of 5: Eldrazi Bloodchief.')).toHaveCount(1)
    await undo(page).click()
    await expect(announcement(page, 'Last change undone.')).toHaveCount(1)
  })

  test('hear the second face added, the faces stepped through, swapped and separated', async ({
    page,
  }) => {
    await button(page, 'Add a second face').click()
    await page.getByRole('dialog').getByRole('button', { name: 'Add' }).click()
    await expect(announcement(page, 'Second face added and selected.')).toHaveCount(1)
    await expect(
      page.getByRole('group', { name: 'Double-faced card 1' }).getByRole('button'),
    ).toHaveCount(2)

    await button(page, 'Previous card').click()
    await expect(announcement(page, 'Card 1 of 5, front: Izzet Prowess.')).toHaveCount(1)
    await button(page, 'Swap front and back').click()
    await expect(
      announcement(page, 'Front and back swapped: this matchup is now on the back.'),
    ).toHaveCount(1)
    await button(page, 'Make it a split card').click()
    await expect(announcement(page, 'Now a split card: both faces are on the front.')).toHaveCount(
      1,
    )
    await button(page, 'Swap the halves').click()
    await expect(
      announcement(page, 'Halves swapped: this matchup is now on the left.'),
    ).toHaveCount(1)
    await button(page, 'Make it double-faced').click()
    await expect(announcement(page, 'Now a double-faced card: one face on each side.')).toHaveCount(
      1,
    )
    await button(page, 'Make two single cards').click()
    await expect(announcement(page, 'Now two single cards.')).toHaveCount(1)
  })

  test('hear the card image added, changed and removed', async ({ page }) => {
    const file = page.locator('input[type="file"][accept="image/*"]')
    const art = { name: 'art.png', mimeType: 'image/png', buffer: PNG }
    await file.setInputFiles(art)
    await expect(announcement(page, 'Image added to the card.')).toHaveCount(1)
    await file.setInputFiles(art)
    await expect(announcement(page, 'Image on the card changed.')).toHaveCount(1)
    await button(page, 'Remove image').click()
    await expect(announcement(page, 'Image removed from the card.')).toHaveCount(1)
  })

  test('hear when the notes get too long for the card, but not on opening the page', async ({
    page,
  }) => {
    const tooLong = 'Very long text: shorten the notes to print it larger.'
    // Line after line: the notes field takes 1500 characters, which fit on one paragraph.
    const notes = 'Mulligan slow hands.\n'.repeat(60)
    await page.getByRole('textbox', { name: /^Notes/ }).fill(notes)
    await expect(announcement(page, tooLong)).toHaveCount(1)

    // Saved, then opened again: the warning shows under the card, and nothing is read out.
    await expect.poll(() => savedNotes(page)).toBe(notes)
    await page.reload()
    await expect(page.getByRole('region', { name: 'Card previews' })).toContainText(tooLong)
    // The announcer waits 60 ms before it speaks: give it time to, were it going to.
    await page.waitForTimeout(300)
    await expect(announcement(page, tooLong)).toHaveCount(0)
  })

  test('hear the toasts: their live region is in the page while idle', async ({ page }) => {
    const status = page.locator('.toast').getByRole('status')
    await expect(status).toHaveCount(1)
    await expect(status).toHaveText('')
    await button(page, 'Delete matchup').click()
    await expect(status).toHaveText('Matchup deleted.')
  })

  test('hear which card the preview shows, and where it is', async ({ page }) => {
    await expect(
      page.getByRole('img', { name: 'Preview of the card for Izzet Prowess' }),
    ).toBeVisible()
    await expect(page.getByRole('region', { name: 'Card previews' })).toContainText('Card 1 of 5')
  })

  test('hear what each index card choice does, and find the index card among the thumbnails', async ({
    page,
  }) => {
    const sheet = page.getByRole('region', { name: 'Print sheet' })
    const dialog = await openPrintOptions(page)
    const index = dialog.getByRole('combobox', { name: 'Index card' })
    await expect(index).toHaveAccessibleDescription('The PDF starts with the first matchup.')
    await index.selectOption('on')
    await expect(index).toHaveAccessibleDescription(
      'A card before all the others that lists every matchup with its number.',
    )
    await page.keyboard.press('Escape')
    await expect(sheet.getByRole('img', { name: 'Index card' })).toBeVisible()
    await expectNoViolations(page, 'index card on')
  })

  test('find every part of the page among its landmarks', async ({ page }) => {
    await expect(page.getByRole('banner')).toHaveCount(1)
    await expect(page.getByRole('region', { name: 'Deck', exact: true })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Card previews' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Print sheet' })).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await openSettings(page)
    // A dialog's header is not a second banner.
    await expect(page.getByRole('banner')).toHaveCount(1)
  })
})

test.describe('high contrast mode', () => {
  test('shows what is selected, pressed or on with system colours', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    await openApp(page)

    /** The computed background of the element, as the browser paints it in this mode. */
    const background = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor)

    expect(await background('.pill[aria-current="true"]')).not.toBe(
      await background('.pill[aria-current="false"]'),
    )
    expect(await background('.colors [aria-pressed="true"]')).not.toBe(
      await background('.colors [aria-pressed="false"]'),
    )
    const subtitle = page.getByRole('switch', { name: /^Subtitle/ })
    // The track of that switch, among the others of the editor.
    const track = page.locator('.switch').filter({ has: subtitle }).locator('.track')
    const trackBackground = () => track.evaluate((el) => getComputedStyle(el).backgroundColor)
    const trackOn = await trackBackground()
    await subtitle.focus()
    await page.keyboard.press('Space')
    // Polled: the track fades to its new colour (0.15 s), so a single read may catch the old one.
    await expect.poll(trackBackground).not.toBe(trackOn)

    await openSettings(page)
    expect(await background('.themes label:has(:checked)')).not.toBe(
      await background('.themes label:not(:has(:checked))'),
    )
  })
})

test.describe('small screens and large text', () => {
  test('reflow to 320px without scrolling sideways or cutting the title', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openApp(page)
    expect(await reflow(page)).toEqual({ sideways: false, titleCut: false })
    expect(await spilledButtons(page)).toEqual([])
    await openSettings(page)
    expect(await dialogSideways(page)).toEqual([])
    expect(await spilledButtons(page)).toEqual([])
  })

  test('keep every text whole with the WCAG text spacing', async ({ page }) => {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 844 })
      await openApp(page)
      await page.addStyleTag({ content: TEXT_SPACING })
      expect(await cutTexts(page), `${width}px`).toEqual([])
    }
  })

  test('give every control a target of at least 24×24 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openApp(page)
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button, select, textarea, input, label')]
        .filter((el) => el.checkVisibility() && !el.matches('.sr-only'))
        // Labels count when they are the target of a hidden input (switches, theme tiles).
        .filter((el) => el.tagName !== 'LABEL' || el.querySelector('input.sr-only'))
        .map((el) => {
          const { width, height } = el.getBoundingClientRect()
          return { name: el.getAttribute('aria-label') ?? el.textContent?.trim(), width, height }
        })
        .filter(({ width, height }) => width < 24 || height < 24),
    )
    expect(small).toEqual([])
  })
})

// Every language is a new state of the whole app: words of other lengths in every control.
test.describe('in every language', () => {
  for (const { code, name } of SUPPORTED_LOCALES.filter((locale) => locale.code !== 'en')) {
    test.describe(name, () => {
      test.use({ locale: code })
      const m = MESSAGES[code]

      test('axe finds no violations and nothing scrolls sideways at 320px, dialogs included', async ({
        page,
      }) => {
        await page.setViewportSize({ width: 320, height: 640 })
        await openApp(page)
        await expect(page.locator('html')).toHaveAttribute('lang', code)
        expect(await reflow(page)).toEqual({ sideways: false, titleCut: false })
        expect(await spilledButtons(page), `${name}, 320px`).toEqual([])
        await expectNoViolations(page, `${name}, 320px`)

        const dialogs = [
          [m.app.settings, m.settings.title],
          [m.app.about, m.about.title],
          [m.deck.edit, m.deck.edit],
          [m.sheet.options, m.sheet.options],
        ] as const
        for (const [opener, title] of dialogs) {
          await button(page, opener).click()
          await expect(page.getByRole('dialog', { name: title })).toBeVisible()
          expect(await dialogSideways(page), `${name}, ${title}`).toEqual([])
          expect(await spilledButtons(page), `${name}, ${title}`).toEqual([])
          await expectNoViolations(page, `${name}, ${title}`)
          await eachExplanation(page.getByRole('dialog', { name: title }), async (info) => {
            expect(await dialogSideways(page), `${name}, ${info}`).toEqual([])
            await expectNoViolations(page, `${name}, ${info}`)
          })
          await button(page, m.app.close).click()
          await expect(page.getByRole('dialog')).toHaveCount(0)
        }

        await button(page, m.deck.more).click()
        await expectNoViolations(page, `${name}, deck menu`)
      })

      test('fits a second face: its dialog and the box over the editor, at 320px', async ({
        page,
      }) => {
        await page.setViewportSize({ width: 320, height: 640 })
        await openApp(page)
        await button(page, m.matchup.pair.add).click()
        const dialog = page.getByRole('dialog', { name: m.matchup.pair.title })
        await dialog.getByRole('radio', { name: m.matchup.pair.layouts.split }).check()
        expect(await dialogSideways(page), `${name}, second face`).toEqual([])
        expect(await spilledButtons(page), `${name}, second face`).toEqual([])
        await expectNoViolations(page, `${name}, second face`)
        await eachExplanation(dialog, async (info) => {
          expect(await dialogSideways(page), `${name}, ${info}`).toEqual([])
          await expectNoViolations(page, `${name}, ${info}`)
        })
        await dialog.getByRole('button', { name: m.matchup.pair.confirm }).click()

        await expect(page.getByText(m.matchup.pair.right)).toBeVisible()
        expect(await reflow(page)).toEqual({ sideways: false, titleCut: false })
        expect(await spilledButtons(page), `${name}, split card`).toEqual([])
        await page.addStyleTag({ content: TEXT_SPACING })
        expect(await cutTexts(page), `${name}, split card`).toEqual([])
      })

      test('keeps every text whole with the WCAG text spacing', async ({ page }) => {
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 844 })
          await openApp(page)
          await page.addStyleTag({ content: TEXT_SPACING })
          expect(await cutTexts(page), `${name}, ${width}px`).toEqual([])
        }
      })
    })
  }
})
