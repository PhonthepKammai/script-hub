<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Copy, Download, GripVertical, Maximize2, Pencil, Trash2 } from 'lucide-vue-next'
import ImageThumb from './ImageThumb.vue'
import { useImageActions } from '@/composables/useImageActions'
import { useCategoriesStore } from '@/stores/categories'
import { useImagesStore } from '@/stores/images'
import { useLanguagesStore } from '@/stores/languages'
import { useUiStore } from '@/stores/ui'
import type { Category, ImageMeta } from '@/core/types'

const props = defineProps<{ image: ImageMeta }>()
defineEmits<{ open: [id: string]; edit: [image: ImageMeta] }>()
const { t } = useI18n()
const images = useImagesStore()
const cats = useCategoriesStore()
const langs = useLanguagesStore()
const ui = useUiStore()
const actions = useImageActions()

const categories = computed(() => props.image.categoryIds.map((id) => cats.items.find((c) => c.id === id)).filter((c): c is Category => c !== undefined))
const badge = (code: string): string => langs.byCode(code)?.badge ?? code.toUpperCase()

const justCopied = ref(false)
let timer = 0
async function copy(): Promise<void> {
  justCopied.value = true // optimistic feedback
  window.clearTimeout(timer)
  timer = window.setTimeout(() => { justCopied.value = false }, 1200)
  if (!(await actions.copy(props.image.id))) { justCopied.value = false; ui.toast('toast.copyFailed', 'error') }
}

const renaming = ref(false)
const draft = ref('')
const vFocus = { mounted: (el: HTMLInputElement) => { el.focus(); el.select() } }
function startRename(): void { draft.value = props.image.title; renaming.value = true }
async function commitRename(): Promise<void> {
  if (!renaming.value) return
  renaming.value = false
  if (draft.value.trim() && draft.value.trim() !== props.image.title) await images.update(props.image.id, { title: draft.value })
}
</script>

<template>
  <article data-image-card class="group animate-card-in overflow-hidden rounded-xl border border-border bg-bg shadow-sm t-snap hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
    <div
      class="relative aspect-[4/3] cursor-pointer overflow-hidden bg-surface-2 t-snap active:scale-[0.99]" role="button" tabindex="0"
      :aria-label="`${t('images.copy')}: ${image.title}`" @click="copy" @keydown.enter.self.prevent="copy" @keydown.space.self.prevent="copy"
    >
      <ImageThumb :id="image.id" :alt="image.title" class="h-full w-full object-contain" />
      <button type="button" class="drag-handle absolute left-1.5 top-1.5 cursor-grab touch-none rounded-md bg-bg/85 p-1 text-muted shadow-sm hover:text-fg active:cursor-grabbing" :title="t('images.drag')" :aria-label="t('images.drag')" @click.stop>
        <GripVertical class="h-4 w-4" />
      </button>
      <Transition name="pop">
        <span v-if="justCopied" class="absolute inset-x-0 bottom-2 mx-auto flex w-fit animate-copied-pop items-center gap-1 rounded-full bg-success px-2.5 py-1 text-xs font-medium text-white shadow">
          <Check class="h-3 w-3" />{{ t('common.copied') }}
        </span>
      </Transition>
    </div>

    <div class="space-y-1.5 p-2">
      <input
        v-if="renaming" v-model="draft" v-focus class="input w-full !py-0.5 text-sm font-medium" maxlength="120"
        @keydown.enter.prevent="commitRename" @keydown.esc.stop="renaming = false" @blur="commitRename"
      />
      <h3 v-else class="truncate text-sm font-medium" :title="`${image.title} — ${t('images.renameHint')}`" @dblclick="startRename">{{ image.title }}</h3>

      <div v-if="image.langs.length || categories.length" class="flex flex-wrap gap-1">
        <span v-for="code in image.langs" :key="code" class="chip chip-active !py-0 text-[11px] font-semibold">{{ badge(code) }}</span>
        <span v-for="c in categories" :key="c.id" class="chip !py-0 text-[11px] text-muted">{{ c.name }}</span>
      </div>

      <div class="flex items-center gap-1">
        <button type="button" class="btn-primary flex flex-1 items-center justify-center gap-1 !px-2 !py-1 text-xs" @click="copy">
          <Copy class="h-3.5 w-3.5" /><span class="truncate">{{ t('images.copy') }}</span>
        </button>
        <button type="button" class="rounded p-1.5 text-muted hover:bg-surface-2 hover:text-fg" :title="t('images.expand')" :aria-label="t('images.expand')" @click="$emit('open', image.id)"><Maximize2 class="h-4 w-4" /></button>
        <button type="button" class="rounded p-1.5 text-muted hover:bg-surface-2 hover:text-fg" :title="t('images.download')" :aria-label="t('images.download')" @click="actions.download(image.id)"><Download class="h-4 w-4" /></button>
        <button type="button" class="rounded p-1.5 text-muted hover:bg-surface-2 hover:text-fg" :title="t('common.edit')" :aria-label="t('common.edit')" @click="$emit('edit', image)"><Pencil class="h-4 w-4" /></button>
        <button type="button" class="rounded p-1.5 text-muted hover:bg-danger/10 hover:text-danger" :title="t('common.delete')" :aria-label="t('common.delete')" @click="actions.remove(image.id)"><Trash2 class="h-4 w-4" /></button>
      </div>
    </div>
  </article>
</template>
