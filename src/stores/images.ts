import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { imageRepo } from '@/db/repositories/imageRepo'
import { uid } from '@/core/id'
import { analyzeImage } from '@/services/imageProcessing'
import { releaseAllThumbUrls, releaseThumbUrl } from '@/services/imageUrls'
import type { EntityId, ImageMeta, LangCode } from '@/core/types'

export interface UploadEntry { file: File; title: string }
export type ImagePatch = Partial<Pick<ImageMeta, 'title' | 'categoryIds' | 'langs'>>

export const useImagesStore = defineStore('images', () => {
  const items = ref<ImageMeta[]>([])
  const query = ref('')
  const categoryId = ref<EntityId | null>(null)
  const langFilter = ref<LangCode | null>(null)

  const hasFilters = computed(() => query.value.trim() !== '' || categoryId.value !== null || langFilter.value !== null)
  const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    return items.value.filter((i) =>
      (!categoryId.value || i.categoryIds.includes(categoryId.value)) &&
      (!langFilter.value || i.langs.includes(langFilter.value)) &&
      (!q || i.title.toLowerCase().includes(q)))
  })
  const find = (id: string): ImageMeta | undefined => items.value.find((i) => i.id === id)

  async function load(): Promise<void> {
    releaseAllThumbUrls()
    items.value = await imageRepo.list()
  }
  function clearFilters(): void { query.value = ''; categoryId.value = null; langFilter.value = null }
  async function loadBlob(id: string): Promise<Blob> {
    const rec = await imageRepo.getRecord(id)
    if (!rec) throw new Error('image data missing')
    return rec.blob
  }

  /** Sequential on purpose: decoding many large images in parallel spikes memory. */
  async function addFiles(entries: readonly UploadEntry[], categoryIds: EntityId[], langs: LangCode[]): Promise<{ added: number; failed: number }> {
    let added = 0
    let failed = 0
    for (const { file, title } of entries) {
      try {
        const { width, height, thumb } = await analyzeImage(file)
        const now = Date.now()
        const meta: ImageMeta = {
          id: uid(), title: title.trim() || file.name, mime: file.type, size: file.size, width, height,
          categoryIds: [...categoryIds], langs: [...langs], order: (items.value.at(-1)?.order ?? -1) + 1, createdAt: now, updatedAt: now,
        }
        await imageRepo.add(meta, { id: meta.id, blob: file, ...(thumb ? { thumb } : {}) })
        items.value.push(meta)
        added++
      } catch {
        failed++
      }
    }
    return { added, failed }
  }
  async function update(id: string, patch: ImagePatch): Promise<void> {
    const meta = find(id)
    if (!meta) return
    if (patch.title !== undefined && patch.title.trim()) meta.title = patch.title.trim()
    if (patch.categoryIds) meta.categoryIds = [...patch.categoryIds]
    if (patch.langs) meta.langs = [...patch.langs]
    meta.updatedAt = Date.now()
    await imageRepo.putMeta(meta)
  }
  async function remove(id: string): Promise<void> {
    await imageRepo.remove(id)
    releaseThumbUrl(id)
    items.value = items.value.filter((i) => i.id !== id)
  }
  /** Same slot-preserving reorder as scripts: hidden (filtered-out) images never move. */
  async function reorderSubset(next: readonly ImageMeta[]): Promise<void> {
    const ids = new Set(next.map((i) => i.id))
    const merged = [...items.value]
    let k = 0
    items.value.forEach((img, i) => { if (ids.has(img.id)) merged[i] = next[k++] })
    merged.forEach((img, i) => { img.order = i })
    items.value = merged
    await imageRepo.setOrder(merged.map((i) => i.id))
  }
  function detachCategory(id: string): void {
    items.value.forEach((i) => { i.categoryIds = i.categoryIds.filter((c) => c !== id) })
    if (categoryId.value === id) categoryId.value = null
  }
  return { items, query, categoryId, langFilter, hasFilters, filtered, find, load, clearFilters, loadBlob, addFiles, update, remove, reorderSubset, detachCategory }
})
