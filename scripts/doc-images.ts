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
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { test, type Page } from '@playwright/test'
import { button, openApp } from '../e2e/fixtures'
import { BORDER, CARD_H, CARD_W, CORNER, FOOTER_H } from '../src/render/geometry'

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

/** The card on show, as Download PNG makes it (300 dpi), as a data URL. */
async function cardPng(page: Page): Promise<string> {
  const download = page.waitForEvent('download')
  await button(page, 'Download PNG').click()
  const bytes = await readFile(await (await download).path())
  return `data:image/png;base64,${bytes.toString('base64')}`
}

/** Shows the face `index` (from 0) of a two-faced card, whose joined tabs are named `card`. */
async function showFace(page: Page, card: string, index: number): Promise<void> {
  await page.getByRole('group', { name: card }).getByRole('button').nth(index).click()
  await settle(page)
}

/**
 * Replaces the page with `html`, which can use the app's styles, colours and fonts, and saves a
 * picture of its `figure` in each theme as `<name>-<theme>.png`.
 */
async function figure(page: Page, name: string, html: string): Promise<void> {
  await page.evaluate((content) => {
    document.body.innerHTML = content
  }, html)
  for (const theme of THEMES) {
    await page.emulateMedia({ colorScheme: theme })
    await settle(page)
    await page.locator('figure').screenshot({ path: `${OUT}${name}-${theme}.png` })
  }
}

/** The sample's cards, one of each kind, side by side with what they are. */
function cardKinds(cards: { src: string; caption: string }[]): string {
  return `
    <style>
      figure { display: flex; gap: 28px; margin: 0; padding: 32px 36px 24px; width: max-content;
        background: var(--mat); }
      figure div { width: 200px; }
      figure img { display: block; width: 200px;
        filter: drop-shadow(0 8px 14px var(--card-shadow)); }
      figure p { margin: 14px 0 0; font: 600 15px/1.35 var(--font-ui); color: var(--ink);
        text-align: center; }
    </style>
    <figure>
      ${cards.map((c) => `<div><img src="${c.src}" alt=""><p>${c.caption}</p></div>`).join('')}
    </figure>`
}

/** Pixels per mm of the card in the anatomy. */
const SCALE = 6
/** Where the card sits in the anatomy, in px from its top left corner. */
const CARD_AT = { x: 350, y: 70 }
/** Width of the column of labels on each side, in px. */
const LABEL_W = 290

/** A part of the card, its label, and where the label points to on the card. */
interface Callout {
  side: 'left' | 'right'
  /** Top of the label, in px. */
  top: number
  title: string
  text: string
  /** The point of the card the label points to, in mm from its top left corner. */
  at: { x: number; y: number }
}

/**
 * The parts of a card. Points not given by the card's geometry were measured on the sample's
 * first card: move them if the card's layout changes.
 */
const CALLOUTS: Callout[] = [
  {
    side: 'left',
    top: 50,
    title: 'Corners',
    text: `${CORNER} mm round, as on a Magic card`,
    at: { x: CORNER * 0.3, y: CORNER * 0.3 },
  },
  {
    side: 'left',
    top: 170,
    title: 'Border',
    text: `${BORDER} mm: black, white or silver, chosen for the deck`,
    at: { x: BORDER / 2, y: 28 },
  },
  {
    side: 'left',
    top: 320,
    title: 'Frame',
    text: 'The opponent’s colours, with their patterns',
    at: { x: BORDER + 1.1, y: 52 },
  },
  {
    side: 'left',
    top: 520,
    title: 'Footer',
    text: `${FOOTER_H} mm: the card’s number in the deck, and the deck’s name`,
    at: { x: 17, y: CARD_H - FOOTER_H / 2 },
  },
  {
    side: 'right',
    top: 50,
    title: 'Title bar',
    text: 'The opponent, with its colours as pips',
    at: { x: CARD_W - 22, y: 6 },
  },
  {
    side: 'right',
    top: 150,
    title: 'Subtitle plate',
    text: 'Hanging under the title, as on showcase cards; it can be left off',
    at: { x: CARD_W - 16, y: 12 },
  },
  {
    side: 'right',
    top: 300,
    title: 'Text box',
    text: 'The cards coming in and going out, then the notes',
    at: { x: CARD_W - 10, y: 40 },
  },
  {
    side: 'right',
    top: 520,
    title: 'Last change',
    text: 'The day the matchup was last edited',
    at: { x: CARD_W - 17, y: CARD_H - FOOTER_H / 2 },
  },
]

/** One card, large, with its parts named around it. */
function cardAnatomy(src: string): string {
  const width = 2 * LABEL_W + 2 * (CARD_AT.x - LABEL_W) + CARD_W * SCALE
  const height = CARD_AT.y * 2 + CARD_H * SCALE
  const px = (at: { x: number; y: number }) => ({
    x: CARD_AT.x + at.x * SCALE,
    y: CARD_AT.y + at.y * SCALE,
  })
  const labels = CALLOUTS.map((c) => {
    const left = c.side === 'left' ? 24 : width - LABEL_W - 24
    return `<div class="label ${c.side}" style="left:${left}px;top:${c.top}px">
      <b>${c.title}</b>${c.text}</div>`
  }).join('')
  const lines = CALLOUTS.map((c) => {
    const point = px(c.at)
    const x = c.side === 'left' ? 24 + LABEL_W + 8 : width - LABEL_W - 24 - 8
    const y = c.top + 11
    return `<polyline points="${x},${y} ${point.x},${point.y}" />
      <circle cx="${point.x}" cy="${point.y}" r="4.5" />`
  }).join('')
  return `
    <style>
      figure { position: relative; margin: 0; width: ${width}px; height: ${height}px;
        background: var(--mat); font: 15px/1.4 var(--font-ui); color: var(--mute); }
      figure img { position: absolute; left: ${CARD_AT.x}px; top: ${CARD_AT.y}px;
        width: ${CARD_W * SCALE}px; filter: drop-shadow(0 10px 18px var(--card-shadow)); }
      figure svg { position: absolute; inset: 0; overflow: visible; }
      figure polyline { fill: none; stroke: var(--accent); stroke-width: 1.5; }
      figure circle { fill: var(--accent); stroke: var(--on-accent); stroke-width: 2; }
      .label { position: absolute; width: ${LABEL_W}px; }
      .label.left { text-align: right; }
      .label b { display: block; font-weight: 700; color: var(--ink); }
      figcaption { position: absolute; left: 0; right: 0; top: 18px; text-align: center;
        font: 700 18px var(--font-ui); color: var(--ink); }
    </style>
    <figure>
      <figcaption>The card: ${CARD_W} × ${CARD_H} mm, as a Magic card</figcaption>
      <img src="${src}" alt="">
      <svg width="${width}" height="${height}">${lines}</svg>
      ${labels}
    </figure>`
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

  // One card of each kind, as printed.
  const single = await cardPng(page)
  await showFace(page, 'Double-faced card 2', 0)
  const front = await cardPng(page)
  await showFace(page, 'Double-faced card 2', 1)
  const back = await cardPng(page)
  await showFace(page, 'Split card 5', 0)
  const split = await cardPng(page)

  await figure(page, 'card-anatomy', cardAnatomy(single))
  await figure(
    page,
    'card-kinds',
    cardKinds([
      { src: single, caption: 'Single card' },
      { src: front, caption: 'Double-faced card: front' },
      { src: back, caption: 'Double-faced card: back' },
      { src: split, caption: 'Split card' },
    ]),
  )
})
