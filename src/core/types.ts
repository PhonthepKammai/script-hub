/** Domain types: framework-free, shared by db / services / stores / UI. */
export type EntityId = string
/** Any registered language code ("th", "en", "cn", ...). Validated against the registry at runtime. */
export type LangCode = string
export type Timestamp = number

export interface LanguageDef {
  code: LangCode
  label: string        // "ไทย", "English", "中文"
  badge: string        // "TH", "EN", "CN"
  builtIn: boolean     // TH/EN cannot be deleted
  enabled: boolean     // shown in switchers / filters
  hasUiMessages: boolean // true if a UI dictionary exists (else UI falls back to EN)
  order: number
}

/* ---------- Categories (separate sets per scope) ---------- */
export type CategoryScope = 'script' | 'image'
export interface Category {
  id: EntityId
  scope: CategoryScope
  name: string
  order: number
  createdAt: Timestamp
}

/* ---------- Scripts ---------- */
export type ScriptType = 'plain' | 'checklist' | 'variable'

export interface PlainVariant { text: string }
export interface ChecklistItem { id: string; text: string }
export interface ChecklistVariant { header: string; items: ChecklistItem[]; footer: string }
export interface VariableVariant { text: string } // contains $placeholders

export interface ScriptBase {
  id: EntityId
  title: string
  categoryIds: EntityId[]   // multi-entry indexed
  order: number
  defaultLang: LangCode
  createdAt: Timestamp
  updatedAt: Timestamp
}
type Variants<V> = Partial<Record<LangCode, V>>

export interface PlainScript extends ScriptBase { type: 'plain'; variants: Variants<PlainVariant> }
export interface ChecklistScript extends ScriptBase { type: 'checklist'; variants: Variants<ChecklistVariant> }
export interface VariableScript extends ScriptBase { type: 'variable'; variants: Variants<VariableVariant> }
/** Discriminated union: adding a 4th type = one new interface + one service strategy. */
export type Script = PlainScript | ChecklistScript | VariableScript

/* ---------- Images ---------- */
export interface ImageMeta {
  id: EntityId
  title: string             // renaming only touches this row, never the blob
  mime: string
  size: number
  width: number
  height: number
  categoryIds: EntityId[]   // multi-entry indexed
  langs: LangCode[]         // language tags, multi-entry indexed
  order: number
  createdAt: Timestamp
  updatedAt: Timestamp
}
/** Blob lives in its own table so list queries never load image bytes. */
export interface ImageBlob { id: EntityId; blob: Blob; thumb?: Blob } // thumb: small webp for the grid

/* ---------- Notes ---------- */
export interface NoteTab {
  id: EntityId
  title: string
  content: string
  order: number
  updatedAt: Timestamp
}

/* ---------- Settings & Backup ---------- */
export interface AppSetting { key: string; value: unknown }

export interface BackupImage extends Omit<ImageMeta, never> { dataUrl: string }
export interface BackupFile {
  app: 'script-hub'
  version: 1
  exportedAt: Timestamp
  languages: LanguageDef[]
  categories: Category[]
  scripts: Script[]
  images: BackupImage[]
  notes: NoteTab[]
}
