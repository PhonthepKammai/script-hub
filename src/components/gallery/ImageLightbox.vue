<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronLeft, ChevronRight, Copy, Download, Pencil, Trash2, X } from 'lucide-vue-next'
import { useImageActions } from '@/composables/useImageActions'
import { formatBytes } from '@/services/imageProcessing'
import { useCategoriesStore } from '@/stores/categories'
import { useImagesStore } from '@/stores/images'
import { useLanguagesStore } from '@/stores/languages'
import { useUiStore } from '@/stores/ui'
import type { Category, ImageMeta } from '@/core/types'

const props = defineProps<{ id: string | null; suspended: boolean }>()
const emit = defineEmits<{ close: []; navigate: [id: string]; edit: [image: ImageMeta] }>()
const { t, locale } = useI18n()
const images = useImagesStore()
const cats = useCategoriesStore()
const langs = useLanguagesStore()
const ui = useUiStore()
const actions = useImageActions()

const image = computed(() => (props.id ? images.find(props.id) ?? null : null))
const index = computed(() => images.filtered.findIndex((i) => i.id === props.id))
const prevId = computed(() => (index.value > 0 ? images.filtered[index.value - 1].id : null))
const nextId = computed(() => (index.value >= 0 && index.value < images.filtered.length - 1 ? images.filtered[index.value + 1].id : null))
const categories = computed(() => (image.value?.categoryIds ?? []).map((id) => cats.items.find((c) => c.id === id)).filter((c): c is Category => c !== undefined))
const badge = (code: string): string => langs.byCode(code)?.badge ?? code.toUpperCase()

const url = ref<string | null>(null)
const failed = ref(false)
let objectUrl: string | null = null
function release(): void {
  if (objectUrl) URL.revokeObjectURL(objectUrl)
  objectUrl = null
  url.value = null
}
watch(() => props.id, async (id) => {
  release()
  failed.value = false
  if (!id) return
  try {
    const blob = await images.loadBlob(id)
    if (props.id !== id) return // navigated away while loading: don't leak a URL
    objectUrl = URL.createObjectURL(blob)
    url.value = objectUrl
  } catch {
    if (props.id === id) failed.value = true
  }
}, { immediate: true })

function onKey(e: KeyboardEvent): void {
  if (!props.id || props.suspended) return
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'ArrowLeft' && prevId.value) emit('navigate', prevId.value)
  else if (e.key === 'ArrowRight' && nextId.value) emit('navigate', nextId.value)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); release() })

async function copy(): Promise<void> {
  if (!props.id) return
  ui.toast((await actions.copy(props.id)) ? 'toast.imageCopied' : 'toast.copyFailed', 'success')
}
async function remove(): Promise<void> {
  if (props.id && (await actions.remove(props.id))) emit('close')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="id && image" class="fixed inset-0 z-[54] bg-black/70" @click="emit('close')" />
    </Transition>
    <Transition name="pop">
      <div v-if="id && image" class="pointer-events-none fixed inset-0 z-[54] flex items-center justify-center p-3" role="dialog" aria-modal="true" :aria-label="image.title">
        <div class="pointer-events-auto flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xl">
          <div class="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
            <h2 class="min-w-0 truncate font-semibold">{{ image.title }}</h2>
            <button type="button" class="rounded-lg p-1.5 hover:bg-surface-2" :aria-label="t('common.close')" @click="emit('close')"><X class="h-4 w-4" /></button>
          </div>

          <div class="relative flex min-h-[40dvh] flex-1 items-center justify-center overflow-auto bg-surface-2 p-2">
            <img v-if="url" :src="url" :alt="image.title" class="max-h-[68dvh] max-w-full object-contain" />
            <p v-else-if="failed" class="text-sm text-danger">{{ t('images.loadFailed') }}</p>
            <div v-else class="h-40 w-full max-w-md animate-skeleton rounded-lg bg-border" aria-hidden="true" />
            <button v-if="prevId" type="button" class="press absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-bg/90 p-2 shadow" :aria-label="t('images.prev')" @click="emit('navigate', prevId)"><ChevronLeft class="h-5 w-5" /></button>
            <button v-if="nextId" type="button" class="press absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-bg/90 p-2 shadow" :aria-label="t('images.next')" @click="emit('navigate', nextId)"><ChevronRight class="h-5 w-5" /></button>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5">
            <div class="min-w-0 space-y-1 text-xs text-muted">
              <p>{{ image.width }} × {{ image.height }} · {{ formatBytes(image.size) }} · {{ new Date(image.createdAt).toLocaleString(locale) }}</p>
              <div v-if="image.langs.length || categories.length" class="flex flex-wrap gap-1">
                <span v-for="code in image.langs" :key="code" class="chip chip-active !py-0 text-[11px] font-semibold">{{ badge(code) }}</span>
                <span v-for="c in categories" :key="c.id" class="chip !py-0 text-[11px]">{{ c.name }}</span>
              </div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" class="btn-primary flex items-center gap-1.5" @click="copy"><Copy class="h-4 w-4" />{{ t('images.copy') }}</button>
              <button type="button" class="btn-ghost !px-2" :title="t('images.download')" :aria-label="t('images.download')" @click="actions.download(id)"><Download class="h-4 w-4" /></button>
              <button type="button" class="btn-ghost !px-2" :title="t('common.edit')" :aria-label="t('common.edit')" @click="emit('edit', image)"><Pencil class="h-4 w-4" /></button>
              <button type="button" class="btn-ghost !px-2 hover:!border-danger hover:text-danger" :title="t('common.delete')" :aria-label="t('common.delete')" @click="remove"><Trash2 class="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
