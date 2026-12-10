<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ModalDialog from '@/components/common/ModalDialog.vue'
import CategoryChips from '@/components/common/CategoryChips.vue'
import LangTagChips from '@/components/common/LangTagChips.vue'
import { useImagesStore } from '@/stores/images'
import { useUiStore } from '@/stores/ui'
import type { ImageMeta } from '@/core/types'

const props = defineProps<{ open: boolean; image: ImageMeta | null }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const images = useImagesStore()
const ui = useUiStore()

const title = ref('')
const categoryIds = ref<string[]>([])
const langs = ref<string[]>([])
const error = ref(false)

watch(() => props.open, (open) => {
  if (open && props.image) {
    title.value = props.image.title
    categoryIds.value = [...props.image.categoryIds]
    langs.value = [...props.image.langs]
    error.value = false
  }
}, { immediate: true })

async function submit(): Promise<void> {
  if (!props.image) return
  if (!title.value.trim()) { error.value = true; return }
  await images.update(props.image.id, { title: title.value, categoryIds: categoryIds.value, langs: langs.value })
  ui.toast('toast.saved')
  emit('close')
}
</script>

<template>
  <ModalDialog :open="open" :title="t('images.edit')" @close="emit('close')">
    <form class="space-y-3" @submit.prevent="submit">
      <label class="block text-xs text-muted">{{ t('images.title') }}
        <input v-model="title" class="input mt-0.5 w-full" maxlength="120" />
      </label>
      <p v-if="error" class="text-xs text-danger">{{ t('images.errTitle') }}</p>
      <div><p class="mb-1 text-xs text-muted">{{ t('images.categories') }}</p><CategoryChips v-model="categoryIds" scope="image" /></div>
      <div><p class="mb-1 text-xs text-muted">{{ t('images.languageTags') }}</p><LangTagChips v-model="langs" /></div>
      <div class="flex justify-end gap-2 pt-1">
        <button type="button" class="btn-ghost" @click="emit('close')">{{ t('common.cancel') }}</button>
        <button type="submit" class="btn-primary">{{ t('common.save') }}</button>
      </div>
    </form>
  </ModalDialog>
</template>
