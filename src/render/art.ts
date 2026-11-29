import { ref } from 'vue'

/**
 * In-memory registry of card images (data URLs), shared by the editor, the previews and the
 * exports. Images are added, never changed: an edit creates a new id, which keeps undo simple.
 */
const sources = new Map<string, string>()
const images = new Map<string, HTMLImageElement>()

/** Bumped whenever an image finishes loading, so previews know to redraw. */
export const artVersion = ref(0)

export function registerArt(id: string, dataUrl: string): void {
  sources.set(id, dataUrl)
}

export const hasArt = (id: string): boolean => sources.has(id)

export const getArt = (id: string): string | undefined => sources.get(id)

function imageFor(id: string): HTMLImageElement | null {
  const src = sources.get(id)
  if (!src) return null
  let img = images.get(id)
  if (!img) {
    img = new Image()
    img.onload = () => artVersion.value++
    img.src = src
    images.set(id, img)
  }
  return img
}

const isLoaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0

/** The image if it is ready to draw; otherwise starts loading it and returns null. */
export function loadedArt(id: string): HTMLImageElement | null {
  if (!id) return null
  const img = imageFor(id)
  return img && isLoaded(img) ? img : null
}

/** Waits until an image can be drawn. Used before exporting. */
export async function ensureArt(id: string): Promise<void> {
  const img = id ? imageFor(id) : null
  if (img && !isLoaded(img)) await img.decode().catch(() => undefined)
}
