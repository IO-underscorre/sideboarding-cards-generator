/**
 * @file Accessibility rules that neither ESLint nor axe can see, read from the source files: the
 * page lets people zoom, styles keep the focus ring, and less motion means no motion. See
 * CONTRIBUTING.md, "Accessibility".
 */
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const ROOT = new URL('../../', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, ROOT), 'utf8')

/** Every stylesheet and component, as paths from the project root. */
const STYLED = readdirSync(new URL('src/', ROOT), { recursive: true })
  .map((path) => `src/${String(path).replaceAll('\\', '/')}`)
  .filter((path) => /\.(css|vue)$/.test(path))

/**
 * The rules that take the focus outline away, on purpose, as "file: selector". Adding one is a
 * decision: the element must show its focus some other way, or never be a stop of the Tab key.
 */
const OUTLINE_REMOVED = [
  // The skip link's target, and the toast's when the focus can't go back where it came from:
  // the focus moves on to the first control inside.
  'src/App.vue: .editor:focus',
]

describe('the page', () => {
  const html = read('index.html')

  it('says its language', () => {
    expect(html).toMatch(/<html lang="[a-z]{2}(-[A-Z]{2})?">/)
  })

  it('lets people zoom (WCAG 1.4.4)', () => {
    const viewport = /<meta name="viewport" content="([^"]*)"/.exec(html)?.[1] ?? ''
    expect(viewport).toContain('width=device-width')
    expect(viewport).not.toMatch(/user-scalable\s*=\s*(no|0)|maximum-scale/)
  })
})

describe('the styles', () => {
  it('only take the focus outline away where it is listed on purpose', () => {
    const removed: string[] = []
    for (const path of STYLED) {
      for (const match of read(path).matchAll(/([^{}]+)\{[^{}]*\boutline:\s*(?:none|0)\s*[;}]/g)) {
        removed.push(`${path}: ${(match[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '').trim()}`)
      }
    }
    expect(removed).toEqual(OUTLINE_REMOVED)
  })

  it('stop transitions and animations for people who ask for less motion (WCAG 2.3.3)', () => {
    const reduced = /@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/.exec(
      read('src/styles/base.css'),
    )?.[1]
    expect(reduced).toContain('transition-duration: 0s !important')
    expect(reduced).toContain('animation-duration: 0s !important')
  })
})
