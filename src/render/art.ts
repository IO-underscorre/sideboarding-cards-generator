import { ref } from 'vue'
import { getArt } from '@/services/arts'

/** Decoded card images, ready to draw, by art id. */
const images = new Map<string, HTMLImageElement>()

/** Bumped whenever an image finishes loading, so previews know to redraw. */
export const artVersion = ref(0)

/** The image for an art id, created (and starting to load) on first use; null for unknown ids. */
function imageFor(id: string): HTMLImageElement | null {
  const src = getArt(id)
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

/** True once an image has data to draw. */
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
