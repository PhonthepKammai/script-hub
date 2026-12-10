import { uid } from '@/core/id'
import type {
  ChecklistItem, ChecklistVariant, LangCode, PlainVariant, Script, VariableVariant,
} from '@/core/types'

const VAR_RE = /\$([A-Za-z_][A-Za-z0-9_]*)/g

export function extractVariables(text: string): string[] {
  return [...new Set([...text.matchAll(VAR_RE)].map((m) => m[1]))]
}
/** Unfilled variables stay visible as `$name` so nothing is silently dropped. */
export function interpolate(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(VAR_RE, (full, name: string) => (values[name] ? values[name] : full))
}

/** One item per line; leading "1." / "2)" is stripped because output is renumbered automatically. */
export function parseItems(text: string): ChecklistItem[] {
  return text.split('\n').map((l) => l.trim().replace(/^\d+[.)]\s*/, '')).filter(Boolean).map((t) => ({ id: uid(), text: t }))
}
/** `selected` holds item INDEXES, so a selection survives language switches. Remaining items renumber 1..n. */
export function buildChecklistText(v: ChecklistVariant, selected: readonly number[]): string {
  const lines = v.items.filter((_, i) => selected.includes(i)).map((item, n) => `${n + 1}. ${item.text}`)
  return [v.header.trim(), ...lines, v.footer.trim()].filter((s) => s.length > 0).join('\n')
}

export type ResolvedVariant =
  | { type: 'plain'; lang: LangCode; variant: PlainVariant }
  | { type: 'checklist'; lang: LangCode; variant: ChecklistVariant }
  | { type: 'variable'; lang: LangCode; variant: VariableVariant }

function pick<V>(variants: Partial<Record<LangCode, V>>, lang: LangCode, fallback: LangCode): { lang: LangCode; variant: V } | null {
  for (const code of [lang, fallback, ...Object.keys(variants)]) {
    const variant = variants[code]
    if (variant) return { lang: code, variant }
  }
  return null
}
/** Requested language -> script default -> any available variant. */
export function resolveVariant(script: Script, lang: LangCode): ResolvedVariant | null {
  switch (script.type) {
    case 'plain': { const p = pick(script.variants, lang, script.defaultLang); return p ? { type: 'plain', lang: p.lang, variant: p.variant } : null }
    case 'checklist': { const p = pick(script.variants, lang, script.defaultLang); return p ? { type: 'checklist', lang: p.lang, variant: p.variant } : null }
    case 'variable': { const p = pick(script.variants, lang, script.defaultLang); return p ? { type: 'variable', lang: p.lang, variant: p.variant } : null }
  }
}

/** Lower-cased text of every language variant, for search. */
export function searchableText(script: Script): string {
  const parts: string[] = [script.title]
  if (script.type === 'checklist') {
    for (const v of Object.values(script.variants)) if (v) parts.push(v.header, v.footer, ...v.items.map((i) => i.text))
  } else {
    for (const v of Object.values(script.variants)) if (v) parts.push(v.text)
  }
  return parts.join('\n').toLowerCase()
}
