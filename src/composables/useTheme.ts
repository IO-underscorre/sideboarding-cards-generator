import { readonly, ref } from 'vue'
import { STORAGE_KEYS } from '@/services/storageKeys'

export const THEMES = ['auto', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

const isTheme = (value: unknown): value is Theme => THEMES.some((theme) => theme === value)

function savedTheme(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEYS.theme)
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
      if (theme === 'auto') localStorage.removeItem(STORAGE_KEYS.theme)
      else localStorage.setItem(STORAGE_KEYS.theme, theme)
    } catch {
      // Private mode or blocked storage: the choice just isn't remembered.
    }
  }

  return { theme: readonly(current), setTheme }
}
