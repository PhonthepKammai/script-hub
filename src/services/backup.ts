import { db } from '@/db/database'
import { BUILT_IN_LANGUAGES } from '@/core/languages'
import { analyzeImage } from './imageProcessing'
import type { BackupFile, BackupImage } from '@/core/types'

export type ImportMode = 'merge' | 'replace'

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('read failed'))
    reader.readAsDataURL(blob)
  })
}
async function dataUrlToBlob(url: string): Promise<Blob> {
  return (await fetch(url)).blob()
}
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}
export function isBackupFile(v: unknown): v is BackupFile {
  if (!isRecord(v) || v.app !== 'script-hub' || v.version !== 1) return false
  return ['languages', 'categories', 'scripts', 'images', 'notes'].every((k) => Array.isArray(v[k]))
}
export async function parseBackupFile(file: File): Promise<BackupFile> {
  const data: unknown = JSON.parse(await file.text())
  if (!isBackupFile(data)) throw new Error('invalid backup')
  return data
}

export async function buildBackup(): Promise<BackupFile> {
  const [languages, categories, scripts, images, blobs, notes] = await Promise.all([
    db.languages.orderBy('order').toArray(), db.categories.toArray(), db.scripts.orderBy('order').toArray(),
    db.images.orderBy('order').toArray(), db.imageBlobs.toArray(), db.notes.orderBy('order').toArray(),
  ])
  const blobById = new Map(blobs.map((b) => [b.id, b.blob]))
  const backupImages: BackupImage[] = []
  for (const meta of images) {
    const blob = blobById.get(meta.id)
    if (blob) backupImages.push({ ...meta, dataUrl: await blobToDataUrl(blob) })
  }
  return { app: 'script-hub', version: 1, exportedAt: Date.now(), languages, categories, scripts, images: backupImages, notes }
}

export function downloadBackup(backup: BackupFile): void {
  const d = new Date(backup.exportedAt)
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `script-hub-backup-${stamp}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function restoreBackup(backup: BackupFile, mode: ImportMode): Promise<void> {
  // Decode blobs BEFORE the transaction: Dexie transactions die on non-Dexie awaits.
  const images: { meta: Omit<BackupImage, 'dataUrl'>; blob: Blob; thumb: Blob | null }[] = []
  for (const { dataUrl, ...meta } of backup.images) { // sequential: avoid decoding many images at once
    const blob = await dataUrlToBlob(dataUrl)
    let thumb: Blob | null = null
    try { thumb = (await analyzeImage(blob)).thumb } catch { /* keep original as its own thumbnail */ }
    images.push({ meta, blob, thumb })
  }
  const languages = [...backup.languages]
  for (const b of BUILT_IN_LANGUAGES) if (!languages.some((l) => l.code === b.code)) languages.push({ ...b })

  await db.transaction('rw', [db.languages, db.categories, db.scripts, db.images, db.imageBlobs, db.notes], async () => {
    if (mode === 'replace') {
      await Promise.all([db.languages.clear(), db.categories.clear(), db.scripts.clear(), db.images.clear(), db.imageBlobs.clear(), db.notes.clear()])
    }
    await db.languages.bulkPut(languages)
    await db.categories.bulkPut(backup.categories)
    await db.scripts.bulkPut(backup.scripts)
    await db.images.bulkPut(images.map((i) => i.meta))
    await db.imageBlobs.bulkPut(images.map((i) => ({ id: i.meta.id, blob: i.blob, ...(i.thumb ? { thumb: i.thumb } : {}) })))
    await db.notes.bulkPut(backup.notes)
  })
}
