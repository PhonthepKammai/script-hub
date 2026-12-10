export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp', 'image/avif'] as const
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024
const THUMB_MAX_EDGE = 480
const THUMB_SKIP_BYTES = 150_000

export const isAcceptedImage = (f: File): boolean =>
  (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(f.type) && f.size <= MAX_IMAGE_BYTES

/** "Screenshot 2026-12-01.png" -> "Screenshot 2026-12-01" (pre-filled, user-editable title). */
export const titleFromFilename = (name: string): string => name.replace(/\.[^./\\]+$/, '').trim() || name

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/bmp': 'bmp', 'image/avif': 'avif' }
export function fileNameFor(title: string, mime: string): string {
  const safe = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim() || 'image'
  return `${safe}.${EXT[mime] ?? 'png'}`
}
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

function drawToCanvas(bmp: ImageBitmap, w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d context unavailable')
  ctx.drawImage(bmp, 0, 0, w, h)
  return canvas
}
const canvasToBlob = (c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> =>
  new Promise((resolve) => c.toBlob(resolve, type, quality))

export interface ImageAnalysis { width: number; height: number; thumb: Blob | null }
/** One decode gives dimensions + a grid thumbnail (null = original is small enough to use directly). */
export async function analyzeImage(blob: Blob): Promise<ImageAnalysis> {
  const bmp = await createImageBitmap(blob)
  try {
    const scale = Math.min(1, THUMB_MAX_EDGE / Math.max(bmp.width, bmp.height))
    if (scale === 1 && blob.size < THUMB_SKIP_BYTES) return { width: bmp.width, height: bmp.height, thumb: null }
    const canvas = drawToCanvas(bmp, Math.max(1, Math.round(bmp.width * scale)), Math.max(1, Math.round(bmp.height * scale)))
    return { width: bmp.width, height: bmp.height, thumb: await canvasToBlob(canvas, 'image/webp', 0.82) }
  } finally {
    bmp.close()
  }
}

/** Chromium only accepts image/png on the clipboard, so every other format is re-encoded. */
export async function toPngBlob(blob: Blob): Promise<Blob> {
  if (blob.type === 'image/png') return blob
  const bmp = await createImageBitmap(blob)
  try {
    const png = await canvasToBlob(drawToCanvas(bmp, bmp.width, bmp.height), 'image/png')
    if (!png) throw new Error('png encode failed')
    return png
  } finally {
    bmp.close()
  }
}
