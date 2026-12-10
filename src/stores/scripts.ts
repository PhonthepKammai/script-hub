import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { scriptRepo } from '@/db/repositories/scriptRepo'
import { fromDraft, type ScriptDraft } from '@/services/scriptDraft'
import { searchableText } from '@/services/scriptText'
import type { LangCode, Script } from '@/core/types'

export const useScriptsStore = defineStore('scripts', () => {
  const items = ref<Script[]>([])
  const query = ref('')
  const categoryId = ref<string | null>(null)
  const langFilter = ref<LangCode | null>(null)

  const hasFilters = computed(() => query.value.trim() !== '' || categoryId.value !== null || langFilter.value !== null)
  const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    return items.value.filter((s) =>
      (!categoryId.value || s.categoryIds.includes(categoryId.value)) &&
      (!langFilter.value || langFilter.value in s.variants) &&
      (!q || searchableText(s).includes(q)))
  })

  async function load(): Promise<void> { items.value = await scriptRepo.list() }
  function clearFilters(): void { query.value = ''; categoryId.value = null; langFilter.value = null }

  async function save(script: Script): Promise<void> {
    await scriptRepo.put(script)
    const i = items.value.findIndex((s) => s.id === script.id)
    if (i >= 0) items.value[i] = script
    else items.value.push(script)
  }
  async function saveDraft(draft: ScriptDraft, codes: readonly LangCode[]): Promise<Script> {
    const existing = draft.id ? items.value.find((s) => s.id === draft.id) ?? null : null
    const order = existing?.order ?? (items.value.at(-1)?.order ?? -1) + 1
    const script = fromDraft(draft, existing, codes, order)
    await save(script)
    return script
  }
  async function remove(id: string): Promise<void> {
    await scriptRepo.remove(id)
    items.value = items.value.filter((s) => s.id !== id)
  }
  /**
   * Reorder inside a filtered view: the reordered items are written back into the SAME slots they
   * occupied in the full list, so hidden scripts never move.
   */
  async function reorderSubset(next: readonly Script[]): Promise<void> {
    const ids = new Set(next.map((s) => s.id))
    const merged = [...items.value]
    let k = 0
    items.value.forEach((s, i) => { if (ids.has(s.id)) merged[i] = next[k++] })
    merged.forEach((s, i) => { s.order = i })
    items.value = merged
    await scriptRepo.setOrder(merged.map((s) => s.id))
  }
  function detachCategory(id: string): void {
    items.value.forEach((s) => { s.categoryIds = s.categoryIds.filter((c) => c !== id) })
    if (categoryId.value === id) categoryId.value = null
  }
  return { items, query, categoryId, langFilter, hasFilters, filtered, load, clearFilters, save, saveDraft, remove, reorderSubset, detachCategory }
})
