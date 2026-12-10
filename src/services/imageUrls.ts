import { imageRepo } from '@/db/repositories/imageRepo'

/** Object-URL cache for grid thumbnails (promises dedupe concurrent requests). */
const cache = new Map<string, Promise<string | null>>()

export function getThumbUrl(id: string): Promise<string | null> {
  let hit = cache.get(id)
  if (!hit) {
    hit = imageRepo.getRecord(id).then((rec) => (rec ? URL.createObjectURL(rec.thumb ?? rec.blob) : null))
    cache.set(id, hit)
  }
  return hit
}
export function releaseThumbUrl(id: string): void {
  void cache.get(id)?.then((url) => { if (url) URL.revokeObjectURL(url) })
  cache.delete(id)
}
export function releaseAllThumbUrls(): void {
  [...cache.keys()].forEach(releaseThumbUrl)
}
