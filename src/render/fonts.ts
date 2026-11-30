import '@fontsource/cinzel/600.css'
import '@fontsource/cinzel/700.css'
import '@fontsource/crimson-pro/500.css'
import '@fontsource/crimson-pro/500-italic.css'
import '@fontsource/crimson-pro/700.css'
import '@fontsource/figtree/400.css'
import '@fontsource/figtree/600.css'
import '@fontsource/figtree/700.css'
import { ref } from 'vue'

/** Every face the card renderer uses. Canvas text doesn't trigger font loading by itself. */
const CARD_FACES = [
  '600 20px Cinzel',
  '700 20px Cinzel',
  '500 20px "Crimson Pro"',
  'italic 500 20px "Crimson Pro"',
  '700 20px "Crimson Pro"',
  '400 20px Figtree',
  '600 20px Figtree',
  '700 20px Figtree',
]

/** Bumped once the card fonts are ready, so previews drawn with fallbacks get redrawn. */
export const fontsVersion = ref(0)

let ready: Promise<void> | null = null

/**
 * Loads every face the card uses and then bumps {@link fontsVersion}. Safe to call often: the
 * fonts load once, and every call waits for that same load.
 */
export function loadCardFonts(): Promise<void> {
  ready ??= Promise.allSettled(CARD_FACES.map((face) => document.fonts.load(face))).then(() => {
    fontsVersion.value++
  })
  return ready
}
