import { db } from '../database'
import type { Category } from '@/core/types'

export const categoryRepo = {
  list: (): Promise<Category[]> => db.categories.orderBy('order').toArray(),
  put: (c: Category) => db.categories.put(c),
  /** Deleting a category also detaches it from every script/image (multi-entry index lookup). */
  async remove(id: string): Promise<void> {
    await db.transaction('rw', db.categories, db.scripts, db.images, async () => {
      await db.categories.delete(id)
      await db.scripts.where('categoryIds').equals(id).modify((s) => { s.categoryIds = s.categoryIds.filter((c) => c !== id) })
      await db.images.where('categoryIds').equals(id).modify((i) => { i.categoryIds = i.categoryIds.filter((c) => c !== id) })
    })
  },
}
