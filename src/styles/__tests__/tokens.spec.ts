import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '@/domain/colors'

/** Read from disk: Vitest replaces CSS imports, `?raw` ones too, with empty strings. */
const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8')

/** The themes, in the order light-dark() takes them. */
const THEMES = ['light', 'dark'] as const

/** Every `--name: light-dark(#light, #dark)` in a piece of tokens.css, by name. */
function readTokens(source: string): Record<string, [string, string]> {
  const tokens: Record<string, [string, string]> = {}
  for (const [, name = '', light = '', dark = ''] of source.matchAll(
    /--([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/gi,
  )) {
    tokens[name] = [light, dark]
  }
  return tokens
}

/** The everyday palette, and what `prefers-contrast: more` changes in it. */
const [base = '', more = ''] = css.split('@media (prefers-contrast: more)')
const TOKENS = readTokens(base)
const MORE = readTokens(more)

/**
 * Colour pairs and the contrast each needs in both themes: [foreground, backgrounds, minimum].
 * 7 is WCAG AAA for text, 4.5 AA for text, 3 AA for borders and focus rings (1.4.11).
 */
const PAIRS: [string, string[], number][] = [
  // Main and secondary text, on the surfaces most text sits on: AAA.
  ['ink', ['bg', 'chrome', 'field', 'control', 'control-hover', 'accent-soft', 'warn-soft'], 7],
  ['mute', ['bg', 'field', 'control'], 7],
  // Secondary text elsewhere, and coloured text: AA.
  ['mute', ['chrome', 'control-hover', 'accent-soft'], 4.5],
  ['accent', ['bg', 'control', 'accent-soft'], 4.5],
  ['on-accent', ['accent'], 4.5],
  ['in', ['bg', 'control'], 4.5],
  ['out', ['bg', 'control', 'control-hover'], 4.5],
  ['warn', ['bg', 'warn-soft'], 4.5],
  ['inverse-ink', ['inverse-bg', 'inverse-control'], 4.5],
  ['inverse-on-accent', ['inverse-accent'], 4.5],
  // The borders that show where a field is, the hovered border and link underlines.
  ['line-field', ['bg', 'field', 'control'], 3],
  ['line-hover', ['bg', 'field'], 4.5],
  // Focus rings.
  ['accent', ['bg', 'chrome', 'field', 'control', 'accent-soft'], 3],
  ['inverse-accent', ['inverse-bg'], 3],
]

describe('theme colours', () => {
  for (const [fg, backgrounds, min] of PAIRS) {
    it(`give --${fg} ${min}:1 on ${backgrounds.join(', ')}`, () => {
      for (const [i, theme] of THEMES.entries()) {
        for (const bg of backgrounds) {
          const [fgColor, bgColor] = [TOKENS[fg]?.[i], TOKENS[bg]?.[i]]
          expect(fgColor && bgColor, `--${fg} and --${bg} exist`).toBeTruthy()
          expect(
            contrastRatio(fgColor ?? '', bgColor ?? ''),
            `${theme}: --${fg} on --${bg}`,
          ).toBeGreaterThanOrEqual(min)
        }
      }
    })
  }

  it('only add contrast for people who ask for more', () => {
    expect(Object.keys(MORE).length).toBeGreaterThan(0)
    for (const [name, values] of Object.entries(MORE)) {
      for (const [i, theme] of THEMES.entries()) {
        const background = TOKENS.bg?.[i] ?? ''
        const before = contrastRatio(TOKENS[name]?.[i] ?? '', background)
        const after = contrastRatio(values[i] ?? '', background)
        expect(after, `${theme}: --${name}`).toBeGreaterThan(before)
      }
    }
  })
})
