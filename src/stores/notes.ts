import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { noteRepo } from '@/db/repositories/noteRepo'
import { uid } from '@/core/id'
import type { NoteTab } from '@/core/types'

const SAVE_DELAY_MS = 300

/**
 * Single source of truth for notes. The slide-over drawer and the full-page view both bind
 * to this store, so typing in one is instantly visible in the other.
 * NOTE: IndexedDB cannot clone Vue Proxies -> always persist `{ ...tab }` (plain copy).
 */
export const useNotesStore = defineStore('notes', () => {
  const tabs = ref<NoteTab[]>([])
  const activeId = ref<string | null>(null)
  const timers = new Map<string, number>()
  const active = computed(() => tabs.value.find((t) => t.id === activeId.value) ?? null)

  const find = (id: string) => tabs.value.find((t) => t.id === id)

  async function persist(id: string): Promise<void> {
    timers.delete(id)
    const tab = find(id)
    if (tab) await noteRepo.put({ ...tab })
  }
  async function flush(): Promise<void> {
    const ids = [...timers.keys()]
    ids.forEach((id) => window.clearTimeout(timers.get(id)))
    await Promise.all(ids.map(persist))
  }
  async function load(): Promise<void> {
    await flush()
    tabs.value = await noteRepo.list()
    if (tabs.value.length === 0) await create()
    activeId.value = tabs.value[0]?.id ?? null
  }
  async function create(title = ''): Promise<void> {
    const tab: NoteTab = { id: uid(), title, content: '', order: (tabs.value.at(-1)?.order ?? -1) + 1, updatedAt: Date.now() }
    tabs.value.push(tab)
    activeId.value = tab.id
    await noteRepo.put({ ...tab })
  }
  function select(id: string): void { activeId.value = id }

  function setContent(id: string, content: string): void {
    const tab = find(id)
    if (!tab) return
    tab.content = content            // instant, in-memory (drawer + page stay in sync)
    tab.updatedAt = Date.now()
    window.clearTimeout(timers.get(id))
    timers.set(id, window.setTimeout(() => { void persist(id) }, SAVE_DELAY_MS)) // debounced auto-save
  }
  async function rename(id: string, title: string): Promise<void> {
    const tab = find(id)
    if (!tab) return
    tab.title = title.trim()
    await persist(id)
  }
  async function remove(id: string): Promise<void> {
    const idx = tabs.value.findIndex((t) => t.id === id)
    if (idx < 0) return
    window.clearTimeout(timers.get(id))
    timers.delete(id)
    tabs.value.splice(idx, 1)
    await noteRepo.remove(id)
    if (tabs.value.length === 0) await create()
    else if (activeId.value === id) activeId.value = (tabs.value[idx] ?? tabs.value[idx - 1])?.id ?? null
  }
  return { tabs, activeId, active, load, create, select, setContent, rename, remove, flush }
})
