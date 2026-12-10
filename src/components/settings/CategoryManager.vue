<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus, Trash2 } from 'lucide-vue-next'
import { useCategoriesStore } from '@/stores/categories'
import type { Category, CategoryScope } from '@/core/types'

const scopes: readonly CategoryScope[] = ['script', 'image']
const { t } = useI18n()
const cats = useCategoriesStore()
const drafts = reactive<Record<CategoryScope, string>>({ script: '', image: '' })

async function add(scope: CategoryScope): Promise<void> {
  const name = drafts[scope].trim()
  if (!name) return
  await cats.add(scope, name)
  drafts[scope] = ''
}
async function rename(c: Category, e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const value = input.value.trim()
  if (value && value !== c.name) await cats.rename(c.id, value)
  else input.value = c.name
}
function remove(c: Category): void {
  if (window.confirm(t('common.confirmDelete'))) void cats.remove(c.id)
}
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <div v-for="scope in scopes" :key="scope" class="space-y-2">
      <h3 class="text-sm font-medium">{{ t(`settings.${scope}Categories`) }}</h3>
      <ul class="space-y-1">
        <li v-for="c in cats.forScope(scope)" :key="c.id" class="flex items-center gap-1">
          <input :value="c.name" class="input min-w-0 flex-1" @change="rename(c, $event)" @keydown.enter="($event.target as HTMLInputElement).blur()" />
          <button type="button" class="rounded p-1.5 hover:bg-danger/10 hover:text-danger" :aria-label="t('common.delete')" @click="remove(c)">
            <Trash2 class="h-4 w-4" />
          </button>
        </li>
      </ul>
      <form class="flex gap-1" @submit.prevent="add(scope)">
        <input v-model="drafts[scope]" class="input min-w-0 flex-1" :placeholder="t('settings.newCategory')" />
        <button type="submit" class="btn-primary !px-2" :aria-label="t('common.add')"><Plus class="h-4 w-4" /></button>
      </form>
    </div>
  </div>
</template>
