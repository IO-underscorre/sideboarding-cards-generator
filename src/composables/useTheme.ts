import { readonly, ref } from 'vue'

export const THEMES = ['auto', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

/**
 * Also read by the inline script in index.html, which applies the theme before the first paint.
 * Keeps the app's first name on purpose, see services/storage.ts.
 */
const STORAGE_KEY = 'sideboard-cards.theme'

const isTheme = (value: unknown): value is Theme => THEMES.some((theme) => theme === value)

function savedTheme(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isTheme(value) ? value : 'auto'
  } catch {
    return 'auto'
  }
}

/**
 * Sets `data-theme` on <html>, which tokens.css turns into `color-scheme`. Without it the
 * colours follow the system (or browser) setting.
 */
function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'auto') delete root.dataset.theme
  else root.dataset.theme = theme
}

const current = ref<Theme>(savedTheme())
applyTheme(current.value)

/** Light, dark, or automatic: the default, which follows the system or browser setting. */
export function useTheme() {
  function setTheme(theme: Theme): void {
    current.value = theme
    applyTheme(theme)
    try {
      if (theme === 'auto') localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Private mode or blocked storage: the choice just isn't remembered.
    }
  }

  return { theme: readonly(current), setTheme }
}
