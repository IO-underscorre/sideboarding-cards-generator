import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import { globalIgnores } from 'eslint/config'
import pluginVue from 'eslint-plugin-vue'
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility'

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },

  globalIgnores(['**/dist/**', '**/dev-dist/**', '**/coverage/**']),

  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  // Accessibility of the templates (AGENTS.md, "Accessibility"): every rule is an error.
  ...pluginVueA11y.configs['flat/recommended'],

  {
    name: 'app/rules',
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },

  {
    name: 'app/accessibility',
    files: ['**/*.vue'],
    rules: {
      // A label works either way round: around its control, or pointing at it with `for`.
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
      // Not in the recommended set, but as binding here: hidden or decorative things can't
      // take the focus.
      'vuejs-accessibility/no-aria-hidden-on-focusable': 'error',
      'vuejs-accessibility/no-role-presentation-on-focusable': 'error',
    },
  },

  {
    name: 'app/accessibility-tests',
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/axe.ts'],
    rules: {
      // Every scan goes through e2e/axe.ts, which runs every rule set on the whole page.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@axe-core/playwright',
              message: 'Use expectNoAxeViolations() from e2e/axe.ts, which always runs every rule.',
            },
          ],
        },
      ],
    },
  },

  {
    name: 'app/accessibility-scans',
    files: ['e2e/**/*.ts'],
    rules: {
      // axe runs with every rule, on every element: an issue is fixed, not hidden from the test.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.property.name=/^(disableRules|exclude|withRules|options)$/]",
          message:
            'Don’t narrow the axe scan: fix the issue. A rule that truly doesn’t apply is an exception the owner approves, recorded in docs/accessibility/README.md.',
        },
      ],
    },
  },

  skipFormatting,
)
