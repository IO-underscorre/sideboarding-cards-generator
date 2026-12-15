/**
 * @file Makes the pictures the documents show, in `.github/images/`, from the app itself (see
 * "Where things are written" in CONTRIBUTING.md). Run `npm run docs:images` after a change to the
 * interface or the card, and commit the pictures that changed.
 *
 * Each picture comes in both themes, `-light` and `-dark`: the documents show them in a
 * `<picture>`, so that GitHub picks the one that matches its reader's theme. The app runs as in
 * the end-to-end tests, on the sample deck, in English, with the clock stopped on one day so that
 * the dates on the cards stay the same from run to run.
 */
import { fileURLToPath } from 'node:url'
import { test, type Page } from '@playwright/test'
import { openApp } from '../e2e/fixtures'

/** Where the pictures go. */
const OUT = fileURLToPath(new URL('../.github/images/', import.meta.url))
const THEMES = ['light', 'dark'] as const
/** The day the cards say they were last changed. */
const TODAY = new Date('2026-12-01T10:00:00')

/** Waits until the page has its fonts, nothing moves and the cards are drawn. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== 'running'),
  )
  // A canvas keeps its default 300 × 150 px until a card is drawn on it.
  await page.waitForFunction(() =>
    [...document.querySelectorAll('canvas')].every((c) => c.width !== 300 || c.height !== 150),
  )
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  )
}

test('makes the pictures of the documents', async ({ page }) => {
  await page.clock.setFixedTime(TODAY)
  await openApp(page)

  // The site, wide, as a player first sees it.
  for (const theme of THEMES) {
    await page.emulateMedia({ colorScheme: theme })
    await settle(page)
    await page.screenshot({ path: `${OUT}app-${theme}.png` })
  }
})
