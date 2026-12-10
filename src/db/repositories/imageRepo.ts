import { db } from '../database'
import { plain } from '@/core/plain'
import type { ImageBlob, ImageMeta } from '@/core/types'

export const imageRepo = {
  list: (): Promise<ImageMeta[]> => db.images.orderBy('order').toArray(),
  getRecord: (id: string): Promise<ImageBlob | undefined> => db.imageBlobs.get(id),
  async add(meta: ImageMeta, record: ImageBlob): Promise<void> {
    await db.transaction('rw', db.images, db.imageBlobs, async () => {
      await db.images.add(plain(meta))
      await db.imageBlobs.add(record)
    })
  },
  putMeta: (meta: ImageMeta) => db.images.put(plain(meta)), // renaming never touches the blob table
  async remove(id: string): Promise<void> {
    await db.transaction('rw', db.images, db.imageBlobs, async () => {
      await db.images.delete(id)
      await db.imageBlobs.delete(id)
    })
  },
  async setOrder(ids: readonly string[]): Promise<void> {
    await db.transaction('rw', db.images, async () => {
      await Promise.all(ids.map((id, order) => db.images.update(id, { order })))
    })
  },
}
