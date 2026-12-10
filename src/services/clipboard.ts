import { toPngBlob } from './imageProcessing'
function legacyCopy(text: string): boolean {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  ta.remove()
  return ok
}

/** Async Clipboard API with execCommand fallback (insecure context / older browsers). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return legacyCopy(text)
  }
}

/**
 * Copies an image so Ctrl/Cmd+V pastes it into chat apps.
 * Accepts a Promise<Blob>: ClipboardItem must be created synchronously inside the click handler
 * (Safari requirement), the bytes can resolve later.
 */
export async function copyImage(source: Blob | Promise<Blob>): Promise<boolean> {
  if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) return false
  try {
    const png = Promise.resolve(source).then(toPngBlob)
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
    return true
  } catch {
    return false
  }
}
