import add from '@/assets/icons/add.svg?raw'
import chevronLeft from '@/assets/icons/chevron_left.svg?raw'
import chevronRight from '@/assets/icons/chevron_right.svg?raw'
import contrast from '@/assets/icons/contrast.svg?raw'
import darkMode from '@/assets/icons/dark_mode.svg?raw'
import lightMode from '@/assets/icons/light_mode.svg?raw'
import remove from '@/assets/icons/remove.svg?raw'

/** What the Icon component draws: one or more paths in a view box. */
export interface IconData {
  /** The SVG viewBox; Material Symbols use "0 -960 960 960". */
  viewBox: string
  /** The `d` of every path, drawn in the current text colour. */
  paths: string[]
}

/** Reads what the Icon component needs from an SVG file: its viewBox and its paths. */
export function parseIcon(svg: string): IconData {
  const viewBox = /\sviewBox="([^"]+)"/.exec(svg)?.[1]
  const paths = Array.from(svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g), (match) => match[1] ?? '')
  if (!viewBox || !paths.length) throw new Error('Not an icon SVG: no viewBox or no path')
  return { viewBox, paths }
}

/**
 * Every icon the app uses, keyed by its Material Symbols name. To add one, see
 * src/assets/icons/README.md.
 */
const SOURCES = {
  add,
  chevron_left: chevronLeft,
  chevron_right: chevronRight,
  contrast,
  dark_mode: darkMode,
  light_mode: lightMode,
  remove,
}

/** The name of an icon in {@link SOURCES}: its Material Symbols name, e.g. "dark_mode". */
export type IconName = keyof typeof SOURCES

/** Every icon, read once when the app starts. */
export const ICONS = Object.fromEntries(
  Object.entries(SOURCES).map(([name, svg]) => [name, parseIcon(svg)]),
) as Record<IconName, IconData>
