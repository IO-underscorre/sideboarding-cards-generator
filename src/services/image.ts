import { ART_PIXELS } from '@/render/geometry'

/**
 * Turns an uploaded picture into the card illustration: scaled to cover the art box, centred,
 * cropped, and re-encoded as a JPEG data URL (typically 50–100 KB).
 */
export async function fileToArt(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()

    const canvas = document.createElement('canvas')
    canvas.width = ART_PIXELS.w
    canvas.height = ART_PIXELS.h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas not available')

    const scale = Math.max(ART_PIXELS.w / img.naturalWidth, ART_PIXELS.h / img.naturalHeight)
    const w = img.naturalWidth * scale
    const h = img.naturalHeight * scale
    ctx.drawImage(img, (ART_PIXELS.w - w) / 2, (ART_PIXELS.h - h) / 2, w, h)
    return canvas.toDataURL('image/jpeg', 0.82)
  } finally {
    URL.revokeObjectURL(url)
  }
}
