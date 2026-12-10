<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus } from 'lucide-vue-next'
import { useCategoriesStore } from '@/stores/categories'
import type { CategoryScope } from '@/core/types'

const props = defineProps<{ scope: CategoryScope; modelValue: string[] }>()
const emit = defineEmits<{ 'update:modelValue': [ids: string[]] }>()
const { t } = useI18n()
const cats = useCategoriesStore()
const options = computed(() => cats.forScope(props.scope))
const adding = ref(false)
const draft = ref('')
const vFocus = { mounted: (el: HTMLInputElement) => el.focus() }

function toggle(id: string): void {
  emit('update:modelValue', props.modelValue.includes(id) ? props.modelValue.filter((x) => x !== id) : [...props.modelValue, id])
}
/** Quick inline creation: the new category is created AND selected. */
async function create(): Promise<void> {
  const name = draft.value.trim()
  adding.value = false
  draft.value = ''
  if (!name) return
  const cat = await cats.add(props.scope, name)
  emit('update:modelValue', [...props.modelValue, cat.id])
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-1.5">
    <button
      v-for="c in options" :key="c.id" type="button" class="chip press" :class="modelValue.includes(c.id) ? 'chip-active' : 'text-muted hover:border-primary/40'"
      :aria-pressed="modelValue.includes(c.id)" @click="toggle(c.id)"
    >{{ c.name }}</button>
    <input
      v-if="adding" v-model="draft" v-focus class="input !py-0.5 w-32 text-xs" :placeholder="t('scripts.form.newCategory')"
      @keydown.enter.prevent.stop="create" @keydown.esc.stop="adding = false" @blur="create"
    />
    <button v-else type="button" class="chip press border-dashed text-primary-strong hover:border-primary" @click="adding = true">
      <Plus class="mr-0.5 h-3 w-3" />{{ t('scripts.form.newCategory') }}
    </button>
  </div>
</template>
