import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'

/** Not the end-to-end tests' 4174, so the two can run at once. */
const PORT = 4175

/**
 * `npm run docs:images`: makes the pictures of the documents (`doc-images.ts`) from the
 * production build, in the browser the end-to-end tests use: Edge locally, Chromium on CI.
 */
export default defineConfig({
  testDir: '.',
  testMatch: 'doc-images.ts',
  timeout: 180_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env.CI ? undefined : 'msedge',
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1280, height: 848 },
    /** Its "Ready to work offline" toast would show in the screenshots. */
    serviceWorkers: 'block',
    /** The documents are in English. */
    locale: 'en-US',
  },
  webServer: {
    // --bypass-lock: Vite refuses to start a second preview of the project, and one may be open.
    command: `npx vite build --logLevel warn && npx vite preview --port ${PORT} --strictPort --bypass-lock`,
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
