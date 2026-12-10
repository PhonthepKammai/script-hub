<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ImagePlus, X } from 'lucide-vue-next'
import ModalDialog from '@/components/common/ModalDialog.vue'
import CategoryChips from '@/components/common/CategoryChips.vue'
import LangTagChips from '@/components/common/LangTagChips.vue'
import { uid } from '@/core/id'
import { isAcceptedImage, titleFromFilename } from '@/services/imageProcessing'
import { useImagesStore } from '@/stores/images'
import { useUiStore } from '@/stores/ui'

interface Entry { key: string; file: File; title: string; url: string }
const props = defineProps<{ open: boolean; initialFiles: File[] }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const images = useImagesStore()
const ui = useUiStore()

const entries = ref<Entry[]>([])
const categoryIds = ref<string[]>([])
const langs = ref<string[]>([])
const busy = ref(false)
const dragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function addFiles(files: File[]): void {
  const ok = files.filter(isAcceptedImage)
  if (ok.length < files.length) ui.toast('images.rejected', 'error')
  for (const file of ok) entries.value.push({ key: uid(), file, title: titleFromFilename(file.name), url: URL.createObjectURL(file) })
}
function removeEntry(key: string): void {
  const e = entries.value.find((x) => x.key === key)
  if (e) URL.revokeObjectURL(e.url)
  entries.value = entries.value.filter((x) => x.key !== key)
}
function reset(): void {
  entries.value.forEach((e) => URL.revokeObjectURL(e.url))
  entries.value = []
}
function onPaste(e: ClipboardEvent): void {
  const files = [...(e.clipboardData?.files ?? [])]
  if (files.length) { e.preventDefault(); addFiles(files) }
}
function onPick(e: Event): void {
  const input = e.target as HTMLInputElement
  addFiles([...(input.files ?? [])])
  input.value = ''
}
function onDrop(e: DragEvent): void {
  dragging.value = false
  addFiles([...(e.dataTransfer?.files ?? [])])
}

watch(() => props.open, (open) => {
  if (open) {
    reset()
    categoryIds.value = images.categoryId ? [images.categoryId] : []
    langs.value = images.langFilter ? [images.langFilter] : []
    addFiles(props.initialFiles)
    window.addEventListener('paste', onPaste) // Ctrl+V a screenshot straight into the dialog
  } else {
    window.removeEventListener('paste', onPaste)
    reset()
  }
}, { immediate: true })
onBeforeUnmount(() => { window.removeEventListener('paste', onPaste); reset() })

async function submit(): Promise<void> {
  if (!entries.value.length) return
  busy.value = true
  try {
    const { failed } = await images.addFiles(entries.value.map((e) => ({ file: e.file, title: e.title })), categoryIds.value, langs.value)
    ui.toast(failed ? 'images.someFailed' : 'toast.saved', failed ? 'error' : 'success')
    emit('close')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <ModalDialog :open="open" :title="t('images.uploadTitle')" @close="emit('close')">
    <form class="space-y-3" @submit.prevent="submit">
      <label
        class="t-snap flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-3 py-5 text-center text-sm text-muted hover:border-primary/60"
        :class="dragging ? 'border-primary bg-primary/5' : 'border-border'" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop"
      >
        <ImagePlus class="h-6 w-6 text-primary" />
        {{ t('images.dropHint') }}
        <input ref="fileInput" type="file" accept="image/*" multiple class="hidden" @change="onPick" />
      </label>

      <ul v-if="entries.length" class="max-h-64 space-y-1.5 overflow-y-auto pr-1">
        <li v-for="e in entries" :key="e.key" class="flex items-center gap-2 rounded-lg border border-border bg-bg p-1.5">
          <img :src="e.url" alt="" class="h-12 w-12 shrink-0 rounded object-cover" />
          <input v-model="e.title" class="input min-w-0 flex-1" maxlength="120" :aria-label="t('images.title')" />
          <button type="button" class="rounded p-1 text-muted hover:bg-danger/10 hover:text-danger" :aria-label="t('common.delete')" @click="removeEntry(e.key)"><X class="h-4 w-4" /></button>
        </li>
      </ul>

      <div><p class="mb-1 text-xs text-muted">{{ t('images.categories') }}</p><CategoryChips v-model="categoryIds" scope="image" /></div>
      <div><p class="mb-1 text-xs text-muted">{{ t('images.languageTags') }}</p><LangTagChips v-model="langs" /></div>

      <div class="flex justify-end gap-2 pt-1">
        <button type="button" class="btn-ghost" @click="emit('close')">{{ t('common.cancel') }}</button>
        <button type="submit" class="btn-primary" :disabled="busy || entries.length === 0">{{ t('images.upload') }}{{ entries.length ? ` (${entries.length})` : '' }}</button>
      </div>
    </form>
  </ModalDialog>
</template>
