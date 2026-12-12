import { fileURLToPath, URL } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * Where the site is served from: "/" for a domain root, "/repo-name/" for a GitHub Pages
 * project site, and so on. Set BASE_PATH when building.
 */
const base = process.env.BASE_PATH ?? '/'

/**
 * licenses.txt is written by the build (see `build.license`), so the dev server doesn't have it
 * and would answer the link in About & privacy with the app, as for any path it doesn't know.
 * This answers it with a note saying where to find the file instead.
 */
const licensesInDev: Plugin = {
  name: 'licenses-in-dev',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(`${base}licenses.txt`, (_request, response) => {
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.end(
        'licenses.txt is written by the production build: run `npm run build`, then `npm run preview`.\n',
      )
    })
  },
}

/**
 * Adds the icons' licence to licenses.txt. The icons are SVG files copied into the code from
 * Material Symbols (`src/assets/icons/`), not a dependency, so `build.license` doesn't know
 * about them; the Apache License 2.0 asks that a copy of it ships with them all the same.
 * Vite emits licenses.txt last of all, so this edits the written file; the service worker is
 * generated after that (`closeBundle`), so it precaches the file with the icons' licence in it.
 */
const iconsLicense: Plugin = {
  name: 'icons-license',
  apply: 'build',
  writeBundle(options) {
    const file = join(options.dir ?? 'dist', 'licenses.txt')
    const licenses = readFileSync(file, 'utf8').trimEnd()
    const icons = readFileSync(
      fileURLToPath(new URL('./src/assets/icons/LICENSE', import.meta.url)),
      'utf8',
    ).trim()
    writeFileSync(
      file,
      `${licenses}\n\n## Material Symbols (Apache-2.0)\n\nThe icons, by Google.\n\n${icons}\n`,
    )
  },
}

export default defineConfig({
  base,
  build: {
    /**
     * The licences of every bundled dependency, in full, next to index.html: the bundle drops
     * their notices, which the MIT and other licences ask to ship with the code. Linked from
     * About & privacy.
     */
    license: { fileName: 'licenses.txt' },
  },
  /** vue-i18n build flags: Composition API only, no global <i18n-t>/v-t, no devtools in production. */
  define: {
    __VUE_I18N_LEGACY_API__: false,
    __VUE_I18N_FULL_INSTALL__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  },
  plugins: [
    vue(),
    licensesInDev,
    iconsLicense,
    VitePWA({
      /** Ask before swapping in a new version, so nobody loses what they are typing. */
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'logo.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: base,
        name: 'Sideboarding Cards Generator',
        short_name: 'Sideboarding',
        description: 'Your sideboard plan for every matchup, printed as 63×88 mm cards.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        theme_color: '#151411',
        background_color: '#12110e',
        categories: ['games', 'utilities'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        /**
         * Only the Latin font subsets are precached; other scripts load on demand. The licences
         * are too, so the link in About & privacy works offline.
         */
        globPatterns: ['**/*.{js,css,html,svg,png,ico}', '**/*-latin-*.woff2', 'licenses.txt'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
