import { db } from '../database'
import type { NoteTab } from '@/core/types'

export const noteRepo = {
  list: (): Promise<NoteTab[]> => db.notes.orderBy('order').toArray(),
  put: (n: NoteTab) => db.notes.put(n),
  remove: (id: string) => db.notes.delete(id),
}
