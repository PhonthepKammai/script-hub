<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Image as ImageIcon, ImagePlus, Search, SearchX, Upload, X } from 'lucide-vue-next'
import EmptyState from '@/components/common/EmptyState.vue'
import ImageCard from '@/components/gallery/ImageCard.vue'
import ImageEditDialog from '@/components/gallery/ImageEditDialog.vue'
import ImageLightbox from '@/components/gallery/ImageLightbox.vue'
import ImageUploadDialog from '@/components/gallery/ImageUploadDialog.vue'
import { useReorderable, useSlashFocus } from '@/composables/useReorderable'
import { useCategoriesStore } from '@/stores/categories'
import { useImagesStore } from '@/stores/images'
import { useLanguagesStore } from '@/stores/languages'
import type { ImageMeta } from '@/core/types'

const { t } = useI18n()
const images = useImagesStore()
const cats = useCategoriesStore()
const langs = useLanguagesStore()

const categories = computed(() => cats.forScope('image'))
const listEl = ref<HTMLElement | null>(null)
const searchEl = ref<HTMLInputElement | null>(null)
const uploadOpen = ref(false)
const pendingFiles = ref<File[]>([])
const editOpen = ref(false)
const editing = ref<ImageMeta | null>(null)
const lightboxId = ref<string | null>(null)
const dropping = ref(false)

useReorderable(listEl, () => images.filtered, (next) => { void images.reorderSubset(next) }, { handle: '.drag-handle', draggable: '[data-image-card]' })
useSlashFocus(searchEl, () => uploadOpen.value || editOpen.value || lightboxId.value !== null)

function openUpload(files: File[] = []): void { pendingFiles.value = files; uploadOpen.value = true }
function openEdit(image: ImageMeta): void { editing.value = image; editOpen.value = true }

// Drop files anywhere on the page -> upload dialog (ignores internal card drags)
const hasFiles = (e: DragEvent): boolean => e.dataTransfer?.types.includes('Files') ?? false
function onDragOver(e: DragEvent): void { if (hasFiles(e)) { e.preventDefault(); dropping.value = true } }
function onDragLeave(e: DragEvent): void { if (e.relatedTarget === null) dropping.value = false }
function onDrop(e: DragEvent): void {
  dropping.value = false
  const files = [...(e.dataTransfer?.files ?? [])]
  if (files.length) { e.preventDefault(); openUpload(files) }
}
</script>

<template>
  <section class="relative space-y-3" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">
    <div class="flex flex-wrap items-center gap-2">
      <div class="relative min-w-[12rem] flex-1">
        <Search class="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input ref="searchEl" v-model="images.query" type="search" class="input w-full !pl-8 !pr-8" :placeholder="`${t('images.search')}  ( / )`" @keydown.esc="images.query = ''" />
        <button v-if="images.query" type="button" class="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-fg" :aria-label="t('scripts.clearSearch')" @click="images.query = ''; searchEl?.focus()"><X class="h-4 w-4" /></button>
      </div>
      <button type="button" class="btn-primary flex items-center gap-1.5" @click="openUpload()"><Upload class="h-4 w-4" />{{ t('images.upload') }}</button>
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div class="flex min-w-0 flex-wrap items-center gap-1.5">
        <button type="button" class="chip press" :class="images.categoryId === null ? 'chip-active' : 'text-muted hover:border-primary/40'" @click="images.categoryId = null">{{ t('common.all') }}</button>
        <button v-for="c in categories" :key="c.id" type="button" class="chip press" :class="images.categoryId === c.id ? 'chip-active' : 'text-muted hover:border-primary/40'" @click="images.categoryId = c.id">{{ c.name }}</button>
      </div>
      <div v-if="langs.enabled.length > 1" class="flex items-center gap-1.5">
        <button type="button" class="chip press" :class="images.langFilter === null ? 'chip-active' : 'text-muted'" @click="images.langFilter = null">{{ t('common.all') }}</button>
        <button v-for="l in langs.enabled" :key="l.code" type="button" class="chip press font-semibold" :class="images.langFilter === l.code ? 'chip-active' : 'text-muted hover:border-primary/40'" :title="l.label" @click="images.langFilter = l.code">{{ l.badge }}</button>
      </div>
    </div>

    <EmptyState v-if="images.items.length === 0" :icon="ImageIcon" :title="t('empty.images')" :hint="t('empty.imagesHint')">
      <button type="button" class="btn-primary mt-2 flex items-center gap-1.5" @click="openUpload()"><ImagePlus class="h-4 w-4" />{{ t('images.upload') }}</button>
    </EmptyState>
    <EmptyState v-else-if="images.filtered.length === 0" :icon="SearchX" :title="t('images.noResults')" :hint="t('images.noResultsHint')">
      <button type="button" class="btn-primary mt-2" @click="images.clearFilters()">{{ t('scripts.clearFilters') }}</button>
    </EmptyState>
    <div v-else ref="listEl" class="grid grid-cols-2 items-start gap-3 md:grid-cols-3 xl:grid-cols-4">
      <ImageCard v-for="img in images.filtered" :key="img.id" :image="img" @open="lightboxId = $event" @edit="openEdit" />
    </div>

    <Transition name="fade">
      <div v-if="dropping" class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-xl border-2 border-dashed border-primary bg-primary/10 text-primary-strong">
        <span class="flex items-center gap-2 font-medium"><ImagePlus class="h-5 w-5" />{{ t('images.dropHere') }}</span>
      </div>
    </Transition>

    <ImageUploadDialog :open="uploadOpen" :initial-files="pendingFiles" @close="uploadOpen = false" />
    <ImageEditDialog :open="editOpen" :image="editing" @close="editOpen = false" />
    <ImageLightbox :id="lightboxId" :suspended="editOpen" @close="lightboxId = null" @navigate="lightboxId = $event" @edit="openEdit" />
  </section>
</template>
