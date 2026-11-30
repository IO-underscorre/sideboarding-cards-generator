import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

/** Fills the padding of maskable and Apple icons, which can't be transparent. */
const background = { background: '#1f1c33' }

/** Used by `npm run icons`: regenerates the PNG icons and favicon in public/ from public/logo.svg. */
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: background },
    apple: { ...minimal2023Preset.apple, resizeOptions: background },
  },
  images: ['public/logo.svg'],
})
