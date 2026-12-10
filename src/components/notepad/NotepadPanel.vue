<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Copy, Eraser, Plus, X } from 'lucide-vue-next'
import { useNotesStore } from '@/stores/notes'
import { useUiStore } from '@/stores/ui'
import { copyText } from '@/services/clipboard'
import type { NoteTab } from '@/core/types'

const { t } = useI18n()
const notes = useNotesStore()
const ui = useUiStore()
const editingId = ref<string | null>(null)
const draftTitle = ref('')
const justCopied = ref(false)

const vFocus = { mounted: (el: HTMLInputElement) => { el.focus(); el.select() } }

function startRename(tab: NoteTab): void { editingId.value = tab.id; draftTitle.value = tab.title }
function commitRename(): void {
  if (editingId.value) void notes.rename(editingId.value, draftTitle.value)
  editingId.value = null
}
function remove(tab: NoteTab): void {
  if (!tab.content.trim() || window.confirm(t('notes.confirmDelete'))) void notes.remove(tab.id)
}
async function copy(): Promise<void> {
  if (!notes.active) return
  if (await copyText(notes.active.content)) {
    ui.toast('toast.copied')
    justCopied.value = true
    window.setTimeout(() => { justCopied.value = false }, 1200)
  } else ui.toast('toast.copyFailed', 'error')
}
function clear(): void { if (notes.active) notes.setContent(notes.active.id, '') }
</script>

<template>
  <div class="flex min-h-0 flex-col gap-2">
    <div class="flex items-center gap-1">
      <div class="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-1" role="tablist">
        <div
          v-for="(tab, i) in notes.tabs" :key="tab.id" role="tab" :aria-selected="tab.id === notes.activeId"
          class="group t-snap flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-sm"
          :class="tab.id === notes.activeId ? 'border-primary bg-primary/10 text-primary-strong' : 'border-border bg-bg hover:border-primary/40'"
          @click="notes.select(tab.id)" @dblclick="startRename(tab)"
        >
          <input
            v-if="editingId === tab.id" v-model="draftTitle" v-focus class="w-24 bg-transparent outline-none"
            @click.stop @keydown.enter.prevent="commitRename" @keydown.esc.stop="editingId = null" @blur="commitRename"
          />
          <span v-else class="max-w-[8rem] truncate">{{ tab.title || `${t('notes.untitled')} ${i + 1}` }}</span>
          <button
            type="button" :aria-label="t('notes.deleteTab')"
            class="rounded p-0.5 opacity-60 hover:bg-danger/10 hover:text-danger hover:opacity-100" @click.stop="remove(tab)"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <button type="button" class="btn-primary shrink-0 !px-2" :title="t('notes.newTab')" :aria-label="t('notes.newTab')" @click="notes.create()">
        <Plus class="h-4 w-4" />
      </button>
    </div>

    <textarea
      v-if="notes.active" :value="notes.active.content" :placeholder="t('notes.placeholder')" spellcheck="false"
      class="min-h-[12rem] flex-1 resize-none rounded-xl border border-border bg-bg p-3 text-sm leading-relaxed focus:border-primary"
      @input="notes.setContent(notes.active.id, ($event.target as HTMLTextAreaElement).value)"
    />

    <div class="flex gap-2">
      <button type="button" class="btn-primary flex items-center gap-1.5" @click="copy">
        <component :is="justCopied ? Check : Copy" :key="String(justCopied)" class="h-4 w-4" :class="{ 'animate-copied-pop': justCopied }" />
        {{ justCopied ? t('common.copied') : t('common.copy') }}
      </button>
      <button type="button" class="btn-ghost flex items-center gap-1.5" @click="clear">
        <Eraser class="h-4 w-4" /> {{ t('common.clear') }}
      </button>
    </div>
  </div>
</template>
