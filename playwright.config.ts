import { defineConfig, devices } from '@playwright/test'

/** True on GitHub Actions (and most CI services), which set CI. */
const CI = Boolean(process.env.CI)
/** Not 4173, so the tests never pick up a `npm run preview` left open with an old build. */
const PORT = 4174

/**
 * End-to-end tests (`npm run test:e2e`): the production build, driven in a real browser.
 * Locally they use the Edge that comes with Windows, so there is no browser to download; CI
 * installs Chromium instead.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    /**
     * The "ready to work offline" toast would replace the ones the tests read; the offline test
     * turns the service worker back on.
     */
    serviceWorkers: 'block',
    /**
     * The tests find elements by their English names, and the app starts in the browser's
     * language, which is otherwise the system's. The language tests set their own.
     */
    locale: 'en-US',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], channel: CI ? undefined : 'msedge' },
    },
  ],
  webServer: {
    // --bypass-lock: Vite refuses to start a second preview of the project, and one may be open.
    command: `npx vite build --logLevel warn && npx vite preview --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
