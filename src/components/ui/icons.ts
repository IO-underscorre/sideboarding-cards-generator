import add from '@/assets/icons/add.svg?raw'
import addPhotoAlternate from '@/assets/icons/add_photo_alternate.svg?raw'
import arrowBack from '@/assets/icons/arrow_back.svg?raw'
import arrowForward from '@/assets/icons/arrow_forward.svg?raw'
import callSplit from '@/assets/icons/call_split.svg?raw'
import checkCircle from '@/assets/icons/check_circle.svg?raw'
import chevronLeft from '@/assets/icons/chevron_left.svg?raw'
import chevronRight from '@/assets/icons/chevron_right.svg?raw'
import close from '@/assets/icons/close.svg?raw'
import contentCopy from '@/assets/icons/content_copy.svg?raw'
import darkMode from '@/assets/icons/dark_mode.svg?raw'
import deleteIcon from '@/assets/icons/delete.svg?raw'
import download from '@/assets/icons/download.svg?raw'
import edit from '@/assets/icons/edit.svg?raw'
import expandMore from '@/assets/icons/expand_more.svg?raw'
import flip from '@/assets/icons/flip.svg?raw'
import hideImage from '@/assets/icons/hide_image.svg?raw'
import imageArrowUp from '@/assets/icons/image_arrow_up.svg?raw'
import info from '@/assets/icons/info.svg?raw'
import lightMode from '@/assets/icons/light_mode.svg?raw'
import moreHoriz from '@/assets/icons/more_horiz.svg?raw'
import remove from '@/assets/icons/remove.svg?raw'
import routine from '@/assets/icons/routine.svg?raw'
import settings from '@/assets/icons/settings.svg?raw'
import splitscreen from '@/assets/icons/splitscreen.svg?raw'
import swapHoriz from '@/assets/icons/swap_horiz.svg?raw'
import undo from '@/assets/icons/undo.svg?raw'
import upload from '@/assets/icons/upload.svg?raw'
import warning from '@/assets/icons/warning.svg?raw'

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
  add_photo_alternate: addPhotoAlternate,
  arrow_back: arrowBack,
  arrow_forward: arrowForward,
  call_split: callSplit,
  check_circle: checkCircle,
  chevron_left: chevronLeft,
  chevron_right: chevronRight,
  close,
  content_copy: contentCopy,
  dark_mode: darkMode,
  delete: deleteIcon,
  download,
  edit,
  expand_more: expandMore,
  flip,
  hide_image: hideImage,
  image_arrow_up: imageArrowUp,
  info,
  light_mode: lightMode,
  more_horiz: moreHoriz,
  remove,
  routine,
  settings,
  splitscreen,
  swap_horiz: swapHoriz,
  undo,
  upload,
  warning,
}

/** The name of an icon in {@link SOURCES}: its Material Symbols name, e.g. "dark_mode". */
export type IconName = keyof typeof SOURCES

/** Every icon, read once when the app starts. */
export const ICONS = Object.fromEntries(
  Object.entries(SOURCES).map(([name, svg]) => [name, parseIcon(svg)]),
) as Record<IconName, IconData>
