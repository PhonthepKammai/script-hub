import { db } from '../database'
import { plain } from '@/core/plain'
import type { Script } from '@/core/types'

export const scriptRepo = {
  list: (): Promise<Script[]> => db.scripts.orderBy('order').toArray(),
  put: (s: Script) => db.scripts.put(plain(s)),
  remove: (id: string) => db.scripts.delete(id),
  /** Persist the full order in one transaction (index = new `order`). */
  async setOrder(ids: readonly string[]): Promise<void> {
    await db.transaction('rw', db.scripts, async () => {
      await Promise.all(ids.map((id, order) => db.scripts.update(id, { order })))
    })
  },
}
