/**
 * @file Who runs the site and where its code lives, as shown in About & privacy.
 * The privacy notice names these, so changing one means rereading that text (`about` in
 * `src/i18n/locales/en.ts`).
 */

/** The person who runs the site: its author, and the data controller in the privacy notice. */
export const OWNER = 'Jacopo Scorretti'

/**
 * The contact address, shown on the page: a dedicated one, so that the spam it draws stays away
 * from personal mail. Splitting it in the source wouldn't hide it, since the minifier joins it
 * back up in the built files.
 */
export const CONTACT_EMAIL = 'jacopo.scorretti@protonmail.com'

/** The public repository: the source code, under the MIT License. */
export const SOURCE_URL = 'https://github.com/IO-underscorre/sideboarding-cards-generator'

/** When the privacy notice last changed. Update it with every change to that text. */
export const PRIVACY_UPDATED = new Date(2026, 11, 10)

/** Pages the About & privacy dialog links to. */
export const LINKS = {
  fanContentPolicy: 'https://company.wizards.com/en/legal/fancontentpolicy',
  githubPrivacy:
    'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  garante: 'https://www.garanteprivacy.it/',
  apacheLicense: 'https://www.apache.org/licenses/LICENSE-2.0',
} as const
