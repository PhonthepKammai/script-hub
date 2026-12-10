import { db } from '../database'
import type { LanguageDef } from '@/core/types'

export const languageRepo = {
  list: (): Promise<LanguageDef[]> => db.languages.orderBy('order').toArray(),
  put: (l: LanguageDef) => db.languages.put(l),
  remove: (code: string) => db.languages.delete(code),
}
