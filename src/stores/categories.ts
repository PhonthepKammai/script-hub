import { ref } from 'vue'
import { defineStore } from 'pinia'
import { categoryRepo } from '@/db/repositories/categoryRepo'
import { uid } from '@/core/id'
import { useScriptsStore } from './scripts'
import { useImagesStore } from './images'
import type { Category, CategoryScope } from '@/core/types'

export const useCategoriesStore = defineStore('categories', () => {
  const items = ref<Category[]>([])
  const forScope = (scope: CategoryScope): Category[] => items.value.filter((c) => c.scope === scope)

  async function load(): Promise<void> { items.value = await categoryRepo.list() }
  async function add(scope: CategoryScope, name: string): Promise<Category> {
    const siblings = forScope(scope)
    const cat: Category = { id: uid(), scope, name: name.trim(), order: (siblings.at(-1)?.order ?? -1) + 1, createdAt: Date.now() }
    await categoryRepo.put(cat)
    items.value.push(cat)
    return cat
  }
  async function rename(id: string, name: string): Promise<void> {
    const cat = items.value.find((c) => c.id === id)
    if (!cat) return
    cat.name = name.trim()
    await categoryRepo.put({ ...cat })
  }
  async function remove(id: string): Promise<void> {
    await categoryRepo.remove(id)
    items.value = items.value.filter((c) => c.id !== id)
    useScriptsStore().detachCategory(id) // keep in-memory data consistent with the DB cleanup
    useImagesStore().detachCategory(id)
  }
  return { items, forScope, load, add, rename, remove }
})
