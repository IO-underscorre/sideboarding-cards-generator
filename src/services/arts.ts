import { uid } from '@/domain/ids'
import { saveArt } from './storage'

/**
 * Card images by id, as data URLs: the one place they are kept while the app runs. An image is
 * never changed once added (a new picture gets a new id), which keeps undo simple: undoing an
 * edit just points the matchup back at the old id.
 */
const sources = new Map<string, string>()

/** An image's data URL, or undefined if no image has this id. */
export const getArt = (id: string): string | undefined => sources.get(id)

/** True if an image with this id has been added or restored. */
export const hasArt = (id: string): boolean => sources.has(id)

/** Makes the images read from IndexedDB at startup available, without writing them again. */
export function restoreArts(arts: Readonly<Record<string, string>>): void {
  for (const [id, data] of Object.entries(arts)) sources.set(id, data)
}

/**
 * Keeps an image and writes it to IndexedDB. The id is usable at once; `saved` rejects if the
 * write fails, in which case the image only lasts until the page is reloaded.
 */
export function addArt(dataUrl: string, id = uid()): { id: string; saved: Promise<void> } {
  sources.set(id, dataUrl)
  return { id, saved: saveArt(id, dataUrl) }
}
