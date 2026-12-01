import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ICONS, parseIcon } from '../icons'

const SRC = new URL('../../../', import.meta.url)
const ICON_DIR = new URL('assets/icons/', SRC)

/** The icon files, by name: "undo" for undo.svg. */
const FILES = readdirSync(ICON_DIR)
  .filter((file) => file.endsWith('.svg'))
  .map((file) => ({ name: file.slice(0, -4), svg: readFileSync(new URL(file, ICON_DIR), 'utf8') }))

/**
 * An SVG exactly as the Material Symbols repository serves it at 24px: one path in the
 * 960-unit view box. A hand-drawn icon, or one from another set, has another shape.
 */
const MATERIAL_SYMBOL =
  /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" height="24" viewBox="0 -960 960 960" width="24"><path d="[^"]+"\/><\/svg>\s*$/

describe('icons', () => {
  it('are Material Symbols, each kept under its own name', () => {
    expect(Object.keys(ICONS).sort()).toEqual(FILES.map((file) => file.name).sort())
    for (const { name, svg } of FILES) {
      expect(svg, `${name}.svg`).toMatch(MATERIAL_SYMBOL)
      expect(ICONS[name as keyof typeof ICONS], name).toEqual(parseIcon(svg))
    }
  })

  it('are drawn only by the Icon component', () => {
    const components = readdirSync(SRC, { recursive: true })
      .map((path) => String(path).replaceAll('\\', '/'))
      .filter((path) => path.endsWith('.vue') && path !== 'components/ui/Icon.vue')
    for (const path of components) {
      expect(readFileSync(new URL(path, SRC), 'utf8'), `src/${path}`).not.toMatch(/<svg\b/)
    }
  })

  it('takes the viewBox and every path', () => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M1 1h2"/><path fill="red" d="M4 4h2"/></svg>'
    expect(parseIcon(svg)).toEqual({ viewBox: '0 0 24 24', paths: ['M1 1h2', 'M4 4h2'] })
  })

  it('rejects files it could not draw', () => {
    expect(() => parseIcon('<svg viewBox="0 0 24 24"><circle r="4"/></svg>')).toThrow()
    expect(() => parseIcon('<svg><path d="M1 1h2"/></svg>')).toThrow()
  })
})
