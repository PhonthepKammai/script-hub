import { uid } from '@/core/id'
import type { EntityId, LangCode, Script, ScriptType } from '@/core/types'
import { parseItems } from './scriptText'

/** Flat, form-friendly shape; one DraftVariant per language, all fields kept so switching tabs loses nothing. */
export interface DraftVariant { text: string; header: string; footer: string; itemsText: string }
export interface ScriptDraft {
  id: EntityId | null
  title: string
  type: ScriptType
  categoryIds: EntityId[]
  defaultLang: LangCode
  variants: Record<LangCode, DraftVariant>
}
export type DraftError = 'title' | 'content'

const emptyVariant = (): DraftVariant => ({ text: '', header: '', footer: '', itemsText: '' })

export function newDraft(codes: readonly LangCode[], defaultLang: LangCode, categoryIds: EntityId[] = []): ScriptDraft {
  return {
    id: null, title: '', type: 'plain', categoryIds: [...categoryIds], defaultLang,
    variants: Object.fromEntries(codes.map((c) => [c, emptyVariant()])),
  }
}

export function toDraft(script: Script, codes: readonly LangCode[]): ScriptDraft {
  const variants: Record<LangCode, DraftVariant> = {}
  for (const code of codes) {
    const d = emptyVariant()
    if (script.type === 'checklist') {
      const v = script.variants[code]
      if (v) { d.header = v.header; d.footer = v.footer; d.itemsText = v.items.map((i) => i.text).join('\n') }
    } else {
      const v = script.variants[code]
      if (v) d.text = v.text
    }
    variants[code] = d
  }
  return { id: script.id, title: script.title, type: script.type, categoryIds: [...script.categoryIds], defaultLang: script.defaultLang, variants }
}

export function variantHasContent(type: ScriptType, v: DraftVariant): boolean {
  return type === 'checklist'
    ? [v.header, v.footer, v.itemsText].some((s) => s.trim() !== '')
    : v.text.trim() !== ''
}
export function validateDraft(d: ScriptDraft): DraftError | null {
  if (!d.title.trim()) return 'title'
  return Object.values(d.variants).some((v) => variantHasContent(d.type, v)) ? null : 'content'
}

/** Rebuilds `prev` for the form's languages; variants in languages the form doesn't show are preserved. */
function collect<V>(d: ScriptDraft, codes: readonly LangCode[], prev: Partial<Record<LangCode, V>>, map: (v: DraftVariant) => V): Partial<Record<LangCode, V>> {
  const out = { ...prev }
  for (const code of codes) {
    const v = d.variants[code]
    if (v && variantHasContent(d.type, v)) out[code] = map(v)
    else delete out[code]
  }
  return out
}

export function fromDraft(d: ScriptDraft, existing: Script | null, codes: readonly LangCode[], order: number): Script {
  const now = Date.now()
  const filled = codes.filter((c) => d.variants[c] && variantHasContent(d.type, d.variants[c]))
  const base = {
    id: existing?.id ?? uid(), title: d.title.trim(), categoryIds: [...d.categoryIds], order,
    defaultLang: filled.includes(d.defaultLang) ? d.defaultLang : (filled[0] ?? d.defaultLang),
    createdAt: existing?.createdAt ?? now, updatedAt: now,
  }
  switch (d.type) {
    case 'plain':
      return { ...base, type: 'plain', variants: collect(d, codes, existing?.type === 'plain' ? existing.variants : {}, (v) => ({ text: v.text })) }
    case 'variable':
      return { ...base, type: 'variable', variants: collect(d, codes, existing?.type === 'variable' ? existing.variants : {}, (v) => ({ text: v.text })) }
    case 'checklist':
      return {
        ...base, type: 'checklist',
        variants: collect(d, codes, existing?.type === 'checklist' ? existing.variants : {}, (v) => ({
          header: v.header.trim(), footer: v.footer.trim(), items: parseItems(v.itemsText),
        })),
      }
  }
}
