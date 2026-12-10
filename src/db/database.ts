import Dexie, { type Table } from 'dexie'
import type {
  AppSetting, Category, ImageBlob, ImageMeta, LanguageDef, NoteTab, Script,
} from '@/core/types'
import { BUILT_IN_LANGUAGES } from '@/core/languages'

export class ScriptHubDB extends Dexie {
  languages!: Table<LanguageDef, string>
  categories!: Table<Category, string>
  scripts!: Table<Script, string>
  images!: Table<ImageMeta, string>
  imageBlobs!: Table<ImageBlob, string>
  notes!: Table<NoteTab, string>
  settings!: Table<AppSetting, string>

  constructor() {
    super('script-hub')
    // "*" = multi-entry index: a script in 3 categories is found by any of them.
    this.version(1).stores({
      languages:  'code, order',
      categories: 'id, scope, order, [scope+order]',
      scripts:    'id, order, type, updatedAt, *categoryIds',
      images:     'id, order, title, updatedAt, *categoryIds, *langs',
      imageBlobs: 'id',
      notes:      'id, order, updatedAt',
      settings:   'key',
    })
    this.on('populate', (tx) => { void tx.table('languages').bulkAdd([...BUILT_IN_LANGUAGES]) })
  }
}

export const db = new ScriptHubDB()
