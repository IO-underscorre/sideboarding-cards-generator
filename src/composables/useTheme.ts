import { readonly, ref } from 'vue'
import { STORAGE_KEYS } from '@/services/storageKeys'

/** The choices of the theme switcher, in its order. */
export const THEMES = ['auto', 'light', 'dark'] as const
/** `auto` follows the system (or browser) setting; the others force a theme. */
export type Theme = (typeof THEMES)[number]

/** True for one of the {@link THEMES}: checks the saved value. */
const isTheme = (value: unknown): value is Theme => THEMES.some((theme) => theme === value)

/** The choice saved in localStorage, or `auto`. */
function savedTheme(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEYS.theme)
    return isTheme(value) ? value : 'auto'
  } catch {
    return 'auto'
  }
}

/**
 * The colour of the browser's (or installed app's) title bar in each theme: the site bar's
 * --chrome colour, as in the theme-color tags of index.html.
 */
const BAR_COLORS = { light: '#ebe5da', dark: '#151411' } as const

/**
 * Sets `data-theme` on <html>, which tokens.css turns into `color-scheme`. Without it the
 * colours follow the system (or browser) setting. The theme-color tags in index.html follow the
 * system too, so a chosen theme sets both of them to its own colour.
 */
function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'auto') delete root.dataset.theme
  else root.dataset.theme = theme

  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const scheme = meta.media.includes('dark') ? 'dark' : 'light'
    meta.content = BAR_COLORS[theme === 'auto' ? scheme : theme]
  }
}

/** The theme in use, shared by every caller of {@link useTheme}. */
const current = ref<Theme>(savedTheme())
applyTheme(current.value)

/** Light, dark, or automatic: the default, which follows the system or browser setting. */
export function useTheme() {
  function setTheme(theme: Theme): void {
    current.value = theme
    applyTheme(theme)
    try {
      if (theme === 'auto') localStorage.removeItem(STORAGE_KEYS.theme)
      else localStorage.setItem(STORAGE_KEYS.theme, theme)
    } catch {
      // Private mode or blocked storage: the choice just isn't remembered.
    }
  }

  return { theme: readonly(current), setTheme }
}
