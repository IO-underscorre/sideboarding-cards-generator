import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/**
 * @file The one place the tests run axe-core, always with the same rules: WCAG 2.0 to 2.2, levels
 * A and AA, plus axe's best practices, on the whole page. ESLint keeps other files from importing
 * axe, and every file from narrowing the scan (see eslint.config.ts and CONTRIBUTING.md).
 */

/** The axe rule sets every scan uses. */
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

/**
 * Runs axe on the page as it is and fails with every violation found, named by rule, impact and
 * element. It waits for transitions to end first: colours caught halfway through a theme change
 * or a dialog fading in would be measured wrong.
 */
export async function expectNoAxeViolations(page: Page, state: string): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== 'running'),
  )
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  const found = violations.flatMap((v) =>
    v.nodes.map((node) => `${v.id} (${v.impact}): ${node.target.join(' ')} — ${v.help}`),
  )
  expect(found, `axe, ${state}`).toEqual([])
}
